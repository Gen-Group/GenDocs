import type { Doc } from '../types'
import { Ext } from './shared'
import { fundamentalsLearn } from './fundamentalsLearn'

const AMPLIFICATION_MATH = `bandwidth amplification factor = response size / request size

Example (illustrative numbers):
  request sent to an open resolver   ~  64 bytes
  response sent to the victim        ~3,000 bytes
  factor                             ~  47x

So 100 Mbps of spoofed requests can become ~4.7 Gbps at the victim,
and the victim sees traffic from thousands of legitimate-looking servers.`

const UNIT_MATH = `Same link, three different limits:

  1 Gbps of 1,500-byte packets  ~    83,000 packets per second
  1 Gbps of   64-byte packets   ~ 1,950,000 packets per second

  10,000 HTTP requests per second at 2 KB each = ~160 Mbps
  -> tiny on the wire, but enough to saturate an application
     that spends 50 ms of CPU on each request (500 CPU-seconds/second).`

const SYN_STATE = `Normal TCP handshake           SYN flood (state exhaustion)
------------------------------  ------------------------------------
client  -> SYN      -> server   spoofed -> SYN -> server
client  <- SYN-ACK  <- server              <- SYN-ACK (to nobody)
client  -> ACK      -> server   (no ACK ever arrives)
connection ESTABLISHED          half-open entry waits in the backlog
                                until timeout; backlog fills; real
                                clients are refused`

const references = [
  {
    href: 'https://www.cloudflare.com/learning/ddos/what-is-a-ddos-attack/',
    en: 'Cloudflare Learning Center: What is a DDoS attack?',
    km: 'Cloudflare Learning Center: តើ DDoS attack ជាអ្វី?',
  },
  {
    href: 'https://www.cisa.gov/resources-tools/resources/understanding-and-responding-distributed-denial-service-attacks',
    en: 'CISA: Understanding and Responding to Distributed Denial-of-Service Attacks',
    km: 'CISA: ការយល់ដឹង និងការឆ្លើយតបនឹង Distributed Denial-of-Service Attacks',
  },
  {
    href: 'https://www.cisa.gov/news-events/alerts/2014/01/17/udp-based-amplification-attacks',
    en: 'CISA alert TA14-017A: UDP-Based Amplification Attacks',
    km: 'CISA alert TA14-017A: UDP-Based Amplification Attacks',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html',
    en: 'OWASP: Denial of Service Cheat Sheet',
    km: 'OWASP: Denial of Service Cheat Sheet',
  },
  {
    href: 'https://www.rfc-editor.org/rfc/rfc4987',
    en: 'RFC 4987: TCP SYN Flooding Attacks and Common Mitigations',
    km: 'RFC 4987: TCP SYN Flooding Attacks និងវិធានការកាត់បន្ថយទូទៅ',
  },
  {
    href: 'https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/aws-best-practices-ddos-resiliency.html',
    en: 'AWS Best Practices for DDoS Resiliency (whitepaper)',
    km: 'AWS Best Practices for DDoS Resiliency (whitepaper)',
  },
]

