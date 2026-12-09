import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { webVulnerabilitiesLearn as learn } from './webVulnerabilitiesLearn'

const TOP10 = 'https://owasp.org/Top10/2025'
const CS = 'https://cheatsheetseries.owasp.org/cheatsheets'

/** The OWASP Top 10:2025 categories, with a short meaning and main fix per language. */
const top10 = [
  {
    id: 'A01',
    name: 'Broken Access Control',
    slug: 'A01_2025-Broken_Access_Control',
    en: ['Users can read or change data they should not, including SSRF.', 'Check ownership and role on the server for every request; deny by default.'],
    km: ['អ្នកប្រើអាចអាន ឬកែទិន្នន័យដែលមិនគួរ រួមទាំង SSRF។', 'ពិនិត្យម្ចាស់ និង role នៅលើ server គ្រប់ request; បដិសេធជាលំនាំដើម។'],
  },
  {
    id: 'A02',
    name: 'Security Misconfiguration',
    slug: 'A02_2025-Security_Misconfiguration',
    en: ['Default passwords, debug pages, open cloud buckets, verbose errors.', 'Hardened, repeatable configuration and the same settings in every environment.'],
    km: ['Password លំនាំដើម ទំព័រ debug cloud bucket ចំហ error លម្អិតពេក។', 'Configuration រឹងមាំ ធ្វើឡើងវិញបាន និងដូចគ្នាគ្រប់ environment។'],
  },
  {
    id: 'A03',
    name: 'Software Supply Chain Failures',
    slug: 'A03_2025-Software_Supply_Chain_Failures',
    en: ['Vulnerable, outdated or tampered dependencies, build tools and images.', 'Lock files, automated updates, dependency scanning and trusted sources.'],
    km: ['Dependencies, build tools និង images ដែលងាយរងគ្រោះ ចាស់ ឬត្រូវបានកែប្រែ។', 'Lock files, ការ update ស្វ័យប្រវត្តិ ការស្កេន dependencies និងប្រភពដែលទុកចិត្តបាន។'],
  },
  {
    id: 'A04',
    name: 'Cryptographic Failures',
    slug: 'A04_2025-Cryptographic_Failures',
    en: ['Sensitive data sent or stored without strong encryption or hashing.', 'TLS everywhere, modern algorithms, password hashing with Argon2id or bcrypt.'],
    km: ['ទិន្នន័យរសើបត្រូវបានផ្ញើ ឬរក្សាទុកដោយគ្មាន encryption ឬ hashing រឹងមាំ។', 'TLS គ្រប់ទីកន្លែង algorithms ទំនើប និង hash passwords ដោយ Argon2id ឬ bcrypt។'],
  },
  {
    id: 'A05',
    name: 'Injection',
    slug: 'A05_2025-Injection',
    en: ['Untrusted input runs as SQL, shell, LDAP or script (XSS).', 'Parameterized queries, safe APIs and context-aware output encoding.'],
    km: ['Input ដែលមិនគួរទុកចិត្តដំណើរការជា SQL, shell, LDAP ឬ script (XSS)។', 'Parameterized queries, APIs សុវត្ថិភាព និង output encoding តាមបរិបទ។'],
  },
  {
    id: 'A06',
    name: 'Insecure Design',
    slug: 'A06_2025-Insecure_Design',
    en: ['The flaw is in the design itself, so perfect code cannot fix it.', 'Threat modelling and abuse cases before you build.'],
    km: ['កំហុសស្ថិតក្នុងការរចនាខ្លួនឯង ដូច្នេះកូដល្អឥតខ្ចោះក៏ជួសជុលមិនបាន។', 'Threat modelling និង abuse cases មុនពេលបង្កើត។'],
  },
  {
    id: 'A07',
    name: 'Authentication Failures',
    slug: 'A07_2025-Authentication_Failures',
    en: ['Weak logins, credential stuffing, broken sessions.', 'MFA or passkeys, rate-limited logins, secure session handling.'],
    km: ['Login ខ្សោយ credential stuffing និង sessions ដែលខូច។', 'MFA ឬ passkeys, login ដែលមាន rate limit និងការគ្រប់គ្រង session សុវត្ថិភាព។'],
  },
  {
    id: 'A08',
    name: 'Software or Data Integrity Failures',
    slug: 'A08_2025-Software_or_Data_Integrity_Failures',
    en: ['Trusting code, updates or serialized data without checking them.', 'Signatures, integrity checks, never deserialize untrusted native objects.'],
    km: ['ការទុកចិត្តកូដ updates ឬទិន្នន័យ serialized ដោយមិនពិនិត្យ។', 'Signatures, integrity checks និងកុំ deserialize native objects ដែលមិនគួរទុកចិត្ត។'],
  },
  {
    id: 'A09',
    name: 'Security Logging and Alerting Failures',
    slug: 'A09_2025-Security_Logging_and_Alerting_Failures',
    en: ['Attacks happen and nobody notices.', 'Log security events and alert on them; someone must read the alerts.'],
    km: ['ការវាយប្រហារកើតឡើង ហើយគ្មាននរណាដឹង។', 'Log ព្រឹត្តិការណ៍សុវត្ថិភាព ហើយ alert; ត្រូវមាននរណាម្នាក់អាន alerts។'],
  },
  {
    id: 'A10',
    name: 'Mishandling of Exceptional Conditions',
    slug: 'A10_2025-Mishandling_of_Exceptional_Conditions',
    en: ['Errors that fail open, leak details or leave state half-changed.', 'Fail closed, catch errors deliberately, return generic messages.'],
    km: ['Errors ដែល fail open បែកធ្លាយព័ត៌មាន ឬទុក state ផ្លាស់ប្តូរពាក់កណ្តាល។', 'Fail closed, ចាប់ errors ដោយចេតនា និងបង្ហាញសារទូទៅ។'],
  },
]

