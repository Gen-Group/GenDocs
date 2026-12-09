import type { LocalizedLearn } from '../security/learnTypes'

const WG_LAB = `docker network create wglab
for n in wg-server wg-client; do
  docker run -d --rm --name $n --network wglab --cap-add NET_ADMIN \\
    debian:trixie-slim sleep 3600
  docker exec $n sh -c 'apt-get update -qq && apt-get install -y -qq wireguard-tools iproute2 iputils-ping'
  docker exec $n sh -c 'umask 077; mkdir -p /etc/wireguard; cd /etc/wireguard; wg genkey | tee private.key | wg pubkey > public.key'
done
SPUB=$(docker exec wg-server cat /etc/wireguard/public.key)
CPUB=$(docker exec wg-client cat /etc/wireguard/public.key)

docker exec wg-server sh -c "printf '[Interface]\\nAddress = 10.8.0.1/24\\nListenPort = 51820\\nPrivateKey = %s\\n\\n[Peer]\\nPublicKey = $CPUB\\nAllowedIPs = 10.8.0.2/32\\n' \\$(cat /etc/wireguard/private.key) > /etc/wireguard/wg0.conf && wg-quick up wg0"
docker exec wg-client sh -c "printf '[Interface]\\nAddress = 10.8.0.2/24\\nPrivateKey = %s\\n\\n[Peer]\\nPublicKey = $SPUB\\nEndpoint = wg-server:51820\\nAllowedIPs = 10.8.0.0/24\\nPersistentKeepalive = 25\\n' \\$(cat /etc/wireguard/private.key) > /etc/wireguard/wg0.conf && wg-quick up wg0"

docker exec wg-client ping -c 3 10.8.0.1
docker exec wg-server wg show`

const WG_LAB_OUTPUT = `64 bytes from 10.8.0.1: icmp_seq=1 ttl=64 time=0.516 ms
64 bytes from 10.8.0.1: icmp_seq=2 ttl=64 time=0.649 ms
64 bytes from 10.8.0.1: icmp_seq=3 ttl=64 time=3.81 ms
3 packets transmitted, 3 received, 0% packet loss

interface: wg0
  public key: KzjsqK61ENvRq0pzAuwfDwaagCUOEd5EptfZN3G5Mis=
  private key: (hidden)
  listening port: 51820

peer: lP1GElLB/MM6CBVAwwRy86GjiLTS2944ax5VgGFn+wc=
  endpoint: 172.18.0.3:44869
  allowed ips: 10.8.0.2/32
  latest handshake: 3 seconds ago
  transfer: 564 B received, 476 B sent`

const ALLOWED_LAB = `# Continue from exercise 1: give the client the wrong address on the server
docker exec wg-server wg set wg0 peer "$CPUB" allowed-ips 10.8.0.3/32
docker exec wg-client ping -c 2 -W 2 10.8.0.1

# Put it back
docker exec wg-server wg set wg0 peer "$CPUB" allowed-ips 10.8.0.2/32
docker exec wg-client ping -c 1 -W 2 10.8.0.1

# Clean up
docker rm -f wg-server wg-client && docker network rm wglab`

const ALLOWED_OUTPUT = `2 packets transmitted, 0 received, 100% packet loss
...
1 packets transmitted, 1 received, 0% packet loss`

const SSH_TASK = `Hosts:
  bastion.example.com   public, SSH from the VPN range only
  10.0.20.15            app server, private address only
User name on both: deploy`

const SSH_ANSWER = `# ~/.ssh/config
Host bastion
    HostName bastion.example.com
    User deploy
    IdentityFile ~/.ssh/id_ed25519

Host app1
    HostName 10.0.20.15
    User deploy
    ProxyJump bastion

# Then simply:
ssh app1
# One-off without the config file:
ssh -J deploy@bastion.example.com deploy@10.0.20.15`

