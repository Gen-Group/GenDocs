import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'

const LAB_CONF = `# default.conf
limit_req_zone $binary_remote_addr zone=perip:10m rate=5r/s;

server {
    listen 80;

    client_header_timeout 5s;
    client_body_timeout   5s;

    location / {
        limit_req zone=perip burst=10 nodelay;
        limit_req_status 429;
        root /usr/share/nginx/html;
    }
}`

const LAB_RUN = `# Start nginx on your own machine, port 8080
docker run -d --name ddoslab -p 8080:80 \\
  -v "$PWD/default.conf:/etc/nginx/conf.d/default.conf:ro" nginx:stable

# Send 30 requests to localhost, one after another, and count the status codes
for i in $(seq 1 30); do
  curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:8080/
done | sort | uniq -c`

const LAB_OUT = `  17 200
  13 429`

const SLOW_RUN = `# Open a raw connection to your local nginx
nc localhost 8080

# Type these two lines, pressing Enter after each, then wait.
# Do NOT press Enter a third time: the headers stay unfinished.
GET / HTTP/1.1
Host: localhost

# In another terminal, after nc exits:
docker logs ddoslab | tail -1

# Clean up when you are done
docker rm -f ddoslab`

const SLOW_OUT = `192.168.65.1 - - [08/Dec/2026:14:33:00 +0000] "GET / HTTP/1.1" 408 0 "-" "-" "-"`

const SYSCTL_RUN = `# On a Linux VM you own:
sysctl net.ipv4.tcp_syncookies net.ipv4.tcp_max_syn_backlog net.core.somaxconn

# Or, with Docker on any computer:
docker run --rm alpine sysctl net.ipv4.tcp_syncookies net.ipv4.tcp_max_syn_backlog net.core.somaxconn`

const SYSCTL_OUT = `net.ipv4.tcp_syncookies = 1
net.ipv4.tcp_max_syn_backlog = 512
net.core.somaxconn = 4096`

const minutes = 16

