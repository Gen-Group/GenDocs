import type { Doc } from '../types'
import { Ext } from './shared'
import { incidentResponseLearn } from './incidentResponseLearn'

const RUNBOOK = `# DDoS runbook: <service name>

Owner: <team>            Last reviewed: <YYYY-MM-DD>
Severity rule: SEV-1 if checkout/login is down or error rate > 5% for 5 min

## 1. What "normal" looks like
- Requests per second (peak hour):     <value>   Dashboard: <link>
- Inbound bandwidth (peak hour):       <value>   Dashboard: <link>
- p95 latency / error rate:            <value>   Dashboard: <link>

## 2. Where traffic enters
- DNS provider:            <name>   Console: <link>   Account owner: <name>
- CDN / DDoS provider:     <name>   Console: <link>   Plan: <tier>
- Load balancer / WAF:     <name>   Console: <link>
- Origin IP ranges (keep private): stored in <password manager entry>

## 3. Who to call (24/7)
- Incident commander rota:          <pager schedule link>
- CDN / DDoS provider emergency:    <phone> / <ticket URL> / account ID <id>
- Hosting or cloud support:         <phone> / <case URL>   Support plan: <tier>
- ISP / upstream NOC:               <phone> / <email>      Circuit ID: <id>
- Communications lead:              <name>
- Legal / management:               <name>

## 4. Pre-approved actions (no extra sign-off needed)
- [ ] Turn on provider "under attack" / high-security mode
- [ ] Tighten rate limits on /login, /api/*, /search to the "attack" values below
- [ ] Turn off non-critical features: <list, with feature-flag names>
- [ ] Serve the static maintenance page for <paths>
- [ ] Scale origin to <max instances> (cost ceiling: <amount>)

## 5. Actions that need the incident commander
- Geo or ASN blocking
- Changing DNS or origin IPs
- Asking the ISP for upstream filtering or blackholing

## 6. Rate limit values
| Path       | Normal          | Attack          |
|------------|-----------------|-----------------|
| /login     | 20/min per IP   | 5/min per IP    |
| /api/*     | 600/min per key | 120/min per key |

## 7. Communication
- Status page (hosted outside our infrastructure): <link>
- Internal channel: #incident-<service>
- Update cadence: every 30 minutes, or sooner on any change`

const EMERGENCY_LIMIT = `# nginx: pre-written "attack" limits, kept in a file you can include and reload
# /etc/nginx/conf.d/attack-limits.conf
limit_req_zone $binary_remote_addr zone=login_attack:10m rate=5r/m;

# inside the server block
location = /login {
    limit_req zone=login_attack burst=5 nodelay;
    limit_req_status 429;
    proxy_pass http://app;
}

# check, then apply without dropping connections
sudo nginx -t && sudo systemctl reload nginx`

const CUSTOMER_UPDATE_EN = `[Investigating] <time, timezone>
Some customers cannot reach <service> or see slow pages. We are
investigating and will post the next update by <time>.

[Identified] <time, timezone>
The disruption is caused by a large volume of unwanted traffic aimed at
our service. We are working with our network provider to filter it.
Your data is not affected. Next update by <time>.

[Monitoring] <time, timezone>
Filtering is in place and <service> is responding normally again. We are
watching closely. Next update by <time>.

[Resolved] <time, timezone>
<service> has been stable since <time>. We will publish a short summary
of what happened and what we are changing.`

const CUSTOMER_UPDATE_KM = `[កំពុងស៊ើបអង្កេត] <ម៉ោង, ល្វែងម៉ោង>
អតិថិជនមួយចំនួនមិនអាចចូល <service> ឬឃើញទំព័រយឺត។ យើងកំពុងស៊ើបអង្កេត
ហើយនឹងផ្សព្វផ្សាយព័ត៌មានបន្ទាប់មុនម៉ោង <ម៉ោង>។

[បានរកឃើញមូលហេតុ] <ម៉ោង, ល្វែងម៉ោង>
ការរំខាននេះបណ្តាលមកពីចរាចរណ៍មិនចង់បានក្នុងបរិមាណច្រើន ដែលសំដៅមកកាន់សេវារបស់យើង។
យើងកំពុងធ្វើការជាមួយអ្នកផ្តល់បណ្តាញ ដើម្បីត្រងវាចេញ។ ទិន្នន័យរបស់អ្នកមិនរងផលប៉ះពាល់ទេ។
ព័ត៌មានបន្ទាប់មុនម៉ោង <ម៉ោង>។

[កំពុងតាមដាន] <ម៉ោង, ល្វែងម៉ោង>
ការត្រងបានដំណើរការ ហើយ <service> ឆ្លើយតបធម្មតាវិញហើយ។ យើងកំពុងតាមដានយ៉ាងដិតដល់។
ព័ត៌មានបន្ទាប់មុនម៉ោង <ម៉ោង>។

[បានដោះស្រាយ] <ម៉ោង, ល្វែងម៉ោង>
<service> មានស្ថិរភាពតាំងពីម៉ោង <ម៉ោង>។ យើងនឹងផ្សព្វផ្សាយសេចក្តីសង្ខេបខ្លី
អំពីអ្វីដែលបានកើតឡើង និងអ្វីដែលយើងកំពុងផ្លាស់ប្តូរ។`

const STAKEHOLDER_UPDATE = `Subject: [SEV-1] <service> DDoS - update <n> - <time>

Status:        Ongoing / Mitigated / Resolved
Impact:        <who is affected, which features, since when>
Attack:        <type and size, e.g. "HTTP flood on /search, ~40k req/s, many IPs">
Actions taken: <provider mode on, rate limits tightened, features off>
Next steps:    <what happens next, who owns it>
Decisions needed from you: <none / e.g. approve blocking country X>
Next update:   <time>
Incident commander: <name>`

const EVIDENCE = `# Work on a copy, never on the only copy
INC=incident-$(date -u +%Y%m%d)
mkdir -p ~/$INC

# 1. Web server and load balancer logs for the attack window
sudo cp /var/log/nginx/access.log* /var/log/nginx/error.log* ~/$INC/

# 2. Provider exports (CDN/WAF event logs, flow logs): download from the
#    console and place them in the same folder

# 3. Record hashes so anyone can prove later copies are unchanged
cd ~/$INC && sha256sum * > SHA256SUMS

# 4. Keep a running, timestamped log of what was seen and done
echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) evidence collected by $(whoami)" >> TIMELINE.txt`

const REVIEW_TEMPLATE = `# Post-incident review: <service> DDoS, <date>

Blameless: we look for what in our systems and process made this harder,
not for whom to blame.

## Summary
<two or three sentences: what happened, impact, how long>

## Timeline (UTC)
| Time  | Event                                   | Source         |
|-------|-----------------------------------------|----------------|
| 09:02 | Error-rate alert fires                  | monitoring     |
| 09:06 | IC declared, provider ticket opened     | incident chat  |
| ...   |                                         |                |

## Impact
- Duration of user-facing impact:
- Requests / customers / orders affected:
- Cost (extra bandwidth, scaling, provider charges):

## Attack profile
- Layer and type, peak size (bps / pps / rps), sources, targeted paths

## What went well

## What made it harder
- Detection, access to consoles, missing contacts, unclear authority ...

## Measurements
- Time to detect:      <alert time - attack start>
- Time to mitigate:    <stable time - alert time>

## Action items
| Action                          | Owner | Due date   | Ticket |
|---------------------------------|-------|------------|--------|
|                                 |       |            |        |`

const TABLETOP = `Tabletop scenario (60 minutes, no systems touched)

09:00  The facilitator says: "Checkout error rate is 30%. Bandwidth graphs
       are normal but requests per second to /search are 20x usual."
       -> Who is paged? Where do you look first?
09:15  "Requests come from 50,000 IPs in many countries, mostly
       residential networks."
       -> Do you geo-block? What does your runbook allow without sign-off?
09:30  "An email arrives demanding payment in cryptocurrency, or the
       attack will grow tomorrow."
       -> Who handles it? Who reports it, and to whom?
09:45  "The status page is down too."
       -> Where is it hosted? How else do customers hear from you?
10:00  Debrief: list every gap found and give each an owner.`

