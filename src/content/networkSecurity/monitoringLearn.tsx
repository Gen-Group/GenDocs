import type { LocalizedLearn } from '../security/learnTypes'

const CAPTURE_LAB = `# Runs in a throwaway container, so you only capture the container's own traffic
docker run --rm --cap-add NET_RAW --cap-add NET_ADMIN alpine:3.22 sh -c '
apk add -q tcpdump tshark curl >/dev/null 2>&1
tcpdump -i eth0 -nn -w /tmp/lab.pcap "port 53 or port 443" 2>/dev/null & P=$!
sleep 1; curl -s -o /dev/null https://example.com; sleep 1; kill $P; sleep 1
echo "== DNS queries"
tshark -r /tmp/lab.pcap -Y "dns.flags.response==0" -T fields -e dns.qry.name -e dns.qry.type
echo "== TLS server names"
tshark -r /tmp/lab.pcap -Y "tls.handshake.extensions_server_name" \\
  -T fields -e ip.dst -e tls.handshake.extensions_server_name'`

const CAPTURE_OUTPUT = `== DNS queries
example.com	1
example.com	28
== TLS server names
104.20.23.154	example.com`

const SURICATA_LAB = `mkdir suricata-lab && cd suricata-lab

# 1. Make a capture of a local web server returning "uid=0(root)" text
docker run --rm --cap-add NET_RAW --cap-add NET_ADMIN -v "$PWD:/out" alpine:3.22 sh -c '
apk add -q tcpdump curl python3 >/dev/null 2>&1
mkdir -p /srv/uid && echo "uid=0(root) gid=0(root) groups=0(root)" > /srv/uid/index.html
cd /srv && python3 -m http.server 8080 >/dev/null 2>&1 & sleep 1
tcpdump -i lo -nn -w /out/local-test.pcap "tcp port 8080" 2>/dev/null & P=$!
sleep 1; curl -s http://127.0.0.1:8080/uid/index.html; sleep 1; kill $P; sleep 1'

# 2. Your own rule
cat > local.rules <<'EOF'
alert http any any -> any any (msg:"LOCAL lab: request for /uid/ page"; flow:established,to_server; http.uri; content:"/uid/"; startswith; classtype:misc-activity; sid:1000001; rev:1;)
EOF

# 3. Run Suricata on the capture with ET Open plus your rule
docker run --rm -v "$PWD:/lab" --user root --entrypoint sh jasonish/suricata:latest -c '
suricata-update -q --no-test >/dev/null 2>&1
cat /var/lib/suricata/rules/suricata.rules /lab/local.rules > /tmp/all.rules
mkdir -p /tmp/o
suricata -r /lab/local-test.pcap -l /tmp/o -S /tmp/all.rules -k none >/dev/null 2>&1
grep -E "2100498|1000001" /tmp/o/fast.log'`

const SURICATA_OUTPUT = `[**] [1:1000001:1] LOCAL lab: request for /uid/ page [**] [Classification: Misc activity] [Priority: 3] {TCP} 127.0.0.1:45590 -> 127.0.0.1:8080
[**] [1:2100498:7] GPL ATTACK_RESPONSE id check returned root [**] [Classification: Potentially Bad Traffic] [Priority: 2] {TCP} 127.0.0.1:8080 -> 127.0.0.1:45590`

const BEACON_DATA = `# flows.tsv: time, source, destination, port, bytes sent (tab-separated)
2026-12-08T10:00:03	10.0.0.23	198.51.100.77	443	210
2026-12-08T10:00:41	10.0.0.31	203.0.113.10	443	5120
2026-12-08T10:05:03	10.0.0.23	198.51.100.77	443	212
2026-12-08T10:07:12	10.0.0.31	203.0.113.20	443	88001
2026-12-08T10:10:04	10.0.0.23	198.51.100.77	443	209
2026-12-08T10:15:03	10.0.0.23	198.51.100.77	443	211
2026-12-08T10:16:55	10.0.0.31	203.0.113.10	443	730
2026-12-08T10:20:03	10.0.0.23	198.51.100.77	443	210`

const BEACON_AWK = `# Remove the comment line first, then: time between connections for each pair
grep -v '^#' flows.tsv | sort -k2,3 -k1,1 | awk -F'\\t' '{
  split($1, a, "T"); split(a[2], t, ":"); s = t[1]*3600 + t[2]*60 + t[3]
  k = $2 " -> " $3
  if (k in last) printf "%s  +%ds  %s bytes\\n", k, s - last[k], $5
  last[k] = s
}'`

