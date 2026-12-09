import type { LocalizedLearn } from '../security/learnTypes'

const LAB_SETUP = `# Save the ruleset from section 4 as nftables.conf in an empty folder, then:
docker network create fwlab
docker run -d --rm --name fw-server --network fwlab --cap-add NET_ADMIN \\
  -v "$PWD:/lab" debian:trixie-slim sleep 3600
docker exec fw-server sh -c 'apt-get update -qq && apt-get install -y -qq nftables python3'

# Two test services: one we want public (80), one we do not (8080)
docker exec -d fw-server python3 -m http.server 80
docker exec -d fw-server python3 -m http.server 8080

# Test from a second container, before and after loading the rules
for p in 80 8080; do
  docker run --rm --network fwlab curlimages/curl -s -o /dev/null -m 3 \\
    -w "port $p -> %{http_code}\\n" http://fw-server:$p/
done
docker exec fw-server nft -c -f /lab/nftables.conf
docker exec fw-server nft -f /lab/nftables.conf
# ...run the same for-loop again, then scan:
docker run --rm --network fwlab instrumentisto/nmap -Pn -p 22,80,443,8080 fw-server

# Clean up
docker rm -f fw-server && docker network rm fwlab`

const LAB_OUTPUT = `# before
port 80 -> 200
port 8080 -> 200
# after
port 80 -> 200
port 8080 -> 000

22/tcp   filtered ssh
80/tcp   open     http
443/tcp  closed   https
8080/tcp filtered http-proxy`

const FLUSH_LAB = `docker network create fwlab
docker run --rm --network fwlab --cap-add NET_ADMIN debian:trixie-slim bash -c '
  apt-get update -qq && apt-get install -y -qq nftables >/dev/null
  echo before:; nft list tables
  nft flush ruleset
  echo after:;  nft list tables'
docker network rm fwlab`

const FLUSH_OUTPUT = `before:
table ip nat
after:`

const SG_ANSWER = `sg-alb   in: tcp 443 from 0.0.0.0/0 (and ::/0)
sg-app   in: tcp 8080 from sg-alb
         in: tcp 22   from sg-bastion   (or none: use SSM Session Manager)
sg-db    in: tcp 5432 from sg-app
sg-bastion in: tcp 22 from 203.0.113.0/24 (office) only`

