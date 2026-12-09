import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { networkBasicsLearn as learn } from './networkBasicsLearn'

const HANDSHAKE = `Client                                   Server (port 443)
  | ---- SYN  (seq=x) ---------------------> |   "I want to talk"
  | <--- SYN-ACK (seq=y, ack=x+1) ---------- |   "OK, I am listening"
  | ---- ACK (ack=y+1) --------------------> |   connection open
  | ==== data (TLS, HTTP...) ==============> |
  | ---- FIN -----------------------------> |   closing
  | <--- FIN/ACK --------------------------- |`

const IP_OUTPUT = `$ ip -brief address
lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0@if7220      UP             172.17.0.2/16

$ ip route
default via 172.17.0.1 dev eth0
172.17.0.0/16 dev eth0 proto kernel scope link src 172.17.0.2`

const SS_OUTPUT = `$ sudo ss -tulpn
Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
tcp   LISTEN 0      511          0.0.0.0:80        0.0.0.0:*    users:(("nginx",pid=3772,fd=5))
tcp   LISTEN 0      511          0.0.0.0:6379      0.0.0.0:*    users:(("redis-server",pid=3783,fd=8))
tcp   LISTEN 0      511             [::]:80           [::]:*    users:(("nginx",pid=3772,fd=6))
tcp   LISTEN 0      511             [::]:6379         [::]:*    users:(("redis-server",pid=3783,fd=9))`

const MAC_WIN = `# macOS
ifconfig                                  # addresses
netstat -rn                               # routes
sudo lsof -iTCP -sTCP:LISTEN -nP          # listening TCP ports

# Windows (PowerShell)
Get-NetIPAddress | Format-Table IPAddress, InterfaceAlias
Get-NetRoute -DestinationPrefix 0.0.0.0/0
Get-NetTCPConnection -State Listen`

const DIG_OUTPUT = `$ dig +short example.com A
172.66.147.243
104.20.23.154

$ dig example.com
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 53416
;; flags: qr rd ra; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 0

;; QUESTION SECTION:
;example.com.			IN	A

;; ANSWER SECTION:
example.com.		75	IN	A	172.66.147.243
example.com.		75	IN	A	104.20.23.154

;; Query time: 4 msec
;; SERVER: 192.168.65.7#53(192.168.65.7) (UDP)`

const TRACEROUTE = `$ traceroute -n example.com
 1  192.168.1.1     1.2 ms    1.0 ms    1.1 ms     <- your home router
 2  100.64.0.1      6.8 ms    7.1 ms    6.5 ms     <- your ISP (carrier-grade NAT)
 3  203.0.113.9     9.4 ms    9.0 ms    9.8 ms
 4  * * *                                          <- a router that does not answer
 5  104.20.23.154  24.6 ms   24.1 ms   24.9 ms     <- destination`

const CURL_OUTPUT = `$ curl -sv -o /dev/null http://localhost/
* Host localhost:80 was resolved.
* IPv6: ::1
* IPv4: 127.0.0.1
*   Trying [::1]:80...
* Connected to localhost (::1) port 80
> GET / HTTP/1.1
> Host: localhost
> User-Agent: curl/8.14.1
> Accept: */*
>
< HTTP/1.1 200 OK
< Server: nginx
< Content-Type: text/html
< Content-Length: 615`

const NMAP_CMDS = `# Your own machine
nmap localhost                    # the 1,000 most common TCP ports
nmap -sV localhost                # also guess the software and version
nmap -p- -sV localhost            # all 65,535 TCP ports (slower)

# Your own home or lab network, with permission from whoever owns it
nmap -sn 192.168.1.0/24           # which hosts are up (no port scan)
nmap -sV 192.168.1.20             # services on one of your devices`

const NMAP_OUTPUT = `$ nmap -sV localhost
PORT   STATE SERVICE VERSION
80/tcp open  http    nginx

$ nmap -p- -sV localhost
PORT     STATE SERVICE VERSION
80/tcp   open  http    nginx
6379/tcp open  redis   Redis key-value store 8.0.2`

