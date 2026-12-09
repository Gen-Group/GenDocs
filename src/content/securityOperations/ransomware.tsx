import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { ransomwareLearn as learn } from './ransomwareLearn'

const DEFENDER_STATUS = `# Windows PowerShell (run as Administrator)
Get-MpComputerStatus |
  Select-Object AMRunningMode, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated

# Turn on Controlled folder access (protects Documents, Pictures, Desktop...)
Set-MpPreference -EnableControlledFolderAccess Enabled

# Start an attack surface reduction rule in audit mode first:
# "Block all Office applications from creating child processes"
Add-MpPreference -AttackSurfaceReductionRules_Ids d4f940ab-401b-4efc-aadc-ad5f3c50688a \`
                 -AttackSurfaceReductionRules_Actions AuditMode`

const EXPOSED_SERVICES = `# Linux or macOS: what is listening for remote connections?
sudo ss -tlnp | grep -E ':(3389|445|22|5900)\\b'   # Linux
sudo lsof -nP -iTCP -sTCP:LISTEN                    # macOS

# Windows PowerShell
Get-NetTCPConnection -State Listen -LocalPort 3389,445 -ErrorAction SilentlyContinue`

const RESTIC_LOCAL = `export RESTIC_REPOSITORY=/mnt/backup-disk/restic
export RESTIC_PASSWORD_FILE=~/.config/restic/password   # keep a copy offline too

restic init
restic backup ~/Documents ~/Projects --exclude-caches
restic snapshots
restic check                     # verifies the repository structure
restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 12 --prune`

const REST_SERVER = `# On a separate backup machine: a restic REST server in append-only mode.
# Clients can add new snapshots but cannot delete or change old ones.
docker run -d --name rest_server -p 8000:8000 \\
  -v /srv/restic:/data \\
  -e OPTIONS="--append-only --private-repos" \\
  restic/rest-server

# On the machine being backed up
export RESTIC_REPOSITORY=rest:https://backup-user:PASSWORD@backup.example.internal:8000/backup-user
restic backup /srv/app-data`

const OBJECT_LOCK = `# A bucket with S3 Object Lock: object versions cannot be deleted or
# overwritten until the retention period ends (Object Lock needs versioning,
# which is turned on automatically when you enable it at creation).
aws s3api create-bucket \\
  --bucket example-backups-immutable \\
  --region ap-southeast-1 \\
  --create-bucket-configuration LocationConstraint=ap-southeast-1 \\
  --object-lock-enabled-for-bucket

aws s3api put-object-lock-configuration \\
  --bucket example-backups-immutable \\
  --object-lock-configuration \\
  '{"ObjectLockEnabled":"Enabled","Rule":{"DefaultRetention":{"Mode":"COMPLIANCE","Days":30}}}'

# Point restic at it
export RESTIC_REPOSITORY=s3:s3.ap-southeast-1.amazonaws.com/example-backups-immutable/restic
restic init`

const RESTORE_TEST = `# Restore the latest snapshot into an empty folder, then compare
restic restore latest --target /tmp/restore-test
diff -r ~/Documents /tmp/restore-test/home/$USER/Documents && echo "restore OK"`

