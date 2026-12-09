import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { dnsEmailLearn as learn } from './dnsEmailLearn'

const DNSSEC_DIG = `$ dig +dnssec +noall +answer +multiline cloudflare.com A
cloudflare.com.  67 IN A  104.16.133.229
cloudflare.com.  67 IN A  104.16.132.229
cloudflare.com.  67 IN RRSIG A 13 2 300 (
        20261209154138 20261207134138 34505 cloudflare.com.
        u+t+0Z4lIGe9O+X0d1f9SSC3PTxdK3FeP6xInJJX3iH7
        UR440Qv0gFCWYJyH4fiWY8xIcwEuDy+lbGfuqcarMw== )

# "ad" = authenticated data: the resolver checked the signatures
$ dig @1.1.1.1 cloudflare.com A +noall +comments | grep flags
;; flags: qr rd ra ad; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1`

const DNSSEC_FAIL = `# dnssec-failed.org is a public test domain with deliberately broken signatures
$ dig @1.1.1.1 dnssec-failed.org A +noall +comments | grep status
;; ->>HEADER<<- opcode: QUERY, status: SERVFAIL, id: 53121

# +cd ("checking disabled") asks the resolver to skip validation
$ dig @1.1.1.1 +cd dnssec-failed.org A +noall +answer
dnssec-failed.org.  300  IN  A  96.99.227.255`

const CAA_RECORDS = `; Only Let's Encrypt may issue certificates for this domain
example.org.  3600 IN CAA 0 issue "letsencrypt.org"
; Nobody may issue wildcard certificates
example.org.  3600 IN CAA 0 issuewild ";"
; Where a CA should report a request it refused
example.org.  3600 IN CAA 0 iodef "mailto:security@example.org"

$ dig +short CAA google.com
0 issue "pki.goog"`

const DANGLING = `; The promo site was deleted from the hosting provider,
; but this record still points at it:
promo.example.org.  3600 IN CNAME  example-promo.hosting-provider.net.

; Anyone who now registers "example-promo" on that provider
; serves their own content on promo.example.org.
; Fix: delete DNS records in the same change that deletes the resource.`

const SPF = `; SPF: the servers allowed to send mail as example.org
example.org.  3600 IN TXT "v=spf1 include:_spf.google.com include:sendgrid.net -all"`

const DKIM = `; DKIM: a public key, published under a "selector" your mail provider gives you
google._domainkey.example.org.  3600 IN TXT "v=DKIM1; k=rsa; p=MIIBIjANBgkqh...IDAQAB"`

const DMARC_STAGES = `; Stage 1 (weeks 1-4): monitor only and collect reports
_dmarc.example.org. IN TXT "v=DMARC1; p=none; rua=mailto:dmarc-reports@example.org"

; Stage 2: failing mail goes to spam
_dmarc.example.org. IN TXT "v=DMARC1; p=quarantine; rua=mailto:dmarc-reports@example.org"

; Stage 3: failing mail is refused, for subdomains and non-existent names too
_dmarc.example.org. IN TXT "v=DMARC1; p=reject; sp=reject; np=reject; rua=mailto:dmarc-reports@example.org"`

const MTA_STS = `; 1. DNS: announce that a policy exists (change the id whenever the policy changes)
_mta-sts.example.org.    IN TXT "v=STSv1; id=20261208T000000;"

; 2. DNS: where senders report TLS problems
_smtp._tls.example.org.  IN TXT "v=TLSRPTv1; rua=mailto:tls-reports@example.org"

# 3. HTTPS: https://mta-sts.example.org/.well-known/mta-sts.txt
version: STSv1
mode: testing
mx: mx1.example.org
mx: mx2.example.org
max_age: 86400`

const NO_MAIL = `$ dig +short MX example.com
0 .
$ dig +short TXT example.com | grep spf
"v=spf1 -all"
$ dig +short TXT _dmarc.example.com
"v=DMARC1;p=reject;sp=reject;adkim=s;aspf=s"`

