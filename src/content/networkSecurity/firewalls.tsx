import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { firewallsLearn as learn } from './firewallsLearn'
import { NFT_RULESET } from './fwRuleset'

const APPLY_SAFELY = `# 1. Check the syntax without changing anything
sudo nft -c -f /etc/nftables.conf

# 2. Keep a copy of the current rules, apply the new ones,
#    and schedule an automatic undo in 2 minutes in case you lock yourself out
sudo sh -c 'nft list ruleset > /root/nft-backup.conf'
sudo nft -f /etc/nftables.conf
sudo systemd-run --on-active=120 --unit=nft-rollback \\
  sh -c 'nft flush ruleset && nft -f /root/nft-backup.conf'

# 3. Open a NEW SSH session. If it works, cancel the undo
#    and load the rules at every boot
sudo systemctl stop nft-rollback.timer
sudo systemctl enable --now nftables`

const LAB_RESULT = `# from another container, before loading the rules
port 80 -> 200
port 8080 -> 200
# after loading the rules
port 80 -> 200
port 8080 -> 000          # no answer: dropped

$ nmap -Pn -p 22,80,443,8080 fw-server
22/tcp   filtered ssh          # client not in admin_v4
80/tcp   open     http
443/tcp  closed   https        # allowed, but nothing is listening
8080/tcp filtered http-proxy`

const AWS_SG = `# Load balancer: the only thing open to the internet
aws ec2 authorize-security-group-ingress --group-id sg-0aaa1111alb \\
  --protocol tcp --port 443 --cidr 0.0.0.0/0

# App servers: only from the load balancer's group
aws ec2 authorize-security-group-ingress --group-id sg-0bbb2222app \\
  --protocol tcp --port 8080 --source-group sg-0aaa1111alb

# Database: only from the app servers' group
aws ec2 authorize-security-group-ingress --group-id sg-0ccc3333db \\
  --protocol tcp --port 5432 --source-group sg-0bbb2222app`

const ZONES = `            Internet
               |
        [ edge firewall / CDN ]
               |
   +-----------+------------+
   |  DMZ: load balancer,   |     only 443 in
   |  reverse proxy         |
   +-----------+------------+
               | 8080
   +-----------+------------+
   |  App zone: app servers |     no direct internet access in
   +-----------+------------+
               | 5432
   +-----------+------------+
   |  Data zone: databases  |     reachable only from the app zone
   +------------------------+

   Admin zone (VPN, bastion) --> SSH to app and data zones only`

const DOCKER_PORTS = `# Risky: published on every interface. Host input-chain rules do NOT
# see this traffic, because Docker routes it through the forward path.
docker run -d -p 5432:5432 postgres:18

# Better: reachable only from the host itself
docker run -d -p 127.0.0.1:5432:5432 postgres:18`

const DOCKER_USER = `# iptables backend (the default): limit ALL published ports
# to the office range, for traffic arriving on eth0
sudo iptables -I DOCKER-USER -i eth0 ! -s 203.0.113.0/24 -j DROP
sudo iptables -I DOCKER-USER -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`

const TEST_OUTSIDE = `# From a second machine you own, NOT from the server itself
nmap -Pn -p 1-1024,3306,5432,6379,8080,9200 your-server.example.com

# One port, quickly
nc -zv -w 3 your-server.example.com 5432

# Compare with what is actually listening on the server
sudo ss -tulpn

# On the server: what has the firewall been dropping?
sudo journalctl -k --since "10 min ago" | grep nft-input-drop`

const references = [
  { href: 'https://wiki.nftables.org/wiki-nftables/index.php/Main_Page', en: 'nftables wiki', km: 'nftables wiki' },
  { href: 'https://wiki.nftables.org/wiki-nftables/index.php/Simple_ruleset_for_a_server', en: 'nftables: simple ruleset for a server', km: 'nftables: ruleset សាមញ្ញសម្រាប់ server' },
  { href: 'https://wiki.nftables.org/wiki-nftables/index.php/Sets', en: 'nftables: sets', km: 'nftables: sets' },
  { href: 'https://www.netfilter.org/projects/nftables/manpage.html', en: 'nft(8) manual', km: 'សៀវភៅណែនាំ nft(8)' },
  { href: 'https://www.rfc-editor.org/info/rfc4890/', en: 'RFC 4890: filtering ICMPv6 in firewalls', km: 'RFC 4890: ការត្រង ICMPv6 ក្នុង firewalls' },
  { href: 'https://docs.aws.amazon.com/vpc/latest/userguide/infrastructure-security.html', en: 'AWS: security groups and network ACLs compared', km: 'AWS: ការប្រៀបធៀប security groups និង network ACLs' },
  { href: 'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html', en: 'AWS: security groups', km: 'AWS: security groups' },
  { href: 'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html', en: 'AWS: network ACLs', km: 'AWS: network ACLs' },
  { href: 'https://docs.docker.com/engine/network/packet-filtering-firewalls/', en: 'Docker: packet filtering and firewalls', km: 'Docker: packet filtering និង firewalls' },
  { href: 'https://docs.docker.com/engine/network/firewall-nftables/', en: 'Docker with nftables', km: 'Docker ជាមួយ nftables' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/41/r1/final', en: 'NIST SP 800-41 Rev. 1: firewall guidelines', km: 'NIST SP 800-41 Rev. 1: គោលការណ៍ណែនាំ firewall' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/207/final', en: 'NIST SP 800-207: Zero Trust Architecture', km: 'NIST SP 800-207: Zero Trust Architecture' },
  { href: 'https://nmap.org/book/man.html', en: 'Nmap reference guide', km: 'Nmap reference guide' },
]

