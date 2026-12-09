import type { LocalizedLearn } from '../security/learnTypes'

const HASH_LAB = `# Docker, so it works the same on any computer
docker run --rm alpine sh -c '
mkdir -p /case && cd /case
printf "2026-12-08T09:12:03Z 203.0.113.50 login ok user=sokha\\n" > auth.log
sha256sum auth.log > SHA256SUMS
cat SHA256SUMS
sha256sum -c SHA256SUMS
echo "tampered" >> auth.log
sha256sum -c SHA256SUMS'`

const HASH_OUTPUT = `707de99cf73502d6cdf2a90317b5687d39949101607640910e5b665ed38c1736  auth.log
auth.log: OK
auth.log: FAILED
sha256sum: WARNING: 1 of 1 computed checksums did NOT match`

const SCENARIO = `09:12  Admin user "sokha" logs in from an IP in a country nobody travels to.
09:14  sokha creates a new API key named "backup-sync".
09:20  Large export from the customers table, started by that API key.
09:31  Your alert fires: "admin login from new country".
       Sokha is at their desk and says they did not log in.`

const SCENARIO_ANSWER = `Severity: SEV-1 (likely export of customer data) - declare it, name an IC.

Contain (first 15 min):
1. Revoke the "backup-sync" API key and every key created since 09:12.
2. Disable sokha's sessions; reset password and MFA from a trusted device.
3. Check for other new admin users, keys or MFA devices.

Preserve: copy auth, audit and database logs off the system; hash them.
Investigate: how were sokha's credentials taken (phishing? reuse?);
             exactly which rows were exported, and to where.
Communicate: status update every 30 min; involve legal now, because
             personal data may be affected and deadlines may apply.`

const VOLATILITY_ITEMS = `a) Disk image of the server
b) List of running processes and open network connections
c) Copies of the logs already shipped to your log platform
d) Contents of /tmp
e) Backup tapes from last month`