const references = [
  { href: 'https://www.rfc-editor.org/rfc/rfc4033', en: 'RFC 4033: DNS Security Introduction and Requirements', km: 'RFC 4033: សេចក្តីណែនាំ DNS Security' },
  { href: 'https://www.icann.org/resources/pages/dnssec-what-is-it-why-important-2019-03-05-en', en: 'ICANN: DNSSEC, what is it and why is it important', km: 'ICANN: DNSSEC ជាអ្វី និងហេតុអ្វីវាសំខាន់' },
  { href: 'https://www.rfc-editor.org/rfc/rfc8659', en: 'RFC 8659: CAA resource record', km: 'RFC 8659: CAA resource record' },
  { href: 'https://letsencrypt.org/docs/caa/', en: "Let's Encrypt: CAA", km: "Let's Encrypt: CAA" },
  { href: 'https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Subdomain_takeover', en: 'MDN: Subdomain takeover', km: 'MDN: Subdomain takeover' },
  { href: 'https://www.cisa.gov/news-events/directives/ed-19-01-mitigate-dns-infrastructure-tampering-closed', en: 'CISA ED 19-01: Mitigate DNS infrastructure tampering', km: 'CISA ED 19-01: ការការពារការកែប្រែ DNS infrastructure' },
  { href: 'https://www.rfc-editor.org/rfc/rfc8484', en: 'RFC 8484: DNS over HTTPS', km: 'RFC 8484: DNS over HTTPS' },
  { href: 'https://www.rfc-editor.org/rfc/rfc7858', en: 'RFC 7858: DNS over TLS', km: 'RFC 7858: DNS over TLS' },
  { href: 'https://www.quad9.net/', en: 'Quad9', km: 'Quad9' },
  { href: 'https://developers.cloudflare.com/1.1.1.1/setup/', en: 'Cloudflare 1.1.1.1 setup (including 1.1.1.2 and 1.1.1.3)', km: 'ការដំឡើង Cloudflare 1.1.1.1 (រួមទាំង 1.1.1.2 និង 1.1.1.3)' },
  { href: 'https://www.rfc-editor.org/rfc/rfc7208', en: 'RFC 7208: SPF', km: 'RFC 7208: SPF' },
  { href: 'https://www.rfc-editor.org/rfc/rfc6376', en: 'RFC 6376: DKIM', km: 'RFC 6376: DKIM' },
  { href: 'https://www.rfc-editor.org/rfc/rfc9989', en: 'RFC 9989: DMARC (2026, replaces RFC 7489)', km: 'RFC 9989: DMARC (2026 ជំនួស RFC 7489)' },
  { href: 'https://dmarc.org/', en: 'dmarc.org', km: 'dmarc.org' },
  { href: 'https://support.google.com/a/answer/81126', en: 'Google: Email sender guidelines', km: 'Google: គោលការណ៍ណែនាំសម្រាប់អ្នកផ្ញើ email' },
  { href: 'https://senders.yahooinc.com/best-practices/', en: 'Yahoo: Sender best practices', km: 'Yahoo: ការអនុវត្តល្អសម្រាប់អ្នកផ្ញើ' },
  { href: 'https://www.rfc-editor.org/rfc/rfc8461', en: 'RFC 8461: MTA-STS', km: 'RFC 8461: MTA-STS' },
  { href: 'https://www.rfc-editor.org/rfc/rfc8460', en: 'RFC 8460: SMTP TLS Reporting', km: 'RFC 8460: SMTP TLS Reporting' },
  { href: 'https://bimigroup.org/', en: 'BIMI Group', km: 'BIMI Group' },
]