const SQLI_BAD = `// VULNERABLE: the id is pasted into the SQL text
app.get('/books/:id', async (req, res) => {
  const sql = "SELECT * FROM books WHERE id = '" + req.params.id + "'"
  const { rows } = await pool.query(sql)
  res.json(rows)
})

// An id of  1' OR '1'='1  turns the WHERE clause into "always true"
// and returns every row.`

const SQLI_GOOD = `// FIXED: the value travels separately from the SQL text (node-postgres)
app.get('/books/:id', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM books WHERE id = $1',
    [req.params.id],
  )
  res.json(rows)
})`

const SQLI_JAVA = `// Spring Data JPA: derived queries and @Query parameters are bound safely
public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByAuthor(String author);

    @Query("select b from Book b where b.title like %:title%")
    List<Book> search(@Param("title") String title);
}

// JdbcTemplate: use ? placeholders, never string concatenation
jdbc.query("SELECT * FROM books WHERE author = ?", mapper, author);`

const XSS_BAD = `// VULNERABLE: user text inserted as HTML
comment.innerHTML = data.text

// React: the escape hatch turns escaping off
<div dangerouslySetInnerHTML={{ __html: data.text }} />

// A comment of  <img src=x onerror=alert(1)>  runs script for every reader.`

const XSS_GOOD = `// FIXED: insert as text, not HTML
comment.textContent = data.text

// React escapes values in JSX by default
<div>{data.text}</div>

// If you truly must render user HTML (e.g. a rich-text editor),
// sanitize it with an allow-list library first:
import DOMPurify from 'dompurify'
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data.html) }} />`

const IDOR_BAD = `// VULNERABLE: any logged-in user can read any order by changing the number
app.get('/orders/:id', requireLogin, async (req, res) => {
  const order = await db.orders.findById(req.params.id)
  res.json(order)
})`

const IDOR_GOOD = `// FIXED: the query itself is scoped to the current user
app.get('/orders/:id', requireLogin, async (req, res) => {
  const order = await db.orders.findOne({
    id: req.params.id,
    userId: req.user.id,
  })
  if (!order) return res.sendStatus(404) // not 403: don't confirm it exists
  res.json(order)
})`

const IDOR_JAVA = `// Spring Security method security: check ownership before returning
@PreAuthorize("@orderAccess.isOwner(#id, authentication)")
@GetMapping("/orders/{id}")
Order get(@PathVariable Long id) {
    return orders.findById(id).orElseThrow();
}`

const CSRF_COOKIE = `// Session cookie that browsers will not send on cross-site requests
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,   // JavaScript cannot read it
    secure: true,     // HTTPS only
    sameSite: 'lax',  // not sent on cross-site POST, iframe or fetch
  },
}))`

const CSRF_NOTES = `Rules that make CSRF hard:
- State changes only on POST/PUT/PATCH/DELETE, never on GET.
- Session cookies use SameSite=Lax or Strict.
- Forms that use cookie sessions also carry a CSRF token
  (Spring Security does this by default; in Express use a maintained
  library such as csrf-csrf).
- APIs that authenticate with an Authorization header instead of
  cookies are not exposed to CSRF in the same way.`

const SSRF_BAD = `// VULNERABLE: the server fetches any URL the user gives it
app.post('/preview', async (req, res) => {
  const page = await fetch(req.body.url)
  res.send(await page.text())
})

// A url of  http://169.254.169.254/  can reach the cloud metadata
// service from inside your network.`

const SSRF_GOOD = `// FIXED: only allow-listed hosts over HTTPS, no redirects
const ALLOWED_HOSTS = new Set(['images.example.com', 'cdn.example.com'])

app.post('/preview', async (req, res) => {
  let url
  try {
    url = new URL(req.body.url)
  } catch {
    return res.status(400).send('Invalid URL')
  }
  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname)) {
    return res.status(400).send('Host not allowed')
  }
  const page = await fetch(url, { redirect: 'error' })
  res.send(await page.text())
})`

