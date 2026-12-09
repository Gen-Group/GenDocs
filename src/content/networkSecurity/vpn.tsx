import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { vpnLearn as learn } from './vpnLearn'

const SERVER_KEYS = `sudo apt install wireguard

# Keys readable by root only. The private key never leaves this server.
sudo sh -c 'umask 077; wg genkey | tee /etc/wireguard/server.key | wg pubkey > /etc/wireguard/server.pub'
sudo cat /etc/wireguard/server.pub     # share this one`

const SERVER_CONF = `# /etc/wireguard/wg0.conf on the server  (chmod 600)
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <contents of server.key>

[Peer]
# alice-laptop, added 2026-12-08
PublicKey = <alice's laptop public key>
AllowedIPs = 10.8.0.2/32

[Peer]
# bob-phone, added 2026-12-08
PublicKey = <bob's phone public key>
AllowedIPs = 10.8.0.3/32`

const VPN_NFT = `# Added to the server's nftables ruleset (checked with nft -c)
table inet filter {
    chain input {
        type filter hook input priority filter; policy drop;
        ct state established,related accept
        iif "lo" accept
        udp dport 51820 accept                         # WireGuard
        iifname "wg0" tcp dport 22 accept              # SSH only through the VPN
    }

    chain forward {
        type filter hook forward priority filter; policy drop;
        ct state established,related accept

        # Split tunnel: VPN clients may reach the office network only
        iifname "wg0" oifname "eth0" ip daddr 10.0.10.0/24 accept

        # Full tunnel: uncomment to let VPN clients reach the internet through the server
        # iifname "wg0" oifname "eth0" accept
    }
}

table ip nat {
    chain postrouting {
        type nat hook postrouting priority srcnat; policy accept;
        ip saddr 10.8.0.0/24 oifname "eth0" masquerade
    }
}`

const START_SERVER = `# Let the kernel route packets between wg0 and eth0
echo 'net.ipv4.ip_forward = 1' | sudo tee /etc/sysctl.d/99-wireguard.conf
sudo sysctl --system

# Start now and at every boot
sudo systemctl enable --now wg-quick@wg0
sudo wg show`

const CLIENT_CONF = `# alice-laptop: wg0.conf, imported into the WireGuard app
[Interface]
PrivateKey = <generated on the laptop, never sent anywhere>
Address = 10.8.0.2/32

[Peer]
PublicKey = <server.pub>
Endpoint = vpn.example.com:51820
# Split tunnel: only the VPN and office networks
AllowedIPs = 10.8.0.0/24, 10.0.10.0/24
# Full tunnel instead: everything goes through the VPN
# AllowedIPs = 0.0.0.0/0, ::/0
PersistentKeepalive = 25`

const WG_SHOW = `interface: wg0
  public key: KzjsqK61ENvRq0pzAuwfDwaagCUOEd5EptfZN3G5Mis=
  private key: (hidden)
  listening port: 51820

peer: lP1GElLB/MM6CBVAwwRy86GjiLTS2944ax5VgGFn+wc=
  endpoint: 172.18.0.3:44869
  allowed ips: 10.8.0.2/32
  latest handshake: 3 seconds ago
  transfer: 564 B received, 476 B sent`

const MANAGE = `# Add a peer without restarting (and add it to wg0.conf as well)
sudo wg set wg0 peer <PUBLIC_KEY> allowed-ips 10.8.0.4/32

# Remove a peer at once, e.g. when someone leaves (and delete it from wg0.conf)
sudo wg set wg0 peer <PUBLIC_KEY> remove

# Or edit wg0.conf, then apply it without dropping the other peers
sudo bash -c 'wg syncconf wg0 <(wg-quick strip wg0)'

# Phones: show a client config as a QR code, then delete the file
qrencode -t ansiutf8 < bob-phone.conf && shred -u bob-phone.conf`

const PROXYJUMP = `# ~/.ssh/config: reach private servers through one bastion
Host bastion
    HostName bastion.example.com
    User deploy

Host app1
    HostName 10.0.20.15
    User deploy
    ProxyJump bastion

# Then:  ssh app1
# One-off:  ssh -J deploy@bastion.example.com deploy@10.0.20.15`

