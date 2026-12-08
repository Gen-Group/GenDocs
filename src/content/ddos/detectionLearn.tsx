import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'

/** A small sample of nginx "combined" log lines, used by the exercises. */
const SAMPLE_LOG = `198.51.100.7 - - [08/Dec/2026:10:00:01 +0000] "GET / HTTP/1.1" 200 5120 "-" "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
203.0.113.50 - - [08/Dec/2026:10:00:01 +0000] "GET /search?q=a HTTP/1.1" 200 812 "-" "python-requests/2.32.3"
203.0.113.50 - - [08/Dec/2026:10:00:01 +0000] "GET /search?q=b HTTP/1.1" 200 790 "-" "python-requests/2.32.3"
203.0.113.50 - - [08/Dec/2026:10:00:01 +0000] "GET /search?q=c HTTP/1.1" 503 0 "-" "python-requests/2.32.3"
192.0.2.14 - - [08/Dec/2026:10:00:02 +0000] "GET /about HTTP/1.1" 200 3301 "-" "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5)"
203.0.113.50 - - [08/Dec/2026:10:00:02 +0000] "GET /search?q=d HTTP/1.1" 503 0 "-" "python-requests/2.32.3"
203.0.113.51 - - [08/Dec/2026:10:00:02 +0000] "GET /search?q=e HTTP/1.1" 503 0 "-" "python-requests/2.32.3"
203.0.113.51 - - [08/Dec/2026:10:00:02 +0000] "GET /search?q=f HTTP/1.1" 503 0 "-" "python-requests/2.32.3"
203.0.113.50 - - [08/Dec/2026:10:00:02 +0000] "GET /search?q=g HTTP/1.1" 503 0 "-" "python-requests/2.32.3"
198.51.100.7 - - [08/Dec/2026:10:00:03 +0000] "GET /static/app.js HTTP/1.1" 200 48211 "https://example.com/" "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
203.0.113.50 - - [08/Dec/2026:10:00:03 +0000] "GET /search?q=h HTTP/1.1" 503 0 "-" "python-requests/2.32.3"
203.0.113.51 - - [08/Dec/2026:10:00:03 +0000] "GET /search?q=i HTTP/1.1" 503 0 "-" "python-requests/2.32.3"
203.0.113.50 - - [08/Dec/2026:10:00:03 +0000] "GET /search?q=j HTTP/1.1" 503 0 "-" "python-requests/2.32.3"
203.0.113.51 - - [08/Dec/2026:10:00:03 +0000] "GET /search?q=k HTTP/1.1" 503 0 "-" "python-requests/2.32.3"`

const TOP_CMDS = `# Top client addresses
awk '{print $1}' access.log | sort | uniq -c | sort -rn

# Status codes
awk '{print $9}' access.log | sort | uniq -c | sort -rn

# Top paths, without the query string
awk '{split($7, p, "?"); print p[1]}' access.log | sort | uniq -c | sort -rn

# Top user agents (the 6th field when split on double quotes)
awk -F'"' '{print $6}' access.log | sort | uniq -c | sort -rn`

const TOP_OUT = `   7 203.0.113.50
   4 203.0.113.51
   2 198.51.100.7
   1 192.0.2.14

   9 503
   5 200

  11 /search
   1 /static/app.js
   1 /about
   1 /

  11 python-requests/2.32.3
   2 Mozilla/5.0 (Windows NT 10.0; Win64; x64)
   1 Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5)`

const RATE_CMDS = `# Requests per second (the timestamp without the leading "[")
awk '{print substr($4, 2, 20)}' access.log | uniq -c

# Which addresses got the 503 errors?
awk '$9 == 503 {print $1}' access.log | sort | uniq -c | sort -rn`

const RATE_OUT = `   4 08/Dec/2026:10:00:01
   5 08/Dec/2026:10:00:02
   5 08/Dec/2026:10:00:03

   5 203.0.113.50
   4 203.0.113.51`

const BASELINE_CMDS = `# Run on your own Linux machine or a test VM. All of these only read state.
ss -s                                     # summary of sockets by state
ss -Htan state syn-recv | wc -l           # half-open connections (-H: no header)
ss -Htan state established | wc -l        # open TCP connections
cat /proc/sys/net/netfilter/nf_conntrack_count 2>/dev/null   # tracked connections
cat /proc/sys/net/netfilter/nf_conntrack_max   2>/dev/null   # the limit
uptime                                    # load averages

# macOS equivalent for half-open connections:
netstat -an -p tcp | grep -c SYN_RCVD`