export const vpnLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 13,
      level: 'intermediate',
      points: [
        'What a VPN protects, and what a commercial "privacy VPN" does not.',
        'Which VPN protocols to use today, and which to retire.',
        'How to set up WireGuard, and what AllowedIPs really controls.',
        'When a mesh VPN, zero-trust access or an SSH jump host fits better.',
        'How to run remote access safely: MFA, patching, key rotation and offboarding.',
      ],
    },
    terms: [
      { term: 'VPN', meaning: 'An encrypted tunnel that carries network traffic between a device and another network.' },
      { term: 'Tunnel', meaning: 'Packets wrapped inside other packets, so they can cross an untrusted network safely.' },
      { term: 'Peer', meaning: 'In WireGuard, any device on the other end of the tunnel, identified by its public key.' },
      { term: 'AllowedIPs', meaning: 'In WireGuard, the addresses a peer may send from and that are routed to it.' },
      { term: 'Split tunnel', meaning: 'Only traffic for company networks goes through the VPN; the rest goes straight to the internet.' },
      { term: 'Bastion (jump host)', meaning: 'One hardened server that admins connect through to reach private servers.' },
      { term: 'ZTNA', meaning: 'Zero trust network access: access to one application at a time, after checking the user and device.' },
    ],
    exercises: [
      {
        title: 'Build a WireGuard tunnel between two containers',
        goal: 'Generate keys, write both configs and see a handshake happen.',
        task: (
          <>
            <p>
              Runs on your own machine with Docker. Your Docker host&apos;s
              kernel must include WireGuard; Docker Desktop and current Linux
              kernels do.
            </p>
            <pre>
              <code>{WG_LAB}</code>
            </pre>
            <p>
              What does <code>wg show</code> tell you about the client? Why is
              the private key never printed?
            </p>
          </>
        ),
        hint: (
          <p>
            Look for &ldquo;latest handshake&rdquo; and &ldquo;transfer&rdquo;.
            No handshake means the keys or the endpoint are wrong.
          </p>
        ),
        answer: (
          <>
            <p>Output from a real run (keys from a throwaway lab):</p>
            <pre>
              <code>{WG_LAB_OUTPUT}</code>
            </pre>
            <p>
              The server knows the client only by its public key. It sees where
              the client is connecting from (the endpoint), which tunnel
              addresses it may use and when the last handshake was. The private
              key stays hidden so it does not end up in logs or screenshots;
              only the public key is ever shared.
            </p>
          </>
        ),
      },
      {
        title: 'Break AllowedIPs on purpose',
        goal: 'See that WireGuard drops packets from a peer that uses an address it was not given.',
        task: (
          <pre>
            <code>{ALLOWED_LAB}</code>
          </pre>
        ),
        hint: (
          <p>
            For incoming packets, AllowedIPs is a list of source addresses the
            peer may use.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{ALLOWED_OUTPUT}</code>
            </pre>
            <p>
              The client still sends from 10.8.0.2, but the server now accepts
              only 10.8.0.3 from that key, so every packet is dropped. That is
              WireGuard&apos;s &ldquo;cryptokey routing&rdquo;: a device cannot
              pretend to be another tunnel address. Give each peer a{' '}
              <code>/32</code> on the server for exactly this reason.
            </p>
          </>
        ),
      },
      {
        title: 'Reach a private server through a jump host',
        goal: 'Write an SSH config so admins never need a public SSH port on app servers.',
        task: (
          <>
            <pre>
              <code>{SSH_TASK}</code>
            </pre>
            <p>
              Write <code>~/.ssh/config</code> entries so that{' '}
              <code>ssh app1</code> connects through the bastion.
            </p>
          </>
        ),
        answer: (
          <>
            <pre>
              <code>{SSH_ANSWER}</code>
            </pre>
            <p>
              <code>ProxyJump</code> opens the connection to the app server
              through the bastion. The end-to-end SSH session is still
              encrypted to the app server, and your private key never sits on
              the bastion. Avoid <code>ForwardAgent yes</code> for the same
              reason.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'You use a commercial VPN app on café Wi-Fi. What does it protect?',
        options: [
          'It makes you anonymous to every website you log in to',
          'It hides your traffic from the café network, but the VPN company can now see it',
          'It removes malware from your laptop',
        ],
        correct: 1,
        explanation: 'A VPN moves trust from the local network to the VPN provider. Sites you log in to still know who you are, and it does nothing against malware or phishing.',
      },
      {
        question: 'Which protocol should you retire first?',
        options: ['WireGuard', 'IKEv2/IPsec', 'PPTP'],
        correct: 2,
        explanation: 'PPTP relies on MS-CHAPv2, which has been publicly broken since 2012. WireGuard, IKEv2/IPsec and OpenVPN are current choices.',
      },
      {
        question: 'On the server, a laptop peer has AllowedIPs = 10.8.0.2/32. What does that do?',
        options: [
          'Lets the laptop reach only 10.8.0.2 on the internet',
          'Accepts packets from that key only with source 10.8.0.2, and routes 10.8.0.2 to that laptop',
          'Gives the laptop a DHCP address',
        ],
        correct: 1,
        explanation: 'AllowedIPs works in both directions: it filters the source of incoming packets and decides which peer gets outgoing packets.',
      },
      {
        question: 'Why are VPN gateways a favourite target for attackers?',
        options: [
          'They face the internet and give access to the internal network once broken',
          'They are always unencrypted',
          'They cannot be patched',
        ],
        correct: 0,
        explanation: 'CISA\'s Known Exploited Vulnerabilities catalog lists dozens of VPN and edge gateway flaws. Patch them fast, and put MFA in front of them.',
      },
      {
        question: 'An employee leaves. What must happen to their WireGuard access?',
        options: [
          'Nothing, keys expire by themselves',
          'Remove their peer from the server (live and in the config file)',
          'Change the server\'s listen port',
        ],
        correct: 1,
        explanation: 'WireGuard keys do not expire. Remove the peer with "wg set wg0 peer KEY remove" and delete it from wg0.conf so it does not come back on restart.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 13,
      level: 'intermediate',
      points: [
        'អ្វីដែល VPN ការពារ និងអ្វីដែល "privacy VPN" ពាណិជ្ជកម្មមិនការពារ។',
        'Protocols VPN ណាដែលគួរប្រើសព្វថ្ងៃ និងមួយណាដែលគួរឈប់ប្រើ។',
        'របៀបរៀបចំ WireGuard និងអ្វីដែល AllowedIPs គ្រប់គ្រងពិតប្រាកដ។',
        'ពេលណា mesh VPN, zero-trust access ឬ SSH jump host សមស្របជាង។',
        'របៀបដំណើរការការចូលប្រើពីចម្ងាយដោយសុវត្ថិភាព៖ MFA, patching, ការប្តូរ keys និងការដកសិទ្ធិ។',
      ],
    },
    terms: [
      { term: 'VPN', meaning: 'ផ្លូវរូងក្រោមដីដែលបានអ៊ិនគ្រីប ដែលដឹកចរាចរណ៍បណ្តាញរវាងឧបករណ៍មួយ និងបណ្តាញមួយទៀត។' },
      { term: 'Tunnel', meaning: 'Packets ដែលរុំក្នុង packets ផ្សេងទៀត ដើម្បីឆ្លងកាត់បណ្តាញមិនគួរទុកចិត្តដោយសុវត្ថិភាព។' },
      { term: 'Peer', meaning: 'ក្នុង WireGuard ឧបករណ៍ណាមួយនៅចុងម្ខាងទៀតនៃ tunnel ដែលត្រូវបានស្គាល់ដោយ public key របស់វា។' },
      { term: 'AllowedIPs', meaning: 'ក្នុង WireGuard addresses ដែល peer អាចផ្ញើចេញពីបាន ហើយដែលត្រូវបានបញ្ជូនទៅវា។' },
      { term: 'Split tunnel', meaning: 'មានតែចរាចរណ៍សម្រាប់បណ្តាញក្រុមហ៊ុនទេដែលឆ្លងកាត់ VPN; ចរាចរណ៍ផ្សេងទៀតទៅ internet ផ្ទាល់។' },
      { term: 'Bastion (jump host)', meaning: 'Server មួយដែលបានពង្រឹង ដែល admins តភ្ជាប់ឆ្លងកាត់ ដើម្បីទៅដល់ servers ឯកជន។' },
      { term: 'ZTNA', meaning: 'Zero trust network access៖ សិទ្ធិចូលម្តងមួយ application បន្ទាប់ពីពិនិត្យអ្នកប្រើ និងឧបករណ៍។' },
    ],
    exercises: [
      {
        title: 'បង្កើត WireGuard tunnel រវាង containers ពីរ',
        goal: 'បង្កើត keys សរសេរ configs ទាំងពីរ ហើយមើល handshake កើតឡើង។',
        task: (
          <>
            <p>
              ដំណើរការលើម៉ាស៊ីនរបស់អ្នកជាមួយ Docker។ Kernel របស់ Docker host ត្រូវតែមាន WireGuard;
              Docker Desktop និង Linux kernels បច្ចុប្បន្នមានវា។
            </p>
            <pre>
              <code>{WG_LAB}</code>
            </pre>
            <p>
              តើ <code>wg show</code> ប្រាប់អ្វីខ្លះអំពី client? ហេតុអ្វី private key មិនដែលត្រូវបានបង្ហាញ?
            </p>
          </>
        ),
        hint: (
          <p>
            រកមើល &ldquo;latest handshake&rdquo; និង &ldquo;transfer&rdquo;។ គ្មាន handshake
            មានន័យថា keys ឬ endpoint ខុស។
          </p>
        ),
        answer: (
          <>
            <p>Output ពីការដំណើរការពិត (keys ពី lab ដែលបោះចោលរួច)៖</p>
            <pre>
              <code>{WG_LAB_OUTPUT}</code>
            </pre>
            <p>
              Server ស្គាល់ client តែតាម public key របស់វាប៉ុណ្ណោះ។ វាឃើញកន្លែងដែល client
              តភ្ជាប់មកពី (endpoint), tunnel addresses ដែលវាអាចប្រើ និងពេលដែល handshake ចុងក្រោយកើតឡើង។
              Private key ត្រូវបានលាក់ ដើម្បីកុំឱ្យវាធ្លាក់ចូល logs ឬរូបថតអេក្រង់; មានតែ public key ទេដែលត្រូវបានចែករំលែក។
            </p>
          </>
        ),
      },
      {
        title: 'ធ្វើឱ្យ AllowedIPs ខូចដោយចេតនា',
        goal: 'មើលថា WireGuard drop packets ពី peer ដែលប្រើ address ដែលវាមិនត្រូវបានផ្តល់ឱ្យ។',
        task: (
          <pre>
            <code>{ALLOWED_LAB}</code>
          </pre>
        ),
        hint: (
          <p>
            សម្រាប់ packets ចូល AllowedIPs គឺជាបញ្ជី source addresses ដែល peer អាចប្រើបាន។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{ALLOWED_OUTPUT}</code>
            </pre>
            <p>
              Client នៅតែផ្ញើពី 10.8.0.2 ប៉ុន្តែឥឡូវ server ទទួលតែ 10.8.0.3 ពី key នោះ
              ដូច្នេះរាល់ packet ត្រូវបាន drop។ នោះគឺជា &ldquo;cryptokey routing&rdquo; របស់ WireGuard៖
              ឧបករណ៍មួយមិនអាចក្លែងជា tunnel address ផ្សេងបានទេ។ ផ្តល់ <code>/32</code>
              ឱ្យ peer នីមួយៗលើ server សម្រាប់ហេតុផលនេះឯង។
            </p>
          </>
        ),
      },
      {
        title: 'ចូលដល់ server ឯកជនតាម jump host',
        goal: 'សរសេរ SSH config ដើម្បីឱ្យ admins មិនដែលត្រូវការ SSH port សាធារណៈលើ app servers។',
        task: (
          <>
            <pre>
              <code>{SSH_TASK}</code>
            </pre>
            <p>
              សរសេរ entries ក្នុង <code>~/.ssh/config</code> ដើម្បីឱ្យ <code>ssh app1</code>
              តភ្ជាប់ឆ្លងកាត់ bastion។
            </p>
          </>
        ),
        answer: (
          <>
            <pre>
              <code>{SSH_ANSWER}</code>
            </pre>
            <p>
              <code>ProxyJump</code> បើកការតភ្ជាប់ទៅ app server ឆ្លងកាត់ bastion។ SSH session
              ពីចុងម្ខាងទៅចុងម្ខាង នៅតែត្រូវបានអ៊ិនគ្រីបទៅ app server ហើយ private key របស់អ្នកមិនដែលនៅលើ bastion ទេ។
              ជៀសវាង <code>ForwardAgent yes</code> សម្រាប់ហេតុផលដូចគ្នា។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'អ្នកប្រើ VPN app ពាណិជ្ជកម្មលើ Wi-Fi ហាងកាហ្វេ។ តើវាការពារអ្វី?',
        options: [
          'វាធ្វើឱ្យអ្នកអនាមិកចំពោះរាល់គេហទំព័រដែលអ្នក log in',
          'វាលាក់ចរាចរណ៍របស់អ្នកពីបណ្តាញហាងកាហ្វេ ប៉ុន្តែឥឡូវក្រុមហ៊ុន VPN អាចមើលឃើញវា',
          'វាលុប malware ចេញពី laptop របស់អ្នក',
        ],
        correct: 1,
        explanation: 'VPN ផ្ទេរការទុកចិត្តពីបណ្តាញមូលដ្ឋានទៅអ្នកផ្តល់សេវា VPN។ គេហទំព័រដែលអ្នក log in នៅតែដឹងថាអ្នកជានរណា ហើយវាមិនជួយអ្វីប្រឆាំងនឹង malware ឬ phishing ទេ។',
      },
      {
        question: 'តើ protocol មួយណាដែលអ្នកគួរឈប់ប្រើមុនគេ?',
        options: ['WireGuard', 'IKEv2/IPsec', 'PPTP'],
        correct: 2,
        explanation: 'PPTP ពឹងលើ MS-CHAPv2 ដែលត្រូវបានបំបែកជាសាធារណៈតាំងពីឆ្នាំ 2012។ WireGuard, IKEv2/IPsec និង OpenVPN គឺជាជម្រើសបច្ចុប្បន្ន។',
      },
      {
        question: 'នៅលើ server, laptop peer មួយមាន AllowedIPs = 10.8.0.2/32។ តើវាធ្វើអ្វី?',
        options: [
          'អនុញ្ញាតឱ្យ laptop ទៅដល់តែ 10.8.0.2 លើ internet ប៉ុណ្ណោះ',
          'ទទួល packets ពី key នោះតែជាមួយ source 10.8.0.2 ហើយបញ្ជូន 10.8.0.2 ទៅ laptop នោះ',
          'ផ្តល់ DHCP address ឱ្យ laptop',
        ],
        correct: 1,
        explanation: 'AllowedIPs ដំណើរការទាំងពីរទិស៖ វាត្រង source នៃ packets ចូល ហើយសម្រេចថា peer ណាទទួល packets ចេញ។',
      },
      {
        question: 'ហេតុអ្វី VPN gateways ជាគោលដៅដែលអ្នកវាយប្រហារចូលចិត្ត?',
        options: [
          'វាបែរមុខទៅ internet ហើយផ្តល់សិទ្ធិចូលបណ្តាញខាងក្នុង ពេលវាត្រូវគេបំបែក',
          'វាមិនត្រូវបានអ៊ិនគ្រីបជានិច្ច',
          'វាមិនអាច patch បានទេ',
        ],
        correct: 0,
        explanation: 'កាតាឡុក Known Exploited Vulnerabilities របស់ CISA រាយចន្លោះប្រហោងរាប់សិបក្នុង VPN និង edge gateways។ Patch វាឱ្យលឿន ហើយដាក់ MFA នៅមុខវា។',
      },
      {
        question: 'បុគ្គលិកម្នាក់ឈប់ធ្វើការ។ តើត្រូវធ្វើអ្វីចំពោះសិទ្ធិ WireGuard របស់គាត់?',
        options: [
          'មិនចាំបាច់ធ្វើអ្វីទេ keys ផុតកំណត់ដោយខ្លួនឯង',
          'ដក peer របស់គាត់ចេញពី server (ទាំងពេលកំពុងដំណើរការ និងក្នុងឯកសារ config)',
          'ប្តូរ listen port របស់ server',
        ],
        correct: 1,
        explanation: 'WireGuard keys មិនផុតកំណត់ទេ។ ដក peer ដោយ "wg set wg0 peer KEY remove" ហើយលុបវាពី wg0.conf ដើម្បីកុំឱ្យវាត្រឡប់មកវិញពេល restart។',
      },
    ],
  },
}
