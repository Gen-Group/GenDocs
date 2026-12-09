import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'

const HANDSHAKE_CMDS = `# Terminal 1: a tiny web server on your own machine
python3 -m http.server 8000

# Terminal 2: capture packets on the loopback interface
# Linux uses -i lo, macOS uses -i lo0
sudo tcpdump -i lo -nn 'tcp port 8000'

# Terminal 3: make one request
curl -s http://localhost:8000/ > /dev/null`

const HANDSHAKE_OUT = `IP 127.0.0.1.52344 > 127.0.0.1.8000: Flags [S], seq 1830418312, ...
IP 127.0.0.1.8000 > 127.0.0.1.52344: Flags [S.], seq 2264729051, ack 1830418313, ...
IP 127.0.0.1.52344 > 127.0.0.1.8000: Flags [.], ack 1, ...
(then the HTTP request, the response and the FIN packets)`

const UNITS_ANSWER = `1 Gbps / (1,500 bytes x 8 bits)  =     83,333 packets per second
1 Gbps / (   64 bytes x 8 bits)  =  1,953,125 packets per second
  (real Ethernet adds ~20 bytes of framing per packet, so the
   true maximum for 64-byte frames is ~1,488,000 pps)

2,000 requests/s x 2 KB x 8 bits = ~33 Mbps`

const minutes = 11