const references = [
  { href: 'https://www.cisa.gov/stopransomware/ransomware-guide', en: 'CISA #StopRansomware Guide', km: 'CISA #StopRansomware Guide' },
  { href: 'https://www.cisa.gov/stopransomware', en: 'CISA StopRansomware.gov', km: 'CISA StopRansomware.gov' },
  { href: 'https://www.nomoreransom.org/', en: 'No More Ransom: free decryption tools', km: 'No More Ransom: ឧបករណ៍ឌិគ្រីបឥតគិតថ្លៃ' },
  { href: 'https://www.ic3.gov/', en: 'FBI Internet Crime Complaint Center (IC3)', km: 'FBI Internet Crime Complaint Center (IC3)' },
  { href: 'https://learn.microsoft.com/en-us/defender-endpoint/controlled-folder-access-overview', en: 'Microsoft: Controlled folder access', km: 'Microsoft: Controlled folder access' },
  { href: 'https://learn.microsoft.com/en-us/defender-endpoint/attack-surface-reduction-rules-reference', en: 'Microsoft: attack surface reduction rules reference', km: 'Microsoft: ឯកសារយោង attack surface reduction rules' },
  { href: 'https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked', en: 'Microsoft: macros from the internet are blocked by default', km: 'Microsoft: macros ពី internet ត្រូវបានបិទតាមលំនាំដើម' },
  { href: 'https://restic.readthedocs.io/en/stable/030_preparing_a_new_repo.html', en: 'restic: preparing a new repository', km: 'restic: ការរៀបចំ repository ថ្មី' },
  { href: 'https://github.com/restic/rest-server', en: 'restic REST server (append-only mode)', km: 'restic REST server (append-only mode)' },
  { href: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html', en: 'Amazon S3 Object Lock', km: 'Amazon S3 Object Lock' },
]

export const ransomwareDoc: Doc = {
  id: 'doc-secops-ransomware',
  slug: 'secops-ransomware',
  title: {
    en: 'Ransomware and Malware Defense',
    km: 'ការការពារ Ransomware និង Malware',
  },
  categoryId: 'security-operations',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Ransomware is malware that encrypts your files and demands payment
          for the key. Today most gangs also copy your data first and threaten
          to publish it. It is the attack most likely to stop a small business
          completely. The good news: the same few controls block most attacks,
          and good backups turn a disaster into a bad week. This page explains
          how attacks get in, how to prevent them, how to build backups that
          survive, and what to do if it happens.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          This page is about defense. It does not explain how malware is built
          or how to handle live samples. If you think you are infected right
          now, go to section 6.
        </div>

        <h2>1. Types of malware</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>What it does</th>
                <th>Main defense</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Ransomware</td><td>Encrypts files and often steals them first, then demands payment.</td><td>Offline or immutable backups, MFA, patching, EDR.</td></tr>
              <tr><td>Infostealer</td><td>Copies saved passwords, browser cookies and crypto wallets.</td><td>Password manager, passkeys, no pirated software, EDR.</td></tr>
              <tr><td>Trojan / loader</td><td>Looks harmless, then downloads other malware.</td><td>Application allow-listing, blocked macros, user training.</td></tr>
              <tr><td>Worm</td><td>Spreads by itself across the network.</td><td>Patching, network segmentation, closed SMB and RDP.</td></tr>
              <tr><td>Remote access tool (RAT)</td><td>Gives an attacker remote control of the machine.</td><td>EDR, outbound traffic monitoring, least privilege.</td></tr>
              <tr><td>Cryptominer</td><td>Uses your CPU or cloud account to mine cryptocurrency.</td><td>Billing alerts, patching, locked-down cloud keys.</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. How ransomware gets in</h2>
        <p>
          Attackers rarely use anything clever. The common entry points, again
          and again in CISA&apos;s advisories, are:
        </p>
        <ul>
          <li><strong>Phishing.</strong> An email with a malicious attachment or a link to a fake login page.</li>
          <li><strong>Stolen or guessed passwords</strong> on remote access: RDP, VPN or webmail without MFA. Infostealers sell these passwords in bulk.</li>
          <li><strong>Unpatched edge devices.</strong> VPN gateways, firewalls and file-transfer servers facing the internet, exploited within days of a public bug.</li>
          <li><strong>Exposed RDP.</strong> Remote Desktop open to the whole internet is scanned constantly.</li>
          <li><strong>Supply chain and IT providers.</strong> A compromised remote-management tool or vendor account. See <Link to="/docs/security-supply-chain">Supply Chain Security</Link>.</li>
        </ul>
        <p>
          After getting in, attackers usually spend days or weeks inside:
          they collect passwords, find the backups, delete or encrypt them,
          copy sensitive data out, and only then start the encryption. This is
          called <strong>double extortion</strong>: pay to get your files back,
          and pay again so the stolen data is not published. That waiting time
          is your chance to detect them (section 5).
        </p>

        <h2>3. Prevention: the controls that matter most</h2>
        <p>
          These follow the prevention list in the CISA #StopRansomware Guide,
          in rough order of value for a small team:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Control</th>
                <th>What to do</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>MFA everywhere</td><td>Turn on MFA for email, VPN, remote access, admin accounts and cloud consoles. Prefer phishing-resistant MFA (passkeys, security keys).</td></tr>
              <tr><td>Patch edge devices first</td><td>VPNs, firewalls and anything internet-facing get patched within days, not months. Track the CISA Known Exploited Vulnerabilities list. See <Link to="/docs/secops-vulnerability-management">Vulnerability Management</Link>.</td></tr>
              <tr><td>No RDP on the internet</td><td>Close port 3389 to the world. Put remote access behind a VPN or a zero-trust gateway with MFA.</td></tr>
              <tr><td>Least privilege</td><td>Daily work with normal accounts. Separate admin accounts, used only for admin work. Remove local admin rights from users.</td></tr>
              <tr><td>Block macros and untrusted apps</td><td>Keep Office&apos;s default block on internet macros. Use application allow-listing (Windows App Control or AppLocker) where possible.</td></tr>
              <tr><td>EDR / antivirus</td><td>Every endpoint and server has endpoint protection turned on and reporting to someone. Microsoft Defender is built into Windows.</td></tr>
              <tr><td>Segmentation</td><td>Servers, workstations and backups on separate networks, so one infected laptop cannot reach everything. See <Link to="/docs/network-firewalls">Firewalls and Segmentation</Link>.</td></tr>
              <tr><td>Backups that survive</td><td>Offline or immutable copies that the attacker cannot delete, tested regularly (section 4).</td></tr>
            </tbody>
          </table>
        </div>
        <p>On Windows, check Defender and turn on two built-in protections:</p>
        <pre>
          <code>{DEFENDER_STATUS}</code>
        </pre>
        <p>
          <em>Controlled folder access</em> stops unknown apps from changing
          files in protected folders, which blocks many ransomware strains.
          Some legitimate apps will be blocked too; allow them one by one. Run
          attack surface reduction rules in <code>AuditMode</code> for a week
          before switching to <code>Enabled</code>.
        </p>
        <p>Check what your machines expose to the network:</p>
        <pre>
          <code>{EXPOSED_SERVICES}</code>
        </pre>

        <h2>4. Backups that survive an attack</h2>
        <p>
          Ransomware operators look for backups first. A backup on a mapped
          network drive, or in a cloud account the infected server can log in
          to, will be encrypted or deleted along with everything else. Use the{' '}
          <strong>3-2-1-1-0 rule</strong>:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Number</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>3</td><td>Three copies of your data: the original and two backups.</td></tr>
              <tr><td>2</td><td>On two different kinds of storage (for example a disk and cloud storage).</td></tr>
              <tr><td>1</td><td>One copy off-site, in a different place.</td></tr>
              <tr><td>1</td><td>One copy offline or immutable: disconnected, or locked so nobody can change or delete it for a set time.</td></tr>
              <tr><td>0</td><td>Zero errors when you test a restore.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <Ext href="https://restic.net/">restic</Ext> is a free, encrypted
          backup tool that works with local disks, SFTP and cloud storage. A
          basic backup to an external disk:
        </p>
        <pre>
          <code>{RESTIC_LOCAL}</code>
        </pre>
        <p>
          Unplug that disk after the backup: an unplugged disk is an offline
          copy. For automatic backups you need storage that refuses deletion.
          Two options:
        </p>
        <p>
          <strong>Append-only REST server.</strong> The restic REST server can
          run in append-only mode. Machines being backed up can add snapshots
          but cannot delete or change old ones, even if they are compromised.
          Run <code>forget</code> and <code>prune</code> only from the backup
          server itself.
        </p>
        <pre>
          <code>{REST_SERVER}</code>
        </pre>
        <p>
          <strong>S3 Object Lock.</strong> In compliance mode, no user, not
          even the account root user, can delete a locked object version before
          its retention period ends.
        </p>
        <pre>
          <code>{OBJECT_LOCK}</code>
        </pre>
        <div className="doc__note">
          restic does not manage Object Lock itself. When restic deletes old
          data, S3 only adds a delete marker; the locked versions stay and can
          be recovered until retention ends. Storage costs grow for that
          period, so choose the retention (30 days here) with care. Also keep
          the backup credentials away from the servers being backed up where
          you can: use an IAM user or role that can write but not delete.
        </div>
        <p>
          A backup you have never restored is a guess. Test a restore at least
          every quarter, and after every big change:
        </p>
        <pre>
          <code>{RESTORE_TEST}</code>
        </pre>

        <h2>5. Signs of an attack in progress</h2>
        <p>Catching attackers before encryption saves the most. Watch for:</p>
        <ul>
          <li>EDR alerts about credential dumping tools, or Defender being turned off.</li>
          <li>New admin accounts, or normal accounts added to admin groups.</li>
          <li>Logins at unusual hours, from new countries, or many failed logins followed by a success.</li>
          <li>Backup jobs failing, backup storage being deleted, or shadow copies being removed.</li>
          <li>Large uploads to unfamiliar cloud storage (data being stolen).</li>
          <li>Remote management tools appearing on machines where nobody installed them.</li>
          <li>Many files suddenly renamed with a new extension, and ransom notes in folders.</li>
        </ul>
        <p>
          Collect these signals centrally so someone sees them. See{' '}
          <Link to="/docs/secops-logging">Logging and SIEM</Link>.
        </p>

        <h2>6. If it happens: first response</h2>
        <ol>
          <li><strong>Isolate.</strong> Disconnect affected machines from the network: unplug the cable, turn off Wi-Fi, or isolate them from your EDR console. Do this before anything else.</li>
          <li><strong>Do not power off blindly.</strong> Memory holds evidence and sometimes encryption keys. CISA advises powering devices down only if you cannot disconnect them from the network.</li>
          <li><strong>Protect the backups.</strong> Disconnect backup systems and check they are untouched.</li>
          <li><strong>Call for help.</strong> Start your incident response plan; contact your incident response provider or insurer. See <Link to="/docs/secops-incident-response">Incident Response</Link>.</li>
          <li><strong>Use a clean channel.</strong> Assume email and chat may be watched. Use phones or an out-of-band channel.</li>
          <li><strong>Report.</strong> Report to the police and your national CERT. In the United States, report to the FBI (IC3) and CISA.</li>
          <li><strong>Identify the strain.</strong> Check <Ext href="https://www.nomoreransom.org/">No More Ransom</Ext>: law enforcement and security companies publish free decryptors for some families.</li>
        </ol>
        <p>
          <strong>Should you pay?</strong> The FBI and CISA advise against it.
          Payment does not guarantee a working key, does not stop the stolen
          data from being leaked or sold, marks you as a payer for future
          attacks, and can break sanctions law if the group is sanctioned.
          Make that decision with lawyers and law enforcement, never alone.
        </p>

        <h2>7. Recovery order</h2>
        <ol>
          <li>Find out how they got in, and close that door first, or they will come back.</li>
          <li>Rebuild affected machines from clean images instead of &ldquo;cleaning&rdquo; them.</li>
          <li>Reset every password and key: users, admins, service accounts, API keys, VPN. In Active Directory, reset the <code>krbtgt</code> password twice.</li>
          <li>Restore from a backup made before the attacker got in, and scan it before putting it back.</li>
          <li>Bring back the most critical services first: identity, then core business apps, then the rest.</li>
          <li>Watch closely for weeks afterwards, and hold a blameless review.</li>
        </ol>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>MFA is on for email, VPN, remote access, cloud consoles and every admin account.</li>
          <li>No RDP or SMB is open to the internet.</li>
          <li>Internet-facing devices are patched within days, using the CISA KEV list.</li>
          <li>Users work without admin rights; admins use separate accounts.</li>
          <li>Internet macros stay blocked; EDR or Defender runs everywhere and someone reads the alerts.</li>
          <li>Backups follow 3-2-1-1-0, with an offline or immutable copy.</li>
          <li>Backup credentials cannot delete backups.</li>
          <li>A restore is tested at least every quarter.</li>
          <li>Everyone knows the first step: isolate, then call for help.</li>
        </ul>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.en}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          Ransomware គឺជា malware ដែល encrypt ឯកសាររបស់អ្នក ហើយទាមទារប្រាក់ដើម្បីទទួលបាន key។
          សព្វថ្ងៃ ក្រុមភាគច្រើនក៏ចម្លងទិន្នន័យរបស់អ្នកជាមុនសិន ហើយគំរាមបង្ហោះវាជាសាធារណៈ។
          វាជាការវាយប្រហារដែលទំនងបំផុតធ្វើឱ្យអាជីវកម្មតូចមួយឈប់ដំណើរការទាំងស្រុង។ ដំណឹងល្អគឺ
          controls មួយចំនួនតូចដដែល អាចរារាំងការវាយប្រហារភាគច្រើន ហើយ backups ល្អប្រែក្លាយគ្រោះមហន្តរាយ
          ទៅជាសប្តាហ៍អាក្រក់មួយប៉ុណ្ណោះ។ ទំព័រនេះពន្យល់ពីរបៀបដែលការវាយប្រហារចូល របៀបការពារ
          របៀបបង្កើត backups ដែលនៅរស់ និងអ្វីដែលត្រូវធ្វើបើវាកើតឡើង។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          ទំព័រនេះនិយាយអំពីការការពារ។ វាមិនពន្យល់ពីរបៀបបង្កើត malware ឬរបៀបកាន់កាប់គំរូ malware
          ពិតៗទេ។ បើអ្នកគិតថាកំពុងឆ្លងមេរោគឥឡូវនេះ សូមទៅផ្នែកទី 6។
        </div>

        <h2>1. ប្រភេទ malware</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>អ្វីដែលវាធ្វើ</th>
                <th>ការការពារចម្បង</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Ransomware</td><td>Encrypt ឯកសារ ហើយជាញឹកញាប់លួចវាមុន រួចទាមទារប្រាក់។</td><td>Backups offline ឬ immutable, MFA, patching, EDR។</td></tr>
              <tr><td>Infostealer</td><td>ចម្លង passwords ដែលរក្សាទុក cookies របស់ browser និង crypto wallets។</td><td>Password manager, passkeys, មិនប្រើ software លួចចម្លង, EDR។</td></tr>
              <tr><td>Trojan / loader</td><td>មើលទៅគ្មានគ្រោះថ្នាក់ រួចទាញយក malware ផ្សេងទៀត។</td><td>Application allow-listing, បិទ macros, បណ្តុះបណ្តាលអ្នកប្រើ។</td></tr>
              <tr><td>Worm</td><td>រីករាលដាលដោយខ្លួនឯងពាសពេញបណ្តាញ។</td><td>Patching, network segmentation, បិទ SMB និង RDP។</td></tr>
              <tr><td>Remote access tool (RAT)</td><td>ផ្តល់ឱ្យអ្នកវាយប្រហារនូវការបញ្ជាម៉ាស៊ីនពីចម្ងាយ។</td><td>EDR, តាមដាន traffic ចេញ, least privilege។</td></tr>
              <tr><td>Cryptominer</td><td>ប្រើ CPU ឬគណនី cloud របស់អ្នកដើម្បីជីក cryptocurrency។</td><td>Billing alerts, patching, ការការពារ cloud keys។</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. របៀបដែល ransomware ចូល</h2>
        <p>
          អ្នកវាយប្រហារកម្រប្រើអ្វីដែលឆ្លាតវៃណាស់។ ច្រកចូលទូទៅ ដែលឃើញម្តងហើយម្តងទៀតក្នុង advisories
          របស់ CISA គឺ៖
        </p>
        <ul>
          <li><strong>Phishing។</strong> Email ដែលមានឯកសារភ្ជាប់គ្រោះថ្នាក់ ឬ link ទៅទំព័រ login ក្លែងក្លាយ។</li>
          <li><strong>Passwords ដែលត្រូវបានលួច ឬទាយត្រូវ</strong> លើ remote access៖ RDP, VPN ឬ webmail ដែលគ្មាន MFA។ Infostealers លក់ passwords ទាំងនេះជាដុំៗ។</li>
          <li><strong>Edge devices ដែលមិនទាន់ patch។</strong> VPN gateways, firewalls និង file-transfer servers ដែលបើកទៅ internet ត្រូវបានវាយប្រហារក្នុងរយៈពេលប៉ុន្មានថ្ងៃ បន្ទាប់ពី bug ត្រូវបានប្រកាសជាសាធារណៈ។</li>
          <li><strong>RDP ដែលបើកចំហ។</strong> Remote Desktop ដែលបើកទៅ internet ទាំងមូល ត្រូវបានគេ scan ជានិច្ច។</li>
          <li><strong>Supply chain និងអ្នកផ្តល់សេវា IT។</strong> Remote-management tool ឬគណនី vendor ដែលត្រូវបានវាយលុក។ សូមមើល <Link to="/docs/security-supply-chain">សុវត្ថិភាព Supply Chain</Link>។</li>
        </ul>
        <p>
          ក្រោយពេលចូលបាន អ្នកវាយប្រហារជាធម្មតាស្នាក់នៅខាងក្នុងច្រើនថ្ងៃ ឬច្រើនសប្តាហ៍៖
          ពួកគេប្រមូល passwords ស្វែងរក backups លុប ឬ encrypt វា ចម្លងទិន្នន័យសំខាន់ៗចេញ
          ហើយទើបចាប់ផ្តើម encrypt។ នេះហៅថា <strong>double extortion</strong>៖ បង់ដើម្បីបានឯកសារមកវិញ
          ហើយបង់ម្តងទៀតដើម្បីកុំឱ្យទិន្នន័យដែលលួចត្រូវបានបង្ហោះ។ ពេលរង់ចាំនោះ គឺជាឱកាសរបស់អ្នកដើម្បីរកឃើញពួកគេ
          (ផ្នែកទី 5)។
        </p>

        <h2>3. ការការពារ៖ controls ដែលសំខាន់បំផុត</h2>
        <p>
          ទាំងនេះតាមបញ្ជីការការពារក្នុង CISA #StopRansomware Guide តាមលំដាប់តម្លៃប្រហាក់ប្រហែល
          សម្រាប់ក្រុមតូចមួយ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Control</th>
                <th>អ្វីដែលត្រូវធ្វើ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>MFA គ្រប់ទីកន្លែង</td><td>បើក MFA សម្រាប់ email, VPN, remote access, គណនី admin និង cloud consoles។ ជ្រើស MFA ដែលធន់នឹង phishing (passkeys, security keys)។</td></tr>
              <tr><td>Patch edge devices មុនគេ</td><td>VPNs, firewalls និងអ្វីៗដែលបើកទៅ internet ត្រូវ patch ក្នុងរយៈពេលប៉ុន្មានថ្ងៃ មិនមែនប៉ុន្មានខែទេ។ តាមដានបញ្ជី CISA Known Exploited Vulnerabilities។ សូមមើល <Link to="/docs/secops-vulnerability-management">ការគ្រប់គ្រងភាពងាយរងគ្រោះ</Link>។</td></tr>
              <tr><td>គ្មាន RDP លើ internet</td><td>បិទ port 3389 ពីពិភពលោក។ ដាក់ remote access នៅក្រោយ VPN ឬ zero-trust gateway ដែលមាន MFA។</td></tr>
              <tr><td>Least privilege</td><td>ការងារប្រចាំថ្ងៃប្រើគណនីធម្មតា។ គណនី admin ដាច់ដោយឡែក ប្រើសម្រាប់តែការងារ admin។ ដកសិទ្ធិ local admin ពីអ្នកប្រើ។</td></tr>
              <tr><td>បិទ macros និង apps មិនគួរទុកចិត្ត</td><td>រក្សាការបិទ internet macros តាមលំនាំដើមរបស់ Office។ ប្រើ application allow-listing (Windows App Control ឬ AppLocker) នៅពេលអាចធ្វើបាន។</td></tr>
              <tr><td>EDR / antivirus</td><td>គ្រប់ endpoint និង server មាន endpoint protection ដំណើរការ ហើយរាយការណ៍ទៅមនុស្សណាម្នាក់។ Microsoft Defender មានស្រាប់ក្នុង Windows។</td></tr>
              <tr><td>Segmentation</td><td>Servers, workstations និង backups នៅលើបណ្តាញដាច់ដោយឡែក ដើម្បីកុំឱ្យ laptop ឆ្លងមេរោគមួយអាចទៅដល់អ្វីៗទាំងអស់។ សូមមើល <Link to="/docs/network-firewalls">Firewalls និង Segmentation</Link>។</td></tr>
              <tr><td>Backups ដែលនៅរស់</td><td>ច្បាប់ចម្លង offline ឬ immutable ដែលអ្នកវាយប្រហារមិនអាចលុបបាន ហើយត្រូវបានសាកល្បងជាទៀងទាត់ (ផ្នែកទី 4)។</td></tr>
            </tbody>
          </table>
        </div>
        <p>នៅលើ Windows ពិនិត្យ Defender ហើយបើកការការពារដែលមានស្រាប់ពីរ៖</p>
        <pre>
          <code>{DEFENDER_STATUS}</code>
        </pre>
        <p>
          <em>Controlled folder access</em> រារាំង apps មិនស្គាល់ពីការផ្លាស់ប្តូរឯកសារក្នុង folders ដែលការពារ
          ដែលរារាំង ransomware ជាច្រើនប្រភេទ។ Apps ស្របច្បាប់ខ្លះក៏នឹងត្រូវរារាំងដែរ សូមអនុញ្ញាតវាម្តងមួយៗ។
          ដំណើរការ attack surface reduction rules ក្នុង <code>AuditMode</code> រយៈពេលមួយសប្តាហ៍
          មុនពេលប្តូរទៅ <code>Enabled</code>។
        </p>
        <p>ពិនិត្យថាម៉ាស៊ីនរបស់អ្នកបើកអ្វីខ្លះទៅបណ្តាញ៖</p>
        <pre>
          <code>{EXPOSED_SERVICES}</code>
        </pre>

        <h2>4. Backups ដែលនៅរស់ក្រោយការវាយប្រហារ</h2>
        <p>
          អ្នកដំណើរការ ransomware ស្វែងរក backups មុនគេ។ Backup នៅលើ network drive ដែល map រួច
          ឬក្នុងគណនី cloud ដែល server ឆ្លងមេរោគអាច login ចូលបាន នឹងត្រូវ encrypt ឬលុបរួមជាមួយអ្វីៗផ្សេងទៀត។
          សូមប្រើ <strong>ច្បាប់ 3-2-1-1-0</strong>៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>លេខ</th>
                <th>អត្ថន័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>3</td><td>ទិន្នន័យបីច្បាប់៖ ច្បាប់ដើម និង backups ពីរ។</td></tr>
              <tr><td>2</td><td>នៅលើកន្លែងផ្ទុកពីរប្រភេទខុសគ្នា (ឧទាហរណ៍ disk និង cloud storage)។</td></tr>
              <tr><td>1</td><td>ច្បាប់មួយនៅ off-site គឺនៅកន្លែងផ្សេង។</td></tr>
              <tr><td>1</td><td>ច្បាប់មួយ offline ឬ immutable៖ ផ្តាច់ចេញ ឬចាក់សោ ដើម្បីកុំឱ្យនរណាម្នាក់អាចផ្លាស់ប្តូរ ឬលុបវាក្នុងរយៈពេលកំណត់។</td></tr>
              <tr><td>0</td><td>សូន្យកំហុស នៅពេលអ្នកសាកល្បង restore។</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <Ext href="https://restic.net/">restic</Ext> គឺជាឧបករណ៍ backup ឥតគិតថ្លៃ ដែល encrypt
          ហើយដំណើរការជាមួយ local disks, SFTP និង cloud storage។ Backup មូលដ្ឋានទៅ disk ខាងក្រៅ៖
        </p>
        <pre>
          <code>{RESTIC_LOCAL}</code>
        </pre>
        <p>
          ដក disk នោះចេញក្រោយ backup រួច៖ disk ដែលដកចេញ គឺជាច្បាប់ចម្លង offline។ សម្រាប់ backups
          ស្វ័យប្រវត្តិ អ្នកត្រូវការកន្លែងផ្ទុកដែលបដិសេធការលុប។ ជម្រើសពីរ៖
        </p>
        <p>
          <strong>Append-only REST server។</strong> restic REST server អាចដំណើរការក្នុង append-only mode។
          ម៉ាស៊ីនដែលត្រូវ backup អាចបន្ថែម snapshots ប៉ុន្តែមិនអាចលុប ឬផ្លាស់ប្តូរ snapshots ចាស់ៗបានទេ
          ទោះបីវាត្រូវបានវាយលុកក៏ដោយ។ ដំណើរការ <code>forget</code> និង <code>prune</code> តែពី backup server
          ផ្ទាល់ប៉ុណ្ណោះ។
        </p>
        <pre>
          <code>{REST_SERVER}</code>
        </pre>
        <p>
          <strong>S3 Object Lock។</strong> ក្នុង compliance mode គ្មានអ្នកប្រើណាម្នាក់ សូម្បីតែ root user
          របស់គណនី អាចលុប object version ដែលចាក់សោ មុនពេលរយៈពេល retention របស់វាចប់បានទេ។
        </p>
        <pre>
          <code>{OBJECT_LOCK}</code>
        </pre>
        <div className="doc__note">
          restic មិនគ្រប់គ្រង Object Lock ដោយខ្លួនឯងទេ។ នៅពេល restic លុបទិន្នន័យចាស់ S3 គ្រាន់តែបន្ថែម
          delete marker; versions ដែលចាក់សោនៅតែមាន ហើយអាចយកមកវិញបាន រហូតដល់ retention ចប់។
          ថ្លៃផ្ទុកកើនឡើងក្នុងរយៈពេលនោះ ដូច្នេះជ្រើស retention (30 ថ្ងៃនៅទីនេះ) ដោយប្រុងប្រយ័ត្ន។
          ហើយរក្សា credentials របស់ backup ឱ្យឆ្ងាយពី servers ដែលត្រូវ backup នៅពេលអាចធ្វើបាន៖
          ប្រើ IAM user ឬ role ដែលអាចសរសេរ ប៉ុន្តែមិនអាចលុប។
        </div>
        <p>
          Backup ដែលអ្នកមិនដែល restore គឺគ្រាន់តែជាការទាយ។ សាកល្បង restore យ៉ាងហោចណាស់រៀងរាល់ត្រីមាស
          និងក្រោយរាល់ការផ្លាស់ប្តូរធំៗ៖
        </p>
        <pre>
          <code>{RESTORE_TEST}</code>
        </pre>

        <h2>5. សញ្ញានៃការវាយប្រហារដែលកំពុងកើតឡើង</h2>
        <p>ការចាប់អ្នកវាយប្រហារមុនពេល encrypt សង្គ្រោះបានច្រើនបំផុត។ សូមតាមដាន៖</p>
        <ul>
          <li>EDR alerts អំពីឧបករណ៍ទាញយក credentials ឬ Defender ត្រូវបានបិទ។</li>
          <li>គណនី admin ថ្មី ឬគណនីធម្មតាត្រូវបានបន្ថែមទៅក្រុម admin។</li>
          <li>ការ login នៅម៉ោងមិនធម្មតា ពីប្រទេសថ្មី ឬ login បរាជ័យច្រើនដង រួចជោគជ័យ។</li>
          <li>Backup jobs បរាជ័យ កន្លែងផ្ទុក backup ត្រូវបានលុប ឬ shadow copies ត្រូវបានដកចេញ។</li>
          <li>ការ upload ធំៗទៅ cloud storage មិនស្គាល់ (ទិន្នន័យកំពុងត្រូវលួច)។</li>
          <li>Remote management tools លេចឡើងលើម៉ាស៊ីន ដែលគ្មាននរណាដំឡើង។</li>
          <li>ឯកសារជាច្រើនត្រូវបានប្តូរឈ្មោះភ្លាមៗជាមួយ extension ថ្មី ហើយមាន ransom notes ក្នុង folders។</li>
        </ul>
        <p>
          ប្រមូលសញ្ញាទាំងនេះនៅកន្លែងតែមួយ ដើម្បីឱ្យមាននរណាម្នាក់ឃើញវា។ សូមមើល{' '}
          <Link to="/docs/secops-logging">Logging និង SIEM</Link>។
        </p>

        <h2>6. បើវាកើតឡើង៖ ការឆ្លើយតបដំបូង</h2>
        <ol>
          <li><strong>ញែកដាច់។</strong> ផ្តាច់ម៉ាស៊ីនដែលរងផលប៉ះពាល់ពីបណ្តាញ៖ ដកខ្សែ បិទ Wi-Fi ឬញែកវាពី EDR console។ ធ្វើវាមុនអ្វីផ្សេងទាំងអស់។</li>
          <li><strong>កុំបិទម៉ាស៊ីនដោយមិនគិត។</strong> Memory ផ្ទុកភស្តុតាង ហើយពេលខ្លះផ្ទុក encryption keys។ CISA ណែនាំឱ្យបិទឧបករណ៍ តែនៅពេលអ្នកមិនអាចផ្តាច់វាពីបណ្តាញបានប៉ុណ្ណោះ។</li>
          <li><strong>ការពារ backups។</strong> ផ្តាច់ប្រព័ន្ធ backup ហើយពិនិត្យថាវាមិនត្រូវបានប៉ះពាល់។</li>
          <li><strong>ហៅជំនួយ។</strong> ចាប់ផ្តើមផែនការឆ្លើយតបឧប្បត្តិហេតុ ទាក់ទងអ្នកផ្តល់សេវាឆ្លើយតបឧប្បត្តិហេតុ ឬក្រុមហ៊ុនធានារ៉ាប់រង។ សូមមើល <Link to="/docs/secops-incident-response">ការឆ្លើយតបឧប្បត្តិហេតុ</Link>។</li>
          <li><strong>ប្រើបណ្តាញទំនាក់ទំនងស្អាត។</strong> សន្មតថា email និង chat អាចកំពុងត្រូវតាមដាន។ ប្រើទូរស័ព្ទ ឬបណ្តាញ out-of-band។</li>
          <li><strong>រាយការណ៍។</strong> រាយការណ៍ទៅប៉ូលិស និង CERT ជាតិរបស់អ្នក។ នៅសហរដ្ឋអាមេរិក រាយការណ៍ទៅ FBI (IC3) និង CISA។</li>
          <li><strong>កំណត់ប្រភេទ។</strong> ពិនិត្យ <Ext href="https://www.nomoreransom.org/">No More Ransom</Ext>៖ អាជ្ញាធរ និងក្រុមហ៊ុនសុវត្ថិភាព បោះពុម្ព decryptors ឥតគិតថ្លៃសម្រាប់ក្រុមមួយចំនួន។</li>
        </ol>
        <p>
          <strong>តើគួរបង់ប្រាក់ទេ?</strong> FBI និង CISA ណែនាំកុំបង់។ ការបង់ប្រាក់មិនធានាថាបាន key
          ដែលដំណើរការទេ មិនបញ្ឈប់ទិន្នន័យដែលលួចពីការលេចធ្លាយ ឬការលក់ទេ សម្គាល់អ្នកជាអ្នកបង់សម្រាប់ការវាយប្រហារលើកក្រោយ
          ហើយអាចល្មើសច្បាប់ទណ្ឌកម្ម បើក្រុមនោះស្ថិតក្រោមទណ្ឌកម្ម។ សម្រេចចិត្តរឿងនេះជាមួយមេធាវី
          និងអាជ្ញាធរ កុំសម្រេចតែម្នាក់ឯង។
        </p>

        <h2>7. លំដាប់នៃការស្តារឡើងវិញ</h2>
        <ol>
          <li>ស្វែងយល់ថាពួកគេចូលដោយរបៀបណា ហើយបិទទ្វារនោះមុនគេ បើមិនដូច្នោះទេពួកគេនឹងត្រឡប់មកវិញ។</li>
          <li>សាងសង់ម៉ាស៊ីនដែលរងផលប៉ះពាល់ឡើងវិញពី images ស្អាត ជំនួសឱ្យការ &ldquo;សម្អាត&rdquo; វា។</li>
          <li>Reset គ្រប់ password និង key៖ អ្នកប្រើ admins, service accounts, API keys, VPN។ ក្នុង Active Directory reset password របស់ <code>krbtgt</code> ពីរដង។</li>
          <li>Restore ពី backup ដែលបានធ្វើមុនពេលអ្នកវាយប្រហារចូល ហើយ scan វាមុនដាក់ត្រឡប់មកវិញ។</li>
          <li>នាំសេវាសំខាន់បំផុតមកវិញមុន៖ identity បន្ទាប់មក apps អាជីវកម្មស្នូល ហើយបន្ទាប់មកផ្សេងៗ។</li>
          <li>តាមដានយ៉ាងដិតដល់ច្រើនសប្តាហ៍បន្ទាប់ ហើយធ្វើការពិនិត្យឡើងវិញដោយមិនបន្ទោស។</li>
        </ol>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>MFA ត្រូវបានបើកសម្រាប់ email, VPN, remote access, cloud consoles និងគ្រប់គណនី admin។</li>
          <li>គ្មាន RDP ឬ SMB បើកទៅ internet។</li>
          <li>ឧបករណ៍ដែលបើកទៅ internet ត្រូវបាន patch ក្នុងរយៈពេលប៉ុន្មានថ្ងៃ ដោយប្រើបញ្ជី CISA KEV។</li>
          <li>អ្នកប្រើធ្វើការដោយគ្មានសិទ្ធិ admin; admins ប្រើគណនីដាច់ដោយឡែក។</li>
          <li>Internet macros នៅតែបិទ; EDR ឬ Defender ដំណើរការគ្រប់ទីកន្លែង ហើយមាននរណាម្នាក់អាន alerts។</li>
          <li>Backups អនុវត្តតាម 3-2-1-1-0 ជាមួយច្បាប់ចម្លង offline ឬ immutable។</li>
          <li>Credentials របស់ backup មិនអាចលុប backups បានទេ។</li>
          <li>ការ restore ត្រូវបានសាកល្បងយ៉ាងហោចណាស់រៀងរាល់ត្រីមាស។</li>
          <li>អ្នករាល់គ្នាដឹងជំហានដំបូង៖ ញែកដាច់ រួចហៅជំនួយ។</li>
        </ul>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.km}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
  },
}
