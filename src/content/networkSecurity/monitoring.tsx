import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { monitoringLearn as learn } from './monitoringLearn'

const TCPDUMP_BASICS = `# List the interfaces tcpdump can see
sudo tcpdump -D

# Watch DNS on eth0, numbers only (-nn: no name or port lookups)
sudo tcpdump -i eth0 -nn port 53

# Only new TCP connections (SYN set, ACK not set) to port 443
sudo tcpdump -i eth0 -nn 'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn and dst port 443'

# Traffic to or from one host, excluding your own SSH session
sudo tcpdump -i eth0 -nn host 10.0.0.23 and not port 22`

const TCPDUMP_FILES = `# Save full packets to a file, stop after 1000 packets
sudo tcpdump -i eth0 -nn -s 0 -c 1000 -w capture.pcap

# Ring buffer: 10 files of about 100 MB each, oldest overwritten first
sudo tcpdump -i eth0 -nn -s 0 -C 100 -W 10 -w /var/tmp/ring.pcap

# Read a saved file later (no root needed), with a filter
tcpdump -nn -r capture.pcap 'port 53'`

const TSHARK_OUTPUT = `$ tshark -r lab.pcap -Y "tcp.flags.syn==1 && tcp.flags.ack==0"
    9   1.062913   172.17.0.2 → 104.20.23.154 TCP 74 47974 → 443 [SYN] Seq=0 Win=65495 ...

$ tshark -r lab.pcap -Y "tls.handshake.extensions_server_name" \\
    -T fields -e ip.dst -e tls.handshake.extensions_server_name
104.20.23.154	example.com

$ tshark -r lab.pcap -Y "dns.flags.response==0" -T fields -e dns.qry.name -e dns.qry.type
example.com	1
example.com	28`

const SURICATA_INSTALL = `# Ubuntu: the official OISF stable PPA
sudo apt-get install software-properties-common
sudo add-apt-repository ppa:oisf/suricata-stable
sudo apt update
sudo apt install suricata jq

suricata -V            # This is Suricata version 8.0.x RELEASE
sudo systemctl status suricata`

const SURICATA_YAML = `# /etc/suricata/suricata.yaml (only the lines you change first)
vars:
  address-groups:
    # The networks you protect. Everything else counts as EXTERNAL_NET.
    HOME_NET: "[192.168.1.0/24,10.0.0.0/8]"
    EXTERNAL_NET: "!$HOME_NET"

af-packet:
  - interface: eth0     # the interface that sees the traffic
    cluster-id: 99
    cluster-type: cluster_flow
    defrag: yes

rule-files:
  - suricata.rules                       # written by suricata-update
  - /etc/suricata/rules/local.rules      # your own rules`

const SURICATA_RULES = `# Download the free ET Open ruleset (the default source) and merge it
sudo suricata-update

# Check the configuration and rules load, then restart
sudo suricata -T -c /etc/suricata/suricata.yaml -v
sudo systemctl restart suricata

# Watch alerts
sudo tail -f /var/log/suricata/fast.log
sudo tail -f /var/log/suricata/eve.json | jq 'select(.event_type=="alert")'`

const LOCAL_RULE = `# /etc/suricata/rules/local.rules
# action proto  src        sport  dir dst           dport  (options)
alert http $HOME_NET any -> $EXTERNAL_NET any (msg:"LOCAL HTTP request for a /uid/ page"; flow:established,to_server; http.uri; content:"/uid/"; startswith; classtype:misc-activity; sid:1000001; rev:1;)`

const EVE_ALERT = `{
  "timestamp": "2026-12-08T14:50:43.599140+0000",
  "event_type": "alert",
  "src_ip": "127.0.0.1", "src_port": 8080,
  "dest_ip": "127.0.0.1", "dest_port": 45590,
  "proto": "TCP",
  "app_proto": "http",
  "alert": {
    "action": "allowed",
    "signature_id": 2100498,
    "signature": "GPL ATTACK_RESPONSE id check returned root",
    "category": "Potentially Bad Traffic",
    "severity": 2
  }
}`

const ZEEK_RUN = `# Analyse a capture file offline (-C: ignore checksum errors from NIC offload)
zeek -C -r web.pcap
ls
# conn.log  dns.log  packet_filter.log  ssl.log

# zeek-cut picks columns by name
zeek-cut -d ts id.orig_h id.resp_h id.resp_p proto service duration orig_bytes resp_bytes conn_state < conn.log
zeek-cut query qtype_name rcode_name answers < dns.log
zeek-cut id.resp_h server_name version established < ssl.log`

const ZEEK_OUTPUT = `# conn.log
2026-12-08T14:53:30+0000  172.17.0.2  192.168.65.7   53   udp  dns  0.127833  104   112   SF
2026-12-08T14:53:30+0000  172.17.0.2  104.20.23.154  443  tcp  ssl  0.879842  1868  6465  SF

# dns.log
example.com  AAAA  NOERROR  -
example.com  A     NOERROR  104.20.23.154,172.66.147.243

# ssl.log
104.20.23.154  example.com  TLSv13  T`