export const firewallsLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'What stateless, stateful and application firewalls each stop.',
        'Why "deny by default" must apply to outgoing traffic too.',
        'How to write, check and safely apply an nftables ruleset for a web server.',
        'How cloud security groups and network ACLs differ, and how to layer them.',
        'How to split a network into zones, and why Docker can bypass your host firewall.',
      ],
    },
    terms: [
      { term: 'Firewall', meaning: 'A filter that decides which network traffic may pass, based on rules.' },
      { term: 'Stateful', meaning: 'The firewall remembers connections, so replies are let back in automatically.' },
      { term: 'Default deny', meaning: 'Everything is blocked unless a rule allows it.' },
      { term: 'Ingress / egress', meaning: 'Traffic coming in to a system / traffic going out of it.' },
      { term: 'Segmentation', meaning: 'Splitting a network into zones so a break-in in one zone cannot easily reach the others.' },
      { term: 'Security group', meaning: 'A stateful cloud firewall attached to a server or service, with allow rules only.' },
      { term: 'Zero trust', meaning: 'No user or device is trusted just for being "inside" the network; every request is checked.' },
    ],
    exercises: [
      {
        title: 'Load the ruleset and test it from outside',
        goal: 'See default-deny work: the allowed port answers, the other one goes silent.',
        task: (
          <>
            <p>
              Everything runs in local Docker containers. The first container
              plays the server; the others act as an outside client.
            </p>
            <pre>
              <code>{LAB_SETUP}</code>
            </pre>
            <p>
              What changes after the rules load? Why does nmap report 443 as{' '}
              <em>closed</em> but 8080 as <em>filtered</em>?
            </p>
          </>
        ),
        hint: (
          <p>
            A port that the firewall allows but where nothing is listening
            answers with a TCP reset. A dropped packet gets no answer at all.
          </p>
        ),
        answer: (
          <>
            <p>Output from a real run:</p>
            <pre>
              <code>{LAB_OUTPUT}</code>
            </pre>
            <p>
              Port 80 is allowed and still answers. 8080 now gets no reply
              (curl prints <code>000</code> after its 3-second timeout). 443 is
              allowed, but no program listens there, so the kernel sends a
              reset: <em>closed</em>. 22 and 8080 are dropped silently:{' '}
              <em>filtered</em>. SSH is dropped because the test client is not
              in the <code>admin_v4</code> set.
            </p>
          </>
        ),
      },
      {
        title: 'Design security groups for a three-tier app',
        goal: 'Practise layering rules so each tier only accepts traffic from the tier in front of it.',
        task: (
          <p>
            An app has a public load balancer, app servers on port 8080 and a
            PostgreSQL database on 5432. Admins work from the office range{' '}
            <code>203.0.113.0/24</code>. Write the inbound rules for each
            security group. No IP addresses of servers are allowed in the
            rules.
          </p>
        ),
        hint: (
          <p>
            A security group rule can name another security group as its
            source, instead of an IP range.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SG_ANSWER}</code>
            </pre>
            <p>
              Only the load balancer is open to the internet. Each tier
              references the group in front of it, so new servers are covered
              automatically. Outbound rules should be narrowed too, for
              example the database needs no internet access at all.
            </p>
          </>
        ),
      },
      {
        title: 'See what "flush ruleset" deletes',
        goal: 'Understand why a careless ruleset can break Docker on the same host.',
        task: (
          <>
            <pre>
              <code>{FLUSH_LAB}</code>
            </pre>
            <p>
              Which table disappears? What would break for containers on a real
              Docker host?
            </p>
          </>
        ),
        answer: (
          <>
            <pre>
              <code>{FLUSH_OUTPUT}</code>
            </pre>
            <p>
              The <code>ip nat</code> table that Docker created is gone. On a
              user-defined network it holds the rules for Docker&apos;s
              internal DNS, so name lookups inside containers stop working; on
              a host it also holds the rules for published ports. Use the{' '}
              <code>table inet filter</code> / <code>delete table inet filter</code>{' '}
              pattern from section 4 so a reload replaces only your own table.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'A stateful firewall allows outgoing HTTPS. What happens to the reply from the web server?',
        options: [
          'It is dropped unless you add an inbound rule for it',
          'It is allowed, because it belongs to a connection the firewall already knows',
          'It is allowed only on port 443',
        ],
        correct: 1,
        explanation: 'Stateful firewalls track connections. The "ct state established,related accept" rule is what lets replies back in.',
      },
      {
        question: 'Why filter outgoing (egress) traffic on a server?',
        options: [
          'To make the server faster',
          'To stop malware or an attacker on the server from calling home or sending data out',
          'Because inbound filtering does not work without it',
        ],
        correct: 1,
        explanation: 'Most attacks need an outbound connection: to download tools, receive commands or steal data. A short egress allow-list breaks many of them.',
      },
      {
        question: 'Your nftables input chain drops everything except 22, 80 and 443. You run docker run -p 5432:5432 postgres. Can the internet reach the database?',
        options: [
          'No, the input chain blocks it',
          'Yes, because Docker forwards published ports before they reach the input chain',
          'Only over IPv6',
        ],
        correct: 1,
        explanation: 'Published ports are rewritten and routed through the forward path, so input-chain rules never see them. Bind to 127.0.0.1 or filter in DOCKER-USER.',
      },
      {
        question: 'In AWS, which is stateless and can contain deny rules?',
        options: ['Security group', 'Network ACL', 'Both'],
        correct: 1,
        explanation: 'Network ACLs work on subnets, are stateless and support allow and deny. Security groups are stateful and support allow rules only.',
      },
      {
        question: 'nmap reports a port as "filtered". What does that usually mean?',
        options: [
          'A program is listening there',
          'Nothing listens and the host replied with a reset',
          'Packets got no answer, so something (usually a firewall) dropped them',
        ],
        correct: 2,
        explanation: 'Open means a service answered; closed means the host sent a reset; filtered means silence, which is what a drop rule produces.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'អ្វីដែល firewall ប្រភេទ stateless, stateful និង application នីមួយៗអាចទប់បាន។',
        'ហេតុអ្វី "បិទជាលំនាំដើម" ត្រូវអនុវត្តលើចរាចរណ៍ចេញផងដែរ។',
        'របៀបសរសេរ ពិនិត្យ និងអនុវត្ត nftables ruleset សម្រាប់ web server ដោយសុវត្ថិភាព។',
        'ភាពខុសគ្នារវាង cloud security groups និង network ACLs និងរបៀបប្រើវាជាស្រទាប់។',
        'របៀបបែងចែកបណ្តាញជាតំបន់ និងហេតុអ្វី Docker អាចរំលង host firewall របស់អ្នក។',
      ],
    },
    terms: [
      { term: 'Firewall', meaning: 'តម្រងដែលសម្រេចថាចរាចរណ៍បណ្តាញណាអាចឆ្លងកាត់បាន ដោយផ្អែកលើច្បាប់។' },
      { term: 'Stateful', meaning: 'Firewall ចងចាំការតភ្ជាប់ ដូច្នេះចម្លើយតបត្រូវបានអនុញ្ញាតឱ្យចូលវិញដោយស្វ័យប្រវត្តិ។' },
      { term: 'Default deny', meaning: 'អ្វីៗទាំងអស់ត្រូវបានបិទ លុះត្រាតែមានច្បាប់អនុញ្ញាត។' },
      { term: 'Ingress / egress', meaning: 'ចរាចរណ៍ចូលមកក្នុងប្រព័ន្ធ / ចរាចរណ៍ចេញពីប្រព័ន្ធ។' },
      { term: 'Segmentation', meaning: 'ការបែងចែកបណ្តាញជាតំបន់ ដើម្បីកុំឱ្យការវាយលុកក្នុងតំបន់មួយ ទៅដល់តំបន់ផ្សេងបានងាយ។' },
      { term: 'Security group', meaning: 'Cloud firewall ប្រភេទ stateful ដែលភ្ជាប់នឹង server ឬសេវា ហើយមានតែច្បាប់អនុញ្ញាតប៉ុណ្ណោះ។' },
      { term: 'Zero trust', meaning: 'គ្មានអ្នកប្រើ ឬឧបករណ៍ណាត្រូវបានទុកចិត្ត ដោយសារតែនៅ "ខាងក្នុង" បណ្តាញទេ; រាល់សំណើត្រូវបានពិនិត្យ។' },
    ],
    exercises: [
      {
        title: 'ដំណើរការ ruleset ហើយសាកល្បងវាពីខាងក្រៅ',
        goal: 'មើល default-deny ដំណើរការ៖ port ដែលអនុញ្ញាតឆ្លើយតប ឯ port ផ្សេងទៀតស្ងាត់។',
        task: (
          <>
            <p>
              អ្វីៗទាំងអស់ដំណើរការក្នុង Docker containers លើម៉ាស៊ីនរបស់អ្នក។ Container ទីមួយដើរតួជា
              server; containers ផ្សេងទៀតដើរតួជា client ពីខាងក្រៅ។
            </p>
            <pre>
              <code>{LAB_SETUP}</code>
            </pre>
            <p>
              តើមានអ្វីផ្លាស់ប្តូរ ក្រោយពេល rules ត្រូវបានដំណើរការ? ហេតុអ្វី nmap រាយការណ៍ 443 ថា{' '}
              <em>closed</em> តែ 8080 ថា <em>filtered</em>?
            </p>
          </>
        ),
        hint: (
          <p>
            Port ដែល firewall អនុញ្ញាត តែគ្មានកម្មវិធីណាស្តាប់ នឹងឆ្លើយតបដោយ TCP reset។ Packet
            ដែលត្រូវបាន drop មិនទទួលបានចម្លើយអ្វីទាំងអស់។
          </p>
        ),
        answer: (
          <>
            <p>Output ពីការដំណើរការពិត៖</p>
            <pre>
              <code>{LAB_OUTPUT}</code>
            </pre>
            <p>
              Port 80 ត្រូវបានអនុញ្ញាត ហើយនៅតែឆ្លើយតប។ 8080 លែងទទួលបានចម្លើយ (curl បង្ហាញ{' '}
              <code>000</code> ក្រោយ timeout 3 វិនាទី)។ 443 ត្រូវបានអនុញ្ញាត តែគ្មានកម្មវិធីស្តាប់
              ដូច្នេះ kernel ផ្ញើ reset៖ <em>closed</em>។ 22 និង 8080 ត្រូវបាន drop ដោយស្ងាត់៖{' '}
              <em>filtered</em>។ SSH ត្រូវបាន drop ព្រោះ client សាកល្បងមិននៅក្នុង set{' '}
              <code>admin_v4</code> ទេ។
            </p>
          </>
        ),
      },
      {
        title: 'រចនា security groups សម្រាប់ app បីជាន់',
        goal: 'ហាត់រៀបច្បាប់ជាស្រទាប់ ដើម្បីឱ្យជាន់នីមួយៗទទួលចរាចរណ៍តែពីជាន់ខាងមុខវាប៉ុណ្ណោះ។',
        task: (
          <p>
            App មួយមាន load balancer សាធារណៈ, app servers លើ port 8080 និង PostgreSQL database
            លើ 5432។ Admins ធ្វើការពី IP range ការិយាល័យ <code>203.0.113.0/24</code>។
            សរសេរច្បាប់ចូល (inbound) សម្រាប់ security group នីមួយៗ។ មិនអនុញ្ញាតឱ្យប្រើ IP
            addresses របស់ servers ក្នុងច្បាប់ទេ។
          </p>
        ),
        hint: (
          <p>
            ច្បាប់ security group អាចដាក់ security group ផ្សេងជាប្រភព ជំនួសឱ្យ IP range។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SG_ANSWER}</code>
            </pre>
            <p>
              មានតែ load balancer ប៉ុណ្ណោះដែលបើកទៅ internet។ ជាន់នីមួយៗយោងទៅ group ខាងមុខវា
              ដូច្នេះ servers ថ្មីត្រូវបានគ្របដណ្តប់ដោយស្វ័យប្រវត្តិ។ ច្បាប់ចេញ (outbound) ក៏គួរតឹងតែងដែរ
              ឧទាហរណ៍ database មិនត្រូវការ internet ទាល់តែសោះ។
            </p>
          </>
        ),
      },
      {
        title: 'មើលថា "flush ruleset" លុបអ្វីខ្លះ',
        goal: 'យល់ពីមូលហេតុដែល ruleset ធ្វេសប្រហែសអាចធ្វើឱ្យ Docker លើ host ដដែលខូច។',
        task: (
          <>
            <pre>
              <code>{FLUSH_LAB}</code>
            </pre>
            <p>
              តើ table ណាបាត់? តើអ្វីនឹងខូចសម្រាប់ containers លើ Docker host ពិត?
            </p>
          </>
        ),
        answer: (
          <>
            <pre>
              <code>{FLUSH_OUTPUT}</code>
            </pre>
            <p>
              Table <code>ip nat</code> ដែល Docker បង្កើតបានបាត់។ នៅលើ user-defined network
              វាមានច្បាប់សម្រាប់ DNS ខាងក្នុងរបស់ Docker ដូច្នេះការរកឈ្មោះក្នុង containers ឈប់ដំណើរការ;
              នៅលើ host វាក៏មានច្បាប់សម្រាប់ published ports ផងដែរ។ ប្រើលំនាំ{' '}
              <code>table inet filter</code> / <code>delete table inet filter</code> ពីផ្នែកទី 4
              ដើម្បីឱ្យការ reload ជំនួសតែ table របស់អ្នកប៉ុណ្ណោះ។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Stateful firewall មួយអនុញ្ញាត HTTPS ចេញ។ តើចម្លើយពី web server នឹងទៅជាយ៉ាងណា?',
        options: [
          'វាត្រូវបាន drop លុះត្រាតែអ្នកបន្ថែមច្បាប់ចូលសម្រាប់វា',
          'វាត្រូវបានអនុញ្ញាត ព្រោះវាជាផ្នែកនៃការតភ្ជាប់ដែល firewall ស្គាល់រួចហើយ',
          'វាត្រូវបានអនុញ្ញាតតែលើ port 443 ប៉ុណ្ណោះ',
        ],
        correct: 1,
        explanation: 'Stateful firewalls តាមដានការតភ្ជាប់។ ច្បាប់ "ct state established,related accept" គឺជាអ្វីដែលអនុញ្ញាតឱ្យចម្លើយចូលវិញ។',
      },
      {
        question: 'ហេតុអ្វីត្រូវត្រងចរាចរណ៍ចេញ (egress) លើ server?',
        options: [
          'ដើម្បីឱ្យ server លឿនជាងមុន',
          'ដើម្បីទប់ malware ឬអ្នកវាយប្រហារលើ server មិនឱ្យទាក់ទងទៅក្រៅ ឬបញ្ជូនទិន្នន័យចេញ',
          'ព្រោះការត្រងចូលមិនដំណើរការបើគ្មានវា',
        ],
        correct: 1,
        explanation: 'ការវាយប្រហារភាគច្រើនត្រូវការការតភ្ជាប់ចេញ៖ ដើម្បីទាញយកឧបករណ៍ ទទួលពាក្យបញ្ជា ឬលួចទិន្នន័យ។ បញ្ជី egress ខ្លីមួយបំបែកការវាយប្រហារជាច្រើន។',
      },
      {
        question: 'Input chain របស់ nftables របស់អ្នក drop អ្វីៗទាំងអស់ លើកលែងតែ 22, 80 និង 443។ អ្នកដំណើរការ docker run -p 5432:5432 postgres។ តើ internet អាចទៅដល់ database បានទេ?',
        options: [
          'ទេ input chain ទប់វា',
          'បាន ព្រោះ Docker បញ្ជូន published ports បន្ត មុនពេលវាទៅដល់ input chain',
          'បានតែតាម IPv6 ប៉ុណ្ណោះ',
        ],
        correct: 1,
        explanation: 'Published ports ត្រូវបានសរសេរឡើងវិញ ហើយបញ្ជូនតាមផ្លូវ forward ដូច្នេះច្បាប់ input chain មិនដែលឃើញវាទេ។ Bind ទៅ 127.0.0.1 ឬត្រងក្នុង DOCKER-USER។',
      },
      {
        question: 'ក្នុង AWS តើមួយណាជា stateless ហើយអាចមានច្បាប់ deny?',
        options: ['Security group', 'Network ACL', 'ទាំងពីរ'],
        correct: 1,
        explanation: 'Network ACLs ធ្វើការលើ subnets ជា stateless ហើយគាំទ្រទាំង allow និង deny។ Security groups ជា stateful ហើយគាំទ្រតែច្បាប់ allow ប៉ុណ្ណោះ។',
      },
      {
        question: 'nmap រាយការណ៍ port មួយថា "filtered"។ តើជាធម្មតាវាមានន័យដូចម្តេច?',
        options: [
          'មានកម្មវិធីមួយកំពុងស្តាប់នៅទីនោះ',
          'គ្មានអ្វីស្តាប់ ហើយ host បានឆ្លើយតបដោយ reset',
          'Packets មិនទទួលបានចម្លើយ ដូច្នេះមានអ្វីមួយ (ជាធម្មតា firewall) បាន drop វា',
        ],
        correct: 2,
        explanation: 'Open មានន័យថាសេវាមួយឆ្លើយតប; closed មានន័យថា host ផ្ញើ reset; filtered មានន័យថាស្ងាត់ ដែលជាលទ្ធផលនៃច្បាប់ drop។',
      },
    ],
  },
}