export const dnsEmailDoc: Doc = {
  id: 'doc-network-dns-email',
  slug: 'network-dns-email',
  title: {
    en: 'DNS and Email Security',
    km: 'សុវត្ថិភាព DNS និង Email',
  },
  categoryId: 'network-security',
  body: {
    en: (
      <>
        <p className="doc__lede">
          DNS turns names into addresses, and email trusts DNS to say who may
          send for a domain. If someone controls your DNS, they can send your
          visitors to a fake site, get certificates in your name and read mail
          meant for you. If your email records are missing, anyone can send mail
          that looks like it comes from you. This page shows how to protect the
          domain itself, how DNSSEC and CAA help, and how to set up SPF, DKIM
          and DMARC step by step.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Look only at domains you own or public records of large providers.
          Every command on this page reads public DNS data; none of them sends
          mail or changes anything.
        </div>

        <h2>1. Why DNS and email belong together</h2>
        <p>
          A domain name is a root of trust. Certificate authorities check DNS
          before issuing a certificate. Mail servers check DNS before accepting
          a message. Password reset emails go to addresses whose MX records
          live in DNS. So the security of your website, your mail and your
          accounts all depend on who can change your DNS records.
        </p>

        <h2>2. What can go wrong with DNS</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Threat</th>
                <th>What happens</th>
                <th>Main defense</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Registrar account takeover</td>
                <td>An attacker logs in to your registrar and changes the name servers. They now control every record.</td>
                <td>MFA on the registrar, registrar lock, few people with access</td>
              </tr>
              <tr>
                <td>Spoofing and cache poisoning</td>
                <td>A resolver is tricked into storing a false answer, so users are sent to the wrong IP address.</td>
                <td>DNSSEC on your zone, validating resolvers</td>
              </tr>
              <tr>
                <td>Dangling records (subdomain takeover)</td>
                <td>A record points at a cloud resource you deleted. Someone else claims it and serves content on your subdomain.</td>
                <td>Delete records together with resources, regular audits</td>
              </tr>
              <tr>
                <td>Unwanted certificates</td>
                <td>A CA issues a certificate for your name to someone else.</td>
                <td>CAA records, Certificate Transparency monitoring</td>
              </tr>
              <tr>
                <td>DNS tunneling</td>
                <td>Malware hides data inside DNS queries to get it out of a network.</td>
                <td>Force internal DNS through your resolver, watch for unusual query volume</td>
              </tr>
              <tr>
                <td>Snooping on queries</td>
                <td>Plain DNS on a public network shows which sites you visit.</td>
                <td>DNS over HTTPS or DNS over TLS</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. Protect the domain at the registrar</h2>
        <p>
          This is the most important step and the easiest to forget. In 2019
          CISA issued an emergency directive after attackers changed DNS
          records of government domains using stolen registrar and DNS
          account passwords. Do this today:
        </p>
        <ul>
          <li>Turn on MFA for the registrar and the DNS hosting account, ideally with a passkey or security key (see <Link to="/docs/security-accounts">Protecting your accounts</Link>).</li>
          <li>Turn on the registrar lock (transfer lock). Ask your registrar about a registry lock for important domains; changes then need a manual check.</li>
          <li>Keep the contact email working and on a different domain, so you can still receive alerts if this domain breaks.</li>
          <li>Turn on auto-renew. Expired domains are bought by others within days.</li>
          <li>Give access to as few people as possible, and remove people who leave.</li>
        </ul>

        <h2>4. DNSSEC: signed answers</h2>
        <p>
          DNSSEC adds digital signatures to DNS records. A validating resolver
          checks the chain of signatures from the root zone down to your
          domain. If an answer was changed on the way, the check fails and the
          resolver returns <code>SERVFAIL</code> instead of a wrong address.
        </p>
        <p>
          DNSSEC proves that the answer is the one the zone owner published.
          It does <strong>not</strong> encrypt queries and does not help if the
          attacker controls your DNS account, because they can sign whatever
          they like. Real output:
        </p>
        <pre>
          <code>{DNSSEC_DIG}</code>
        </pre>
        <p>You can see validation refuse a broken signature:</p>
        <pre>
          <code>{DNSSEC_FAIL}</code>
        </pre>
        <p>
          To turn it on: enable DNSSEC at your DNS host, which signs the zone
          and gives you a DS record, then add that DS record at your
          registrar. Many hosts do both steps for you when the registrar and
          host are the same company. BIND&apos;s <code>delv</code> tool shows the
          full validation chain if you want more detail than{' '}
          <code>dig</code>.
        </p>
        <div className="doc__note">
          Do not move a DNSSEC-signed domain to a new DNS host without
          following both hosts&apos; instructions. A DS record that no longer
          matches the zone makes the whole domain fail to resolve for
          validating resolvers.
        </div>

        <h2>5. CAA: choose who may issue certificates</h2>
        <p>
          A CAA record lists the certificate authorities allowed to issue
          certificates for your domain. Every public CA must check it before
          issuing. It is a small record that closes a big gap.
        </p>
        <pre>
          <code>{CAA_RECORDS}</code>
        </pre>
        <p>
          Before adding CAA, list every place that gets certificates for you:
          your CDN, your hosting platform, your mail provider. Missing one will
          make its renewals fail. Pair this with HTTPS settings from{' '}
          <Link to="/docs/security-https-headers">HTTPS, TLS and Security Headers</Link>.
        </p>

        <h2>6. Remove dangling records</h2>
        <pre>
          <code>{DANGLING}</code>
        </pre>
        <ul>
          <li>Delete the DNS record before or together with the cloud resource it points to.</li>
          <li>Keep DNS in code (Terraform or your provider&apos;s config) so records are reviewed like other changes.</li>
          <li>Every few months, export your zone and check that each CNAME and A record still points at something you own.</li>
        </ul>

        <h2>7. Encrypted and protective DNS for users</h2>
        <p>
          Classic DNS travels in plain text, so anyone on the same Wi-Fi can
          see the names you look up. DNS over HTTPS (DoH) and DNS over TLS
          (DoT) encrypt the query between your device and the resolver. Modern
          browsers and phones support them; Android calls it Private DNS.
        </p>
        <p>
          Protective resolvers also refuse to answer for known malware and
          phishing domains. This blocks many threats before a page even loads:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Resolver</th>
                <th>Addresses</th>
                <th>Blocks</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Quad9</td>
                <td><code>9.9.9.9</code>, <code>149.112.112.112</code></td>
                <td>Malware and phishing domains</td>
              </tr>
              <tr>
                <td>Cloudflare for Families</td>
                <td><code>1.1.1.2</code>, <code>1.0.0.2</code></td>
                <td>Malware</td>
              </tr>
              <tr>
                <td>Cloudflare for Families</td>
                <td><code>1.1.1.3</code>, <code>1.0.0.3</code></td>
                <td>Malware and adult content</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Setting this on your router protects every device on the network; see{' '}
          <Link to="/docs/network-wifi">Wi-Fi, Home and Office Network Security</Link>.
        </p>

        <h2>8. Email: SPF, DKIM and DMARC</h2>
        <p>
          The <code>From:</code> address of an email is just text; anyone can
          type yours. Three DNS records let receiving servers check whether a
          message really comes from you:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Record</th>
                <th>Question it answers</th>
                <th>Where it lives</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>SPF</td>
                <td>Is this server allowed to send mail for the domain?</td>
                <td>TXT on the domain, starting <code>v=spf1</code></td>
              </tr>
              <tr>
                <td>DKIM</td>
                <td>Was the message signed by the domain, and not changed on the way?</td>
                <td>TXT on <code>selector._domainkey.domain</code></td>
              </tr>
              <tr>
                <td>DMARC</td>
                <td>Does SPF or DKIM pass for the same domain as the visible From address, and what should happen if not?</td>
                <td>TXT on <code>_dmarc.domain</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{SPF}</code>
        </pre>
        <ul>
          <li>List every service that sends mail as you: your mailbox provider, newsletter tool, helpdesk, invoices.</li>
          <li>SPF allows at most 10 DNS lookups. Each <code>include:</code> counts, and so do the includes inside it.</li>
          <li>End with <code>-all</code> (fail) or <code>~all</code> (soft fail). With DMARC in place, both work; never use <code>+all</code>.</li>
          <li>Publish only one SPF record per domain. Two records make SPF fail.</li>
        </ul>
        <pre>
          <code>{DKIM}</code>
        </pre>
        <p>
          Your mail provider generates the DKIM key and tells you the selector
          and value. Use 2048-bit RSA keys where the provider allows it, and
          turn on DKIM for every service that sends as you.
        </p>

        <h2>9. Roll out DMARC in stages</h2>
        <p>
          DMARC ties SPF and DKIM to the visible From domain (this is called
          alignment) and tells receivers what to do with mail that fails.
          Start by watching, then tighten:
        </p>
        <pre>
          <code>{DMARC_STAGES}</code>
        </pre>
        <ol>
          <li><strong>p=none</strong>: nothing is blocked. Receivers send you daily aggregate reports (XML) to the <code>rua</code> address. Use a free or paid DMARC report service to read them.</li>
          <li>Find every legitimate sender in the reports and fix its SPF or DKIM until it passes and aligns.</li>
          <li><strong>p=quarantine</strong>: failing mail goes to spam. Watch reports for a few weeks.</li>
          <li><strong>p=reject</strong>: failing mail is refused. Spoofed mail from your exact domain now stops at most large providers.</li>
        </ol>
        <p>
          DMARC is now defined by RFC 9989 (May 2026), which replaced RFC 7489.
          It removed the old <code>pct</code> tag and added <code>t=y</code>, a
          test flag that asks receivers to apply one level lower than your
          policy while you try it, and <code>np</code>, a policy for subdomain
          names that do not exist. Older receivers may ignore the new tags, so
          the staged rollout above is still the safe path.
        </p>

        <h2>10. Rules for bulk senders</h2>
        <p>
          Since February 2024, Google and Yahoo require more from domains that
          send a lot of mail to their users. For Gmail, the stricter rules
          apply when you send about 5,000 or more messages a day:
        </p>
        <ul>
          <li>Set up both SPF and DKIM.</li>
          <li>Publish a DMARC record (at least <code>p=none</code>), and make the From domain align with SPF or DKIM.</li>
          <li>Offer one-click unsubscribe in marketing mail and honour it quickly.</li>
          <li>Keep the spam rate reported in Google Postmaster Tools below 0.3%.</li>
        </ul>
        <p>
          Even small senders should do the first two points: mail without them
          is more likely to land in spam.
        </p>

        <h2>11. MTA-STS, TLS reporting and BIMI</h2>
        <p>
          Mail between servers is usually encrypted with STARTTLS, but an
          attacker in the middle can strip it and force plain text. MTA-STS
          lets you publish a rule: &ldquo;only deliver mail to these servers,
          and only over valid TLS.&rdquo; TLS-RPT asks senders to report when
          that fails.
        </p>
        <pre>
          <code>{MTA_STS}</code>
        </pre>
        <p>
          Start with <code>mode: testing</code>, read the reports, then switch
          to <code>mode: enforce</code> with a longer <code>max_age</code>{' '}
          (for example one week or more). Google publishes both records, as
          the practice exercise shows.
        </p>
        <p>
          BIMI shows your logo next to messages in some mail apps. It requires
          DMARC at <code>quarantine</code> or <code>reject</code> and, for
          Gmail, a verified mark certificate. It is a reward for good DMARC,
          not a security control on its own.
        </p>

        <h2>12. Domains that never send mail</h2>
        <p>
          Attackers love spoofing parked domains, because nobody watches them.
          Lock them with a null MX, an SPF that allows nothing and a strict
          DMARC. The IANA example domain does exactly this:
        </p>
        <pre>
          <code>{NO_MAIL}</code>
        </pre>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>The registrar and DNS host accounts use MFA, and the registrar lock is on.</li>
          <li>Auto-renew is on and the contact email is on a different domain.</li>
          <li>DNSSEC is enabled and the DS record at the registrar matches.</li>
          <li>CAA lists only the CAs you use.</li>
          <li>No CNAME or A record points at a resource you no longer own.</li>
          <li>Devices or the router use a protective, encrypted resolver.</li>
          <li>Every service that sends as you passes SPF or DKIM with alignment.</li>
          <li>DMARC has moved from <code>p=none</code> to <code>p=reject</code>, and someone reads the reports.</li>
          <li>MTA-STS and TLS-RPT are published, at least in testing mode.</li>
          <li>Domains that send no mail have a null MX, <code>v=spf1 -all</code> and <code>p=reject</code>.</li>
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
          DNS បម្លែងឈ្មោះទៅជាអាសយដ្ឋាន ហើយ email ពឹងលើ DNS ដើម្បីដឹងថាអ្នកណាអាចផ្ញើក្នុងនាម domain មួយ។
          បើនរណាម្នាក់គ្រប់គ្រង DNS របស់អ្នក ពួកគេអាចបញ្ជូនអ្នកទស្សនាទៅគេហទំព័រក្លែងក្លាយ យក certificates
          ក្នុងនាមអ្នក និងអាន mail ដែលផ្ញើមកអ្នក។ បើ email records របស់អ្នកមិនមាន អ្នកណាក៏អាចផ្ញើ mail
          ដែលមើលទៅដូចជាមកពីអ្នក។ ទំព័រនេះបង្ហាញពីរបៀបការពារ domain ខ្លួនវា របៀបដែល DNSSEC និង CAA ជួយ
          និងរបៀបរៀបចំ SPF, DKIM និង DMARC មួយជំហានម្តងៗ។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          មើលតែ domains ដែលអ្នកជាម្ចាស់ ឬ records សាធារណៈរបស់ providers ធំៗប៉ុណ្ណោះ។ Command
          នីមួយៗក្នុងទំព័រនេះអានតែទិន្នន័យ DNS សាធារណៈ; គ្មានមួយណាផ្ញើ mail ឬផ្លាស់ប្តូរអ្វីទេ។
        </div>

        <h2>1. ហេតុអ្វី DNS និង email ទៅជាមួយគ្នា</h2>
        <p>
          ឈ្មោះ domain គឺជាឫសគល់នៃការទុកចិត្ត។ Certificate authorities ពិនិត្យ DNS មុនពេលចេញ certificate។
          Mail servers ពិនិត្យ DNS មុនពេលទទួលសារ។ Email សម្រាប់ប្តូរ password ទៅដល់អាសយដ្ឋានដែល MX records
          របស់វាស្ថិតនៅក្នុង DNS។ ដូច្នេះសុវត្ថិភាពនៃគេហទំព័រ mail និងគណនីរបស់អ្នក ទាំងអស់ពឹងលើថាអ្នកណាអាចផ្លាស់ប្តូរ
          DNS records របស់អ្នក។
        </p>

        <h2>2. អ្វីដែលអាចខុសជាមួយ DNS</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ការគំរាមកំហែង</th>
                <th>អ្វីដែលកើតឡើង</th>
                <th>ការការពារចម្បង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ការដណ្តើមគណនី registrar</td>
                <td>អ្នកវាយប្រហារចូលគណនី registrar របស់អ្នក ហើយប្តូរ name servers។ ពេលនោះពួកគេគ្រប់គ្រងគ្រប់ record។</td>
                <td>MFA លើ registrar, registrar lock, មនុស្សតិចដែលមានសិទ្ធិចូល</td>
              </tr>
              <tr>
                <td>Spoofing និង cache poisoning</td>
                <td>Resolver ត្រូវបានបោកឱ្យរក្សាទុកចម្លើយខុស ដូច្នេះអ្នកប្រើត្រូវបានបញ្ជូនទៅ IP address ខុស។</td>
                <td>DNSSEC លើ zone របស់អ្នក និង resolvers ដែលធ្វើ validation</td>
              </tr>
              <tr>
                <td>Dangling records (subdomain takeover)</td>
                <td>Record ចង្អុលទៅ cloud resource ដែលអ្នកបានលុប។ អ្នកផ្សេងយកវា ហើយបង្ហាញមាតិកាលើ subdomain របស់អ្នក។</td>
                <td>លុប records ជាមួយ resources និងពិនិត្យជាប្រចាំ</td>
              </tr>
              <tr>
                <td>Certificates ដែលមិនចង់បាន</td>
                <td>CA ចេញ certificate សម្រាប់ឈ្មោះរបស់អ្នកឱ្យអ្នកផ្សេង។</td>
                <td>CAA records និងការតាមដាន Certificate Transparency</td>
              </tr>
              <tr>
                <td>DNS tunneling</td>
                <td>Malware លាក់ទិន្នន័យក្នុង DNS queries ដើម្បីបញ្ចេញវាពីបណ្តាញ។</td>
                <td>បង្ខំ DNS ខាងក្នុងឱ្យឆ្លងកាត់ resolver របស់អ្នក និងតាមដានចំនួន query មិនធម្មតា</td>
              </tr>
              <tr>
                <td>ការលួចមើល queries</td>
                <td>DNS ធម្មតាលើបណ្តាញសាធារណៈ បង្ហាញថាអ្នកចូលគេហទំព័រណាខ្លះ។</td>
                <td>DNS over HTTPS ឬ DNS over TLS</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. ការពារ domain នៅ registrar</h2>
        <p>
          នេះជាជំហានសំខាន់បំផុត និងងាយភ្លេចបំផុត។ នៅឆ្នាំ 2019 CISA បានចេញបទបញ្ជាបន្ទាន់ បន្ទាប់ពីអ្នកវាយប្រហារបានប្តូរ
          DNS records នៃ domains រដ្ឋាភិបាល ដោយប្រើ passwords គណនី registrar និង DNS ដែលលួចបាន។ ធ្វើរឿងទាំងនេះថ្ងៃនេះ៖
        </p>
        <ul>
          <li>បើក MFA សម្រាប់ registrar និងគណនី DNS hosting ល្អបំផុតដោយ passkey ឬ security key (មើល <Link to="/docs/security-accounts">ការការពារគណនីរបស់អ្នក</Link>)។</li>
          <li>បើក registrar lock (transfer lock)។ សួរ registrar របស់អ្នកអំពី registry lock សម្រាប់ domains សំខាន់ៗ; ពេលនោះការផ្លាស់ប្តូរត្រូវការការពិនិត្យដោយដៃ។</li>
          <li>រក្សា email ទំនាក់ទំនងឱ្យដំណើរការ ហើយនៅលើ domain ផ្សេង ដើម្បីអ្នកនៅតែទទួល alerts បានបើ domain នេះខូច។</li>
          <li>បើក auto-renew។ Domains ដែលផុតកំណត់ត្រូវបានអ្នកផ្សេងទិញក្នុងរយៈពេលប៉ុន្មានថ្ងៃ។</li>
          <li>ផ្តល់សិទ្ធិចូលដល់មនុស្សតិចបំផុតតាមដែលអាចធ្វើបាន ហើយដកសិទ្ធិអ្នកដែលចាកចេញ។</li>
        </ul>

        <h2>4. DNSSEC: ចម្លើយដែលមានហត្ថលេខា</h2>
        <p>
          DNSSEC បន្ថែមហត្ថលេខាឌីជីថលទៅ DNS records។ Resolver ដែលធ្វើ validation ពិនិត្យខ្សែសង្វាក់ហត្ថលេខា
          ពី root zone ចុះមកដល់ domain របស់អ្នក។ បើចម្លើយត្រូវបានកែប្រែតាមផ្លូវ ការពិនិត្យបរាជ័យ ហើយ resolver
          ត្រឡប់ <code>SERVFAIL</code> ជំនួសឱ្យអាសយដ្ឋានខុស។
        </p>
        <p>
          DNSSEC បញ្ជាក់ថាចម្លើយគឺជាចម្លើយដែលម្ចាស់ zone បានផ្សព្វផ្សាយ។ វា <strong>មិន</strong> encrypt queries
          ហើយមិនជួយទេបើអ្នកវាយប្រហារគ្រប់គ្រងគណនី DNS របស់អ្នក ព្រោះពួកគេអាចចុះហត្ថលេខាលើអ្វីក៏បាន។ Output ពិត៖
        </p>
        <pre>
          <code>{DNSSEC_DIG}</code>
        </pre>
        <p>អ្នកអាចឃើញ validation បដិសេធហត្ថលេខាដែលខូច៖</p>
        <pre>
          <code>{DNSSEC_FAIL}</code>
        </pre>
        <p>
          ដើម្បីបើកវា៖ បើក DNSSEC នៅ DNS host របស់អ្នក ដែលចុះហត្ថលេខាលើ zone ហើយផ្តល់ DS record ឱ្យអ្នក
          បន្ទាប់មកបន្ថែម DS record នោះនៅ registrar របស់អ្នក។ Hosts ជាច្រើនធ្វើជំហានទាំងពីរឱ្យអ្នក
          នៅពេល registrar និង host ជាក្រុមហ៊ុនតែមួយ។ ឧបករណ៍ <code>delv</code> របស់ BIND
          បង្ហាញខ្សែសង្វាក់ validation ពេញលេញ បើអ្នកចង់បានព័ត៌មានលម្អិតជាង <code>dig</code>។
        </p>
        <div className="doc__note">
          កុំផ្លាស់ domain ដែលមាន DNSSEC ទៅ DNS host ថ្មី ដោយមិនធ្វើតាមការណែនាំរបស់ hosts ទាំងពីរ។ DS record
          ដែលលែងត្រូវគ្នានឹង zone ធ្វើឱ្យ domain ទាំងមូលមិនអាច resolve បានសម្រាប់ resolvers ដែលធ្វើ validation។
        </div>

        <h2>5. CAA: ជ្រើសរើសអ្នកដែលអាចចេញ certificates</h2>
        <p>
          CAA record រាយបញ្ជី certificate authorities ដែលត្រូវបានអនុញ្ញាតឱ្យចេញ certificates សម្រាប់ domain
          របស់អ្នក។ CA សាធារណៈគ្រប់មួយត្រូវពិនិត្យវាមុនពេលចេញ។ វាជា record តូចមួយដែលបិទចន្លោះធំមួយ។
        </p>
        <pre>
          <code>{CAA_RECORDS}</code>
        </pre>
        <p>
          មុនពេលបន្ថែម CAA ចូររាយបញ្ជីគ្រប់កន្លែងដែលយក certificates ឱ្យអ្នក៖ CDN, hosting platform
          និង mail provider របស់អ្នក។ បើភ្លេចមួយ ការ renew របស់វានឹងបរាជ័យ។ ប្រើវាជាមួយការកំណត់ HTTPS ពី{' '}
          <Link to="/docs/security-https-headers">HTTPS, TLS និង Security Headers</Link>។
        </p>

        <h2>6. លុប dangling records</h2>
        <pre>
          <code>{DANGLING}</code>
        </pre>
        <ul>
          <li>លុប DNS record មុន ឬជាមួយ cloud resource ដែលវាចង្អុលទៅ។</li>
          <li>រក្សា DNS ជា code (Terraform ឬ config របស់ provider) ដើម្បីឱ្យ records ត្រូវបានពិនិត្យដូចការផ្លាស់ប្តូរផ្សេងទៀត។</li>
          <li>រៀងរាល់ប៉ុន្មានខែម្តង export zone របស់អ្នក ហើយពិនិត្យថា CNAME និង A record នីមួយៗនៅតែចង្អុលទៅអ្វីដែលអ្នកជាម្ចាស់។</li>
        </ul>

        <h2>7. DNS ដែល encrypt និង DNS ការពារ សម្រាប់អ្នកប្រើ</h2>
        <p>
          DNS ធម្មតាធ្វើដំណើរជាអក្សរធម្មតា ដូច្នេះអ្នកណាម្នាក់លើ Wi-Fi តែមួយអាចឃើញឈ្មោះដែលអ្នករកមើល។ DNS over
          HTTPS (DoH) និង DNS over TLS (DoT) encrypt query រវាងឧបករណ៍របស់អ្នក និង resolver។ Browsers
          និងទូរស័ព្ទទំនើបគាំទ្រវា; Android ហៅវាថា Private DNS។
        </p>
        <p>
          Resolvers ការពារក៏បដិសេធមិនឆ្លើយសម្រាប់ domains malware និង phishing ដែលគេស្គាល់ផងដែរ។
          វារារាំងការគំរាមកំហែងជាច្រើន មុនពេលទំព័រត្រូវបានផ្ទុកផង៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Resolver</th>
                <th>អាសយដ្ឋាន</th>
                <th>រារាំង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Quad9</td>
                <td><code>9.9.9.9</code>, <code>149.112.112.112</code></td>
                <td>Domains malware និង phishing</td>
              </tr>
              <tr>
                <td>Cloudflare for Families</td>
                <td><code>1.1.1.2</code>, <code>1.0.0.2</code></td>
                <td>Malware</td>
              </tr>
              <tr>
                <td>Cloudflare for Families</td>
                <td><code>1.1.1.3</code>, <code>1.0.0.3</code></td>
                <td>Malware និងមាតិកាមនុស្សពេញវ័យ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ការកំណត់វាលើ router ការពារគ្រប់ឧបករណ៍លើបណ្តាញ; មើល{' '}
          <Link to="/docs/network-wifi">សុវត្ថិភាព Wi-Fi បណ្តាញផ្ទះ និងការិយាល័យ</Link>។
        </p>

        <h2>8. Email: SPF, DKIM និង DMARC</h2>
        <p>
          អាសយដ្ឋាន <code>From:</code> នៃ email គ្រាន់តែជាអក្សរប៉ុណ្ណោះ; អ្នកណាក៏អាចវាយអាសយដ្ឋានរបស់អ្នកបាន។ DNS
          records បីអនុញ្ញាតឱ្យ servers ទទួល ពិនិត្យថាសារពិតជាមកពីអ្នកឬអត់៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Record</th>
                <th>សំណួរដែលវាឆ្លើយ</th>
                <th>កន្លែងដែលវាស្ថិតនៅ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>SPF</td>
                <td>តើ server នេះត្រូវបានអនុញ្ញាតឱ្យផ្ញើ mail សម្រាប់ domain នេះឬទេ?</td>
                <td>TXT លើ domain ចាប់ផ្តើមដោយ <code>v=spf1</code></td>
              </tr>
              <tr>
                <td>DKIM</td>
                <td>តើសារត្រូវបាន domain ចុះហត្ថលេខា ហើយមិនត្រូវបានកែប្រែតាមផ្លូវឬទេ?</td>
                <td>TXT លើ <code>selector._domainkey.domain</code></td>
              </tr>
              <tr>
                <td>DMARC</td>
                <td>តើ SPF ឬ DKIM ជាប់សម្រាប់ domain ដូចគ្នានឹងអាសយដ្ឋាន From ដែលមើលឃើញឬទេ ហើយត្រូវធ្វើអ្វីបើមិនជាប់?</td>
                <td>TXT លើ <code>_dmarc.domain</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{SPF}</code>
        </pre>
        <ul>
          <li>រាយបញ្ជីគ្រប់សេវាដែលផ្ញើ mail ក្នុងនាមអ្នក៖ mailbox provider, ឧបករណ៍ newsletter, helpdesk, វិក្កយបត្រ។</li>
          <li>SPF អនុញ្ញាតឱ្យមាន DNS lookups អតិបរមា 10។ <code>include:</code> នីមួយៗរាប់ ហើយ includes នៅខាងក្នុងវាក៏រាប់ដែរ។</li>
          <li>បញ្ចប់ដោយ <code>-all</code> (fail) ឬ <code>~all</code> (soft fail)។ ពេលមាន DMARC ទាំងពីរដំណើរការ; កុំប្រើ <code>+all</code> ឡើយ។</li>
          <li>ផ្សព្វផ្សាយ SPF record តែមួយគត់ក្នុងមួយ domain។ Records ពីរធ្វើឱ្យ SPF បរាជ័យ។</li>
        </ul>
        <pre>
          <code>{DKIM}</code>
        </pre>
        <p>
          Mail provider របស់អ្នកបង្កើត DKIM key ហើយប្រាប់អ្នកពី selector និងតម្លៃ។ ប្រើ RSA keys 2048-bit
          នៅពេល provider អនុញ្ញាត ហើយបើក DKIM សម្រាប់គ្រប់សេវាដែលផ្ញើក្នុងនាមអ្នក។
        </p>

        <h2>9. ដាក់ឱ្យប្រើ DMARC ជាដំណាក់កាល</h2>
        <p>
          DMARC ភ្ជាប់ SPF និង DKIM ទៅ From domain ដែលមើលឃើញ (នេះហៅថា alignment) ហើយប្រាប់អ្នកទទួលពីអ្វីដែលត្រូវធ្វើ
          ជាមួយ mail ដែលបរាជ័យ។ ចាប់ផ្តើមដោយការតាមដាន រួចរឹតបន្តឹង៖
        </p>
        <pre>
          <code>{DMARC_STAGES}</code>
        </pre>
        <ol>
          <li><strong>p=none</strong>៖ គ្មានអ្វីត្រូវបានរារាំងទេ។ អ្នកទទួលផ្ញើរបាយការណ៍សរុបប្រចាំថ្ងៃ (XML) ទៅអាសយដ្ឋាន <code>rua</code>។ ប្រើសេវារបាយការណ៍ DMARC ឥតគិតថ្លៃ ឬបង់ថ្លៃដើម្បីអានវា។</li>
          <li>រកគ្រប់អ្នកផ្ញើស្របច្បាប់ក្នុងរបាយការណ៍ ហើយជួសជុល SPF ឬ DKIM របស់វារហូតដល់វាជាប់ និង align។</li>
          <li><strong>p=quarantine</strong>៖ mail ដែលបរាជ័យទៅ spam។ តាមដានរបាយការណ៍ប៉ុន្មានសប្តាហ៍។</li>
          <li><strong>p=reject</strong>៖ mail ដែលបរាជ័យត្រូវបានបដិសេធ។ Mail ក្លែងក្លាយពី domain ពិតប្រាកដរបស់អ្នក ឥឡូវឈប់នៅ providers ធំៗភាគច្រើន។</li>
        </ol>
        <p>
          ឥឡូវ DMARC ត្រូវបានកំណត់ដោយ RFC 9989 (ឧសភា 2026) ដែលជំនួស RFC 7489។ វាបានដក tag <code>pct</code>
          ចាស់ចេញ ហើយបន្ថែម <code>t=y</code> ដែលជា flag សាកល្បងស្នើឱ្យអ្នកទទួលអនុវត្តកម្រិតមួយទាបជាង policy
          របស់អ្នក ពេលអ្នកកំពុងសាកវា និង <code>np</code> ដែលជា policy សម្រាប់ឈ្មោះ subdomain ដែលមិនមាន។
          អ្នកទទួលចាស់ៗអាចមិនអើពើ tags ថ្មី ដូច្នេះការដាក់ឱ្យប្រើជាដំណាក់កាលខាងលើនៅតែជាផ្លូវមានសុវត្ថិភាព។
        </p>

        <h2>10. ច្បាប់សម្រាប់អ្នកផ្ញើច្រើន</h2>
        <p>
          ចាប់ពីខែកុម្ភៈ 2024 មក Google និង Yahoo តម្រូវច្រើនជាងមុនពី domains ដែលផ្ញើ mail ច្រើនទៅអ្នកប្រើរបស់ពួកគេ។
          សម្រាប់ Gmail ច្បាប់តឹងរ៉ឹងជាងអនុវត្ត នៅពេលអ្នកផ្ញើប្រហែល 5,000 សារ ឬច្រើនជាងក្នុងមួយថ្ងៃ៖
        </p>
        <ul>
          <li>រៀបចំទាំង SPF និង DKIM។</li>
          <li>ផ្សព្វផ្សាយ DMARC record (យ៉ាងហោចណាស់ <code>p=none</code>) ហើយធ្វើឱ្យ From domain align ជាមួយ SPF ឬ DKIM។</li>
          <li>ផ្តល់ one-click unsubscribe ក្នុង mail ផ្សព្វផ្សាយ ហើយគោរពវាឱ្យបានលឿន។</li>
          <li>រក្សាអត្រា spam ដែលរាយការណ៍ក្នុង Google Postmaster Tools ឱ្យនៅក្រោម 0.3%។</li>
        </ul>
        <p>
          សូម្បីតែអ្នកផ្ញើតិចក៏គួរធ្វើចំណុចពីរដំបូងដែរ៖ mail ដែលគ្មានវា ទំនងជាធ្លាក់ចូល spam ច្រើនជាង។
        </p>

        <h2>11. MTA-STS, TLS reporting និង BIMI</h2>
        <p>
          Mail រវាង servers ជាធម្មតាត្រូវបាន encrypt ដោយ STARTTLS ប៉ុន្តែអ្នកវាយប្រហារនៅកណ្តាលអាចដកវាចេញ
          ហើយបង្ខំឱ្យប្រើអក្សរធម្មតា។ MTA-STS អនុញ្ញាតឱ្យអ្នកផ្សព្វផ្សាយច្បាប់មួយ៖ &ldquo;បញ្ជូន mail តែទៅ servers
          ទាំងនេះ ហើយតែតាម TLS ដែលត្រឹមត្រូវប៉ុណ្ណោះ។&rdquo; TLS-RPT ស្នើឱ្យអ្នកផ្ញើរាយការណ៍នៅពេលវាបរាជ័យ។
        </p>
        <pre>
          <code>{MTA_STS}</code>
        </pre>
        <p>
          ចាប់ផ្តើមដោយ <code>mode: testing</code> អានរបាយការណ៍ រួចប្តូរទៅ <code>mode: enforce</code>{' '}
          ជាមួយ <code>max_age</code> វែងជាង (ឧទាហរណ៍មួយសប្តាហ៍ ឬច្រើនជាង)។ Google ផ្សព្វផ្សាយ records
          ទាំងពីរ ដូចដែលលំហាត់អនុវត្តបង្ហាញ។
        </p>
        <p>
          BIMI បង្ហាញ logo របស់អ្នកនៅជាប់សារក្នុង mail apps មួយចំនួន។ វាតម្រូវឱ្យ DMARC នៅ{' '}
          <code>quarantine</code> ឬ <code>reject</code> ហើយសម្រាប់ Gmail ត្រូវការ verified mark certificate។
          វាជារង្វាន់សម្រាប់ DMARC ល្អ មិនមែនជាការការពារសុវត្ថិភាពដោយខ្លួនឯងទេ។
        </p>

        <h2>12. Domains ដែលមិនដែលផ្ញើ mail</h2>
        <p>
          អ្នកវាយប្រហារចូលចិត្តក្លែង domains ដែលទុកចោល ព្រោះគ្មាននរណាតាមដានវា។ ចាក់សោវាដោយ null MX, SPF
          ដែលមិនអនុញ្ញាតអ្វីសោះ និង DMARC តឹងរ៉ឹង។ Domain ឧទាហរណ៍របស់ IANA ធ្វើដូច្នេះយ៉ាងពិតប្រាកដ៖
        </p>
        <pre>
          <code>{NO_MAIL}</code>
        </pre>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គណនី registrar និង DNS host ប្រើ MFA ហើយ registrar lock ត្រូវបានបើក។</li>
          <li>Auto-renew ត្រូវបានបើក ហើយ email ទំនាក់ទំនងនៅលើ domain ផ្សេង។</li>
          <li>DNSSEC ត្រូវបានបើក ហើយ DS record នៅ registrar ត្រូវគ្នា។</li>
          <li>CAA រាយតែ CAs ដែលអ្នកប្រើ។</li>
          <li>គ្មាន CNAME ឬ A record ណាចង្អុលទៅ resource ដែលអ្នកលែងជាម្ចាស់ទេ។</li>
          <li>ឧបករណ៍ ឬ router ប្រើ resolver ការពារដែល encrypt។</li>
          <li>គ្រប់សេវាដែលផ្ញើក្នុងនាមអ្នក ជាប់ SPF ឬ DKIM ជាមួយ alignment។</li>
          <li>DMARC បានផ្លាស់ពី <code>p=none</code> ទៅ <code>p=reject</code> ហើយមាននរណាម្នាក់អានរបាយការណ៍។</li>
          <li>MTA-STS និង TLS-RPT ត្រូវបានផ្សព្វផ្សាយ យ៉ាងហោចណាស់ក្នុង testing mode។</li>
          <li>Domains ដែលមិនផ្ញើ mail មាន null MX, <code>v=spf1 -all</code> និង <code>p=reject</code>។</li>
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

