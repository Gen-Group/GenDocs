import type { LocalizedLearn } from '../security/learnTypes'

const PORTS_LINUX = `# Linux
sudo ss -tulpn

# macOS
sudo lsof -iTCP -sTCP:LISTEN -nP
sudo lsof -iUDP -nP

# Windows (PowerShell)
Get-NetTCPConnection -State Listen | Sort-Object LocalPort`

const REDIS_LAB = `# 1. A throwaway Debian container with nginx and Redis
docker run --rm -it debian:13-slim bash

# inside the container:
apt-get update && apt-get install -y iproute2 nmap nginx-light redis-server
nginx
redis-server --daemonize yes      # no config file: listens on all interfaces

# 2. What is listening, and on which address?
ss -tlnp

# 3. Scan this container only
nmap -sV localhost
nmap -p- -sV localhost

# 4. Fix Redis, then check again
redis-cli shutdown nosave
redis-server --bind 127.0.0.1 --daemonize yes
ss -tlnp | grep 6379`

const REDIS_ANSWER = `# ss -tlnp (before)
LISTEN 0  511  0.0.0.0:80     0.0.0.0:*  users:(("nginx",...))
LISTEN 0  511  0.0.0.0:6379   0.0.0.0:*  users:(("redis-server",...))

# nmap -sV localhost        (default: the 1,000 most common ports)
PORT   STATE SERVICE VERSION
80/tcp open  http    nginx

# nmap -p- -sV localhost    (all 65,535 ports)
PORT     STATE SERVICE VERSION
80/tcp   open  http    nginx
6379/tcp open  redis   Redis key-value store 8.0.2

# ss -tlnp | grep 6379 (after)
LISTEN 0  511  127.0.0.1:6379  0.0.0.0:*  users:(("redis-server",...))`