export const fundamentalsDoc: Doc = {
  id: 'doc-ddos-fundamentals',
  slug: 'ddos-fundamentals',
  title: {
    en: 'DDoS Fundamentals',
    km: 'មូលដ្ឋានគ្រឹះ DDoS',
  },
  categoryId: 'ddos-defense',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A denial-of-service attack does not try to steal anything. It tries
          to make your service unavailable to the people who need it, by using
          up something it cannot work without: network bandwidth, packet
          processing, connection tables, CPU, memory or a downstream
          dependency. This page explains the kinds of attack a defender needs
          to recognise, the units used to measure them, and which defense fits
          which kind. The next pages cover detection, mitigation and incident
          response.
        </p>

        {fundamentalsLearn.en.top}

        <div className="doc__note">
          This series is written for defenders. It describes attacks only as
          far as you need to recognise and absorb them, and it contains no
          tooling for generating attack traffic. Test only systems you own or
          are explicitly authorised in writing to test, and follow your
          hosting or cloud provider&apos;s testing policy; see section 10.
        </div>

        <h2>1. DoS and DDoS</h2>
        <p>
          A <strong>DoS</strong> (denial of service) attack comes from one
          source. It is usually easy to stop: block the source address or
          network and the attack ends. A <strong>DDoS</strong> (distributed
          denial of service) attack comes from many sources at once, often
          tens of thousands of hijacked machines or misused public servers
          spread across many networks and countries. No single source looks
          extreme, blocking addresses one by one does not keep up, and the
          combined volume can exceed what your link or provider can carry.
        </p>
        <p>
          Availability is one of the three classic security properties, next
          to confidentiality and integrity. A DDoS attack targets only
          availability, but it is sometimes used as a distraction while a
          different intrusion happens elsewhere, so an attack in progress is
          also a reason to watch your other alerts closely.
        </p>

        <h2>2. Why attacks happen</h2>
        <ul>
          <li>
            <strong>Extortion.</strong> A short demonstration attack followed
            by a ransom demand. Agencies such as CISA advise against paying:
            payment does not guarantee the attacks stop and marks you as a
            target that pays.
          </li>
          <li>
            <strong>Competition and grudges.</strong> Online games, shops
            during a sale, and services with an angry former user or customer.
          </li>
          <li>
            <strong>Hacktivism.</strong> Attacks on government, media or
            companies to make a political point, often announced in advance.
          </li>
          <li>
            <strong>Distraction.</strong> Keeping the operations team busy
            while data is exfiltrated or fraud is committed.
          </li>
          <li>
            <strong>Collateral damage.</strong> You share an IP range, a
            provider or a DNS service with the real target.
          </li>
          <li>
            <strong>Low cost.</strong> &ldquo;Booter&rdquo; or
            &ldquo;stresser&rdquo; services rent attack capacity cheaply, so
            the attacker needs no skill. Operating or hiring them against
            systems you do not own is a crime in most countries.
          </li>
        </ul>

        <h2>3. Volumetric attacks</h2>
        <p>
          A volumetric attack sends more traffic than the path to you can
          carry. Once your upstream link is full, it does not matter how well
          your servers are tuned: legitimate packets are dropped before they
          arrive. Volumetric attacks are measured in bits per second and can
          reach terabits per second, far more than any single data centre
          link, which is why they must be absorbed upstream by a provider with
          more capacity than the attacker.
        </p>
        <p>
          Most large volumetric attacks use <strong>reflection</strong> and{' '}
          <strong>amplification</strong>. The attacker sends small requests to
          public UDP services (DNS resolvers, NTP servers, memcached and
          others) with the source address forged to be your address. Those
          servers send their much larger replies to you. Reflection hides the
          attacker behind innocent servers; amplification multiplies the
          volume.
        </p>
        <pre>
          <code>{AMPLIFICATION_MATH}</code>
        </pre>
        <p>
          CISA alert TA14-017A publishes bandwidth amplification factors for
          commonly abused protocols. A selection:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Protocol</th>
                <th>Bandwidth amplification factor</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>DNS (open resolvers)</td>
                <td>28 to 54</td>
              </tr>
              <tr>
                <td>NTP (<code>monlist</code>)</td>
                <td>556.9</td>
              </tr>
              <tr>
                <td>SNMPv2</td>
                <td>6.3</td>
              </tr>
              <tr>
                <td>SSDP</td>
                <td>30.8</td>
              </tr>
              <tr>
                <td>CharGEN</td>
                <td>358.8</td>
              </tr>
              <tr>
                <td>CLDAP</td>
                <td>56 to 70</td>
              </tr>
              <tr>
                <td>Memcached</td>
                <td>10,000 to 51,000</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Two defensive lessons follow. First, never run these services open
          to the internet unless you mean to: a misconfigured server of yours
          can become a weapon against someone else. Second, networks that
          filter spoofed source addresses at their edge (BCP 38, ingress
          filtering) make reflection impossible from inside them.
        </p>

        <h2>4. Protocol and state-exhaustion attacks</h2>
        <p>
          These attacks target a table or a queue rather than the link.
          Firewalls, load balancers and operating systems keep state for each
          connection, and that state has a fixed size. Filling it denies
          service at a traffic level far below link capacity. They are best
          measured in packets per second.
        </p>
        <p>
          The classic example is the <strong>SYN flood</strong>, described in
          RFC 4987. Each SYN makes the server reserve a half-open connection
          and wait for an ACK that never comes:
        </p>
        <pre>
          <code>{SYN_STATE}</code>
        </pre>
        <p>
          Other examples are floods of TCP ACK or RST packets that force
          stateful firewalls to look up every packet, fragmented packets that
          the receiver must hold for reassembly, and floods of new TLS
          handshakes, which cost the server far more CPU than the client. The
          main defenses are SYN cookies (the server encodes the connection
          state in its reply and keeps no backlog entry), stateless filtering
          in front of stateful devices, and connection limits per source.
        </p>

        <h2>5. Application-layer (L7) attacks</h2>
        <p>
          Application-layer attacks send requests that look valid: complete
          TCP connections, correct TLS, well-formed HTTP. Each one asks your
          application to do real work. They are measured in requests per
          second and they are the hardest to separate from real users.
        </p>
        <ul>
          <li>
            <strong>HTTP floods.</strong> Many requests for expensive pages:
            search, login, checkout, report generation, or URLs with random
            query strings that bypass the cache.
          </li>
          <li>
            <strong>Slow-request attacks.</strong> The client opens a
            connection and sends headers or body extremely slowly, holding a
            worker or connection slot for minutes. A few hundred such
            connections can exhaust a server that allocates one thread per
            connection. Request timeouts and limits on concurrent connections
            per client are the defense.
          </li>
          <li>
            <strong>Resource-specific attacks.</strong> Requests crafted to
            trigger slow code: huge uploads, deeply nested JSON, regular
            expressions with catastrophic backtracking, or GraphQL queries
            that fan out. These are as much bugs as attacks; the OWASP Denial
            of Service Cheat Sheet lists input limits to put in place.
          </li>
          <li>
            <strong>Dependency attacks.</strong> Traffic aimed at the part of
            your system that is slowest to scale, usually the database or a
            paid third-party API.
          </li>
        </ul>

        <h2>6. Botnets and IoT</h2>
        <p>
          A botnet is a set of compromised devices controlled by one operator.
          Modern botnets are made mostly of internet-connected devices with
          weak security: cameras, routers, video recorders. They are always
          on, rarely updated and rarely monitored by their owners.
        </p>
        <p>
          Mirai is the best known example. In 2016 it infected devices by
          logging in with factory-default usernames and passwords, and was
          used in attacks of several hundred gigabits per second, including
          the October 2016 attack on the DNS provider Dyn that made many
          large websites unreachable for their users. Its source code was
          published, and many later botnets are variants of it. Because bots
          are real machines on residential and mobile networks, their traffic
          comes from ordinary-looking addresses, which is why blocking by IP
          reputation alone is not enough against L7 attacks.
        </p>
        <p>
          For defenders the lesson runs both ways: change default
          credentials, keep firmware updated, and do not expose management
          interfaces of your own devices to the internet, so they do not join
          someone else&apos;s botnet.
        </p>

        <h2>7. Units: bps, pps and rps</h2>
        <p>
          Each kind of attack stresses a different bottleneck, and each
          bottleneck is measured in its own unit. Know your limits in all
          three.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Unit</th>
                <th>Measures</th>
                <th>Bottleneck it predicts</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>bps</strong> (bits per second)
                </td>
                <td>Raw traffic volume</td>
                <td>
                  Link capacity, transit contracts, provider absorption
                  capacity
                </td>
              </tr>
              <tr>
                <td>
                  <strong>pps</strong> (packets per second)
                </td>
                <td>Number of packets regardless of size</td>
                <td>
                  Routers, firewalls, load balancers and NICs, which spend
                  roughly the same work per packet
                </td>
              </tr>
              <tr>
                <td>
                  <strong>rps</strong> (requests per second)
                </td>
                <td>Application requests</td>
                <td>
                  Web servers, application CPU, database connections, caches
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{UNIT_MATH}</code>
        </pre>
        <p>
          A 1 Gbps link may survive a 1 Gbps flood of large packets at the
          router and fail at 200 Mbps of tiny packets, while an application
          may fall over at a level of requests that barely shows on a
          bandwidth graph.
        </p>

        <h2>8. Attack classes at a glance</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Class</th>
                <th>OSI layer</th>
                <th>Examples</th>
                <th>What it exhausts</th>
                <th>Primary defense</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Volumetric</td>
                <td>L3 / L4</td>
                <td>UDP floods, DNS / NTP / memcached reflection</td>
                <td>Bandwidth of the link and upstream</td>
                <td>
                  Upstream absorption: anycast CDN, cloud provider or
                  scrubbing service; blackholing as a last resort
                </td>
              </tr>
              <tr>
                <td>Protocol / state exhaustion</td>
                <td>L3 / L4</td>
                <td>SYN floods, ACK floods, fragment floods</td>
                <td>
                  Connection tables, firewall and load balancer state, packet
                  processing
                </td>
                <td>
                  SYN cookies, stateless filtering upstream, per-source
                  connection limits
                </td>
              </tr>
              <tr>
                <td>TLS exhaustion</td>
                <td>L6</td>
                <td>Handshake floods, renegotiation</td>
                <td>Server CPU</td>
                <td>
                  TLS termination at the edge, handshake rate limits, session
                  resumption
                </td>
              </tr>
              <tr>
                <td>Application layer</td>
                <td>L7</td>
                <td>HTTP floods, cache-busting, slow requests</td>
                <td>Workers, CPU, database, third-party APIs</td>
                <td>
                  WAF and rate limiting, caching, bot detection, timeouts,
                  input limits, autoscaling with caps
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>9. Flash crowd or attack?</h2>
        <p>
          A sudden spike is not always an attack. A product launch, a
          mention on a popular site or a news event can produce a{' '}
          <strong>flash crowd</strong> of real users. Blocking them is its own
          outage, so compare the signals before acting.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Signal</th>
                <th>Flash crowd</th>
                <th>Likely attack</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Cause</td>
                <td>A known event: campaign, launch, news, link</td>
                <td>No matching event, or a ransom note</td>
              </tr>
              <tr>
                <td>Pages requested</td>
                <td>The linked page, then a natural spread to others</td>
                <td>
                  One URL hammered, random query strings, or only expensive
                  endpoints
                </td>
              </tr>
              <tr>
                <td>Client behaviour</td>
                <td>
                  Loads images, CSS and scripts; follows links; session
                  lengths vary
                </td>
                <td>
                  Fetches HTML or the API only; identical intervals; no
                  cookies kept
                </td>
              </tr>
              <tr>
                <td>Sources</td>
                <td>Matches your usual geography and networks</td>
                <td>
                  Unusual countries, hosting providers or a few networks
                  dominate
                </td>
              </tr>
              <tr>
                <td>Headers</td>
                <td>Varied, realistic browsers</td>
                <td>
                  One user agent repeated, or headers in an unusual order
                </td>
              </tr>
              <tr>
                <td>Conversion</td>
                <td>Sign-ups and sales rise with traffic</td>
                <td>Traffic rises, business metrics stay flat</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The defenses overlap: caching, autoscaling and graceful degradation
          help in both cases. The detection page shows how to build the
          baselines that make this comparison quick.
        </p>

        <h2>10. Legal and ethical boundaries</h2>
        <ul>
          <li>
            Launching a DDoS attack, or paying a service to launch one, is a
            criminal offence in most jurisdictions, including &ldquo;just
            testing&rdquo; against a site you do not own.
          </li>
          <li>
            Test only systems you own, or systems whose owner has given you
            written authorisation that names the targets, time window and
            traffic levels.
          </li>
          <li>
            Read your provider&apos;s policy before any load or resilience
            test. Cloud and CDN providers publish DDoS and stress testing
            rules; some require advance notice or an approved testing partner,
            and unannounced tests can trigger their own defenses or breach
            your contract.
          </li>
          <li>
            Remember the shared path: a test that saturates a link also hurts
            other customers of the same provider and ISP.
          </li>
          <li>
            Prefer load testing your application with realistic user journeys
            at a controlled rate in a staging environment; that answers most
            capacity questions without any attack traffic at all.
          </li>
        </ul>

        {fundamentalsLearn.en.bottom}

        <h2>Checklist</h2>
        <ul>
          <li>
            You know your link capacity in bps, your edge devices&apos; limits
            in pps and your application&apos;s capacity in rps.
          </li>
          <li>
            You know which provider absorbs volumetric attacks for you, and
            what you have to do to turn that protection on.
          </li>
          <li>
            No server of yours exposes open DNS resolution, NTP{' '}
            <code>monlist</code>, memcached, SSDP or CharGEN to the internet.
          </li>
          <li>SYN cookies are on and connection limits exist per source.</li>
          <li>
            Expensive endpoints are known, cached where possible, rate limited
            and protected by request timeouts and input size limits.
          </li>
          <li>
            Devices you manage have no default credentials and no management
            interfaces open to the internet.
          </li>
          <li>
            The team can tell a flash crowd from an attack using traffic and
            business metrics.
          </li>
          <li>
            Any resilience testing is written down, authorised and cleared
            with your provider in advance.
          </li>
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
          Denial-of-service attack មិនព្យាយាមលួចអ្វីទេ។ វាព្យាយាមធ្វើឱ្យ service
          របស់អ្នកមិនអាចប្រើបានសម្រាប់មនុស្សដែលត្រូវការវា ដោយប្រើអស់នូវអ្វីមួយដែល
          service មិនអាចដំណើរការដោយគ្មានបាន៖ network bandwidth, ការដំណើរការ packets,
          connection tables, CPU, memory ឬ dependency ខាងក្រោម។ ទំព័រនេះពន្យល់ពីប្រភេទ
          attack ដែលអ្នកការពារត្រូវស្គាល់ ឯកតាដែលប្រើវាស់វា និងការការពារណាដែលសមនឹងប្រភេទណា។
          ទំព័របន្ទាប់និយាយអំពីការរកឃើញ ការកាត់បន្ថយ និងការឆ្លើយតបនឹងឧប្បត្តិហេតុ។
        </p>

        {fundamentalsLearn.km.top}

        <div className="doc__note">
          ស៊េរីនេះសរសេរសម្រាប់អ្នកការពារ។ វាពិពណ៌នា attacks តែត្រឹមកម្រិតដែលអ្នកត្រូវការ
          ដើម្បីស្គាល់ និងទប់ទល់វាប៉ុណ្ណោះ ហើយគ្មានឧបករណ៍សម្រាប់បង្កើត attack traffic ទេ។
          តេស្តតែប្រព័ន្ធដែលអ្នកជាម្ចាស់ ឬដែលអ្នកមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរយ៉ាងច្បាស់
          ប៉ុណ្ណោះ ហើយគោរពគោលការណ៍តេស្តរបស់ hosting ឬ cloud provider របស់អ្នក។
          សូមមើលផ្នែកទី 10។
        </div>

        <h2>1. DoS និង DDoS</h2>
        <p>
          <strong>DoS</strong> (denial of service) attack មកពីប្រភពតែមួយ។
          ជាធម្មតាវាងាយបញ្ឈប់៖ block អាសយដ្ឋាន ឬ network ប្រភព នោះ attack ក៏ចប់។{' '}
          <strong>DDoS</strong> (distributed denial of service) attack មកពីប្រភពច្រើនក្នុងពេលតែមួយ
          ជាញឹកញាប់រាប់ម៉ឺនម៉ាស៊ីនដែលត្រូវគេលួចគ្រប់គ្រង ឬ public servers ដែលត្រូវគេប្រើខុស
          ដែលរាយប៉ាយលើ networks និងប្រទេសជាច្រើន។ គ្មានប្រភពណាមួយមើលទៅខ្លាំងហួសហេតុទេ
          ការ block អាសយដ្ឋានម្តងមួយៗមិនទាន់ ហើយបរិមាណសរុបអាចលើសពីអ្វីដែល link ឬ provider
          របស់អ្នកអាចដឹកបាន។
        </p>
        <p>
          Availability គឺជាលក្ខណៈសុវត្ថិភាពបុរាណមួយក្នុងចំណោមបី ក្បែរ confidentiality និង
          integrity។ DDoS attack ផ្តោតតែលើ availability ប៉ុន្តែពេលខ្លះវាត្រូវបានប្រើជាការបង្វែរ
          ការយកចិត្តទុកដាក់ ខណៈការជ្រៀតចូលផ្សេងកំពុងកើតឡើងនៅកន្លែងផ្សេង ដូច្នេះ attack
          ដែលកំពុងកើតឡើងក៏ជាហេតុផលមួយដើម្បីតាមដាន alerts ផ្សេងទៀតរបស់អ្នកឱ្យដិតដល់ដែរ។
        </p>

        <h2>2. ហេតុអ្វី attacks កើតឡើង</h2>
        <ul>
          <li>
            <strong>ការជំរិតទារប្រាក់។</strong> Attack បង្ហាញខ្លីមួយ បន្ទាប់មកទាមទារប្រាក់លោះ។
            ស្ថាប័នដូចជា CISA ណែនាំកុំឱ្យបង់៖ ការបង់មិនធានាថា attacks នឹងឈប់ទេ
            ហើយសម្គាល់អ្នកថាជាគោលដៅដែលព្រមបង់។
          </li>
          <li>
            <strong>ការប្រកួតប្រជែង និងការចងគំនុំ។</strong> Online games, ហាងក្នុងពេល sale
            និង services ដែលមានអតីតអ្នកប្រើ ឬអតិថិជនខឹង។
          </li>
          <li>
            <strong>Hacktivism។</strong> Attacks លើរដ្ឋាភិបាល ប្រព័ន្ធផ្សព្វផ្សាយ ឬក្រុមហ៊ុន
            ដើម្បីបញ្ចេញមតិនយោបាយ ជាញឹកញាប់ប្រកាសទុកជាមុន។
          </li>
          <li>
            <strong>ការបង្វែរការយកចិត្តទុកដាក់។</strong> ធ្វើឱ្យក្រុម operations រវល់
            ខណៈទិន្នន័យកំពុងត្រូវលួចយកចេញ ឬការក្លែងបន្លំកំពុងកើតឡើង។
          </li>
          <li>
            <strong>ការខូចខាតដោយប្រយោល។</strong> អ្នកប្រើ IP range, provider ឬ DNS service
            រួមជាមួយគោលដៅពិត។
          </li>
          <li>
            <strong>តម្លៃទាប។</strong> Services &ldquo;booter&rdquo; ឬ &ldquo;stresser&rdquo;
            ជួលសមត្ថភាព attack ក្នុងតម្លៃថោក ដូច្នេះអ្នកវាយប្រហារមិនត្រូវការជំនាញទេ។
            ការដំណើរការ ឬជួលពួកវាដើម្បីវាយប្រព័ន្ធដែលអ្នកមិនមែនជាម្ចាស់ គឺជាបទល្មើស
            ក្នុងប្រទេសភាគច្រើន។
          </li>
        </ul>

        <h2>3. Volumetric attacks</h2>
        <p>
          Volumetric attack បញ្ជូន traffic ច្រើនជាងផ្លូវមកកាន់អ្នកអាចដឹកបាន។ នៅពេល upstream
          link របស់អ្នកពេញ វាមិនសំខាន់ទេថា servers របស់អ្នកត្រូវបាន tune ល្អប៉ុណ្ណា៖ packets
          ស្របច្បាប់ត្រូវបានទម្លាក់ចោលមុនពេលវាមកដល់។ Volumetric attacks ត្រូវបានវាស់ជា bits
          per second ហើយអាចឡើងដល់ terabits per second ច្រើនជាង link របស់ data centre
          ណាមួយទៅទៀត ហេតុនេះហើយបានជាវាត្រូវតែទប់ទល់នៅ upstream ដោយ provider
          ដែលមានសមត្ថភាពច្រើនជាងអ្នកវាយប្រហារ។
        </p>
        <p>
          Volumetric attacks ធំៗភាគច្រើនប្រើ <strong>reflection</strong> និង{' '}
          <strong>amplification</strong>។ អ្នកវាយប្រហារផ្ញើ requests តូចៗទៅកាន់ public UDP
          services (DNS resolvers, NTP servers, memcached និងផ្សេងទៀត) ដោយក្លែង source
          address ឱ្យទៅជាអាសយដ្ឋានរបស់អ្នក។ Servers ទាំងនោះផ្ញើ replies ធំជាងច្រើនមកអ្នក។
          Reflection លាក់អ្នកវាយប្រហារនៅពីក្រោយ servers គ្មានទោស ហើយ amplification
          គុណបរិមាណឱ្យកើនឡើង។
        </p>
        <pre>
          <code>{AMPLIFICATION_MATH}</code>
        </pre>
        <p>
          CISA alert TA14-017A ផ្សព្វផ្សាយ bandwidth amplification factors សម្រាប់ protocols
          ដែលត្រូវគេប្រើខុសជាញឹកញាប់។ ខាងក្រោមជាឧទាហរណ៍មួយចំនួន៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Protocol</th>
                <th>Bandwidth amplification factor</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>DNS (open resolvers)</td>
                <td>28 ដល់ 54</td>
              </tr>
              <tr>
                <td>NTP (<code>monlist</code>)</td>
                <td>556.9</td>
              </tr>
              <tr>
                <td>SNMPv2</td>
                <td>6.3</td>
              </tr>
              <tr>
                <td>SSDP</td>
                <td>30.8</td>
              </tr>
              <tr>
                <td>CharGEN</td>
                <td>358.8</td>
              </tr>
              <tr>
                <td>CLDAP</td>
                <td>56 ដល់ 70</td>
              </tr>
              <tr>
                <td>Memcached</td>
                <td>10,000 ដល់ 51,000</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          មេរៀនការពារពីរកើតចេញពីនេះ។ ទីមួយ កុំបើក services ទាំងនេះទៅកាន់ internet
          លុះត្រាតែអ្នកចង់ធ្វើដូច្នោះពិតប្រាកដ៖ server ដែលកំណត់ខុសរបស់អ្នក អាចក្លាយជាអាវុធ
          វាយអ្នកដទៃ។ ទីពីរ networks ដែល filter source addresses ក្លែងក្លាយនៅគែមរបស់វា
          (BCP 38, ingress filtering) ធ្វើឱ្យ reflection មិនអាចធ្វើបានពីខាងក្នុងពួកវា។
        </p>

        <h2>4. Protocol និង state-exhaustion attacks</h2>
        <p>
          Attacks ទាំងនេះផ្តោតលើ table ឬ queue ជាជាង link។ Firewalls, load balancers និង
          operating systems រក្សា state សម្រាប់ connection នីមួយៗ ហើយ state នោះមានទំហំថេរ។
          ការបំពេញវាឱ្យពេញធ្វើឱ្យ service ឈប់ដំណើរការ នៅកម្រិត traffic ទាបជាងសមត្ថភាព link
          ឆ្ងាយ។ ពួកវាគួរវាស់ជា packets per second។
        </p>
        <p>
          ឧទាហរណ៍បុរាណគឺ <strong>SYN flood</strong> ដែលពិពណ៌នាក្នុង RFC 4987។ SYN នីមួយៗ
          ធ្វើឱ្យ server កក់ទុក half-open connection មួយ ហើយរង់ចាំ ACK ដែលមិនដែលមកដល់៖
        </p>
        <pre>
          <code>{SYN_STATE}</code>
        </pre>
        <p>
          ឧទាហរណ៍ផ្សេងទៀតគឺ floods នៃ TCP ACK ឬ RST packets ដែលបង្ខំ stateful firewalls
          ឱ្យរកមើល packet នីមួយៗ, fragmented packets ដែលអ្នកទទួលត្រូវរក្សាទុកសម្រាប់ផ្គុំឡើងវិញ
          និង floods នៃ TLS handshakes ថ្មី ដែលចំណាយ CPU របស់ server ច្រើនជាង client ឆ្ងាយ។
          ការការពារសំខាន់ៗគឺ SYN cookies (server អ៊ិនកូដ connection state ក្នុង reply របស់វា
          ហើយមិនរក្សា backlog entry), stateless filtering នៅមុខ stateful devices
          និង connection limits តាមប្រភពនីមួយៗ។
        </p>

        <h2>5. Application-layer (L7) attacks</h2>
        <p>
          Application-layer attacks ផ្ញើ requests ដែលមើលទៅត្រឹមត្រូវ៖ TCP connections ពេញលេញ
          TLS ត្រឹមត្រូវ HTTP ដែលមានទម្រង់ល្អ។ នីមួយៗស្នើឱ្យ application របស់អ្នកធ្វើការងារពិត។
          ពួកវាត្រូវបានវាស់ជា requests per second ហើយជាប្រភេទដែលពិបាកបំបែកចេញពីអ្នកប្រើពិតបំផុត។
        </p>
        <ul>
          <li>
            <strong>HTTP floods។</strong> Requests ជាច្រើនសម្រាប់ទំព័រដែលចំណាយខ្លាំង៖ search,
            login, checkout, ការបង្កើត report ឬ URLs ដែលមាន query strings ចៃដន្យ
            ដើម្បីរំលង cache។
          </li>
          <li>
            <strong>Slow-request attacks។</strong> Client បើក connection ហើយផ្ញើ headers ឬ body
            យឺតខ្លាំង ដោយកាន់ worker ឬ connection slot អស់ច្រើននាទី។ Connections បែបនេះ
            ពីរបីរយអាចធ្វើឱ្យ server ដែលបែងចែក thread មួយក្នុងមួយ connection អស់ធនធាន។
            Request timeouts និងដែនកំណត់លើ concurrent connections ក្នុងមួយ client
            គឺជាការការពារ។
          </li>
          <li>
            <strong>Resource-specific attacks។</strong> Requests ដែលរៀបចំឡើងដើម្បីបង្កឱ្យ code
            យឺត៖ uploads ធំសម្បើម JSON ដែល nested ជ្រៅ regular expressions ដែលមាន
            catastrophic backtracking ឬ GraphQL queries ដែលពង្រីកចេញច្រើន។ ទាំងនេះជា bugs
            ច្រើនដូចជា attacks ដែរ។ OWASP Denial of Service Cheat Sheet រាយបញ្ជី input limits
            ដែលត្រូវដាក់។
          </li>
          <li>
            <strong>Dependency attacks។</strong> Traffic ដែលផ្តោតលើផ្នែកនៃប្រព័ន្ធរបស់អ្នក
            ដែល scale យឺតបំផុត ជាធម្មតាគឺ database ឬ third-party API ដែលត្រូវបង់ប្រាក់។
          </li>
        </ul>

        <h2>6. Botnets និង IoT</h2>
        <p>
          Botnet គឺជាសំណុំឧបករណ៍ដែលត្រូវគេលួចគ្រប់គ្រង ហើយត្រូវបានបញ្ជាដោយ operator តែម្នាក់។
          Botnets សម័យថ្មីផ្សំឡើងភាគច្រើនពីឧបករណ៍ភ្ជាប់ internet ដែលមានសុវត្ថិភាពខ្សោយ៖
          កាមេរ៉ា routers ឧបករណ៍ថតវីដេអូ។ ពួកវាបើកជានិច្ច កម្រ update ណាស់
          ហើយម្ចាស់កម្រតាមដានវាណាស់។
        </p>
        <p>
          Mirai គឺជាឧទាហរណ៍ដែលល្បីបំផុត។ ក្នុងឆ្នាំ 2016 វាឆ្លងទៅឧបករណ៍ដោយ login ជាមួយ
          usernames និង passwords លំនាំដើមពីរោងចក្រ ហើយត្រូវបានប្រើក្នុង attacks
          ទំហំរាប់រយ gigabits per second រួមទាំង attack នៅខែតុលា ឆ្នាំ 2016 លើ DNS provider
          Dyn ដែលធ្វើឱ្យគេហទំព័រធំៗជាច្រើនមិនអាចចូលបានសម្រាប់អ្នកប្រើរបស់ពួកគេ។
          Source code របស់វាត្រូវបានផ្សព្វផ្សាយ ហើយ botnets ក្រោយៗជាច្រើនគឺជាបំរែបំរួលរបស់វា។
          ដោយសារ bots គឺជាម៉ាស៊ីនពិតនៅលើ networks លំនៅដ្ឋាន និង mobile traffic របស់វា
          មកពីអាសយដ្ឋានដែលមើលទៅធម្មតា ហេតុនេះហើយការ block ដោយផ្អែកលើ IP reputation
          តែមួយមុខមិនគ្រប់គ្រាន់ប្រឆាំងនឹង L7 attacks ទេ។
        </p>
        <p>
          សម្រាប់អ្នកការពារ មេរៀននេះមានពីរទិស៖ ប្តូរ credentials លំនាំដើម រក្សា firmware
          ឱ្យទាន់សម័យ ហើយកុំបើក management interfaces នៃឧបករណ៍ផ្ទាល់ខ្លួនរបស់អ្នកទៅកាន់
          internet ដើម្បីកុំឱ្យវាចូលរួមក្នុង botnet របស់អ្នកដទៃ។
        </p>

        <h2>7. ឯកតា៖ bps, pps និង rps</h2>
        <p>
          Attack នីមួយៗសង្កត់លើ bottleneck ខុសៗគ្នា ហើយ bottleneck នីមួយៗត្រូវបានវាស់ជាឯកតា
          ផ្ទាល់ខ្លួនរបស់វា។ ត្រូវដឹងពីដែនកំណត់របស់អ្នកក្នុងឯកតាទាំងបី។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ឯកតា</th>
                <th>វាស់</th>
                <th>Bottleneck ដែលវាព្យាករណ៍</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>bps</strong> (bits per second)
                </td>
                <td>បរិមាណ traffic សរុប</td>
                <td>
                  សមត្ថភាព link, កិច្ចសន្យា transit, សមត្ថភាពទប់ទល់របស់ provider
                </td>
              </tr>
              <tr>
                <td>
                  <strong>pps</strong> (packets per second)
                </td>
                <td>ចំនួន packets មិនគិតពីទំហំ</td>
                <td>
                  Routers, firewalls, load balancers និង NICs ដែលចំណាយការងារប្រហាក់ប្រហែលគ្នា
                  ក្នុងមួយ packet
                </td>
              </tr>
              <tr>
                <td>
                  <strong>rps</strong> (requests per second)
                </td>
                <td>Application requests</td>
                <td>
                  Web servers, application CPU, database connections, caches
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{UNIT_MATH}</code>
        </pre>
        <p>
          Link 1 Gbps អាចរស់រានពី flood 1 Gbps នៃ packets ធំៗនៅ router ប៉ុន្តែបរាជ័យនៅ
          200 Mbps នៃ packets តូចៗ ខណៈ application អាចដួលនៅកម្រិត requests
          ដែលស្ទើរតែមិនបង្ហាញលើក្រាហ្វ bandwidth ទាល់តែសោះ។
        </p>

        <h2>8. ទិដ្ឋភាពរួមនៃប្រភេទ attacks</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>OSI layer</th>
                <th>ឧទាហរណ៍</th>
                <th>អ្វីដែលវាធ្វើឱ្យអស់</th>
                <th>ការការពារចម្បង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Volumetric</td>
                <td>L3 / L4</td>
                <td>UDP floods, DNS / NTP / memcached reflection</td>
                <td>Bandwidth របស់ link និង upstream</td>
                <td>
                  ការទប់ទល់នៅ upstream៖ anycast CDN, cloud provider ឬ scrubbing service;
                  blackholing ជាជម្រើសចុងក្រោយ
                </td>
              </tr>
              <tr>
                <td>Protocol / state exhaustion</td>
                <td>L3 / L4</td>
                <td>SYN floods, ACK floods, fragment floods</td>
                <td>
                  Connection tables, state របស់ firewall និង load balancer, ការដំណើរការ packets
                </td>
                <td>
                  SYN cookies, stateless filtering នៅ upstream, connection limits តាមប្រភព
                </td>
              </tr>
              <tr>
                <td>TLS exhaustion</td>
                <td>L6</td>
                <td>Handshake floods, renegotiation</td>
                <td>CPU របស់ server</td>
                <td>
                  TLS termination នៅ edge, handshake rate limits, session resumption
                </td>
              </tr>
              <tr>
                <td>Application layer</td>
                <td>L7</td>
                <td>HTTP floods, cache-busting, slow requests</td>
                <td>Workers, CPU, database, third-party APIs</td>
                <td>
                  WAF និង rate limiting, caching, bot detection, timeouts, input limits,
                  autoscaling ដែលមានដែនកំណត់
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>9. Flash crowd ឬ attack?</h2>
        <p>
          ការកើនឡើងភ្លាមៗមិនមែនជា attack ជានិច្ចទេ។ ការដាក់ផលិតផលចេញ ការលើកឡើងលើគេហទំព័រ
          ពេញនិយម ឬព្រឹត្តិការណ៍ព័ត៌មានអាចបង្កើត <strong>flash crowd</strong> នៃអ្នកប្រើពិត។
          ការ block ពួកគេគឺជា outage មួយដែរ ដូច្នេះត្រូវប្រៀបធៀបសញ្ញាមុនពេលចាត់វិធានការ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>សញ្ញា</th>
                <th>Flash crowd</th>
                <th>ទំនងជា attack</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>មូលហេតុ</td>
                <td>ព្រឹត្តិការណ៍ដែលដឹង៖ campaign, launch, ព័ត៌មាន, link</td>
                <td>គ្មានព្រឹត្តិការណ៍ត្រូវគ្នា ឬមានសារទាមទារប្រាក់លោះ</td>
              </tr>
              <tr>
                <td>ទំព័រដែលត្រូវស្នើ</td>
                <td>ទំព័រដែលត្រូវ link បន្ទាប់មករាលដាលធម្មជាតិទៅទំព័រផ្សេង</td>
                <td>
                  URL តែមួយត្រូវវាយដំ query strings ចៃដន្យ ឬតែ endpoints ដែលចំណាយខ្លាំង
                </td>
              </tr>
              <tr>
                <td>ឥរិយាបថ client</td>
                <td>
                  ផ្ទុករូបភាព CSS និង scripts; ចុចតាម links; រយៈពេល session ខុសៗគ្នា
                </td>
                <td>
                  យកតែ HTML ឬ API; ចន្លោះពេលដូចគ្នាបេះបិទ; មិនរក្សា cookies
                </td>
              </tr>
              <tr>
                <td>ប្រភព</td>
                <td>ត្រូវនឹងភូមិសាស្ត្រ និង networks ធម្មតារបស់អ្នក</td>
                <td>
                  ប្រទេសមិនធម្មតា hosting providers ឬ networks មួយចំនួនតូចគ្របដណ្តប់
                </td>
              </tr>
              <tr>
                <td>Headers</td>
                <td>Browsers ពិតប្រាកដ និងចម្រុះ</td>
                <td>User agent តែមួយដដែលៗ ឬ headers ក្នុងលំដាប់មិនធម្មតា</td>
              </tr>
              <tr>
                <td>Conversion</td>
                <td>ការចុះឈ្មោះ និងការលក់កើនឡើងតាម traffic</td>
                <td>Traffic កើនឡើង ប៉ុន្តែ business metrics នៅដដែល</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ការការពារត្រួតស៊ីគ្នា៖ caching, autoscaling និង graceful degradation ជួយក្នុងករណីទាំងពីរ។
          ទំព័រអំពីការរកឃើញបង្ហាញពីរបៀបបង្កើត baselines ដែលធ្វើឱ្យការប្រៀបធៀបនេះរហ័ស។
        </p>

        <h2>10. ព្រំដែនច្បាប់ និងសីលធម៌</h2>
        <ul>
          <li>
            ការបើក DDoS attack ឬការបង់ប្រាក់ឱ្យ service បើកវា គឺជាបទល្មើសព្រហ្មទណ្ឌ
            ក្នុងយុត្តាធិការភាគច្រើន រួមទាំង &ldquo;គ្រាន់តែតេស្ត&rdquo; លើគេហទំព័រ
            ដែលអ្នកមិនមែនជាម្ចាស់។
          </li>
          <li>
            តេស្តតែប្រព័ន្ធដែលអ្នកជាម្ចាស់ ឬប្រព័ន្ធដែលម្ចាស់បានផ្តល់ការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរ
            ដែលបញ្ជាក់ពីគោលដៅ ចន្លោះពេល និងកម្រិត traffic។
          </li>
          <li>
            អានគោលការណ៍របស់ provider របស់អ្នកមុនពេលធ្វើ load ឬ resilience test ណាមួយ។
            Cloud និង CDN providers ផ្សព្វផ្សាយច្បាប់សម្រាប់ DDoS និង stress testing;
            ខ្លះតម្រូវឱ្យជូនដំណឹងជាមុន ឬ testing partner ដែលបានអនុម័ត ហើយ tests
            ដែលមិនបានប្រកាសអាចបង្កការការពាររបស់ពួកគេ ឬបំពានកិច្ចសន្យារបស់អ្នក។
          </li>
          <li>
            ចងចាំផ្លូវរួម៖ test ដែលធ្វើឱ្យ link ពេញក៏ប៉ះពាល់អតិថិជនផ្សេងទៀតនៃ provider
            និង ISP តែមួយដែរ។
          </li>
          <li>
            គួរ load test application របស់អ្នកជាមួយ user journeys ជាក់ស្តែង ក្នុងល្បឿនដែល
            គ្រប់គ្រងបាន ក្នុង staging environment; វាឆ្លើយសំណួរសមត្ថភាពភាគច្រើន
            ដោយគ្មាន attack traffic សោះ។
          </li>
        </ul>

        {fundamentalsLearn.km.bottom}

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>
            អ្នកដឹងពីសមត្ថភាព link របស់អ្នកជា bps ដែនកំណត់របស់ edge devices ជា pps
            និងសមត្ថភាព application របស់អ្នកជា rps។
          </li>
          <li>
            អ្នកដឹងថា provider ណាទប់ទល់ volumetric attacks ជំនួសអ្នក និងអ្វីដែលអ្នកត្រូវធ្វើ
            ដើម្បីបើកការការពារនោះ។
          </li>
          <li>
            គ្មាន server ណារបស់អ្នកបើក open DNS resolution, NTP <code>monlist</code>,
            memcached, SSDP ឬ CharGEN ទៅកាន់ internet ទេ។
          </li>
          <li>SYN cookies ត្រូវបានបើក ហើយមាន connection limits តាមប្រភពនីមួយៗ។</li>
          <li>
            Endpoints ដែលចំណាយខ្លាំងត្រូវបានស្គាល់ ធ្វើ cache តាមដែលអាច មាន rate limit
            ហើយត្រូវបានការពារដោយ request timeouts និង input size limits។
          </li>
          <li>
            ឧបករណ៍ដែលអ្នកគ្រប់គ្រងគ្មាន credentials លំនាំដើម និងគ្មាន management interfaces
            បើកទៅកាន់ internet។
          </li>
          <li>
            ក្រុមអាចបែងចែក flash crowd ពី attack ដោយប្រើ traffic និង business metrics។
          </li>
          <li>
            រាល់ resilience testing ត្រូវបានកត់ត្រាជាលាយលក្ខណ៍អក្សរ មានការអនុញ្ញាត
            ហើយបានសម្រេចជាមួយ provider របស់អ្នកជាមុន។
          </li>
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