const references = [
  { href: 'https://www.tcpdump.org/manpages/tcpdump.1.html', en: 'tcpdump manual page', km: 'ទំព័រ manual tcpdump' },
  { href: 'https://www.wireshark.org/docs/wsug_html_chunked/', en: "Wireshark User's Guide", km: 'Wireshark User’s Guide' },
  { href: 'https://www.wireshark.org/docs/dfref/', en: 'Wireshark display filter reference', km: 'ឯកសារយោង display filters របស់ Wireshark' },
  { href: 'https://wiki.wireshark.org/DisplayFilters', en: 'Wireshark wiki: display filter examples', km: 'Wireshark wiki: ឧទាហរណ៍ display filters' },
  { href: 'https://www.rfc-editor.org/rfc/rfc7011', en: 'RFC 7011: IPFIX protocol', km: 'RFC 7011: ពិធីការ IPFIX' },
  { href: 'https://docs.suricata.io/en/latest/quickstart.html', en: 'Suricata quickstart guide', km: 'មគ្គុទ្ទេសក៍ចាប់ផ្តើម Suricata' },
  { href: 'https://docs.suricata.io/en/latest/rules/intro.html', en: 'Suricata rules: introduction', km: 'Suricata rules: សេចក្តីផ្តើម' },
  { href: 'https://docs.suricata.io/en/latest/rules/http-keywords.html', en: 'Suricata HTTP keywords', km: 'Suricata HTTP keywords' },
  { href: 'https://docs.suricata.io/en/latest/output/eve/eve-json-output.html', en: 'Suricata EVE JSON output', km: 'Suricata EVE JSON output' },
  { href: 'https://suricata-update.readthedocs.io/en/latest/', en: 'suricata-update documentation', km: 'ឯកសារ suricata-update' },
  { href: 'https://community.emergingthreats.net/', en: 'Emerging Threats community (ET Open rules)', km: 'សហគមន៍ Emerging Threats (ET Open rules)' },
  { href: 'https://docs.zeek.org/en/master/logs/index.html', en: 'Zeek logs overview', km: 'ទិដ្ឋភាពទូទៅនៃ Zeek logs' },
  { href: 'https://docs.zeek.org/en/master/logs/conn.html', en: 'Zeek conn.log', km: 'Zeek conn.log' },
  { href: 'https://docs.zeek.org/en/master/logs/dns.html', en: 'Zeek dns.log', km: 'Zeek dns.log' },
  { href: 'https://docs.zeek.org/en/master/logs/ssl.html', en: 'Zeek ssl.log', km: 'Zeek ssl.log' },
]

