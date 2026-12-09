import type { LocalizedLearn } from '../security/learnTypes'

const BACKUP_LAB = `docker run --rm -e RESTIC_PASSWORD=practice-only-password \\
  --entrypoint sh restic/restic:latest -c '
mkdir -p /lab/data && cd /lab
printf "invoice 001\\n" > data/invoice.txt
printf "client list\\n" > data/clients.txt
restic init --repo /lab/backup-repo
restic backup --repo /lab/backup-repo /lab/data
echo "encrypted-garbage" > data/invoice.txt      # pretend ransomware hit
restic snapshots --repo /lab/backup-repo
restic restore latest --repo /lab/backup-repo --target /lab/restored
cat /lab/restored/lab/data/invoice.txt
restic check --repo /lab/backup-repo'`

const BACKUP_OUTPUT = `created restic repository eec4ed9eb9 at /lab/backup-repo
...
Files:           2 new,     0 changed,     0 unmodified
snapshot 31bfb890 saved
ID        Time                 Host          Tags        Paths      Size
------------------------------------------------------------------------
31bfb890  2026-12-08 14:49:52  8eecff3e28ec              /lab/data  24 B
------------------------------------------------------------------------
1 snapshots
restoring snapshot 31bfb890 of [/lab/data] ... to /lab/restored
Summary: Restored 4 files/dirs (24 B) in 0:00
invoice 001
...
no errors were found`

const EXPOSURE_LAB = `# Linux
sudo ss -tlnp

# macOS
sudo lsof -nP -iTCP -sTCP:LISTEN

# Windows PowerShell (as Administrator)
Get-NetTCPConnection -State Listen | Sort-Object LocalPort |
  Select-Object LocalAddress, LocalPort, OwningProcess
Get-MpComputerStatus | Select-Object RealTimeProtectionEnabled, AntivirusSignatureLastUpdated
Get-MpPreference | Select-Object EnableControlledFolderAccess`

