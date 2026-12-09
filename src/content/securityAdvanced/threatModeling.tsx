import type { Doc } from '../types'
import learn from './threatModelingLearn'
import { Ext } from './shared'

const FOUR_QUESTIONS = `1. What are we working on?
2. What can go wrong?
3. What are we going to do about it?
4. Did we do a good enough job?`

const DFD = `                       Internet (untrusted)
 ┌──────────────┐
 │   Customer   │
 │  (browser)   │
 └──────┬───────┘
        │ (1) HTTPS: page load, JS bundle
        ▼
 ┌──────────────┐        ┌───────────────────┐
 │  React SPA   │        │      Admin        │
 │ (static, CDN)│        │ (staff browser)   │
 └──────┬───────┘        └─────────┬─────────┘
        │ (2) HTTPS + session      │ (3) HTTPS + session + MFA
════════╪══════════════════════════╪═══════════ trust boundary A
        ▼                          ▼
 ┌──────────────────────────────────────────┐
 │                 API (Node)                │──(6) HTTPS──▶ ┌───────────────┐
 │  auth · orders · products · admin routes │◀─(7) webhook─ │ Payment       │
 └───────────────┬──────────────────────────┘               │ provider      │
                 │ (4) TLS, app DB user                      └───────────────┘
════════════════╪═════════════════════════════ trust boundary B   (external,
                 ▼                                              trust boundary C)
 ┌──────────────────────────┐   (5) nightly dump  ┌──────────────────┐
 │   Postgres (private net) │ ──────────────────▶ │  Backup bucket   │
 │   users, orders, stock   │                     │  (object store)  │
 └──────────────────────────┘                     └──────────────────┘`

const THREAT_TEMPLATE = `# Threat model: <system or feature name>

- Date: YYYY-MM-DD        - Version / PR: <link>
- Participants: <names and roles>
- Scope: <what is in and out of scope>

## 1. What are we working on?
- Diagram: <link or embedded image of the data-flow diagram>
- Assets: <data and capabilities worth protecting>
- Entry points: <URLs, queues, webhooks, admin tools>
- Trust boundaries: <where data crosses from less trusted to more trusted>
- Assumptions: <e.g. "the CDN terminates TLS", "staff laptops are managed">

## 2. What can go wrong?
| ID  | Element / flow | STRIDE | Threat | Likelihood (1-3) | Impact (1-3) | Risk |
|-----|----------------|--------|--------|------------------|--------------|------|
| T1  |                |        |        |                  |              |      |

## 3. What are we going to do about it?
| ID  | Decision (mitigate / accept / transfer / avoid) | Action | Owner | Issue | Due |
|-----|-------------------------------------------------|--------|-------|-------|-----|
| T1  |                                                 |        |       |       |     |

Accepted risks (who accepted, why, review date):
-

## 4. Did we do a good enough job?
- [ ] Every flow crossing a trust boundary was walked with STRIDE
- [ ] Every "mitigate" item has an issue and an owner
- [ ] Tests or monitoring prove the high-risk mitigations work
- [ ] Next review date: YYYY-MM-DD (or on the next major change)`

const ABUSE_STORIES = `As a customer, I can apply a discount code at checkout.
  Abuse: As an attacker, I replay the same single-use code from
         20 parallel requests so it is applied 20 times.
  Control: redeem codes in one transaction with a unique constraint;
           test with concurrent requests.

As a customer, I can view my order at /orders/:id.
  Abuse: As another customer, I change :id to read other people's
         addresses and phone numbers.
  Control: every query filters by the session's user id; an
           automated test asserts 404 for someone else's order.

As staff, I can export all orders to CSV.
  Abuse: As someone with a stolen staff session, I export every
         customer's data in one request.
  Control: MFA for admin, re-authentication before export, export
           size alerts, and an audit log entry per export.`

const PYTM = `#!/usr/bin/env python3
# A tiny pytm model: run "python3 tm.py --dfd | dot -Tpng -o dfd.png"
# for a diagram, or "python3 tm.py --report <template>" for a threat report.
from pytm import TM, Actor, Boundary, Dataflow, Datastore, Server

tm = TM("Shop")
tm.description = "React SPA, Node API and Postgres"

internet = Boundary("Internet")
internal = Boundary("Private network")

customer = Actor("Customer")
customer.inBoundary = internet

api = Server("API")
api.inBoundary = internal

db = Datastore("Postgres")
db.inBoundary = internal

Dataflow(customer, api, "Place order (HTTPS)")
Dataflow(api, db, "Insert order (TLS)")

tm.process()`

const references = [
  {
    href: 'https://www.threatmodelingmanifesto.org/',
    en: 'Threat Modeling Manifesto',
    km: 'Threat Modeling Manifesto',
  },
  {
    href: 'https://shostack.org/resources/threat-modeling',
    en: 'Adam Shostack: threat modeling resources',
    km: 'Adam Shostack: ធនធានអំពី threat modeling',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html',
    en: 'OWASP Threat Modeling Cheat Sheet',
    km: 'OWASP Threat Modeling Cheat Sheet',
  },
  {
    href: 'https://owasp.org/www-community/Threat_Modeling',
    en: 'OWASP: Threat Modeling',
    km: 'OWASP: Threat Modeling',
  },
  {
    href: 'https://owasp.org/www-community/Threat_Modeling_Process',
    en: 'OWASP: Threat Modeling Process',
    km: 'OWASP: ដំណើរការ Threat Modeling',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/Abuse_Case_Cheat_Sheet.html',
    en: 'OWASP Abuse Case Cheat Sheet',
    km: 'OWASP Abuse Case Cheat Sheet',
  },
  {
    href: 'https://owasp.org/www-project-threat-dragon/',
    en: 'OWASP Threat Dragon',
    km: 'OWASP Threat Dragon',
  },
  {
    href: 'https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool',
    en: 'Microsoft Threat Modeling Tool',
    km: 'Microsoft Threat Modeling Tool',
  },
  {
    href: 'https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats',
    en: 'Microsoft: STRIDE threat categories',
    km: 'Microsoft: ប្រភេទការគំរាមកំហែង STRIDE',
  },
  {
    href: 'https://github.com/OWASP/pytm',
    en: 'OWASP pytm',
    km: 'OWASP pytm',
  },
  {
    href: 'https://www.first.org/cvss/',
    en: 'FIRST: Common Vulnerability Scoring System (CVSS)',
    km: 'FIRST: Common Vulnerability Scoring System (CVSS)',
  },
]