const UPLOAD_GOOD = `import multer from 'multer'
import crypto from 'node:crypto'
import path from 'node:path'

const ALLOWED = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
])

const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB, one file
  fileFilter: (req, file, cb) => cb(null, ALLOWED.has(file.mimetype)),
  storage: multer.diskStorage({
    // Outside the web root, so an upload can never be served as code
    destination: '/var/app/uploads',
    // Ignore the user's file name: a random name with a known extension
    filename: (req, file, cb) =>
      cb(null, crypto.randomUUID() + ALLOWED.get(file.mimetype)),
  }),
})

// The browser-reported mimetype can be faked: also check the file's
// magic bytes (e.g. the file-type package) or re-encode images.`

const DESERIALIZE = `// Avoid: native object deserialization of untrusted bytes
ObjectInputStream in = new ObjectInputStream(request.getInputStream());
Object o = in.readObject();   // can run gadget-chain code

// Prefer: a data format mapped onto a fixed type
OrderRequest req = objectMapper.readValue(body, OrderRequest.class);

// If Java serialization cannot be removed, set an allow-list filter
// (jdk.serialFilter or ObjectInputFilter) for the classes you expect.`

const DEPS = `# Node.js
npm audit                  # list known vulnerabilities
npm audit fix              # apply compatible fixes
npm ci                     # install exactly what the lock file says

# Maven (OWASP Dependency-Check plugin)
mvn org.owasp:dependency-check-maven:check

# GitHub: .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
  - package-ecosystem: "maven"
    directory: "/"
    schedule:
      interval: "weekly"`

const ERRORS = `// Fail closed and keep details in the log, not the response
app.use((err, req, res, next) => {
  req.log.error({ err }, 'unhandled error')   // full detail, server side
  res.status(500).json({ error: 'Something went wrong' })
})

// In Spring Boot, keep these at their safe defaults in production:
// server.error.include-stacktrace=never
// server.error.include-message=never`

const references = [
  { href: `${TOP10}/`, en: 'OWASP Top 10:2025', km: 'OWASP Top 10:2025' },
  { href: `${CS}/SQL_Injection_Prevention_Cheat_Sheet.html`, en: 'SQL Injection Prevention Cheat Sheet', km: 'SQL Injection Prevention Cheat Sheet' },
  { href: `${CS}/Cross_Site_Scripting_Prevention_Cheat_Sheet.html`, en: 'Cross Site Scripting Prevention Cheat Sheet', km: 'Cross Site Scripting Prevention Cheat Sheet' },
  { href: `${CS}/Authorization_Cheat_Sheet.html`, en: 'Authorization Cheat Sheet', km: 'Authorization Cheat Sheet' },
  { href: `${CS}/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html`, en: 'Insecure Direct Object Reference Prevention Cheat Sheet', km: 'Insecure Direct Object Reference Prevention Cheat Sheet' },
  { href: `${CS}/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html`, en: 'Cross-Site Request Forgery Prevention Cheat Sheet', km: 'Cross-Site Request Forgery Prevention Cheat Sheet' },
  { href: `${CS}/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html`, en: 'Server-Side Request Forgery Prevention Cheat Sheet', km: 'Server-Side Request Forgery Prevention Cheat Sheet' },
  { href: `${CS}/File_Upload_Cheat_Sheet.html`, en: 'File Upload Cheat Sheet', km: 'File Upload Cheat Sheet' },
  { href: `${CS}/Deserialization_Cheat_Sheet.html`, en: 'Deserialization Cheat Sheet', km: 'Deserialization Cheat Sheet' },
  { href: 'https://docs.npmjs.com/cli/commands/npm-audit', en: 'npm audit', km: 'npm audit' },
  { href: 'https://docs.github.com/en/code-security/dependabot', en: 'GitHub Dependabot', km: 'GitHub Dependabot' },
  { href: 'https://owasp.org/www-project-dependency-check/', en: 'OWASP Dependency-Check', km: 'OWASP Dependency-Check' },
  { href: 'https://github.com/cure53/DOMPurify', en: 'DOMPurify', km: 'DOMPurify' },
]