export const fundamentalsLearn: Record<Lang, { top: ReactNode; bottom: ReactNode }> = {
  en: {
    top: (
      <>
        <Summary
          lang="en"
          minutes={minutes}
          level="beginner"
          points={[
            'What a denial-of-service attack is, and how DDoS differs from DoS.',
            'The three kinds of attack: volumetric, protocol and application layer.',
            'How attacks are measured in bps, pps and rps, and why each one matters.',
            'Which defense fits which kind of attack.',
            'How to tell a real attack from a sudden rush of real visitors.',
          ]}
        />
        <KeyTerms
          lang="en"
          terms={[
            { term: 'DoS', meaning: 'Denial of service: making a service unusable for the people who need it.' },
            { term: 'DDoS', meaning: 'Distributed DoS: the traffic comes from many machines at once, so blocking one address does not help.' },
            { term: 'Botnet', meaning: 'A group of hacked computers, routers or cameras that an attacker controls remotely.' },
            { term: 'Amplification', meaning: 'Sending a small request to a public server that replies with a much larger answer to the victim.' },
            { term: 'SYN flood', meaning: 'Starting many TCP connections and never finishing them, so the server runs out of room for real ones.' },
            { term: 'Layer 7 attack', meaning: 'Requests that look normal, such as HTTP requests, but are sent in huge numbers to use up the application.' },
            { term: 'bps / pps / rps', meaning: 'Bits, packets and requests per second: three ways to measure traffic, each limiting a different part of your system.' },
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
              title: 'Do the math: bps, pps and rps',
              goal: 'See why the same link can fail in different ways.',
              task: (
                <>
                  <p>With pen and paper or a calculator, answer:</p>
                  <ol>
                    <li>A link carries 1 Gbps. How many packets per second is that if every packet is 1,500 bytes? And if every packet is 64 bytes? Ignore framing overhead.</li>
                    <li>Your application handles at most 2,000 requests per second. Each request is about 2 KB. How much bandwidth does it use at its limit?</li>
                    <li>What does answer 2 tell you about application-layer attacks?</li>
                  </ol>
                </>
              ),
              hint: <p>Convert bytes to bits first: multiply by 8. Then divide the link speed by the bits per packet.</p>,
              answer: (
                <>
                  <pre>
                    <code>{UNITS_ANSWER}</code>
                  </pre>
                  <p>
                    The application is full at about 33 Mbps, only 3% of the link. An
                    application-layer attack does not need a lot of bandwidth, so a big
                    pipe alone does not protect you. Small packets stress routers and
                    firewalls (pps); requests stress your application (rps).
                  </p>
                </>
              ),
            },
            {
              title: 'Watch a TCP handshake on your own machine',
              goal: 'See the three packets that a SYN flood leaves unfinished.',
              task: (
                <>
                  <p>
                    Everything here runs on your own computer and talks only to
                    itself. You need Python 3, <code>tcpdump</code> and <code>curl</code>.
                  </p>
                  <pre>
                    <code>{HANDSHAKE_CMDS}</code>
                  </pre>
                  <p>Look at the first three packets in terminal 2. What are their flags?</p>
                </>
              ),
              hint: <p>In tcpdump, <code>[S]</code> is SYN, <code>[S.]</code> is SYN-ACK and <code>[.]</code> is a plain ACK.</p>,
              answer: (
                <>
                  <p>You should see something like this (your addresses may be <code>::1</code> instead of <code>127.0.0.1</code>):</p>
                  <pre>
                    <code>{HANDSHAKE_OUT}</code>
                  </pre>
                  <p>
                    SYN, then SYN-ACK, then ACK. In a SYN flood only the first two happen:
                    the server sends SYN-ACK and waits for an ACK that never comes, holding
                    a half-open entry until it times out.
                  </p>
                </>
              ),
            },
            {
              title: 'Name the attack',
              goal: 'Match symptoms to the right class of attack.',
              task: (
                <>
                  <p>For each case, say: volumetric, protocol, application layer, or not an attack.</p>
                  <ol>
                    <li>Your data-center link is 100% full of UDP traffic from source port 123, coming from thousands of different servers.</li>
                    <li>Bandwidth looks normal, but the firewall connection table is full of half-open TCP connections.</li>
                    <li>Bandwidth is low, but CPU is at 100% and logs show thousands of requests per second to <code>/search</code> with random words.</li>
                    <li>Traffic is 20 times normal after a TV advert. Visitors use normal browsers, view different pages, and many buy something.</li>
                    <li>A few hundred connections stay open for minutes, each sending its headers very slowly. The web server has no free workers.</li>
                  </ol>
                </>
              ),
              answer: (
                <ol>
                  <li>Volumetric: NTP reflection and amplification (port 123 is NTP).</li>
                  <li>Protocol: a SYN flood exhausting connection state.</li>
                  <li>Application layer: an HTTP flood on an expensive endpoint, with random words to avoid the cache.</li>
                  <li>Not an attack: a flash crowd. Scale and cache; do not block.</li>
                  <li>Application layer: a slow-request (Slowloris-style) attack. Short client timeouts help.</li>
                </ol>
              ),
            },
          ]}
        />
        <Quiz
          lang="en"
          questions={[
            {
              question: 'What is the main goal of a denial-of-service attack?',
              options: ['To steal data', 'To make a service unavailable', 'To change the content of a website', 'To install malware on servers'],
              correct: 1,
              explanation: 'A DoS attack uses up a resource the service needs, so real users cannot reach it. It does not need to break in.',
            },
            {
              question: 'Why is an amplification attack hard to trace back to the attacker?',
              options: [
                'The attacker encrypts all the traffic',
                'The victim receives replies from real third-party servers, because the attacker forged the source address',
                'The attack only uses IPv6',
              ],
              correct: 1,
              explanation: 'The attacker sends small requests with the victim address as the source. Open servers then send large replies to the victim.',
            },
            {
              question: 'Your 10 Gbps link is only 1% used, but your app is down because of 50 Mbps of HTTP requests. Which kind of attack is this?',
              options: ['Volumetric', 'Protocol', 'Application layer (Layer 7)'],
              correct: 2,
              explanation: 'Little bandwidth, but each request costs the application work. That is the sign of a Layer 7 attack.',
            },
            {
              question: 'A router is overwhelmed by a flood of tiny packets. Which number matters most?',
              options: ['bps (bits per second)', 'pps (packets per second)', 'rps (requests per second)'],
              correct: 1,
              explanation: 'Routers and firewalls do work for every packet, so many small packets can overload them even at low bandwidth.',
            },
            {
              question: 'Traffic triples. Visitors use normal browsers, spread across many pages, and many complete purchases. What is most likely happening?',
              options: ['A botnet attack', 'A flash crowd of real users', 'A SYN flood'],
              correct: 1,
              explanation: 'Real users behave in varied ways and convert. Attack traffic usually repeats the same pattern and never buys anything.',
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
          level="beginner"
          points={[
            'អ្វីទៅជាការវាយប្រហារ denial-of-service ហើយ DDoS ខុសពី DoS យ៉ាងដូចម្តេច។',
            'ការវាយប្រហារបីប្រភេទ៖ volumetric, protocol និង application layer។',
            'របៀបវាស់ការវាយប្រហារជា bps, pps និង rps ហើយហេតុអ្វីបានជានីមួយៗសំខាន់។',
            'ការការពារណាដែលសមនឹងការវាយប្រហារប្រភេទណា។',
            'របៀបបែងចែកការវាយប្រហារពិត ពីការចូលមកភ្លាមៗរបស់អ្នកទស្សនាពិត។',
          ]}
        />
        <KeyTerms
          lang="km"
          terms={[
            { term: 'DoS', meaning: 'Denial of service៖ ធ្វើឱ្យសេវាកម្មប្រើមិនបាន សម្រាប់មនុស្សដែលត្រូវការវា។' },
            { term: 'DDoS', meaning: 'DoS ដែលបែកខ្ញែក៖ traffic មកពីម៉ាស៊ីនច្រើនក្នុងពេលតែមួយ ដូច្នេះការ block address មួយមិនជួយទេ។' },
            { term: 'Botnet', meaning: 'ក្រុមកុំព្យូទ័រ router ឬកាមេរ៉ាដែលត្រូវបាន hack ហើយអ្នកវាយប្រហារបញ្ជាពីចម្ងាយ។' },
            { term: 'Amplification', meaning: 'ការផ្ញើ request តូចមួយទៅ server សាធារណៈ ដែលឆ្លើយតបជាចម្លើយធំជាងច្រើនទៅកាន់ជនរងគ្រោះ។' },
            { term: 'SYN flood', meaning: 'ការចាប់ផ្តើម TCP connections ច្រើន ហើយមិនបញ្ចប់វាទេ ដូច្នេះ server អស់កន្លែងសម្រាប់ connections ពិត។' },
            { term: 'ការវាយប្រហារ Layer 7', meaning: 'Requests ដែលមើលទៅធម្មតា ដូចជា HTTP requests ប៉ុន្តែផ្ញើក្នុងចំនួនច្រើនសម្បើម ដើម្បីបំផ្លាញធនធានរបស់ application។' },
            { term: 'bps / pps / rps', meaning: 'Bits, packets និង requests ក្នុងមួយវិនាទី៖ វិធីបីយ៉ាងដើម្បីវាស់ traffic ដែលនីមួយៗកំណត់ផ្នែកខុសគ្នានៃប្រព័ន្ធរបស់អ្នក។' },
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
              title: 'គណនា៖ bps, pps និង rps',
              goal: 'មើលថាហេតុអ្វីបានជា link តែមួយអាចបរាជ័យតាមវិធីខុសៗគ្នា។',
              task: (
                <>
                  <p>ប្រើក្រដាស និងប៊ិច ឬម៉ាស៊ីនគិតលេខ ដើម្បីឆ្លើយ៖</p>
                  <ol>
                    <li>Link មួយដឹក 1 Gbps។ តើវាស្មើនឹង packets ប៉ុន្មានក្នុងមួយវិនាទី បើ packet នីមួយៗមាន 1,500 bytes? ហើយបើ packet នីមួយៗមាន 64 bytes? មិនបាច់គិត framing overhead ទេ។</li>
                    <li>Application របស់អ្នកដោះស្រាយបានច្រើនបំផុត 2,000 requests ក្នុងមួយវិនាទី។ Request នីមួយៗប្រហែល 2 KB។ តើវាប្រើ bandwidth ប៉ុន្មាននៅពេលដល់កម្រិតរបស់វា?</li>
                    <li>តើចម្លើយទី 2 ប្រាប់អ្នកអ្វីខ្លះអំពីការវាយប្រហារ application layer?</li>
                  </ol>
                </>
              ),
              hint: <p>បំប្លែង bytes ទៅជា bits ជាមុនសិន៖ គុណនឹង 8។ បន្ទាប់មកចែកល្បឿន link នឹងចំនួន bits ក្នុងមួយ packet។</p>,
              answer: (
                <>
                  <pre>
                    <code>{UNITS_ANSWER}</code>
                  </pre>
                  <p>
                    Application ពេញនៅប្រហែល 33 Mbps ដែលជាត្រឹមតែ 3% នៃ link។ ការវាយប្រហារ
                    application layer មិនត្រូវការ bandwidth ច្រើនទេ ដូច្នេះ link ធំតែម្យ៉ាងមិនការពារអ្នកបានទេ។
                    Packets តូចៗធ្វើឱ្យ routers និង firewalls ធ្ងន់ (pps); requests ធ្វើឱ្យ application ធ្ងន់ (rps)។
                  </p>
                </>
              ),
            },
            {
              title: 'មើល TCP handshake នៅលើម៉ាស៊ីនរបស់អ្នក',
              goal: 'មើល packets បីដែល SYN flood ទុកចោលមិនបញ្ចប់។',
              task: (
                <>
                  <p>
                    អ្វីៗទាំងអស់នៅទីនេះដំណើរការលើកុំព្យូទ័ររបស់អ្នក ហើយនិយាយតែជាមួយខ្លួនវាប៉ុណ្ណោះ។
                    អ្នកត្រូវការ Python 3, <code>tcpdump</code> និង <code>curl</code>។
                  </p>
                  <pre>
                    <code>{HANDSHAKE_CMDS}</code>
                  </pre>
                  <p>មើល packets បីដំបូងក្នុង terminal 2។ តើ flags របស់វាជាអ្វី?</p>
                </>
              ),
              hint: <p>ក្នុង tcpdump, <code>[S]</code> គឺ SYN, <code>[S.]</code> គឺ SYN-ACK ហើយ <code>[.]</code> គឺ ACK ធម្មតា។</p>,
              answer: (
                <>
                  <p>អ្នកគួរឃើញអ្វីមួយដូចនេះ (addresses របស់អ្នកអាចជា <code>::1</code> ជំនួសឱ្យ <code>127.0.0.1</code>)៖</p>
                  <pre>
                    <code>{HANDSHAKE_OUT}</code>
                  </pre>
                  <p>
                    SYN បន្ទាប់មក SYN-ACK បន្ទាប់មក ACK។ ក្នុង SYN flood មានតែពីរដំបូងប៉ុណ្ណោះដែលកើតឡើង៖
                    server ផ្ញើ SYN-ACK ហើយរង់ចាំ ACK ដែលមិនដែលមកដល់ ដោយរក្សាទុក entry ពាក់កណ្តាលបើក
                    រហូតដល់ timeout។
                  </p>
                </>
              ),
            },
            {
              title: 'ដាក់ឈ្មោះការវាយប្រហារ',
              goal: 'ផ្គូផ្គងរោគសញ្ញាទៅនឹងប្រភេទការវាយប្រហារដែលត្រឹមត្រូវ។',
              task: (
                <>
                  <p>សម្រាប់ករណីនីមួយៗ ចូរប្រាប់ថា៖ volumetric, protocol, application layer ឬមិនមែនជាការវាយប្រហារ។</p>
                  <ol>
                    <li>Link របស់ data center ពេញ 100% ដោយ UDP traffic ពី source port 123 ដែលមកពី servers ខុសៗគ្នារាប់ពាន់។</li>
                    <li>Bandwidth មើលទៅធម្មតា ប៉ុន្តែតារាង connection របស់ firewall ពេញដោយ TCP connections ពាក់កណ្តាលបើក។</li>
                    <li>Bandwidth ទាប ប៉ុន្តែ CPU នៅ 100% ហើយ logs បង្ហាញ requests រាប់ពាន់ក្នុងមួយវិនាទីទៅ <code>/search</code> ជាមួយពាក្យចៃដន្យ។</li>
                    <li>Traffic ច្រើនជាងធម្មតា 20 ដង បន្ទាប់ពីការផ្សាយពាណិជ្ជកម្មតាមទូរទស្សន៍។ អ្នកទស្សនាប្រើ browsers ធម្មតា មើលទំព័រផ្សេងៗ ហើយច្រើននាក់ទិញទំនិញ។</li>
                    <li>Connections ពីរបីរយនៅបើករាប់នាទី ដោយនីមួយៗផ្ញើ headers យឺតខ្លាំង។ Web server គ្មាន workers ទំនេរ។</li>
                  </ol>
                </>
              ),
              answer: (
                <ol>
                  <li>Volumetric៖ NTP reflection និង amplification (port 123 គឺ NTP)។</li>
                  <li>Protocol៖ SYN flood ដែលធ្វើឱ្យអស់ connection state។</li>
                  <li>Application layer៖ HTTP flood លើ endpoint ដែលចំណាយច្រើន ជាមួយពាក្យចៃដន្យដើម្បីគេចពី cache។</li>
                  <li>មិនមែនជាការវាយប្រហារទេ៖ flash crowd។ ពង្រីក និង cache; កុំ block។</li>
                  <li>Application layer៖ ការវាយប្រហារ slow-request (ប្រភេទ Slowloris)។ Client timeouts ខ្លីជួយបាន។</li>
                </ol>
              ),
            },
          ]}
        />
        <Quiz
          lang="km"
          questions={[
            {
              question: 'តើគោលដៅចម្បងនៃការវាយប្រហារ denial-of-service គឺជាអ្វី?',
              options: ['លួចទិន្នន័យ', 'ធ្វើឱ្យសេវាកម្មប្រើមិនបាន', 'ផ្លាស់ប្តូរខ្លឹមសារនៃគេហទំព័រ', 'ដំឡើង malware លើ servers'],
              correct: 1,
              explanation: 'ការវាយប្រហារ DoS ប្រើអស់ធនធានដែលសេវាកម្មត្រូវការ ដូច្នេះអ្នកប្រើពិតចូលមិនបាន។ វាមិនចាំបាច់ចូលលួចទេ។',
            },
            {
              question: 'ហេតុអ្វីបានជាការវាយប្រហារ amplification ពិបាកតាមដានរកអ្នកវាយប្រហារ?',
              options: [
                'អ្នកវាយប្រហារ encrypt traffic ទាំងអស់',
                'ជនរងគ្រោះទទួលបានចម្លើយពី servers ភាគីទីបីពិតៗ ព្រោះអ្នកវាយប្រហារក្លែង source address',
                'ការវាយប្រហារប្រើតែ IPv6',
              ],
              correct: 1,
              explanation: 'អ្នកវាយប្រហារផ្ញើ requests តូចៗដោយប្រើ address របស់ជនរងគ្រោះជា source។ បន្ទាប់មក servers បើកចំហផ្ញើចម្លើយធំៗទៅជនរងគ្រោះ។',
            },
            {
              question: 'Link 10 Gbps របស់អ្នកប្រើតែ 1% ប៉ុន្តែ app របស់អ្នកដាច់ ដោយសារ HTTP requests 50 Mbps។ តើនេះជាការវាយប្រហារប្រភេទណា?',
              options: ['Volumetric', 'Protocol', 'Application layer (Layer 7)'],
              correct: 2,
              explanation: 'Bandwidth តិច ប៉ុន្តែ request នីមួយៗធ្វើឱ្យ application ធ្វើការ។ នោះជាសញ្ញានៃការវាយប្រហារ Layer 7។',
            },
            {
              question: 'Router មួយត្រូវគាំងដោយ packets តូចៗជាច្រើន។ តើលេខណាសំខាន់បំផុត?',
              options: ['bps (bits ក្នុងមួយវិនាទី)', 'pps (packets ក្នុងមួយវិនាទី)', 'rps (requests ក្នុងមួយវិនាទី)'],
              correct: 1,
              explanation: 'Routers និង firewalls ធ្វើការសម្រាប់គ្រប់ packet ដូច្នេះ packets តូចៗច្រើនអាចធ្វើឱ្យវាគាំង ទោះ bandwidth ទាបក៏ដោយ។',
            },
            {
              question: 'Traffic កើនបីដង។ អ្នកទស្សនាប្រើ browsers ធម្មតា ចែកចាយលើទំព័រច្រើន ហើយច្រើននាក់ទិញទំនិញរួចរាល់។ តើអ្វីទំនងជាកំពុងកើតឡើង?',
              options: ['ការវាយប្រហារ botnet', 'Flash crowd នៃអ្នកប្រើពិត', 'SYN flood'],
              correct: 1,
              explanation: 'អ្នកប្រើពិតមានឥរិយាបថខុសៗគ្នា ហើយទិញទំនិញ។ Traffic វាយប្រហារជាធម្មតាធ្វើលំនាំដដែលៗ ហើយមិនដែលទិញអ្វីទេ។',
            },
          ]}
        />
      </>
    ),
  },
}
