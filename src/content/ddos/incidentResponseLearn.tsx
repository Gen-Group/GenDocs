import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'

const MINI_RUNBOOK = `# DDoS runbook: <your service>

## Who to call
- On-call engineer:            <name, phone>
- Incident commander:          <name, phone>
- Hosting / network provider:  <NOC phone or support URL, account ID>
- CDN / DDoS provider:         <emergency line, account ID>

## How we know
- Alerts that page us:         <e.g. rps > 3x baseline for 5 min, 5xx > 5%>
- Dashboards:                  <links>

## Allowed without asking
- <e.g. turn on stricter CDN mode, lower rate limits, turn off search>

## Needs approval
- <e.g. block a whole country, take the site offline>

## Status page
- URL and who can post:        <must not run on the attacked servers>`

const RUNBOOK_EXAMPLE = `# DDoS runbook: shop.example.com

## Who to call
- On-call engineer:            rotation in PagerDuty "shop-primary"
- Incident commander:          Dara (+855 ...), backup Sophea
- Hosting / network provider:  support portal, priority "urgent", account 4417
- CDN / DDoS provider:         emergency line on the account page, zone "shop"

## How we know
- Alerts that page us:         rps > 3x same-hour baseline for 5 min;
                               5xx ratio > 5% for 3 min; checkout p99 > 3 s
- Dashboards:                  CDN analytics, Grafana "shop / edge"

## Allowed without asking
- CDN: enable challenge mode for /search and /login
- nginx: switch to emergency-limits.conf and reload
- App: turn off product search and recommendations (feature flags)

## Needs approval
- Blocking a country or network (ASN): incident commander
- Taking the site offline / maintenance page: head of product

## Status page
- status.example.com (hosted by a separate provider);
  on-call and support lead can post`

const TABLETOP = `T+0 min   Monday 19:40. Checkout error rate alert fires (12%).
          CDN shows requests at 8x the normal level for this hour.
T+10 min  Most new traffic hits /search with random words. Bandwidth is
          normal. Origin CPU is at 100%. Customers post on social media.
T+20 min  Support forwards an email: "Pay 2 BTC by tomorrow or the
          next attack will be 10 times bigger."
T+40 min  Traffic drops back to normal. The CEO asks: "Is it over?"`

const EVIDENCE_CMDS = `mkdir -p evidence
cp access.log evidence/access-2026-12-08.log
cd evidence

# Record a fingerprint (Linux: sha256sum   macOS: shasum -a 256)
sha256sum access-2026-12-08.log > SHA256SUMS
cat SHA256SUMS

# Check that the copy is unchanged
sha256sum -c SHA256SUMS

# Now change the copy and check again
echo "edited" >> access-2026-12-08.log
sha256sum -c SHA256SUMS`

const EVIDENCE_OUT = `access-2026-12-08.log: OK

access-2026-12-08.log: FAILED
shasum: WARNING: 1 computed checksum did NOT match`

const minutes = 17