export const threatModelingDoc: Doc = {
  id: 'doc-security-threat-modeling',
  slug: 'security-threat-modeling',
  title: {
    en: 'Threat Modeling',
    km: 'ការធ្វើគំរូការគំរាមកំហែង',
  },
  categoryId: 'security-advanced',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Threat modeling is thinking about what could go wrong with a system
          before an attacker shows you. You draw how data moves, walk through
          each piece asking how it could be abused, and decide what to do about
          each answer. It works best at design time, when a fix is a line on a
          whiteboard instead of a rewrite. This page uses one small online shop
          as a running example and ends with a template you can copy.
        </p>

        {learn.en.top}

        <div className="doc__note">
          A threat model is not a document you finish. It is a habit: a short
          session when a feature is designed, and a quick update when the
          design changes. An hour with the right people beats a 40-page report
          nobody reads.
        </div>

        <h2>1. The four questions</h2>
        <p>
          The Threat Modeling Manifesto and Adam Shostack&apos;s work reduce
          the practice to four questions. Every method, including STRIDE
          below, is a way of answering them.
        </p>
        <pre>
          <code>{FOUR_QUESTIONS}</code>
        </pre>
        <ul>
          <li>
            <strong>What are we working on?</strong> A diagram of the system:
            components, data stores, the flows between them, and the trust
            boundaries those flows cross.
          </li>
          <li>
            <strong>What can go wrong?</strong> A list of threats, found by
            walking the diagram with a checklist such as STRIDE.
          </li>
          <li>
            <strong>What are we going to do about it?</strong> A decision for
            each threat: fix it, accept it, transfer it or remove the feature.
          </li>
          <li>
            <strong>Did we do a good enough job?</strong> A short review: were
            all boundaries covered, does every fix have an owner, and do tests
            prove the important ones work?
          </li>
        </ul>

        <h2>2. Draw a data-flow diagram</h2>
        <p>
          A data-flow diagram (DFD) has only a few kinds of element:{' '}
          <strong>external entities</strong> (people and systems you do not
          control), <strong>processes</strong> (your code),{' '}
          <strong>data stores</strong> (databases, buckets, caches),{' '}
          <strong>data flows</strong> (arrows) and{' '}
          <strong>trust boundaries</strong> (lines where the level of trust
          changes). Most real attacks happen where a flow crosses a boundary,
          so number the flows and mark the boundaries clearly.
        </p>
        <p>
          The running example is a small shop: customers use a React
          single-page app served from a CDN, which calls a Node API. The API
          stores data in Postgres on a private network, takes payments through
          an external provider that calls back with a webhook, and is also used
          by staff through an admin panel. Postgres is dumped nightly to an
          object-storage bucket.
        </p>
        <pre>
          <code>{DFD}</code>
        </pre>
        <ul>
          <li>
            <strong>Boundary A</strong> separates the internet from the API.
            Anything arriving here, including from your own SPA, is untrusted
            input: users can change the JavaScript in their browser.
          </li>
          <li>
            <strong>Boundary B</strong> separates the API from the data. Only
            the API should cross it, with a database user that has only the
            rights it needs.
          </li>
          <li>
            <strong>Boundary C</strong> wraps the payment provider. You trust
            it to take money, but you must prove each webhook really came from
            it.
          </li>
        </ul>
        <p>
          Also list the <strong>assets</strong>: customer personal data,
          password hashes, order history, stock levels, the admin capability
          itself, and the backups, which hold a copy of everything.
        </p>

        <h2>3. STRIDE: a checklist for &ldquo;what can go wrong?&rdquo;</h2>
        <p>
          STRIDE, created at Microsoft, names six kinds of threat. Each one is
          the opposite of a security property you want, which makes it easy to
          ask the right question about every element of the diagram.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Threat</th>
                <th>Property violated</th>
                <th>Example</th>
                <th>Typical mitigation</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>S</strong>poofing</td>
                <td>Authentication</td>
                <td>Logging in with a stolen password; a fake payment webhook</td>
                <td>MFA, strong session handling, signed webhooks, mutual TLS between services</td>
              </tr>
              <tr>
                <td><strong>T</strong>ampering</td>
                <td>Integrity</td>
                <td>Changing the price field in a request; editing a backup</td>
                <td>Server-side validation, recompute prices on the server, signatures, write-once storage</td>
              </tr>
              <tr>
                <td><strong>R</strong>epudiation</td>
                <td>Non-repudiation</td>
                <td>A staff member denies issuing a refund</td>
                <td>Audit logs with who, what and when, stored where the actor cannot edit them</td>
              </tr>
              <tr>
                <td><strong>I</strong>nformation disclosure</td>
                <td>Confidentiality</td>
                <td>Reading another customer&apos;s order; stack traces with secrets; public backup bucket</td>
                <td>Access checks on every object, encryption, generic error pages, private buckets</td>
              </tr>
              <tr>
                <td><strong>D</strong>enial of service</td>
                <td>Availability</td>
                <td>Flooding the search endpoint; one huge upload filling the disk</td>
                <td>Rate limits, size limits, timeouts, CDN protection (see the DDoS series)</td>
              </tr>
              <tr>
                <td><strong>E</strong>levation of privilege</td>
                <td>Authorization</td>
                <td>A customer calling an admin route; SQL injection running as the DB owner</td>
                <td>Deny by default, role checks on the server, least-privilege DB user, parameterized queries</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          A useful shortcut: external entities mostly face spoofing and
          repudiation; processes can suffer all six; data stores face
          tampering, information disclosure and denial of service; data flows
          face tampering, information disclosure and denial of service.
        </p>

        <h2>4. Worked example: STRIDE over the shop</h2>
        <p>
          Walk each numbered flow and each element, asking the six questions.
          Rate each threat with a simple scale: <strong>likelihood</strong> 1
          (unlikely) to 3 (likely) times <strong>impact</strong> 1 (minor) to
          3 (severe), giving a <strong>risk</strong> from 1 to 9. Treat 6 to 9
          as high, 3 to 4 as medium and 1 to 2 as low. The scale is rough on
          purpose: its job is to sort the list, not to be precise. For scoring
          individual software vulnerabilities, CVSS is the industry standard.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Where</th>
                <th>STRIDE</th>
                <th>Threat</th>
                <th>L × I = Risk</th>
                <th>Mitigation</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>T1</td>
                <td>Flow 7 (webhook)</td>
                <td>S</td>
                <td>Anyone can POST a fake &ldquo;payment succeeded&rdquo; webhook and get free goods</td>
                <td>3 × 3 = 9</td>
                <td>Verify the provider&apos;s signature header and timestamp; confirm the amount with the provider&apos;s API</td>
                <td>Payments team</td>
              </tr>
              <tr>
                <td>T2</td>
                <td>Flow 2 (orders API)</td>
                <td>I</td>
                <td>Changing <code>/orders/:id</code> shows other customers&apos; addresses (IDOR)</td>
                <td>3 × 3 = 9</td>
                <td>Filter every query by the session&apos;s user; tests for cross-user access</td>
                <td>API team</td>
              </tr>
              <tr>
                <td>T3</td>
                <td>Flow 2 (checkout)</td>
                <td>T</td>
                <td>Client sends a lower price or quantity discount</td>
                <td>3 × 2 = 6</td>
                <td>Ignore client prices; compute totals on the server from the database</td>
                <td>API team</td>
              </tr>
              <tr>
                <td>T4</td>
                <td>Flow 3 (admin)</td>
                <td>S, E</td>
                <td>A phished staff password gives full admin access</td>
                <td>2 × 3 = 6</td>
                <td>Phishing-resistant MFA (passkeys), admin on a separate hostname, IP allow-list or VPN</td>
                <td>Platform team</td>
              </tr>
              <tr>
                <td>T5</td>
                <td>Flow 5 / backup bucket</td>
                <td>I, T</td>
                <td>Bucket made public by mistake, or backups deleted by ransomware</td>
                <td>2 × 3 = 6</td>
                <td>Block public access at account level, encrypt dumps, object lock / versioning, restore tests</td>
                <td>Platform team</td>
              </tr>
              <tr>
                <td>T6</td>
                <td>Admin refunds</td>
                <td>R</td>
                <td>No record of who issued a refund</td>
                <td>2 × 2 = 4</td>
                <td>Append-only audit log with staff id, order, amount and time</td>
                <td>API team</td>
              </tr>
              <tr>
                <td>T7</td>
                <td>Flow 2 (search)</td>
                <td>D</td>
                <td>Expensive search queries flood the database</td>
                <td>2 × 2 = 4</td>
                <td>Rate limit per IP and user, query timeouts, cache popular searches</td>
                <td>API team</td>
              </tr>
              <tr>
                <td>T8</td>
                <td>Flow 4 (DB user)</td>
                <td>E</td>
                <td>Any SQL injection runs with owner rights and can drop tables</td>
                <td>1 × 3 = 3</td>
                <td>Parameterized queries everywhere; app user without DDL rights; migrations use a separate user</td>
                <td>API team</td>
              </tr>
              <tr>
                <td>T9</td>
                <td>Flow 1 (SPA)</td>
                <td>T</td>
                <td>A compromised npm package injects a card skimmer into the bundle</td>
                <td>1 × 3 = 3</td>
                <td>Lockfiles, dependency review, strict CSP, payment fields hosted by the provider</td>
                <td>Web team</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Nine threats from one diagram in under an hour is a normal result.
          Notice that most of them are ordinary bugs, such as a missing
          ownership check or trusting a client value, and that the diagram is
          what made them visible.
        </p>

        <h2>5. Decide, track and accept risk</h2>
        <p>Every threat gets exactly one decision:</p>
        <ul>
          <li>
            <strong>Mitigate</strong>: change the design or code. Create an
            issue with the threat ID, an owner and a due date, the same as any
            other bug.
          </li>
          <li>
            <strong>Accept</strong>: the risk is low or the fix costs more than
            the harm. Write down who accepted it, why, and when it will be
            reviewed again. Acceptance is a decision by someone with authority,
            not something that happens by forgetting.
          </li>
          <li>
            <strong>Transfer</strong>: move the risk to someone better placed,
            for example letting the payment provider host the card form so
            card numbers never touch your servers.
          </li>
          <li>
            <strong>Avoid</strong>: remove the feature or data. Data you never
            store cannot leak.
          </li>
        </ul>
        <p>
          Fix high risks before release. Give each fix a test that proves it,
          for example an automated test that requests another user&apos;s
          order and expects 404, so the protection cannot quietly disappear in
          a later refactor.
        </p>

        <h2>6. Abuse cases and misuse stories</h2>
        <p>
          Teams already write user stories. A misuse story turns one around:
          for each feature, ask how someone could use it against you. These are
          a good way to bring threat thinking into sprint planning, and each
          control becomes an acceptance criterion.
        </p>
        <pre>
          <code>{ABUSE_STORIES}</code>
        </pre>

        <h2>7. When to threat model, and keeping it light</h2>
        <ul>
          <li>
            <strong>At design time</strong> for a new system or feature, before
            most of the code exists.
          </li>
          <li>
            <strong>On significant change</strong>: a new trust boundary, a new
            third-party integration, new kinds of personal data, new
            authentication or payment flows, or moving infrastructure.
          </li>
          <li>
            <strong>After an incident</strong>, to ask which assumption was
            wrong.
          </li>
        </ul>
        <p>Ways to keep it lightweight:</p>
        <ul>
          <li>Timebox the session to 60–90 minutes with a developer, someone who knows the product, and someone who will run it.</li>
          <li>Model one feature or flow at a time rather than the whole company.</li>
          <li>Keep the model in the repository next to the code, as Markdown, so it is reviewed in pull requests.</li>
          <li>Add a &ldquo;does this change the threat model?&rdquo; checkbox to the pull request template.</li>
        </ul>

        <h2>8. Tools</h2>
        <p>
          A whiteboard or a text file is enough to start. Tools help when the
          model grows or several teams share it.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Tool</th>
                <th>What it is</th>
                <th>Good for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>OWASP Threat Dragon</td>
                <td>Free, open-source diagramming tool, as a web or desktop app, that stores models as JSON</td>
                <td>Teams that want diagrams and threats in Git, with STRIDE and other methods built in</td>
              </tr>
              <tr>
                <td>Microsoft Threat Modeling Tool</td>
                <td>Free Windows application that suggests STRIDE threats from the diagram</td>
                <td>Windows-based teams, Azure-heavy systems, generating a first threat list automatically</td>
              </tr>
              <tr>
                <td>OWASP pytm</td>
                <td>Python library: describe the system in code, generate diagrams and threat reports</td>
                <td>Threat models as code, kept in the repository and run in CI</td>
              </tr>
              <tr>
                <td>Markdown + diagram</td>
                <td>The template below plus any drawing tool</td>
                <td>Getting started today with no new tooling</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>A minimal pytm model of the shop looks like this:</p>
        <pre>
          <code>{PYTM}</code>
        </pre>

        <h2>9. A template to copy</h2>
        <p>
          Save this as <code>docs/threat-model.md</code> in the repository and
          fill it in during the session.
        </p>
        <pre>
          <code>{THREAT_TEMPLATE}</code>
        </pre>

        {learn.en.bottom}

        <h2>Checklist</h2>
        <ul>
          <li>There is a current data-flow diagram with numbered flows and marked trust boundaries.</li>
          <li>Assets and entry points are listed.</li>
          <li>Every flow that crosses a trust boundary was walked with STRIDE.</li>
          <li>Each threat has a risk rating and exactly one decision: mitigate, accept, transfer or avoid.</li>
          <li>Every mitigation has an issue, an owner and a test that proves it.</li>
          <li>Accepted risks name who accepted them and a review date.</li>
          <li>Features have misuse stories alongside user stories.</li>
          <li>The model lives in the repository and is updated when the design changes.</li>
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
          Threat modeling គឺការគិតអំពីអ្វីដែលអាចខុសប្រក្រតីជាមួយប្រព័ន្ធ
          មុនពេលអ្នកវាយប្រហារបង្ហាញវាដល់អ្នក។ អ្នកគូររបៀបដែលទិន្នន័យផ្លាស់ទី
          ដើរកាត់ផ្នែកនីមួយៗដោយសួរថាវាអាចត្រូវបានរំលោភបំពានយ៉ាងដូចម្តេច
          ហើយសម្រេចថាត្រូវធ្វើអ្វីចំពោះចម្លើយនីមួយៗ។ វាមានប្រសិទ្ធភាពបំផុតនៅពេលរចនា
          ដែលការជួសជុលគ្រាន់តែជាបន្ទាត់មួយលើក្តារខៀន ជំនួសឱ្យការសរសេរកូដឡើងវិញ។
          ទំព័រនេះប្រើហាងអនឡាញតូចមួយជាឧទាហរណ៍ពេញមួយទំព័រ
          ហើយបញ្ចប់ដោយ template ដែលអ្នកអាចចម្លងបាន។
        </p>

        {learn.km.top}

        <div className="doc__note">
          Threat model មិនមែនជាឯកសារដែលអ្នកសរសេររួចហើយបញ្ចប់នោះទេ។ វាជាទម្លាប់៖
          វគ្គខ្លីមួយពេលរចនាមុខងារ និងការធ្វើបច្ចុប្បន្នភាពរហ័សពេលការរចនាផ្លាស់ប្តូរ។
          មួយម៉ោងជាមួយមនុស្សត្រឹមត្រូវ ល្អជាងរបាយការណ៍ 40 ទំព័រដែលគ្មាននរណាអាន។
        </div>

        <h2>1. សំណួរទាំងបួន</h2>
        <p>
          Threat Modeling Manifesto និងការងាររបស់ Adam Shostack
          សង្ខេបការអនុវត្តនេះមកត្រឹមសំណួរបួន។ គ្រប់វិធីសាស្ត្រ រួមទាំង STRIDE ខាងក្រោម
          គឺជាវិធីឆ្លើយសំណួរទាំងនេះ។
        </p>
        <pre>
          <code>{FOUR_QUESTIONS}</code>
        </pre>
        <ul>
          <li>
            <strong>What are we working on? (យើងកំពុងធ្វើអ្វី?)</strong> ដ្យាក្រាមនៃប្រព័ន្ធ៖
            components, data stores, flows រវាងពួកវា និង trust boundaries ដែល flows ទាំងនោះឆ្លងកាត់។
          </li>
          <li>
            <strong>What can go wrong? (អ្វីអាចខុស?)</strong> បញ្ជីការគំរាមកំហែង
            ដែលរកឃើញដោយដើរកាត់ដ្យាក្រាមជាមួយបញ្ជីពិនិត្យដូចជា STRIDE។
          </li>
          <li>
            <strong>What are we going to do about it? (យើងនឹងធ្វើអ្វី?)</strong>{' '}
            ការសម្រេចចិត្តសម្រាប់ការគំរាមកំហែងនីមួយៗ៖ ជួសជុល ទទួលយក ផ្ទេរ ឬលុបមុខងារចោល។
          </li>
          <li>
            <strong>Did we do a good enough job? (យើងធ្វើបានល្អគ្រប់គ្រាន់ទេ?)</strong>{' '}
            ការពិនិត្យខ្លី៖ តើ boundaries ទាំងអស់ត្រូវបានគ្របដណ្តប់ទេ តើការជួសជុលនីមួយៗមានម្ចាស់ទេ
            ហើយតើ tests បញ្ជាក់ថាការជួសជុលសំខាន់ៗដំណើរការទេ?
          </li>
        </ul>

        <h2>2. គូរ data-flow diagram</h2>
        <p>
          Data-flow diagram (DFD) មានធាតុតែប៉ុន្មានប្រភេទ៖{' '}
          <strong>external entities</strong> (មនុស្ស និងប្រព័ន្ធដែលអ្នកមិនគ្រប់គ្រង),{' '}
          <strong>processes</strong> (កូដរបស់អ្នក),{' '}
          <strong>data stores</strong> (databases, buckets, caches),{' '}
          <strong>data flows</strong> (ព្រួញ) និង{' '}
          <strong>trust boundaries</strong> (បន្ទាត់ដែលកម្រិតនៃការទុកចិត្តផ្លាស់ប្តូរ)។
          ការវាយប្រហារពិតភាគច្រើនកើតឡើងនៅកន្លែងដែល flow ឆ្លងកាត់ boundary
          ដូច្នេះត្រូវដាក់លេខលើ flows ហើយសម្គាល់ boundaries ឱ្យច្បាស់។
        </p>
        <p>
          ឧទាហរណ៍ដែលប្រើពេញទំព័រគឺហាងតូចមួយ៖ អតិថិជនប្រើ React single-page app
          ដែលបម្រើពី CDN ហើយវាហៅ Node API។ API រក្សាទុកទិន្នន័យក្នុង Postgres
          លើបណ្តាញឯកជន ទទួលការទូទាត់តាម payment provider ខាងក្រៅ ដែលហៅត្រឡប់មកវិញតាម webhook
          ហើយបុគ្គលិកក៏ប្រើវាតាម admin panel ដែរ។ Postgres ត្រូវបាន dump រៀងរាល់យប់ទៅ
          object-storage bucket។
        </p>
        <pre>
          <code>{DFD}</code>
        </pre>
        <ul>
          <li>
            <strong>Boundary A</strong> បំបែក internet ពី API។ អ្វីៗដែលមកដល់ទីនេះ
            រួមទាំងពី SPA របស់អ្នកផ្ទាល់ គឺជា input ដែលមិនគួរទុកចិត្ត៖ អ្នកប្រើអាចកែ JavaScript
            ក្នុង browser របស់ពួកគេបាន។
          </li>
          <li>
            <strong>Boundary B</strong> បំបែក API ពីទិន្នន័យ។ មានតែ API ប៉ុណ្ណោះដែលគួរឆ្លងកាត់វា
            ដោយប្រើ database user ដែលមានតែសិទ្ធិដែលវាត្រូវការ។
          </li>
          <li>
            <strong>Boundary C</strong> ព័ទ្ធជុំវិញ payment provider។ អ្នកទុកចិត្តវាឱ្យទទួលប្រាក់
            ប៉ុន្តែអ្នកត្រូវបញ្ជាក់ថា webhook នីមួយៗពិតជាមកពីវាមែន។
          </li>
        </ul>
        <p>
          ត្រូវរាយ <strong>assets</strong> ផងដែរ៖ ទិន្នន័យផ្ទាល់ខ្លួនរបស់អតិថិជន, password hashes,
          ប្រវត្តិការបញ្ជាទិញ, កម្រិតស្តុក, សមត្ថភាព admin ខ្លួនឯង និង backups
          ដែលផ្ទុកច្បាប់ចម្លងនៃអ្វីៗទាំងអស់។
        </p>

        <h2>3. STRIDE៖ បញ្ជីពិនិត្យសម្រាប់ &ldquo;អ្វីអាចខុស?&rdquo;</h2>
        <p>
          STRIDE ដែលបង្កើតនៅ Microsoft ដាក់ឈ្មោះការគំរាមកំហែងប្រាំមួយប្រភេទ។ នីមួយៗជាការផ្ទុយនឹង
          security property មួយដែលអ្នកចង់បាន ដែលធ្វើឱ្យងាយសួរសំណួរត្រឹមត្រូវ
          អំពីធាតុនីមួយៗនៃដ្យាក្រាម។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ការគំរាមកំហែង</th>
                <th>Property ដែលត្រូវបំពាន</th>
                <th>ឧទាហរណ៍</th>
                <th>ការការពារធម្មតា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>S</strong>poofing (ក្លែងបន្លំ)</td>
                <td>Authentication</td>
                <td>Login ដោយ password ដែលលួចបាន; payment webhook ក្លែងក្លាយ</td>
                <td>MFA, ការគ្រប់គ្រង session ឱ្យរឹងមាំ, webhooks ដែលមាន signature, mutual TLS រវាង services</td>
              </tr>
              <tr>
                <td><strong>T</strong>ampering (កែប្រែ)</td>
                <td>Integrity</td>
                <td>ប្តូរ field តម្លៃក្នុង request; កែ backup</td>
                <td>ផ្ទៀងផ្ទាត់នៅ server, គណនាតម្លៃឡើងវិញនៅ server, signatures, storage ដែលសរសេរបានតែម្តង</td>
              </tr>
              <tr>
                <td><strong>R</strong>epudiation (បដិសេធ)</td>
                <td>Non-repudiation</td>
                <td>បុគ្គលិកម្នាក់បដិសេធថាមិនបានធ្វើ refund</td>
                <td>Audit logs ដែលមាន អ្នកណា អ្វី និងពេលណា រក្សាទុកនៅកន្លែងដែលអ្នកធ្វើសកម្មភាពមិនអាចកែបាន</td>
              </tr>
              <tr>
                <td><strong>I</strong>nformation disclosure (លេចធ្លាយព័ត៌មាន)</td>
                <td>Confidentiality</td>
                <td>អានការបញ្ជាទិញរបស់អតិថិជនម្នាក់ទៀត; stack traces ដែលមាន secrets; backup bucket សាធារណៈ</td>
                <td>ពិនិត្យសិទ្ធិលើ object នីមួយៗ, encryption, ទំព័រ error ទូទៅ, buckets ឯកជន</td>
              </tr>
              <tr>
                <td><strong>D</strong>enial of service (បដិសេធសេវា)</td>
                <td>Availability</td>
                <td>បំពេញ search endpoint ដោយ requests ច្រើនពេក; upload ធំមួយបំពេញ disk</td>
                <td>Rate limits, size limits, timeouts, ការការពាររបស់ CDN (មើលស៊េរី DDoS)</td>
              </tr>
              <tr>
                <td><strong>E</strong>levation of privilege (ដំឡើងសិទ្ធិ)</td>
                <td>Authorization</td>
                <td>អតិថិជនហៅ admin route; SQL injection ដំណើរការជា DB owner</td>
                <td>បដិសេធជាលំនាំដើម, ពិនិត្យ role នៅ server, DB user ដែលមានសិទ្ធិតិចបំផុត, parameterized queries</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ផ្លូវកាត់ដែលមានប្រយោជន៍៖ external entities ភាគច្រើនប្រឈមនឹង spoofing និង repudiation;
          processes អាចរងទាំងប្រាំមួយ; data stores ប្រឈមនឹង tampering, information disclosure
          និង denial of service; data flows ប្រឈមនឹង tampering, information disclosure
          និង denial of service។
        </p>

        <h2>4. ឧទាហរណ៍អនុវត្ត៖ STRIDE លើហាង</h2>
        <p>
          ដើរកាត់ flow ដែលមានលេខនីមួយៗ និងធាតុនីមួយៗ ដោយសួរសំណួរទាំងប្រាំមួយ។
          វាយតម្លៃការគំរាមកំហែងនីមួយៗដោយមាត្រដ្ឋានសាមញ្ញ៖ <strong>likelihood</strong> (លទ្ធភាព)
          ពី 1 (មិនទំនង) ដល់ 3 (ទំនង) គុណនឹង <strong>impact</strong> (ផលប៉ះពាល់) ពី 1 (តិចតួច)
          ដល់ 3 (ធ្ងន់ធ្ងរ) ដែលផ្តល់ <strong>risk</strong> ពី 1 ដល់ 9។ ចាត់ទុក 6 ដល់ 9 ជាខ្ពស់,
          3 ដល់ 4 ជាមធ្យម និង 1 ដល់ 2 ជាទាប។ មាត្រដ្ឋាននេះរដុបដោយចេតនា៖
          តួនាទីរបស់វាគឺតម្រៀបបញ្ជី មិនមែនឱ្យច្បាស់លាស់នោះទេ។ សម្រាប់ការដាក់ពិន្ទុ software
          vulnerabilities នីមួយៗ CVSS គឺជាស្តង់ដារឧស្សាហកម្ម។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>ទីតាំង</th>
                <th>STRIDE</th>
                <th>ការគំរាមកំហែង</th>
                <th>L × I = Risk</th>
                <th>ការការពារ</th>
                <th>ម្ចាស់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>T1</td>
                <td>Flow 7 (webhook)</td>
                <td>S</td>
                <td>នរណាក៏អាច POST webhook ក្លែង &ldquo;ការទូទាត់ជោគជ័យ&rdquo; ហើយទទួលទំនិញដោយឥតគិតថ្លៃ</td>
                <td>3 × 3 = 9</td>
                <td>ផ្ទៀងផ្ទាត់ signature header និង timestamp របស់ provider; បញ្ជាក់ចំនួនទឹកប្រាក់ជាមួយ API របស់ provider</td>
                <td>ក្រុម Payments</td>
              </tr>
              <tr>
                <td>T2</td>
                <td>Flow 2 (orders API)</td>
                <td>I</td>
                <td>ការប្តូរ <code>/orders/:id</code> បង្ហាញអាសយដ្ឋានរបស់អតិថិជនផ្សេង (IDOR)</td>
                <td>3 × 3 = 9</td>
                <td>Filter គ្រប់ query តាម user របស់ session; tests សម្រាប់ការចូលប្រើឆ្លង user</td>
                <td>ក្រុម API</td>
              </tr>
              <tr>
                <td>T3</td>
                <td>Flow 2 (checkout)</td>
                <td>T</td>
                <td>Client ផ្ញើតម្លៃទាបជាង ឬបញ្ចុះតម្លៃតាមបរិមាណ</td>
                <td>3 × 2 = 6</td>
                <td>មិនអើពើតម្លៃពី client; គណនាសរុបនៅ server ពី database</td>
                <td>ក្រុម API</td>
              </tr>
              <tr>
                <td>T4</td>
                <td>Flow 3 (admin)</td>
                <td>S, E</td>
                <td>Password បុគ្គលិកដែលត្រូវ phishing ផ្តល់សិទ្ធិ admin ពេញលេញ</td>
                <td>2 × 3 = 6</td>
                <td>MFA ដែលធន់នឹង phishing (passkeys), admin លើ hostname ដាច់ដោយឡែក, IP allow-list ឬ VPN</td>
                <td>ក្រុម Platform</td>
              </tr>
              <tr>
                <td>T5</td>
                <td>Flow 5 / backup bucket</td>
                <td>I, T</td>
                <td>Bucket ត្រូវបានធ្វើជាសាធារណៈដោយច្រឡំ ឬ backups ត្រូវបានលុបដោយ ransomware</td>
                <td>2 × 3 = 6</td>
                <td>បិទ public access នៅកម្រិត account, encrypt dumps, object lock / versioning, សាកល្បង restore</td>
                <td>ក្រុម Platform</td>
              </tr>
              <tr>
                <td>T6</td>
                <td>Admin refunds</td>
                <td>R</td>
                <td>គ្មានកំណត់ត្រាថាអ្នកណាធ្វើ refund</td>
                <td>2 × 2 = 4</td>
                <td>Audit log ដែលបន្ថែមបានតែប៉ុណ្ណោះ មាន staff id, order, ចំនួនទឹកប្រាក់ និងពេលវេលា</td>
                <td>ក្រុម API</td>
              </tr>
              <tr>
                <td>T7</td>
                <td>Flow 2 (search)</td>
                <td>D</td>
                <td>Search queries ដែលថ្លៃបំពេញ database</td>
                <td>2 × 2 = 4</td>
                <td>Rate limit តាម IP និង user, query timeouts, cache searches ដែលពេញនិយម</td>
                <td>ក្រុម API</td>
              </tr>
              <tr>
                <td>T8</td>
                <td>Flow 4 (DB user)</td>
                <td>E</td>
                <td>SQL injection ណាមួយដំណើរការដោយសិទ្ធិ owner ហើយអាចលុប tables បាន</td>
                <td>1 × 3 = 3</td>
                <td>Parameterized queries គ្រប់កន្លែង; app user គ្មានសិទ្ធិ DDL; migrations ប្រើ user ដាច់ដោយឡែក</td>
                <td>ក្រុម API</td>
              </tr>
              <tr>
                <td>T9</td>
                <td>Flow 1 (SPA)</td>
                <td>T</td>
                <td>npm package ដែលត្រូវគេលួចចូល បញ្ចូល card skimmer ទៅក្នុង bundle</td>
                <td>1 × 3 = 3</td>
                <td>Lockfiles, ពិនិត្យ dependency, CSP តឹងរ៉ឹង, payment fields ដែល provider ជាអ្នក host</td>
                <td>ក្រុម Web</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ការគំរាមកំហែងប្រាំបួនពីដ្យាក្រាមតែមួយក្នុងរយៈពេលតិចជាងមួយម៉ោង គឺជាលទ្ធផលធម្មតា។
          សូមកត់សម្គាល់ថាភាគច្រើនជា bugs ធម្មតា ដូចជាខ្វះការពិនិត្យកម្មសិទ្ធិ ឬការទុកចិត្តតម្លៃពី client
          ហើយដ្យាក្រាមនោះហើយដែលធ្វើឱ្យពួកវាមើលឃើញ។
        </p>

        <h2>5. សម្រេចចិត្ត តាមដាន និងទទួលយកហានិភ័យ</h2>
        <p>ការគំរាមកំហែងនីមួយៗទទួលបានការសម្រេចចិត្តតែមួយគត់៖</p>
        <ul>
          <li>
            <strong>Mitigate (កាត់បន្ថយ)</strong>៖ ផ្លាស់ប្តូរការរចនា ឬកូដ។ បង្កើត issue ដែលមាន
            threat ID, ម្ចាស់ និងថ្ងៃកំណត់ ដូចគ្នានឹង bug ផ្សេងទៀតដែរ។
          </li>
          <li>
            <strong>Accept (ទទួលយក)</strong>៖ ហានិភ័យទាប ឬការជួសជុលថ្លៃជាងការខូចខាត។
            សរសេរថាអ្នកណាទទួលយក ហេតុអ្វី និងពេលណាវានឹងត្រូវពិនិត្យម្តងទៀត។
            ការទទួលយកគឺជាការសម្រេចចិត្តដោយអ្នកដែលមានសិទ្ធិអំណាច មិនមែនអ្វីដែលកើតឡើងដោយការភ្លេចនោះទេ។
          </li>
          <li>
            <strong>Transfer (ផ្ទេរ)</strong>៖ ផ្ទេរហានិភ័យទៅអ្នកដែលស្ថិតក្នុងទីតាំងល្អជាង
            ឧទាហរណ៍ ឱ្យ payment provider host card form ដើម្បីកុំឱ្យលេខកាតប៉ះ servers របស់អ្នកឡើយ។
          </li>
          <li>
            <strong>Avoid (ជៀសវាង)</strong>៖ លុបមុខងារ ឬទិន្នន័យចោល។ ទិន្នន័យដែលអ្នកមិនដែលរក្សាទុក
            មិនអាចលេចធ្លាយបានទេ។
          </li>
        </ul>
        <p>
          ជួសជុលហានិភ័យខ្ពស់មុនពេល release។ ផ្តល់ឱ្យការជួសជុលនីមួយៗនូវ test ដែលបញ្ជាក់វា
          ឧទាហរណ៍ automated test ដែលស្នើសុំការបញ្ជាទិញរបស់ user ម្នាក់ទៀត ហើយរំពឹង 404
          ដើម្បីកុំឱ្យការការពារបាត់ទៅដោយស្ងាត់ៗក្នុង refactor ពេលក្រោយ។
        </p>

        <h2>6. Abuse cases និង misuse stories</h2>
        <p>
          ក្រុមនានាសរសេរ user stories រួចហើយ។ Misuse story បង្វែរវាត្រឡប់មកវិញ៖
          សម្រាប់មុខងារនីមួយៗ សួរថាតើនរណាម្នាក់អាចប្រើវាប្រឆាំងនឹងអ្នកយ៉ាងដូចម្តេច។
          នេះជាវិធីល្អក្នុងការនាំការគិតអំពីការគំរាមកំហែងចូលទៅក្នុង sprint planning
          ហើយការការពារនីមួយៗក្លាយជា acceptance criterion។ ឧទាហរណ៍ខាងក្រោមនៅជាភាសាអង់គ្លេស
          ដូចដែលវាតែងតែសរសេរក្នុង issue tracker។
        </p>
        <pre>
          <code>{ABUSE_STORIES}</code>
        </pre>

        <h2>7. ពេលណាត្រូវធ្វើ threat model និងការរក្សាវាឱ្យស្រាល</h2>
        <ul>
          <li>
            <strong>នៅពេលរចនា</strong> សម្រាប់ប្រព័ន្ធ ឬមុខងារថ្មី មុនពេលកូដភាគច្រើនមាន។
          </li>
          <li>
            <strong>ពេលមានការផ្លាស់ប្តូរសំខាន់</strong>៖ trust boundary ថ្មី, third-party integration ថ្មី,
            ប្រភេទទិន្នន័យផ្ទាល់ខ្លួនថ្មី, authentication ឬ payment flows ថ្មី ឬការផ្លាស់ប្តូរ infrastructure។
          </li>
          <li>
            <strong>បន្ទាប់ពីឧប្បត្តិហេតុ</strong> ដើម្បីសួរថាតើការសន្មតមួយណាដែលខុស។
          </li>
        </ul>
        <p>វិធីរក្សាវាឱ្យស្រាល៖</p>
        <ul>
          <li>កំណត់ពេលវគ្គត្រឹម 60–90 នាទី ជាមួយ developer ម្នាក់ អ្នកដែលស្គាល់ផលិតផល និងអ្នកដែលនឹងដំណើរការវា។</li>
          <li>ធ្វើគំរូមុខងារ ឬ flow មួយម្តងៗ ជាជាងក្រុមហ៊ុនទាំងមូល។</li>
          <li>រក្សា model ក្នុង repository ក្បែរកូដ ជា Markdown ដើម្បីឱ្យវាត្រូវបានពិនិត្យក្នុង pull requests។</li>
          <li>បន្ថែមប្រអប់ធីក &ldquo;តើការផ្លាស់ប្តូរនេះប៉ះពាល់ដល់ threat model ទេ?&rdquo; ទៅ pull request template។</li>
        </ul>

        <h2>8. ឧបករណ៍</h2>
        <p>
          ក្តារខៀន ឬឯកសារអត្ថបទគឺគ្រប់គ្រាន់ដើម្បីចាប់ផ្តើម។ ឧបករណ៍មានប្រយោជន៍នៅពេល model
          ធំឡើង ឬក្រុមច្រើនចែករំលែកវា។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ឧបករណ៍</th>
                <th>វាជាអ្វី</th>
                <th>ល្អសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>OWASP Threat Dragon</td>
                <td>ឧបករណ៍គូរដ្យាក្រាម open-source ឥតគិតថ្លៃ ជា web ឬ desktop app ដែលរក្សាទុក models ជា JSON</td>
                <td>ក្រុមដែលចង់បានដ្យាក្រាម និងការគំរាមកំហែងក្នុង Git ដោយមាន STRIDE និងវិធីសាស្ត្រផ្សេងទៀតស្រាប់</td>
              </tr>
              <tr>
                <td>Microsoft Threat Modeling Tool</td>
                <td>កម្មវិធី Windows ឥតគិតថ្លៃ ដែលណែនាំការគំរាមកំហែង STRIDE ពីដ្យាក្រាម</td>
                <td>ក្រុមដែលប្រើ Windows, ប្រព័ន្ធដែលប្រើ Azure ច្រើន, បង្កើតបញ្ជីការគំរាមកំហែងដំបូងដោយស្វ័យប្រវត្តិ</td>
              </tr>
              <tr>
                <td>OWASP pytm</td>
                <td>Python library៖ ពិពណ៌នាប្រព័ន្ធជាកូដ បង្កើតដ្យាក្រាម និងរបាយការណ៍ការគំរាមកំហែង</td>
                <td>Threat models ជាកូដ រក្សាទុកក្នុង repository ហើយដំណើរការក្នុង CI</td>
              </tr>
              <tr>
                <td>Markdown + ដ្យាក្រាម</td>
                <td>Template ខាងក្រោម បូកនឹងឧបករណ៍គូររូបណាមួយ</td>
                <td>ចាប់ផ្តើមថ្ងៃនេះ ដោយមិនត្រូវការឧបករណ៍ថ្មី</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>pytm model តូចមួយនៃហាងមើលទៅដូចនេះ៖</p>
        <pre>
          <code>{PYTM}</code>
        </pre>

        <h2>9. Template សម្រាប់ចម្លង</h2>
        <p>
          រក្សាទុកវាជា <code>docs/threat-model.md</code> ក្នុង repository ហើយបំពេញវាក្នុងអំឡុងវគ្គ។
          Template នៅជាភាសាអង់គ្លេស ដើម្បីឱ្យក្រុមដែលប្រើភាសាផ្សេងគ្នាអាចចែករំលែកវាបាន។
        </p>
        <pre>
          <code>{THREAT_TEMPLATE}</code>
        </pre>

        {learn.km.bottom}

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>មាន data-flow diagram បច្ចុប្បន្ន ដែលមាន flows ដាក់លេខ និង trust boundaries សម្គាល់ច្បាស់។</li>
          <li>Assets និង entry points ត្រូវបានរាយ។</li>
          <li>គ្រប់ flow ដែលឆ្លងកាត់ trust boundary ត្រូវបានដើរកាត់ជាមួយ STRIDE។</li>
          <li>ការគំរាមកំហែងនីមួយៗមាន risk rating និងការសម្រេចចិត្តតែមួយគត់៖ mitigate, accept, transfer ឬ avoid។</li>
          <li>ការការពារនីមួយៗមាន issue, ម្ចាស់ និង test ដែលបញ្ជាក់វា។</li>
          <li>ហានិភ័យដែលបានទទួលយក មានឈ្មោះអ្នកទទួលយក និងថ្ងៃពិនិត្យឡើងវិញ។</li>
          <li>មុខងារនានាមាន misuse stories ក្បែរ user stories។</li>
          <li>Model ស្ថិតនៅក្នុង repository ហើយត្រូវបានធ្វើបច្ចុប្បន្នភាពពេលការរចនាផ្លាស់ប្តូរ។</li>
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
