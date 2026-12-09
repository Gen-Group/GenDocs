import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { wifiLearn as learn } from './wifiLearn'

const LAYOUT = `                 Internet
                     |
               [ Router / firewall ]
          ___________|______________________________
         |                  |                       |
   Staff network       Guest network          Devices network (IoT)
   WPA3 / WPA2-AES     WPA3 or own password    printers, cameras, POS
   laptops, phones     isolated from others    only what they need
   can reach printer   internet only           no access to staff network`

const references = [
  { href: 'https://www.wi-fi.org/security', en: 'Wi-Fi Alliance: Wi-Fi security (WPA3, Enhanced Open)', km: 'Wi-Fi Alliance: សុវត្ថិភាព Wi-Fi (WPA3, Enhanced Open)' },
  { href: 'https://www.cisa.gov/news-events/news/securing-wireless-networks', en: 'CISA: Securing wireless networks', km: 'CISA: ការធានាសុវត្ថិភាពបណ្តាញឥតខ្សែ' },
  { href: 'https://www.cisa.gov/news-events/news/home-network-security', en: 'CISA: Home network security', km: 'CISA: សុវត្ថិភាពបណ្តាញផ្ទះ' },
  { href: 'https://media.defense.gov/2023/Feb/22/2003165170/-1/-1/0/CSI_BEST_PRACTICES_FOR_SECURING_YOUR_HOME_NETWORK.PDF', en: 'NSA: Best practices for securing your home network (PDF)', km: 'NSA: ការអនុវត្តល្អសម្រាប់ការពារបណ្តាញផ្ទះ (PDF)' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/153/final', en: 'NIST SP 800-153: Guidelines for securing wireless LANs', km: 'NIST SP 800-153: គោលការណ៍ណែនាំការពារ wireless LANs' },
  { href: 'https://www.krackattacks.com/', en: 'KRACK: key reinstallation attacks on WPA2 (2017)', km: 'KRACK: ការវាយប្រហារលើ WPA2 (2017)' },
  { href: 'https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online', en: 'UK NCSC: Top tips for staying secure online', km: 'UK NCSC: គន្លឹះសំខាន់ៗដើម្បីមានសុវត្ថិភាពលើអ៊ីនធឺណិត' },
  { href: 'https://www.quad9.net/', en: 'Quad9 protective DNS', km: 'Quad9 protective DNS' },
  { href: 'https://developers.cloudflare.com/1.1.1.1/setup/', en: 'Cloudflare 1.1.1.1 for Families', km: 'Cloudflare 1.1.1.1 for Families' },
]

export const wifiDoc: Doc = {
  id: 'doc-network-wifi',
  slug: 'network-wifi',
  title: {
    en: 'Wi-Fi, Home and Office Network Security',
    km: 'សុវត្ថិភាព Wi-Fi បណ្តាញផ្ទះ និងការិយាល័យ',
  },
  categoryId: 'network-security',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Your router is the front door of every device at home or in a small
          office. A weak Wi-Fi password, an old router or one flat network for
          staff, guests and cameras makes an attacker&apos;s job easy. This page
          explains the Wi-Fi security modes in plain words, then walks through
          hardening the router, splitting the network and using public Wi-Fi
          safely.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Only change settings on routers and networks you own or manage.
          Testing other people&apos;s Wi-Fi, even &ldquo;just to see&rdquo;, is
          illegal in most countries.
        </div>

        <h2>1. What can go wrong</h2>
        <ul>
          <li><strong>Outsiders join your network</strong> because the password is weak, shared widely or never changed.</li>
          <li><strong>Someone reads traffic</strong> on an open or old (WEP, WPA) network.</li>
          <li><strong>The router itself is taken over</strong> through a default admin password, an old firmware bug or remote admin left open to the internet.</li>
          <li><strong>One weak device spreads trouble</strong>: a cheap camera with a known bug sits on the same network as the accounts laptop.</li>
          <li><strong>A fake access point</strong> (an &ldquo;evil twin&rdquo;) copies your network name to trick devices into joining it.</li>
        </ul>

        <h2>2. Wi-Fi security modes</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Mode</th>
                <th>What it is</th>
                <th>Verdict</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Open</td>
                <td>No password, no encryption.</td>
                <td>Avoid. Use Enhanced Open for public networks instead.</td>
              </tr>
              <tr>
                <td>WEP</td>
                <td>The first Wi-Fi encryption, from 1999.</td>
                <td>Broken. Can be cracked in minutes. Replace the device.</td>
              </tr>
              <tr>
                <td>WPA (TKIP)</td>
                <td>A quick fix for WEP.</td>
                <td>Obsolete. Turn off TKIP everywhere.</td>
              </tr>
              <tr>
                <td>WPA2-Personal (AES/CCMP)</td>
                <td>Shared password; the standard since 2004.</td>
                <td>Acceptable with a long password and patched devices. Weak passwords can be guessed offline.</td>
              </tr>
              <tr>
                <td>WPA3-Personal (SAE)</td>
                <td>Shared password with a new handshake (2018).</td>
                <td>Best for home. Resists offline password guessing.</td>
              </tr>
              <tr>
                <td>WPA2/WPA3 transition</td>
                <td>Lets old WPA2-only devices and new WPA3 devices share one network.</td>
                <td>Good bridge while you still have old devices.</td>
              </tr>
              <tr>
                <td>Wi-Fi Enhanced Open (OWE)</td>
                <td>No password, but each device&apos;s traffic is encrypted.</td>
                <td>Best choice for a café or guest network without a password.</td>
              </tr>
              <tr>
                <td>WPA2/WPA3-Enterprise (802.1X)</td>
                <td>Each person logs in with their own account through a RADIUS server.</td>
                <td>Best for offices with more than a handful of staff.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The 6 GHz band (Wi-Fi 6E and Wi-Fi 7) only allows WPA3 or Enhanced
          Open, so new hardware pushes everyone forward. Also keep{' '}
          <strong>Protected Management Frames</strong> (PMF, 802.11w) on; WPA3
          requires it and it stops simple &ldquo;disconnect&rdquo; tricks.
        </p>
        <p>
          In 2017 the KRACK research showed flaws in the WPA2 handshake itself.
          They were fixed with software updates on phones, laptops and routers.
          That is the general lesson: the mode matters, but so do updates.
        </p>

        <h2>3. Personal or Enterprise?</h2>
        <p>
          With <strong>Personal</strong> mode everyone shares one password.
          When a staff member leaves, you must change it on every device, so in
          practice nobody does. With <strong>Enterprise</strong> mode each
          person has their own login, often their normal work account.
          Removing one person removes their Wi-Fi access too, and logs show
          who connected.
        </p>
        <p>
          A small office can start with WPA3-Personal and a password that is
          changed when people leave. Many business access points and cloud
          identity services include RADIUS, which makes Enterprise mode
          reachable once you grow.
        </p>

        <h2>4. Password and WPS</h2>
        <ul>
          <li>Use a passphrase of at least 15 characters, for example four or five random words. Length beats symbols.</li>
          <li>Do not use the business name, phone number or address.</li>
          <li>Change the default Wi-Fi password printed on the router label; such labels are often photographed.</li>
          <li><strong>Turn off WPS.</strong> The PIN method has a design flaw known since 2011 that lets an attacker nearby recover the password. The push-button method is safer but rarely needed.</li>
        </ul>

        <h2>5. Harden the router</h2>
        <ol>
          <li><strong>Change the admin password</strong> of the router&apos;s web page. It is a different password from the Wi-Fi password.</li>
          <li><strong>Update the firmware</strong> and turn on automatic updates if the router offers them.</li>
          <li><strong>Turn off remote administration</strong> (management from the internet) unless you truly need it, and then allow only a VPN. See <Link to="/docs/network-vpn">VPNs and secure remote access</Link>.</li>
          <li><strong>Turn off UPnP.</strong> It lets any program on your network open ports to the internet without asking.</li>
          <li><strong>Close port forwards</strong> you no longer use. Every open port is a door; see <Link to="/docs/network-firewalls">Firewalls and segmentation</Link>.</li>
          <li><strong>Set protective DNS</strong> (Quad9 or Cloudflare 1.1.1.2) on the router so every device benefits. See <Link to="/docs/network-dns-email">DNS and Email Security</Link>.</li>
          <li><strong>Check connected devices</strong> in the router page now and then. Remove what you do not recognise and change the Wi-Fi password.</li>
        </ol>

        <h2>6. End-of-life routers</h2>
        <p>
          Routers have a support life. When the maker stops releasing
          firmware, new bugs are never fixed, and attackers build botnets from
          exactly these devices (see <Link to="/docs/ddos-fundamentals">DDoS Fundamentals</Link>).
          Look up your model on the maker&apos;s website. If it is marked
          end-of-life or the last firmware is years old, replace it. A router
          from your internet provider can usually be swapped by asking them.
        </p>

        <h2>7. Split the network</h2>
        <p>
          Not every device should be able to talk to every other device.
          Separate networks limit the damage when one device is compromised.
        </p>
        <ul>
          <li><strong>Guest network</strong>: visitors get internet only. Turn on &ldquo;client isolation&rdquo; or &ldquo;AP isolation&rdquo; so guests cannot see each other.</li>
          <li><strong>Devices network (IoT)</strong>: smart TVs, cameras, printers and speakers go on their own network or VLAN. Many home routers call this an IoT network.</li>
          <li><strong>Main network</strong>: your laptops and phones.</li>
        </ul>
        <p>For a small office or shop, a layout like this works well:</p>
        <pre>
          <code>{LAYOUT}</code>
        </pre>
        <p>
          The point-of-sale terminal deserves its own network or at least the
          devices network, never the guest network. Card payment providers
          often require this.
        </p>

        <h2>8. Rogue access points and evil twins</h2>
        <p>
          A rogue access point is one plugged into your network without
          permission, for example a cheap router a staff member brings in. An
          evil twin is a fake network with the same name as yours, set up
          nearby to catch devices. To reduce the risk:
        </p>
        <ul>
          <li>Use Enterprise mode with certificate checks on devices; they then refuse a fake network.</li>
          <li>Let business access points scan for unknown networks using your name; most can alert on this.</li>
          <li>Tell staff not to plug their own routers or extenders into the office network.</li>
          <li>Use HTTPS everywhere (see <Link to="/docs/security-https-headers">HTTPS, TLS and Security Headers</Link>) so a fake network still cannot read or change pages.</li>
        </ul>

        <h2>9. Using public Wi-Fi safely</h2>
        <p>
          Almost every site now uses HTTPS, so public Wi-Fi is less dangerous
          than it used to be. The remaining risks are fake networks, fake login
          pages and devices that join networks automatically.
        </p>
        <ul>
          <li>Check the exact network name with staff. &ldquo;Cafe_Free_WiFi&rdquo; next to &ldquo;Cafe Free WiFi&rdquo; is a warning sign.</li>
          <li>Never enter passwords in a captive portal (the sign-in page) beyond what it obviously needs, such as a room number.</li>
          <li>Watch for certificate warnings in the browser. Do not click through them.</li>
          <li>For sensitive work, use your phone&apos;s mobile hotspot or a trusted VPN.</li>
          <li>Turn off auto-join for public networks, and forget networks you no longer use.</li>
          <li>Keep the device firewall on and file sharing off.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Wi-Fi uses WPA3-Personal, or WPA2/WPA3 transition, with TKIP and WEP off.</li>
          <li>The Wi-Fi passphrase is long and not printed or shared widely.</li>
          <li>WPS is off.</li>
          <li>The router admin password is changed and unique.</li>
          <li>Firmware is current, and the router is not end-of-life.</li>
          <li>Remote administration and UPnP are off; unused port forwards are closed.</li>
          <li>Guests and smart devices are on separate networks from staff or family devices.</li>
          <li>The router uses a protective DNS resolver.</li>
          <li>Offices with many staff use Enterprise mode, or change the password when people leave.</li>
          <li>Everyone knows the safe habits for public Wi-Fi.</li>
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
          Router របស់អ្នកគឺជាទ្វារមុខនៃគ្រប់ឧបករណ៍នៅផ្ទះ ឬនៅការិយាល័យតូច។ Wi-Fi password ខ្សោយ router ចាស់
          ឬបណ្តាញតែមួយសម្រាប់បុគ្គលិក ភ្ញៀវ និងកាមេរ៉ា ធ្វើឱ្យការងាររបស់អ្នកវាយប្រហារងាយស្រួល។ ទំព័រនេះពន្យល់ពី
          Wi-Fi security modes ជាពាក្យសាមញ្ញ បន្ទាប់មកណែនាំពីការពង្រឹង router ការបំបែកបណ្តាញ និងការប្រើ
          Wi-Fi សាធារណៈដោយសុវត្ថិភាព។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          ផ្លាស់ប្តូរការកំណត់តែលើ routers និងបណ្តាញដែលអ្នកជាម្ចាស់ ឬគ្រប់គ្រងប៉ុណ្ណោះ។ ការសាកល្បង Wi-Fi
          របស់អ្នកដទៃ សូម្បីតែ &ldquo;គ្រាន់តែមើល&rdquo; ក៏ខុសច្បាប់នៅប្រទេសភាគច្រើនដែរ។
        </div>

        <h2>1. អ្វីដែលអាចខុស</h2>
        <ul>
          <li><strong>មនុស្សខាងក្រៅចូលបណ្តាញរបស់អ្នក</strong> ព្រោះ password ខ្សោយ ចែករំលែកទូលំទូលាយ ឬមិនដែលប្តូរ។</li>
          <li><strong>នរណាម្នាក់អាន traffic</strong> លើបណ្តាញបើកចំហ ឬបណ្តាញចាស់ (WEP, WPA)។</li>
          <li><strong>Router ខ្លួនវាត្រូវបានដណ្តើម</strong> តាមរយៈ admin password លំនាំដើម កំហុស firmware ចាស់ ឬ remote admin ដែលបើកទុកទៅអ៊ីនធឺណិត។</li>
          <li><strong>ឧបករណ៍ខ្សោយមួយរាលដាលបញ្ហា</strong>៖ កាមេរ៉ាថោកដែលមានកំហុសដែលគេស្គាល់ ស្ថិតនៅលើបណ្តាញតែមួយជាមួយ laptop គណនេយ្យ។</li>
          <li><strong>Access point ក្លែងក្លាយ</strong> (&ldquo;evil twin&rdquo;) ចម្លងឈ្មោះបណ្តាញរបស់អ្នក ដើម្បីបោកឧបករណ៍ឱ្យភ្ជាប់វា។</li>
        </ul>

        <h2>2. Wi-Fi security modes</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Mode</th>
                <th>វាជាអ្វី</th>
                <th>ការវាយតម្លៃ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Open</td>
                <td>គ្មាន password គ្មានការ encrypt។</td>
                <td>ជៀសវាង។ ប្រើ Enhanced Open សម្រាប់បណ្តាញសាធារណៈជំនួសវិញ។</td>
              </tr>
              <tr>
                <td>WEP</td>
                <td>ការ encrypt Wi-Fi ដំបូងគេ ពីឆ្នាំ 1999។</td>
                <td>ខូចហើយ។ អាចបំបែកបានក្នុងប៉ុន្មាននាទី។ ប្តូរឧបករណ៍ចោល។</td>
              </tr>
              <tr>
                <td>WPA (TKIP)</td>
                <td>ការជួសជុលបណ្តោះអាសន្នសម្រាប់ WEP។</td>
                <td>ហួសសម័យ។ បិទ TKIP នៅគ្រប់កន្លែង។</td>
              </tr>
              <tr>
                <td>WPA2-Personal (AES/CCMP)</td>
                <td>Password រួម; ស្តង់ដារតាំងពីឆ្នាំ 2004។</td>
                <td>អាចទទួលយកបាន ជាមួយ password វែង និងឧបករណ៍ដែលបាន update។ Passwords ខ្សោយអាចត្រូវទាយ offline។</td>
              </tr>
              <tr>
                <td>WPA3-Personal (SAE)</td>
                <td>Password រួមជាមួយ handshake ថ្មី (2018)។</td>
                <td>ល្អបំផុតសម្រាប់ផ្ទះ។ ទប់ទល់នឹងការទាយ password offline។</td>
              </tr>
              <tr>
                <td>WPA2/WPA3 transition</td>
                <td>អនុញ្ញាតឱ្យឧបករណ៍ចាស់ដែលស្គាល់តែ WPA2 និងឧបករណ៍ WPA3 ថ្មី ប្រើបណ្តាញតែមួយ។</td>
                <td>ស្ពានល្អ ខណៈដែលអ្នកនៅមានឧបករណ៍ចាស់។</td>
              </tr>
              <tr>
                <td>Wi-Fi Enhanced Open (OWE)</td>
                <td>គ្មាន password ប៉ុន្តែ traffic របស់ឧបករណ៍នីមួយៗត្រូវបាន encrypt។</td>
                <td>ជម្រើសល្អបំផុតសម្រាប់ហាងកាហ្វេ ឬបណ្តាញភ្ញៀវដែលគ្មាន password។</td>
              </tr>
              <tr>
                <td>WPA2/WPA3-Enterprise (802.1X)</td>
                <td>មនុស្សម្នាក់ៗ login ដោយគណនីផ្ទាល់ខ្លួន តាមរយៈ RADIUS server។</td>
                <td>ល្អបំផុតសម្រាប់ការិយាល័យដែលមានបុគ្គលិកច្រើនជាងពីរបីនាក់។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ប៉ុស្តិ៍ 6 GHz (Wi-Fi 6E និង Wi-Fi 7) អនុញ្ញាតតែ WPA3 ឬ Enhanced Open ប៉ុណ្ណោះ
          ដូច្នេះ hardware ថ្មីជំរុញគ្រប់គ្នាទៅមុខ។ ត្រូវបើក <strong>Protected Management Frames</strong>{' '}
          (PMF, 802.11w) ផងដែរ; WPA3 តម្រូវវា ហើយវាបញ្ឈប់ល្បិច &ldquo;ផ្តាច់&rdquo; សាមញ្ញៗ។
        </p>
        <p>
          នៅឆ្នាំ 2017 ការស្រាវជ្រាវ KRACK បានបង្ហាញកំហុសនៅក្នុង WPA2 handshake ខ្លួនវា។ វាត្រូវបានជួសជុលដោយ
          software updates លើទូរស័ព្ទ laptops និង routers។ នោះជាមេរៀនទូទៅ៖ mode សំខាន់ ប៉ុន្តែ updates
          ក៏សំខាន់ដែរ។
        </p>

        <h2>3. Personal ឬ Enterprise?</h2>
        <p>
          ជាមួយ mode <strong>Personal</strong> គ្រប់គ្នាចែករំលែក password តែមួយ។ នៅពេលបុគ្គលិកម្នាក់ចាកចេញ
          អ្នកត្រូវប្តូរវានៅលើគ្រប់ឧបករណ៍ ដូច្នេះតាមការពិតគ្មាននរណាធ្វើទេ។ ជាមួយ mode{' '}
          <strong>Enterprise</strong> មនុស្សម្នាក់ៗមាន login ផ្ទាល់ខ្លួន ជាញឹកញាប់ជាគណនីការងារធម្មតារបស់ពួកគេ។
          ការដកមនុស្សម្នាក់ចេញ ក៏ដកសិទ្ធិ Wi-Fi របស់គេដែរ ហើយ logs បង្ហាញថាអ្នកណាបានភ្ជាប់។
        </p>
        <p>
          ការិយាល័យតូចអាចចាប់ផ្តើមជាមួយ WPA3-Personal និង password ដែលត្រូវប្តូរនៅពេលមនុស្សចាកចេញ។
          Business access points និង cloud identity services ជាច្រើនមាន RADIUS ដែលធ្វើឱ្យ mode
          Enterprise អាចប្រើបាន នៅពេលអ្នកធំឡើង។
        </p>

        <h2>4. Password និង WPS</h2>
        <ul>
          <li>ប្រើ passphrase យ៉ាងហោចណាស់ 15 តួអក្សរ ឧទាហរណ៍ពាក្យចៃដន្យបួន ឬប្រាំ។ ប្រវែងល្អជាងនិមិត្តសញ្ញា។</li>
          <li>កុំប្រើឈ្មោះអាជីវកម្ម លេខទូរស័ព្ទ ឬអាសយដ្ឋាន។</li>
          <li>ប្តូរ Wi-Fi password លំនាំដើមដែលបោះពុម្ពលើស្លាក router; ស្លាកបែបនេះច្រើនតែត្រូវបានថតរូប។</li>
          <li><strong>បិទ WPS។</strong> វិធី PIN មានកំហុសក្នុងការរចនាដែលគេស្គាល់តាំងពីឆ្នាំ 2011 ដែលអនុញ្ញាតឱ្យអ្នកវាយប្រហារនៅជិតៗ យក password មកវិញ។ វិធីចុចប៊ូតុងមានសុវត្ថិភាពជាង ប៉ុន្តែកម្រត្រូវការណាស់។</li>
        </ul>

        <h2>5. ពង្រឹង router</h2>
        <ol>
          <li><strong>ប្តូរ admin password</strong> នៃទំព័រ web របស់ router។ វាជា password ខុសពី Wi-Fi password។</li>
          <li><strong>Update firmware</strong> ហើយបើក automatic updates បើ router ផ្តល់ជូន។</li>
          <li><strong>បិទ remote administration</strong> (ការគ្រប់គ្រងពីអ៊ីនធឺណិត) លុះត្រាតែអ្នកពិតជាត្រូវការ ហើយពេលនោះអនុញ្ញាតតែតាម VPN។ មើល <Link to="/docs/network-vpn">VPNs និងការចូលពីចម្ងាយដោយសុវត្ថិភាព</Link>។</li>
          <li><strong>បិទ UPnP។</strong> វាអនុញ្ញាតឱ្យកម្មវិធីណាមួយលើបណ្តាញរបស់អ្នក បើក ports ទៅអ៊ីនធឺណិតដោយមិនសួរ។</li>
          <li><strong>បិទ port forwards</strong> ដែលអ្នកលែងប្រើ។ Port បើកនីមួយៗគឺជាទ្វារមួយ; មើល <Link to="/docs/network-firewalls">Firewalls និង segmentation</Link>។</li>
          <li><strong>កំណត់ protective DNS</strong> (Quad9 ឬ Cloudflare 1.1.1.2) លើ router ដើម្បីឱ្យគ្រប់ឧបករណ៍ទទួលផល។ មើល <Link to="/docs/network-dns-email">សុវត្ថិភាព DNS និង Email</Link>។</li>
          <li><strong>ពិនិត្យឧបករណ៍ដែលបានភ្ជាប់</strong> ក្នុងទំព័រ router ម្តងម្កាល។ ដកចេញអ្វីដែលអ្នកមិនស្គាល់ ហើយប្តូរ Wi-Fi password។</li>
        </ol>

        <h2>6. Routers ដែលអស់ជីវិតគាំទ្រ</h2>
        <p>
          Routers មានរយៈពេលគាំទ្រ។ នៅពេលក្រុមហ៊ុនផលិតឈប់ចេញ firmware កំហុសថ្មីៗមិនដែលត្រូវបានជួសជុលទេ
          ហើយអ្នកវាយប្រហារបង្កើត botnets ពីឧបករណ៍ទាំងនេះយ៉ាងពិតប្រាកដ (មើល{' '}
          <Link to="/docs/ddos-fundamentals">មូលដ្ឋានគ្រឹះ DDoS</Link>)។ រកមើលម៉ូដែលរបស់អ្នកលើគេហទំព័ររបស់ក្រុមហ៊ុនផលិត។
          បើវាត្រូវបានសម្គាល់ថា end-of-life ឬ firmware ចុងក្រោយមានអាយុច្រើនឆ្នាំ ចូរប្តូរវា។ Router ពី internet
          provider របស់អ្នក ជាធម្មតាអាចប្តូរបានដោយសួរពួកគេ។
        </p>

        <h2>7. បំបែកបណ្តាញ</h2>
        <p>
          មិនមែនគ្រប់ឧបករណ៍គួរអាចនិយាយជាមួយគ្រប់ឧបករណ៍ផ្សេងទៀតនោះទេ។ បណ្តាញដាច់ដោយឡែកកំណត់ការខូចខាត
          នៅពេលឧបករណ៍មួយត្រូវបានវាយលុក។
        </p>
        <ul>
          <li><strong>បណ្តាញភ្ញៀវ</strong>៖ អ្នកទស្សនាទទួលបានតែអ៊ីនធឺណិត។ បើក &ldquo;client isolation&rdquo; ឬ &ldquo;AP isolation&rdquo; ដើម្បីកុំឱ្យភ្ញៀវមើលឃើញគ្នាទៅវិញទៅមក។</li>
          <li><strong>បណ្តាញឧបករណ៍ (IoT)</strong>៖ smart TVs, កាមេរ៉ា, printers និង speakers ទៅលើបណ្តាញ ឬ VLAN ផ្ទាល់ខ្លួន។ Routers ផ្ទះជាច្រើនហៅវាថា IoT network។</li>
          <li><strong>បណ្តាញមេ</strong>៖ laptops និងទូរស័ព្ទរបស់អ្នក។</li>
        </ul>
        <p>សម្រាប់ការិយាល័យ ឬហាងតូច ប្លង់បែបនេះដំណើរការល្អ៖</p>
        <pre>
          <code>{LAYOUT}</code>
        </pre>
        <p>
          ម៉ាស៊ីនគិតលុយ (point-of-sale) សមនឹងមានបណ្តាញផ្ទាល់ខ្លួន ឬយ៉ាងហោចណាស់បណ្តាញឧបករណ៍ មិនដែលនៅលើបណ្តាញភ្ញៀវទេ។
          អ្នកផ្តល់សេវាទូទាត់តាមកាត ច្រើនតែតម្រូវរឿងនេះ។
        </p>

        <h2>8. Rogue access points និង evil twins</h2>
        <p>
          Rogue access point គឺជា access point ដែលដោតចូលបណ្តាញរបស់អ្នកដោយគ្មានការអនុញ្ញាត ឧទាហរណ៍ router
          ថោកដែលបុគ្គលិកម្នាក់យកមក។ Evil twin គឺជាបណ្តាញក្លែងក្លាយដែលមានឈ្មោះដូចរបស់អ្នក ដែលគេរៀបចំនៅជិតៗ
          ដើម្បីចាប់ឧបករណ៍។ ដើម្បីកាត់បន្ថយហានិភ័យ៖
        </p>
        <ul>
          <li>ប្រើ mode Enterprise ជាមួយការពិនិត្យ certificate លើឧបករណ៍; ពេលនោះវាបដិសេធបណ្តាញក្លែងក្លាយ។</li>
          <li>អនុញ្ញាតឱ្យ business access points ស្កេនរកបណ្តាញមិនស្គាល់ដែលប្រើឈ្មោះរបស់អ្នក; ភាគច្រើនអាចជូនដំណឹងពីរឿងនេះ។</li>
          <li>ប្រាប់បុគ្គលិកកុំដោត routers ឬ extenders ផ្ទាល់ខ្លួនចូលបណ្តាញការិយាល័យ។</li>
          <li>ប្រើ HTTPS គ្រប់កន្លែង (មើល <Link to="/docs/security-https-headers">HTTPS, TLS និង Security Headers</Link>) ដើម្បីឱ្យបណ្តាញក្លែងក្លាយនៅតែមិនអាចអាន ឬកែប្រែទំព័របាន។</li>
        </ul>

        <h2>9. ការប្រើ Wi-Fi សាធារណៈដោយសុវត្ថិភាព</h2>
        <p>
          គេហទំព័រស្ទើរតែទាំងអស់ឥឡូវប្រើ HTTPS ដូច្នេះ Wi-Fi សាធារណៈមិនសូវគ្រោះថ្នាក់ដូចមុនទេ។ ហានិភ័យដែលនៅសល់
          គឺបណ្តាញក្លែងក្លាយ ទំព័រ login ក្លែងក្លាយ និងឧបករណ៍ដែលភ្ជាប់បណ្តាញដោយស្វ័យប្រវត្តិ។
        </p>
        <ul>
          <li>ពិនិត្យឈ្មោះបណ្តាញឱ្យច្បាស់ជាមួយបុគ្គលិក។ &ldquo;Cafe_Free_WiFi&rdquo; នៅក្បែរ &ldquo;Cafe Free WiFi&rdquo; គឺជាសញ្ញាព្រមាន។</li>
          <li>កុំបញ្ចូល passwords ក្នុង captive portal (ទំព័រចូល) លើសពីអ្វីដែលវាត្រូវការជាក់ស្តែង ដូចជាលេខបន្ទប់។</li>
          <li>ប្រយ័ត្នការព្រមានអំពី certificate ក្នុង browser។ កុំចុចរំលងវា។</li>
          <li>សម្រាប់ការងាររសើប ប្រើ mobile hotspot នៃទូរស័ព្ទរបស់អ្នក ឬ VPN ដែលទុកចិត្តបាន។</li>
          <li>បិទ auto-join សម្រាប់បណ្តាញសាធារណៈ ហើយ forget បណ្តាញដែលអ្នកលែងប្រើ។</li>
          <li>រក្សា firewall របស់ឧបករណ៍ឱ្យបើក ហើយបិទ file sharing។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Wi-Fi ប្រើ WPA3-Personal ឬ WPA2/WPA3 transition ហើយ TKIP និង WEP ត្រូវបានបិទ។</li>
          <li>Wi-Fi passphrase វែង ហើយមិនត្រូវបានបោះពុម្ព ឬចែករំលែកទូលំទូលាយ។</li>
          <li>WPS ត្រូវបានបិទ។</li>
          <li>Router admin password ត្រូវបានប្តូរ ហើយមិនដូចកន្លែងផ្សេង។</li>
          <li>Firmware ទាន់សម័យ ហើយ router មិនទាន់អស់ជីវិតគាំទ្រ។</li>
          <li>Remote administration និង UPnP ត្រូវបានបិទ; port forwards ដែលមិនប្រើត្រូវបានបិទ។</li>
          <li>ភ្ញៀវ និងឧបករណ៍ឆ្លាតវៃនៅលើបណ្តាញដាច់ពីឧបករណ៍បុគ្គលិក ឬគ្រួសារ។</li>
          <li>Router ប្រើ protective DNS resolver។</li>
          <li>ការិយាល័យដែលមានបុគ្គលិកច្រើនប្រើ mode Enterprise ឬប្តូរ password នៅពេលមនុស្សចាកចេញ។</li>
          <li>គ្រប់គ្នាដឹងទម្លាប់សុវត្ថិភាពសម្រាប់ Wi-Fi សាធារណៈ។</li>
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