export const monitoringDoc: Doc = {
  id: 'doc-network-monitoring',
  slug: 'network-monitoring',
  title: {
    en: 'Network Monitoring and Intrusion Detection',
    km: 'ការត្រួតពិនិត្យបណ្តាញ និងការរកឃើញការឈ្លានពាន',
  },
  categoryId: 'network-security',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Firewalls decide what may pass. Monitoring tells you what actually
          passed. This page shows how to capture and read packets with tcpdump
          and Wireshark, when flow records are enough, how an intrusion
          detection system such as Suricata raises alerts, how Zeek turns
          traffic into readable logs, and which patterns deserve a closer look.
          Every command output shown here comes from a real run in a local
          Docker lab.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Only capture traffic on networks and devices you own or are
          explicitly allowed to monitor in writing. Packets can contain
          passwords, messages and personal data. In many countries, capturing
          other people&apos;s communications without permission is a crime.
          Treat every capture file as sensitive data: store it encrypted,
          share it only when needed, and delete it when you are done.
        </div>

        <h2>1. What to watch, and from where</h2>
        <p>
          There are three levels of detail. Each costs more storage than the
          one before, and each answers different questions:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Level</th>
                <th>What you get</th>
                <th>Good for</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Flow records (NetFlow, IPFIX, sFlow, cloud flow logs)</td>
                <td>Who talked to whom, on which port, when, how many bytes. No content.</td>
                <td>Long-term history, spotting new connections, large uploads, scans</td>
                <td>Low: keep months</td>
              </tr>
              <tr>
                <td>Protocol logs (Zeek, Suricata EVE)</td>
                <td>Flows plus parsed details: DNS names, TLS server names, HTTP methods and paths</td>
                <td>Investigations and most detections</td>
                <td>Medium: keep weeks to months</td>
              </tr>
              <tr>
                <td>Full packets (pcap)</td>
                <td>Every byte, including payloads that are not encrypted</td>
                <td>Proving exactly what happened; debugging</td>
                <td>High: keep hours to days, often only on demand</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          A sensor needs to see the traffic. On your own server, capture on its
          own interface. On a network, use a switch mirror port (SPAN) or a
          network TAP that copies traffic to the sensor. In the cloud, use VPC
          flow logs and the provider&apos;s traffic mirroring feature. For the
          basics of addresses, ports and protocols, read{' '}
          <Link to="/docs/network-basics">Networking Basics for Security</Link>{' '}
          first.
        </p>

        <h2>2. Capturing packets with tcpdump</h2>
        <p>
          tcpdump is on almost every Linux and macOS system. A capture filter
          (written in BPF syntax) decides which packets are kept at all, so the
          capture stays small:
        </p>
        <pre>
          <code>{TCPDUMP_BASICS}</code>
        </pre>
        <p>
          For anything you want to look at more than once, write to a file and
          read it later. A ring buffer keeps a rolling window of recent traffic
          without filling the disk:
        </p>
        <pre>
          <code>{TCPDUMP_FILES}</code>
        </pre>
        <ul>
          <li><code>-nn</code> stops tcpdump from looking up names, which is faster and does not create extra DNS traffic.</li>
          <li><code>-s 0</code> keeps whole packets. Modern tcpdump does this by default, but writing it makes the intent clear.</li>
          <li><code>-C 100 -W 10</code> means files of about 100 million bytes, ten of them, reused in a loop.</li>
          <li>Reading a file with <code>-r</code> does not need root. Capture as root, analyse as a normal user.</li>
        </ul>

        <h2>3. Reading captures with Wireshark display filters</h2>
        <p>
          A capture filter (tcpdump, BPF) chooses what is saved. A display
          filter (Wireshark, tshark) chooses what is shown from a file you
          already have. They use different syntax. These display filters cover
          most first looks:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Display filter</th>
                <th>Shows</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>dns</code></td><td>All DNS queries and answers</td></tr>
              <tr><td><code>dns.flags.response==0</code></td><td>DNS queries only, which names were asked for</td></tr>
              <tr><td><code>http.request</code></td><td>Unencrypted HTTP requests (method, host, path)</td></tr>
              <tr><td><code>tcp.flags.syn==1 &amp;&amp; tcp.flags.ack==0</code></td><td>New TCP connection attempts; many of these to many ports means a scan</td></tr>
              <tr><td><code>tls.handshake.extensions_server_name</code></td><td>TLS Client Hellos with the server name (SNI), which shows the site even when content is encrypted</td></tr>
              <tr><td><code>ip.addr==10.0.0.23</code></td><td>Everything to or from one host</td></tr>
              <tr><td><code>tcp.analysis.retransmission</code></td><td>Retransmissions, a sign of loss or congestion</td></tr>
              <tr><td><code>frame.len &gt; 1400 &amp;&amp; ip.src==10.0.0.0/8</code></td><td>Large packets leaving internal hosts</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          tshark is the command-line form of Wireshark. This is real output
          from a capture of one <code>curl https://example.com</code> in a
          container:
        </p>
        <pre>
          <code>{TSHARK_OUTPUT}</code>
        </pre>
        <p>
          The content of the HTTPS connection is encrypted, but the DNS query
          and the server name in the TLS handshake are still visible. That is
          why DNS and SNI logs are so useful to defenders.
        </p>

        <h2>4. Flow data: NetFlow and IPFIX</h2>
        <p>
          Routers, firewalls and cloud networks can export one record per
          conversation instead of the packets themselves. IPFIX (RFC 7011) is
          the standard form of NetFlow. A typical record holds: source and
          destination address and port, protocol, start and end time, packets
          and bytes in each direction, and TCP flags seen.
        </p>
        <ul>
          <li>Flows are small enough to keep for months, so you can answer &ldquo;has this server ever talked to that address before?&rdquo;</li>
          <li>They work for encrypted traffic, because they never needed the content.</li>
          <li>They cannot show what was said. Pair them with protocol logs or short packet captures when you need detail.</li>
          <li>In AWS, Google Cloud and Azure, turn on VPC or virtual network flow logs for production networks.</li>
        </ul>

        <h2>5. IDS and IPS</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>IDS (detection)</th>
                <th>IPS (prevention)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Position</td><td>Beside the traffic, on a copy (mirror port, TAP)</td><td>In the path; traffic flows through it</td></tr>
              <tr><td>On a match</td><td>Raises an alert</td><td>Can drop the packet or reset the connection</td></tr>
              <tr><td>If it fails</td><td>Traffic keeps flowing; you lose visibility</td><td>Traffic may stop, unless it is set to fail open</td></tr>
              <tr><td>False positive</td><td>An alert someone has to check</td><td>A real user is blocked</td></tr>
              <tr><td>Best start</td><td>Almost always: run as IDS, tune, then decide</td><td>Only for rules you have tuned and trust</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Suricata can do both. Run it in IDS mode for weeks first, learn what
          normal alerts look like on your network, and only then move tuned
          rules to drop mode.
        </p>

        <h2>6. Suricata: install, configure, test</h2>
        <p>
          Suricata is a free, open-source IDS/IPS from the OISF. The current
          stable series is 8.0. Install it from the official package source:
        </p>
        <pre>
          <code>{SURICATA_INSTALL}</code>
        </pre>
        <p>
          Then tell it which networks are yours and which interface to watch.
          <code>HOME_NET</code> matters: many rules only fire for traffic going
          into or out of it.
        </p>
        <pre>
          <code>{SURICATA_YAML}</code>
        </pre>
        <p>
          Rules come from <code>suricata-update</code>. With no extra setup it
          fetches ET Open, the free Emerging Threats ruleset:
        </p>
        <pre>
          <code>{SURICATA_RULES}</code>
        </pre>
        <p>
          A rule has a header (action, protocol, source, direction,
          destination) and options in brackets. Every rule needs a unique{' '}
          <code>sid</code>; use 1000000 to 1999999 for your own rules. This one
          alerts when a host in your network requests a path starting with{' '}
          <code>/uid/</code>:
        </p>
        <pre>
          <code>{LOCAL_RULE}</code>
        </pre>
        <p>
          Alerts go to <code>fast.log</code> (one line each) and to{' '}
          <code>eve.json</code>, one JSON object per event. EVE also logs
          flows, DNS, HTTP, TLS and file events, so it is what you send to a
          SIEM. This alert, shortened, came from the local test in Practice
          exercise 2:
        </p>
        <pre>
          <code>{EVE_ALERT}</code>
        </pre>
        <div className="doc__note">
          The Suricata quickstart suggests testing with{' '}
          <code>curl http://testmynids.org/uid/index.html</code>, which used to
          return text matching ET Open rule 2100498. In our check in December
          2026, that domain only showed a &ldquo;for sale&rdquo; page, so the
          test no longer triggers the alert. Use the fully local test in
          Practice exercise 2 instead; it does not depend on any outside site.
        </div>

        <h2>7. Zeek: traffic as logs</h2>
        <p>
          Zeek does not mainly raise alerts. It writes a set of tidy,
          tab-separated (or JSON) logs that describe everything it saw. Many
          teams run Zeek and Suricata side by side. The logs you will use most:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Log</th>
                <th>One line per</th>
                <th>Look for</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>conn.log</code></td><td>Connection (TCP, UDP, ICMP)</td><td>New destinations, odd ports, long connections, large <code>orig_bytes</code> (uploads), many failed states such as <code>S0</code> or <code>REJ</code></td></tr>
              <tr><td><code>dns.log</code></td><td>DNS query and answer</td><td>Rare or random-looking names, many <code>NXDOMAIN</code> answers, very long subdomains, hosts using an unexpected DNS server</td></tr>
              <tr><td><code>http.log</code></td><td>Unencrypted HTTP request</td><td>Downloads of executables, odd user agents, requests straight to IP addresses</td></tr>
              <tr><td><code>ssl.log</code></td><td>TLS handshake</td><td>Server names you do not recognise, old TLS versions, failed handshakes, self-signed certificates</td></tr>
              <tr><td><code>notice.log</code></td><td>Something Zeek scripts flagged</td><td>Scans, certificate problems, policy hits</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Zeek can read a capture file as well as a live interface, which makes
          it easy to learn on your own traffic:
        </p>
        <pre>
          <code>{ZEEK_RUN}</code>
        </pre>
        <p>Real output from Zeek 9.0.2 on a capture of one HTTPS request:</p>
        <pre>
          <code>{ZEEK_OUTPUT}</code>
        </pre>
        <p>
          <code>SF</code> means the connection opened and closed normally.
          The HTTPS content is not visible, but the DNS answer and the TLS
          server name tell you exactly where the host went.
        </p>

        <h2>8. Patterns that deserve a closer look</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Pattern</th>
                <th>Why it matters</th>
                <th>Where you see it</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Beaconing: one host contacts the same destination at very regular intervals with similar sizes</td><td>Malware often checks in with its controller on a timer</td><td>conn.log, flow records</td></tr>
              <tr><td>A server makes new outbound connections it never made before, or on new ports</td><td>Servers usually have a small, stable set of destinations</td><td>Flows compared with a baseline</td></tr>
              <tr><td>DNS for rare, new or random-looking domains; very long subdomains</td><td>Command-and-control and DNS tunnelling</td><td>dns.log, DNS resolver logs</td></tr>
              <tr><td>Large uploads, especially at night or to storage and file-sharing services</td><td>Data theft (exfiltration) is outbound</td><td><code>orig_bytes</code> in conn.log, flows</td></tr>
              <tr><td>One source trying many ports or many hosts</td><td>Scanning, often the first step of an attack or a worm</td><td>SYN counts, Zeek notices, Suricata alerts</td></tr>
              <tr><td>Internal hosts talking to each other on admin ports (SMB, RDP, SSH, WinRM)</td><td>Lateral movement after one machine is taken over</td><td>Internal flows, conn.log</td></tr>
              <tr><td>Traffic to known-bad addresses or domains</td><td>Matches threat intelligence</td><td>Suricata alerts, SIEM lookups</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          None of these alone proves an attack. Software updates beacon too,
          and backups are large uploads. Know what is normal for each system,
          and send the logs to a central place where you can compare and
          alert. See{' '}
          <Link to="/docs/secops-logging">Security Logging and SIEM</Link>{' '}
          for that part, and{' '}
          <Link to="/docs/ddos-detection">Detecting a DDoS Attack</Link> for
          traffic floods.
        </p>

        <h2>9. Running a sensor well</h2>
        <ul>
          <li>Keep rules updated daily with <code>suricata-update</code> (a systemd timer or cron job).</li>
          <li>Watch the sensor itself: dropped packets in Suricata stats (<code>capture.kernel_drops</code>) mean you are missing traffic.</li>
          <li>Disable or threshold rules that fire constantly on known-good traffic, and write down why.</li>
          <li>Protect the sensor: it sees everything, so limit who can log in and where its logs go.</li>
          <li>Remember TLS: most content is encrypted. Metadata (DNS, SNI, flows, certificate details) is still very valuable.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>You have written permission for every network you monitor, and capture files are treated as sensitive.</li>
          <li>Flow logs are on for production networks and kept long enough to look back weeks or months.</li>
          <li>You can take a short packet capture on demand, with a filter, to a file.</li>
          <li>An IDS (Suricata) runs in detection mode with <code>HOME_NET</code> set correctly.</li>
          <li>Rules update automatically, and local rules use sids from 1000000.</li>
          <li>EVE JSON or Zeek logs are sent to a central log system.</li>
          <li>You know the normal destinations of your servers, and alerts fire on new ones.</li>
          <li>Sensor packet drops are monitored.</li>
        </ul>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.en}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          Firewalls សម្រេចថាអ្វីអាចឆ្លងកាត់បាន។ ការត្រួតពិនិត្យប្រាប់អ្នកថាអ្វីបានឆ្លងកាត់ពិតប្រាកដ។
          ទំព័រនេះបង្ហាញពីរបៀបចាប់ និងអាន packets ដោយ tcpdump និង Wireshark ពេលណា flow records
          គ្រប់គ្រាន់ របៀបដែលប្រព័ន្ធរកឃើញការឈ្លានពានដូចជា Suricata បញ្ចេញ alerts របៀបដែល Zeek
          បម្លែងចរាចរណ៍ទៅជា logs ដែលងាយអាន និងលំនាំណាខ្លះដែលគួរពិនិត្យឱ្យដិតដល់។ Output របស់ commands
          ទាំងអស់នៅទីនេះ មកពីការដំណើរការពិតក្នុង Docker lab លើម៉ាស៊ីនផ្ទាល់។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          ចាប់ចរាចរណ៍តែលើបណ្តាញ និងឧបករណ៍ដែលអ្នកជាម្ចាស់ ឬមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរឱ្យត្រួតពិនិត្យប៉ុណ្ណោះ។
          Packets អាចមាន passwords សារ និងទិន្នន័យផ្ទាល់ខ្លួន។ នៅប្រទេសជាច្រើន ការចាប់យកការទំនាក់ទំនងរបស់អ្នកដទៃ
          ដោយគ្មានការអនុញ្ញាត គឺជាបទល្មើស។ ចាត់ទុកឯកសារ capture នីមួយៗជាទិន្នន័យរសើប៖ រក្សាទុកវាដោយ
          encrypt ចែករំលែកតែពេលចាំបាច់ និងលុបវាចោលពេលរួចរាល់។
        </div>

        <h2>1. អ្វីដែលត្រូវមើល និងមើលពីទីណា</h2>
        <p>
          មានកម្រិតលម្អិតបី។ កម្រិតនីមួយៗចំណាយកន្លែងផ្ទុកច្រើនជាងកម្រិតមុន ហើយឆ្លើយសំណួរខុសៗគ្នា៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>កម្រិត</th>
                <th>អ្វីដែលអ្នកទទួលបាន</th>
                <th>ល្អសម្រាប់</th>
                <th>តម្លៃ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Flow records (NetFlow, IPFIX, sFlow, cloud flow logs)</td>
                <td>អ្នកណានិយាយជាមួយអ្នកណា នៅលើ port ណា ពេលណា ប៉ុន្មាន bytes។ គ្មានខ្លឹមសារ។</td>
                <td>ប្រវត្តិរយៈពេលវែង ការរកឃើញការតភ្ជាប់ថ្មី uploads ធំៗ និង scans</td>
                <td>ទាប៖ រក្សាទុកបានច្រើនខែ</td>
              </tr>
              <tr>
                <td>Protocol logs (Zeek, Suricata EVE)</td>
                <td>Flows បូកព័ត៌មានលម្អិតដែលបានវិភាគ៖ ឈ្មោះ DNS, TLS server names, HTTP methods និង paths</td>
                <td>ការស៊ើបអង្កេត និងការរកឃើញភាគច្រើន</td>
                <td>មធ្យម៖ រក្សាទុកពីច្រើនសប្តាហ៍ដល់ច្រើនខែ</td>
              </tr>
              <tr>
                <td>Packets ពេញ (pcap)</td>
                <td>គ្រប់ byte រួមទាំង payloads ដែលមិនបាន encrypt</td>
                <td>បញ្ជាក់ឱ្យច្បាស់ថាមានអ្វីកើតឡើង ការ debug</td>
                <td>ខ្ពស់៖ រក្សាទុកពីច្រើនម៉ោងដល់ច្រើនថ្ងៃ ជាញឹកញាប់តែពេលត្រូវការ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Sensor ត្រូវតែមើលឃើញចរាចរណ៍។ លើ server ផ្ទាល់ខ្លួន ចាប់លើ interface របស់វា។ លើបណ្តាញ
          ប្រើ mirror port របស់ switch (SPAN) ឬ network TAP ដែលចម្លងចរាចរណ៍ទៅ sensor។ នៅលើ cloud
          ប្រើ VPC flow logs និងមុខងារ traffic mirroring របស់ provider។ សម្រាប់មូលដ្ឋាននៃ addresses,
          ports និង protocols សូមអាន{' '}
          <Link to="/docs/network-basics">Networking Basics for Security</Link>{' '}
          ជាមុនសិន។
        </p>

        <h2>2. ការចាប់ packets ដោយ tcpdump</h2>
        <p>
          tcpdump មាននៅលើប្រព័ន្ធ Linux និង macOS ស្ទើរតែទាំងអស់។ Capture filter (សរសេរជា BPF syntax)
          សម្រេចថា packets ណាត្រូវរក្សាទុក ដូច្នេះ capture នៅតូច៖
        </p>
        <pre>
          <code>{TCPDUMP_BASICS}</code>
        </pre>
        <p>
          សម្រាប់អ្វីដែលអ្នកចង់មើលច្រើនដង សូមសរសេរទៅឯកសារ ហើយអានវានៅពេលក្រោយ។ Ring buffer
          រក្សាចរាចរណ៍ថ្មីៗជាបន្តបន្ទាប់ ដោយមិនធ្វើឱ្យ disk ពេញ៖
        </p>
        <pre>
          <code>{TCPDUMP_FILES}</code>
        </pre>
        <ul>
          <li><code>-nn</code> បញ្ឈប់ tcpdump មិនឱ្យស្វែងរកឈ្មោះ ដែលលឿនជាង ហើយមិនបង្កើតចរាចរណ៍ DNS បន្ថែម។</li>
          <li><code>-s 0</code> រក្សា packets ទាំងមូល។ tcpdump ថ្មីធ្វើបែបនេះតាមលំនាំដើមរួចហើយ ប៉ុន្តែការសរសេរវាធ្វើឱ្យគោលបំណងច្បាស់។</li>
          <li><code>-C 100 -W 10</code> មានន័យថា ឯកសារប្រហែល 100 លាន bytes ចំនួនដប់ ប្រើឡើងវិញជារង្វង់។</li>
          <li>ការអានឯកសារដោយ <code>-r</code> មិនត្រូវការ root ទេ។ Capture ជា root វិភាគជា user ធម្មតា។</li>
        </ul>

        <h2>3. ការអាន captures ដោយ Wireshark display filters</h2>
        <p>
          Capture filter (tcpdump, BPF) ជ្រើសអ្វីដែលត្រូវរក្សាទុក។ Display filter (Wireshark, tshark)
          ជ្រើសអ្វីដែលត្រូវបង្ហាញពីឯកសារដែលអ្នកមានរួចហើយ។ វាប្រើ syntax ខុសគ្នា។ Display filters
          ទាំងនេះគ្របដណ្តប់ការមើលដំបូងភាគច្រើន៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Display filter</th>
                <th>បង្ហាញ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>dns</code></td><td>DNS queries និងចម្លើយទាំងអស់</td></tr>
              <tr><td><code>dns.flags.response==0</code></td><td>តែ DNS queries ប៉ុណ្ណោះ ឈ្មោះណាខ្លះត្រូវបានសួរ</td></tr>
              <tr><td><code>http.request</code></td><td>HTTP requests ដែលមិនបាន encrypt (method, host, path)</td></tr>
              <tr><td><code>tcp.flags.syn==1 &amp;&amp; tcp.flags.ack==0</code></td><td>ការប៉ុនប៉ងតភ្ជាប់ TCP ថ្មី; ច្រើនដូចនេះទៅ ports ច្រើន មានន័យថាជាការ scan</td></tr>
              <tr><td><code>tls.handshake.extensions_server_name</code></td><td>TLS Client Hellos ជាមួយឈ្មោះ server (SNI) ដែលបង្ហាញគេហទំព័រ ទោះខ្លឹមសារត្រូវបាន encrypt</td></tr>
              <tr><td><code>ip.addr==10.0.0.23</code></td><td>អ្វីៗទាំងអស់ទៅ ឬមកពី host មួយ</td></tr>
              <tr><td><code>tcp.analysis.retransmission</code></td><td>ការផ្ញើឡើងវិញ ដែលជាសញ្ញានៃការបាត់ packets ឬការកកស្ទះ</td></tr>
              <tr><td><code>frame.len &gt; 1400 &amp;&amp; ip.src==10.0.0.0/8</code></td><td>Packets ធំៗដែលចេញពី hosts ខាងក្នុង</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          tshark គឺជាទម្រង់ command line របស់ Wireshark។ នេះគឺជា output ពិតពី capture នៃ{' '}
          <code>curl https://example.com</code> មួយក្នុង container៖
        </p>
        <pre>
          <code>{TSHARK_OUTPUT}</code>
        </pre>
        <p>
          ខ្លឹមសារនៃការតភ្ជាប់ HTTPS ត្រូវបាន encrypt ប៉ុន្តែ DNS query និងឈ្មោះ server ក្នុង TLS handshake
          នៅតែមើលឃើញ។ នោះហើយជាមូលហេតុដែល DNS និង SNI logs មានប្រយោជន៍ខ្លាំងសម្រាប់អ្នកការពារ។
        </p>

        <h2>4. Flow data៖ NetFlow និង IPFIX</h2>
        <p>
          Routers, firewalls និងបណ្តាញ cloud អាចនាំចេញ record មួយក្នុងមួយការសន្ទនា ជំនួសឱ្យ packets ផ្ទាល់។
          IPFIX (RFC 7011) គឺជាទម្រង់ស្តង់ដាររបស់ NetFlow។ Record ធម្មតាមួយមាន៖ address និង port
          ប្រភព និងគោលដៅ, protocol, ពេលចាប់ផ្តើម និងបញ្ចប់, packets និង bytes ក្នុងទិសនីមួយៗ
          និង TCP flags ដែលបានឃើញ។
        </p>
        <ul>
          <li>Flows តូចល្មមអាចរក្សាទុកបានច្រើនខែ ដូច្នេះអ្នកអាចឆ្លើយថា &ldquo;តើ server នេះធ្លាប់និយាយជាមួយ address នោះទេ?&rdquo;</li>
          <li>វាដំណើរការសម្រាប់ចរាចរណ៍ដែលបាន encrypt ព្រោះវាមិនដែលត្រូវការខ្លឹមសារ។</li>
          <li>វាមិនអាចបង្ហាញថាគេបាននិយាយអ្វីទេ។ ផ្គូផ្គងវាជាមួយ protocol logs ឬ packet captures ខ្លីៗ ពេលអ្នកត្រូវការលម្អិត។</li>
          <li>នៅ AWS, Google Cloud និង Azure សូមបើក VPC ឬ virtual network flow logs សម្រាប់បណ្តាញ production។</li>
        </ul>

        <h2>5. IDS និង IPS</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>IDS (ការរកឃើញ)</th>
                <th>IPS (ការការពារ)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>ទីតាំង</td><td>នៅក្បែរចរាចរណ៍ លើច្បាប់ចម្លង (mirror port, TAP)</td><td>នៅក្នុងផ្លូវ; ចរាចរណ៍ហូរកាត់វា</td></tr>
              <tr><td>ពេលផ្គូផ្គង</td><td>បញ្ចេញ alert</td><td>អាចទម្លាក់ packet ឬ reset ការតភ្ជាប់</td></tr>
              <tr><td>ពេលវាខូច</td><td>ចរាចរណ៍នៅតែហូរ; អ្នកបាត់ការមើលឃើញ</td><td>ចរាចរណ៍អាចឈប់ លុះត្រាតែកំណត់ឱ្យ fail open</td></tr>
              <tr><td>False positive</td><td>Alert ដែលមនុស្សម្នាក់ត្រូវពិនិត្យ</td><td>អ្នកប្រើពិតត្រូវបានរារាំង</td></tr>
              <tr><td>ការចាប់ផ្តើមល្អបំផុត</td><td>ស្ទើរតែជានិច្ច៖ ដំណើរការជា IDS, tune រួចសម្រេចចិត្ត</td><td>តែសម្រាប់ rules ដែលអ្នកបាន tune និងទុកចិត្ត</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Suricata អាចធ្វើទាំងពីរ។ ដំណើរការវាក្នុង IDS mode ច្រើនសប្តាហ៍ជាមុន ស្វែងយល់ថា alerts
          ធម្មតាមើលទៅដូចម្តេចនៅលើបណ្តាញរបស់អ្នក ហើយទើបផ្លាស់ rules ដែលបាន tune ទៅ drop mode។
        </p>

        <h2>6. Suricata៖ ដំឡើង កំណត់ និងសាកល្បង</h2>
        <p>
          Suricata គឺជា IDS/IPS ឥតគិតថ្លៃ open source ពី OISF។ ស៊េរី stable បច្ចុប្បន្នគឺ 8.0។
          ដំឡើងវាពីប្រភព package ផ្លូវការ៖
        </p>
        <pre>
          <code>{SURICATA_INSTALL}</code>
        </pre>
        <p>
          បន្ទាប់មកប្រាប់វាថាបណ្តាញណាជារបស់អ្នក និង interface ណាដែលត្រូវមើល។ <code>HOME_NET</code>
          សំខាន់៖ rules ជាច្រើនធ្វើការតែសម្រាប់ចរាចរណ៍ដែលចូល ឬចេញពីវាប៉ុណ្ណោះ។
        </p>
        <pre>
          <code>{SURICATA_YAML}</code>
        </pre>
        <p>
          Rules មកពី <code>suricata-update</code>។ ដោយមិនចាំបាច់កំណត់អ្វីបន្ថែម វាទាញយក ET Open
          ដែលជា ruleset ឥតគិតថ្លៃរបស់ Emerging Threats៖
        </p>
        <pre>
          <code>{SURICATA_RULES}</code>
        </pre>
        <p>
          Rule មួយមាន header (action, protocol, ប្រភព, ទិស, គោលដៅ) និង options ក្នុងវង់ក្រចក។
          Rule នីមួយៗត្រូវការ <code>sid</code> តែមួយគត់; ប្រើ 1000000 ដល់ 1999999 សម្រាប់ rules
          ផ្ទាល់ខ្លួន។ Rule នេះ alert ពេល host មួយក្នុងបណ្តាញរបស់អ្នកស្នើសុំ path ដែលចាប់ផ្តើមដោយ{' '}
          <code>/uid/</code>៖
        </p>
        <pre>
          <code>{LOCAL_RULE}</code>
        </pre>
        <p>
          Alerts ទៅកាន់ <code>fast.log</code> (មួយបន្ទាត់ក្នុងមួយ alert) និង <code>eve.json</code>
          ដែលមាន JSON object មួយក្នុងមួយព្រឹត្តិការណ៍។ EVE ក៏កត់ត្រា flows, DNS, HTTP, TLS
          និងព្រឹត្តិការណ៍ឯកសារផងដែរ ដូច្នេះវាជាអ្វីដែលអ្នកផ្ញើទៅ SIEM។ Alert នេះ (បានកាត់ខ្លី)
          មកពីការសាកល្បងលើម៉ាស៊ីនផ្ទាល់ក្នុងលំហាត់ទី 2៖
        </p>
        <pre>
          <code>{EVE_ALERT}</code>
        </pre>
        <div className="doc__note">
          Suricata quickstart ណែនាំឱ្យសាកល្បងដោយ{' '}
          <code>curl http://testmynids.org/uid/index.html</code> ដែលធ្លាប់ផ្តល់អត្ថបទផ្គូផ្គង
          ET Open rule 2100498។ ក្នុងការពិនិត្យរបស់យើងនៅខែធ្នូ ឆ្នាំ 2026 domain នោះបង្ហាញតែទំព័រ
          &ldquo;for sale&rdquo; ប៉ុណ្ណោះ ដូច្នេះការសាកល្បងនេះលែងបង្ក alert ទៀតហើយ។ សូមប្រើការសាកល្បងលើ
          ម៉ាស៊ីនផ្ទាល់ទាំងស្រុងក្នុងលំហាត់ទី 2 ជំនួសវិញ; វាមិនពឹងលើគេហទំព័រខាងក្រៅណាមួយទេ។
        </div>

        <h2>7. Zeek៖ ចរាចរណ៍ជា logs</h2>
        <p>
          Zeek មិនមែនផ្តោតលើការបញ្ចេញ alerts ទេ។ វាសរសេរ logs ដែលមានរបៀប បំបែកដោយ tab (ឬ JSON)
          ដែលពិពណ៌នាគ្រប់អ្វីដែលវាបានឃើញ។ ក្រុមជាច្រើនដំណើរការ Zeek និង Suricata ទន្ទឹមគ្នា។
          Logs ដែលអ្នកនឹងប្រើញឹកញាប់បំផុត៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Log</th>
                <th>មួយបន្ទាត់ក្នុងមួយ</th>
                <th>រកមើល</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>conn.log</code></td><td>ការតភ្ជាប់ (TCP, UDP, ICMP)</td><td>គោលដៅថ្មី ports ចម្លែក ការតភ្ជាប់យូរ <code>orig_bytes</code> ធំ (uploads) និង states បរាជ័យច្រើនដូចជា <code>S0</code> ឬ <code>REJ</code></td></tr>
              <tr><td><code>dns.log</code></td><td>DNS query និងចម្លើយ</td><td>ឈ្មោះកម្រ ឬមើលទៅចៃដន្យ ចម្លើយ <code>NXDOMAIN</code> ច្រើន subdomains វែងខ្លាំង hosts ដែលប្រើ DNS server មិនរំពឹងទុក</td></tr>
              <tr><td><code>http.log</code></td><td>HTTP request ដែលមិនបាន encrypt</td><td>ការទាញយកឯកសារដំណើរការ (executables) user agents ចម្លែក requests ទៅ IP addresses ផ្ទាល់</td></tr>
              <tr><td><code>ssl.log</code></td><td>TLS handshake</td><td>ឈ្មោះ server ដែលអ្នកមិនស្គាល់ TLS versions ចាស់ handshakes បរាជ័យ certificates ដែល self-signed</td></tr>
              <tr><td><code>notice.log</code></td><td>អ្វីមួយដែល Zeek scripts បានសម្គាល់</td><td>Scans បញ្ហា certificate និងការប៉ះ policy</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Zeek អាចអានឯកសារ capture ក៏ដូចជា interface ផ្ទាល់ ដែលធ្វើឱ្យងាយស្រួលរៀនលើចរាចរណ៍ផ្ទាល់ខ្លួន៖
        </p>
        <pre>
          <code>{ZEEK_RUN}</code>
        </pre>
        <p>Output ពិតពី Zeek 9.0.2 លើ capture នៃ HTTPS request មួយ៖</p>
        <pre>
          <code>{ZEEK_OUTPUT}</code>
        </pre>
        <p>
          <code>SF</code> មានន័យថាការតភ្ជាប់បានបើក និងបិទធម្មតា។ ខ្លឹមសារ HTTPS មិនអាចមើលឃើញទេ
          ប៉ុន្តែចម្លើយ DNS និងឈ្មោះ TLS server ប្រាប់អ្នកយ៉ាងច្បាស់ថា host បានទៅណា។
        </p>

        <h2>8. លំនាំដែលគួរពិនិត្យឱ្យដិតដល់</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>លំនាំ</th>
                <th>ហេតុអ្វីវាសំខាន់</th>
                <th>កន្លែងដែលអ្នកឃើញវា</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Beaconing៖ host មួយទាក់ទងគោលដៅដដែលតាមចន្លោះពេលទៀងទាត់ខ្លាំង ជាមួយទំហំស្រដៀងគ្នា</td><td>Malware ជាញឹកញាប់រាយការណ៍ទៅអ្នកបញ្ជារបស់វាតាមម៉ោងកំណត់</td><td>conn.log, flow records</td></tr>
              <tr><td>Server មួយបង្កើតការតភ្ជាប់ចេញថ្មីដែលវាមិនដែលធ្វើពីមុន ឬលើ ports ថ្មី</td><td>ធម្មតា servers មានសំណុំគោលដៅតូច និងនឹងនរ</td><td>Flows ធៀបនឹង baseline</td></tr>
              <tr><td>DNS សម្រាប់ domains កម្រ ថ្មី ឬមើលទៅចៃដន្យ; subdomains វែងខ្លាំង</td><td>Command-and-control និង DNS tunnelling</td><td>dns.log, DNS resolver logs</td></tr>
              <tr><td>Uploads ធំៗ ជាពិសេសពេលយប់ ឬទៅសេវាផ្ទុក និងចែករំលែកឯកសារ</td><td>ការលួចទិន្នន័យ (exfiltration) គឺជាចរាចរណ៍ចេញ</td><td><code>orig_bytes</code> ក្នុង conn.log, flows</td></tr>
              <tr><td>ប្រភពមួយសាកល្បង ports ច្រើន ឬ hosts ច្រើន</td><td>Scanning ជាញឹកញាប់ជាជំហានដំបូងនៃការវាយប្រហារ ឬ worm</td><td>ចំនួន SYN, Zeek notices, Suricata alerts</td></tr>
              <tr><td>Hosts ខាងក្នុងនិយាយគ្នាលើ admin ports (SMB, RDP, SSH, WinRM)</td><td>Lateral movement បន្ទាប់ពីម៉ាស៊ីនមួយត្រូវបានគេកាន់កាប់</td><td>Flows ខាងក្នុង, conn.log</td></tr>
              <tr><td>ចរាចរណ៍ទៅ addresses ឬ domains ដែលគេស្គាល់ថាអាក្រក់</td><td>ផ្គូផ្គងនឹង threat intelligence</td><td>Suricata alerts, ការស្វែងរកក្នុង SIEM</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          គ្មានលំនាំណាមួយតែឯងបញ្ជាក់ពីការវាយប្រហារទេ។ Software updates ក៏ beacon ដែរ ហើយ backups
          គឺជា uploads ធំៗ។ ស្គាល់អ្វីដែលធម្មតាសម្រាប់ប្រព័ន្ធនីមួយៗ ហើយផ្ញើ logs ទៅកន្លែងកណ្តាល
          ដែលអ្នកអាចប្រៀបធៀប និង alert បាន។ សូមមើល{' '}
          <Link to="/docs/secops-logging">Security Logging and SIEM</Link>{' '}
          សម្រាប់ផ្នែកនោះ និង{' '}
          <Link to="/docs/ddos-detection">ការរកឃើញការវាយប្រហារ DDoS</Link> សម្រាប់ការជន់លិចចរាចរណ៍។
        </p>

        <h2>9. ការដំណើរការ sensor ឱ្យបានល្អ</h2>
        <ul>
          <li>ធ្វើបច្ចុប្បន្នភាព rules ជារៀងរាល់ថ្ងៃដោយ <code>suricata-update</code> (systemd timer ឬ cron job)។</li>
          <li>ត្រួតពិនិត្យ sensor ខ្លួនឯង៖ packets ដែលធ្លាក់ក្នុង Suricata stats (<code>capture.kernel_drops</code>) មានន័យថាអ្នកកំពុងខកខានចរាចរណ៍។</li>
          <li>បិទ ឬដាក់ threshold លើ rules ដែល fire ឥតឈប់លើចរាចរណ៍ល្អដែលគេស្គាល់ ហើយកត់ត្រាហេតុផល។</li>
          <li>ការពារ sensor៖ វាមើលឃើញគ្រប់យ៉ាង ដូច្នេះកំណត់អ្នកដែលអាច log in និងកន្លែងដែល logs របស់វាទៅ។</li>
          <li>ចងចាំ TLS៖ ខ្លឹមសារភាគច្រើនត្រូវបាន encrypt។ Metadata (DNS, SNI, flows, ព័ត៌មាន certificate) នៅតែមានតម្លៃខ្លាំង។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>អ្នកមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរសម្រាប់គ្រប់បណ្តាញដែលអ្នកត្រួតពិនិត្យ ហើយឯកសារ capture ត្រូវបានចាត់ទុកជាទិន្នន័យរសើប។</li>
          <li>Flow logs ត្រូវបានបើកសម្រាប់បណ្តាញ production ហើយរក្សាទុកយូរល្មមអាចមើលថយក្រោយបានច្រើនសប្តាហ៍ ឬច្រើនខែ។</li>
          <li>អ្នកអាចចាប់ packet capture ខ្លីមួយពេលត្រូវការ ជាមួយ filter ទៅកាន់ឯកសារ។</li>
          <li>IDS (Suricata) ដំណើរការក្នុង detection mode ដោយ <code>HOME_NET</code> ត្រូវបានកំណត់ត្រឹមត្រូវ។</li>
          <li>Rules ធ្វើបច្ចុប្បន្នភាពដោយស្វ័យប្រវត្តិ ហើយ local rules ប្រើ sids ចាប់ពី 1000000។</li>
          <li>EVE JSON ឬ Zeek logs ត្រូវបានផ្ញើទៅប្រព័ន្ធ log កណ្តាល។</li>
          <li>អ្នកស្គាល់គោលដៅធម្មតារបស់ servers អ្នក ហើយ alerts fire ពេលមានគោលដៅថ្មី។</li>
          <li>Packets ដែលធ្លាក់របស់ sensor ត្រូវបានត្រួតពិនិត្យ។</li>
        </ul>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.km}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
  },
}