export const incidentResponseLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'How NIST SP 800-61 Rev. 3 links incident response to the CSF 2.0 functions.',
        'The roles in an incident team, and why the commander does not fix things.',
        'Severity levels and one-page playbooks for the most common incidents.',
        'How to collect evidence in the right order and prove it was not changed.',
        'How to communicate, review without blame, and practise with tabletops.',
      ],
    },
    terms: [
      { term: 'Incident', meaning: 'An event that harms, or may harm, the security of your systems or data.' },
      { term: 'Incident commander (IC)', meaning: 'The person who runs the response and makes the decisions.' },
      { term: 'Playbook', meaning: 'A short, tested list of first steps for one type of incident.' },
      { term: 'Containment', meaning: 'Stopping the damage from spreading, for example by disabling an account.' },
      { term: 'Eradication', meaning: 'Removing the attacker and their tools completely.' },
      { term: 'Chain of custody', meaning: 'A record of who had each piece of evidence, when and why.' },
      { term: 'Blameless review', meaning: 'A meeting after the incident that looks for system causes, not people to punish.' },
    ],
    exercises: [
      {
        title: 'Prove a log file was not changed',
        goal: 'Use hashes to show evidence integrity, as in section 5.',
        task: (
          <>
            <p>Run this in Docker. It works on a made-up log only:</p>
            <pre>
              <code>{HASH_LAB}</code>
            </pre>
            <p>What do the two checks print, and why?</p>
          </>
        ),
        hint: (
          <p>
            A hash changes completely if even one byte of the file changes.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{HASH_OUTPUT}</code>
            </pre>
            <p>
              The first check passes because the file is unchanged. After one
              line is added, the hash no longer matches. Record hashes when you
              collect evidence, and keep the hash list somewhere separate, so a
              later check proves nothing was altered.
            </p>
          </>
        ),
      },
      {
        title: 'Run the first 15 minutes of an incident',
        goal: 'Pick a severity, contain, preserve and communicate, using the playbooks.',
        task: (
          <>
            <p>Read the timeline and write your first actions, in order:</p>
            <pre>
              <code>{SCENARIO}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            This is account compromise plus possible data theft. Which
            credential is the attacker using <em>right now</em>?
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SCENARIO_ANSWER}</code>
            </pre>
            <p>
              Resetting only the password would not be enough: the attacker
              already switched to an API key, which the password reset does not
              touch.
            </p>
          </>
        ),
      },
      {
        title: 'Order evidence by volatility',
        goal: 'Apply the RFC 3227 order of volatility.',
        task: (
          <>
            <p>A server may have been compromised. Put these in the order you should collect them:</p>
            <pre>
              <code>{VOLATILITY_ITEMS}</code>
            </pre>
          </>
        ),
        hint: <p>Ask: what disappears first if someone reboots the server?</p>,
        answer: (
          <>
            <p>
              <strong>b, d, a, c, e.</strong> Processes and network connections
              disappear at reboot, so they go first. <code>/tmp</code> is often
              wiped at reboot too. Then the disk image. Remote logs and old
              backups are already safe elsewhere, so they come last.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'What is the main job of the incident commander?',
        options: ['To fix the technical problem personally', 'To coordinate the response and make decisions', 'To write the press release', 'To collect the forensic images'],
        correct: 1,
        explanation: 'The IC coordinates. If the IC is deep in a terminal, nobody is watching the whole incident.',
      },
      {
        question: 'A laptop shows signs of malware. Why not switch it off straight away?',
        options: ['It may take a long time to start again', 'Switching off destroys memory evidence', 'The user may lose their open documents'],
        correct: 1,
        explanation: 'Memory holds running processes, connections and sometimes keys. Isolate it from the network instead, unless the damage is ongoing and severe.',
      },
      {
        question: 'An API key was committed to a public repository. What do you do first?',
        options: ['Delete the file in a new commit', 'Rewrite the Git history', 'Rotate the key: deploy a new one and revoke the old', 'Make the repository private'],
        correct: 2,
        explanation: 'The key may already be copied. Only revoking it stops its use. Cleaning history comes later.',
      },
      {
        question: 'Why should post-incident reviews be blameless?',
        options: ['So nobody has to attend', 'Because people who fear blame hide information, and the cause stays unfixed', 'Because the law requires it'],
        correct: 1,
        explanation: 'Honest timelines need people to speak freely. Fixing the system prevents repeats; punishing a person usually does not.',
      },
      {
        question: 'You are unsure whether an incident is SEV-2 or SEV-3. What should you do?',
        options: ['Choose SEV-3 to avoid waking people', 'Choose SEV-2, and lower it later if needed', 'Wait an hour and see'],
        correct: 1,
        explanation: 'Lowering the severity later costs little. Losing the first hour of a real incident can cost a lot.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'របៀបដែល NIST SP 800-61 Rev. 3 ភ្ជាប់ការឆ្លើយតបឧប្បត្តិហេតុទៅនឹងមុខងារ CSF 2.0។',
        'តួនាទីក្នុងក្រុមឧប្បត្តិហេតុ និងហេតុអ្វី commander មិនជួសជុលដោយខ្លួនឯង។',
        'កម្រិតធ្ងន់ធ្ងរ និង playbooks មួយទំព័រសម្រាប់ឧប្បត្តិហេតុទូទៅបំផុត។',
        'របៀបប្រមូលភស្តុតាងតាមលំដាប់ត្រឹមត្រូវ និងបញ្ជាក់ថាវាមិនត្រូវបានផ្លាស់ប្តូរ។',
        'របៀបទំនាក់ទំនង ពិនិត្យដោយមិនស្តីបន្ទោស និងអនុវត្តជាមួយ tabletops។',
      ],
    },
    terms: [
      { term: 'Incident (ឧប្បត្តិហេតុ)', meaning: 'ព្រឹត្តិការណ៍ដែលបង្កគ្រោះថ្នាក់ ឬអាចបង្កគ្រោះថ្នាក់ ដល់សុវត្ថិភាពនៃប្រព័ន្ធ ឬទិន្នន័យរបស់អ្នក។' },
      { term: 'Incident commander (IC)', meaning: 'មនុស្សដែលដឹកនាំការឆ្លើយតប និងធ្វើការសម្រេចចិត្ត។' },
      { term: 'Playbook', meaning: 'បញ្ជីខ្លីនៃជំហានដំបូងដែលបានសាកល្បង សម្រាប់ឧប្បត្តិហេតុប្រភេទមួយ។' },
      { term: 'Containment (ការទប់ស្កាត់)', meaning: 'ការបញ្ឈប់ការខូចខាតពីការរីករាលដាល ឧទាហរណ៍ដោយបិទ account។' },
      { term: 'Eradication (ការលុបបំបាត់)', meaning: 'ការដកអ្នកវាយប្រហារ និងឧបករណ៍របស់ពួកគេចេញទាំងស្រុង។' },
      { term: 'Chain of custody', meaning: 'កំណត់ត្រាថាអ្នកណាកាន់ភស្តុតាងនីមួយៗ ពេលណា និងហេតុអ្វី។' },
      { term: 'Blameless review', meaning: 'កិច្ចប្រជុំក្រោយឧប្បត្តិហេតុ ដែលស្វែងរកមូលហេតុក្នុងប្រព័ន្ធ មិនមែនរកមនុស្សដើម្បីដាក់ទោសទេ។' },
    ],
    exercises: [
      {
        title: 'បញ្ជាក់ថា log file មិនត្រូវបានផ្លាស់ប្តូរ',
        goal: 'ប្រើ hashes ដើម្បីបង្ហាញភាពដើមនៃភស្តុតាង ដូចក្នុងផ្នែកទី 5។',
        task: (
          <>
            <p>ដំណើរការវាក្នុង Docker។ វាធ្វើការលើ log ប្រឌិតតែប៉ុណ្ណោះ៖</p>
            <pre>
              <code>{HASH_LAB}</code>
            </pre>
            <p>តើការពិនិត្យទាំងពីរបោះពុម្ពអ្វី ហើយហេតុអ្វី?</p>
          </>
        ),
        hint: <p>Hash ផ្លាស់ប្តូរទាំងស្រុង បើទោះបីតែមួយ byte នៃ file ផ្លាស់ប្តូរក៏ដោយ។</p>,
        answer: (
          <>
            <pre>
              <code>{HASH_OUTPUT}</code>
            </pre>
            <p>
              ការពិនិត្យលើកទីមួយជាប់ ព្រោះ file មិនបានផ្លាស់ប្តូរ។ បន្ទាប់ពីបន្ថែមមួយបន្ទាត់ hash លែងត្រូវគ្នា។
              កត់ត្រា hashes នៅពេលអ្នកប្រមូលភស្តុតាង ហើយរក្សាបញ្ជី hash នៅកន្លែងដាច់ដោយឡែក
              ដូច្នេះការពិនិត្យនៅពេលក្រោយបញ្ជាក់ថាគ្មានអ្វីត្រូវបានកែប្រែ។
            </p>
          </>
        ),
      },
      {
        title: 'ដំណើរការ 15 នាទីដំបូងនៃឧប្បត្តិហេតុ',
        goal: 'ជ្រើសកម្រិតធ្ងន់ធ្ងរ ទប់ស្កាត់ រក្សាទុក និងទំនាក់ទំនង ដោយប្រើ playbooks។',
        task: (
          <>
            <p>អាន timeline (ជាភាសាអង់គ្លេស) ហើយសរសេរសកម្មភាពដំបូងរបស់អ្នកតាមលំដាប់៖</p>
            <pre>
              <code>{SCENARIO}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            នេះគឺជា account ត្រូវបានវាយលុក បូកនឹងការលួចទិន្នន័យដែលអាចកើតមាន។ តើ credential មួយណាដែលអ្នកវាយប្រហារកំពុងប្រើ <em>ឥឡូវនេះ</em>?
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SCENARIO_ANSWER}</code>
            </pre>
            <p>
              ការ reset តែ password មិនគ្រប់គ្រាន់ទេ៖ អ្នកវាយប្រហារបានប្តូរទៅប្រើ API key រួចហើយ
              ដែលការ reset password មិនប៉ះពាល់។
            </p>
          </>
        ),
      },
      {
        title: 'តម្រៀបភស្តុតាងតាមភាពងាយបាត់',
        goal: 'អនុវត្តលំដាប់នៃភាពងាយបាត់របស់ RFC 3227។',
        task: (
          <>
            <p>Server មួយប្រហែលជាត្រូវបានវាយលុក។ តម្រៀបធាតុទាំងនេះតាមលំដាប់ដែលអ្នកគួរប្រមូល៖</p>
            <pre>
              <code>{VOLATILITY_ITEMS}</code>
            </pre>
          </>
        ),
        hint: <p>សួរថា៖ តើអ្វីបាត់មុនគេ បើនរណាម្នាក់ reboot server?</p>,
        answer: (
          <>
            <p>
              <strong>b, d, a, c, e។</strong> Processes និង network connections បាត់នៅពេល reboot ដូច្នេះវាទៅមុនគេ។{' '}
              <code>/tmp</code> ក៏ជាញឹកញាប់ត្រូវបានលុបនៅពេល reboot ដែរ។ បន្ទាប់មក disk image។
              Remote logs និង backups ចាស់មានសុវត្ថិភាពនៅកន្លែងផ្សេងរួចហើយ ដូច្នេះវាមកចុងក្រោយ។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើការងារចម្បងរបស់ incident commander គឺជាអ្វី?',
        options: ['ជួសជុលបញ្ហាបច្ចេកទេសដោយខ្លួនឯង', 'សម្របសម្រួលការឆ្លើយតប និងធ្វើការសម្រេចចិត្ត', 'សរសេរសេចក្តីប្រកាសព័ត៌មាន', 'ប្រមូល forensic images'],
        correct: 1,
        explanation: 'IC សម្របសម្រួល។ បើ IC ជាប់រវល់ក្នុង terminal គ្មាននរណាម្នាក់មើលឧប្បត្តិហេតុទាំងមូលទេ។',
      },
      {
        question: 'Laptop មួយបង្ហាញសញ្ញា malware។ ហេតុអ្វីមិនបិទវាភ្លាមៗ?',
        options: ['វាអាចចំណាយពេលយូរដើម្បីបើកម្តងទៀត', 'ការបិទបំផ្លាញភស្តុតាង memory', 'អ្នកប្រើអាចបាត់បង់ឯកសារដែលកំពុងបើក'],
        correct: 1,
        explanation: 'Memory ផ្ទុក processes ដែលកំពុងដំណើរការ connections និងពេលខ្លះ keys។ ញែកវាចេញពីបណ្តាញជំនួសវិញ លុះត្រាតែការខូចខាតកំពុងបន្ត និងធ្ងន់ធ្ងរ។',
      },
      {
        question: 'API key មួយត្រូវបាន commit ទៅ repository សាធារណៈ។ តើអ្នកធ្វើអ្វីមុនគេ?',
        options: ['លុប file ក្នុង commit ថ្មី', 'សរសេរ Git history ឡើងវិញ', 'Rotate key៖ deploy មួយថ្មី ហើយ revoke មួយចាស់', 'ធ្វើឱ្យ repository ទៅជាឯកជន'],
        correct: 2,
        explanation: 'Key ប្រហែលជាត្រូវបានចម្លងរួចហើយ។ មានតែការ revoke វាទេដែលបញ្ឈប់ការប្រើវា។ ការសម្អាត history មកក្រោយ។',
      },
      {
        question: 'ហេតុអ្វីការពិនិត្យក្រោយឧប្បត្តិហេតុគួរតែ blameless?',
        options: ['ដើម្បីកុំឱ្យនរណាម្នាក់ត្រូវចូលរួម', 'ព្រោះមនុស្សដែលខ្លាចការស្តីបន្ទោសលាក់ព័ត៌មាន ហើយមូលហេតុនៅតែមិនត្រូវបានជួសជុល', 'ព្រោះច្បាប់តម្រូវវា'],
        correct: 1,
        explanation: 'Timeline ដែលស្មោះត្រង់ត្រូវការឱ្យមនុស្សនិយាយដោយសេរី។ ការជួសជុលប្រព័ន្ធការពារការកើតឡើងម្តងទៀត; ការដាក់ទោសមនុស្សជាធម្មតាមិនការពារទេ។',
      },
      {
        question: 'អ្នកមិនប្រាកដថាឧប្បត្តិហេតុមួយជា SEV-2 ឬ SEV-3។ តើអ្នកគួរធ្វើអ្វី?',
        options: ['ជ្រើស SEV-3 ដើម្បីជៀសវាងការដាស់មនុស្ស', 'ជ្រើស SEV-2 ហើយបន្ថយវាពេលក្រោយបើចាំបាច់', 'រង់ចាំមួយម៉ោង ហើយមើល'],
        correct: 1,
        explanation: 'ការបន្ថយកម្រិតពេលក្រោយចំណាយតិច។ ការបាត់បង់ម៉ោងដំបូងនៃឧប្បត្តិហេតុពិតអាចចំណាយច្រើន។',
      },
    ],
  },
}