export const ransomwareLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 12,
      level: 'intermediate',
      points: [
        'The main types of malware and how ransomware usually gets in.',
        'The handful of controls that block most attacks: MFA, patching, no exposed RDP, least privilege, EDR.',
        'How to build backups that ransomware cannot delete (3-2-1-1-0, append-only, Object Lock).',
        'The first steps when an attack happens, and the right recovery order.',
      ],
    },
    terms: [
      { term: 'Ransomware', meaning: 'Malware that encrypts files and demands payment for the key.' },
      { term: 'Double extortion', meaning: 'Stealing data before encrypting it, then threatening to publish it unless you pay.' },
      { term: 'EDR', meaning: 'Endpoint Detection and Response: software on each computer that spots and stops suspicious behaviour.' },
      { term: 'Immutable backup', meaning: 'A backup that cannot be changed or deleted for a set time, even by an admin.' },
      { term: 'Air gap / offline copy', meaning: 'A backup that is physically or logically disconnected from your network.' },
      { term: 'RDP', meaning: 'Remote Desktop Protocol, used to control Windows machines remotely. A favourite target when exposed.' },
      { term: 'Isolation', meaning: 'Cutting an infected machine off the network so the attack cannot spread.' },
    ],
    exercises: [
      {
        title: 'Back up, "lose" a file, and restore it',
        goal: 'Practise the restore test that proves a backup works.',
        task: (
          <>
            <p>
              This runs entirely inside a throwaway Docker container. It backs
              up two files, overwrites one as if ransomware had hit, then
              restores from the snapshot:
            </p>
            <pre>
              <code>{BACKUP_LAB}</code>
            </pre>
            <p>What does the restored file contain? What does <code>restic check</code> prove?</p>
          </>
        ),
        hint: <p>Look at the last <code>cat</code> line and the last line of output.</p>,
        answer: (
          <>
            <p>Real output from a run (IDs and times will differ):</p>
            <pre>
              <code>{BACKUP_OUTPUT}</code>
            </pre>
            <p>
              The restored file still says <code>invoice 001</code>: the
              snapshot was taken before the damage. <code>restic check</code>{' '}
              proves the repository is consistent, but only a real restore
              proves you can get your data back. In real life the repository
              must also be out of the attacker&apos;s reach.
            </p>
          </>
        ),
      },
      {
        title: 'Audit your own machine for exposed services',
        goal: 'Find remote-access services that ransomware gangs scan for.',
        task: (
          <>
            <p>On your own computer, list what is listening, and on Windows check Defender:</p>
            <pre>
              <code>{EXPOSURE_LAB}</code>
            </pre>
            <p>
              Write down every port listening on <code>0.0.0.0</code> or{' '}
              <code>::</code> (all interfaces). For each one: do you need it,
              and should it be reachable from other machines?
            </p>
          </>
        ),
        hint: (
          <p>
            Pay special attention to 3389 (RDP), 445 (SMB), 22 (SSH) and 5900
            (VNC). Addresses like <code>127.0.0.1</code> are only reachable
            from the machine itself.
          </p>
        ),
        answer: (
          <>
            <p>
              A good result: remote-access ports are either not listening, or
              listen only on localhost or a VPN interface. If 3389 or 445 is
              open on a laptop you take to cafés, turn the service off or block
              it in the firewall. On Windows, real-time protection should be{' '}
              <code>True</code>, signatures updated within the last day, and
              Controlled folder access <code>1</code> (enabled) or{' '}
              <code>2</code> (audit) while you test.
            </p>
          </>
        ),
      },
      {
        title: 'Tabletop: Monday morning ransom note',
        goal: 'Put the first-response steps in the right order under pressure.',
        task: (
          <>
            <p>
              At 08:10 an accountant reports that files on the shared drive
              have a new <code>.locked</code> extension and there is a text
              file demanding payment. Put these actions in order:
            </p>
            <ol type="a">
              <li>Restore files from last night&apos;s backup to the shared drive.</li>
              <li>Disconnect the accountant&apos;s PC and the file server from the network.</li>
              <li>Check whether the backup system is untouched, and disconnect it.</li>
              <li>Call your incident response contact using a phone, not email.</li>
              <li>Find out how the attacker got in.</li>
              <li>Reset passwords for all accounts.</li>
            </ol>
          </>
        ),
        hint: <p>Stop the spread first. Restoring too early can hand fresh files to an attacker who is still inside.</p>,
        answer: (
          <p>
            <strong>b, c, d, e, f, a.</strong> Isolate first, protect the
            backups, get help on a clean channel, then find the entry point and
            reset credentials (from clean machines). Restore last, from a
            backup made before the intrusion, onto rebuilt systems. Restoring
            first (a) while the attacker still has access means it can be
            encrypted again within hours.
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'Which is the most common way ransomware gangs get in?',
        options: [
          'Breaking strong encryption',
          'Phishing, stolen passwords on remote access without MFA, and unpatched internet-facing devices',
          'Physical break-ins',
        ],
        correct: 1,
        explanation: 'CISA advisories show the same entry points again and again: phishing, valid stolen credentials and exploited edge devices.',
      },
      {
        question: 'Your only backup is a network drive mapped on every PC. What is the problem?',
        options: [
          'Nothing, it is off the PC',
          'Ransomware on any PC can encrypt or delete it too',
          'Network drives are too slow',
        ],
        correct: 1,
        explanation: 'Anything the infected machine can write to, the ransomware can write to. You need an offline or immutable copy.',
      },
      {
        question: 'What does the extra "1" in 3-2-1-1-0 add?',
        options: [
          'One more cloud provider',
          'One copy that is offline or immutable',
          'One backup per day',
        ],
        correct: 1,
        explanation: 'It is the copy the attacker cannot reach or change, which is what saves you when everything else is hit.',
      },
      {
        question: 'You find a machine being encrypted. What first?',
        options: [
          'Pull the power cable immediately',
          'Disconnect it from the network',
          'Run a disk clean-up',
        ],
        correct: 1,
        explanation: 'Isolation stops the spread and keeps evidence in memory. CISA advises powering off only if you cannot disconnect it.',
      },
      {
        question: 'Why should you rebuild infected machines rather than clean them?',
        options: [
          'Rebuilding is faster in every case',
          'Attackers often leave backdoors that a clean-up misses',
          'Antivirus cannot run on infected machines',
        ],
        correct: 1,
        explanation: 'After weeks inside, attackers plant extra accounts and tools. Only a rebuild from a known-good image removes all of them with confidence.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 12,
      level: 'intermediate',
      points: [
        'ប្រភេទ malware ចម្បងៗ និងរបៀបដែល ransomware ជាធម្មតាចូល។',
        'Controls មួយចំនួនតូចដែលរារាំងការវាយប្រហារភាគច្រើន៖ MFA, patching, គ្មាន RDP បើកចំហ, least privilege, EDR។',
        'របៀបបង្កើត backups ដែល ransomware មិនអាចលុប (3-2-1-1-0, append-only, Object Lock)។',
        'ជំហានដំបូងនៅពេលការវាយប្រហារកើតឡើង និងលំដាប់ស្តារឡើងវិញត្រឹមត្រូវ។',
      ],
    },
    terms: [
      { term: 'Ransomware', meaning: 'Malware ដែល encrypt ឯកសារ ហើយទាមទារប្រាក់ដើម្បីបាន key។' },
      { term: 'Double extortion', meaning: 'ការលួចទិន្នន័យមុនពេល encrypt រួចគំរាមបង្ហោះវា បើអ្នកមិនបង់។' },
      { term: 'EDR', meaning: 'Endpoint Detection and Response៖ software លើកុំព្យូទ័រនីមួយៗ ដែលរកឃើញ និងបញ្ឈប់សកម្មភាពគួរឱ្យសង្ស័យ។' },
      { term: 'Immutable backup', meaning: 'Backup ដែលមិនអាចផ្លាស់ប្តូរ ឬលុបក្នុងរយៈពេលកំណត់ សូម្បីតែ admin។' },
      { term: 'Air gap / ច្បាប់ចម្លង offline', meaning: 'Backup ដែលផ្តាច់ចេញពីបណ្តាញរបស់អ្នក ដោយរូបវន្ត ឬដោយតក្កវិជ្ជា។' },
      { term: 'RDP', meaning: 'Remote Desktop Protocol ប្រើសម្រាប់បញ្ជាម៉ាស៊ីន Windows ពីចម្ងាយ។ ជាគោលដៅដែលគេចូលចិត្ត នៅពេលបើកចំហ។' },
      { term: 'ការញែកដាច់ (Isolation)', meaning: 'ការផ្តាច់ម៉ាស៊ីនឆ្លងមេរោគពីបណ្តាញ ដើម្បីកុំឱ្យការវាយប្រហាររីករាលដាល។' },
    ],
    exercises: [
      {
        title: 'Backup, "បាត់" ឯកសារ ហើយ restore វាមកវិញ',
        goal: 'អនុវត្តការសាកល្បង restore ដែលបញ្ជាក់ថា backup ដំណើរការ។',
        task: (
          <>
            <p>
              លំហាត់នេះដំណើរការទាំងស្រុងក្នុង Docker container បណ្តោះអាសន្ន។ វា backup ឯកសារពីរ
              សរសេរជាន់លើមួយដូចជា ransomware វាយប្រហារ រួច restore ពី snapshot៖
            </p>
            <pre>
              <code>{BACKUP_LAB}</code>
            </pre>
            <p>តើឯកសារដែល restore មានអ្វីខ្លះ? តើ <code>restic check</code> បញ្ជាក់អ្វី?</p>
          </>
        ),
        hint: <p>មើលបន្ទាត់ <code>cat</code> ចុងក្រោយ និងបន្ទាត់ output ចុងក្រោយ។</p>,
        answer: (
          <>
            <p>Output ពិតពីការដំណើរការមួយ (IDs និងពេលវេលានឹងខុសគ្នា)៖</p>
            <pre>
              <code>{BACKUP_OUTPUT}</code>
            </pre>
            <p>
              ឯកសារដែល restore នៅតែសរសេរថា <code>invoice 001</code>៖ snapshot ត្រូវបានថតមុនពេលខូចខាត។{' '}
              <code>restic check</code> បញ្ជាក់ថា repository ត្រឹមត្រូវ ប៉ុន្តែមានតែការ restore ពិតប៉ុណ្ណោះ
              ដែលបញ្ជាក់ថាអ្នកអាចយកទិន្នន័យមកវិញបាន។ ក្នុងជីវិតពិត repository ក៏ត្រូវនៅឆ្ងាយពីដៃអ្នកវាយប្រហារដែរ។
            </p>
          </>
        ),
      },
      {
        title: 'ពិនិត្យម៉ាស៊ីនផ្ទាល់ខ្លួនរកសេវាដែលបើកចំហ',
        goal: 'ស្វែងរកសេវា remote-access ដែលក្រុម ransomware scan រក។',
        task: (
          <>
            <p>នៅលើកុំព្យូទ័រផ្ទាល់ខ្លួន រាយអ្វីដែលកំពុង listen ហើយនៅលើ Windows ពិនិត្យ Defender៖</p>
            <pre>
              <code>{EXPOSURE_LAB}</code>
            </pre>
            <p>
              កត់ត្រាគ្រប់ port ដែល listen លើ <code>0.0.0.0</code> ឬ <code>::</code> (គ្រប់ interfaces)។
              សម្រាប់នីមួយៗ៖ តើអ្នកត្រូវការវាទេ ហើយតើវាគួរអាចចូលបានពីម៉ាស៊ីនផ្សេងទេ?
            </p>
          </>
        ),
        hint: (
          <p>
            យកចិត្តទុកដាក់ពិសេសលើ 3389 (RDP), 445 (SMB), 22 (SSH) និង 5900 (VNC)។ Addresses ដូចជា{' '}
            <code>127.0.0.1</code> អាចចូលបានតែពីម៉ាស៊ីនខ្លួនឯងប៉ុណ្ណោះ។
          </p>
        ),
        answer: (
          <>
            <p>
              លទ្ធផលល្អ៖ ports remote-access មិន listen ឬ listen តែលើ localhost ឬ VPN interface។
              បើ 3389 ឬ 445 បើកលើ laptop ដែលអ្នកយកទៅហាងកាហ្វេ សូមបិទសេវានោះ ឬរារាំងវាក្នុង firewall។
              នៅលើ Windows, real-time protection គួរតែ <code>True</code>, signatures ត្រូវបាន update ក្នុងមួយថ្ងៃចុងក្រោយ
              ហើយ Controlled folder access គួរតែ <code>1</code> (បើក) ឬ <code>2</code> (audit) ពេលអ្នកកំពុងសាកល្បង។
            </p>
          </>
        ),
      },
      {
        title: 'Tabletop: ransom note ព្រឹកថ្ងៃច័ន្ទ',
        goal: 'រៀបជំហានឆ្លើយតបដំបូងតាមលំដាប់ត្រឹមត្រូវ ក្រោមសម្ពាធ។',
        task: (
          <>
            <p>
              ម៉ោង 08:10 គណនេយ្យករម្នាក់រាយការណ៍ថា ឯកសារនៅលើ shared drive មាន extension ថ្មី{' '}
              <code>.locked</code> ហើយមាន text file ទាមទារប្រាក់។ រៀបសកម្មភាពទាំងនេះតាមលំដាប់៖
            </p>
            <ol type="a">
              <li>Restore ឯកសារពី backup យប់មិញទៅ shared drive។</li>
              <li>ផ្តាច់ PC របស់គណនេយ្យករ និង file server ពីបណ្តាញ។</li>
              <li>ពិនិត្យថាប្រព័ន្ធ backup មិនត្រូវបានប៉ះពាល់ ហើយផ្តាច់វា។</li>
              <li>ទូរស័ព្ទទៅអ្នកទំនាក់ទំនងឆ្លើយតបឧប្បត្តិហេតុ ដោយប្រើទូរស័ព្ទ មិនមែន email។</li>
              <li>ស្វែងយល់ថាអ្នកវាយប្រហារចូលដោយរបៀបណា។</li>
              <li>Reset passwords សម្រាប់គ្រប់គណនី។</li>
            </ol>
          </>
        ),
        hint: <p>បញ្ឈប់ការរីករាលដាលមុន។ ការ restore លឿនពេក អាចប្រគល់ឯកសារថ្មីៗទៅអ្នកវាយប្រហារដែលនៅខាងក្នុង។</p>,
        answer: (
          <p>
            <strong>b, c, d, e, f, a។</strong> ញែកដាច់មុន ការពារ backups ហៅជំនួយតាមបណ្តាញស្អាត
            រួចស្វែងរកច្រកចូល ហើយ reset credentials (ពីម៉ាស៊ីនស្អាត)។ Restore ចុងក្រោយ ពី backup
            ដែលធ្វើមុនការវាយលុក ទៅលើប្រព័ន្ធដែលសាងសង់ឡើងវិញ។ ការ restore មុន (a) ខណៈអ្នកវាយប្រហារនៅតែមានសិទ្ធិចូល
            មានន័យថាវាអាចត្រូវ encrypt ម្តងទៀតក្នុងរយៈពេលប៉ុន្មានម៉ោង។
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើវិធីណាជាវិធីទូទៅបំផុត ដែលក្រុម ransomware ចូល?',
        options: [
          'ការបំបែក encryption ខ្លាំង',
          'Phishing, passwords ដែលលួចលើ remote access គ្មាន MFA និងឧបករណ៍បើកទៅ internet ដែលមិនទាន់ patch',
          'ការលួចចូលដោយរូបវន្ត',
        ],
        correct: 1,
        explanation: 'Advisories របស់ CISA បង្ហាញច្រកចូលដដែលៗ៖ phishing, credentials ពិតដែលលួច និង edge devices ដែលត្រូវវាយប្រហារ។',
      },
      {
        question: 'Backup តែមួយរបស់អ្នកគឺ network drive ដែល map លើគ្រប់ PC។ តើបញ្ហាអ្វី?',
        options: [
          'គ្មានបញ្ហាទេ វានៅក្រៅ PC',
          'Ransomware លើ PC ណាមួយក៏អាច encrypt ឬលុបវាដែរ',
          'Network drives យឺតពេក',
        ],
        correct: 1,
        explanation: 'អ្វីក៏ដោយដែលម៉ាស៊ីនឆ្លងមេរោគអាចសរសេរបាន ransomware ក៏អាចសរសេរបានដែរ។ អ្នកត្រូវការច្បាប់ចម្លង offline ឬ immutable។',
      },
      {
        question: 'តើ "1" បន្ថែមក្នុង 3-2-1-1-0 បន្ថែមអ្វី?',
        options: [
          'Cloud provider មួយទៀត',
          'ច្បាប់ចម្លងមួយដែល offline ឬ immutable',
          'Backup មួយក្នុងមួយថ្ងៃ',
        ],
        correct: 1,
        explanation: 'វាជាច្បាប់ចម្លងដែលអ្នកវាយប្រហារមិនអាចទៅដល់ ឬផ្លាស់ប្តូរ ដែលជួយសង្គ្រោះអ្នកនៅពេលអ្វីៗផ្សេងទៀតត្រូវវាយប្រហារ។',
      },
      {
        question: 'អ្នករកឃើញម៉ាស៊ីនមួយកំពុងត្រូវ encrypt។ តើធ្វើអ្វីមុន?',
        options: [
          'ដកខ្សែភ្លើងភ្លាម',
          'ផ្តាច់វាពីបណ្តាញ',
          'ដំណើរការ disk clean-up',
        ],
        correct: 1,
        explanation: 'ការញែកដាច់បញ្ឈប់ការរីករាលដាល ហើយរក្សាភស្តុតាងក្នុង memory។ CISA ណែនាំឱ្យបិទម៉ាស៊ីន តែនៅពេលអ្នកមិនអាចផ្តាច់វាបានប៉ុណ្ណោះ។',
      },
      {
        question: 'ហេតុអ្វីគួរសាងសង់ម៉ាស៊ីនឆ្លងមេរោគឡើងវិញ ជំនួសឱ្យការសម្អាតវា?',
        options: [
          'ការសាងសង់ឡើងវិញលឿនជាងគ្រប់ករណី',
          'អ្នកវាយប្រហារជាញឹកញាប់ទុក backdoors ដែលការសម្អាតមើលរំលង',
          'Antivirus មិនអាចដំណើរការលើម៉ាស៊ីនឆ្លងមេរោគ',
        ],
        correct: 1,
        explanation: 'ក្រោយនៅខាងក្នុងច្រើនសប្តាហ៍ អ្នកវាយប្រហារដាក់គណនី និងឧបករណ៍បន្ថែម។ មានតែការសាងសង់ឡើងវិញពី image ដែលដឹងថាល្អប៉ុណ្ណោះ ទើបដកវាចេញទាំងអស់ដោយទំនុកចិត្ត។',
      },
    ],
  },
}