const PROVIDER = 'https://aws.amazon.com'

const references = [
  { href: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final', en: 'NIST SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management', km: 'NIST SP 800-61 Rev. 3: អនុសាសន៍ការឆ្លើយតបឧប្បត្តិហេតុ' },
  { href: 'https://csrc.nist.gov/pubs/sp/800/61/r2/final', en: 'NIST SP 800-61 Rev. 2: Computer Security Incident Handling Guide (withdrawn, source of the four-phase lifecycle)', km: 'NIST SP 800-61 Rev. 2: មគ្គុទ្ទេសក៍ដោះស្រាយឧប្បត្តិហេតុ (ដកហូតហើយ ប្រភពនៃវដ្ត ៤ ដំណាក់កាល)' },
  { href: 'https://www.cisa.gov/resources-tools/resources/understanding-and-responding-distributed-denial-service-attacks', en: 'CISA, FBI and MS-ISAC: Understanding and Responding to DDoS Attacks', km: 'CISA, FBI និង MS-ISAC: ការយល់ដឹង និងការឆ្លើយតបនឹងការវាយប្រហារ DDoS' },
  { href: `${PROVIDER}/security/ddos-simulation-testing/`, en: 'AWS DDoS Simulation Testing policy', km: 'គោលការណ៍ AWS DDoS Simulation Testing' },
  { href: 'https://docs.aws.amazon.com/waf/latest/developerguide/ddos-srt-support.html', en: 'AWS Shield Response Team (SRT) support', km: 'ជំនួយពី AWS Shield Response Team (SRT)' },
  { href: 'https://developers.cloudflare.com/fundamentals/reference/under-attack-mode/', en: "Cloudflare: I'm Under Attack mode", km: "Cloudflare: របៀប I'm Under Attack" },
  { href: 'https://www.ic3.gov/', en: 'FBI Internet Crime Complaint Center (IC3)', km: 'មជ្ឈមណ្ឌលទទួលពាក្យបណ្តឹងឧក្រិដ្ឋកម្មអ៊ីនធឺណិតរបស់ FBI (IC3)' },
  { href: 'https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html', en: 'OWASP Denial of Service Cheat Sheet', km: 'OWASP Denial of Service Cheat Sheet' },
]

export const incidentResponseDoc: Doc = {
  id: 'doc-ddos-incident-response',
  slug: 'ddos-incident-response',
  title: {
    en: 'DDoS Incident Response',
    km: 'ការឆ្លើយតបឧប្បត្តិហេតុ DDoS',
  },
  categoryId: 'ddos-defense',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A DDoS attack is decided in the hours before it starts. Teams that
          already know who to call, what they may switch on without asking,
          and where customers will read updates recover in minutes; teams that
          work it out live lose hours. This page turns the standard incident
          response lifecycle into a DDoS plan: a runbook you can copy, a
          timeline for the first fifteen minutes, the actions to take during
          an attack, how to handle ransom demands, what to tell people, what
          to keep as evidence, and how to review and practise afterwards.
        </p>

        {incidentResponseLearn.en.top}

        <div className="doc__note">
          Everything here is defensive. Practise only against systems you own,
          with written permission and within your providers&apos; testing
          policies (section 10). Sending attack traffic at anyone else&apos;s
          systems is a crime in most countries, including &ldquo;just testing&rdquo;.
        </div>

        <h2>1. The incident response lifecycle</h2>
        <p>
          NIST SP 800-61 is the most widely used reference for incident
          response. Revision 2 (2012) described four phases, and most runbooks
          are still organised around them. Revision 3, published in April 2025,
          replaces the phases with the six functions of the NIST Cybersecurity
          Framework 2.0 (Govern, Identify, Protect, Detect, Respond, Recover),
          but the work is the same. The table maps both onto a DDoS.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Phase (Rev. 2)</th>
                <th>CSF 2.0 functions (Rev. 3)</th>
                <th>What it means for DDoS</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Preparation</td>
                <td>Govern, Identify, Protect</td>
                <td>
                  Know your normal traffic, put a CDN or DDoS provider in
                  front, write the runbook, collect contacts, agree which
                  actions are pre-approved.
                </td>
              </tr>
              <tr>
                <td>Detection and analysis</td>
                <td>Detect</td>
                <td>
                  Alerts on traffic and errors; decide whether it is an attack,
                  a traffic spike or an outage; work out the layer and target.
                </td>
              </tr>
              <tr>
                <td>Containment, eradication and recovery</td>
                <td>Respond, Recover</td>
                <td>
                  Engage the provider, filter and rate-limit, shed load, then
                  step back down carefully once the attack stops.
                </td>
              </tr>
              <tr>
                <td>Post-incident activity</td>
                <td>Identify (improvement)</td>
                <td>
                  Blameless review, measurements, action items, updated
                  runbook and tests.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          With DDoS, &ldquo;eradication&rdquo; is unusual: you cannot remove
          the attacker&apos;s botnet. You absorb or filter the traffic until
          the attacker stops, and you lower the cost of the next attempt.
        </p>

        <h2>2. Preparation: the runbook</h2>
        <p>
          Write the runbook before you need it, keep it somewhere that stays
          reachable when your own infrastructure is down (a printed copy, a
          shared drive on another provider), and review it every quarter. The
          template below is Markdown; copy it and fill in every angle-bracket
          field.
        </p>
        <pre>
          <code>{RUNBOOK}</code>
        </pre>
        <p>The parts teams most often leave out:</p>
        <ul>
          <li>
            <strong>Baselines.</strong> You cannot say traffic is abnormal if
            nobody knows the normal peak. Record peak requests per second,
            bandwidth and packets per second for each service.
          </li>
          <li>
            <strong>Console access.</strong> Check that at least two on-call
            people can log in to the DNS, CDN and cloud consoles with
            multi-factor authentication, and that nobody&apos;s access depends
            on a single phone.
          </li>
          <li>
            <strong>Support tiers.</strong> Fast DDoS help usually depends on
            your plan. AWS Shield Response Team, for example, is available
            only with Shield Advanced and Business or Enterprise support. Find
            out what your plan gives you now, not during the attack.
          </li>
        </ul>

        <h2>3. Preparation: contacts and authority</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Contact</th>
                <th>Why you need them</th>
                <th>Record</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>CDN / DDoS protection provider</td>
                <td>
                  Filters most attacks; can apply custom rules faster than you.
                </td>
                <td>Emergency phone, ticket URL, account ID, plan tier</td>
              </tr>
              <tr>
                <td>Hosting or cloud provider</td>
                <td>Network-level filtering, capacity, billing relief</td>
                <td>Support case URL, support plan, account IDs</td>
              </tr>
              <tr>
                <td>ISP / upstream NOC</td>
                <td>
                  For attacks larger than your own link: upstream filtering
                  or, as a last resort, blackholing the target address.
                </td>
                <td>24/7 NOC phone and email, circuit IDs, your AS number</td>
              </tr>
              <tr>
                <td>Incident commander (IC)</td>
                <td>One person decides; everyone else executes.</td>
                <td>Pager rota</td>
              </tr>
              <tr>
                <td>Communications lead</td>
                <td>Status page and customer messages, so engineers can work.</td>
                <td>Name, deputy</td>
              </tr>
              <tr>
                <td>Legal and management</td>
                <td>Ransom demands, reporting, contract obligations.</td>
                <td>Name, deputy</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Pre-approved actions</strong> are the most valuable line in
          the runbook. If on-call engineers may turn on the provider&apos;s
          high-security mode, tighten rate limits and switch off non-critical
          features without waking a manager, the first response takes minutes.
          Keep actions that can lock out real customers, such as blocking a
          whole country, behind the incident commander.
        </p>
        <p>
          <strong>Keep the status page off the attacked infrastructure.</strong>{' '}
          Host it with a separate provider, on a separate domain or subdomain
          that does not resolve to your origin, so it stays up when your
          service does not.
        </p>
        <p>
          Prepare emergency settings ahead of time as well, so applying them
          is a reload rather than an edit under pressure:
        </p>
        <pre>
          <code>{EMERGENCY_LIMIT}</code>
        </pre>

        <h2>4. The first 15 minutes</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Minute</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>0</td>
                <td>
                  An alert fires (error rate, latency, traffic, or a provider
                  attack notification). On-call acknowledges it.
                </td>
              </tr>
              <tr>
                <td>0&ndash;3</td>
                <td>
                  Confirm impact from outside: check the site from a network
                  that is not yours, and look at the traffic dashboards
                  against the baseline.
                </td>
              </tr>
              <tr>
                <td>3&ndash;5</td>
                <td>
                  Declare the incident, name the incident commander, open the
                  incident channel and start a timestamped timeline.
                </td>
              </tr>
              <tr>
                <td>5&ndash;8</td>
                <td>
                  Open an urgent ticket or call with the DDoS provider. Apply
                  pre-approved actions from the runbook.
                </td>
              </tr>
              <tr>
                <td>8&ndash;10</td>
                <td>
                  Communications lead posts the first &ldquo;investigating&rdquo;
                  status update.
                </td>
              </tr>
              <tr>
                <td>10&ndash;15</td>
                <td>
                  Classify the attack (section 5), check that mitigations are
                  having an effect, decide on next steps, and set the next
                  update time.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>5. Detection and analysis: confirm and classify</h2>
        <p>
          Not every traffic spike is an attack. Before blocking anything,
          rule out the common look-alikes:
        </p>
        <ul>
          <li>
            <strong>A legitimate spike</strong>: a campaign, a sale, a
            mention on social media. Traffic follows real user paths,
            referrers make sense, and conversion is normal.
          </li>
          <li>
            <strong>A broken deploy or dependency</strong>: errors rise
            while traffic stays flat. Check recent changes first.
          </li>
          <li>
            <strong>A misbehaving client</strong>: your own mobile app or a
            partner retrying in a loop. Requests share a user agent or API
            key.
          </li>
        </ul>
        <p>
          Then classify, because the layer decides who can help:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Layer</th>
                <th>Signs</th>
                <th>Who mitigates</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Volumetric (L3/L4)</td>
                <td>
                  Link saturated, very high bits or packets per second, often
                  UDP or reflected traffic.
                </td>
                <td>Provider or ISP; your servers cannot fix a full pipe.</td>
              </tr>
              <tr>
                <td>Protocol (L4)</td>
                <td>
                  Connection tables or load balancers exhausted, SYN floods,
                  many half-open connections.
                </td>
                <td>Provider, load balancer, kernel settings.</td>
              </tr>
              <tr>
                <td>Application (L7)</td>
                <td>
                  Bandwidth looks normal but requests per second to specific
                  paths (search, login, cart) are far above baseline.
                </td>
                <td>You and your WAF: rate limits, challenges, caching.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Write down the start time, peak size, targeted hostnames and paths,
          and a sample of source addresses and user agents. You will need them
          for the provider, the review and any report.
        </p>

        <h2>6. Containment: what to do during the attack</h2>
        <ol>
          <li>
            <strong>Engage the provider early.</strong> Give them the target,
            the start time and what you see. They see traffic across many
            customers and often recognise the attack.
          </li>
          <li>
            <strong>Raise the protection level.</strong> Most providers have
            a stricter mode. Cloudflare&apos;s &ldquo;I&apos;m Under Attack&rdquo;
            mode shows browsers a challenge before they reach you; other
            providers offer similar settings. Expect it to break API clients
            and webhooks, so scope it to browser-facing hostnames or paths
            where you can.
          </li>
          <li>
            <strong>Tighten rate limits</strong> to the pre-written
            &ldquo;attack&rdquo; values, starting with expensive paths.
            Return <code>429</code> rather than errors so well-behaved
            clients back off.
          </li>
          <li>
            <strong>Shed non-critical features.</strong> Turn off search
            suggestions, recommendations, exports and other heavy features
            with feature flags so capacity goes to the core service.
          </li>
          <li>
            <strong>Protect login and checkout.</strong> These are frequent
            targets and the most costly to lose. Add stricter per-account and
            per-IP limits, challenges, and serve everything else from cache.
          </li>
          <li>
            <strong>Cache harder.</strong> Serve anonymous pages from the CDN
            and allow stale content when the origin is slow.
          </li>
          <li>
            <strong>Watch the bill.</strong> Autoscaling absorbs some L7
            attacks but can turn an outage into a large invoice. Stay within
            the cost ceiling in the runbook.
          </li>
        </ol>
        <p>
          <strong>Geo and ASN blocking</strong> is tempting but blunt:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Option</th>
                <th>Helps when</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Block a country</td>
                <td>Attack traffic comes mostly from regions with no customers.</td>
                <td>
                  Locks out real users, travellers and VPN users. Attackers
                  can move to other regions.
                </td>
              </tr>
              <tr>
                <td>Challenge a country</td>
                <td>You do have some customers there.</td>
                <td>Adds friction; breaks non-browser clients.</td>
              </tr>
              <tr>
                <td>Block an ASN (network)</td>
                <td>
                  Traffic comes from hosting or cloud networks where real
                  users rarely are.
                </td>
                <td>
                  Can block partners, monitoring and integrations hosted on
                  the same cloud.
                </td>
              </tr>
              <tr>
                <td>Block individual IPs</td>
                <td>A few sources send most of the traffic.</td>
                <td>Useless against large botnets; lists go stale quickly.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Record every rule you add, with a reason and the time, so you can
          remove it later.
        </p>

        <h2>7. Recovery</h2>
        <ul>
          <li>
            Wait until traffic has been at baseline for a while (for example
            an hour) before relaxing anything; attacks often pause and return.
          </li>
          <li>
            Remove emergency rules one at a time, most disruptive first
            (country blocks, challenges), and watch the graphs after each.
          </li>
          <li>
            Turn features back on, check queues and background jobs that may
            have backed up, and confirm that payments and orders made during
            the attack completed.
          </li>
          <li>
            If the origin IP was exposed during the attack, plan to change it
            and make sure the origin only accepts traffic from your provider.
          </li>
          <li>Post the &ldquo;resolved&rdquo; update and close the incident.</li>
        </ul>

        <h2>8. Ransom DDoS (RDoS)</h2>
        <p>
          Some attackers send a demand, usually for cryptocurrency, sometimes
          with a short &ldquo;demonstration&rdquo; attack, threatening a larger
          one unless you pay. Many such threats are never carried out, and
          paying marks you as a target for more demands.
        </p>
        <ul>
          <li>
            <strong>Do not pay</strong> and do not reply or negotiate.
            Government agencies, including CISA and the FBI, advise against
            paying.
          </li>
          <li>
            <strong>Keep the message</strong> with full headers, and any
            wallet addresses or deadlines it gives.
          </li>
          <li>
            <strong>Tell your DDoS provider</strong> so they can watch for
            the threatened attack, and run through your runbook now.
          </li>
          <li>
            <strong>Report it.</strong> In the United States, report to the
            FBI through <Ext href="https://www.ic3.gov/">IC3</Ext>. In
            Cambodia, report to CamCERT, the national computer emergency
            response team; check its current contact details on the official
            government site. Elsewhere, report to your national CERT and the
            police cybercrime unit.
          </li>
        </ul>

        <h2>9. Communication</h2>
        <p>
          Short, regular, honest updates reduce support tickets and keep
          trust. Say what customers experience and when the next update comes;
          do not guess at attackers or promise times you cannot keep. Say
          clearly whether data is affected; a DDoS on its own does not
          expose data, but it is sometimes used as a distraction, so confirm
          before saying so.
        </p>
        <p>Customer status page template:</p>
        <pre>
          <code>{CUSTOMER_UPDATE_EN}</code>
        </pre>
        <p>Internal stakeholder update template:</p>
        <pre>
          <code>{STAKEHOLDER_UPDATE}</code>
        </pre>

        <h2>10. Evidence preservation</h2>
        <p>
          Logs rotate and provider dashboards keep data for a limited time.
          Save evidence during or right after the attack, for the review,
          for any insurance claim, and for law enforcement:
        </p>
        <ul>
          <li>Web server, load balancer and WAF/CDN logs for the attack window.</li>
          <li>Flow logs or provider attack reports with sizes and sources.</li>
          <li>Dashboards as screenshots or exports, with time ranges visible.</li>
          <li>Ransom messages with full headers.</li>
          <li>The incident timeline and the list of rules you changed.</li>
        </ul>
        <pre>
          <code>{EVIDENCE}</code>
        </pre>
        <p>
          Logs contain IP addresses and other personal data. Store the
          evidence with restricted access and follow your data protection
          rules when sharing it.
        </p>

        <h2>11. Post-incident review</h2>
        <p>
          Hold the review within a week, while memories are fresh. Keep it
          blameless: the aim is to fix systems and process. Track two numbers
          over time: <em>time to detect</em> and <em>time to mitigate</em>.
        </p>
        <pre>
          <code>{REVIEW_TEMPLATE}</code>
        </pre>
        <p>
          Every action item needs an owner and a date, and the runbook should
          change as a result: new contacts, new pre-approved actions, new
          rate limit values.
        </p>

        <h2>12. Practising safely</h2>
        <p>
          A runbook nobody has used will have gaps. Practise it in two ways,
          both without attacking anyone.
        </p>
        <p>
          <strong>Tabletop exercises.</strong> The team talks through a
          scenario while a facilitator adds new facts. No systems are touched,
          so you can run one every quarter.
        </p>
        <pre>
          <code>{TABLETOP}</code>
        </pre>
        <p>
          <strong>Authorized load tests.</strong> Testing that your limits and
          scaling work under load is legitimate, with these conditions:
        </p>
        <ul>
          <li>
            Test only systems you own or are contracted to test, with written
            permission from the system owner.
          </li>
          <li>
            Follow each provider&apos;s testing policy. AWS, for example,
            allows DDoS simulation tests only through approved AWS Partners
            that follow its{' '}
            <Ext href={`${PROVIDER}/security/ddos-simulation-testing/`}>
              DDoS Simulation Testing policy
            </Ext>
            . Unannounced high-volume tests can breach terms of service.
          </li>
          <li>
            Tell your CDN, hosting provider and ISP in advance, and agree on a
            time window and a stop signal.
          </li>
          <li>
            Test a staging copy where you can, and never point traffic at
            shared infrastructure or third parties.
          </li>
          <li>
            Use the results to check alerts, dashboards and runbook steps,
            not just raw capacity.
          </li>
        </ul>

        {incidentResponseLearn.en.bottom}

        <h2>Checklist</h2>
        <ul>
          <li>A written DDoS runbook exists, is reachable when your infrastructure is down, and was reviewed this quarter.</li>
          <li>Baselines for requests per second, bandwidth and packets per second are recorded.</li>
          <li>Provider, hosting, ISP and on-call contacts are current, including account and circuit IDs.</li>
          <li>At least two people can reach every console with multi-factor authentication.</li>
          <li>Pre-approved actions are listed; actions that can lock out customers need the incident commander.</li>
          <li>Emergency rate limits and feature flags are prepared and tested.</li>
          <li>The status page is hosted separately from the service it reports on.</li>
          <li>Customer and stakeholder update templates are ready.</li>
          <li>Ransom demands are not paid; they are kept and reported.</li>
          <li>Evidence is collected, hashed and stored with restricted access.</li>
          <li>Every incident gets a blameless review with owned action items.</li>
          <li>Tabletop exercises run regularly; load tests are authorized and follow provider policies.</li>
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
          ការវាយប្រហារ DDoS ត្រូវបានសម្រេចលទ្ធផលក្នុងម៉ោងមុនពេលវាចាប់ផ្តើម។ ក្រុមដែលដឹងរួចហើយថាត្រូវហៅនរណា
          អាចបើកអ្វីខ្លះដោយមិនចាំបាច់សុំការអនុញ្ញាត និងអតិថិជននឹងអានព័ត៌មានថ្មីៗនៅទីណា អាចស្តារឡើងវិញក្នុងរយៈពេលប៉ុន្មាននាទី។
          ក្រុមដែលត្រូវគិតរកចម្លើយទាំងនោះពេលកំពុងរងការវាយប្រហារ បាត់បង់ពេលច្រើនម៉ោង។ ទំព័រនេះបំប្លែងវដ្តឆ្លើយតបឧប្បត្តិហេតុស្តង់ដារ
          ទៅជាផែនការ DDoS៖ runbook ដែលអ្នកអាចចម្លងបាន, លំដាប់ពេលសម្រាប់ ១៥ នាទីដំបូង, សកម្មភាពដែលត្រូវធ្វើពេលរងការវាយប្រហារ,
          របៀបដោះស្រាយការទាមទារលោះ, អ្វីដែលត្រូវប្រាប់មនុស្ស, អ្វីដែលត្រូវរក្សាទុកជាភស្តុតាង និងរបៀបពិនិត្យឡើងវិញ និងហ្វឹកហាត់បន្ទាប់មក។
        </p>

        {incidentResponseLearn.km.top}

        <div className="doc__note">
          អ្វីៗទាំងអស់នៅទីនេះគឺសម្រាប់ការពារ។ ហ្វឹកហាត់តែលើប្រព័ន្ធដែលអ្នកជាម្ចាស់ប៉ុណ្ណោះ ដោយមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរ
          និងស្របតាមគោលការណ៍តេស្តរបស់អ្នកផ្តល់សេវា (ផ្នែកទី ១២)។ ការបញ្ជូនចរាចរណ៍វាយប្រហារទៅប្រព័ន្ធរបស់អ្នកដទៃ
          គឺជាបទល្មើសនៅប្រទេសភាគច្រើន ទោះបីជា &ldquo;គ្រាន់តែតេស្ត&rdquo; ក៏ដោយ។
        </div>

        <h2>1. វដ្តនៃការឆ្លើយតបឧប្បត្តិហេតុ</h2>
        <p>
          NIST SP 800-61 គឺជាឯកសារយោងដែលគេប្រើច្រើនបំផុតសម្រាប់ការឆ្លើយតបឧប្បត្តិហេតុ។ Revision 2 (ឆ្នាំ ២០១២)
          បានពិពណ៌នាដំណាក់កាលចំនួន ៤ ហើយ runbooks ភាគច្រើននៅតែរៀបចំតាមដំណាក់កាលទាំងនោះ។ Revision 3 ដែលចេញផ្សាយក្នុងខែមេសា ឆ្នាំ ២០២៥
          ជំនួសដំណាក់កាលទាំងនោះដោយមុខងារទាំង ៦ នៃ NIST Cybersecurity Framework 2.0 (Govern, Identify, Protect, Detect, Respond, Recover)
          ប៉ុន្តែការងារនៅតែដដែល។ តារាងខាងក្រោមផ្គូផ្គងទាំងពីរទៅនឹង DDoS។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ដំណាក់កាល (Rev. 2)</th>
                <th>មុខងារ CSF 2.0 (Rev. 3)</th>
                <th>អត្ថន័យសម្រាប់ DDoS</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ការត្រៀមលក្ខណៈ</td>
                <td>Govern, Identify, Protect</td>
                <td>
                  ស្គាល់ចរាចរណ៍ធម្មតារបស់អ្នក ដាក់ CDN ឬអ្នកផ្តល់សេវាការពារ DDoS នៅខាងមុខ សរសេរ runbook
                  ប្រមូលទំនាក់ទំនង និងព្រមព្រៀងលើសកម្មភាពណាដែលត្រូវបានអនុម័តជាមុន។
                </td>
              </tr>
              <tr>
                <td>ការរកឃើញ និងការវិភាគ</td>
                <td>Detect</td>
                <td>
                  Alerts លើចរាចរណ៍ និង errors សម្រេចថាវាជាការវាយប្រហារ ការកើនឡើងចរាចរណ៍ធម្មតា ឬការដាច់សេវា
                  និងរកឱ្យឃើញ layer និងគោលដៅ។
                </td>
              </tr>
              <tr>
                <td>ការទប់ស្កាត់ ការលុបបំបាត់ និងការស្តារ</td>
                <td>Respond, Recover</td>
                <td>
                  ទាក់ទងអ្នកផ្តល់សេវា ត្រង និងកំណត់ rate កាត់បន្ថយបន្ទុក រួចបន្ធូរវិញដោយប្រុងប្រយ័ត្ន ពេលការវាយប្រហារឈប់។
                </td>
              </tr>
              <tr>
                <td>សកម្មភាពក្រោយឧប្បត្តិហេតុ</td>
                <td>Identify (ការកែលម្អ)</td>
                <td>
                  ការពិនិត្យឡើងវិញដោយមិនបន្ទោសគ្នា ការវាស់វែង កិច្ចការត្រូវធ្វើ runbook និងការតេស្តដែលបានធ្វើបច្ចុប្បន្នភាព។
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ចំពោះ DDoS &ldquo;ការលុបបំបាត់&rdquo; គឺកម្រមាន៖ អ្នកមិនអាចលុប botnet របស់អ្នកវាយប្រហារបានទេ។
          អ្នកស្រូប ឬត្រងចរាចរណ៍រហូតដល់អ្នកវាយប្រហារឈប់ ហើយធ្វើឱ្យការប៉ុនប៉ងលើកក្រោយមានតម្លៃថ្លៃសម្រាប់ពួកគេ។
        </p>

        <h2>2. ការត្រៀមលក្ខណៈ៖ runbook</h2>
        <p>
          សរសេរ runbook មុនពេលអ្នកត្រូវការវា រក្សាទុកវានៅកន្លែងដែលនៅតែអាចចូលបាន ពេល infrastructure ផ្ទាល់ខ្លួនរបស់អ្នកដាច់
          (ច្បាប់បោះពុម្ព ឬ shared drive នៅលើអ្នកផ្តល់សេវាផ្សេង) ហើយពិនិត្យវាឡើងវិញរៀងរាល់ត្រីមាស។ គំរូខាងក្រោមជា Markdown
          ជាភាសាអង់គ្លេស៖ ចម្លងវា ហើយបំពេញគ្រប់វាលដែលស្ថិតក្នុងសញ្ញា &lt; &gt;។
        </p>
        <pre>
          <code>{RUNBOOK}</code>
        </pre>
        <p>ផ្នែកដែលក្រុមនានាច្រើនតែភ្លេច៖</p>
        <ul>
          <li>
            <strong>Baselines។</strong> អ្នកមិនអាចនិយាយថាចរាចរណ៍មិនធម្មតាបានទេ បើគ្មាននរណាដឹងពីកម្រិតខ្ពស់បំផុតធម្មតា។
            កត់ត្រា requests per second, bandwidth និង packets per second ខ្ពស់បំផុតសម្រាប់សេវានីមួយៗ។
          </li>
          <li>
            <strong>សិទ្ធិចូល console។</strong> ពិនិត្យថាយ៉ាងហោចណាស់មនុស្សពីរនាក់ដែលនៅវេន on-call អាចចូល console
            របស់ DNS, CDN និង cloud ដោយប្រើ multi-factor authentication ហើយសិទ្ធិចូលរបស់នរណាម្នាក់មិនពឹងលើទូរស័ព្ទតែមួយ។
          </li>
          <li>
            <strong>កម្រិតជំនួយ (support tiers)។</strong> ជំនួយ DDoS រហ័សជាធម្មតាអាស្រ័យលើគម្រោងរបស់អ្នក។
            ឧទាហរណ៍ AWS Shield Response Team មានតែជាមួយ Shield Advanced និង Business ឬ Enterprise support ប៉ុណ្ណោះ។
            ស្វែងយល់ពីអ្វីដែលគម្រោងរបស់អ្នកផ្តល់ឱ្យឥឡូវនេះ មិនមែនពេលកំពុងរងការវាយប្រហារទេ។
          </li>
        </ul>

        <h2>3. ការត្រៀមលក្ខណៈ៖ ទំនាក់ទំនង និងអំណាចសម្រេច</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ទំនាក់ទំនង</th>
                <th>ហេតុអ្វីអ្នកត្រូវការពួកគេ</th>
                <th>កត់ត្រា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>CDN / អ្នកផ្តល់សេវាការពារ DDoS</td>
                <td>ត្រងការវាយប្រហារភាគច្រើន ហើយអាចដាក់ច្បាប់ផ្ទាល់ខ្លួនបានលឿនជាងអ្នក។</td>
                <td>លេខទូរស័ព្ទបន្ទាន់, URL សម្រាប់ ticket, account ID, កម្រិតគម្រោង</td>
              </tr>
              <tr>
                <td>អ្នកផ្តល់ hosting ឬ cloud</td>
                <td>ការត្រងកម្រិតបណ្តាញ សមត្ថភាព និងការបន្ធូរបន្ថយវិក្កយបត្រ</td>
                <td>URL support case, គម្រោង support, account IDs</td>
              </tr>
              <tr>
                <td>ISP / upstream NOC</td>
                <td>
                  សម្រាប់ការវាយប្រហារដែលធំជាង link របស់អ្នក៖ ការត្រងនៅ upstream ឬជាជម្រើសចុងក្រោយ
                  ការ blackhole អាសយដ្ឋានគោលដៅ។
                </td>
                <td>លេខទូរស័ព្ទ និង email NOC ២៤/៧, circuit IDs, លេខ AS របស់អ្នក</td>
              </tr>
              <tr>
                <td>Incident commander (IC)</td>
                <td>មនុស្សម្នាក់សម្រេច អ្នកផ្សេងទៀតអនុវត្ត។</td>
                <td>តារាងវេន pager</td>
              </tr>
              <tr>
                <td>អ្នកដឹកនាំផ្នែកទំនាក់ទំនង</td>
                <td>Status page និងសារទៅអតិថិជន ដើម្បីឱ្យវិស្វករអាចធ្វើការបាន។</td>
                <td>ឈ្មោះ, អ្នកជំនួស</td>
              </tr>
              <tr>
                <td>ផ្នែកច្បាប់ និងអ្នកគ្រប់គ្រង</td>
                <td>ការទាមទារលោះ ការរាយការណ៍ និងកាតព្វកិច្ចតាមកិច្ចសន្យា។</td>
                <td>ឈ្មោះ, អ្នកជំនួស</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>សកម្មភាពដែលបានអនុម័តជាមុន</strong> គឺជាបន្ទាត់ដែលមានតម្លៃបំផុតក្នុង runbook។ បើវិស្វករ on-call
          អាចបើករបៀបសុវត្ថិភាពខ្ពស់របស់អ្នកផ្តល់សេវា រឹតបន្តឹង rate limits និងបិទមុខងារមិនសំខាន់ ដោយមិនចាំបាច់ដាស់អ្នកគ្រប់គ្រង
          ការឆ្លើយតបដំបូងចំណាយពេលតែប៉ុន្មាននាទី។ សកម្មភាពដែលអាចរារាំងអតិថិជនពិត ដូចជាការបិទប្រទេសទាំងមូល
          គួរតែទុកឱ្យ incident commander សម្រេច។
        </p>
        <p>
          <strong>កុំដាក់ status page នៅលើ infrastructure ដែលរងការវាយប្រហារ។</strong>{' '}
          Host វានៅអ្នកផ្តល់សេវាដាច់ដោយឡែក លើ domain ឬ subdomain ដាច់ដោយឡែកដែលមិនចង្អុលទៅ origin របស់អ្នក
          ដើម្បីឱ្យវានៅដំណើរការពេលសេវារបស់អ្នកដាច់។
        </p>
        <p>
          រៀបចំការកំណត់សម្រាប់ពេលបន្ទាន់ទុកជាមុនផងដែរ ដើម្បីឱ្យការអនុវត្តវាគ្រាន់តែជាការ reload មិនមែនការកែសម្រួលក្រោមសម្ពាធ៖
        </p>
        <pre>
          <code>{EMERGENCY_LIMIT}</code>
        </pre>

        <h2>4. ១៥ នាទីដំបូង</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>នាទី</th>
                <th>សកម្មភាព</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>0</td>
                <td>
                  Alert មួយលោតឡើង (error rate, latency, ចរាចរណ៍ ឬការជូនដំណឹងពីអ្នកផ្តល់សេវា)។ អ្នក on-call ទទួលស្គាល់វា។
                </td>
              </tr>
              <tr>
                <td>0&ndash;3</td>
                <td>
                  បញ្ជាក់ផលប៉ះពាល់ពីខាងក្រៅ៖ ពិនិត្យគេហទំព័រពីបណ្តាញដែលមិនមែនជារបស់អ្នក ហើយមើល dashboards ចរាចរណ៍ធៀបនឹង baseline។
                </td>
              </tr>
              <tr>
                <td>3&ndash;5</td>
                <td>
                  ប្រកាសឧប្បត្តិហេតុ កំណត់ incident commander បើក channel សម្រាប់ឧប្បត្តិហេតុ ហើយចាប់ផ្តើមកត់ត្រាលំដាប់ពេលដែលមានម៉ោង។
                </td>
              </tr>
              <tr>
                <td>5&ndash;8</td>
                <td>
                  បើក ticket បន្ទាន់ ឬទូរស័ព្ទទៅអ្នកផ្តល់សេវា DDoS។ អនុវត្តសកម្មភាពដែលបានអនុម័តជាមុនពី runbook។
                </td>
              </tr>
              <tr>
                <td>8&ndash;10</td>
                <td>អ្នកដឹកនាំផ្នែកទំនាក់ទំនងផ្សព្វផ្សាយ status update ដំបូង &ldquo;កំពុងស៊ើបអង្កេត&rdquo;។</td>
              </tr>
              <tr>
                <td>10&ndash;15</td>
                <td>
                  ចាត់ថ្នាក់ការវាយប្រហារ (ផ្នែកទី ៥) ពិនិត្យថាវិធានការកាត់បន្ថយមានប្រសិទ្ធភាព សម្រេចជំហានបន្ទាប់
                  និងកំណត់ម៉ោងសម្រាប់ព័ត៌មានបន្ទាប់។
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>5. ការរកឃើញ និងការវិភាគ៖ បញ្ជាក់ និងចាត់ថ្នាក់</h2>
        <p>
          មិនមែនរាល់ការកើនឡើងចរាចរណ៍សុទ្ធតែជាការវាយប្រហារទេ។ មុនពេលបិទអ្វីមួយ សូមលុបចោលលទ្ធភាពដែលស្រដៀងគ្នាទាំងនេះ៖
        </p>
        <ul>
          <li>
            <strong>ការកើនឡើងស្របច្បាប់</strong>៖ យុទ្ធនាការ ការលក់បញ្ចុះតម្លៃ ឬការលើកឡើងនៅលើបណ្តាញសង្គម។
            ចរាចរណ៍ធ្វើតាមផ្លូវរបស់អ្នកប្រើពិត referrers សមហេតុផល ហើយ conversion ធម្មតា។
          </li>
          <li>
            <strong>Deploy ឬ dependency ខូច</strong>៖ errors កើនឡើង ខណៈចរាចរណ៍នៅដដែល។ ពិនិត្យការផ្លាស់ប្តូរថ្មីៗជាមុនសិន។
          </li>
          <li>
            <strong>Client ដែលដំណើរការខុស</strong>៖ mobile app ផ្ទាល់ខ្លួនរបស់អ្នក ឬដៃគូដែល retry វិលជុំ។
            Requests មាន user agent ឬ API key ដូចគ្នា។
          </li>
        </ul>
        <p>បន្ទាប់មកចាត់ថ្នាក់ ព្រោះ layer កំណត់ថានរណាអាចជួយបាន៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Layer</th>
                <th>សញ្ញា</th>
                <th>អ្នកកាត់បន្ថយ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Volumetric (L3/L4)</td>
                <td>Link ពេញ bits ឬ packets per second ខ្ពស់ខ្លាំង ច្រើនតែជា UDP ឬចរាចរណ៍ដែលឆ្លុះត្រឡប់ (reflected)។</td>
                <td>អ្នកផ្តល់សេវា ឬ ISP៖ servers របស់អ្នកមិនអាចជួសជុលបំពង់ដែលពេញបានទេ។</td>
              </tr>
              <tr>
                <td>Protocol (L4)</td>
                <td>តារាង connection ឬ load balancers អស់សមត្ថភាព SYN floods និង connections ពាក់កណ្តាលបើកច្រើន។</td>
                <td>អ្នកផ្តល់សេវា, load balancer, ការកំណត់ kernel។</td>
              </tr>
              <tr>
                <td>Application (L7)</td>
                <td>
                  Bandwidth មើលទៅធម្មតា ប៉ុន្តែ requests per second ទៅ paths ជាក់លាក់ (search, login, cart) ខ្ពស់ជាង baseline ឆ្ងាយ។
                </td>
                <td>អ្នក និង WAF របស់អ្នក៖ rate limits, challenges, caching។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          កត់ត្រាម៉ោងចាប់ផ្តើម ទំហំខ្ពស់បំផុត hostnames និង paths ដែលជាគោលដៅ និងគំរូនៃអាសយដ្ឋានប្រភព និង user agents។
          អ្នកនឹងត្រូវការវាសម្រាប់អ្នកផ្តល់សេវា ការពិនិត្យឡើងវិញ និងរបាយការណ៍ណាមួយ។
        </p>

        <h2>6. ការទប់ស្កាត់៖ អ្វីដែលត្រូវធ្វើពេលរងការវាយប្រហារ</h2>
        <ol>
          <li>
            <strong>ទាក់ទងអ្នកផ្តល់សេវាឱ្យបានឆាប់។</strong> ផ្តល់ឱ្យពួកគេនូវគោលដៅ ម៉ោងចាប់ផ្តើម និងអ្វីដែលអ្នកឃើញ។
            ពួកគេឃើញចរាចរណ៍ឆ្លងកាត់អតិថិជនជាច្រើន ហើយច្រើនតែស្គាល់ការវាយប្រហារនោះ។
          </li>
          <li>
            <strong>តម្លើងកម្រិតការពារ។</strong> អ្នកផ្តល់សេវាភាគច្រើនមានរបៀបតឹងរ៉ឹងជាង។ របៀប &ldquo;I&apos;m Under Attack&rdquo;
            របស់ Cloudflare បង្ហាញ challenge ដល់ browsers មុនពេលពួកវាមកដល់អ្នក ហើយអ្នកផ្តល់សេវាផ្សេងទៀតមានការកំណត់ស្រដៀងគ្នា។
            រំពឹងថាវានឹងធ្វើឱ្យ API clients និង webhooks ខូច ដូច្នេះកំណត់វាត្រឹម hostnames ឬ paths សម្រាប់ browser នៅពេលអាចធ្វើបាន។
          </li>
          <li>
            <strong>រឹតបន្តឹង rate limits</strong> ទៅតម្លៃ &ldquo;attack&rdquo; ដែលសរសេររួចជាមុន ដោយចាប់ផ្តើមពី paths ដែលចំណាយធនធានច្រើន។
            ត្រឡប់ <code>429</code> ជំនួសឱ្យ errors ដើម្បីឱ្យ clients ដែលល្អថយក្រោយ។
          </li>
          <li>
            <strong>កាត់បន្ថយមុខងារមិនសំខាន់។</strong> បិទការណែនាំពេលស្វែងរក ការណែនាំផលិតផល ការ export
            និងមុខងារធ្ងន់ៗផ្សេងទៀតដោយប្រើ feature flags ដើម្បីឱ្យសមត្ថភាពទៅកាន់សេវាស្នូល។
          </li>
          <li>
            <strong>ការពារ login និង checkout។</strong> ទាំងនេះជាគោលដៅញឹកញាប់ ហើយខាតបង់ច្រើនបំផុតបើបាត់។
            បន្ថែម limits តឹងរ៉ឹងជាងតាម account និងតាម IP បន្ថែម challenges ហើយបម្រើអ្វីៗផ្សេងទៀតពី cache។
          </li>
          <li>
            <strong>Cache ឱ្យខ្លាំងជាងមុន។</strong> បម្រើទំព័រអនាមិកពី CDN ហើយអនុញ្ញាតមាតិកាចាស់ (stale) ពេល origin យឺត។
          </li>
          <li>
            <strong>តាមដានវិក្កយបត្រ។</strong> Autoscaling ស្រូបការវាយប្រហារ L7 មួយចំនួនបាន ប៉ុន្តែអាចបំប្លែងការដាច់សេវា
            ទៅជាវិក្កយបត្រធំ។ នៅក្នុងដែនកំណត់ចំណាយដែលមានក្នុង runbook។
          </li>
        </ol>
        <p>
          <strong>ការបិទតាមប្រទេស (geo) និង ASN</strong> គួរឱ្យទាក់ទាញ ប៉ុន្តែមិនសូវច្បាស់លាស់៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ជម្រើស</th>
                <th>ជួយបានពេល</th>
                <th>តម្លៃដែលត្រូវបង់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>បិទប្រទេសមួយ</td>
                <td>ចរាចរណ៍វាយប្រហារភាគច្រើនមកពីតំបន់ដែលគ្មានអតិថិជន។</td>
                <td>រារាំងអ្នកប្រើពិត អ្នកធ្វើដំណើរ និងអ្នកប្រើ VPN។ អ្នកវាយប្រហារអាចប្តូរទៅតំបន់ផ្សេង។</td>
              </tr>
              <tr>
                <td>ដាក់ challenge លើប្រទេសមួយ</td>
                <td>អ្នកមានអតិថិជនខ្លះនៅទីនោះ។</td>
                <td>បន្ថែមការរំខាន ហើយធ្វើឱ្យ clients ដែលមិនមែនជា browser ខូច។</td>
              </tr>
              <tr>
                <td>បិទ ASN (បណ្តាញ)</td>
                <td>ចរាចរណ៍មកពីបណ្តាញ hosting ឬ cloud ដែលកម្រមានអ្នកប្រើពិត។</td>
                <td>អាចបិទដៃគូ ការតាមដាន និង integrations ដែល host នៅលើ cloud ដូចគ្នា។</td>
              </tr>
              <tr>
                <td>បិទ IP នីមួយៗ</td>
                <td>ប្រភពតិចតួចបញ្ជូនចរាចរណ៍ភាគច្រើន។</td>
                <td>គ្មានប្រយោជន៍ចំពោះ botnets ធំៗ ហើយបញ្ជីហួសសម័យលឿន។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          កត់ត្រាគ្រប់ច្បាប់ដែលអ្នកបន្ថែម ជាមួយហេតុផល និងម៉ោង ដើម្បីឱ្យអ្នកអាចលុបវាចេញនៅពេលក្រោយ។
        </p>

        <h2>7. ការស្តារឡើងវិញ</h2>
        <ul>
          <li>
            រង់ចាំរហូតដល់ចរាចរណ៍នៅកម្រិត baseline មួយរយៈ (ឧទាហរណ៍មួយម៉ោង) មុនពេលបន្ធូរអ្វីមួយ៖
            ការវាយប្រហារច្រើនតែផ្អាក ហើយត្រឡប់មកវិញ។
          </li>
          <li>
            លុបច្បាប់បន្ទាន់ម្តងមួយៗ ដោយចាប់ផ្តើមពីច្បាប់ដែលរំខានបំផុត (ការបិទប្រទេស, challenges) ហើយមើលក្រាហ្វបន្ទាប់ពីនីមួយៗ។
          </li>
          <li>
            បើកមុខងារវិញ ពិនិត្យ queues និង background jobs ដែលអាចកកស្ទះ ហើយបញ្ជាក់ថាការទូទាត់ និងការបញ្ជាទិញ
            ដែលធ្វើឡើងពេលរងការវាយប្រហារបានបញ្ចប់។
          </li>
          <li>
            បើ origin IP ត្រូវបានលាតត្រដាងពេលរងការវាយប្រហារ គ្រោងប្តូរវា ហើយធ្វើឱ្យប្រាកដថា origin
            ទទួលតែចរាចរណ៍ពីអ្នកផ្តល់សេវារបស់អ្នកប៉ុណ្ណោះ។
          </li>
          <li>ផ្សព្វផ្សាយ update &ldquo;បានដោះស្រាយ&rdquo; ហើយបិទឧប្បត្តិហេតុ។</li>
        </ul>

        <h2>8. Ransom DDoS (RDoS)</h2>
        <p>
          អ្នកវាយប្រហារខ្លះផ្ញើការទាមទារ ជាធម្មតាជា cryptocurrency ពេលខ្លះជាមួយការវាយប្រហារ &ldquo;បង្ហាញ&rdquo; ខ្លីមួយ
          ដោយគំរាមថានឹងវាយប្រហារធំជាងនេះ បើអ្នកមិនបង់។ ការគំរាមបែបនេះជាច្រើនមិនដែលត្រូវបានអនុវត្តទេ
          ហើយការបង់ប្រាក់ធ្វើឱ្យអ្នកក្លាយជាគោលដៅសម្រាប់ការទាមទារបន្ថែមទៀត។
        </p>
        <ul>
          <li>
            <strong>កុំបង់</strong> ហើយកុំឆ្លើយតប ឬចរចា។ ស្ថាប័នរដ្ឋាភិបាល រួមទាំង CISA និង FBI ណែនាំកុំឱ្យបង់។
          </li>
          <li>
            <strong>រក្សាសារនោះទុក</strong> ជាមួយ headers ពេញលេញ និងអាសយដ្ឋាន wallet ឬថ្ងៃផុតកំណត់ដែលវាផ្តល់ឱ្យ។
          </li>
          <li>
            <strong>ប្រាប់អ្នកផ្តល់សេវា DDoS របស់អ្នក</strong> ដើម្បីឱ្យពួកគេតាមដានការវាយប្រហារដែលត្រូវបានគំរាម
            ហើយអនុវត្ត runbook របស់អ្នកសាកល្បងឥឡូវនេះ។
          </li>
          <li>
            <strong>រាយការណ៍។</strong> នៅសហរដ្ឋអាមេរិក រាយការណ៍ទៅ FBI តាមរយៈ{' '}
            <Ext href="https://www.ic3.gov/">IC3</Ext>។ នៅកម្ពុជា រាយការណ៍ទៅ CamCERT ដែលជាក្រុមឆ្លើយតបបន្ទាន់កុំព្យូទ័រថ្នាក់ជាតិ
            ហើយពិនិត្យព័ត៌មានទំនាក់ទំនងបច្ចុប្បន្នរបស់វានៅលើគេហទំព័ររដ្ឋាភិបាលផ្លូវការ។ នៅកន្លែងផ្សេង
            រាយការណ៍ទៅ CERT ថ្នាក់ជាតិរបស់អ្នក និងអង្គភាពប៉ូលិសប្រឆាំងឧក្រិដ្ឋកម្មអ៊ីនធឺណិត។
          </li>
        </ul>

        <h2>9. ការទំនាក់ទំនង</h2>
        <p>
          Updates ខ្លី ទៀងទាត់ និងស្មោះត្រង់ កាត់បន្ថយ support tickets និងរក្សាទំនុកចិត្ត។ និយាយពីអ្វីដែលអតិថិជនជួបប្រទះ
          និងពេលណាមាន update បន្ទាប់ កុំទាយពីអ្នកវាយប្រហារ ឬសន្យាពេលវេលាដែលអ្នកមិនអាចរក្សាបាន។ និយាយឱ្យច្បាស់ថាទិន្នន័យរងផលប៉ះពាល់ឬអត់៖
          DDoS តែម្នាក់ឯងមិនលាតត្រដាងទិន្នន័យទេ ប៉ុន្តែពេលខ្លះវាត្រូវបានប្រើដើម្បីបង្វែរការយកចិត្តទុកដាក់
          ដូច្នេះត្រូវបញ្ជាក់ឱ្យប្រាកដមុននឹងនិយាយបែបនោះ។
        </p>
        <p>គំរូ status page សម្រាប់អតិថិជន៖</p>
        <pre>
          <code>{CUSTOMER_UPDATE_KM}</code>
        </pre>
        <p>គំរូ update សម្រាប់ភាគីពាក់ព័ន្ធខាងក្នុង (ជាភាសាអង់គ្លេស ដើម្បីងាយចម្លង)៖</p>
        <pre>
          <code>{STAKEHOLDER_UPDATE}</code>
        </pre>

        <h2>10. ការរក្សាភស្តុតាង</h2>
        <p>
          Logs ត្រូវបាន rotate ហើយ dashboards របស់អ្នកផ្តល់សេវារក្សាទិន្នន័យក្នុងរយៈពេលកំណត់។ រក្សាទុកភស្តុតាងពេល
          ឬភ្លាមៗបន្ទាប់ពីការវាយប្រហារ សម្រាប់ការពិនិត្យឡើងវិញ សម្រាប់ការទាមទារសំណងធានារ៉ាប់រង និងសម្រាប់អាជ្ញាធរអនុវត្តច្បាប់៖
        </p>
        <ul>
          <li>Logs របស់ web server, load balancer និង WAF/CDN សម្រាប់រយៈពេលនៃការវាយប្រហារ។</li>
          <li>Flow logs ឬរបាយការណ៍វាយប្រហារពីអ្នកផ្តល់សេវា ដែលមានទំហំ និងប្រភព។</li>
          <li>Dashboards ជារូបថតអេក្រង់ ឬ exports ដោយឃើញចន្លោះពេលច្បាស់។</li>
          <li>សារទាមទារលោះ ជាមួយ headers ពេញលេញ។</li>
          <li>លំដាប់ពេលនៃឧប្បត្តិហេតុ និងបញ្ជីច្បាប់ដែលអ្នកបានផ្លាស់ប្តូរ។</li>
        </ul>
        <pre>
          <code>{EVIDENCE}</code>
        </pre>
        <p>
          Logs មានអាសយដ្ឋាន IP និងទិន្នន័យផ្ទាល់ខ្លួនផ្សេងទៀត។ រក្សាទុកភស្តុតាងដោយកំណត់សិទ្ធិចូលប្រើ
          ហើយធ្វើតាមច្បាប់ការពារទិន្នន័យរបស់អ្នកពេលចែករំលែកវា។
        </p>

        <h2>11. ការពិនិត្យឡើងវិញក្រោយឧប្បត្តិហេតុ</h2>
        <p>
          ធ្វើការពិនិត្យឡើងវិញក្នុងរយៈពេលមួយសប្តាហ៍ ខណៈការចងចាំនៅថ្មី។ រក្សាវាឱ្យមិនបន្ទោសគ្នា៖ គោលបំណងគឺជួសជុលប្រព័ន្ធ និងដំណើរការ។
          តាមដានលេខពីរតាមពេលវេលា៖ <em>time to detect</em> (ពេលរកឃើញ) និង <em>time to mitigate</em> (ពេលកាត់បន្ថយ)។
          គំរូខាងក្រោមជាភាសាអង់គ្លេស៖
        </p>
        <pre>
          <code>{REVIEW_TEMPLATE}</code>
        </pre>
        <p>
          រាល់កិច្ចការត្រូវធ្វើត្រូវការម្ចាស់ និងកាលបរិច្ឆេទ ហើយ runbook គួរតែផ្លាស់ប្តូរជាលទ្ធផល៖ ទំនាក់ទំនងថ្មី
          សកម្មភាពអនុម័តជាមុនថ្មី និងតម្លៃ rate limit ថ្មី។
        </p>

        <h2>12. ការហ្វឹកហាត់ដោយសុវត្ថិភាព</h2>
        <p>
          Runbook ដែលគ្មាននរណាធ្លាប់ប្រើនឹងមានចន្លោះខ្វះខាត។ ហ្វឹកហាត់វាតាមពីរវិធី ដោយមិនវាយប្រហារនរណាម្នាក់ឡើយ។
        </p>
        <p>
          <strong>Tabletop exercises។</strong> ក្រុមពិភាក្សាតាមសេណារីយ៉ូមួយ ខណៈអ្នកសម្របសម្រួលបន្ថែមព័ត៌មានថ្មីៗ។
          គ្មានប្រព័ន្ធណាត្រូវបានប៉ះពាល់ទេ ដូច្នេះអ្នកអាចធ្វើវាបានរៀងរាល់ត្រីមាស។
        </p>
        <pre>
          <code>{TABLETOP}</code>
        </pre>
        <p>
          <strong>Load tests ដែលមានការអនុញ្ញាត។</strong> ការតេស្តថា limits និង scaling របស់អ្នកដំណើរការក្រោមបន្ទុក
          គឺស្របច្បាប់ ដោយមានលក្ខខណ្ឌទាំងនេះ៖
        </p>
        <ul>
          <li>តេស្តតែប្រព័ន្ធដែលអ្នកជាម្ចាស់ ឬមានកិច្ចសន្យាឱ្យតេស្ត ដោយមានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរពីម្ចាស់ប្រព័ន្ធ។</li>
          <li>
            ធ្វើតាមគោលការណ៍តេស្តរបស់អ្នកផ្តល់សេវានីមួយៗ។ ឧទាហរណ៍ AWS អនុញ្ញាតការតេស្តក្លែង DDoS
            តែតាមរយៈ AWS Partners ដែលបានអនុម័ត ហើយធ្វើតាម{' '}
            <Ext href={`${PROVIDER}/security/ddos-simulation-testing/`}>DDoS Simulation Testing policy</Ext>{' '}
            របស់វាប៉ុណ្ណោះ។ ការតេស្តបរិមាណខ្ពស់ដោយមិនជូនដំណឹងអាចបំពានលក្ខខណ្ឌសេវា។
          </li>
          <li>ជូនដំណឹងដល់ CDN, អ្នកផ្តល់ hosting និង ISP របស់អ្នកជាមុន ហើយព្រមព្រៀងលើចន្លោះពេល និងសញ្ញាឈប់។</li>
          <li>តេស្តលើច្បាប់ចម្លង staging នៅពេលអាចធ្វើបាន ហើយកុំបញ្ជូនចរាចរណ៍ទៅ infrastructure រួម ឬភាគីទីបីឡើយ។</li>
          <li>ប្រើលទ្ធផលដើម្បីពិនិត្យ alerts, dashboards និងជំហាន runbook មិនមែនត្រឹមតែសមត្ថភាពសុទ្ធទេ។</li>
        </ul>

        {incidentResponseLearn.km.bottom}

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>មាន runbook DDoS ជាលាយលក្ខណ៍អក្សរ អាចចូលបានពេល infrastructure របស់អ្នកដាច់ ហើយត្រូវបានពិនិត្យក្នុងត្រីមាសនេះ។</li>
          <li>Baselines សម្រាប់ requests per second, bandwidth និង packets per second ត្រូវបានកត់ត្រា។</li>
          <li>ទំនាក់ទំនងអ្នកផ្តល់សេវា hosting, ISP និង on-call ទាន់សម័យ រួមទាំង account និង circuit IDs។</li>
          <li>យ៉ាងហោចណាស់មនុស្សពីរនាក់អាចចូលគ្រប់ console ដោយប្រើ multi-factor authentication។</li>
          <li>សកម្មភាពអនុម័តជាមុនត្រូវបានរាយបញ្ជី ហើយសកម្មភាពដែលអាចរារាំងអតិថិជនត្រូវការ incident commander។</li>
          <li>Rate limits បន្ទាន់ និង feature flags ត្រូវបានរៀបចំ និងតេស្តរួច។</li>
          <li>Status page ត្រូវបាន host ដាច់ដោយឡែកពីសេវាដែលវារាយការណ៍។</li>
          <li>គំរូ update សម្រាប់អតិថិជន និងភាគីពាក់ព័ន្ធរួចរាល់។</li>
          <li>ការទាមទារលោះមិនត្រូវបានបង់ទេ៖ វាត្រូវបានរក្សាទុក និងរាយការណ៍។</li>
          <li>ភស្តុតាងត្រូវបានប្រមូល គណនា hash និងរក្សាទុកដោយកំណត់សិទ្ធិចូលប្រើ។</li>
          <li>រាល់ឧប្បត្តិហេតុទទួលបានការពិនិត្យឡើងវិញដោយមិនបន្ទោសគ្នា ជាមួយកិច្ចការដែលមានម្ចាស់។</li>
          <li>Tabletop exercises ធ្វើឡើងជាទៀងទាត់ ហើយ load tests មានការអនុញ្ញាត និងធ្វើតាមគោលការណ៍អ្នកផ្តល់សេវា។</li>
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