function Top10Table({ lang }: { lang: 'en' | 'km' }) {
  return (
    <div className="doc__table">
      <table>
        <thead>
          <tr>
            <th>{lang === 'en' ? 'Category' : 'ប្រភេទ'}</th>
            <th>{lang === 'en' ? 'What it means' : 'អត្ថន័យ'}</th>
            <th>{lang === 'en' ? 'Main fix' : 'ការជួសជុលចម្បង'}</th>
          </tr>
        </thead>
        <tbody>
          {top10.map((item) => (
            <tr key={item.id}>
              <td>
                <Ext href={`${TOP10}/${item.slug}/`}>
                  {item.id}:2025 {item.name}
                </Ext>
              </td>
              <td>{item[lang][0]}</td>
              <td>{item[lang][1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const webVulnerabilitiesDoc: Doc = {
  id: 'doc-security-web-vulnerabilities',
  slug: 'security-web-vulnerabilities',
  title: {
    en: 'Common Web Vulnerabilities',
    km: 'ភាពងាយរងគ្រោះទូទៅរបស់ Web',
  },
  categoryId: 'security-essentials',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Most web applications are broken into through the same handful of
          mistakes. The OWASP Top 10 is the standard list of them. This page
          walks through the 2025 edition, then shows the bugs you are most
          likely to write yourself next to the fix, in Node.js (Express) and
          Java (Spring), the two stacks used elsewhere on this site.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Every example here is for finding and fixing bugs in code you own.
          Testing someone else&apos;s site for these flaws without written
          permission is illegal in most countries, including under Cambodia&apos;s
          and most other national computer-crime laws.
        </div>

        <h2>1. The OWASP Top 10:2025</h2>
        <p>
          OWASP ranks categories from real vulnerability data and a community
          survey. The 2025 edition replaces the 2021 one. Two changes stand
          out: <strong>SSRF</strong> is now part of Broken Access Control, and
          two new categories appear, <strong>Software Supply Chain
          Failures</strong> and <strong>Mishandling of Exceptional
          Conditions</strong>.
        </p>
        <Top10Table lang="en" />
        <p>
          The rest of the page goes deeper on the bugs that show up in
          application code. Configuration, TLS and logins have their own pages
          in this series.
        </p>

        <h2>2. Injection: SQL</h2>
        <p>
          SQL injection happens when user input becomes part of the SQL text.
          The database cannot tell your query apart from the attacker&apos;s
          additions.
        </p>
        <pre>
          <code>{SQLI_BAD}</code>
        </pre>
        <p>
          The fix is the same in every language: send the query and the values
          separately, with placeholders. The driver never parses the value as
          SQL, whatever it contains.
        </p>
        <pre>
          <code>{SQLI_GOOD}</code>
        </pre>
        <pre>
          <code>{SQLI_JAVA}</code>
        </pre>
        <ul>
          <li>
            Placeholders cannot stand in for table or column names. If a user
            chooses a sort column, map their choice to a fixed list of allowed
            names.
          </li>
          <li>
            ORMs are safe until you build raw query strings with them. Search
            your code for string concatenation near <code>query</code>,{' '}
            <code>raw</code> and <code>createNativeQuery</code>.
          </li>
          <li>
            The same idea applies to shell commands: pass arguments as an
            array (<code>execFile</code>, <code>ProcessBuilder</code>), never
            as one string to a shell.
          </li>
        </ul>

        <h2>3. Injection: cross-site scripting (XSS)</h2>
        <p>
          XSS is injection into a web page. When user text is inserted as HTML,
          any script inside it runs in other users&apos; browsers, with their
          session.
        </p>
        <pre>
          <code>{XSS_BAD}</code>
        </pre>
        <pre>
          <code>{XSS_GOOD}</code>
        </pre>
        <ul>
          <li>
            Templating engines (React JSX, Thymeleaf <code>th:text</code>,
            Handlebars <code>{'{{ }}'}</code>) escape by default. The danger is
            the escape hatches: <code>innerHTML</code>,{' '}
            <code>dangerouslySetInnerHTML</code>, <code>th:utext</code>,{' '}
            <code>{'{{{ }}}'}</code> and <code>v-html</code>.
          </li>
          <li>
            URLs need their own check: a link to <code>javascript:</code> runs
            script. Allow only <code>http:</code> and <code>https:</code> for
            user-supplied links.
          </li>
          <li>
            A Content-Security-Policy header is the second line of defense: it
            stops injected inline script from running. It is covered on the
            HTTPS and security headers page.
          </li>
        </ul>

        <h2>4. Broken access control and IDOR</h2>
        <p>
          The number one category. The typical bug is an{' '}
          <strong>insecure direct object reference</strong> (IDOR): the
          server checks that you are logged in, but not that the record is
          yours.
        </p>
        <pre>
          <code>{IDOR_BAD}</code>
        </pre>
        <pre>
          <code>{IDOR_GOOD}</code>
        </pre>
        <pre>
          <code>{IDOR_JAVA}</code>
        </pre>
        <ul>
          <li>
            Check permissions on the server for every request. Hiding a button
            in the UI is not access control.
          </li>
          <li>
            Deny by default: new endpoints should require an explicit rule to
            become reachable.
          </li>
          <li>
            Random ids (UUIDs) make guessing harder, but they are not a
            replacement for the ownership check.
          </li>
          <li>
            Write a test for each sensitive endpoint that logs in as user B and
            asks for user A&apos;s data. It must fail.
          </li>
        </ul>

        <h2>5. Cross-site request forgery (CSRF)</h2>
        <p>
          If your app uses cookies for sessions, another site can make the
          user&apos;s browser send a request to you, and the browser attaches
          the cookie. CSRF tricks a logged-in user into changing something
          without meaning to.
        </p>
        <pre>
          <code>{CSRF_COOKIE}</code>
        </pre>
        <pre>
          <code>{CSRF_NOTES}</code>
        </pre>

        <h2>6. Server-side request forgery (SSRF)</h2>
        <p>
          When your server fetches a URL on a user&apos;s behalf (link
          previews, webhooks, image imports), the user can point it at
          addresses only your server can reach: internal services, admin
          panels and the cloud metadata endpoint that hands out credentials.
          In 2025, OWASP files SSRF under Broken Access Control.
        </p>
        <pre>
          <code>{SSRF_BAD}</code>
        </pre>
        <pre>
          <code>{SSRF_GOOD}</code>
        </pre>
        <ul>
          <li>
            An allow-list of hosts is far stronger than a block-list of
            internal addresses. Block-lists miss IPv6, decimal IP forms and
            DNS names that resolve to private addresses.
          </li>
          <li>
            On AWS, require IMDSv2 so the metadata service needs a token that
            a simple forged GET cannot supply.
          </li>
          <li>
            Run the fetcher with a network policy that cannot reach internal
            ranges at all, if your platform allows it.
          </li>
        </ul>

        <h2>7. File uploads and untrusted data</h2>
        <p>
          Uploaded files and serialized objects are data the attacker fully
          controls. Treat them as such: limit size, check type, store them
          where they cannot run, and never turn bytes back into live objects
          without a fixed schema.
        </p>
        <pre>
          <code>{UPLOAD_GOOD}</code>
        </pre>
        <pre>
          <code>{DESERIALIZE}</code>
        </pre>
        <ul>
          <li>Serve uploads from a separate domain or bucket, with <code>Content-Disposition: attachment</code> for anything that is not an image.</li>
          <li>Scan files with an antivirus engine if other users will download them.</li>
          <li>JSON and YAML parsers can also be unsafe: in YAML, use safe loaders; in Jackson, do not enable default typing for untrusted input.</li>
        </ul>

        <h2>8. Vulnerable dependencies (supply chain)</h2>
        <p>
          Most of the code you ship was written by someone else. A known hole
          in one library is the easiest way in, because the exploit is often
          public.
        </p>
        <pre>
          <code>{DEPS}</code>
        </pre>
        <ul>
          <li>Commit the lock file and install with <code>npm ci</code> in CI, so builds use exactly the versions you reviewed.</li>
          <li>Merge security updates quickly; let a bot open the pull requests.</li>
          <li>Before adding a package, check that it is maintained, widely used and spelled correctly: typo-named packages are a common attack.</li>
          <li>Pin GitHub Actions and container base images to a version or digest.</li>
        </ul>

        <h2>9. Errors that fail open</h2>
        <p>
          New in 2025: Mishandling of Exceptional Conditions. Code that
          catches an error and carries on as if the check passed, or that
          returns a stack trace to the user, gives attackers a way in or a
          map of your system.
        </p>
        <pre>
          <code>{ERRORS}</code>
        </pre>
        <ul>
          <li>If an authorization check throws, the answer is &ldquo;deny&rdquo;, never &ldquo;allow&rdquo;.</li>
          <li>Wrap multi-step changes in a transaction so a failure halfway leaves nothing half-done.</li>
          <li>Log the details with a request id; show the user only the id.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Every SQL query uses placeholders; no user input is concatenated into SQL or shell commands.</li>
          <li>User text is rendered as text; every use of <code>innerHTML</code> or <code>dangerouslySetInnerHTML</code> is reviewed and sanitized.</li>
          <li>Every endpoint checks ownership or role on the server, and there are tests for user B asking for user A&apos;s data.</li>
          <li>Session cookies are <code>HttpOnly</code>, <code>Secure</code> and <code>SameSite</code>; state changes never happen on GET.</li>
          <li>Server-side fetches use an allow-list of hosts and do not follow redirects.</li>
          <li>Uploads are size-limited, type-checked, renamed and stored outside the web root.</li>
          <li>No native deserialization of untrusted data.</li>
          <li>Dependency scanning runs in CI and security updates are merged promptly.</li>
          <li>Errors fail closed and never return stack traces to users.</li>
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
          Web applications ភាគច្រើនត្រូវបានចូលលុកតាមរយៈកំហុសមួយចំនួនតូចដដែលៗ។
          OWASP Top 10 គឺជាបញ្ជីស្តង់ដារនៃកំហុសទាំងនោះ។ ទំព័រនេះពន្យល់ការបោះពុម្ពឆ្នាំ 2025
          បន្ទាប់មកបង្ហាញ bugs ដែលអ្នកទំនងជាសរសេរដោយខ្លួនឯងច្រើនជាងគេ ទន្ទឹមនឹងការជួសជុល
          ក្នុង Node.js (Express) និង Java (Spring) ដែលជា stacks ពីរដែលប្រើនៅកន្លែងផ្សេងទៀតលើគេហទំព័រនេះ។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          គ្រប់ឧទាហរណ៍នៅទីនេះ គឺសម្រាប់ស្វែងរក និងជួសជុល bugs ក្នុងកូដដែលអ្នកជាម្ចាស់។
          ការតេស្តគេហទំព័ររបស់អ្នកដទៃរកកំហុសទាំងនេះដោយគ្មានការអនុញ្ញាតជាលាយលក្ខណ៍អក្សរ
          គឺខុសច្បាប់នៅប្រទេសភាគច្រើន រួមទាំងក្រោមច្បាប់ឧក្រិដ្ឋកម្មកុំព្យូទ័ររបស់កម្ពុជា និងប្រទេសដទៃទៀត។
        </div>

        <h2>1. OWASP Top 10:2025</h2>
        <p>
          OWASP ចាត់ថ្នាក់ប្រភេទនានាពីទិន្នន័យភាពងាយរងគ្រោះពិតប្រាកដ និងការស្ទង់មតិសហគមន៍។
          ការបោះពុម្ពឆ្នាំ 2025 ជំនួសឆ្នាំ 2021។ មានការផ្លាស់ប្តូរពីរដែលគួរកត់សម្គាល់៖{' '}
          <strong>SSRF</strong> ឥឡូវជាផ្នែកមួយនៃ Broken Access Control ហើយមានប្រភេទថ្មីពីរ គឺ{' '}
          <strong>Software Supply Chain Failures</strong> និង{' '}
          <strong>Mishandling of Exceptional Conditions</strong>។
        </p>
        <Top10Table lang="km" />
        <p>
          ផ្នែកដែលនៅសល់នៃទំព័រនេះ ពន្យល់លម្អិតអំពី bugs ដែលកើតមានក្នុងកូដ application។
          Configuration, TLS និង logins មានទំព័រផ្ទាល់ខ្លួនក្នុងស៊េរីនេះ។
        </p>

        <h2>2. Injection: SQL</h2>
        <p>
          SQL injection កើតឡើងនៅពេល input របស់អ្នកប្រើក្លាយជាផ្នែកមួយនៃអត្ថបទ SQL។
          Database មិនអាចបែងចែក query របស់អ្នក ពីផ្នែកដែលអ្នកវាយប្រហារបន្ថែមបានទេ។
        </p>
        <pre>
          <code>{SQLI_BAD}</code>
        </pre>
        <p>
          ការជួសជុលគឺដូចគ្នាក្នុងគ្រប់ភាសា៖ ផ្ញើ query និងតម្លៃដាច់ដោយឡែកពីគ្នា ដោយប្រើ placeholders។
          Driver មិនដែល parse តម្លៃជា SQL ឡើយ ទោះវាមានអ្វីនៅខាងក្នុងក៏ដោយ។
        </p>
        <pre>
          <code>{SQLI_GOOD}</code>
        </pre>
        <pre>
          <code>{SQLI_JAVA}</code>
        </pre>
        <ul>
          <li>
            Placeholders មិនអាចជំនួសឈ្មោះ table ឬ column បានទេ។ បើអ្នកប្រើជ្រើស column សម្រាប់តម្រៀប
            សូម map ជម្រើសរបស់គេទៅបញ្ជីឈ្មោះដែលអនុញ្ញាតថេរ។
          </li>
          <li>
            ORMs មានសុវត្ថិភាព រហូតដល់អ្នកបង្កើត raw query strings ជាមួយវា។ ស្វែងរកក្នុងកូដរបស់អ្នក
            នូវការភ្ជាប់ string នៅជិត <code>query</code>, <code>raw</code> និង{' '}
            <code>createNativeQuery</code>។
          </li>
          <li>
            គំនិតដូចគ្នាអនុវត្តចំពោះ shell commands៖ បញ្ជូន arguments ជា array (<code>execFile</code>,{' '}
            <code>ProcessBuilder</code>) កុំបញ្ជូនជា string តែមួយទៅ shell។
          </li>
        </ul>

        <h2>3. Injection: cross-site scripting (XSS)</h2>
        <p>
          XSS គឺជា injection ចូលក្នុងទំព័រ web។ នៅពេលអត្ថបទរបស់អ្នកប្រើត្រូវបានបញ្ចូលជា HTML
          script ណាមួយនៅខាងក្នុងនឹងដំណើរការក្នុង browser របស់អ្នកប្រើផ្សេងទៀត ជាមួយ session របស់ពួកគេ។
        </p>
        <pre>
          <code>{XSS_BAD}</code>
        </pre>
        <pre>
          <code>{XSS_GOOD}</code>
        </pre>
        <ul>
          <li>
            Templating engines (React JSX, Thymeleaf <code>th:text</code>, Handlebars{' '}
            <code>{'{{ }}'}</code>) escape ជាលំនាំដើម។ គ្រោះថ្នាក់គឺច្រកចេញពី escaping៖{' '}
            <code>innerHTML</code>, <code>dangerouslySetInnerHTML</code>, <code>th:utext</code>,{' '}
            <code>{'{{{ }}}'}</code> និង <code>v-html</code>។
          </li>
          <li>
            URLs ត្រូវការការពិនិត្យដាច់ដោយឡែក៖ link ទៅ <code>javascript:</code> ដំណើរការ script។
            អនុញ្ញាតតែ <code>http:</code> និង <code>https:</code> សម្រាប់ links ដែលអ្នកប្រើផ្តល់។
          </li>
          <li>
            Header Content-Security-Policy គឺជាខ្សែការពារទីពីរ៖ វាបញ្ឈប់ inline script ដែលត្រូវបាន inject
            មិនឱ្យដំណើរការ។ វាត្រូវបានពន្យល់នៅលើទំព័រ HTTPS និង security headers។
          </li>
        </ul>

        <h2>4. Broken access control និង IDOR</h2>
        <p>
          ប្រភេទលេខមួយ។ Bug ធម្មតាគឺ <strong>insecure direct object reference</strong> (IDOR)៖
          server ពិនិត្យថាអ្នកបាន login ប៉ុន្តែមិនពិនិត្យថា record នោះជារបស់អ្នកទេ។
        </p>
        <pre>
          <code>{IDOR_BAD}</code>
        </pre>
        <pre>
          <code>{IDOR_GOOD}</code>
        </pre>
        <pre>
          <code>{IDOR_JAVA}</code>
        </pre>
        <ul>
          <li>ពិនិត្យសិទ្ធិនៅលើ server សម្រាប់គ្រប់ request។ ការលាក់ប៊ូតុងក្នុង UI មិនមែនជា access control ទេ។</li>
          <li>បដិសេធជាលំនាំដើម៖ endpoints ថ្មីគួរតម្រូវឱ្យមានច្បាប់ច្បាស់លាស់ ទើបអាចចូលដល់បាន។</li>
          <li>Ids ចៃដន្យ (UUIDs) ធ្វើឱ្យការទាយពិបាក ប៉ុន្តែវាមិនជំនួសការពិនិត្យម្ចាស់បានទេ។</li>
          <li>
            សរសេរ test សម្រាប់ endpoint រសើបនីមួយៗ ដែល login ជាអ្នកប្រើ B ហើយសុំទិន្នន័យរបស់អ្នកប្រើ A។
            វាត្រូវតែបរាជ័យ។
          </li>
        </ul>

        <h2>5. Cross-site request forgery (CSRF)</h2>
        <p>
          បើ app របស់អ្នកប្រើ cookies សម្រាប់ sessions គេហទំព័រផ្សេងអាចធ្វើឱ្យ browser របស់អ្នកប្រើ
          ផ្ញើ request មកអ្នក ហើយ browser ភ្ជាប់ cookie ទៅជាមួយ។ CSRF បោកអ្នកប្រើដែលបាន login
          ឱ្យផ្លាស់ប្តូរអ្វីមួយដោយមិនមានបំណង។
        </p>
        <pre>
          <code>{CSRF_COOKIE}</code>
        </pre>
        <pre>
          <code>{CSRF_NOTES}</code>
        </pre>

        <h2>6. Server-side request forgery (SSRF)</h2>
        <p>
          នៅពេល server របស់អ្នកទាញយក URL ជំនួសអ្នកប្រើ (link previews, webhooks, ការនាំចូលរូបភាព)
          អ្នកប្រើអាចចង្អុលវាទៅ addresses ដែលមានតែ server របស់អ្នកអាចទៅដល់៖ services ខាងក្នុង
          admin panels និង cloud metadata endpoint ដែលផ្តល់ credentials។ ក្នុងឆ្នាំ 2025 OWASP
          ដាក់ SSRF ក្រោម Broken Access Control។
        </p>
        <pre>
          <code>{SSRF_BAD}</code>
        </pre>
        <pre>
          <code>{SSRF_GOOD}</code>
        </pre>
        <ul>
          <li>
            Allow-list នៃ hosts ខ្លាំងជាង block-list នៃ addresses ខាងក្នុងឆ្ងាយណាស់។ Block-lists
            ខកខាន IPv6, ទម្រង់ IP ជាលេខទសភាគ និងឈ្មោះ DNS ដែលចង្អុលទៅ private addresses។
          </li>
          <li>នៅលើ AWS តម្រូវ IMDSv2 ដើម្បីឱ្យ metadata service ត្រូវការ token ដែល GET ក្លែងក្លាយសាមញ្ញមិនអាចផ្តល់បាន។</li>
          <li>ដំណើរការ fetcher ជាមួយ network policy ដែលមិនអាចទៅដល់ internal ranges ទាល់តែសោះ បើ platform របស់អ្នកអនុញ្ញាត។</li>
        </ul>

        <h2>7. File uploads និងទិន្នន័យមិនគួរទុកចិត្ត</h2>
        <p>
          ឯកសារដែល upload និង objects ដែល serialized គឺជាទិន្នន័យដែលអ្នកវាយប្រហារគ្រប់គ្រងទាំងស្រុង។
          ចាត់ទុកវាដូច្នោះ៖ កំណត់ទំហំ ពិនិត្យប្រភេទ រក្សាទុកនៅកន្លែងដែលវាមិនអាចដំណើរការ ហើយកុំបំប្លែង bytes
          ត្រឡប់ទៅជា objects រស់ ដោយគ្មាន schema ថេរ។
        </p>
        <pre>
          <code>{UPLOAD_GOOD}</code>
        </pre>
        <pre>
          <code>{DESERIALIZE}</code>
        </pre>
        <ul>
          <li>បម្រើ uploads ពី domain ឬ bucket ដាច់ដោយឡែក ជាមួយ <code>Content-Disposition: attachment</code> សម្រាប់អ្វីដែលមិនមែនជារូបភាព។</li>
          <li>ស្កេនឯកសារដោយ antivirus engine បើអ្នកប្រើផ្សេងនឹងទាញយកវា។</li>
          <li>JSON និង YAML parsers ក៏អាចមិនមានសុវត្ថិភាពដែរ៖ ក្នុង YAML ប្រើ safe loaders; ក្នុង Jackson កុំបើក default typing សម្រាប់ input មិនគួរទុកចិត្ត។</li>
        </ul>

        <h2>8. Dependencies ងាយរងគ្រោះ (supply chain)</h2>
        <p>
          កូដភាគច្រើនដែលអ្នកបញ្ចេញ ត្រូវបានសរសេរដោយអ្នកដទៃ។ ចន្លោះប្រហោងដែលគេស្គាល់ក្នុង library មួយ
          គឺជាផ្លូវចូលងាយបំផុត ព្រោះ exploit ច្រើនតែមានជាសាធារណៈ។
        </p>
        <pre>
          <code>{DEPS}</code>
        </pre>
        <ul>
          <li>Commit lock file ហើយដំឡើងដោយ <code>npm ci</code> ក្នុង CI ដើម្បីឱ្យ builds ប្រើ versions ដែលអ្នកបានពិនិត្យពិតប្រាកដ។</li>
          <li>Merge security updates ឱ្យបានលឿន; ឱ្យ bot បើក pull requests។</li>
          <li>មុនបន្ថែម package សូមពិនិត្យថាវាត្រូវបានថែទាំ ប្រើយ៉ាងទូលំទូលាយ និងសរសេរឈ្មោះត្រឹមត្រូវ៖ packages ដែលមានឈ្មោះស្រដៀងដោយវាយខុស ជាការវាយប្រហារទូទៅ។</li>
          <li>Pin GitHub Actions និង container base images ទៅ version ឬ digest។</li>
        </ul>

        <h2>9. Errors ដែល fail open</h2>
        <p>
          ថ្មីក្នុងឆ្នាំ 2025៖ Mishandling of Exceptional Conditions។ កូដដែលចាប់ error ហើយបន្តដូចជាការពិនិត្យបានឆ្លង
          ឬដែលបញ្ជូន stack trace ទៅអ្នកប្រើ ផ្តល់ផ្លូវចូល ឬផែនទីនៃប្រព័ន្ធរបស់អ្នកដល់អ្នកវាយប្រហារ។
        </p>
        <pre>
          <code>{ERRORS}</code>
        </pre>
        <ul>
          <li>បើការពិនិត្យ authorization បោះ error ចម្លើយគឺ &ldquo;បដិសេធ&rdquo; មិនដែល &ldquo;អនុញ្ញាត&rdquo; ឡើយ។</li>
          <li>រុំការផ្លាស់ប្តូរច្រើនជំហានក្នុង transaction ដើម្បីកុំឱ្យការបរាជ័យពាក់កណ្តាលផ្លូវ ទុកអ្វីមួយធ្វើបានពាក់កណ្តាល។</li>
          <li>Log ព័ត៌មានលម្អិតជាមួយ request id; បង្ហាញអ្នកប្រើតែ id ប៉ុណ្ណោះ។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គ្រប់ SQL query ប្រើ placeholders; គ្មាន input អ្នកប្រើណាត្រូវបានភ្ជាប់ចូល SQL ឬ shell commands។</li>
          <li>អត្ថបទអ្នកប្រើត្រូវបានបង្ហាញជាអត្ថបទ; គ្រប់ការប្រើ <code>innerHTML</code> ឬ <code>dangerouslySetInnerHTML</code> ត្រូវបានពិនិត្យ និង sanitize។</li>
          <li>គ្រប់ endpoint ពិនិត្យម្ចាស់ ឬ role នៅលើ server ហើយមាន tests សម្រាប់អ្នកប្រើ B សុំទិន្នន័យរបស់អ្នកប្រើ A។</li>
          <li>Session cookies មាន <code>HttpOnly</code>, <code>Secure</code> និង <code>SameSite</code>; ការផ្លាស់ប្តូរ state មិនដែលកើតឡើងលើ GET។</li>
          <li>ការទាញយកពី server ប្រើ allow-list នៃ hosts ហើយមិនតាម redirects។</li>
          <li>Uploads មានដែនកំណត់ទំហំ ពិនិត្យប្រភេទ ប្តូរឈ្មោះ និងរក្សាទុកនៅក្រៅ web root។</li>
          <li>គ្មាន native deserialization នៃទិន្នន័យមិនគួរទុកចិត្ត។</li>
          <li>ការស្កេន dependencies ដំណើរការក្នុង CI ហើយ security updates ត្រូវបាន merge ភ្លាមៗ។</li>
          <li>Errors fail closed ហើយមិនដែលបញ្ជូន stack traces ទៅអ្នកប្រើ។</li>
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