export const incidentResponseLearn: Record<Lang, { top: ReactNode; bottom: ReactNode }> = {
  en: {
    top: (
      <>
        <Summary
          lang="en"
          minutes={minutes}
          level="intermediate"
          points={[
            'The phases of incident response, applied to a DDoS attack.',
            'What to prepare before an attack: a runbook, contacts and pre-approved actions.',
            'What to do in the first 15 minutes, and how to contain an attack.',
            'How to handle a ransom demand, talk to customers and keep evidence.',
            'How to practise safely, with tabletop exercises and authorized tests.',
          ]}
        />
        <KeyTerms
          lang="en"
          terms={[
            { term: 'Runbook', meaning: 'A short written plan that says who does what during an incident, so nobody has to invent it under pressure.' },
            { term: 'Incident commander', meaning: 'The one person who coordinates the response and makes the decisions. Others do the hands-on work.' },
            { term: 'Status page', meaning: 'A public page that tells customers what is happening. It must run somewhere the attack cannot reach.' },
            { term: 'Containment', meaning: 'Stopping the damage from growing, for example by turning on stricter filtering.' },
            { term: 'RDoS', meaning: 'Ransom DDoS: an attacker demands money to stop, or not to start, an attack.' },
            { term: 'Blameless review', meaning: 'A meeting after the incident that looks for causes and fixes, not for someone to blame.' },
            { term: 'Tabletop exercise', meaning: 'Practising an incident by talking through a made-up scenario, without touching any systems.' },
          ]}
        />
      </>
    ),
    bottom: (
      <>
        <Practice
          lang="en"
          exercises={[
            {
              title: 'Write a one-page runbook',
              goal: 'Have a plan ready before you need it.',
              task: (
                <>
                  <p>Copy this template and fill it in for a website or app you run. Keep it to one page.</p>
                  <pre>
                    <code>{MINI_RUNBOOK}</code>
                  </pre>
                </>
              ),
              hint: <p>If you do not know a phone number or account ID, that is the first thing to find out. During an attack is too late.</p>,
              answer: (
                <>
                  <p>There is no single right answer. A filled-in example for a small online shop:</p>
                  <pre>
                    <code>{RUNBOOK_EXAMPLE}</code>
                  </pre>
                  <p>Check: every line has a real name or link, and the status page does not run on the servers it reports on.</p>
                </>
              ),
            },
            {
              title: 'Run a 30-minute tabletop exercise',
              goal: 'Practise decisions with your team, without touching any system.',
              task: (
                <>
                  <p>Read the scenario aloud one step at a time. At each step, the team says what they would do and who does it.</p>
                  <pre>
                    <code>{TABLETOP}</code>
                  </pre>
                </>
              ),
              answer: (
                <ul>
                  <li><strong>T+0:</strong> Confirm it is not a bad deploy (check recent changes). Name an incident commander. Open an incident channel. Post a first status update.</li>
                  <li><strong>T+10:</strong> This is an application-layer attack on <code>/search</code>. Turn on CDN challenge or a rate limit for that path, and turn off search with a feature flag if needed, to protect checkout. Contact the DDoS provider.</li>
                  <li><strong>T+20:</strong> Do not pay and do not reply. Keep the email with its headers. Report it to your national CERT and the police (or FBI IC3 in the US). Tell the provider about the threat.</li>
                  <li><strong>T+40:</strong> Not necessarily over: attacks often come back. Keep protections on, watch for a few hours, keep evidence, and plan the review.</li>
                </ul>
              ),
            },
            {
              title: 'Keep evidence you can prove is unchanged',
              goal: 'Copy a log and record its SHA-256 fingerprint.',
              task: (
                <>
                  <p>Use any log file, for example the <code>access.log</code> from the detection page exercises.</p>
                  <pre>
                    <code>{EVIDENCE_CMDS}</code>
                  </pre>
                  <p>What does the check say before and after you change the copy?</p>
                </>
              ),
              answer: (
                <>
                  <p>On macOS (Linux prints <code>sha256sum:</code> instead of <code>shasum:</code>):</p>
                  <pre>
                    <code>{EVIDENCE_OUT}</code>
                  </pre>
                  <p>
                    Any change to the file changes the fingerprint. Store <code>SHA256SUMS</code> somewhere
                    separate, and anyone can later prove that the log you hand to a provider or the police is
                    the one you collected.
                  </p>
                </>
              ),
            },
          ]}
        />
        <Quiz
          lang="en"
          questions={[
            {
              question: 'Why should the status page not run on the same servers as your main site?',
              options: [
                'It would be too expensive',
                'If the attack takes down your site, it takes down the status page too',
                'Status pages need a different programming language',
              ],
              correct: 1,
              explanation: 'The status page matters most when your site is down, so it must not depend on the same infrastructure.',
            },
            {
              question: 'An attacker emails: "Pay or we attack again." What is the recommended response?',
              options: ['Pay quickly to avoid damage', 'Do not pay, keep the message and report it', 'Reply and negotiate a lower amount'],
              correct: 1,
              explanation: 'Paying funds more attacks and marks you as someone who pays. Keep the evidence and report it.',
            },
            {
              question: 'What is the first thing to check when traffic suddenly jumps?',
              options: ['Block all foreign countries', 'Whether it is a real attack or something like a bad deploy or flash crowd', 'Restart every server'],
              correct: 1,
              explanation: 'Confirm before you act. Many "attacks" are retry storms or real visitors, and blocking them causes harm.',
            },
            {
              question: 'Who should make the decisions during an incident?',
              options: ['Everyone who joins the call', 'One named incident commander', 'Whoever got the first alert'],
              correct: 1,
              explanation: 'One person deciding prevents conflicting actions. Others investigate and carry out changes.',
            },
            {
              question: 'You want to test your DDoS protection with real traffic. What must you do first?',
              options: [
                'Nothing, it is your own site',
                'Get written permission and follow your providers’ testing policies',
                'Use a free online stresser service',
              ],
              correct: 1,
              explanation: 'Load tests cross shared networks. Without permission they can break your provider’s terms and the law. Online "stressers" are attack services.',
            },
          ]}
        />
      </>
    ),
  },
  km: {
    top: (
      <>
        <Summary
          lang="km"
          minutes={minutes}
          level="intermediate"
          points={[
            'ដំណាក់កាលនៃការឆ្លើយតបឧប្បត្តិហេតុ ដែលអនុវត្តចំពោះការវាយប្រហារ DDoS។',
            'អ្វីដែលត្រូវរៀបចំមុនការវាយប្រហារ៖ runbook, ទំនាក់ទំនង និងសកម្មភាពដែលបានអនុម័តជាមុន។',
            'អ្វីដែលត្រូវធ្វើក្នុង 15 នាទីដំបូង និងរបៀបទប់ស្កាត់ការវាយប្រហារ។',
            'របៀបដោះស្រាយការទាមទារលុយលោះ និយាយជាមួយអតិថិជន និងរក្សាភស្តុតាង។',
            'របៀបហ្វឹកហាត់ដោយសុវត្ថិភាព ជាមួយ tabletop exercises និងការតេស្តដែលមានការអនុញ្ញាត។',
          ]}
        />
        <KeyTerms
          lang="km"
          terms={[
            { term: 'Runbook', meaning: 'ផែនការសរសេរខ្លីមួយដែលប្រាប់ថានរណាធ្វើអ្វីក្នុងអំឡុងឧប្បត្តិហេតុ ដូច្នេះគ្មាននរណាត្រូវបង្កើតវាក្រោមសម្ពាធទេ។' },
            { term: 'Incident commander', meaning: 'មនុស្សតែម្នាក់ដែលសម្របសម្រួលការឆ្លើយតប ហើយធ្វើការសម្រេចចិត្ត។ អ្នកផ្សេងទៀតធ្វើការងារផ្ទាល់។' },
            { term: 'Status page', meaning: 'ទំព័រសាធារណៈដែលប្រាប់អតិថិជនពីអ្វីដែលកំពុងកើតឡើង។ វាត្រូវតែដំណើរការនៅកន្លែងដែលការវាយប្រហារមិនអាចទៅដល់។' },
            { term: 'Containment', meaning: 'ការបញ្ឈប់ការខូចខាតមិនឱ្យកើនឡើង ឧទាហរណ៍ ដោយបើកការត្រងតឹងរ៉ឹងជាងមុន។' },
            { term: 'RDoS', meaning: 'Ransom DDoS៖ អ្នកវាយប្រហារទាមទារលុយដើម្បីបញ្ឈប់ ឬមិនចាប់ផ្តើមការវាយប្រហារ។' },
            { term: 'Blameless review', meaning: 'កិច្ចប្រជុំក្រោយឧប្បត្តិហេតុដែលស្វែងរកមូលហេតុ និងការជួសជុល មិនមែនរកមនុស្សដើម្បីស្តីបន្ទោសទេ។' },
            { term: 'Tabletop exercise', meaning: 'ការហ្វឹកហាត់ឧប្បត្តិហេតុដោយពិភាក្សាតាមសេណារីយ៉ូប្រឌិត ដោយមិនប៉ះប្រព័ន្ធណាមួយ។' },
          ]}
        />
      </>
    ),
    bottom: (
      <>
        <Practice
          lang="km"
          exercises={[
            {
              title: 'សរសេរ runbook មួយទំព័រ',
              goal: 'មានផែនការរួចរាល់ មុនពេលអ្នកត្រូវការវា។',
              task: (
                <>
                  <p>ចម្លង template នេះ ហើយបំពេញវាសម្រាប់គេហទំព័រ ឬ app ដែលអ្នកដំណើរការ។ រក្សាវាឱ្យនៅមួយទំព័រ។ Template នៅជាភាសាអង់គ្លេស ដូច្នេះអ្នកអាចចែករំលែកវាជាមួយ providers បាន។</p>
                  <pre>
                    <code>{MINI_RUNBOOK}</code>
                  </pre>
                </>
              ),
              hint: <p>បើអ្នកមិនដឹងលេខទូរស័ព្ទ ឬ account ID នោះជារឿងដំបូងដែលត្រូវរកឱ្យឃើញ។ ពេលកំពុងរងការវាយប្រហារគឺយឺតពេលហើយ។</p>,
              answer: (
                <>
                  <p>គ្មានចម្លើយតែមួយដែលត្រឹមត្រូវទេ។ ឧទាហរណ៍ដែលបំពេញរួចសម្រាប់ហាងអនឡាញតូចមួយ៖</p>
                  <pre>
                    <code>{RUNBOOK_EXAMPLE}</code>
                  </pre>
                  <p>ពិនិត្យ៖ គ្រប់បន្ទាត់មានឈ្មោះ ឬ link ពិត ហើយ status page មិនដំណើរការលើ servers ដែលវារាយការណ៍អំពីនោះទេ។</p>
                </>
              ),
            },
            {
              title: 'ធ្វើ tabletop exercise រយៈពេល 30 នាទី',
              goal: 'ហ្វឹកហាត់ការសម្រេចចិត្តជាមួយក្រុមរបស់អ្នក ដោយមិនប៉ះប្រព័ន្ធណាមួយ។',
              task: (
                <>
                  <p>អានសេណារីយ៉ូខ្លាំងៗម្តងមួយជំហាន។ នៅជំហាននីមួយៗ ក្រុមប្រាប់ថាពួកគេនឹងធ្វើអ្វី ហើយនរណាជាអ្នកធ្វើ។</p>
                  <pre>
                    <code>{TABLETOP}</code>
                  </pre>
                </>
              ),
              answer: (
                <ul>
                  <li><strong>T+0:</strong> បញ្ជាក់ថាវាមិនមែនជា deploy ខូច (ពិនិត្យការផ្លាស់ប្តូរថ្មីៗ)។ តែងតាំង incident commander។ បើក incident channel។ ផ្សាយ status update ដំបូង។</li>
                  <li><strong>T+10:</strong> នេះជាការវាយប្រហារ application-layer លើ <code>/search</code>។ បើក CDN challenge ឬ rate limit សម្រាប់ path នោះ ហើយបិទ search ដោយ feature flag បើចាំបាច់ ដើម្បីការពារ checkout។ ទាក់ទង DDoS provider។</li>
                  <li><strong>T+20:</strong> កុំបង់លុយ ហើយកុំឆ្លើយតប។ រក្សាទុក email ជាមួយ headers របស់វា។ រាយការណ៍ទៅ CERT ជាតិរបស់អ្នក និងប៉ូលីស (ឬ FBI IC3 នៅសហរដ្ឋអាមេរិក)។ ប្រាប់ provider ពីការគំរាមកំហែងនេះ។</li>
                  <li><strong>T+40:</strong> មិនប្រាកដថាចប់ទេ៖ ការវាយប្រហារជាញឹកញាប់ត្រឡប់មកវិញ។ ទុកការការពារឱ្យនៅបើក តាមដានពីរបីម៉ោង រក្សាភស្តុតាង ហើយរៀបចំការពិនិត្យឡើងវិញ។</li>
                </ul>
              ),
            },
            {
              title: 'រក្សាភស្តុតាងដែលអ្នកអាចបញ្ជាក់ថាមិនបានផ្លាស់ប្តូរ',
              goal: 'ចម្លង log មួយ ហើយកត់ត្រាស្នាមម្រាមដៃ SHA-256 របស់វា។',
              task: (
                <>
                  <p>ប្រើឯកសារ log ណាមួយក៏បាន ឧទាហរណ៍ <code>access.log</code> ពីលំហាត់នៃទំព័រ detection។</p>
                  <pre>
                    <code>{EVIDENCE_CMDS}</code>
                  </pre>
                  <p>តើការពិនិត្យនិយាយអ្វី មុន និងក្រោយពេលអ្នកផ្លាស់ប្តូរច្បាប់ចម្លង?</p>
                </>
              ),
              answer: (
                <>
                  <p>នៅលើ macOS (Linux បង្ហាញ <code>sha256sum:</code> ជំនួសឱ្យ <code>shasum:</code>)៖</p>
                  <pre>
                    <code>{EVIDENCE_OUT}</code>
                  </pre>
                  <p>
                    ការផ្លាស់ប្តូរណាមួយលើឯកសារ ផ្លាស់ប្តូរស្នាមម្រាមដៃ។ រក្សាទុក <code>SHA256SUMS</code> នៅកន្លែងដាច់ដោយឡែក
                    ហើយនរណាក៏អាចបញ្ជាក់នៅពេលក្រោយថា log ដែលអ្នកប្រគល់ឱ្យ provider ឬប៉ូលីស គឺជា log ដែលអ្នកបានប្រមូល។
                  </p>
                </>
              ),
            },
          ]}
        />
        <Quiz
          lang="km"
          questions={[
            {
              question: 'ហេតុអ្វីបានជា status page មិនគួរដំណើរការលើ servers ដូចគ្នានឹងគេហទំព័រចម្បងរបស់អ្នក?',
              options: [
                'វានឹងថ្លៃពេក',
                'បើការវាយប្រហារធ្វើឱ្យគេហទំព័ររបស់អ្នកដាច់ វាក៏ធ្វើឱ្យ status page ដាច់ដែរ',
                'Status pages ត្រូវការភាសាសរសេរកម្មវិធីផ្សេង',
              ],
              correct: 1,
              explanation: 'Status page សំខាន់បំផុតនៅពេលគេហទំព័ររបស់អ្នកដាច់ ដូច្នេះវាមិនត្រូវពឹងលើហេដ្ឋារចនាសម្ព័ន្ធដដែលទេ។',
            },
            {
              question: 'អ្នកវាយប្រហារផ្ញើ email៖ "បង់លុយ ឬយើងវាយម្តងទៀត។" តើការឆ្លើយតបដែលណែនាំគឺអ្វី?',
              options: ['បង់លុយឱ្យលឿនដើម្បីជៀសវាងការខូចខាត', 'កុំបង់ រក្សាទុកសារ ហើយរាយការណ៍', 'ឆ្លើយតប ហើយចរចាឱ្យបានចំនួនទាបជាង'],
              correct: 1,
              explanation: 'ការបង់លុយផ្តល់មូលនិធិដល់ការវាយប្រហារបន្ថែម ហើយសម្គាល់អ្នកថាជាអ្នកដែលបង់។ រក្សាភស្តុតាង ហើយរាយការណ៍។',
            },
            {
              question: 'តើអ្វីជារឿងដំបូងដែលត្រូវពិនិត្យ ពេល traffic កើនឡើងភ្លាមៗ?',
              options: ['Block ប្រទេសបរទេសទាំងអស់', 'ថាតើវាជាការវាយប្រហារពិត ឬអ្វីមួយដូចជា deploy ខូច ឬ flash crowd', 'ចាប់ផ្តើម server ទាំងអស់ឡើងវិញ'],
              correct: 1,
              explanation: 'បញ្ជាក់មុននឹងធ្វើសកម្មភាព។ "ការវាយប្រហារ" ជាច្រើនគឺជា retry storms ឬអ្នកទស្សនាពិត ហើយការ block ពួកវាបង្កគ្រោះថ្នាក់។',
            },
            {
              question: 'តើនរណាគួរធ្វើការសម្រេចចិត្តក្នុងអំឡុងឧប្បត្តិហេតុ?',
              options: ['អ្នកគ្រប់គ្នាដែលចូលរួមការហៅ', 'Incident commander ម្នាក់ដែលបានតែងតាំង', 'អ្នកណាដែលទទួលបាន alert ដំបូង'],
              correct: 1,
              explanation: 'មនុស្សម្នាក់សម្រេចចិត្តការពារសកម្មភាពផ្ទុយគ្នា។ អ្នកផ្សេងទៀតស៊ើបអង្កេត និងអនុវត្តការផ្លាស់ប្តូរ។',
            },
            {
              question: 'អ្នកចង់តេស្តការការពារ DDoS របស់អ្នកជាមួយ traffic ពិត។ តើអ្នកត្រូវធ្វើអ្វីជាមុនសិន?',
              options: [
                'គ្មានអ្វីទេ វាជាគេហទំព័ររបស់អ្នក',
                'ទទួលការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរ ហើយអនុវត្តតាមគោលការណ៍តេស្តរបស់ providers របស់អ្នក',
                'ប្រើសេវា stresser អនឡាញឥតគិតថ្លៃ',
              ],
              correct: 1,
              explanation: 'Load tests ឆ្លងកាត់ networks រួម។ បើគ្មានការអនុញ្ញាត វាអាចបំពានលក្ខខណ្ឌរបស់ provider និងច្បាប់។ "Stressers" អនឡាញគឺជាសេវាវាយប្រហារ។',
            },
          ]}
        />
      </>
    ),
  },
}