const BASELINE_ANSWER = `| Signal                  | Quiet (03:00) | Busy (20:00) |
|-------------------------|---------------|--------------|
| SYN-RECV                | 0             | 0-3          |
| ESTABLISHED             | 40            | 420          |
| conntrack count / max   | 900 / 262144  | 6100 / 262144|
| load average (1 min)    | 0.10          | 1.8          |`

const minutes = 15

export const detectionLearn: Record<Lang, { top: ReactNode; bottom: ReactNode }> = {
  en: {
    top: (
      <>
        <Summary
          lang="en"
          minutes={minutes}
          level="intermediate"
          points={[
            'Why you must know your normal traffic (a baseline) before you can spot an attack.',
            'Which signals to watch on the network, the server and the application.',
            'Safe, read-only commands to check a Linux server during an incident.',
            'How to find the top addresses, paths and user agents in an nginx log.',
            'How to tell an attack from a flash crowd, a bad deploy or a crawler.',
          ]}
        />
        <KeyTerms
          lang="en"
          terms={[
            { term: 'Baseline', meaning: 'What your traffic and resource use normally look like, by hour and by day of the week.' },
            { term: 'p99 latency', meaning: 'The response time that 99% of requests are faster than. It shows the slow tail that averages hide.' },
            { term: 'SYN-RECV', meaning: 'A TCP connection that has started but not finished its handshake (half-open).' },
            { term: 'conntrack', meaning: 'The Linux table that remembers every connection passing through the firewall. When it is full, new connections are dropped.' },
            { term: 'Access log', meaning: 'The file where the web server writes one line per request: who, when, what and the result.' },
            { term: '5xx / 429', meaning: '5xx means the server failed. 429 means "too many requests": a rate limit said no.' },
            { term: 'Flash crowd', meaning: 'A sudden rush of real visitors, for example after a news story or an advert.' },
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
              title: 'Find the heavy hitters in a log',
              goal: 'Use awk, sort and uniq to see who is sending traffic and what they ask for.',
              task: (
                <>
                  <p>Save these lines as <code>access.log</code> on your own computer:</p>
                  <pre>
                    <code>{SAMPLE_LOG}</code>
                  </pre>
                  <p>Then run:</p>
                  <pre>
                    <code>{TOP_CMDS}</code>
                  </pre>
                  <p>Which address sends the most requests? Which path is targeted? What looks unusual about the user agent?</p>
                </>
              ),
              hint: <p><code>uniq -c</code> only counts lines that are next to each other, which is why every command sorts first.</p>,
              answer: (
                <>
                  <pre>
                    <code>{TOP_OUT}</code>
                  </pre>
                  <p>
                    <code>203.0.113.50</code> sends half the requests, all to <code>/search</code>,
                    with a scripting library (<code>python-requests</code>) as the user agent.
                    Real visitors use browsers and load pages, scripts and images.
                  </p>
                </>
              ),
            },
            {
              title: 'Measure the rate and link it to errors',
              goal: 'Turn a log into requests per second and see who is causing the errors.',
              task: (
                <>
                  <p>Using the same <code>access.log</code>, run:</p>
                  <pre>
                    <code>{RATE_CMDS}</code>
                  </pre>
                  <p>Are real visitors getting errors? What would you do next if this were your site?</p>
                </>
              ),
              answer: (
                <>
                  <pre>
                    <code>{RATE_OUT}</code>
                  </pre>
                  <p>
                    All nine 503 errors go to two neighbouring addresses with the same user
                    agent, hitting the same expensive endpoint. The two browser visitors all got 200.
                    Next steps: rate-limit <code>/search</code> and match on the pattern (path plus
                    user agent), not only on the address. In a real DDoS there would be thousands of
                    addresses, so blocking addresses one by one would not keep up.
                  </p>
                </>
              ),
            },
            {
              title: 'Record your own baseline',
              goal: 'Know your normal numbers, so you can recognise abnormal ones.',
              task: (
                <>
                  <p>On a Linux machine or test VM that you own, run these read-only commands at a quiet time and again at a busy time:</p>
                  <pre>
                    <code>{BASELINE_CMDS}</code>
                  </pre>
                  <p>Write the numbers in a small table and keep it with your runbook.</p>
                </>
              ),
              hint: <p>If the <code>nf_conntrack</code> files do not exist, the connection-tracking module is not loaded, so there is no table to fill up.</p>,
              answer: (
                <>
                  <p>Your numbers will be different. A filled-in table could look like this:</p>
                  <pre>
                    <code>{BASELINE_ANSWER}</code>
                  </pre>
                  <p>
                    During an incident, compare against this. Hundreds of SYN-RECV entries, or a conntrack
                    count close to the max, point to a protocol attack. A load average many times higher
                    than usual with normal connection counts points to expensive requests.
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
              question: 'Why should you build a baseline before an attack happens?',
              options: [
                'Because monitoring tools refuse to work without one',
                'Because you cannot tell what is abnormal without knowing what is normal',
                'Because providers require it before they help you',
              ],
              correct: 1,
              explanation: 'Numbers like 3,000 rps mean nothing alone. They only mean something compared with what is normal for that hour.',
            },
            {
              question: 'Bandwidth is normal, but there are thousands of SYN-RECV connections and conntrack is nearly full. What is most likely?',
              options: ['An application-layer attack', 'A protocol attack such as a SYN flood', 'A flash crowd'],
              correct: 1,
              explanation: 'Many half-open connections and a full connection table are signs of a state-exhaustion (protocol) attack.',
            },
            {
              question: 'Requests jump tenfold right after a deploy. They all come from your own frontend, repeating failed calls. What is this?',
              options: ['A DDoS attack', 'A retry storm caused by the deploy', 'A crawler'],
              correct: 1,
              explanation: 'Same source, right after a change, repeating failed requests: roll back or fix the client first.',
            },
            {
              question: 'On a quiet server, ss -tan state syn-recv | wc -l prints 1. Why?',
              options: ['There is exactly one half-open connection', 'wc counts the header line that ss prints', 'The kernel always keeps one'],
              correct: 1,
              explanation: 'ss prints a column header. Use ss -H (no header) to get an exact count.',
            },
            {
              question: 'An HTTP flood comes from 20,000 addresses. What is usually the best thing to match on in the logs?',
              options: ['One IP address at a time', 'A shared pattern, such as the path, user agent or request shape', 'The time of day'],
              correct: 1,
              explanation: 'With thousands of sources, a common pattern lets one rule stop the whole attack.',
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
            'ហេតុអ្វីបានជាអ្នកត្រូវដឹងពី traffic ធម្មតារបស់អ្នក (baseline) មុនពេលអាចរកឃើញការវាយប្រហារ។',
            'សញ្ញាណាខ្លះដែលត្រូវតាមដានលើ network, server និង application។',
            'Commands ដែលមានសុវត្ថិភាព និងគ្រាន់តែអាន ដើម្បីពិនិត្យ Linux server ពេលមានឧប្បត្តិហេតុ។',
            'របៀបរក addresses, paths និង user agents ដែលច្រើនជាងគេក្នុង nginx log។',
            'របៀបបែងចែកការវាយប្រហារ ពី flash crowd, deploy ខូច ឬ crawler។',
          ]}
        />
        <KeyTerms
          lang="km"
          terms={[
            { term: 'Baseline', meaning: 'រូបភាពធម្មតានៃ traffic និងការប្រើប្រាស់ធនធានរបស់អ្នក តាមម៉ោង និងតាមថ្ងៃនៃសប្តាហ៍។' },
            { term: 'p99 latency', meaning: 'ពេលឆ្លើយតបដែល 99% នៃ requests លឿនជាង។ វាបង្ហាញផ្នែកយឺតដែលមធ្យមភាគលាក់បាំង។' },
            { term: 'SYN-RECV', meaning: 'TCP connection ដែលបានចាប់ផ្តើម ប៉ុន្តែមិនទាន់បញ្ចប់ handshake (ពាក់កណ្តាលបើក)។' },
            { term: 'conntrack', meaning: 'តារាងរបស់ Linux ដែលចងចាំគ្រប់ connection ឆ្លងកាត់ firewall។ ពេលវាពេញ connections ថ្មីត្រូវបានបោះចោល។' },
            { term: 'Access log', meaning: 'ឯកសារដែល web server សរសេរមួយបន្ទាត់សម្រាប់ request នីមួយៗ៖ នរណា ពេលណា អ្វី និងលទ្ធផល។' },
            { term: '5xx / 429', meaning: '5xx មានន័យថា server បរាជ័យ។ 429 មានន័យថា "requests ច្រើនពេក"៖ rate limit បានបដិសេធ។' },
            { term: 'Flash crowd', meaning: 'ការចូលមកភ្លាមៗរបស់អ្នកទស្សនាពិត ឧទាហរណ៍ បន្ទាប់ពីព័ត៌មាន ឬការផ្សាយពាណិជ្ជកម្ម។' },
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
              title: 'រកអ្នកផ្ញើច្រើនជាងគេក្នុង log',
              goal: 'ប្រើ awk, sort និង uniq ដើម្បីមើលថានរណាកំពុងផ្ញើ traffic ហើយពួកគេសុំអ្វី។',
              task: (
                <>
                  <p>រក្សាទុកបន្ទាត់ទាំងនេះជា <code>access.log</code> នៅលើកុំព្យូទ័ររបស់អ្នក៖</p>
                  <pre>
                    <code>{SAMPLE_LOG}</code>
                  </pre>
                  <p>បន្ទាប់មកដំណើរការ៖</p>
                  <pre>
                    <code>{TOP_CMDS}</code>
                  </pre>
                  <p>តើ address ណាផ្ញើ requests ច្រើនជាងគេ? Path ណាត្រូវបានគេផ្តោត? តើ user agent មានអ្វីចម្លែក?</p>
                </>
              ),
              hint: <p><code>uniq -c</code> រាប់តែបន្ទាត់ដែលនៅជាប់គ្នាប៉ុណ្ណោះ នោះហើយជាមូលហេតុដែល command នីមួយៗ sort ជាមុនសិន។</p>,
              answer: (
                <>
                  <pre>
                    <code>{TOP_OUT}</code>
                  </pre>
                  <p>
                    <code>203.0.113.50</code> ផ្ញើពាក់កណ្តាលនៃ requests ទាំងអស់ទៅ <code>/search</code>
                    ដោយប្រើ scripting library (<code>python-requests</code>) ជា user agent។
                    អ្នកទស្សនាពិតប្រើ browsers ហើយផ្ទុកទំព័រ scripts និងរូបភាព។
                  </p>
                </>
              ),
            },
            {
              title: 'វាស់អត្រា ហើយភ្ជាប់វាទៅនឹង errors',
              goal: 'បំប្លែង log ទៅជា requests ក្នុងមួយវិនាទី ហើយមើលថានរណាបង្ក errors។',
              task: (
                <>
                  <p>ប្រើ <code>access.log</code> ដដែល ដំណើរការ៖</p>
                  <pre>
                    <code>{RATE_CMDS}</code>
                  </pre>
                  <p>តើអ្នកទស្សនាពិតទទួលបាន errors ដែរឬទេ? បើនេះជាគេហទំព័ររបស់អ្នក តើអ្នកនឹងធ្វើអ្វីបន្ទាប់?</p>
                </>
              ),
              answer: (
                <>
                  <pre>
                    <code>{RATE_OUT}</code>
                  </pre>
                  <p>
                    Errors 503 ទាំងប្រាំបួនទៅកាន់ addresses ពីរដែលនៅជិតគ្នា មាន user agent ដូចគ្នា
                    ហើយវាយលើ endpoint ដែលចំណាយច្រើនដដែល។ អ្នកទស្សនាពីរនាក់ដែលប្រើ browser ទទួលបាន 200 ទាំងអស់។
                    ជំហានបន្ទាប់៖ ដាក់ rate limit លើ <code>/search</code> ហើយផ្គូផ្គងតាមលំនាំ (path និង
                    user agent) មិនមែនតែតាម address ប៉ុណ្ណោះទេ។ ក្នុង DDoS ពិត នឹងមាន addresses រាប់ពាន់
                    ដូច្នេះការ block address ម្តងមួយៗនឹងមិនទាន់ទេ។
                  </p>
                </>
              ),
            },
            {
              title: 'កត់ត្រា baseline ផ្ទាល់ខ្លួនរបស់អ្នក',
              goal: 'ដឹងពីលេខធម្មតារបស់អ្នក ដើម្បីអាចស្គាល់លេខមិនធម្មតា។',
              task: (
                <>
                  <p>នៅលើម៉ាស៊ីន Linux ឬ test VM ដែលអ្នកជាម្ចាស់ ដំណើរការ commands គ្រាន់តែអានទាំងនេះនៅពេលស្ងាត់ ហើយម្តងទៀតនៅពេលមមាញឹក៖</p>
                  <pre>
                    <code>{BASELINE_CMDS}</code>
                  </pre>
                  <p>សរសេរលេខទាំងនោះក្នុងតារាងតូចមួយ ហើយរក្សាទុកវាជាមួយ runbook របស់អ្នក។</p>
                </>
              ),
              hint: <p>បើឯកសារ <code>nf_conntrack</code> មិនមាន មានន័យថា module connection-tracking មិនត្រូវបានផ្ទុក ដូច្នេះគ្មានតារាងណាដែលអាចពេញបានទេ។</p>,
              answer: (
                <>
                  <p>លេខរបស់អ្នកនឹងខុសគ្នា។ តារាងដែលបំពេញរួចអាចមើលទៅដូចនេះ៖</p>
                  <pre>
                    <code>{BASELINE_ANSWER}</code>
                  </pre>
                  <p>
                    ពេលមានឧប្បត្តិហេតុ ចូរប្រៀបធៀបជាមួយតារាងនេះ។ SYN-RECV រាប់រយ ឬ conntrack count
                    ជិតដល់ max បង្ហាញពីការវាយប្រហារ protocol។ Load average ខ្ពស់ជាងធម្មតាច្រើនដង
                    ខណៈចំនួន connections ធម្មតា បង្ហាញពី requests ដែលចំណាយច្រើន។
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
              question: 'ហេតុអ្វីបានជាអ្នកគួរបង្កើត baseline មុនពេលការវាយប្រហារកើតឡើង?',
              options: [
                'ព្រោះឧបករណ៍ monitoring មិនព្រមដំណើរការបើគ្មានវា',
                'ព្រោះអ្នកមិនអាចដឹងថាអ្វីមិនធម្មតា បើមិនដឹងថាអ្វីធម្មតា',
                'ព្រោះ providers តម្រូវឱ្យមានវា មុនពេលពួកគេជួយអ្នក',
              ],
              correct: 1,
              explanation: 'លេខដូចជា 3,000 rps គ្មានន័យអ្វីទេបើនៅម្នាក់ឯង។ វាមានន័យតែនៅពេលប្រៀបធៀបជាមួយអ្វីដែលធម្មតាសម្រាប់ម៉ោងនោះ។',
            },
            {
              question: 'Bandwidth ធម្មតា ប៉ុន្តែមាន SYN-RECV connections រាប់ពាន់ ហើយ conntrack ជិតពេញ។ តើអ្វីទំនងជាងគេ?',
              options: ['ការវាយប្រហារ application-layer', 'ការវាយប្រហារ protocol ដូចជា SYN flood', 'Flash crowd'],
              correct: 1,
              explanation: 'Connections ពាក់កណ្តាលបើកច្រើន និងតារាង connection ពេញ គឺជាសញ្ញានៃការវាយប្រហារ state-exhaustion (protocol)។',
            },
            {
              question: 'Requests កើនដប់ដងភ្លាមៗបន្ទាប់ពី deploy។ ពួកវាមកពី frontend របស់អ្នកទាំងអស់ ដោយហៅម្តងទៀតនូវ calls ដែលបរាជ័យ។ តើនេះជាអ្វី?',
              options: ['ការវាយប្រហារ DDoS', 'Retry storm ដែលបង្កដោយ deploy', 'Crawler'],
              correct: 1,
              explanation: 'ប្រភពដដែល ភ្លាមៗបន្ទាប់ពីការផ្លាស់ប្តូរ ហើយហៅ requests ដែលបរាជ័យម្តងទៀត៖ ត្រូវ roll back ឬជួសជុល client ជាមុនសិន។',
            },
            {
              question: 'នៅលើ server ស្ងាត់ ss -tan state syn-recv | wc -l បង្ហាញលេខ 1។ ហេតុអ្វី?',
              options: ['មាន connection ពាក់កណ្តាលបើកមួយគត់', 'wc រាប់បន្ទាត់ header ដែល ss បង្ហាញ', 'Kernel តែងតែរក្សាទុកមួយ'],
              correct: 1,
              explanation: 'ss បង្ហាញ header នៃជួរឈរ។ ប្រើ ss -H (គ្មាន header) ដើម្បីបានចំនួនពិតប្រាកដ។',
            },
            {
              question: 'HTTP flood មកពី addresses 20,000។ តើអ្វីជាធម្មតាល្អបំផុតសម្រាប់ផ្គូផ្គងក្នុង logs?',
              options: ['IP address ម្តងមួយៗ', 'លំនាំរួម ដូចជា path, user agent ឬទម្រង់ request', 'ម៉ោងនៃថ្ងៃ'],
              correct: 1,
              explanation: 'ជាមួយប្រភពរាប់ពាន់ លំនាំរួមអនុញ្ញាតឱ្យច្បាប់តែមួយបញ្ឈប់ការវាយប្រហារទាំងមូល។',
            },
          ]}
        />
      </>
    ),
  },
}