const references = [
  { href: 'https://www.wireguard.com/', en: 'WireGuard', km: 'WireGuard' },
  { href: 'https://www.wireguard.com/quickstart/', en: 'WireGuard quick start', km: 'WireGuard quick start' },
  { href: 'https://git.zx2c4.com/wireguard-tools/about/src/man/wg.8', en: 'wg(8) manual', km: 'សៀវភៅណែនាំ wg(8)' },
  { href: 'https://git.zx2c4.com/wireguard-tools/about/src/man/wg-quick.8', en: 'wg-quick(8) manual', km: 'សៀវភៅណែនាំ wg-quick(8)' },
  { href: 'https://www.wireguard.com/papers/wireguard.pdf', en: 'WireGuard whitepaper', km: 'WireGuard whitepaper' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/77/r1/final', en: 'NIST SP 800-77 Rev. 1: Guide to IPsec VPNs', km: 'NIST SP 800-77 Rev. 1: មគ្គុទ្ទេសក៍ IPsec VPNs' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/46/r2/final', en: 'NIST SP 800-46 Rev. 2: telework and remote access security', km: 'NIST SP 800-46 Rev. 2: សុវត្ថិភាពការងារពីចម្ងាយ និងការចូលប្រើពីចម្ងាយ' },
  { href: 'https://media.defense.gov/2021/Sep/28/2002863184/-1/-1/0/CSI_SELECTING-HARDENING-REMOTE-ACCESS-VPNS-20210928.PDF', en: 'NSA and CISA: selecting and hardening remote access VPNs', km: 'NSA និង CISA: ការជ្រើសរើស និងពង្រឹង remote access VPNs' },
  { href: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', en: 'CISA Known Exploited Vulnerabilities catalog', km: 'កាតាឡុក Known Exploited Vulnerabilities របស់ CISA' },
  { href: 'https://openvpn.net/community-docs/', en: 'OpenVPN community documentation', km: 'ឯកសារសហគមន៍ OpenVPN' },
  { href: 'https://strongswan.org/', en: 'strongSwan (IPsec)', km: 'strongSwan (IPsec)' },
  { href: 'https://tailscale.com/docs/concepts/what-is-tailscale', en: 'Tailscale: how it works', km: 'Tailscale: របៀបដែលវាដំណើរការ' },
  { href: 'https://headscale.net/', en: 'Headscale', km: 'Headscale' },
  { href: 'https://docs.netbird.io/', en: 'NetBird documentation', km: 'ឯកសារ NetBird' },
  { href: 'https://man.openbsd.org/ssh_config#ProxyJump', en: 'ssh_config(5): ProxyJump', km: 'ssh_config(5): ProxyJump' },
]

export const vpnDoc: Doc = {
  id: 'doc-network-vpn',
  slug: 'network-vpn',
  title: {
    en: 'VPNs and Secure Remote Access',
    km: 'VPN និងការចូលប្រើពីចម្ងាយដោយសុវត្ថិភាព',
  },
  categoryId: 'network-security',
  body: {
    en: (
      <>
        <p className="doc__lede">
          People need to reach company systems from home, from cafés and from
          the road, and admins need to reach servers that should never face the
          internet. A VPN is one answer; mesh VPNs, zero-trust access and SSH
          jump hosts are others. This page explains what each one protects,
          sets up WireGuard step by step, and covers how to run remote access
          without turning it into the easiest way in.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Remote-access gateways are among the most attacked systems on the
          internet. Whatever you choose, patch it quickly and put multi-factor
          authentication in front of it.
        </div>

        <h2>1. What a VPN protects, and what it does not</h2>
        <p>
          A VPN wraps your traffic in an encrypted tunnel between your device
          and a VPN server. People on the network in between, such as café
          Wi-Fi or your internet provider, see only encrypted packets going to
          that server.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Kind</th>
                <th>Used for</th>
                <th>What it does not do</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Remote-access VPN</td>
                <td>Staff devices reaching internal company systems</td>
                <td>Check that the device is healthy, or limit what a stolen login can reach, unless you add that</td>
              </tr>
              <tr>
                <td>Site-to-site VPN</td>
                <td>Joining two offices, or an office and a cloud network</td>
                <td>Separate the two sites: a breach in one can reach the other unless firewalls sit between them</td>
              </tr>
              <tr>
                <td>Commercial &ldquo;privacy&rdquo; VPN</td>
                <td>Hiding your traffic from the local network; appearing in another country</td>
                <td>Make you anonymous, stop malware or phishing, or protect you from the VPN company itself, which now sees your traffic</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. Which protocol</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Protocol</th>
                <th>Status</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>WireGuard</td>
                <td>Recommended</td>
                <td>Small code base, modern fixed cryptography, built into the Linux kernel, apps for every platform. No built-in user logins: one key pair per device.</td>
              </tr>
              <tr>
                <td>IKEv2 / IPsec</td>
                <td>Good</td>
                <td>Standard for site-to-site links and built into Windows, macOS, iOS and Android. Many options, so configure it from a vetted guide (NIST SP 800-77).</td>
              </tr>
              <tr>
                <td>OpenVPN</td>
                <td>Good</td>
                <td>Mature, runs over TCP or UDP, works through strict networks. Slower and more complex than WireGuard.</td>
              </tr>
              <tr>
                <td>Vendor &ldquo;SSL VPN&rdquo; appliances</td>
                <td>Use with care</td>
                <td>Convenient, but often in the news for critical flaws. Patch within days.</td>
              </tr>
              <tr>
                <td>PPTP, L2TP without IPsec</td>
                <td>Retire</td>
                <td>PPTP&apos;s MS-CHAPv2 authentication has been publicly broken since 2012.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. How WireGuard thinks</h2>
        <ul>
          <li>
            Every device has a <strong>key pair</strong>. The private key stays
            on the device; the public key identifies it to the others.
          </li>
          <li>
            Each side lists its <strong>peers</strong> by public key. There is
            no user name or password: having the private key is the login.
          </li>
          <li>
            <strong>AllowedIPs</strong> does two jobs. For outgoing packets, it
            is a routing table: traffic for these addresses goes to this peer.
            For incoming packets, it is a filter: this peer may only send from
            these addresses. WireGuard calls this cryptokey routing.
          </li>
          <li>
            It is <strong>quiet</strong>: it does not answer packets that are
            not correctly signed, so a scan cannot even tell it is there.
          </li>
        </ul>

        <h2>4. Set up a WireGuard server</h2>
        <p>On a Debian or Ubuntu server, create the server keys:</p>
        <pre>
          <code>{SERVER_KEYS}</code>
        </pre>
        <p>
          Write the configuration. Give each device its own peer entry and its
          own <code>/32</code> address, with a comment saying whose it is:
        </p>
        <pre>
          <code>{SERVER_CONF}</code>
        </pre>
        <p>
          Open the WireGuard port and decide where VPN clients may go. These
          rules extend the ruleset from{' '}
          <Link to="/docs/network-firewalls">Firewalls and Network Segmentation</Link>
          . Replace <code>eth0</code> with your server&apos;s network
          interface:
        </p>
        <pre>
          <code>{VPN_NFT}</code>
        </pre>
        <p>Turn on routing and start the tunnel:</p>
        <pre>
          <code>{START_SERVER}</code>
        </pre>

        <h2>5. Set up a client</h2>
        <p>
          Generate the key pair <strong>on the device</strong> (the WireGuard
          app does this for you) and send only its public key to the admin.
          Then:
        </p>
        <pre>
          <code>{CLIENT_CONF}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Split tunnel</th>
                <th>Full tunnel</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>What goes through the VPN</td>
                <td>Only company networks</td>
                <td>Everything</td>
              </tr>
              <tr>
                <td>For</td>
                <td>Speed and less load on the VPN server; private browsing stays private</td>
                <td>Untrusted networks; company web filtering and monitoring apply everywhere</td>
              </tr>
              <tr>
                <td>Risk</td>
                <td>The device is on the internet and the company network at the same time</td>
                <td>All traffic depends on one server; slower</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>PersistentKeepalive = 25</code> sends a small packet every 25
          seconds, which keeps the tunnel open through home routers and mobile
          networks that forget idle connections.
        </p>

        <h2>6. Check and manage peers</h2>
        <p>
          <code>wg show</code> is your first check. This output comes from a
          test between two local containers (the keys belonged to a throwaway
          lab):
        </p>
        <pre>
          <code>{WG_SHOW}</code>
        </pre>
        <p>
          No &ldquo;latest handshake&rdquo; line means the two sides have never
          talked: check the keys, the endpoint and that UDP 51820 is open.
          Day-to-day changes:
        </p>
        <pre>
          <code>{MANAGE}</code>
        </pre>
        <p>
          WireGuard keys never expire. Rotate them on a schedule (for example
          yearly) and at once when a device is lost or a person leaves. For an
          extra layer against future quantum computers, the WireGuard manual
          describes an optional <code>PresharedKey</code> per peer.
        </p>

        <h2>7. Beyond the classic VPN</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Option</th>
                <th>How it works</th>
                <th>Good fit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Mesh VPN (Tailscale, Headscale, NetBird)</td>
                <td>WireGuard tunnels directly between devices; a control server hands out keys and access rules; login through your identity provider with MFA</td>
                <td>Small teams, many servers, no time to manage keys by hand. Headscale and NetBird can be self-hosted.</td>
              </tr>
              <tr>
                <td>Zero trust network access (ZTNA)</td>
                <td>A proxy checks user, device and context on every request and opens one application, not a network</td>
                <td>Web apps and SSH for staff and contractors; replacing broad VPN access</td>
              </tr>
              <tr>
                <td>SSH bastion (jump host)</td>
                <td>One hardened, logged server is the only SSH entry point</td>
                <td>Admin access to Linux servers</td>
              </tr>
              <tr>
                <td>Cloud session managers</td>
                <td>Shell access through the cloud provider&apos;s API, with no inbound port at all</td>
                <td>Servers in AWS, Google Cloud or Azure</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>A bastion with <code>ProxyJump</code> keeps app servers private:</p>
        <pre>
          <code>{PROXYJUMP}</code>
        </pre>
        <p>
          Your SSH session is still encrypted end to end to the app server,
          and your private key never sits on the bastion. Harden the bastion
          itself as in{' '}
          <Link to="/docs/security-server-hardening">Linux Server Hardening</Link>.
        </p>

        <h2>8. Run remote access safely</h2>
        <ul>
          <li>
            <strong>Never expose RDP, SSH, databases or admin panels directly</strong>{' '}
            to the internet. Put them behind a VPN, ZTNA or a bastion.
          </li>
          <li>
            <strong>Patch gateways fast.</strong> CISA&apos;s Known Exploited
            Vulnerabilities catalog lists dozens of actively exploited flaws in
            VPN and edge gateways from vendors such as Palo Alto Networks,
            Fortinet, Ivanti, Citrix, Cisco and SonicWall.
          </li>
          <li>
            <strong>Use MFA</strong> for any VPN or ZTNA login, preferably
            phishing-resistant (see{' '}
            <Link to="/docs/security-authentication">Authentication, Passwords and Sessions</Link>
            ).
          </li>
          <li>
            <strong>Least privilege.</strong> Give each group access only to
            the networks it needs, using firewall rules on the VPN server.
          </li>
          <li>
            <strong>Offboard the same day.</strong> Remove the person&apos;s
            peers, keys and accounts when they leave.
          </li>
          <li>
            <strong>Log connections</strong> and alert on logins from
            unexpected countries or at unusual times.
          </li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>No RDP, SSH, database or admin port is open to the whole internet.</li>
          <li>The VPN uses WireGuard, IKEv2/IPsec or OpenVPN; PPTP is gone.</li>
          <li>Each device has its own key pair, generated on the device.</li>
          <li>Each peer has a <code>/32</code> AllowedIPs entry and a comment saying whose it is.</li>
          <li>Firewall rules on the VPN server limit where clients can go.</li>
          <li>Logins to the VPN or ZTNA use MFA.</li>
          <li>Gateways are patched within days of a security release.</li>
          <li>Keys are rotated on a schedule and removed the day someone leaves.</li>
          <li>Connections are logged and unusual logins raise an alert.</li>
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
          មនុស្សត្រូវការចូលប្រើប្រព័ន្ធក្រុមហ៊ុនពីផ្ទះ ពីហាងកាហ្វេ និងពេលធ្វើដំណើរ ហើយ admins
          ត្រូវការចូលដល់ servers ដែលមិនគួរបែរមុខទៅ internet ទាល់តែសោះ។ VPN គឺជាចម្លើយមួយ; mesh VPNs,
          zero-trust access និង SSH jump hosts គឺជាចម្លើយផ្សេងទៀត។ ទំព័រនេះពន្យល់ពីអ្វីដែលនីមួយៗការពារ
          រៀបចំ WireGuard មួយជំហានម្តងៗ និងពន្យល់ពីរបៀបដំណើរការការចូលប្រើពីចម្ងាយ
          ដោយមិនឱ្យវាក្លាយជាផ្លូវចូលងាយស្រួលបំផុត។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          Remote-access gateways ស្ថិតក្នុងចំណោមប្រព័ន្ធដែលត្រូវគេវាយប្រហារច្រើនបំផុតលើ internet។
          មិនថាអ្នកជ្រើសរើសអ្វីទេ ត្រូវ patch វាឱ្យលឿន ហើយដាក់ multi-factor authentication នៅមុខវា។
        </div>

        <h2>1. អ្វីដែល VPN ការពារ និងអ្វីដែលវាមិនការពារ</h2>
        <p>
          VPN រុំចរាចរណ៍របស់អ្នកក្នុង tunnel ដែលបានអ៊ិនគ្រីប រវាងឧបករណ៍របស់អ្នក និង VPN server។
          មនុស្សនៅលើបណ្តាញនៅចន្លោះ ដូចជា Wi-Fi ហាងកាហ្វេ ឬអ្នកផ្តល់សេវា internet របស់អ្នក
          ឃើញតែ packets ដែលបានអ៊ិនគ្រីបកំពុងទៅ server នោះប៉ុណ្ណោះ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>ប្រើសម្រាប់</th>
                <th>អ្វីដែលវាមិនធ្វើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Remote-access VPN</td>
                <td>ឧបករណ៍បុគ្គលិកចូលដល់ប្រព័ន្ធខាងក្នុងរបស់ក្រុមហ៊ុន</td>
                <td>ពិនិត្យថាឧបករណ៍មានសុខភាពល្អ ឬកំណត់អ្វីដែល login ដែលត្រូវគេលួចអាចទៅដល់ លុះត្រាតែអ្នកបន្ថែមវា</td>
              </tr>
              <tr>
                <td>Site-to-site VPN</td>
                <td>ភ្ជាប់ការិយាល័យពីរ ឬការិយាល័យ និងបណ្តាញ cloud</td>
                <td>បំបែកទីតាំងទាំងពីរ៖ ការវាយលុកនៅទីតាំងមួយអាចទៅដល់មួយទៀត លុះត្រាតែមាន firewalls នៅចន្លោះ</td>
              </tr>
              <tr>
                <td>&ldquo;Privacy&rdquo; VPN ពាណិជ្ជកម្ម</td>
                <td>លាក់ចរាចរណ៍របស់អ្នកពីបណ្តាញមូលដ្ឋាន; បង្ហាញខ្លួនថានៅប្រទេសផ្សេង</td>
                <td>ធ្វើឱ្យអ្នកអនាមិក ទប់ malware ឬ phishing ឬការពារអ្នកពីក្រុមហ៊ុន VPN ខ្លួនឯង ដែលឥឡូវមើលឃើញចរាចរណ៍របស់អ្នក</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. Protocol មួយណា</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Protocol</th>
                <th>ស្ថានភាព</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>WireGuard</td>
                <td>ណែនាំ</td>
                <td>Code តូច cryptography ទំនើបដែលកំណត់ថេរ មានក្នុង Linux kernel មាន apps សម្រាប់គ្រប់ platform។ គ្មាន user logins ស្រាប់៖ key pair មួយសម្រាប់ឧបករណ៍មួយ។</td>
              </tr>
              <tr>
                <td>IKEv2 / IPsec</td>
                <td>ល្អ</td>
                <td>ស្តង់ដារសម្រាប់ site-to-site ហើយមានក្នុង Windows, macOS, iOS និង Android។ មានជម្រើសច្រើន ដូច្នេះកំណត់វាតាមមគ្គុទ្ទេសក៍ដែលទុកចិត្តបាន (NIST SP 800-77)។</td>
              </tr>
              <tr>
                <td>OpenVPN</td>
                <td>ល្អ</td>
                <td>ចាស់ទុំ ដំណើរការលើ TCP ឬ UDP ឆ្លងកាត់បណ្តាញតឹងរ៉ឹងបាន។ យឺត និងស្មុគស្មាញជាង WireGuard។</td>
              </tr>
              <tr>
                <td>ឧបករណ៍ &ldquo;SSL VPN&rdquo; របស់ក្រុមហ៊ុនលក់</td>
                <td>ប្រើដោយប្រុងប្រយ័ត្ន</td>
                <td>ងាយស្រួល ប៉ុន្តែច្រើនតែមានក្នុងព័ត៌មានដោយសារចន្លោះប្រហោងធ្ងន់ធ្ងរ។ Patch ក្នុងរយៈពេលប៉ុន្មានថ្ងៃ។</td>
              </tr>
              <tr>
                <td>PPTP, L2TP គ្មាន IPsec</td>
                <td>ឈប់ប្រើ</td>
                <td>ការផ្ទៀងផ្ទាត់ MS-CHAPv2 របស់ PPTP ត្រូវបានបំបែកជាសាធារណៈតាំងពីឆ្នាំ 2012។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. របៀបដែល WireGuard គិត</h2>
        <ul>
          <li>
            ឧបករណ៍នីមួយៗមាន <strong>key pair</strong>។ Private key នៅលើឧបករណ៍; public key
            សម្គាល់វាចំពោះឧបករណ៍ផ្សេងទៀត។
          </li>
          <li>
            ម្ខាងៗរាយ <strong>peers</strong> របស់វាតាម public key។ គ្មាន user name ឬ password ទេ៖
            ការមាន private key គឺជាការ login។
          </li>
          <li>
            <strong>AllowedIPs</strong> ធ្វើការងារពីរ។ សម្រាប់ packets ចេញ វាជា routing table៖
            ចរាចរណ៍សម្រាប់ addresses ទាំងនេះទៅ peer នេះ។ សម្រាប់ packets ចូល វាជាតម្រង៖ peer នេះអាចផ្ញើបានតែពី
            addresses ទាំងនេះ។ WireGuard ហៅវាថា cryptokey routing។
          </li>
          <li>
            វា<strong>ស្ងាត់</strong>៖ វាមិនឆ្លើយតប packets ដែលមិនបានចុះហត្ថលេខាត្រឹមត្រូវទេ ដូច្នេះការស្កេនមិនអាចដឹងថាវានៅទីនោះផង។
          </li>
        </ul>

        <h2>4. រៀបចំ WireGuard server</h2>
        <p>លើ Debian ឬ Ubuntu server បង្កើត keys របស់ server៖</p>
        <pre>
          <code>{SERVER_KEYS}</code>
        </pre>
        <p>
          សរសេរ configuration។ ផ្តល់ peer entry ផ្ទាល់ខ្លួន និង address <code>/32</code> ផ្ទាល់ខ្លួនឱ្យឧបករណ៍នីមួយៗ
          ជាមួយ comment ប្រាប់ថាជារបស់នរណា៖
        </p>
        <pre>
          <code>{SERVER_CONF}</code>
        </pre>
        <p>
          បើក WireGuard port ហើយសម្រេចថា VPN clients អាចទៅណាបាន។ ច្បាប់ទាំងនេះពង្រីក ruleset ពី{' '}
          <Link to="/docs/network-firewalls">Firewalls និងការបែងចែកបណ្តាញ</Link>
          ។ ជំនួស <code>eth0</code> ដោយ network interface របស់ server អ្នក៖
        </p>
        <pre>
          <code>{VPN_NFT}</code>
        </pre>
        <p>បើក routing ហើយចាប់ផ្តើម tunnel៖</p>
        <pre>
          <code>{START_SERVER}</code>
        </pre>

        <h2>5. រៀបចំ client</h2>
        <p>
          បង្កើត key pair <strong>នៅលើឧបករណ៍</strong> (WireGuard app ធ្វើវាឱ្យអ្នក)
          ហើយផ្ញើតែ public key របស់វាទៅ admin ប៉ុណ្ណោះ។ បន្ទាប់មក៖
        </p>
        <pre>
          <code>{CLIENT_CONF}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Split tunnel</th>
                <th>Full tunnel</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>អ្វីដែលឆ្លងកាត់ VPN</td>
                <td>តែបណ្តាញក្រុមហ៊ុនប៉ុណ្ណោះ</td>
                <td>អ្វីៗទាំងអស់</td>
              </tr>
              <tr>
                <td>សម្រាប់</td>
                <td>ល្បឿន និងបន្ទុកតិចលើ VPN server; ការរុករកផ្ទាល់ខ្លួននៅតែឯកជន</td>
                <td>បណ្តាញមិនគួរទុកចិត្ត; ការត្រង web និងការតាមដានរបស់ក្រុមហ៊ុនអនុវត្តគ្រប់ទីកន្លែង</td>
              </tr>
              <tr>
                <td>ហានិភ័យ</td>
                <td>ឧបករណ៍នៅលើ internet និងបណ្តាញក្រុមហ៊ុនក្នុងពេលតែមួយ</td>
                <td>ចរាចរណ៍ទាំងអស់ពឹងលើ server មួយ; យឺតជាង</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>PersistentKeepalive = 25</code> ផ្ញើ packet តូចមួយរៀងរាល់ 25 វិនាទី
          ដែលរក្សា tunnel ឱ្យនៅបើក ឆ្លងកាត់ routers ផ្ទះ និងបណ្តាញទូរស័ព្ទ ដែលភ្លេចការតភ្ជាប់ទំនេរ។
        </p>

        <h2>6. ពិនិត្យ និងគ្រប់គ្រង peers</h2>
        <p>
          <code>wg show</code> គឺជាការពិនិត្យដំបូងរបស់អ្នក។ Output នេះមកពីការសាកល្បងរវាង containers
          ពីរលើម៉ាស៊ីន (keys ជារបស់ lab ដែលបោះចោលរួច)៖
        </p>
        <pre>
          <code>{WG_SHOW}</code>
        </pre>
        <p>
          គ្មានបន្ទាត់ &ldquo;latest handshake&rdquo; មានន័យថាភាគីទាំងពីរមិនដែលនិយាយគ្នាទេ៖ ពិនិត្យ keys,
          endpoint និងថា UDP 51820 បើក។ ការផ្លាស់ប្តូរប្រចាំថ្ងៃ៖
        </p>
        <pre>
          <code>{MANAGE}</code>
        </pre>
        <p>
          WireGuard keys មិនដែលផុតកំណត់ទេ។ ប្តូរវាតាមកាលវិភាគ (ឧទាហរណ៍ប្រចាំឆ្នាំ)
          ហើយភ្លាមៗនៅពេលឧបករណ៍បាត់ ឬមនុស្សម្នាក់ឈប់ធ្វើការ។ សម្រាប់ស្រទាប់បន្ថែមប្រឆាំងនឹង quantum computers
          នាពេលអនាគត សៀវភៅណែនាំ WireGuard ពិពណ៌នាអំពី <code>PresharedKey</code> ជាជម្រើសសម្រាប់ peer នីមួយៗ។
        </p>

        <h2>7. លើសពី VPN បុរាណ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ជម្រើស</th>
                <th>របៀបដែលវាដំណើរការ</th>
                <th>សមស្របសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Mesh VPN (Tailscale, Headscale, NetBird)</td>
                <td>WireGuard tunnels ផ្ទាល់រវាងឧបករណ៍; control server ចែក keys និងច្បាប់សិទ្ធិចូល; login តាម identity provider របស់អ្នកជាមួយ MFA</td>
                <td>ក្រុមតូច servers ច្រើន គ្មានពេលគ្រប់គ្រង keys ដោយដៃ។ Headscale និង NetBird អាច self-host បាន។</td>
              </tr>
              <tr>
                <td>Zero trust network access (ZTNA)</td>
                <td>Proxy ពិនិត្យអ្នកប្រើ ឧបករណ៍ និងបរិបទលើរាល់សំណើ ហើយបើក application មួយ មិនមែនបណ្តាញទេ</td>
                <td>Web apps និង SSH សម្រាប់បុគ្គលិក និងអ្នកម៉ៅការ; ជំនួសសិទ្ធិចូល VPN ទូលាយ</td>
              </tr>
              <tr>
                <td>SSH bastion (jump host)</td>
                <td>Server មួយដែលបានពង្រឹង និងកត់ត្រា គឺជាច្រកចូល SSH តែមួយគត់</td>
                <td>សិទ្ធិចូល admin ទៅ Linux servers</td>
              </tr>
              <tr>
                <td>Cloud session managers</td>
                <td>ចូល shell តាម API របស់អ្នកផ្តល់សេវា cloud ដោយគ្មាន inbound port ទាល់តែសោះ</td>
                <td>Servers ក្នុង AWS, Google Cloud ឬ Azure</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Bastion ជាមួយ <code>ProxyJump</code> រក្សា app servers ឱ្យនៅឯកជន៖</p>
        <pre>
          <code>{PROXYJUMP}</code>
        </pre>
        <p>
          SSH session របស់អ្នកនៅតែត្រូវបានអ៊ិនគ្រីបពីចុងម្ខាងទៅចុងម្ខាងទៅ app server ហើយ private key
          របស់អ្នកមិនដែលនៅលើ bastion ទេ។ ពង្រឹង bastion ខ្លួនឯងដូចក្នុង{' '}
          <Link to="/docs/security-server-hardening">ការពង្រឹងសុវត្ថិភាព Linux Server</Link>។
        </p>

        <h2>8. ដំណើរការការចូលប្រើពីចម្ងាយដោយសុវត្ថិភាព</h2>
        <ul>
          <li>
            <strong>កុំបើក RDP, SSH, databases ឬ admin panels ដោយផ្ទាល់</strong> ទៅ internet ឱ្យសោះ។
            ដាក់វានៅក្រោយ VPN, ZTNA ឬ bastion។
          </li>
          <li>
            <strong>Patch gateways ឱ្យលឿន។</strong> កាតាឡុក Known Exploited Vulnerabilities របស់ CISA
            រាយចន្លោះប្រហោងរាប់សិបដែលកំពុងត្រូវគេកេងប្រវ័ញ្ចក្នុង VPN និង edge gateways ពីក្រុមហ៊ុនដូចជា
            Palo Alto Networks, Fortinet, Ivanti, Citrix, Cisco និង SonicWall។
          </li>
          <li>
            <strong>ប្រើ MFA</strong> សម្រាប់រាល់ការ login VPN ឬ ZTNA ល្អបំផុតគឺប្រភេទដែលធន់នឹង phishing (មើល{' '}
            <Link to="/docs/security-authentication">ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណ ពាក្យសម្ងាត់ និង Sessions</Link>
            )។
          </li>
          <li>
            <strong>សិទ្ធិតិចបំផុត។</strong> ផ្តល់ឱ្យក្រុមនីមួយៗសិទ្ធិចូលតែបណ្តាញដែលវាត្រូវការ
            ដោយប្រើច្បាប់ firewall លើ VPN server។
          </li>
          <li>
            <strong>ដកសិទ្ធិក្នុងថ្ងៃដដែល។</strong> ដក peers, keys និងគណនីរបស់មនុស្សម្នាក់ នៅពេលគាត់ឈប់ធ្វើការ។
          </li>
          <li>
            <strong>កត់ត្រាការតភ្ជាប់</strong> ហើយជូនដំណឹងពេលមាន login ពីប្រទេសដែលមិនរំពឹងទុក ឬនៅម៉ោងមិនធម្មតា។
          </li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គ្មាន port RDP, SSH, database ឬ admin ណាបើកទៅ internet ទាំងមូលទេ។</li>
          <li>VPN ប្រើ WireGuard, IKEv2/IPsec ឬ OpenVPN; PPTP លែងមានហើយ។</li>
          <li>ឧបករណ៍នីមួយៗមាន key pair ផ្ទាល់ខ្លួន ដែលបង្កើតនៅលើឧបករណ៍។</li>
          <li>Peer នីមួយៗមាន AllowedIPs <code>/32</code> និង comment ប្រាប់ថាជារបស់នរណា។</li>
          <li>ច្បាប់ firewall លើ VPN server កំណត់កន្លែងដែល clients អាចទៅបាន។</li>
          <li>ការ login ទៅ VPN ឬ ZTNA ប្រើ MFA។</li>
          <li>Gateways ត្រូវបាន patch ក្នុងរយៈពេលប៉ុន្មានថ្ងៃក្រោយការចេញ security release។</li>
          <li>Keys ត្រូវបានប្តូរតាមកាលវិភាគ ហើយដកចេញនៅថ្ងៃដែលមនុស្សម្នាក់ឈប់ធ្វើការ។</li>
          <li>ការតភ្ជាប់ត្រូវបានកត់ត្រា ហើយការ login មិនធម្មតាបង្កើតការជូនដំណឹង។</li>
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