export const networkBasicsLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 14,
      level: 'beginner',
      points: [
        'The network layers, and which attacks and defenses belong to each.',
        'IP addresses, private ranges, CIDR and NAT, and why NAT is not a firewall.',
        'How TCP, UDP and ICMP work, and the ports that must never face the internet.',
        'How to see what your own machine is listening on and where its traffic goes.',
        'How to scan your own systems with nmap, legally and usefully.',
      ],
    },
    terms: [
      { term: 'IP address', meaning: 'The number that identifies a device on a network, like 192.168.1.20 or 2001:db8::5.' },
      { term: 'Port', meaning: 'A number from 0 to 65535 that picks which program on a device receives the traffic, for example 443 for HTTPS.' },
      { term: 'CIDR', meaning: 'A short way to write a range of addresses: 192.168.1.0/24 means the 256 addresses from .0 to .255.' },
      { term: 'NAT', meaning: 'Network Address Translation: a router lets many private addresses share one public address.' },
      { term: 'TCP handshake', meaning: 'The three packets (SYN, SYN-ACK, ACK) that open a TCP connection.' },
      { term: 'Attack surface', meaning: 'Everything an attacker can reach and try: open ports, services, logins and APIs.' },
      { term: 'Port scan', meaning: 'Checking which ports on a host accept connections. Only scan systems you own or have written permission to test.' },
    ],
    exercises: [
      {
        title: 'Inventory what your own computer is listening on',
        goal: 'Know every open port on your machine and why it is there.',
        task: (
          <>
            <p>Run the command for your system:</p>
            <pre>
              <code>{PORTS_LINUX}</code>
            </pre>
            <p>
              For each listening port write down: the program, the port, and
              the address (<code>127.0.0.1</code>, <code>0.0.0.0</code>,{' '}
              <code>::</code> or a specific IP). Mark anything you cannot
              explain.
            </p>
          </>
        ),
        hint: (
          <p>
            <code>127.0.0.1</code> and <code>::1</code> mean only this
            computer can connect. <code>0.0.0.0</code>, <code>*</code> and{' '}
            <code>::</code> mean every network the computer is on.
          </p>
        ),
        answer: (
          <p>
            A developer laptop often shows things like a database on 5432, a
            dev server on 3000 or 5173, and system services such as AirPlay
            (5000, 7000) on macOS. Anything bound to all addresses can be
            reached by others on the same Wi-Fi. Stop services you do not
            need, bind development servers to <code>127.0.0.1</code>, and make
            sure the system firewall is on. Search for any program name you do
            not recognise before you remove it.
          </p>
        ),
      },
      {
        title: 'Find and fix an exposed Redis in a local container',
        goal: 'See why a default scan can miss things, and how binding to localhost closes a hole.',
        task: (
          <>
            <p>Everything runs inside a throwaway container on your machine:</p>
            <pre>
              <code>{REDIS_LAB}</code>
            </pre>
            <p>Compare the two nmap scans. What changed after the fix?</p>
          </>
        ),
        hint: (
          <p>
            Without <code>-p</code>, nmap only checks the 1,000 most common
            ports.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{REDIS_ANSWER}</code>
            </pre>
            <p>
              The default scan did not report Redis on 6379; only the full scan
              (<code>-p-</code>) found it. Redis started without a config file
              listened on every interface. After <code>--bind 127.0.0.1</code>{' '}
              it accepts only local connections. On a real server also keep its
              config&apos;s <code>protected-mode</code> on and set a password.
            </p>
          </>
        ),
      },
      {
        title: 'Read address ranges',
        goal: 'Get comfortable with CIDR and private ranges.',
        task: (
          <ol>
            <li>How many addresses are in <code>192.168.10.0/24</code>? What are the first and last usable host addresses?</li>
            <li>What range does <code>10.20.0.0/16</code> cover?</li>
            <li>What range does <code>172.16.5.64/26</code> cover?</li>
            <li>Which of these are RFC 1918 private addresses: <code>172.32.1.1</code>, <code>172.31.255.1</code>, <code>100.64.3.4</code>?</li>
          </ol>
        ),
        hint: (
          <p>
            A /n network has 2<sup>(32−n)</sup> addresses. Check your answers
            with <code>python3 -c &quot;import ipaddress; print(list(ipaddress.ip_network(&apos;172.16.5.64/26&apos;))[::63])&quot;</code>.
          </p>
        ),
        answer: (
          <ol>
            <li>256 addresses; usable hosts <code>192.168.10.1</code> to <code>192.168.10.254</code> (.0 is the network, .255 the broadcast).</li>
            <li><code>10.20.0.0</code> to <code>10.20.255.255</code>: 65,536 addresses.</li>
            <li><code>172.16.5.64</code> to <code>172.16.5.127</code>: 64 addresses, hosts .65 to .126.</li>
            <li>Only <code>172.31.255.1</code>. The 172.16.0.0/12 block ends at 172.31.255.255, so 172.32.1.1 is public. <code>100.64.3.4</code> is shared carrier-grade NAT space (RFC 6598), not RFC 1918.</li>
          </ol>
        ),
      },
    ],
    quiz: [
      {
        question: 'Your home router uses NAT. Does that mean your devices are protected by a firewall?',
        options: [
          'Yes, NAT is a firewall',
          'Not by itself: NAT hides addresses, but port forwarding, UPnP and IPv6 can still expose devices',
          'Yes, but only for IPv6',
        ],
        correct: 1,
        explanation: 'NAT happens to block unsolicited inbound IPv4, but it is not a security policy. IPv6 devices often have public addresses, and forwarded ports are reachable.',
      },
      {
        question: 'Which of these should never be reachable from the whole internet?',
        options: ['443 (HTTPS) on a web server', 'Redis on 6379 or a database on 5432', '80 that redirects to HTTPS'],
        correct: 1,
        explanation: 'Databases and caches should only be reachable from the application servers that need them, over a private network.',
      },
      {
        question: 'What does a service listening on 0.0.0.0:8080 mean?',
        options: [
          'It accepts connections only from the same computer',
          'It accepts connections on every IPv4 address the machine has',
          'It is turned off',
        ],
        correct: 1,
        explanation: '0.0.0.0 means all interfaces. Use 127.0.0.1 for services that only the machine itself should use.',
      },
      {
        question: 'Why is UDP used in reflection and amplification DDoS attacks?',
        options: [
          'UDP is always encrypted',
          'UDP has no handshake, so the source address can be faked and replies sent to a victim',
          'UDP packets are larger than TCP packets',
        ],
        correct: 1,
        explanation: 'TCP needs a handshake before data flows, which proves the sender is real. UDP does not.',
      },
      {
        question: 'When is it OK to run nmap against a host?',
        options: [
          'Whenever the host is on the internet',
          'When you own it or have written permission to test it',
          'When you only use the default scan',
        ],
        correct: 1,
        explanation: 'Scanning systems without permission can break laws and contracts, and providers may block you. Scan your own systems or get permission in writing.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 14,
      level: 'beginner',
      points: [
        'ស្រទាប់បណ្តាញ និងការវាយប្រហារ ព្រមទាំងការការពារដែលជាប់នឹងស្រទាប់នីមួយៗ។',
        'អាសយដ្ឋាន IP ជួរឯកជន CIDR និង NAT ហើយហេតុអ្វី NAT មិនមែនជា firewall។',
        'របៀប TCP, UDP និង ICMP ដំណើរការ និង ports ដែលមិនត្រូវបើកទៅ internet ដាច់ខាត។',
        'របៀបមើលថាម៉ាស៊ីនផ្ទាល់ខ្លួនកំពុងស្តាប់អ្វីខ្លះ និងចរាចររបស់វាទៅណា។',
        'របៀប scan ប្រព័ន្ធផ្ទាល់ខ្លួនដោយ nmap ស្របច្បាប់ និងមានប្រយោជន៍។',
      ],
    },
    terms: [
      { term: 'IP address', meaning: 'លេខដែលកំណត់អត្តសញ្ញាណឧបករណ៍នៅលើបណ្តាញ ដូចជា 192.168.1.20 ឬ 2001:db8::5។' },
      { term: 'Port', meaning: 'លេខពី 0 ដល់ 65535 ដែលជ្រើសរើសកម្មវិធីណានៅលើឧបករណ៍ទទួលចរាចរ ឧទាហរណ៍ 443 សម្រាប់ HTTPS។' },
      { term: 'CIDR', meaning: 'វិធីសរសេរខ្លីសម្រាប់ជួរអាសយដ្ឋាន៖ 192.168.1.0/24 មានន័យថាអាសយដ្ឋាន 256 ពី .0 ដល់ .255។' },
      { term: 'NAT', meaning: 'Network Address Translation៖ router អនុញ្ញាតឱ្យអាសយដ្ឋានឯកជនជាច្រើន ចែករំលែកអាសយដ្ឋានសាធារណៈតែមួយ។' },
      { term: 'TCP handshake', meaning: 'Packets បី (SYN, SYN-ACK, ACK) ដែលបើកការតភ្ជាប់ TCP។' },
      { term: 'Attack surface', meaning: 'អ្វីៗទាំងអស់ដែលអ្នកវាយប្រហារអាចទៅដល់ និងសាកល្បង៖ ports បើក សេវា ការចូលគណនី និង APIs។' },
      { term: 'Port scan', meaning: 'ការពិនិត្យថា ports ណាខ្លះនៅលើ host ទទួលការតភ្ជាប់។ Scan តែប្រព័ន្ធដែលអ្នកជាម្ចាស់ ឬមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរប៉ុណ្ណោះ។' },
    ],
    exercises: [
      {
        title: 'រាយអ្វីដែលកុំព្យូទ័រផ្ទាល់ខ្លួនកំពុងស្តាប់',
        goal: 'ដឹងគ្រប់ port ដែលបើកនៅលើម៉ាស៊ីនរបស់អ្នក និងហេតុអ្វីវានៅទីនោះ។',
        task: (
          <>
            <p>ដំណើរការពាក្យបញ្ជាសម្រាប់ប្រព័ន្ធរបស់អ្នក៖</p>
            <pre>
              <code>{PORTS_LINUX}</code>
            </pre>
            <p>
              សម្រាប់ port នីមួយៗដែលកំពុងស្តាប់ សូមកត់៖ កម្មវិធី port និងអាសយដ្ឋាន (<code>127.0.0.1</code>,{' '}
              <code>0.0.0.0</code>, <code>::</code> ឬ IP ជាក់លាក់)។ សម្គាល់អ្វីដែលអ្នកពន្យល់មិនបាន។
            </p>
          </>
        ),
        hint: (
          <p>
            <code>127.0.0.1</code> និង <code>::1</code> មានន័យថាមានតែកុំព្យូទ័រនេះទេដែលអាចតភ្ជាប់បាន។{' '}
            <code>0.0.0.0</code>, <code>*</code> និង <code>::</code> មានន័យថាគ្រប់បណ្តាញដែលកុំព្យូទ័រនៅលើ។
          </p>
        ),
        answer: (
          <p>
            កុំព្យូទ័រអ្នកអភិវឌ្ឍជារឿយៗបង្ហាញអ្វីៗដូចជា database នៅ 5432, dev server នៅ 3000 ឬ 5173 និងសេវាប្រព័ន្ធ
            ដូចជា AirPlay (5000, 7000) លើ macOS។ អ្វីដែល bind ទៅគ្រប់អាសយដ្ឋាន អាចត្រូវអ្នកផ្សេងនៅលើ Wi-Fi
            ដដែលចូលដល់បាន។ បញ្ឈប់សេវាដែលអ្នកមិនត្រូវការ bind dev servers ទៅ <code>127.0.0.1</code>
            ហើយប្រាកដថា firewall របស់ប្រព័ន្ធត្រូវបានបើក។ ស្វែងរកឈ្មោះកម្មវិធីណាដែលអ្នកមិនស្គាល់ មុនពេលលុបវា។
          </p>
        ),
      },
      {
        title: 'រក និងជួសជុល Redis ដែលបើកចំហ នៅក្នុង container ក្នុងម៉ាស៊ីន',
        goal: 'មើលថាហេតុអ្វី scan លំនាំដើមអាចរំលងអ្វីមួយ និងរបៀបដែលការ bind ទៅ localhost បិទចន្លោះប្រហោង។',
        task: (
          <>
            <p>អ្វីៗទាំងអស់ដំណើរការនៅក្នុង container បណ្តោះអាសន្ននៅលើម៉ាស៊ីនរបស់អ្នក៖</p>
            <pre>
              <code>{REDIS_LAB}</code>
            </pre>
            <p>ប្រៀបធៀប nmap scans ទាំងពីរ។ តើអ្វីបានផ្លាស់ប្តូរក្រោយការជួសជុល?</p>
          </>
        ),
        hint: <p>បើគ្មាន <code>-p</code> nmap ពិនិត្យតែ ports ទូទៅបំផុត 1,000 ប៉ុណ្ណោះ។</p>,
        answer: (
          <>
            <pre>
              <code>{REDIS_ANSWER}</code>
            </pre>
            <p>
              Scan លំនាំដើមមិនបានរាយការណ៍ Redis នៅ 6379 ទេ មានតែ scan ពេញ (<code>-p-</code>) ទេដែលរកឃើញវា។
              Redis ដែលចាប់ផ្តើមដោយគ្មាន config file ស្តាប់លើគ្រប់ interface។ ក្រោយ <code>--bind 127.0.0.1</code>{' '}
              វាទទួលតែការតភ្ជាប់ក្នុងម៉ាស៊ីនប៉ុណ្ណោះ។ នៅលើ server ពិត ក៏រក្សា <code>protected-mode</code>{' '}
              ក្នុង config ឱ្យបើក ហើយកំណត់ពាក្យសម្ងាត់ផងដែរ។
            </p>
          </>
        ),
      },
      {
        title: 'អានជួរអាសយដ្ឋាន',
        goal: 'ស្ទាត់ជាមួយ CIDR និងជួរឯកជន។',
        task: (
          <ol>
            <li>តើមានអាសយដ្ឋានប៉ុន្មាននៅក្នុង <code>192.168.10.0/24</code>? តើអាសយដ្ឋាន host ដំបូង និងចុងក្រោយដែលប្រើបានគឺអ្វី?</li>
            <li>តើ <code>10.20.0.0/16</code> គ្របដណ្តប់ជួរណា?</li>
            <li>តើ <code>172.16.5.64/26</code> គ្របដណ្តប់ជួរណា?</li>
            <li>តើមួយណាជាអាសយដ្ឋានឯកជន RFC 1918៖ <code>172.32.1.1</code>, <code>172.31.255.1</code>, <code>100.64.3.4</code>?</li>
          </ol>
        ),
        hint: (
          <p>
            បណ្តាញ /n មានអាសយដ្ឋាន 2<sup>(32−n)</sup>។ ពិនិត្យចម្លើយរបស់អ្នកដោយ{' '}
            <code>python3 -c &quot;import ipaddress; print(list(ipaddress.ip_network(&apos;172.16.5.64/26&apos;))[::63])&quot;</code>។
          </p>
        ),
        answer: (
          <ol>
            <li>អាសយដ្ឋាន 256; hosts ដែលប្រើបានពី <code>192.168.10.1</code> ដល់ <code>192.168.10.254</code> (.0 ជាបណ្តាញ .255 ជា broadcast)។</li>
            <li><code>10.20.0.0</code> ដល់ <code>10.20.255.255</code>៖ អាសយដ្ឋាន 65,536។</li>
            <li><code>172.16.5.64</code> ដល់ <code>172.16.5.127</code>៖ អាសយដ្ឋាន 64, hosts ពី .65 ដល់ .126។</li>
            <li>មានតែ <code>172.31.255.1</code>។ ប្លុក 172.16.0.0/12 បញ្ចប់នៅ 172.31.255.255 ដូច្នេះ 172.32.1.1 ជាអាសយដ្ឋានសាធារណៈ។ <code>100.64.3.4</code> ជាជួរ carrier-grade NAT ចែករំលែក (RFC 6598) មិនមែន RFC 1918 ទេ។</li>
          </ol>
        ),
      },
    ],
    quiz: [
      {
        question: 'Router នៅផ្ទះរបស់អ្នកប្រើ NAT។ តើនោះមានន័យថាឧបករណ៍របស់អ្នកត្រូវបានការពារដោយ firewall មែនទេ?',
        options: [
          'មែន NAT គឺជា firewall',
          'មិនមែនដោយខ្លួនវាទេ៖ NAT លាក់អាសយដ្ឋាន ប៉ុន្តែ port forwarding, UPnP និង IPv6 នៅតែអាចបើកចំហឧបករណ៍',
          'មែន ប៉ុន្តែសម្រាប់តែ IPv6',
        ],
        correct: 1,
        explanation: 'NAT ចៃដន្យរារាំង IPv4 ដែលចូលមកដោយមិនបានស្នើ ប៉ុន្តែវាមិនមែនជាគោលការណ៍សុវត្ថិភាពទេ។ ឧបករណ៍ IPv6 ជារឿយៗមានអាសយដ្ឋានសាធារណៈ ហើយ ports ដែល forward អាចចូលដល់បាន។',
      },
      {
        question: 'តើមួយណាមិនគួរចូលដល់បានពី internet ទាំងមូលទេ?',
        options: ['443 (HTTPS) នៅលើ web server', 'Redis នៅ 6379 ឬ database នៅ 5432', '80 ដែល redirect ទៅ HTTPS'],
        correct: 1,
        explanation: 'Databases និង caches គួរចូលដល់បានតែពី application servers ដែលត្រូវការវា តាមបណ្តាញឯកជនប៉ុណ្ណោះ។',
      },
      {
        question: 'តើសេវាដែលស្តាប់នៅ 0.0.0.0:8080 មានន័យដូចម្តេច?',
        options: [
          'វាទទួលការតភ្ជាប់តែពីកុំព្យូទ័រដដែលប៉ុណ្ណោះ',
          'វាទទួលការតភ្ជាប់នៅលើគ្រប់អាសយដ្ឋាន IPv4 ដែលម៉ាស៊ីនមាន',
          'វាត្រូវបានបិទ',
        ],
        correct: 1,
        explanation: '0.0.0.0 មានន័យថាគ្រប់ interfaces។ ប្រើ 127.0.0.1 សម្រាប់សេវាដែលមានតែម៉ាស៊ីនខ្លួនឯងគួរប្រើ។',
      },
      {
        question: 'ហេតុអ្វី UDP ត្រូវបានប្រើក្នុងការវាយប្រហារ DDoS ប្រភេទ reflection និង amplification?',
        options: [
          'UDP តែងតែត្រូវបានអ៊ិនគ្រីប',
          'UDP គ្មាន handshake ដូច្នេះអាសយដ្ឋានប្រភពអាចក្លែងបាន ហើយចម្លើយត្រូវបានផ្ញើទៅជនរងគ្រោះ',
          'UDP packets ធំជាង TCP packets',
        ],
        correct: 1,
        explanation: 'TCP ត្រូវការ handshake មុនទិន្នន័យហូរ ដែលបញ្ជាក់ថាអ្នកផ្ញើពិតប្រាកដ។ UDP មិនមានទេ។',
      },
      {
        question: 'តើពេលណាដែលអាចដំណើរការ nmap លើ host មួយបាន?',
        options: [
          'គ្រប់ពេលដែល host នៅលើ internet',
          'ពេលអ្នកជាម្ចាស់វា ឬមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរឱ្យធ្វើតេស្ត',
          'ពេលអ្នកប្រើតែ scan លំនាំដើម',
        ],
        correct: 1,
        explanation: 'ការ scan ប្រព័ន្ធដោយគ្មានការអនុញ្ញាតអាចល្មើសច្បាប់ និងកិច្ចសន្យា ហើយអ្នកផ្តល់សេវាអាចរារាំងអ្នក។ Scan ប្រព័ន្ធផ្ទាល់ខ្លួន ឬសុំការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរ។',
      },
    ],
  },
}