export const firewallsDoc: Doc = {
  id: 'doc-network-firewalls',
  slug: 'network-firewalls',
  title: {
    en: 'Firewalls and Network Segmentation',
    km: 'Firewalls និងការបែងចែកបណ្តាញ',
  },
  categoryId: 'network-security',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A firewall decides which traffic may reach a system and which traffic
          may leave it. Segmentation decides which systems can talk to each
          other at all. Together they turn one mistake, such as a vulnerable
          app or a stolen password, into a small problem instead of a full
          network takeover. This page explains the kinds of firewall, then
          builds and tests a real nftables ruleset, cloud security groups and a
          zoned network.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Firewall changes can lock you out of a remote server. Always keep a
          second session open, and use the automatic-undo method in section 4
          the first time you apply a ruleset.
        </div>

        <h2>1. What a firewall does, and what it does not</h2>
        <p>
          A firewall reads the addresses, ports and connection state of each
          packet and applies the first matching rule. It is very good at
          closing doors: an admin panel, a database or a forgotten test service
          that should never be reachable from the internet.
        </p>
        <p>
          It cannot fix what passes through an open door. If port 443 is open,
          a SQL injection in your web app arrives on port 443 like any normal
          request. That is the job of secure code (see{' '}
          <Link to="/docs/security-web-vulnerabilities">Common Web Vulnerabilities</Link>
          ) and, partly, of a web application firewall.
        </p>

        <h2>2. Kinds of firewall</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Kind</th>
                <th>Looks at</th>
                <th>Good for</th>
                <th>Examples</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Stateless packet filter</td>
                <td>Each packet on its own: addresses, ports, protocol</td>
                <td>Fast, coarse rules at the edge of a subnet</td>
                <td>AWS network ACLs, router ACLs</td>
              </tr>
              <tr>
                <td>Stateful firewall</td>
                <td>Packets plus the connection they belong to</td>
                <td>Hosts and networks; replies are allowed automatically</td>
                <td>nftables, ufw, firewalld, Windows Defender Firewall, AWS security groups</td>
              </tr>
              <tr>
                <td>Next-generation firewall (NGFW)</td>
                <td>Connections plus the application, user and content</td>
                <td>Office and data-centre edges; blocking by application or category</td>
                <td>Palo Alto, Fortinet, Check Point, OPNsense with plugins</td>
              </tr>
              <tr>
                <td>Web application firewall (WAF)</td>
                <td>HTTP requests: paths, headers, bodies</td>
                <td>Blocking common web attacks and bad bots in front of a site</td>
                <td>Cloudflare WAF, AWS WAF, ModSecurity / Coraza</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          You usually need more than one: a <strong>network</strong> firewall
          protects a whole subnet, and a <strong>host</strong> firewall on each
          server still protects it if something inside the network is
          compromised.
        </p>

        <h2>3. Default deny, in both directions</h2>
        <p>
          Write rules for what is allowed, and let everything else be dropped.
          A list of things to block is never complete; a list of things to
          allow is short and easy to review.
        </p>
        <ul>
          <li>
            <strong>Ingress (incoming).</strong> A web server needs 80 and 443
            from everyone, and SSH only from admins. Nothing else.
          </li>
          <li>
            <strong>Egress (outgoing).</strong> Often forgotten. Most attacks
            need to connect out: to download tools, receive commands or send
            stolen data. A server that may only reach DNS, NTP and HTTPS makes
            that much harder. A database server often needs no internet at
            all.
          </li>
        </ul>

        <h2>4. An nftables ruleset for a web server</h2>
        <p>
          nftables is the standard Linux firewall on current Debian, Ubuntu,
          RHEL and Fedora. ufw and firewalld are friendlier front ends on top
          of it; if you prefer ufw, see{' '}
          <Link to="/docs/security-server-hardening">Linux Server Hardening</Link>
          . This complete <code>/etc/nftables.conf</code> was checked and
          loaded with nftables 1.1.3 on Debian 13:
        </p>
        <pre>
          <code>{NFT_RULESET}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Part</th>
                <th>Why it is there</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>table</code> / <code>delete table</code> at the top</td>
                <td>Replaces only this table on reload. <code>flush ruleset</code> would also delete rules that Docker or Fail2Ban added.</td>
              </tr>
              <tr>
                <td><code>policy drop</code></td>
                <td>Default deny. Anything no rule accepts is dropped.</td>
              </tr>
              <tr>
                <td><code>ct state established,related accept</code></td>
                <td>Makes the firewall stateful: replies to allowed connections get through.</td>
              </tr>
              <tr>
                <td><code>ct state invalid drop</code></td>
                <td>Drops packets that belong to no valid connection, often scans or junk.</td>
              </tr>
              <tr>
                <td>ICMP rules</td>
                <td>Do not block all ICMP. IPv6 stops working without neighbour discovery, and path-MTU discovery needs &ldquo;packet too big&rdquo; and &ldquo;unreachable&rdquo; (RFC 4890).</td>
              </tr>
              <tr>
                <td><code>@admin_v4</code> and <code>@ssh_ratelimit</code></td>
                <td>SSH only from listed ranges, and at most about 10 new connections a minute per address.</td>
              </tr>
              <tr>
                <td><code>log prefix</code> with <code>limit</code></td>
                <td>Records a sample of dropped packets for debugging without flooding the log.</td>
              </tr>
              <tr>
                <td><code>output</code> chain</td>
                <td>Egress allow-list: DNS, NTP and web only.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Apply it safely. The scheduled undo puts the old rules back after two
          minutes if you lock yourself out:
        </p>
        <pre>
          <code>{APPLY_SAFELY}</code>
        </pre>
        <p>
          In a test with two local containers, the rules did exactly what they
          say:
        </p>
        <pre>
          <code>{LAB_RESULT}</code>
        </pre>

        <h2>5. Cloud firewalls: security groups and network ACLs</h2>
        <p>
          Cloud providers give you firewalls outside the server, which an
          attacker on the server cannot switch off. In AWS there are two:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Security group</th>
                <th>Network ACL</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Applies to</td>
                <td>Network interfaces (servers, load balancers, databases)</td>
                <td>A whole subnet</td>
              </tr>
              <tr>
                <td>State</td>
                <td>Stateful: replies allowed automatically</td>
                <td>Stateless: return traffic must be allowed too</td>
              </tr>
              <tr>
                <td>Rules</td>
                <td>Allow only</td>
                <td>Allow and deny, checked in number order</td>
              </tr>
              <tr>
                <td>Use it for</td>
                <td>Your main, fine-grained rules</td>
                <td>Coarse guard rails, such as blocking a whole range</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The strongest pattern is to let each tier accept traffic only from
          the security group in front of it, never from IP addresses. Real
          group IDs look like <code>sg-0123456789abcdef0</code>:
        </p>
        <pre>
          <code>{AWS_SG}</code>
        </pre>
        <p>
          Google Cloud firewall rules and Azure network security groups work
          the same way. Never open <code>0.0.0.0/0</code> to SSH (22), RDP
          (3389) or database ports; use a VPN or the provider&apos;s session
          manager instead (see{' '}
          <Link to="/docs/network-vpn">VPNs and Secure Remote Access</Link>).
        </p>

        <h2>6. Segmentation: split the network into zones</h2>
        <p>
          A flat network, where every machine can reach every other machine,
          lets one infected laptop or one hacked web server reach everything.
          Segmentation puts systems with different jobs and risks in different
          zones and allows only the flows they need:
        </p>
        <pre>
          <code>{ZONES}</code>
        </pre>
        <ul>
          <li>
            <strong>DMZ.</strong> Only internet-facing systems live here. If
            one is broken into, the attacker still faces another firewall.
          </li>
          <li>
            <strong>VLANs and subnets.</strong> In an office, put staff
            computers, servers, printers and cameras, guest Wi-Fi and
            management interfaces on separate VLANs, with firewall rules
            between them. A VLAN without rules between VLANs is only a label.
          </li>
          <li>
            <strong>Micro-segmentation.</strong> Rules per workload rather than
            per subnet: Kubernetes network policies, security groups per
            service, or host firewalls on every server.
          </li>
          <li>
            <strong>Zero trust.</strong> NIST SP 800-207 describes the idea:
            being &ldquo;inside&rdquo; the network earns no trust. Every
            request is checked for user, device and context, and access is
            given to one application at a time rather than to a whole network.
          </li>
        </ul>

        <h2>7. Docker and the host firewall</h2>
        <p>
          Docker writes its own firewall rules, and this surprises many people:
        </p>
        <ul>
          <li>
            <strong>Published ports bypass your input chain.</strong> Traffic
            to <code>-p 5432:5432</code> is rewritten and routed through the
            forward path, so input-chain rules in nftables or ufw never see it.
          </li>
          <li>
            <strong><code>flush ruleset</code> deletes Docker&apos;s rules.</strong>{' '}
            In a test, flushing removed Docker&apos;s <code>ip nat</code> table,
            which breaks container DNS and published ports. That is why the
            ruleset above replaces only its own table.
          </li>
        </ul>
        <pre>
          <code>{DOCKER_PORTS}</code>
        </pre>
        <p>
          To filter published ports, add rules to the <code>DOCKER-USER</code>{' '}
          chain, which Docker runs before its own rules. Replace{' '}
          <code>eth0</code> with your external interface:
        </p>
        <pre>
          <code>{DOCKER_USER}</code>
        </pre>
        <p>
          Docker also has an nftables backend, but Docker&apos;s documentation
          still marks it as experimental. Check its documentation before
          switching.
        </p>

        <h2>8. Test your rules from outside</h2>
        <p>
          A rule you have not tested is a guess. Scan only servers you own or
          are allowed to test, and scan from another machine: testing from the
          server itself goes over loopback and skips most of the rules.
        </p>
        <pre>
          <code>{TEST_OUTSIDE}</code>
        </pre>
        <p>
          Read the result: <em>open</em> means a service answered,{' '}
          <em>closed</em> means the port is allowed but nothing listens, and{' '}
          <em>filtered</em> means no answer, usually a drop rule. Every open
          port should be one you meant to open.
        </p>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Every server has a host firewall with a default-drop input policy.</li>
          <li>Outgoing traffic is limited to what each server needs.</li>
          <li>SSH, RDP and database ports are never open to the whole internet.</li>
          <li>Rules are checked with <code>nft -c</code> and applied with a way back.</li>
          <li>The ruleset is loaded at boot (<code>systemctl enable nftables</code>).</li>
          <li>Cloud tiers reference each other&apos;s security groups, not IP addresses.</li>
          <li>The network is split into zones, with rules between them.</li>
          <li>Docker ports are bound to <code>127.0.0.1</code> or filtered in <code>DOCKER-USER</code>.</li>
          <li>Rules are tested from outside after every change, and dropped packets are logged.</li>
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
          Firewall សម្រេចថាចរាចរណ៍ណាអាចទៅដល់ប្រព័ន្ធមួយ និងចរាចរណ៍ណាអាចចេញពីវាបាន។
          ការបែងចែកបណ្តាញ (segmentation) សម្រេចថាប្រព័ន្ធណាខ្លះអាចនិយាយគ្នាបាន។
          ទាំងពីររួមគ្នា ធ្វើឱ្យកំហុសមួយ ដូចជា app ដែលងាយរងគ្រោះ ឬ password ដែលត្រូវគេលួច
          ក្លាយជាបញ្ហាតូចមួយ ជំនួសឱ្យការដណ្តើមយកបណ្តាញទាំងមូល។ ទំព័រនេះពន្យល់ពីប្រភេទ firewall
          បន្ទាប់មកបង្កើត និងសាកល្បង nftables ruleset ពិត, cloud security groups និងបណ្តាញដែលបែងចែកជាតំបន់។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          ការផ្លាស់ប្តូរ firewall អាចចាក់សោអ្នកចេញពី server ពីចម្ងាយ។ ត្រូវបើក session ទីពីរជានិច្ច
          ហើយប្រើវិធីត្រឡប់វិញដោយស្វ័យប្រវត្តិក្នុងផ្នែកទី 4 នៅពេលអនុវត្ត ruleset ជាលើកដំបូង។
        </div>

        <h2>1. អ្វីដែល firewall ធ្វើ និងអ្វីដែលវាមិនធ្វើ</h2>
        <p>
          Firewall អាន addresses, ports និងស្ថានភាពការតភ្ជាប់របស់ packet នីមួយៗ ហើយអនុវត្តច្បាប់ដំបូងដែលត្រូវ។
          វាពូកែណាស់ក្នុងការបិទទ្វារ៖ admin panel, database ឬ test service ដែលភ្លេចចោល
          ដែលមិនគួរអាចចូលពី internet បានទាល់តែសោះ។
        </p>
        <p>
          វាមិនអាចជួសជុលអ្វីដែលឆ្លងកាត់ទ្វារបើកចំហបានទេ។ បើ port 443 បើក SQL injection ក្នុង web app
          របស់អ្នកមកដល់តាម port 443 ដូចសំណើធម្មតាដែរ។ នោះជាការងាររបស់ code ដែលមានសុវត្ថិភាព (មើល{' '}
          <Link to="/docs/security-web-vulnerabilities">ភាពងាយរងគ្រោះទូទៅរបស់ Web</Link>
          ) និងមួយផ្នែកនៃ web application firewall។
        </p>

        <h2>2. ប្រភេទ firewall</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>ពិនិត្យលើ</th>
                <th>ល្អសម្រាប់</th>
                <th>ឧទាហរណ៍</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Stateless packet filter</td>
                <td>Packet នីមួយៗដាច់ដោយឡែក៖ addresses, ports, protocol</td>
                <td>ច្បាប់លឿន និងទូលាយ នៅគែម subnet</td>
                <td>AWS network ACLs, router ACLs</td>
              </tr>
              <tr>
                <td>Stateful firewall</td>
                <td>Packets និងការតភ្ជាប់ដែលវាជាកម្មសិទ្ធិ</td>
                <td>Hosts និងបណ្តាញ; ចម្លើយត្រូវបានអនុញ្ញាតដោយស្វ័យប្រវត្តិ</td>
                <td>nftables, ufw, firewalld, Windows Defender Firewall, AWS security groups</td>
              </tr>
              <tr>
                <td>Next-generation firewall (NGFW)</td>
                <td>ការតភ្ជាប់ បូក application, អ្នកប្រើ និងខ្លឹមសារ</td>
                <td>គែមការិយាល័យ និង data centre; ការទប់តាម application ឬប្រភេទ</td>
                <td>Palo Alto, Fortinet, Check Point, OPNsense ជាមួយ plugins</td>
              </tr>
              <tr>
                <td>Web application firewall (WAF)</td>
                <td>សំណើ HTTP៖ paths, headers, bodies</td>
                <td>ទប់ការវាយប្រហារ web ទូទៅ និង bots អាក្រក់ នៅមុខគេហទំព័រ</td>
                <td>Cloudflare WAF, AWS WAF, ModSecurity / Coraza</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ជាធម្មតាអ្នកត្រូវការច្រើនជាងមួយ៖ firewall <strong>បណ្តាញ</strong> ការពារ subnet ទាំងមូល
          ហើយ firewall <strong>host</strong> លើ server នីមួយៗ នៅតែការពារវា បើមានអ្វីមួយក្នុងបណ្តាញត្រូវបានវាយលុក។
        </p>

        <h2>3. បិទជាលំនាំដើម ទាំងពីរទិស</h2>
        <p>
          សរសេរច្បាប់សម្រាប់អ្វីដែលអនុញ្ញាត ហើយទុកឱ្យអ្វីៗផ្សេងទៀតត្រូវបាន drop។ បញ្ជីអ្វីដែលត្រូវបិទ
          មិនដែលពេញលេញទេ; បញ្ជីអ្វីដែលអនុញ្ញាតគឺខ្លី ហើយងាយពិនិត្យ។
        </p>
        <ul>
          <li>
            <strong>Ingress (ចូល)។</strong> Web server ត្រូវការ 80 និង 443 ពីគ្រប់គ្នា ហើយ SSH
            តែពី admins ប៉ុណ្ណោះ។ មិនមានអ្វីផ្សេងទៀតទេ។
          </li>
          <li>
            <strong>Egress (ចេញ)។</strong> ច្រើនតែត្រូវបានភ្លេច។ ការវាយប្រហារភាគច្រើនត្រូវការតភ្ជាប់ចេញ៖
            ដើម្បីទាញយកឧបករណ៍ ទទួលពាក្យបញ្ជា ឬបញ្ជូនទិន្នន័យដែលលួចបាន។ Server ដែលអាចទៅដល់តែ DNS, NTP
            និង HTTPS ធ្វើឱ្យរឿងនោះពិបាកជាងច្រើន។ Database server ច្រើនតែមិនត្រូវការ internet ទាល់តែសោះ។
          </li>
        </ul>

        <h2>4. nftables ruleset សម្រាប់ web server</h2>
        <p>
          nftables គឺជា Linux firewall ស្តង់ដារលើ Debian, Ubuntu, RHEL និង Fedora បច្ចុប្បន្ន។ ufw និង
          firewalld គឺជាផ្ទៃប្រើងាយស្រួលជាងនៅលើវា; បើអ្នកចូលចិត្ត ufw សូមមើល{' '}
          <Link to="/docs/security-server-hardening">ការពង្រឹងសុវត្ថិភាព Linux Server</Link>
          ។ <code>/etc/nftables.conf</code> ពេញលេញនេះត្រូវបានពិនិត្យ និងដំណើរការជាមួយ nftables 1.1.3
          លើ Debian 13៖
        </p>
        <pre>
          <code>{NFT_RULESET}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ផ្នែក</th>
                <th>ហេតុអ្វីវានៅទីនោះ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>table</code> / <code>delete table</code> នៅខាងលើ</td>
                <td>ជំនួសតែ table នេះពេល reload។ <code>flush ruleset</code> នឹងលុបច្បាប់ដែល Docker ឬ Fail2Ban បានបន្ថែមផងដែរ។</td>
              </tr>
              <tr>
                <td><code>policy drop</code></td>
                <td>បិទជាលំនាំដើម។ អ្វីដែលគ្មានច្បាប់ណាទទួល ត្រូវបាន drop។</td>
              </tr>
              <tr>
                <td><code>ct state established,related accept</code></td>
                <td>ធ្វើឱ្យ firewall ជា stateful៖ ចម្លើយចំពោះការតភ្ជាប់ដែលអនុញ្ញាតអាចឆ្លងកាត់បាន។</td>
              </tr>
              <tr>
                <td><code>ct state invalid drop</code></td>
                <td>Drop packets ដែលមិនមែនជាផ្នែកនៃការតភ្ជាប់ត្រឹមត្រូវ ដែលច្រើនតែជាការស្កេន ឬសំរាម។</td>
              </tr>
              <tr>
                <td>ច្បាប់ ICMP</td>
                <td>កុំបិទ ICMP ទាំងអស់។ IPv6 ឈប់ដំណើរការបើគ្មាន neighbour discovery ហើយ path-MTU discovery ត្រូវការ &ldquo;packet too big&rdquo; និង &ldquo;unreachable&rdquo; (RFC 4890)។</td>
              </tr>
              <tr>
                <td><code>@admin_v4</code> និង <code>@ssh_ratelimit</code></td>
                <td>SSH តែពី ranges ដែលបានរាយ និងយ៉ាងច្រើនប្រហែល 10 ការតភ្ជាប់ថ្មីក្នុងមួយនាទី ក្នុងមួយ address។</td>
              </tr>
              <tr>
                <td><code>log prefix</code> ជាមួយ <code>limit</code></td>
                <td>កត់ត្រាគំរូនៃ packets ដែលត្រូវបាន drop សម្រាប់ debug ដោយមិនធ្វើឱ្យ log ពេញ។</td>
              </tr>
              <tr>
                <td>Chain <code>output</code></td>
                <td>បញ្ជីអនុញ្ញាត egress៖ តែ DNS, NTP និង web ប៉ុណ្ណោះ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          អនុវត្តវាដោយសុវត្ថិភាព។ ការត្រឡប់វិញដែលបានកំណត់ពេល ដាក់ច្បាប់ចាស់មកវិញក្រោយពីរនាទី
          បើអ្នកចាក់សោខ្លួនឯងចេញ៖
        </p>
        <pre>
          <code>{APPLY_SAFELY}</code>
        </pre>
        <p>
          ក្នុងការសាកល្បងជាមួយ containers ពីរលើម៉ាស៊ីន ច្បាប់បានធ្វើដូចដែលវាសរសេរពិតប្រាកដ៖
        </p>
        <pre>
          <code>{LAB_RESULT}</code>
        </pre>

        <h2>5. Cloud firewalls៖ security groups និង network ACLs</h2>
        <p>
          អ្នកផ្តល់សេវា cloud ផ្តល់ firewalls នៅខាងក្រៅ server ដែលអ្នកវាយប្រហារលើ server មិនអាចបិទបាន។
          ក្នុង AWS មានពីរ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Security group</th>
                <th>Network ACL</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>អនុវត្តលើ</td>
                <td>Network interfaces (servers, load balancers, databases)</td>
                <td>Subnet ទាំងមូល</td>
              </tr>
              <tr>
                <td>State</td>
                <td>Stateful៖ ចម្លើយត្រូវបានអនុញ្ញាតដោយស្វ័យប្រវត្តិ</td>
                <td>Stateless៖ ចរាចរណ៍ត្រឡប់ក៏ត្រូវតែអនុញ្ញាតដែរ</td>
              </tr>
              <tr>
                <td>ច្បាប់</td>
                <td>Allow តែប៉ុណ្ណោះ</td>
                <td>Allow និង deny ពិនិត្យតាមលំដាប់លេខ</td>
              </tr>
              <tr>
                <td>ប្រើសម្រាប់</td>
                <td>ច្បាប់សំខាន់ៗ លម្អិតរបស់អ្នក</td>
                <td>របាំងការពារទូលាយ ដូចជាការបិទ range ទាំងមូល</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          លំនាំខ្លាំងបំផុត គឺឱ្យជាន់នីមួយៗទទួលចរាចរណ៍តែពី security group ខាងមុខវាប៉ុណ្ណោះ មិនមែនពី IP
          addresses ទេ។ Group IDs ពិតមើលទៅដូចជា <code>sg-0123456789abcdef0</code>៖
        </p>
        <pre>
          <code>{AWS_SG}</code>
        </pre>
        <p>
          Google Cloud firewall rules និង Azure network security groups ដំណើរការដូចគ្នា។ កុំបើក{' '}
          <code>0.0.0.0/0</code> ទៅ SSH (22), RDP (3389) ឬ ports របស់ database ឱ្យសោះ;
          ប្រើ VPN ឬ session manager របស់អ្នកផ្តល់សេវាជំនួសវិញ (មើល{' '}
          <Link to="/docs/network-vpn">VPN និងការចូលប្រើពីចម្ងាយដោយសុវត្ថិភាព</Link>)។
        </p>

        <h2>6. Segmentation៖ បែងចែកបណ្តាញជាតំបន់</h2>
        <p>
          បណ្តាញរាបស្មើ ដែលម៉ាស៊ីននីមួយៗអាចទៅដល់ម៉ាស៊ីនផ្សេងទៀតទាំងអស់ អនុញ្ញាតឱ្យ laptop ឆ្លងមេរោគមួយ
          ឬ web server ដែលត្រូវគេវាយលុកមួយ ទៅដល់អ្វីៗទាំងអស់។ Segmentation ដាក់ប្រព័ន្ធដែលមានការងារ
          និងហានិភ័យខុសគ្នាក្នុងតំបន់ខុសគ្នា ហើយអនុញ្ញាតតែលំហូរដែលវាត្រូវការប៉ុណ្ណោះ៖
        </p>
        <pre>
          <code>{ZONES}</code>
        </pre>
        <ul>
          <li>
            <strong>DMZ។</strong> មានតែប្រព័ន្ធដែលបែរមុខទៅ internet ប៉ុណ្ណោះនៅទីនេះ។ បើមួយត្រូវគេវាយលុក
            អ្នកវាយប្រហារនៅតែជួប firewall មួយទៀត។
          </li>
          <li>
            <strong>VLANs និង subnets។</strong> ក្នុងការិយាល័យ ដាក់កុំព្យូទ័របុគ្គលិក, servers,
            ម៉ាស៊ីនបោះពុម្ព និងកាមេរ៉ា, guest Wi-Fi និង management interfaces លើ VLANs ដាច់ដោយឡែក
            ជាមួយច្បាប់ firewall រវាងវា។ VLAN ដែលគ្មានច្បាប់រវាង VLANs គឺគ្រាន់តែជាស្លាកប៉ុណ្ណោះ។
          </li>
          <li>
            <strong>Micro-segmentation។</strong> ច្បាប់តាម workload ជំនួសឱ្យតាម subnet៖
            Kubernetes network policies, security groups តាមសេវា ឬ host firewalls លើគ្រប់ server។
          </li>
          <li>
            <strong>Zero trust។</strong> NIST SP 800-207 ពិពណ៌នាគំនិតនេះ៖ ការនៅ &ldquo;ខាងក្នុង&rdquo;
            បណ្តាញ មិនទទួលបានការទុកចិត្តទេ។ រាល់សំណើត្រូវបានពិនិត្យលើអ្នកប្រើ ឧបករណ៍ និងបរិបទ
            ហើយសិទ្ធិចូលត្រូវបានផ្តល់ម្តងមួយ application ជំនួសឱ្យបណ្តាញទាំងមូល។
          </li>
        </ul>

        <h2>7. Docker និង host firewall</h2>
        <p>
          Docker សរសេរច្បាប់ firewall ផ្ទាល់ខ្លួន ហើយរឿងនេះធ្វើឱ្យមនុស្សជាច្រើនភ្ញាក់ផ្អើល៖
        </p>
        <ul>
          <li>
            <strong>Published ports រំលង input chain របស់អ្នក។</strong> ចរាចរណ៍ទៅ{' '}
            <code>-p 5432:5432</code> ត្រូវបានសរសេរឡើងវិញ ហើយបញ្ជូនតាមផ្លូវ forward
            ដូច្នេះច្បាប់ input chain ក្នុង nftables ឬ ufw មិនដែលឃើញវាទេ។
          </li>
          <li>
            <strong><code>flush ruleset</code> លុបច្បាប់របស់ Docker។</strong>{' '}
            ក្នុងការសាកល្បង ការ flush បានលុប table <code>ip nat</code> របស់ Docker ដែលធ្វើឱ្យ
            DNS របស់ container និង published ports ខូច។ នោះហើយជាមូលហេតុដែល ruleset ខាងលើជំនួសតែ table
            របស់វាប៉ុណ្ណោះ។
          </li>
        </ul>
        <pre>
          <code>{DOCKER_PORTS}</code>
        </pre>
        <p>
          ដើម្បីត្រង published ports សូមបន្ថែមច្បាប់ទៅ chain <code>DOCKER-USER</code> ដែល Docker
          ដំណើរការមុនច្បាប់ផ្ទាល់ខ្លួនរបស់វា។ ជំនួស <code>eth0</code> ដោយ interface ខាងក្រៅរបស់អ្នក៖
        </p>
        <pre>
          <code>{DOCKER_USER}</code>
        </pre>
        <p>
          Docker ក៏មាន nftables backend ដែរ ប៉ុន្តែឯកសាររបស់ Docker នៅតែសម្គាល់វាថាជាការពិសោធន៍។
          ពិនិត្យឯកសាររបស់វាមុនពេលប្តូរ។
        </p>

        <h2>8. សាកល្បងច្បាប់របស់អ្នកពីខាងក្រៅ</h2>
        <p>
          ច្បាប់ដែលអ្នកមិនទាន់សាកល្បង គឺគ្រាន់តែជាការទាយ។ ស្កេនតែ servers ដែលអ្នកជាម្ចាស់ ឬមានសិទ្ធិសាកល្បងប៉ុណ្ណោះ
          ហើយស្កេនពីម៉ាស៊ីនផ្សេង៖ ការសាកល្បងពី server ខ្លួនឯងឆ្លងកាត់ loopback ហើយរំលងច្បាប់ភាគច្រើន។
        </p>
        <pre>
          <code>{TEST_OUTSIDE}</code>
        </pre>
        <p>
          អានលទ្ធផល៖ <em>open</em> មានន័យថាសេវាមួយបានឆ្លើយតប, <em>closed</em> មានន័យថា port
          ត្រូវបានអនុញ្ញាត តែគ្មានអ្វីស្តាប់ ហើយ <em>filtered</em> មានន័យថាគ្មានចម្លើយ ជាធម្មតាដោយសារច្បាប់ drop។
          រាល់ port ដែលបើក គួរតែជា port ដែលអ្នកមានបំណងបើក។
        </p>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>រាល់ server មាន host firewall ជាមួយ input policy ដែល drop ជាលំនាំដើម។</li>
          <li>ចរាចរណ៍ចេញត្រូវបានកំណត់ត្រឹមអ្វីដែល server នីមួយៗត្រូវការ។</li>
          <li>Ports របស់ SSH, RDP និង database មិនដែលបើកទៅ internet ទាំងមូលទេ។</li>
          <li>ច្បាប់ត្រូវបានពិនិត្យដោយ <code>nft -c</code> ហើយអនុវត្តជាមួយផ្លូវត្រឡប់វិញ។</li>
          <li>Ruleset ត្រូវបានដំណើរការពេល boot (<code>systemctl enable nftables</code>)។</li>
          <li>ជាន់ក្នុង cloud យោងទៅ security groups របស់គ្នាទៅវិញទៅមក មិនមែន IP addresses ទេ។</li>
          <li>បណ្តាញត្រូវបានបែងចែកជាតំបន់ ជាមួយច្បាប់រវាងវា។</li>
          <li>Docker ports ត្រូវបាន bind ទៅ <code>127.0.0.1</code> ឬត្រងក្នុង <code>DOCKER-USER</code>។</li>
          <li>ច្បាប់ត្រូវបានសាកល្បងពីខាងក្រៅក្រោយរាល់ការផ្លាស់ប្តូរ ហើយ packets ដែលត្រូវបាន drop ត្រូវបានកត់ត្រា។</li>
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