const references = [
  { href: 'https://www.rfc-editor.org/rfc/rfc1918', en: 'RFC 1918: private IPv4 addresses', km: 'RFC 1918: អាសយដ្ឋាន IPv4 ឯកជន' },
  { href: 'https://www.rfc-editor.org/rfc/rfc6890', en: 'RFC 6890: special-purpose IP address registries', km: 'RFC 6890: បញ្ជីអាសយដ្ឋាន IP សម្រាប់គោលបំណងពិសេស' },
  { href: 'https://www.rfc-editor.org/rfc/rfc4291', en: 'RFC 4291: IPv6 addressing architecture', km: 'RFC 4291: ស្ថាបត្យកម្មអាសយដ្ឋាន IPv6' },
  { href: 'https://www.rfc-editor.org/rfc/rfc4193', en: 'RFC 4193: unique local IPv6 addresses', km: 'RFC 4193: អាសយដ្ឋាន IPv6 unique local' },
  { href: 'https://www.rfc-editor.org/rfc/rfc9293', en: 'RFC 9293: TCP', km: 'RFC 9293: TCP' },
  { href: 'https://www.rfc-editor.org/rfc/rfc768', en: 'RFC 768: UDP', km: 'RFC 768: UDP' },
  { href: 'https://www.rfc-editor.org/rfc/rfc792', en: 'RFC 792: ICMP', km: 'RFC 792: ICMP' },
  { href: 'https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml', en: 'IANA port number registry', km: 'បញ្ជីលេខ port របស់ IANA' },
  { href: 'https://man7.org/linux/man-pages/man8/ip.8.html', en: 'ip(8) manual', km: 'សៀវភៅណែនាំ ip(8)' },
  { href: 'https://man7.org/linux/man-pages/man8/ss.8.html', en: 'ss(8) manual', km: 'សៀវភៅណែនាំ ss(8)' },
  { href: 'https://bind9.readthedocs.io/en/latest/manpages.html', en: 'BIND 9 manual pages (dig)', km: 'សៀវភៅណែនាំ BIND 9 (dig)' },
  { href: 'https://curl.se/docs/manpage.html', en: 'curl manual', km: 'សៀវភៅណែនាំ curl' },
  { href: 'https://nmap.org/book/man.html', en: 'Nmap reference guide', km: 'មគ្គុទ្ទេសក៍ Nmap' },
  { href: 'https://nmap.org/book/legal-issues.html', en: 'Nmap: legal issues', km: 'Nmap: បញ្ហាច្បាប់' },
  { href: 'https://redis.io/docs/latest/operate/oss_and_stack/management/security/', en: 'Redis security', km: 'សុវត្ថិភាព Redis' },
  { href: 'https://www.cisa.gov/news-events/news/understanding-firewalls-home-and-small-office-use', en: 'CISA: firewalls for home and small office', km: 'CISA: firewalls សម្រាប់ផ្ទះ និងការិយាល័យតូច' },
]