const BEACON_OUTPUT = `10.0.0.23 -> 198.51.100.77  +300s  212 bytes
10.0.0.23 -> 198.51.100.77  +301s  209 bytes
10.0.0.23 -> 198.51.100.77  +299s  211 bytes
10.0.0.23 -> 198.51.100.77  +300s  210 bytes
10.0.0.31 -> 203.0.113.10  +974s  730 bytes`

export const monitoringLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'The difference between flow records, protocol logs and full packet captures.',
        'How to capture with tcpdump and filter with Wireshark display filters.',
        'What an IDS and an IPS do, and how to set up and test Suricata.',
        'How to read Zeek logs such as conn.log, dns.log and ssl.log.',
        'Which traffic patterns, like beaconing and large uploads, deserve a closer look.',
      ],
    },
    terms: [
      { term: 'Packet capture (pcap)', meaning: 'A file that holds copies of network packets, byte for byte.' },
      { term: 'Flow record', meaning: 'A summary of one conversation: addresses, ports, times and byte counts, without the content.' },
      { term: 'IDS', meaning: 'Intrusion detection system: watches a copy of the traffic and raises alerts.' },
      { term: 'IPS', meaning: 'Intrusion prevention system: sits in the traffic path and can block what matches a rule.' },
      { term: 'Signature (rule)', meaning: 'A pattern the IDS looks for, such as certain bytes or an HTTP path.' },
      { term: 'SNI', meaning: 'Server Name Indication: the site name a client sends at the start of a TLS connection, visible to the network.' },
      { term: 'Beaconing', meaning: 'A host contacting the same destination at regular intervals, a common sign of malware.' },
    ],
    exercises: [
      {
        title: 'Capture your own traffic and read it',
        goal: 'See what the network can still learn from an HTTPS request.',
        task: (
          <>
            <p>You need Docker. Everything stays inside one container:</p>
            <pre>
              <code>{CAPTURE_LAB}</code>
            </pre>
            <p>
              The page content was encrypted. Which two pieces of information
              about the visit could someone on the network still see?
            </p>
          </>
        ),
        hint: (
          <p>
            Look at the DNS query names and the TLS server name. Query type 1
            is A (IPv4) and 28 is AAAA (IPv6).
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{CAPTURE_OUTPUT}</code>
            </pre>
            <p>
              The DNS question (<code>example.com</code>, asked for IPv4 and
              IPv6) and the SNI in the TLS handshake. Your IP addresses may
              differ. This metadata is what defenders use to spot connections
              to bad domains, even with encryption.
            </p>
          </>
        ),
      },
      {
        title: 'Trigger a Suricata alert, fully offline',
        goal: 'Run Suricata on a capture and see both an ET Open rule and your own rule fire.',
        task: (
          <>
            <p>
              This builds a test capture from a web server inside a container,
              then runs Suricata on that file. No outside site is involved.
            </p>
            <pre>
              <code>{SURICATA_LAB}</code>
            </pre>
            <p>Which two alerts appear, and which direction is each one?</p>
          </>
        ),
        hint: (
          <p>
            Your rule looks at the request (to the server). ET Open rule
            2100498 looks for <code>uid=0(root)</code> in any packet.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SURICATA_OUTPUT}</code>
            </pre>
            <p>
              Your rule (sid 1000001) fires on the request from the client
              (port 45590 in this run) to the server on 8080. Rule 2100498
              fires on the response, because the server sent text that looks
              like the output of the <code>id</code> command as root. You may
              also see &ldquo;invalid checksum&rdquo; alerts: loopback traffic
              skips checksum calculation, which is harmless here.
            </p>
          </>
        ),
      },
      {
        title: 'Find the beacon in flow data',
        goal: 'Spot regular check-ins from a list of connections.',
        task: (
          <>
            <p>Save this as <code>flows.tsv</code> (tabs between columns):</p>
            <pre>
              <code>{BEACON_DATA}</code>
            </pre>
            <p>Then work out the gap between connections for each pair:</p>
            <pre>
              <code>{BEACON_AWK}</code>
            </pre>
            <p>Which host looks like it is beaconing, and why?</p>
          </>
        ),
        answer: (
          <>
            <pre>
              <code>{BEACON_OUTPUT}</code>
            </pre>
            <p>
              <code>10.0.0.23</code> contacts <code>198.51.100.77</code> every
              300 seconds (give or take one) and sends almost the same number
              of bytes each time. That regularity is the classic sign of a
              beacon. The next step is to find which process on 10.0.0.23
              makes the connection and what that destination is. It could be
              a legitimate updater, so check before you act.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'You must keep a year of network history on a small budget. What do you keep?',
        options: ['Full packet captures', 'Flow records', 'Screenshots of dashboards'],
        correct: 1,
        explanation: 'Flow records are small and still show who talked to whom, when and how much.',
      },
      {
        question: 'What is the main difference between an IDS and an IPS?',
        options: [
          'An IDS only works on encrypted traffic',
          'An IPS sits in the traffic path and can block; an IDS watches a copy and alerts',
          'An IDS is hardware and an IPS is software',
        ],
        correct: 1,
        explanation: 'Because an IPS can block, a false positive can stop real users. Start in IDS mode and tune first.',
      },
      {
        question: 'Most traffic is HTTPS. What can a sensor still see?',
        options: [
          'Nothing useful',
          'Passwords inside the requests',
          'DNS queries, TLS server names (SNI), addresses, ports, timing and sizes',
        ],
        correct: 2,
        explanation: 'The content is encrypted, but this metadata is enough for many detections.',
      },
      {
        question: 'Which sid range should your own Suricata rules use?',
        options: ['1 to 999', '1000000 to 1999999', 'Any number already used by ET Open'],
        correct: 1,
        explanation: 'That range is reserved for local rules, so your sids never clash with published rulesets.',
      },
      {
        question: 'A server suddenly uploads 20 GB at 3 a.m. to a new destination. What is the best first step?',
        options: [
          'Ignore it; servers upload all the time',
          'Check whether it is expected, such as a backup, and if not, investigate the process and destination',
          'Delete the server immediately',
        ],
        correct: 1,
        explanation: 'Large uploads can be backups or data theft. Compare with what is normal, then investigate.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'ភាពខុសគ្នារវាង flow records, protocol logs និង packet captures ពេញ។',
        'របៀបចាប់ដោយ tcpdump និង filter ដោយ Wireshark display filters។',
        'អ្វីដែល IDS និង IPS ធ្វើ និងរបៀបដំឡើង និងសាកល្បង Suricata។',
        'របៀបអាន Zeek logs ដូចជា conn.log, dns.log និង ssl.log។',
        'លំនាំចរាចរណ៍ណាខ្លះ ដូចជា beaconing និង uploads ធំៗ ដែលគួរពិនិត្យឱ្យដិតដល់។',
      ],
    },
    terms: [
      { term: 'Packet capture (pcap)', meaning: 'ឯកសារដែលផ្ទុកច្បាប់ចម្លងនៃ network packets គ្រប់ byte។' },
      { term: 'Flow record', meaning: 'សេចក្តីសង្ខេបនៃការសន្ទនាមួយ៖ addresses, ports, ពេលវេលា និងចំនួន bytes ដោយគ្មានខ្លឹមសារ។' },
      { term: 'IDS', meaning: 'ប្រព័ន្ធរកឃើញការឈ្លានពាន៖ មើលច្បាប់ចម្លងនៃចរាចរណ៍ ហើយបញ្ចេញ alerts។' },
      { term: 'IPS', meaning: 'ប្រព័ន្ធការពារការឈ្លានពាន៖ ស្ថិតក្នុងផ្លូវចរាចរណ៍ ហើយអាចរារាំងអ្វីដែលផ្គូផ្គង rule។' },
      { term: 'Signature (rule)', meaning: 'លំនាំដែល IDS ស្វែងរក ដូចជា bytes ជាក់លាក់ ឬ HTTP path មួយ។' },
      { term: 'SNI', meaning: 'Server Name Indication៖ ឈ្មោះគេហទំព័រដែល client ផ្ញើនៅដើមការតភ្ជាប់ TLS ដែលបណ្តាញមើលឃើញ។' },
      { term: 'Beaconing', meaning: 'Host មួយទាក់ទងគោលដៅដដែលតាមចន្លោះពេលទៀងទាត់ ដែលជាសញ្ញាទូទៅនៃ malware។' },
    ],
    exercises: [
      {
        title: 'ចាប់ចរាចរណ៍ផ្ទាល់ខ្លួន ហើយអានវា',
        goal: 'មើលថាតើបណ្តាញនៅតែអាចដឹងអ្វីខ្លះពី HTTPS request មួយ។',
        task: (
          <>
            <p>អ្នកត្រូវការ Docker។ អ្វីៗទាំងអស់ស្ថិតនៅក្នុង container តែមួយ៖</p>
            <pre>
              <code>{CAPTURE_LAB}</code>
            </pre>
            <p>
              ខ្លឹមសារទំព័រត្រូវបាន encrypt។ តើព័ត៌មានពីរណាខ្លះអំពីការចូលមើលនេះ ដែលអ្នកនៅលើបណ្តាញនៅតែអាចមើលឃើញ?
            </p>
          </>
        ),
        hint: (
          <p>
            មើលឈ្មោះ DNS query និងឈ្មោះ TLS server។ Query type 1 គឺ A (IPv4) ហើយ 28 គឺ AAAA (IPv6)។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{CAPTURE_OUTPUT}</code>
            </pre>
            <p>
              សំណួរ DNS (<code>example.com</code> ដែលសួររក IPv4 និង IPv6) និង SNI ក្នុង TLS handshake។
              IP addresses របស់អ្នកអាចខុសគ្នា។ Metadata នេះគឺជាអ្វីដែលអ្នកការពារប្រើដើម្បីរកឃើញ
              ការតភ្ជាប់ទៅ domains អាក្រក់ ទោះមាន encryption ក៏ដោយ។
            </p>
          </>
        ),
      },
      {
        title: 'បង្ក Suricata alert ដោយមិនប្រើអ៊ីនធឺណិតខាងក្រៅ',
        goal: 'ដំណើរការ Suricata លើ capture មួយ ហើយមើល ET Open rule និង rule ផ្ទាល់ខ្លួនរបស់អ្នក fire ទាំងពីរ។',
        task: (
          <>
            <p>
              នេះបង្កើត test capture ពី web server មួយក្នុង container រួចដំណើរការ Suricata លើឯកសារនោះ។
              គ្មានគេហទំព័រខាងក្រៅពាក់ព័ន្ធទេ។
            </p>
            <pre>
              <code>{SURICATA_LAB}</code>
            </pre>
            <p>តើ alerts ពីរណាខ្លះលេចឡើង ហើយនីមួយៗជាទិសណា?</p>
          </>
        ),
        hint: (
          <p>
            Rule របស់អ្នកមើល request (ទៅ server)។ ET Open rule 2100498 ស្វែងរក{' '}
            <code>uid=0(root)</code> ក្នុង packet ណាមួយ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SURICATA_OUTPUT}</code>
            </pre>
            <p>
              Rule របស់អ្នក (sid 1000001) fire លើ request ពី client (port 45590 ក្នុងការដំណើរការនេះ)
              ទៅ server លើ 8080។ Rule 2100498 fire លើ response ព្រោះ server បានផ្ញើអត្ថបទដែលមើលទៅដូច
              output នៃ command <code>id</code> ជា root។ អ្នកក៏អាចឃើញ alerts &ldquo;invalid checksum&rdquo;
              ដែរ៖ ចរាចរណ៍ loopback រំលងការគណនា checksum ដែលគ្មានគ្រោះថ្នាក់នៅទីនេះ។
            </p>
          </>
        ),
      },
      {
        title: 'ស្វែងរក beacon ក្នុង flow data',
        goal: 'រកឃើញការរាយការណ៍ទៀងទាត់ពីបញ្ជីការតភ្ជាប់។',
        task: (
          <>
            <p>រក្សាទុកនេះជា <code>flows.tsv</code> (tabs រវាងជួរឈរ)៖</p>
            <pre>
              <code>{BEACON_DATA}</code>
            </pre>
            <p>បន្ទាប់មកគណនាចន្លោះរវាងការតភ្ជាប់សម្រាប់គូនីមួយៗ៖</p>
            <pre>
              <code>{BEACON_AWK}</code>
            </pre>
            <p>តើ host ណាមើលទៅកំពុង beacon ហើយហេតុអ្វី?</p>
          </>
        ),
        answer: (
          <>
            <pre>
              <code>{BEACON_OUTPUT}</code>
            </pre>
            <p>
              <code>10.0.0.23</code> ទាក់ទង <code>198.51.100.77</code> រៀងរាល់ 300 វិនាទី (ខុសគ្នាមួយវិនាទី)
              ហើយផ្ញើចំនួន bytes ស្ទើរតែដូចគ្នារាល់ដង។ ភាពទៀងទាត់នោះគឺជាសញ្ញាបុរាណនៃ beacon។
              ជំហានបន្ទាប់គឺរកថា process ណានៅលើ 10.0.0.23 បង្កើតការតភ្ជាប់ ហើយគោលដៅនោះជាអ្វី។
              វាអាចជាកម្មវិធី update ស្របច្បាប់ ដូច្នេះពិនិត្យមុនពេលធ្វើសកម្មភាព។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'អ្នកត្រូវរក្សាប្រវត្តិបណ្តាញមួយឆ្នាំ ក្នុងថវិកាតិច។ តើអ្នករក្សាទុកអ្វី?',
        options: ['Packet captures ពេញ', 'Flow records', 'រូបថតអេក្រង់នៃ dashboards'],
        correct: 1,
        explanation: 'Flow records តូច ហើយនៅតែបង្ហាញថាអ្នកណានិយាយជាមួយអ្នកណា ពេលណា និងប៉ុន្មាន។',
      },
      {
        question: 'តើអ្វីជាភាពខុសគ្នាចម្បងរវាង IDS និង IPS?',
        options: [
          'IDS ដំណើរការតែលើចរាចរណ៍ដែលបាន encrypt',
          'IPS ស្ថិតក្នុងផ្លូវចរាចរណ៍ ហើយអាចរារាំង; IDS មើលច្បាប់ចម្លង ហើយ alert',
          'IDS ជា hardware ហើយ IPS ជា software',
        ],
        correct: 1,
        explanation: 'ដោយសារ IPS អាចរារាំង false positive អាចបញ្ឈប់អ្នកប្រើពិត។ ចាប់ផ្តើមក្នុង IDS mode ហើយ tune ជាមុន។',
      },
      {
        question: 'ចរាចរណ៍ភាគច្រើនជា HTTPS។ តើ sensor នៅតែអាចមើលឃើញអ្វី?',
        options: [
          'គ្មានអ្វីមានប្រយោជន៍ទេ',
          'Passwords នៅក្នុង requests',
          'DNS queries, TLS server names (SNI), addresses, ports, ពេលវេលា និងទំហំ',
        ],
        correct: 2,
        explanation: 'ខ្លឹមសារត្រូវបាន encrypt ប៉ុន្តែ metadata នេះគ្រប់គ្រាន់សម្រាប់ការរកឃើញជាច្រើន។',
      },
      {
        question: 'តើ Suricata rules ផ្ទាល់ខ្លួនរបស់អ្នកគួរប្រើជួរ sid ណា?',
        options: ['1 ដល់ 999', '1000000 ដល់ 1999999', 'លេខណាមួយដែល ET Open ប្រើរួចហើយ'],
        correct: 1,
        explanation: 'ជួរនោះត្រូវបានបម្រុងទុកសម្រាប់ local rules ដូច្នេះ sids របស់អ្នកមិនដែលជាន់ជាមួយ rulesets ដែលបានផ្សព្វផ្សាយទេ។',
      },
      {
        question: 'Server មួយស្រាប់តែ upload 20 GB នៅម៉ោង 3 ទៀបភ្លឺ ទៅគោលដៅថ្មីមួយ។ តើជំហានដំបូងល្អបំផុតគឺអ្វី?',
        options: [
          'មិនអើពើ; servers upload គ្រប់ពេល',
          'ពិនិត្យថាវាត្រូវបានរំពឹងទុកឬទេ ដូចជា backup ហើយបើមិនមែន ស៊ើបអង្កេត process និងគោលដៅ',
          'លុប server ភ្លាមៗ',
        ],
        correct: 1,
        explanation: 'Uploads ធំៗអាចជា backups ឬការលួចទិន្នន័យ។ ប្រៀបធៀបជាមួយអ្វីដែលធម្មតា រួចស៊ើបអង្កេត។',
      },
    ],
  },
}