export const mitigationLearn: Record<Lang, { top: ReactNode; bottom: ReactNode }> = {
  en: {
    top: (
      <>
        <Summary
          lang="en"
          minutes={minutes}
          level="intermediate"
          points={[
            'Why DDoS defense works in layers, from your provider down to your code.',
            'How to put a protection service in front of your server and keep the server hidden.',
            'How to set rate limits and timeouts in nginx.',
            'How to make your application cheap to serve, so it survives more load.',
            'How to avoid a huge bill from autoscaling, and how to keep working in a reduced mode.',
          ]}
        />
        <KeyTerms
          lang="en"
          terms={[
            { term: 'CDN', meaning: 'Content delivery network: servers around the world that sit in front of yours, cache content and absorb traffic.' },
            { term: 'Anycast', meaning: 'Many data centers share one IP address, so attack traffic is spread across all of them.' },
            { term: 'Scrubbing', meaning: 'A provider cleans your traffic by dropping attack packets and forwarding only the good ones to you.' },
            { term: 'Origin', meaning: 'Your real server, behind the CDN. If attackers find its address, they can skip the CDN.' },
            { term: 'Rate limit', meaning: 'A rule that allows each client only so many requests per second and refuses the rest, usually with 429.' },
            { term: 'Burst', meaning: 'A small number of extra requests allowed above the rate, so normal short spikes are not refused.' },
            { term: 'Graceful degradation', meaning: 'Turning off non-essential features under load so the important ones keep working.' },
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
              title: 'Rate-limit nginx on your own machine',
              goal: 'See limit_req refuse extra requests with 429.',
              task: (
                <>
                  <p>
                    You need Docker. All traffic goes from your computer to itself
                    (<code>localhost</code>). Save this file as <code>default.conf</code> in an empty folder:
                  </p>
                  <pre>
                    <code>{LAB_CONF}</code>
                  </pre>
                  <p>Then, in that folder:</p>
                  <pre>
                    <code>{LAB_RUN}</code>
                  </pre>
                  <p>How many requests got 200 and how many got 429? Why not exactly 11 and 19?</p>
                </>
              ),
              hint: <p>The bucket starts with room for 1 + 10 (burst) requests and refills at 5 per second while the loop runs.</p>,
              answer: (
                <>
                  <p>A run on our machine gave:</p>
                  <pre>
                    <code>{LAB_OUT}</code>
                  </pre>
                  <p>
                    Your numbers will be close but not the same. The first 11 pass at once (1 + burst 10).
                    Each <code>curl</code> takes a few milliseconds, so the bucket refills a little during the
                    loop and a few more pass. The rest are refused with 429 instead of reaching the application.
                  </p>
                </>
              ),
            },
            {
              title: 'Watch a timeout stop a slow request',
              goal: 'See why short client timeouts defeat slow-request attacks.',
              task: (
                <>
                  <p>Keep the <code>ddoslab</code> container from exercise 1 running. You need <code>nc</code> (netcat).</p>
                  <pre>
                    <code>{SLOW_RUN}</code>
                  </pre>
                  <p>How long does nginx wait before it closes the connection? What does the log show?</p>
                </>
              ),
              answer: (
                <>
                  <p>
                    About 5 seconds after you stop typing, nginx closes the connection and
                    <code> nc</code> exits. The last log line shows status 408 (request timeout):
                  </p>
                  <pre>
                    <code>{SLOW_OUT}</code>
                  </pre>
                  <p>
                    Without <code>client_header_timeout</code> the default is 60 seconds. A slow-request
                    attack opens many such connections; a short timeout frees each one quickly. (On Docker
                    Desktop the client address is the Docker gateway, not <code>127.0.0.1</code>.)
                  </p>
                </>
              ),
            },
            {
              title: 'Check the kernel SYN-flood settings',
              goal: 'Read, without changing, the settings that protect against SYN floods.',
              task: (
                <>
                  <pre>
                    <code>{SYSCTL_RUN}</code>
                  </pre>
                  <p>What value does <code>tcp_syncookies</code> have, and what does it do?</p>
                </>
              ),
              answer: (
                <>
                  <p>On our machine:</p>
                  <pre>
                    <code>{SYSCTL_OUT}</code>
                  </pre>
                  <p>
                    <code>tcp_syncookies = 1</code> (the default on most distributions) means that when the SYN
                    backlog fills, the kernel stops storing half-open connections and encodes them in the
                    SYN-ACK instead. Real clients can still connect during a SYN flood. Your backlog and
                    <code> somaxconn</code> values depend on your kernel and memory.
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
              question: 'Your site is behind a CDN. Why should the origin server only accept traffic from the CDN?',
              options: [
                'It makes pages load faster',
                'Otherwise attackers who find the origin address can skip the CDN and hit it directly',
                'CDNs refuse to work otherwise',
              ],
              correct: 1,
              explanation: 'The CDN only protects traffic that goes through it. A public origin is a back door.',
            },
            {
              question: 'With rate=5r/s burst=10 nodelay, one client sends 30 requests at the same instant. About how many succeed?',
              options: ['5', 'About 11', '30'],
              correct: 1,
              explanation: 'One request at the rate plus a burst of 10 are accepted immediately; the rest get 429.',
            },
            {
              question: 'Which setting helps most against a slow-request (Slowloris-style) attack?',
              options: ['A larger cache', 'Short client header and body timeouts', 'More bandwidth'],
              correct: 1,
              explanation: 'Slow requests use few bytes but hold workers for a long time. Timeouts release them quickly.',
            },
            {
              question: 'What is the main risk of unlimited autoscaling during an attack?',
              options: ['The site becomes slower', 'A very large cloud bill', 'Logs are lost'],
              correct: 1,
              explanation: 'Scaling to serve attack traffic costs money. Set a maximum and billing alerts.',
            },
            {
              question: 'A 100 Gbps volumetric flood fills the link to your data center. What can stop it?',
              options: ['nginx rate limits on your server', 'Kernel sysctl tuning', 'An upstream provider (CDN, scrubbing or your network provider)'],
              correct: 2,
              explanation: 'Once the link is full, nothing on your server can help. The traffic must be dropped before it reaches you.',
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
            'ហេតុអ្វីបានជាការការពារ DDoS ដំណើរការជាស្រទាប់ ពី provider រហូតដល់កូដរបស់អ្នក។',
            'របៀបដាក់សេវាការពារនៅខាងមុខ server របស់អ្នក ហើយលាក់ server ទុក។',
            'របៀបកំណត់ rate limits និង timeouts ក្នុង nginx។',
            'របៀបធ្វើឱ្យ application របស់អ្នកចំណាយតិចក្នុងការបម្រើ ដូច្នេះវាទ្រាំ load បានច្រើនជាង។',
            'របៀបជៀសវាងវិក្កយបត្រធំពី autoscaling និងរបៀបបន្តដំណើរការក្នុងរបៀបកាត់បន្ថយ។',
          ]}
        />
        <KeyTerms
          lang="km"
          terms={[
            { term: 'CDN', meaning: 'Content delivery network៖ servers នៅជុំវិញពិភពលោកដែលនៅខាងមុខ server របស់អ្នក រក្សាទុក content ក្នុង cache និងស្រូបយក traffic។' },
            { term: 'Anycast', meaning: 'Data centers ច្រើនចែករំលែក IP address តែមួយ ដូច្នេះ traffic វាយប្រហារត្រូវបានចែកចាយទៅទាំងអស់។' },
            { term: 'Scrubbing', meaning: 'Provider សម្អាត traffic របស់អ្នកដោយបោះចោល packets វាយប្រហារ ហើយបញ្ជូនតែ packets ល្អមកអ្នក។' },
            { term: 'Origin', meaning: 'Server ពិតរបស់អ្នកនៅខាងក្រោយ CDN។ បើអ្នកវាយប្រហាររកឃើញ address របស់វា ពួកគេអាចរំលង CDN បាន។' },
            { term: 'Rate limit', meaning: 'ច្បាប់ដែលអនុញ្ញាតឱ្យ client នីមួយៗផ្ញើ requests បានតែប៉ុន្មានក្នុងមួយវិនាទី ហើយបដិសេធនៅសល់ ជាធម្មតាជាមួយ 429។' },
            { term: 'Burst', meaning: 'ចំនួន requests បន្ថែមតិចតួចដែលអនុញ្ញាតលើសពីអត្រា ដូច្នេះការកើនឡើងខ្លីៗធម្មតាមិនត្រូវបានបដិសេធ។' },
            { term: 'Graceful degradation', meaning: 'ការបិទមុខងារមិនសំខាន់ពេល load ធ្ងន់ ដើម្បីឱ្យមុខងារសំខាន់ៗនៅតែដំណើរការ។' },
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
              title: 'ដាក់ rate limit លើ nginx នៅលើម៉ាស៊ីនរបស់អ្នក',
              goal: 'មើល limit_req បដិសេធ requests លើសដោយ 429។',
              task: (
                <>
                  <p>
                    អ្នកត្រូវការ Docker។ Traffic ទាំងអស់ចេញពីកុំព្យូទ័ររបស់អ្នកទៅខ្លួនវាផ្ទាល់
                    (<code>localhost</code>)។ រក្សាទុកឯកសារនេះជា <code>default.conf</code> ក្នុង folder ទទេមួយ៖
                  </p>
                  <pre>
                    <code>{LAB_CONF}</code>
                  </pre>
                  <p>បន្ទាប់មក ក្នុង folder នោះ៖</p>
                  <pre>
                    <code>{LAB_RUN}</code>
                  </pre>
                  <p>តើ requests ប៉ុន្មានបាន 200 ហើយប៉ុន្មានបាន 429? ហេតុអ្វីមិនមែន 11 និង 19 ពិតប្រាកដ?</p>
                </>
              ),
              hint: <p>Bucket ចាប់ផ្តើមដោយមានកន្លែងសម្រាប់ 1 + 10 (burst) requests ហើយបំពេញឡើងវិញ 5 ក្នុងមួយវិនាទីខណៈ loop កំពុងដំណើរការ។</p>,
              answer: (
                <>
                  <p>ការដំណើរការមួយលើម៉ាស៊ីនរបស់យើងបាន៖</p>
                  <pre>
                    <code>{LAB_OUT}</code>
                  </pre>
                  <p>
                    លេខរបស់អ្នកនឹងជិតៗ ប៉ុន្តែមិនដូចគ្នាទេ។ 11 ដំបូងឆ្លងកាត់ភ្លាមៗ (1 + burst 10)។
                    <code> curl</code> នីមួយៗចំណាយពេលពីរបី milliseconds ដូច្នេះ bucket បំពេញឡើងវិញបន្តិចក្នុងអំឡុង
                    loop ហើយមានពីរបីទៀតឆ្លងកាត់។ នៅសល់ត្រូវបានបដិសេធដោយ 429 ជំនួសឱ្យការទៅដល់ application។
                  </p>
                </>
              ),
            },
            {
              title: 'មើល timeout បញ្ឈប់ request យឺត',
              goal: 'មើលថាហេតុអ្វីបានជា client timeouts ខ្លីយកឈ្នះការវាយប្រហារ slow-request។',
              task: (
                <>
                  <p>ទុក container <code>ddoslab</code> ពីលំហាត់ទី 1 ឱ្យនៅដំណើរការ។ អ្នកត្រូវការ <code>nc</code> (netcat)។</p>
                  <pre>
                    <code>{SLOW_RUN}</code>
                  </pre>
                  <p>តើ nginx រង់ចាំយូរប៉ុណ្ណា មុនពេលបិទ connection? តើ log បង្ហាញអ្វី?</p>
                </>
              ),
              answer: (
                <>
                  <p>
                    ប្រហែល 5 វិនាទីបន្ទាប់ពីអ្នកឈប់វាយ nginx បិទ connection ហើយ
                    <code> nc</code> ចេញ។ បន្ទាត់ log ចុងក្រោយបង្ហាញ status 408 (request timeout)៖
                  </p>
                  <pre>
                    <code>{SLOW_OUT}</code>
                  </pre>
                  <p>
                    បើគ្មាន <code>client_header_timeout</code> តម្លៃលំនាំដើមគឺ 60 វិនាទី។ ការវាយប្រហារ slow-request
                    បើក connections បែបនេះច្រើន; timeout ខ្លីដោះលែង connection នីមួយៗយ៉ាងលឿន។ (លើ Docker
                    Desktop client address គឺ Docker gateway មិនមែន <code>127.0.0.1</code> ទេ។)
                  </p>
                </>
              ),
            },
            {
              title: 'ពិនិត្យការកំណត់ kernel ប្រឆាំង SYN flood',
              goal: 'អាន ដោយមិនផ្លាស់ប្តូរ ការកំណត់ដែលការពារប្រឆាំងនឹង SYN floods។',
              task: (
                <>
                  <pre>
                    <code>{SYSCTL_RUN}</code>
                  </pre>
                  <p>តើ <code>tcp_syncookies</code> មានតម្លៃប៉ុន្មាន ហើយវាធ្វើអ្វី?</p>
                </>
              ),
              answer: (
                <>
                  <p>នៅលើម៉ាស៊ីនរបស់យើង៖</p>
                  <pre>
                    <code>{SYSCTL_OUT}</code>
                  </pre>
                  <p>
                    <code>tcp_syncookies = 1</code> (តម្លៃលំនាំដើមលើ distributions ភាគច្រើន) មានន័យថា ពេល SYN
                    backlog ពេញ kernel ឈប់រក្សាទុក connections ពាក់កណ្តាលបើក ហើយ encode វាក្នុង SYN-ACK ជំនួសវិញ។
                    Clients ពិតនៅតែអាចភ្ជាប់បានក្នុងអំឡុង SYN flood។ តម្លៃ backlog និង
                    <code> somaxconn</code> របស់អ្នកអាស្រ័យលើ kernel និង memory របស់អ្នក។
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
              question: 'គេហទំព័ររបស់អ្នកនៅខាងក្រោយ CDN។ ហេតុអ្វីបានជា origin server គួរទទួលតែ traffic ពី CDN?',
              options: [
                'វាធ្វើឱ្យទំព័រផ្ទុកលឿនជាង',
                'បើមិនដូច្នោះទេ អ្នកវាយប្រហារដែលរកឃើញ address របស់ origin អាចរំលង CDN ហើយវាយវាដោយផ្ទាល់',
                'CDNs មិនព្រមដំណើរការបើមិនដូច្នោះ',
              ],
              correct: 1,
              explanation: 'CDN ការពារតែ traffic ដែលឆ្លងកាត់វាប៉ុណ្ណោះ។ Origin សាធារណៈគឺជាទ្វារក្រោយ។',
            },
            {
              question: 'ជាមួយ rate=5r/s burst=10 nodelay, client មួយផ្ញើ requests 30 ក្នុងពេលតែមួយ។ តើប្រហែលប៉ុន្មានជោគជ័យ?',
              options: ['5', 'ប្រហែល 11', '30'],
              correct: 1,
              explanation: 'Request មួយតាមអត្រា បូក burst 10 ត្រូវបានទទួលភ្លាមៗ; នៅសល់ទទួលបាន 429។',
            },
            {
              question: 'តើការកំណត់មួយណាជួយបានច្រើនបំផុតប្រឆាំងនឹងការវាយប្រហារ slow-request (ប្រភេទ Slowloris)?',
              options: ['Cache ធំជាងមុន', 'Client header និង body timeouts ខ្លី', 'Bandwidth ច្រើនជាងមុន'],
              correct: 1,
              explanation: 'Requests យឺតប្រើ bytes តិច ប៉ុន្តែកាន់ workers យូរ។ Timeouts ដោះលែងពួកវាយ៉ាងលឿន។',
            },
            {
              question: 'តើហានិភ័យចម្បងនៃ autoscaling គ្មានដែនកំណត់ក្នុងអំឡុងការវាយប្រហារគឺជាអ្វី?',
              options: ['គេហទំព័រកាន់តែយឺត', 'វិក្កយបត្រ cloud ធំខ្លាំង', 'Logs បាត់បង់'],
              correct: 1,
              explanation: 'ការពង្រីកដើម្បីបម្រើ traffic វាយប្រហារចំណាយលុយ។ កំណត់ចំនួនអតិបរមា និង billing alerts។',
            },
            {
              question: 'Volumetric flood 100 Gbps ធ្វើឱ្យ link ទៅ data center របស់អ្នកពេញ។ តើអ្វីអាចបញ្ឈប់វាបាន?',
              options: ['nginx rate limits លើ server របស់អ្នក', 'ការកែតម្រូវ kernel sysctl', 'Upstream provider (CDN, scrubbing ឬ network provider របស់អ្នក)'],
              correct: 2,
              explanation: 'ពេល link ពេញហើយ គ្មានអ្វីនៅលើ server របស់អ្នកអាចជួយបានទេ។ Traffic ត្រូវតែបោះចោលមុនពេលវាមកដល់អ្នក។',
            },
          ]}
        />
      </>
    ),
  },
}