export const networkBasicsDoc: Doc = {
  id: 'doc-network-basics',
  slug: 'network-basics',
  title: {
    en: 'Networking Basics for Security',
    km: 'មូលដ្ឋានបណ្តាញសម្រាប់សុវត្ថិភាព',
  },
  categoryId: 'network-security',
  body: {
    en: (
      <>
        <p className="doc__lede">
          You cannot defend a network you do not understand. This page covers
          the parts of networking that matter most for security: the layers,
          IP addresses and ranges, TCP, UDP and ICMP, ports, and the local
          services every network relies on. Then it shows how to look at your
          own machine and scan your own systems, with real output from a test
          container.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Only scan and probe devices you own, or that you have written
          permission to test. Scanning other people&apos;s systems can break
          the law and your provider&apos;s terms, even when nothing is damaged.
        </div>

        <h2>1. The layers, from a defender&apos;s view</h2>
        <p>
          The OSI model has seven layers; the TCP/IP model that the internet
          actually uses folds them into four. Each layer has its own attacks
          and its own defenses.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>OSI layer</th>
                <th>TCP/IP layer</th>
                <th>Examples</th>
                <th>Typical attacks</th>
                <th>Typical defenses</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>7 Application (and 6, 5)</td>
                <td>Application</td>
                <td>HTTP, DNS, SMTP, SSH, TLS</td>
                <td>Injection, credential stuffing, HTTP floods</td>
                <td>Secure code, WAF, rate limits, authentication</td>
              </tr>
              <tr>
                <td>4 Transport</td>
                <td>Transport</td>
                <td>TCP, UDP</td>
                <td>SYN floods, port scans, UDP amplification</td>
                <td>Firewalls, SYN cookies, closing unused ports</td>
              </tr>
              <tr>
                <td>3 Network</td>
                <td>Internet</td>
                <td>IPv4, IPv6, ICMP</td>
                <td>IP spoofing, volumetric floods, route hijacking</td>
                <td>Ingress filtering, segmentation, upstream DDoS protection</td>
              </tr>
              <tr>
                <td>2 Data link</td>
                <td rowSpan={2}>Link</td>
                <td>Ethernet, Wi-Fi, ARP</td>
                <td>ARP spoofing, rogue access points, MAC flooding</td>
                <td>WPA3, switch port security, Dynamic ARP Inspection</td>
              </tr>
              <tr>
                <td>1 Physical</td>
                <td>Cables, radio</td>
                <td>Tapping, plugging into an open port, jamming</td>
                <td>Locked rooms, disabled unused wall ports</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The DDoS series shows how attacks target different layers:{' '}
          <Link to="/docs/ddos-fundamentals">DDoS Fundamentals</Link>.
        </p>

        <h2>2. IP addresses and ranges</h2>
        <p>
          An IPv4 address is four numbers from 0 to 255, such as{' '}
          <code>192.168.1.20</code>. CIDR notation writes a range as an
          address plus the number of fixed leading bits:{' '}
          <code>192.168.1.0/24</code> fixes the first 24 bits, leaving 8 bits,
          so 256 addresses.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>CIDR</th>
                <th>Addresses</th>
                <th>Typical use</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>/32</td><td>1</td><td>One host, for example in a firewall rule</td></tr>
              <tr><td>/24</td><td>256</td><td>A home or office network</td></tr>
              <tr><td>/16</td><td>65,536</td><td>A cloud VPC or a Docker network</td></tr>
              <tr><td>/8</td><td>16,777,216</td><td>A very large private network</td></tr>
            </tbody>
          </table>
        </div>
        <p>Some ranges are reserved and never routed on the public internet:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Range</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code></td><td>Private networks (RFC 1918). <code>172.16.0.0/12</code> runs from 172.16.0.0 to 172.31.255.255.</td></tr>
              <tr><td><code>127.0.0.0/8</code></td><td>Loopback: this machine only.</td></tr>
              <tr><td><code>169.254.0.0/16</code></td><td>Link-local: a device gives itself one when DHCP fails. Cloud metadata services also live at <code>169.254.169.254</code>.</td></tr>
              <tr><td><code>100.64.0.0/10</code></td><td>Shared space for carrier-grade NAT at ISPs (RFC 6598).</td></tr>
              <tr><td><code>192.0.2.0/24</code>, <code>198.51.100.0/24</code>, <code>203.0.113.0/24</code></td><td>Reserved for documentation and examples.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>NAT is not a firewall.</strong> A home router translates
          many private addresses to one public one, so unsolicited inbound IPv4
          traffic has nowhere to go. That is a side effect, not a policy: port
          forwarding and UPnP open holes on purpose, and a device can still
          reach out to anything.
        </p>
        <p>
          <strong>IPv6 changes the picture.</strong> IPv6 devices usually get
          global addresses that can be reached directly, with no NAT. A real
          firewall that blocks unsolicited inbound traffic is required. Useful
          ranges: <code>::1</code> is loopback, <code>fe80::/10</code> is
          link-local, and <code>fc00::/7</code> (in practice <code>fd00::/8</code>)
          is for private unique local addresses. When you write firewall rules,
          write them for IPv4 and IPv6.
        </p>

        <h2>3. TCP, UDP and ICMP</h2>
        <p>
          <strong>TCP</strong> is reliable and ordered. A connection starts
          with a three-way handshake:
        </p>
        <pre>
          <code>{HANDSHAKE}</code>
        </pre>
        <p>
          Because the server must answer the SYN before any data flows, a TCP
          client cannot easily fake its address. Attackers instead send floods
          of SYNs and never finish, which is what SYN cookies defend against.
        </p>
        <p>
          <strong>UDP</strong> has no handshake: one packet in, one packet out.
          It is fast and used by DNS, video calls, games, QUIC (HTTP/3) and
          WireGuard. With no handshake the source address can be forged, which
          is how reflection and amplification attacks work.
        </p>
        <p>
          <strong>ICMP</strong> carries control messages such as ping and
          &quot;destination unreachable&quot;. Do not block all ICMP: path MTU
          discovery needs &quot;fragmentation needed&quot; (IPv4) and
          &quot;packet too big&quot; (IPv6) messages, and IPv6 cannot work
          without ICMPv6. Rate-limit it instead.
        </p>

        <h2>4. Ports, and which ones must stay private</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Port</th>
                <th>Service</th>
                <th>Open to the internet?</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>22/tcp</td><td>SSH</td><td>Only if needed; keys only, or better, reach it through a VPN.</td></tr>
              <tr><td>25/tcp</td><td>SMTP between mail servers</td><td>Only on a mail server.</td></tr>
              <tr><td>53/udp, 53/tcp</td><td>DNS</td><td>Only on an authoritative DNS server. Never run an open resolver.</td></tr>
              <tr><td>80/tcp, 443/tcp, 443/udp</td><td>HTTP, HTTPS, HTTP/3</td><td>Yes, on web servers. Redirect 80 to 443.</td></tr>
              <tr><td>3389/tcp</td><td>Windows Remote Desktop</td><td><strong>No.</strong> A frequent ransomware entry point. Use a VPN.</td></tr>
              <tr><td>3306/tcp, 5432/tcp, 1433/tcp, 27017/tcp</td><td>MySQL, PostgreSQL, SQL Server, MongoDB</td><td><strong>No.</strong> Only from the app servers, on a private network.</td></tr>
              <tr><td>6379/tcp, 11211</td><td>Redis, Memcached</td><td><strong>No.</strong> Exposed Memcached on UDP was used for some of the largest amplification attacks on record.</td></tr>
              <tr><td>9200/tcp</td><td>Elasticsearch / OpenSearch</td><td><strong>No.</strong> Exposed clusters are a common cause of data leaks.</td></tr>
              <tr><td>2375/tcp</td><td>Docker API without TLS</td><td><strong>Never.</strong> It gives root on the host.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Every open port is part of your attack surface. The best port is a
          closed one; the next best is one only reachable from where it is
          needed.
        </p>

        <h2>5. ARP, DHCP and DNS on the local network</h2>
        <ul>
          <li>
            <strong>ARP</strong> maps an IP address to a hardware (MAC)
            address on the local network. It has no authentication, so a
            device on the same network can claim to be the router (ARP
            spoofing) and read traffic. Defenses: HTTPS everywhere, separate
            guest networks, and Dynamic ARP Inspection on managed switches.
          </li>
          <li>
            <strong>DHCP</strong> hands out addresses, the router and DNS
            servers. A rogue DHCP server can point everyone at a malicious DNS
            server. Defense: DHCP snooping on managed switches.
          </li>
          <li>
            <strong>DNS</strong> turns names into addresses. Whoever controls
            your DNS answers can send you to the wrong place. HTTPS
            certificates still protect you from impostor websites, and
            encrypted DNS (DNS over HTTPS or TLS) hides your lookups from the
            local network.
          </li>
        </ul>

        <h2>6. Look at your own machine</h2>
        <p>
          These commands only read information; they are safe to run. The
          output below comes from a Debian test container running nginx and
          Redis:
        </p>
        <pre>
          <code>{IP_OUTPUT}</code>
        </pre>
        <p>
          <code>ip -brief address</code> lists the interfaces and their
          addresses. <code>ip route</code> shows the default gateway: all
          traffic for other networks goes to <code>172.17.0.1</code>.
        </p>
        <pre>
          <code>{SS_OUTPUT}</code>
        </pre>
        <p>
          <code>ss -tulpn</code> shows every listening TCP and UDP port and the
          program behind it. Look at the local address: <code>0.0.0.0</code>{' '}
          and <code>[::]</code> mean all interfaces. Here Redis is reachable
          from the whole network, which is almost never what you want.
        </p>
        <p>On macOS and Windows:</p>
        <pre>
          <code>{MAC_WIN}</code>
        </pre>

        <h2>7. Follow a request across the network</h2>
        <p><code>dig</code> asks DNS for a name and shows which server answered:</p>
        <pre>
          <code>{DIG_OUTPUT}</code>
        </pre>
        <p>
          <code>traceroute</code> lists the routers between you and a host.
          This is an example with documentation addresses; yours will differ:
        </p>
        <pre>
          <code>{TRACEROUTE}</code>
        </pre>
        <p>
          <code>curl -v</code> shows each step of an HTTP request: name
          resolution, the connection, the request headers and the response
          headers:
        </p>
        <pre>
          <code>{CURL_OUTPUT}</code>
        </pre>
        <p>
          For HTTPS, <code>curl -v https://...</code> also shows the TLS
          version and certificate. See{' '}
          <Link to="/docs/security-https-headers">HTTPS, TLS and Security Headers</Link>.
        </p>

        <h2>8. Scan your own systems with nmap</h2>
        <p>
          A port scan shows you what an attacker would see. Run it against
          your own machines, your own lab, or networks where the owner has
          given you written permission.
        </p>
        <pre>
          <code>{NMAP_CMDS}</code>
        </pre>
        <p>Real output from the same test container:</p>
        <pre>
          <code>{NMAP_OUTPUT}</code>
        </pre>
        <p>
          The default scan checks only the 1,000 most common ports, and it did
          not report Redis on 6379. The full scan with <code>-p-</code> found
          it. Lessons: scan all ports when you audit, and compare the result
          with the list of services you expect. Anything unexpected is either
          removed, bound to <code>127.0.0.1</code>, or blocked by a firewall.
          The next step is{' '}
          <Link to="/docs/security-server-hardening">Linux Server Hardening</Link>.
        </p>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>I can explain which layer an attack targets and which defense belongs there.</li>
          <li>I know my networks&apos; address ranges and which are private.</li>
          <li>I do not rely on NAT as a firewall, and my firewall rules cover IPv6.</li>
          <li>Databases, caches, remote desktop and the Docker API are never internet-facing.</li>
          <li>Services that only the machine needs listen on <code>127.0.0.1</code>.</li>
          <li>ICMP is rate-limited, not blocked completely.</li>
          <li>I have listed every listening port on my servers with <code>ss -tulpn</code> and can explain each one.</li>
          <li>I scan only systems I own or have written permission to test, and I scan all ports.</li>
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
          អ្នកមិនអាចការពារបណ្តាញដែលអ្នកមិនយល់បានទេ។ ទំព័រនេះពន្យល់ផ្នែកនៃបណ្តាញដែលសំខាន់បំផុតសម្រាប់សុវត្ថិភាព៖
          ស្រទាប់ អាសយដ្ឋាន IP និងជួររបស់វា TCP, UDP និង ICMP ports និងសេវាក្នុងតំបន់ដែលគ្រប់បណ្តាញពឹងផ្អែក។
          បន្ទាប់មកវាបង្ហាញរបៀបមើលម៉ាស៊ីនផ្ទាល់ខ្លួន និង scan ប្រព័ន្ធផ្ទាល់ខ្លួន ជាមួយលទ្ធផលពិតពី test container មួយ។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          Scan និងសាកល្បងតែឧបករណ៍ដែលអ្នកជាម្ចាស់ ឬដែលអ្នកមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរឱ្យធ្វើតេស្តប៉ុណ្ណោះ។
          ការ scan ប្រព័ន្ធរបស់អ្នកដទៃ អាចល្មើសច្បាប់ និងលក្ខខណ្ឌរបស់អ្នកផ្តល់សេវា ទោះបីគ្មានអ្វីខូចខាតក៏ដោយ។
        </div>

        <h2>1. ស្រទាប់ទាំងឡាយ តាមទស្សនៈអ្នកការពារ</h2>
        <p>
          គំរូ OSI មានប្រាំពីរស្រទាប់។ គំរូ TCP/IP ដែល internet ប្រើពិតប្រាកដ បង្រួមវាមកត្រឹមបួន។
          ស្រទាប់នីមួយៗមានការវាយប្រហារ និងការការពាររៀងៗខ្លួន។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ស្រទាប់ OSI</th>
                <th>ស្រទាប់ TCP/IP</th>
                <th>ឧទាហរណ៍</th>
                <th>ការវាយប្រហារទូទៅ</th>
                <th>ការការពារទូទៅ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>7 Application (និង 6, 5)</td>
                <td>Application</td>
                <td>HTTP, DNS, SMTP, SSH, TLS</td>
                <td>Injection, credential stuffing, HTTP floods</td>
                <td>កូដមានសុវត្ថិភាព WAF, rate limits, ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណ</td>
              </tr>
              <tr>
                <td>4 Transport</td>
                <td>Transport</td>
                <td>TCP, UDP</td>
                <td>SYN floods, port scans, UDP amplification</td>
                <td>Firewalls, SYN cookies, បិទ ports ដែលមិនប្រើ</td>
              </tr>
              <tr>
                <td>3 Network</td>
                <td>Internet</td>
                <td>IPv4, IPv6, ICMP</td>
                <td>IP spoofing, volumetric floods, ការលួចផ្លូវ (route hijacking)</td>
                <td>Ingress filtering, ការបែងចែកបណ្តាញ, ការការពារ DDoS ពីខាងលើ</td>
              </tr>
              <tr>
                <td>2 Data link</td>
                <td rowSpan={2}>Link</td>
                <td>Ethernet, Wi-Fi, ARP</td>
                <td>ARP spoofing, access points ក្លែងក្លាយ, MAC flooding</td>
                <td>WPA3, port security លើ switch, Dynamic ARP Inspection</td>
              </tr>
              <tr>
                <td>1 Physical</td>
                <td>ខ្សែ រលកវិទ្យុ</td>
                <td>ការលួចភ្ជាប់ខ្សែ ការដោតចូល port ទំនេរ ការរំខានរលក</td>
                <td>បន្ទប់ចាក់សោ បិទ ports ជញ្ជាំងដែលមិនប្រើ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ស៊េរី DDoS បង្ហាញពីរបៀបដែលការវាយប្រហារផ្តោតលើស្រទាប់ផ្សេងៗ៖{' '}
          <Link to="/docs/ddos-fundamentals">DDoS Fundamentals</Link>។
        </p>

        <h2>2. អាសយដ្ឋាន IP និងជួរ</h2>
        <p>
          អាសយដ្ឋាន IPv4 គឺជាលេខបួនពី 0 ដល់ 255 ដូចជា <code>192.168.1.20</code>។ ការសរសេរ CIDR
          សរសេរជួរមួយជាអាសយដ្ឋាន បូកនឹងចំនួន bits ខាងមុខដែលថេរ៖ <code>192.168.1.0/24</code> កំណត់ 24 bits ដំបូង
          ទុក 8 bits ដូច្នេះមានអាសយដ្ឋាន 256។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>CIDR</th>
                <th>ចំនួនអាសយដ្ឋាន</th>
                <th>ការប្រើប្រាស់ទូទៅ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>/32</td><td>1</td><td>Host មួយ ឧទាហរណ៍ក្នុងច្បាប់ firewall</td></tr>
              <tr><td>/24</td><td>256</td><td>បណ្តាញនៅផ្ទះ ឬការិយាល័យ</td></tr>
              <tr><td>/16</td><td>65,536</td><td>Cloud VPC ឬបណ្តាញ Docker</td></tr>
              <tr><td>/8</td><td>16,777,216</td><td>បណ្តាញឯកជនធំខ្លាំង</td></tr>
            </tbody>
          </table>
        </div>
        <p>ជួរខ្លះត្រូវបានបម្រុងទុក ហើយមិនដែលត្រូវបាន route នៅលើ internet សាធារណៈទេ៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ជួរ</th>
                <th>អត្ថន័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code></td><td>បណ្តាញឯកជន (RFC 1918)។ <code>172.16.0.0/12</code> ចាប់ពី 172.16.0.0 ដល់ 172.31.255.255។</td></tr>
              <tr><td><code>127.0.0.0/8</code></td><td>Loopback៖ សម្រាប់តែម៉ាស៊ីននេះប៉ុណ្ណោះ។</td></tr>
              <tr><td><code>169.254.0.0/16</code></td><td>Link-local៖ ឧបករណ៍ផ្តល់មួយដល់ខ្លួនឯង ពេល DHCP បរាជ័យ។ សេវា metadata របស់ cloud ក៏នៅ <code>169.254.169.254</code> ដែរ។</td></tr>
              <tr><td><code>100.64.0.0/10</code></td><td>ជួរចែករំលែកសម្រាប់ carrier-grade NAT នៅ ISPs (RFC 6598)។</td></tr>
              <tr><td><code>192.0.2.0/24</code>, <code>198.51.100.0/24</code>, <code>203.0.113.0/24</code></td><td>បម្រុងទុកសម្រាប់ឯកសារ និងឧទាហរណ៍។</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>NAT មិនមែនជា firewall ទេ។</strong> Router នៅផ្ទះបកប្រែអាសយដ្ឋានឯកជនជាច្រើន ទៅជាអាសយដ្ឋានសាធារណៈមួយ
          ដូច្នេះចរាចរ IPv4 ដែលចូលមកដោយមិនបានស្នើ គ្មានកន្លែងទៅ។ នោះជាផលរំខាន មិនមែនជាគោលការណ៍ទេ៖ port forwarding
          និង UPnP បើកចន្លោះដោយចេតនា ហើយឧបករណ៍នៅតែអាចភ្ជាប់ចេញទៅកន្លែងណាក៏បាន។
        </p>
        <p>
          <strong>IPv6 ផ្លាស់ប្តូររូបភាព។</strong> ឧបករណ៍ IPv6 ជាធម្មតាទទួលបានអាសយដ្ឋានសកល ដែលអាចចូលដល់ដោយផ្ទាល់
          ដោយគ្មាន NAT។ ត្រូវការ firewall ពិតប្រាកដដែលរារាំងចរាចរចូលដែលមិនបានស្នើ។ ជួរដែលមានប្រយោជន៍៖ <code>::1</code>{' '}
          ជា loopback, <code>fe80::/10</code> ជា link-local ហើយ <code>fc00::/7</code> (ក្នុងការអនុវត្តគឺ{' '}
          <code>fd00::/8</code>) សម្រាប់អាសយដ្ឋាន unique local ឯកជន។ ពេលសរសេរច្បាប់ firewall សូមសរសេរសម្រាប់ទាំង IPv4 និង IPv6។
        </p>

        <h2>3. TCP, UDP និង ICMP</h2>
        <p>
          <strong>TCP</strong> គួរឱ្យទុកចិត្ត ហើយមានលំដាប់។ ការតភ្ជាប់មួយចាប់ផ្តើមដោយ handshake បីជំហាន៖
        </p>
        <pre>
          <code>{HANDSHAKE}</code>
        </pre>
        <p>
          ដោយសារ server ត្រូវឆ្លើយ SYN មុនពេលទិន្នន័យណាមួយហូរ client TCP មិនអាចក្លែងអាសយដ្ឋានរបស់ខ្លួនបានងាយៗទេ។
          ផ្ទុយទៅវិញ អ្នកវាយប្រហារផ្ញើ SYNs ជាច្រើនហើយមិនបញ្ចប់ ដែលជាអ្វីដែល SYN cookies ការពារ។
        </p>
        <p>
          <strong>UDP</strong> គ្មាន handshake ទេ៖ packet មួយចូល packet មួយចេញ។ វាលឿន ហើយត្រូវបានប្រើដោយ DNS
          ការហៅវីដេអូ ហ្គេម QUIC (HTTP/3) និង WireGuard។ ដោយគ្មាន handshake អាសយដ្ឋានប្រភពអាចត្រូវក្លែងបាន
          ដែលនេះជារបៀបដែលការវាយប្រហារ reflection និង amplification ដំណើរការ។
        </p>
        <p>
          <strong>ICMP</strong> ដឹកសារត្រួតពិនិត្យ ដូចជា ping និង &quot;destination unreachable&quot;។ កុំរារាំង ICMP
          ទាំងអស់៖ path MTU discovery ត្រូវការសារ &quot;fragmentation needed&quot; (IPv4) និង &quot;packet too big&quot; (IPv6)
          ហើយ IPv6 មិនអាចដំណើរការដោយគ្មាន ICMPv6 បានទេ។ ចូរកំណត់អត្រា (rate-limit) វាជំនួសវិញ។
        </p>

        <h2>4. Ports និងមួយណាដែលត្រូវរក្សាឯកជន</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Port</th>
                <th>សេវា</th>
                <th>បើកទៅ internet?</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>22/tcp</td><td>SSH</td><td>តែពេលចាំបាច់ ប្រើតែ keys ឬល្អជាងនេះ ចូលតាម VPN។</td></tr>
              <tr><td>25/tcp</td><td>SMTP រវាង mail servers</td><td>តែនៅលើ mail server ប៉ុណ្ណោះ។</td></tr>
              <tr><td>53/udp, 53/tcp</td><td>DNS</td><td>តែនៅលើ DNS server authoritative ប៉ុណ្ណោះ។ កុំដំណើរការ open resolver។</td></tr>
              <tr><td>80/tcp, 443/tcp, 443/udp</td><td>HTTP, HTTPS, HTTP/3</td><td>បាទ/ចាស នៅលើ web servers។ Redirect 80 ទៅ 443។</td></tr>
              <tr><td>3389/tcp</td><td>Windows Remote Desktop</td><td><strong>ទេ។</strong> ជាច្រកចូលញឹកញាប់របស់ ransomware។ ប្រើ VPN។</td></tr>
              <tr><td>3306/tcp, 5432/tcp, 1433/tcp, 27017/tcp</td><td>MySQL, PostgreSQL, SQL Server, MongoDB</td><td><strong>ទេ។</strong> តែពី app servers នៅលើបណ្តាញឯកជនប៉ុណ្ណោះ។</td></tr>
              <tr><td>6379/tcp, 11211</td><td>Redis, Memcached</td><td><strong>ទេ។</strong> Memcached ដែលបើកចំហលើ UDP ត្រូវបានប្រើសម្រាប់ការវាយប្រហារ amplification ធំបំផុតក្នុងប្រវត្តិ។</td></tr>
              <tr><td>9200/tcp</td><td>Elasticsearch / OpenSearch</td><td><strong>ទេ។</strong> Clusters ដែលបើកចំហ ជាមូលហេតុទូទៅនៃការលេចធ្លាយទិន្នន័យ។</td></tr>
              <tr><td>2375/tcp</td><td>Docker API គ្មាន TLS</td><td><strong>ដាច់ខាតមិនបាន។</strong> វាផ្តល់សិទ្ធិ root លើ host។</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          រាល់ port ដែលបើក គឺជាផ្នែកមួយនៃ attack surface របស់អ្នក។ Port ល្អបំផុតគឺ port ដែលបិទ។
          បន្ទាប់មកគឺ port ដែលចូលដល់បានតែពីកន្លែងដែលត្រូវការវាប៉ុណ្ណោះ។
        </p>

        <h2>5. ARP, DHCP និង DNS នៅលើបណ្តាញក្នុងតំបន់</h2>
        <ul>
          <li>
            <strong>ARP</strong> ភ្ជាប់អាសយដ្ឋាន IP ទៅអាសយដ្ឋាន hardware (MAC) នៅលើបណ្តាញក្នុងតំបន់។
            វាគ្មានការផ្ទៀងផ្ទាត់ទេ ដូច្នេះឧបករណ៍នៅលើបណ្តាញដដែលអាចអះអាងថាជា router (ARP spoofing) ហើយអានចរាចរ។
            ការការពារ៖ HTTPS គ្រប់ទីកន្លែង បណ្តាញភ្ញៀវដាច់ដោយឡែក និង Dynamic ARP Inspection លើ managed switches។
          </li>
          <li>
            <strong>DHCP</strong> ចែកអាសយដ្ឋាន router និង DNS servers។ DHCP server ក្លែងក្លាយអាចចង្អុលអ្នកទាំងអស់
            ទៅ DNS server ព្យាបាទ។ ការការពារ៖ DHCP snooping លើ managed switches។
          </li>
          <li>
            <strong>DNS</strong> បំប្លែងឈ្មោះទៅជាអាសយដ្ឋាន។ អ្នកណាគ្រប់គ្រងចម្លើយ DNS របស់អ្នក អាចបញ្ជូនអ្នកទៅកន្លែងខុស។
            វិញ្ញាបនបត្រ HTTPS នៅតែការពារអ្នកពីគេហទំព័រក្លែងក្លាយ ហើយ DNS ដែលអ៊ិនគ្រីប (DNS over HTTPS ឬ TLS)
            លាក់ការស្វែងរករបស់អ្នកពីបណ្តាញក្នុងតំបន់។
          </li>
        </ul>

        <h2>6. មើលម៉ាស៊ីនផ្ទាល់ខ្លួន</h2>
        <p>
          ពាក្យបញ្ជាទាំងនេះគ្រាន់តែអានព័ត៌មាន ហើយមានសុវត្ថិភាពក្នុងការដំណើរការ។ លទ្ធផលខាងក្រោមមកពី test container
          Debian ដែលដំណើរការ nginx និង Redis៖
        </p>
        <pre>
          <code>{IP_OUTPUT}</code>
        </pre>
        <p>
          <code>ip -brief address</code> រាយ interfaces និងអាសយដ្ឋានរបស់វា។ <code>ip route</code> បង្ហាញ default
          gateway៖ ចរាចរទាំងអស់សម្រាប់បណ្តាញផ្សេង ទៅកាន់ <code>172.17.0.1</code>។
        </p>
        <pre>
          <code>{SS_OUTPUT}</code>
        </pre>
        <p>
          <code>ss -tulpn</code> បង្ហាញគ្រប់ port TCP និង UDP ដែលកំពុងស្តាប់ និងកម្មវិធីនៅពីក្រោយ។ មើលអាសយដ្ឋានក្នុងតំបន់៖{' '}
          <code>0.0.0.0</code> និង <code>[::]</code> មានន័យថាគ្រប់ interfaces។ នៅទីនេះ Redis អាចចូលដល់បានពីបណ្តាញទាំងមូល
          ដែលស្ទើរតែមិនដែលជាអ្វីដែលអ្នកចង់បានទេ។
        </p>
        <p>នៅលើ macOS និង Windows៖</p>
        <pre>
          <code>{MAC_WIN}</code>
        </pre>

        <h2>7. តាមដានសំណើមួយឆ្លងកាត់បណ្តាញ</h2>
        <p><code>dig</code> សួរ DNS រកឈ្មោះមួយ ហើយបង្ហាញថា server ណាបានឆ្លើយ៖</p>
        <pre>
          <code>{DIG_OUTPUT}</code>
        </pre>
        <p>
          <code>traceroute</code> រាយ routers រវាងអ្នក និង host មួយ។ នេះជាឧទាហរណ៍ដែលប្រើអាសយដ្ឋានសម្រាប់ឯកសារ។
          លទ្ធផលរបស់អ្នកនឹងខុសគ្នា៖
        </p>
        <pre>
          <code>{TRACEROUTE}</code>
        </pre>
        <p>
          <code>curl -v</code> បង្ហាញជំហាននីមួយៗនៃសំណើ HTTP៖ ការរកឈ្មោះ ការតភ្ជាប់ headers នៃសំណើ និង headers នៃចម្លើយ៖
        </p>
        <pre>
          <code>{CURL_OUTPUT}</code>
        </pre>
        <p>
          សម្រាប់ HTTPS <code>curl -v https://...</code> ក៏បង្ហាញ version TLS និងវិញ្ញាបនបត្រដែរ។ សូមមើល{' '}
          <Link to="/docs/security-https-headers">HTTPS, TLS and Security Headers</Link>។
        </p>

        <h2>8. Scan ប្រព័ន្ធផ្ទាល់ខ្លួនដោយ nmap</h2>
        <p>
          Port scan បង្ហាញអ្នកនូវអ្វីដែលអ្នកវាយប្រហារនឹងឃើញ។ ដំណើរការវាលើម៉ាស៊ីនផ្ទាល់ខ្លួន lab ផ្ទាល់ខ្លួន
          ឬបណ្តាញដែលម្ចាស់បានផ្តល់ការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរដល់អ្នក។
        </p>
        <pre>
          <code>{NMAP_CMDS}</code>
        </pre>
        <p>លទ្ធផលពិតពី test container ដដែល៖</p>
        <pre>
          <code>{NMAP_OUTPUT}</code>
        </pre>
        <p>
          Scan លំនាំដើមពិនិត្យតែ ports ទូទៅបំផុត 1,000 ហើយវាមិនបានរាយការណ៍ Redis នៅ 6379 ទេ។ Scan ពេញដោយ{' '}
          <code>-p-</code> បានរកឃើញវា។ មេរៀន៖ scan គ្រប់ ports ពេលធ្វើសវនកម្ម ហើយប្រៀបធៀបលទ្ធផលជាមួយបញ្ជីសេវា
          ដែលអ្នករំពឹង។ អ្វីដែលមិនរំពឹង ត្រូវលុបចោល bind ទៅ <code>127.0.0.1</code> ឬរារាំងដោយ firewall។
          ជំហានបន្ទាប់គឺ <Link to="/docs/security-server-hardening">Linux Server Hardening</Link>។
        </p>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>ខ្ញុំអាចពន្យល់ថាការវាយប្រហារមួយផ្តោតលើស្រទាប់ណា និងការការពារណាជាប់នឹងស្រទាប់នោះ។</li>
          <li>ខ្ញុំដឹងជួរអាសយដ្ឋាននៃបណ្តាញរបស់ខ្ញុំ និងមួយណាជាឯកជន។</li>
          <li>ខ្ញុំមិនពឹង NAT ជា firewall ទេ ហើយច្បាប់ firewall របស់ខ្ញុំគ្របដណ្តប់ IPv6។</li>
          <li>Databases, caches, remote desktop និង Docker API មិនដែលបើកទៅ internet ទេ។</li>
          <li>សេវាដែលមានតែម៉ាស៊ីនខ្លួនឯងត្រូវការ ស្តាប់នៅ <code>127.0.0.1</code>។</li>
          <li>ICMP ត្រូវបានកំណត់អត្រា មិនមែនរារាំងទាំងស្រុងទេ។</li>
          <li>ខ្ញុំបានរាយគ្រប់ port ដែលកំពុងស្តាប់នៅលើ servers របស់ខ្ញុំដោយ <code>ss -tulpn</code> ហើយអាចពន្យល់នីមួយៗបាន។</li>
          <li>ខ្ញុំ scan តែប្រព័ន្ធដែលខ្ញុំជាម្ចាស់ ឬមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរ ហើយខ្ញុំ scan គ្រប់ ports។</li>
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
