import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import learn from './apiSecurityLearn'
import { Ext } from './shared'

const BOLA_BAD = `// Vulnerable: any signed-in user can read any invoice by changing the id.
app.get('/api/invoices/:id', requireAuth, async (req, res) => {
  const invoice = await db.invoice.findUnique({ where: { id: req.params.id } })
  if (!invoice) return res.sendStatus(404)
  res.json(invoice)
})`

const BOLA_GOOD = `// Fixed: the owner is part of the query, so another user's id finds nothing.
app.get('/api/invoices/:id', requireAuth, async (req, res) => {
  const invoice = await db.invoice.findFirst({
    where: { id: req.params.id, ownerId: req.user.id },
  })
  // 404 for "not yours" as well as "does not exist": don't confirm that it exists.
  if (!invoice) return res.sendStatus(404)
  res.json(toInvoiceDto(invoice))
})`

const BOLA_SPRING = `public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByIdAndOwnerId(Long id, String ownerId);
}

@RestController
class InvoiceController {

    private final InvoiceRepository invoices;

    InvoiceController(InvoiceRepository invoices) {
        this.invoices = invoices;
    }

    @GetMapping("/api/invoices/{id}")
    InvoiceDto get(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return invoices.findByIdAndOwnerId(id, jwt.getSubject())
            .map(InvoiceDto::from)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}`

const FUNCTION_LEVEL = `// Express: put the role check on the whole admin router, not on each handler.
const requireRole = (role) => (req, res, next) =>
  req.user?.roles?.includes(role) ? next() : res.sendStatus(403)

const admin = express.Router()
admin.use(requireAuth, requireRole('admin'))
admin.delete('/users/:id', deleteUser)
admin.post('/refunds', issueRefund)
app.use('/api/admin', admin)`

const FUNCTION_LEVEL_SPRING = `// Spring Security: deny by default, then open up what is needed.
http.authorizeHttpRequests(requests -> requests
    .requestMatchers("/api/admin/**").hasRole("ADMIN")
    .requestMatchers(HttpMethod.GET, "/api/products/**").permitAll()
    .anyRequest().authenticated());

// And on the method, so a new route to the same service can't skip the check:
@PreAuthorize("hasRole('ADMIN')")
public void issueRefund(Long orderId) { ... }`

const MASS_ASSIGNMENT = `import { z } from 'zod'

// Only the fields a user may change. .strict() rejects unknown keys,
// so a body like {"displayName":"A","role":"admin"} fails instead of saving "role".
const UpdateProfile = z
  .object({
    displayName: z.string().trim().min(1).max(80),
    bio: z.string().max(500).optional(),
  })
  .strict()

app.patch('/api/me', requireAuth, async (req, res) => {
  const parsed = UpdateProfile.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' })

  const user = await db.user.update({
    where: { id: req.user.id },
    data: parsed.data,
  })
  res.json(toPublicUser(user))
})

// Output allow-list: new database columns never leak by accident.
function toPublicUser(user) {
  return { id: user.id, displayName: user.displayName, bio: user.bio }
}`

const SPRING_DTO = `// Request and response records instead of binding the JPA entity directly.
public record UpdateProfileRequest(
    @NotBlank @Size(max = 80) String displayName,
    @Size(max = 500) String bio) {}

public record PublicUser(Long id, String displayName, String bio) {
    static PublicUser from(User user) {
        return new PublicUser(user.getId(), user.getDisplayName(), user.getBio());
    }
}

@PatchMapping("/api/me")
PublicUser update(@Valid @RequestBody UpdateProfileRequest body, @AuthenticationPrincipal Jwt jwt) {
    return PublicUser.from(users.updateProfile(jwt.getSubject(), body));
}`

const SIZE_LIMITS = `// Express: cap JSON bodies (the default is 100kb; set it on purpose).
app.use(express.json({ limit: '100kb' }))

// Clamp page sizes so one request can't ask for a million rows.
const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100)

# nginx in front: reject huge bodies before they reach the app.
client_max_body_size 1m;

# Spring Boot: uploads and form posts.
spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=5MB`

const RATE_LIMIT = `import { rateLimit, ipKeyGenerator } from 'express-rate-limit'
import { RedisStore } from 'rate-limit-redis'

// Limit per API client, not just per IP: many users share one IP,
// and one attacker can use many IPs.
const perClient = rateLimit({
  windowMs: 60_000,
  limit: (req) => (req.user?.plan === 'pro' ? 600 : 60),
  keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  store: new RedisStore({ sendCommand: (...args) => redis.sendCommand(args) }),
})

app.use('/api', requireAuth, perClient)`

const JWT_VERIFY = `import { createRemoteJWKSet, jwtVerify } from 'jose'

const JWKS = createRemoteJWKSet(
  new URL('https://auth.example.com/.well-known/jwks.json'),
)

export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ')
  if (scheme !== 'Bearer' || !token) return res.sendStatus(401)

  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: 'https://auth.example.com/',   // who must have signed it
      audience: 'https://api.example.com',   // it must be meant for this API
      algorithms: ['RS256'],                 // never accept "none" or a surprise HS256
      clockTolerance: 30,                    // seconds of clock skew; exp is always checked
    })
    req.user = {
      id: payload.sub,
      scopes: String(payload.scope ?? '').split(' ').filter(Boolean),
    }
    next()
  } catch {
    res.sendStatus(401)
  }
}

export const requireScope = (scope) => (req, res, next) =>
  req.user.scopes.includes(scope) ? next() : res.sendStatus(403)

app.post('/api/orders', requireAuth, requireScope('orders:write'), createOrder)`

const JWT_SPRING = `# Spring Boot resource server: issuer and audience are checked for you.
spring.security.oauth2.resourceserver.jwt.issuer-uri=https://auth.example.com/
spring.security.oauth2.resourceserver.jwt.audiences=https://api.example.com

// Scopes become SCOPE_ authorities:
.requestMatchers(HttpMethod.POST, "/api/orders").hasAuthority("SCOPE_orders:write")`

const CORS_BAD = `// WRONG: reflects any Origin and allows cookies.
// Any website the user visits can now call your API as them and read the answer.
app.use(cors({ origin: true, credentials: true }))`

const CORS_GOOD = `import cors from 'cors'

const allowedOrigins = new Set([
  'https://app.example.com',
  'https://admin.example.com',
])

app.use('/api', cors({
  origin(origin, callback) {
    // No Origin header: a same-origin or non-browser request. CORS does not apply,
    // so authentication still has to stop anything that shouldn't get through.
    if (!origin || allowedOrigins.has(origin)) return callback(null, true)
    callback(null, false)
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  maxAge: 600,
}))`

const CORS_SPRING = `@Bean
CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(List.of("https://app.example.com", "https://admin.example.com"));
    config.setAllowedMethods(List.of("GET", "POST", "PATCH", "DELETE"));
    config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    config.setAllowCredentials(true);
    config.setMaxAge(600L);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/api/**", config);
    return source;
}

// and in the SecurityFilterChain:
http.cors(Customizer.withDefaults());`

const GRAPHQL_APOLLO = `import { ApolloServer } from '@apollo/server'
import depthLimit from 'graphql-depth-limit'

const server = new ApolloServer({
  typeDefs,
  resolvers,
  // Reject queries nested deeper than 8 levels before any resolver runs.
  validationRules: [depthLimit(8)],
  // Apollo already turns this off when NODE_ENV=production; being explicit documents it.
  introspection: process.env.NODE_ENV !== 'production',
})`

const GRAPHQL_SPRING = `// Spring for GraphQL picks up graphql-java Instrumentation beans automatically.
@Bean
MaxQueryDepthInstrumentation maxQueryDepth() {
    return new MaxQueryDepthInstrumentation(10);
}

@Bean
MaxQueryComplexityInstrumentation maxQueryComplexity() {
    return new MaxQueryComplexityInstrumentation(200);
}

# application.properties
spring.graphql.schema.introspection.enabled=false`

const WEBHOOK = `import crypto from 'node:crypto'
import express from 'express'

const SECRET = process.env.WEBHOOK_SECRET
const TOLERANCE_SECONDS = 300

// The raw body is required: re-serialised JSON won't match the signature byte for byte.
app.post(
  '/webhooks/billing',
  express.raw({ type: 'application/json', limit: '1mb' }),
  async (req, res) => {
    const timestamp = req.get('x-webhook-timestamp') ?? ''
    const signature = req.get('x-webhook-signature') ?? ''

    // 1. Reject old or missing timestamps, so a captured request can't be replayed later.
    const age = Math.abs(Date.now() / 1000 - Number(timestamp))
    if (!timestamp || !Number.isFinite(age) || age > TOLERANCE_SECONDS) {
      return res.sendStatus(400)
    }

    // 2. Recompute the signature over "timestamp.body".
    const expected = crypto
      .createHmac('sha256', SECRET)
      .update(timestamp + '.')
      .update(req.body)
      .digest()

    // 3. Compare in constant time; === leaks how many bytes matched.
    const received = Buffer.from(signature, 'hex')
    if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) {
      return res.sendStatus(401)
    }

    // 4. A valid event can still arrive twice: store and skip ids already handled.
    const event = JSON.parse(req.body.toString('utf8'))
    if (await alreadyProcessed(event.id)) return res.sendStatus(204)

    await handleEvent(event)
    res.sendStatus(204)
  },
)`

const ERRORS = `// Express: the last middleware. Log the details, return only an id.
app.use((err, req, res, next) => {
  const requestId = crypto.randomUUID()
  logger.error({ err, requestId, method: req.method, path: req.path }, 'unhandled error')
  res.status(500).json({ error: 'internal_error', requestId })
})

# Spring Boot: these are the defaults, keep them that way in production.
server.error.include-stacktrace=never
server.error.include-message=never
# RFC 9457 problem details for errors raised by Spring MVC
spring.mvc.problemdetails.enabled=true`

const DEPRECATION = `HTTP/1.1 200 OK
Content-Type: application/json
Deprecation: @1798761600
Sunset: Thu, 01 Jul 2027 00:00:00 GMT
Link: <https://api.example.com/v2/orders>; rel="successor-version"`

const LOG_LINE = `{"time":"2026-12-08T09:14:03Z","level":"warn","event":"authz_denied",
 "requestId":"6f1c...","userId":"u_1842","clientId":"mobile-app",
 "method":"GET","route":"/api/invoices/:id","objectId":"inv_9931","status":404}`

const OWASP = 'https://owasp.org/API-Security/editions/2023/en'
const CS = 'https://cheatsheetseries.owasp.org/cheatsheets'

const references = [
  { href: `${OWASP}/0x11-t10/`, en: 'OWASP API Security Top 10 (2023)', km: 'OWASP API Security Top 10 (2023)' },
  { href: `${CS}/REST_Security_Cheat_Sheet.html`, en: 'OWASP REST Security Cheat Sheet', km: 'OWASP REST Security Cheat Sheet' },
  { href: `${CS}/Authorization_Cheat_Sheet.html`, en: 'OWASP Authorization Cheat Sheet', km: 'OWASP Authorization Cheat Sheet' },
  { href: `${CS}/Mass_Assignment_Cheat_Sheet.html`, en: 'OWASP Mass Assignment Cheat Sheet', km: 'OWASP Mass Assignment Cheat Sheet' },
  { href: `${CS}/GraphQL_Cheat_Sheet.html`, en: 'OWASP GraphQL Cheat Sheet', km: 'OWASP GraphQL Cheat Sheet' },
  { href: `${CS}/JSON_Web_Token_for_Java_Cheat_Sheet.html`, en: 'OWASP JSON Web Token Cheat Sheet', km: 'OWASP JSON Web Token Cheat Sheet' },
  { href: 'https://www.rfc-editor.org/rfc/rfc8725.html', en: 'RFC 8725: JSON Web Token Best Current Practices', km: 'RFC 8725: ការអនុវត្តល្អបំផុតសម្រាប់ JSON Web Token' },
  { href: 'https://www.rfc-editor.org/rfc/rfc9700.html', en: 'RFC 9700: Best Current Practice for OAuth 2.0 Security', km: 'RFC 9700: ការអនុវត្តល្អបំផុតសម្រាប់សុវត្ថិភាព OAuth 2.0' },
  { href: 'https://www.rfc-editor.org/rfc/rfc9745.html', en: 'RFC 9745: the Deprecation header', km: 'RFC 9745: header Deprecation' },
  { href: 'https://www.rfc-editor.org/rfc/rfc8594.html', en: 'RFC 8594: the Sunset header', km: 'RFC 8594: header Sunset' },
  { href: 'https://github.com/panva/jose', en: 'jose (JWT library for JavaScript)', km: 'jose (library JWT សម្រាប់ JavaScript)' },
  { href: 'https://zod.dev/', en: 'Zod documentation', km: 'ឯកសារ Zod' },
  { href: 'https://express-rate-limit.mintlify.app/reference/configuration', en: 'express-rate-limit configuration', km: 'ការកំណត់ express-rate-limit' },
  { href: 'https://expressjs.com/en/resources/middleware/cors.html', en: 'Express cors middleware', km: 'Express cors middleware' },
  { href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS', en: 'MDN: Cross-Origin Resource Sharing (CORS)', km: 'MDN: Cross-Origin Resource Sharing (CORS)' },
  { href: 'https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html', en: 'Spring Security: OAuth 2.0 resource server with JWT', km: 'Spring Security: OAuth 2.0 resource server ជាមួយ JWT' },
  { href: 'https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html', en: 'Spring Security: CORS', km: 'Spring Security: CORS' },
  { href: 'https://www.apollographql.com/docs/apollo-server/api/apollo-server', en: 'Apollo Server API (introspection, validationRules)', km: 'Apollo Server API (introspection, validationRules)' },
  { href: 'https://docs.stripe.com/webhooks#verify-events', en: 'Stripe: verifying webhook signatures (a worked example)', km: 'Stripe: ការផ្ទៀងផ្ទាត់ signature របស់ webhook (ឧទាហរណ៍ជាក់ស្តែង)' },
]

export const apiSecurityDoc: Doc = {
  id: 'doc-security-api',
  slug: 'security-api',
  title: {
    en: 'API Security',
    km: 'សុវត្ថិភាព API',
  },
  categoryId: 'security-advanced',
  body: {
    en: (
      <>
        <p className="doc__lede">
          An API has no screens to hide things behind. Every endpoint, every
          field and every id is reachable by anyone who reads your traffic or
          your mobile app, and attackers call it directly with whatever values
          they like. This page follows the OWASP API Security Top 10 and shows,
          in Express and Spring Boot, the checks that stop the most common API
          breaches: per-object authorization, strict input and output shapes,
          token validation, CORS, GraphQL limits, signed webhooks and careful
          errors.
        </p>

        {learn.en.top}

        <div className="doc__note">
          Most real API breaches are not clever. They are an endpoint that
          returns another user&apos;s record when you change the id in the URL.
          If you only fix one thing after reading this page, make it section 2.
        </div>

        <h2>1. The OWASP API Security Top 10</h2>
        <p>
          The current edition is from 2023. It differs from the general web
          Top 10 (see{' '}
          <Link to="/docs/security-web-vulnerabilities">
            Common Web Vulnerabilities
          </Link>
          ) because APIs fail in their own ways: they expose objects and
          properties directly, and they are built to be called by programs.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Risk</th>
                <th>What goes wrong</th>
                <th>Main defense</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>API1:2023 Broken Object Level Authorization</td>
                <td>Changing an id returns someone else&apos;s data</td>
                <td>Check ownership on every object access (section 2)</td>
              </tr>
              <tr>
                <td>API2:2023 Broken Authentication</td>
                <td>Weak login, unchecked tokens, no brute-force protection</td>
                <td>Proven libraries, full token validation (section 6)</td>
              </tr>
              <tr>
                <td>API3:2023 Broken Object Property Level Authorization</td>
                <td>
                  Responses leak fields, or requests can set fields they
                  shouldn&apos;t (mass assignment)
                </td>
                <td>Allow-listed input and output shapes (section 4)</td>
              </tr>
              <tr>
                <td>API4:2023 Unrestricted Resource Consumption</td>
                <td>Huge bodies, page sizes or request rates exhaust servers or budgets</td>
                <td>Size limits, pagination caps, per-client rate limits (section 5)</td>
              </tr>
              <tr>
                <td>API5:2023 Broken Function Level Authorization</td>
                <td>Ordinary users can call admin endpoints</td>
                <td>Deny by default, role checks on routes and methods (section 3)</td>
              </tr>
              <tr>
                <td>API6:2023 Unrestricted Access to Sensitive Business Flows</td>
                <td>Bots buy all the stock, spam sign-ups or abuse referrals</td>
                <td>Per-flow limits, bot detection, human checks where it matters</td>
              </tr>
              <tr>
                <td>API7:2023 Server Side Request Forgery</td>
                <td>The API fetches a URL the caller chose, reaching internal services</td>
                <td>Host allow-lists, no internal network access from fetchers</td>
              </tr>
              <tr>
                <td>API8:2023 Security Misconfiguration</td>
                <td>Open CORS, verbose errors, missing TLS, debug endpoints left on</td>
                <td>Hardened defaults, reviewed config (sections 7 and 10)</td>
              </tr>
              <tr>
                <td>API9:2023 Improper Inventory Management</td>
                <td>Forgotten old versions and test hosts stay reachable</td>
                <td>A maintained inventory and real retirement (section 11)</td>
              </tr>
              <tr>
                <td>API10:2023 Unsafe Consumption of APIs</td>
                <td>Data from third-party APIs is trusted blindly</td>
                <td>Validate partner responses like user input; TLS and timeouts</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. Object-level authorization (BOLA)</h2>
        <p>
          Authentication tells you <em>who</em> is calling. It says nothing
          about whether they may touch <em>this</em> invoice. The bug looks
          like this:
        </p>
        <pre>
          <code>{BOLA_BAD}</code>
        </pre>
        <p>
          The fix is to make the owner part of the lookup itself, so a forgotten
          check can&apos;t happen later in the handler:
        </p>
        <pre>
          <code>{BOLA_GOOD}</code>
        </pre>
        <p>The same pattern in Spring Data:</p>
        <pre>
          <code>{BOLA_SPRING}</code>
        </pre>
        <ul>
          <li>
            Random ids (UUIDs) make guessing harder, but they are not
            authorization. Ids leak through logs, links and shared screenshots.
          </li>
          <li>
            Apply the check to every verb: reading, updating, deleting, and
            nested routes such as <code>/api/invoices/:id/pdf</code>.
          </li>
          <li>
            For shared objects (teams, organisations), check membership the
            same way: <code>where: {'{'} id, team: {'{'} members: {'{'} some: {'{'} userId {'}'} {'}'} {'}'} {'}'}</code>.
          </li>
          <li>
            Write a test for every endpoint where user A requests user B&apos;s
            object and expects 404.
          </li>
        </ul>

        <h2>3. Function-level authorization</h2>
        <p>
          The admin panel may hide the &ldquo;refund&rdquo; button from normal
          users, but the endpoint behind it is still there. Put role checks on
          the server, at a level where a new route can&apos;t forget them:
        </p>
        <pre>
          <code>{FUNCTION_LEVEL}</code>
        </pre>
        <pre>
          <code>{FUNCTION_LEVEL_SPRING}</code>
        </pre>
        <p>
          Deny by default: anything you didn&apos;t explicitly open needs
          authentication, and admin paths need the admin role. Don&apos;t rely
          on unguessable URLs like <code>/api/internal-x7f2/refund</code>.
        </p>

        <h2>4. Mass assignment and excessive data exposure</h2>
        <p>
          Two mirror-image bugs come from passing whole objects through. On the
          way in, binding the request body straight to a database model lets a
          caller set <code>role</code>, <code>isVerified</code> or{' '}
          <code>balance</code>. On the way out, returning the database row
          sends password hashes, internal flags and other people&apos;s email
          addresses, and the front end simply doesn&apos;t display them. Use an
          explicit schema in both directions:
        </p>
        <pre>
          <code>{MASS_ASSIGNMENT}</code>
        </pre>
        <p>In Spring, use records for requests and responses rather than entities:</p>
        <pre>
          <code>{SPRING_DTO}</code>
        </pre>

        <h2>5. Input limits and rate limiting</h2>
        <p>
          Validate type, length and range for every input, and limit how much
          work one request can cause:
        </p>
        <pre>
          <code>{SIZE_LIMITS}</code>
        </pre>
        <p>
          Then limit how many requests each client can make. For APIs, key the
          limit on the authenticated user or API key, with the IP address only
          as a fallback for anonymous traffic. A shared store such as Redis
          keeps the count correct across several instances:
        </p>
        <pre>
          <code>{RATE_LIMIT}</code>
        </pre>
        <p>
          Give expensive operations (search, exports, sending email, password
          reset) their own tighter limits. Network-level flood protection is
          covered in{' '}
          <Link to="/docs/ddos-mitigation">Mitigating DDoS Attacks</Link>.
        </p>

        <h2>6. API keys, OAuth 2.0 tokens and JWT validation</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>API key</th>
                <th>OAuth 2.0 access token</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Identifies</td>
                <td>A project or server</td>
                <td>A user (or client) and what they agreed to</td>
              </tr>
              <tr>
                <td>Lifetime</td>
                <td>Long; rotate by hand</td>
                <td>Minutes; refreshed automatically</td>
              </tr>
              <tr>
                <td>Permissions</td>
                <td>Whatever the key was created with</td>
                <td>Scopes, such as <code>orders:read</code></td>
              </tr>
              <tr>
                <td>Use for</td>
                <td>Server-to-server calls you control</td>
                <td>Anything acting on behalf of a user</td>
              </tr>
              <tr>
                <td>Never</td>
                <td>Ship it inside a mobile or browser app</td>
                <td>Accept it without checking signature, issuer, audience and expiry</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Store API keys hashed (like passwords), show them once, let users
          create several and revoke each one. For user access, use an OAuth
          2.0 / OpenID Connect provider with the authorization code flow and
          PKCE, then validate every access token completely:
        </p>
        <pre>
          <code>{JWT_VERIFY}</code>
        </pre>
        <p>In Spring Boot, the resource server does the same from two properties:</p>
        <pre>
          <code>{JWT_SPRING}</code>
        </pre>
        <ul>
          <li>
            The <code>algorithms</code> allow-list blocks tokens signed with{' '}
            <code>none</code>, and the old trick of signing with HS256 using
            the public key as the secret.
          </li>
          <li>
            Checking <code>audience</code> stops a token issued for another
            API of the same provider from working on yours.
          </li>
          <li>
            Don&apos;t put sensitive data in a JWT payload. It is signed, not
            encrypted: anyone can decode it.
          </li>
        </ul>

        <h2>7. CORS done right</h2>
        <p>
          CORS decides which <em>websites</em> may read your API&apos;s
          responses from a user&apos;s browser. It is not an authentication
          system: curl, servers and mobile apps ignore it completely. The
          dangerous mistake is reflecting any origin while allowing credentials:
        </p>
        <pre>
          <code>{CORS_BAD}</code>
        </pre>
        <p>Use an explicit list of exact origins instead:</p>
        <pre>
          <code>{CORS_GOOD}</code>
        </pre>
        <pre>
          <code>{CORS_SPRING}</code>
        </pre>
        <ul>
          <li>
            Compare whole origins. Checks like{' '}
            <code>origin.endsWith(&apos;example.com&apos;)</code> also match{' '}
            <code>evil-example.com</code>.
          </li>
          <li>
            Never allow <code>null</code> as an origin; sandboxed iframes and
            local files send it.
          </li>
          <li>
            A public, read-only API with no cookies can safely use{' '}
            <code>Access-Control-Allow-Origin: *</code>. Browsers never send
            credentials with a wildcard.
          </li>
        </ul>

        <h2>8. GraphQL</h2>
        <p>
          One GraphQL endpoint can run arbitrarily large queries, so limits
          that REST gets from separate URLs have to be added explicitly:
        </p>
        <ul>
          <li>
            <strong>Depth and complexity limits</strong>, so nested queries
            like <code>{'author { posts { author { posts ... } } }'}</code>{' '}
            are rejected before they run.
          </li>
          <li>
            <strong>Pagination caps</strong> on every list field, the same as
            REST.
          </li>
          <li>
            <strong>Authorization in resolvers or the data layer</strong>, not
            only at the endpoint. Every field that returns an object needs the
            section 2 check.
          </li>
          <li>
            <strong>Introspection.</strong> Turning it off in production hides
            the schema from casual browsing, but your web and mobile clients
            reveal most of it anyway. Treat it as tidiness, not protection.
          </li>
          <li>
            <strong>Persisted queries</strong> (an allow-list of the queries
            your own clients send) are the strongest control for a private API:
            the server simply refuses any query it hasn&apos;t seen before.
          </li>
          <li>
            Limit batching and aliases, which let one request repeat an
            operation hundreds of times (for example, many login attempts).
          </li>
        </ul>
        <pre>
          <code>{GRAPHQL_APOLLO}</code>
        </pre>
        <pre>
          <code>{GRAPHQL_SPRING}</code>
        </pre>

        <h2>9. Webhooks</h2>
        <p>
          A webhook endpoint is a public URL that anyone can POST to, so it
          must prove each request came from the sender. Most providers sign the
          raw body with HMAC-SHA256 and a shared secret, and include a
          timestamp. Use the provider&apos;s SDK when it has one (Stripe&apos;s{' '}
          <code>constructEvent</code>, for example). Otherwise verify it
          yourself, adapting the header names and signed string to the
          provider&apos;s documentation:
        </p>
        <pre>
          <code>{WEBHOOK}</code>
        </pre>
        <p>
          When you <em>send</em> webhooks, do the reverse: sign every request,
          include a timestamp and an event id, and let customers rotate their
          secret. Your sender is also an SSRF risk, since customers choose the
          URL: block private and internal addresses.
        </p>

        <h2>10. Errors that don&apos;t leak</h2>
        <p>
          Stack traces, SQL errors and framework versions tell an attacker
          exactly what to try next. Log the detail, return a generic message
          and a request id that support can look up:
        </p>
        <pre>
          <code>{ERRORS}</code>
        </pre>
        <p>
          Be consistent with status codes: 401 when there is no valid
          credential, 403 when the caller is known but not allowed, and 404
          when an object isn&apos;t theirs (see section 2). Make login and
          password-reset responses identical whether or not the account exists.
        </p>

        <h2>11. Inventory and retiring old versions</h2>
        <p>
          Attackers love <code>/v1</code>, <code>staging-api</code> and{' '}
          <code>/api/debug</code>: old endpoints that missed every later fix.
        </p>
        <ul>
          <li>
            Keep an OpenAPI description for every API and generate it from
            code, so it can&apos;t drift. Anything not in it shouldn&apos;t be
            reachable.
          </li>
          <li>
            Give each API an owner, and list which environments are public.
            Staging and test hosts should not be on the open internet with real
            data.
          </li>
          <li>
            Announce retirement in the responses themselves with the{' '}
            <code>Deprecation</code> (RFC 9745) and <code>Sunset</code> (RFC
            8594) headers, then actually switch the old version off on the
            date.
          </li>
        </ul>
        <pre>
          <code>{DEPRECATION}</code>
        </pre>

        <h2>12. Logging and monitoring</h2>
        <p>
          You can&apos;t respond to abuse you can&apos;t see. Log security
          events in a structured form: failed logins, denied authorization, rate
          limit hits, validation failures and admin actions, each with the user,
          client, route and request id.
        </p>
        <pre>
          <code>{LOG_LINE}</code>
        </pre>
        <ul>
          <li>
            Never log tokens, API keys, passwords or full request bodies. See{' '}
            <Link to="/docs/security-secrets">Managing Secrets and API Keys</Link>{' '}
            for redaction.
          </li>
          <li>
            Alert on patterns: one user getting many 404s on sequential ids
            (someone probing for BOLA), a spike in 401s, or one key suddenly
            calling endpoints it never used.
          </li>
        </ul>

        {learn.en.bottom}

        <h2>Checklist</h2>
        <ul>
          <li>Every object lookup includes the caller&apos;s ownership or membership, with a test for user A requesting user B&apos;s object.</li>
          <li>Admin and internal routes are protected at the router or filter-chain level and again on the service method.</li>
          <li>Request bodies are validated against strict schemas, and responses use explicit DTOs.</li>
          <li>Body sizes, page sizes and per-client request rates are limited, with tighter limits on expensive actions.</li>
          <li>Access tokens are checked for signature, issuer, audience, expiry and an allowed algorithm; scopes are enforced.</li>
          <li>API keys are stored hashed, revocable, and never shipped in client apps.</li>
          <li>CORS uses an exact allow-list of origins and never reflects the Origin header with credentials.</li>
          <li>GraphQL has depth, complexity and pagination limits, and authorization inside resolvers.</li>
          <li>Webhooks are verified with HMAC over the raw body, a constant-time compare, a timestamp window and dedupe by event id.</li>
          <li>Errors return a generic message and request id; stack traces never reach clients.</li>
          <li>An up-to-date OpenAPI inventory exists, and old versions are retired on schedule.</li>
          <li>Security events are logged without secrets, and probing patterns raise alerts.</li>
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
          API គ្មានអេក្រង់សម្រាប់លាក់អ្វីនោះទេ។ គ្រប់ endpoint គ្រប់ field និងគ្រប់ id
          អាចចូលដល់បានដោយនរណាក៏ដោយដែលអាន traffic ឬ mobile app របស់អ្នក ហើយអ្នកវាយប្រហារហៅវាដោយផ្ទាល់
          ជាមួយតម្លៃណាក៏ដោយតាមចិត្ត។ ទំព័រនេះធ្វើតាម OWASP API Security Top 10 ហើយបង្ហាញ
          ក្នុង Express និង Spring Boot នូវការត្រួតពិនិត្យដែលបញ្ឈប់ការលេចធ្លាយ API ទូទៅបំផុត៖
          authorization តាម object, រូបរាង input និង output ដ៏តឹងរ៉ឹង, ការផ្ទៀងផ្ទាត់ token, CORS,
          ដែនកំណត់ GraphQL, webhooks ដែលមាន signature និង errors ដែលប្រុងប្រយ័ត្ន។
        </p>

        {learn.km.top}

        <div className="doc__note">
          ការលេចធ្លាយ API ពិតភាគច្រើនមិនមែនជារឿងឆ្លាតវៃទេ។ វាគឺជា endpoint
          ដែលបញ្ជូនកំណត់ត្រារបស់ user ផ្សេងមកវិញ នៅពេលអ្នកប្តូរ id ក្នុង URL។
          បើអ្នកជួសជុលបានតែរឿងមួយក្រោយពីអានទំព័រនេះ សូមជួសជុលផ្នែកទី 2។
        </div>

        <h2>1. OWASP API Security Top 10</h2>
        <p>
          Edition បច្ចុប្បន្នគឺឆ្នាំ 2023។ វាខុសពី web Top 10 ទូទៅ (មើល{' '}
          <Link to="/docs/security-web-vulnerabilities">
            ភាពងាយរងគ្រោះទូទៅរបស់ Web
          </Link>
          ) ព្រោះ APIs បរាជ័យតាមរបៀបរបស់វាផ្ទាល់៖ វាបង្ហាញ objects និង properties ដោយផ្ទាល់
          ហើយវាត្រូវបានបង្កើតឡើងដើម្បីឱ្យកម្មវិធីហៅ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ហានិភ័យ</th>
                <th>អ្វីដែលខុស</th>
                <th>ការការពារចម្បង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>API1:2023 Broken Object Level Authorization</td>
                <td>ការប្តូរ id បញ្ជូនទិន្នន័យរបស់អ្នកដទៃមកវិញ</td>
                <td>ពិនិត្យកម្មសិទ្ធិរាល់ពេលចូលប្រើ object (ផ្នែកទី 2)</td>
              </tr>
              <tr>
                <td>API2:2023 Broken Authentication</td>
                <td>Login ខ្សោយ, tokens មិនត្រូវបានពិនិត្យ, គ្មានការការពារ brute-force</td>
                <td>Libraries ដែលបានបញ្ជាក់, ការផ្ទៀងផ្ទាត់ token ពេញលេញ (ផ្នែកទី 6)</td>
              </tr>
              <tr>
                <td>API3:2023 Broken Object Property Level Authorization</td>
                <td>
                  Responses លេចធ្លាយ fields ឬ requests អាចកំណត់ fields ដែលមិនគួរ (mass assignment)
                </td>
                <td>រូបរាង input និង output តាម allow-list (ផ្នែកទី 4)</td>
              </tr>
              <tr>
                <td>API4:2023 Unrestricted Resource Consumption</td>
                <td>Body ធំៗ, ទំហំទំព័រ ឬអត្រា request ធ្វើឱ្យ servers ឬថវិកាអស់</td>
                <td>ដែនកំណត់ទំហំ, កំណត់ pagination, rate limits តាម client (ផ្នែកទី 5)</td>
              </tr>
              <tr>
                <td>API5:2023 Broken Function Level Authorization</td>
                <td>Users ធម្មតាអាចហៅ admin endpoints</td>
                <td>បដិសេធជាលំនាំដើម, ពិនិត្យ role លើ routes និង methods (ផ្នែកទី 3)</td>
              </tr>
              <tr>
                <td>API6:2023 Unrestricted Access to Sensitive Business Flows</td>
                <td>Bots ទិញស្តុកទាំងអស់, spam ការចុះឈ្មោះ ឬរំលោភ referrals</td>
                <td>ដែនកំណត់តាម flow, ការរកឃើញ bot, ការពិនិត្យមនុស្សនៅកន្លែងសំខាន់</td>
              </tr>
              <tr>
                <td>API7:2023 Server Side Request Forgery</td>
                <td>API ទាញយក URL ដែលអ្នកហៅជ្រើស ហើយទៅដល់ services ខាងក្នុង</td>
                <td>Host allow-lists, គ្មានការចូលបណ្តាញខាងក្នុងពី fetchers</td>
              </tr>
              <tr>
                <td>API8:2023 Security Misconfiguration</td>
                <td>CORS បើកចំហ, errors លម្អិតពេក, ខ្វះ TLS, debug endpoints នៅបើក</td>
                <td>លំនាំដើមដែលពង្រឹង, config ដែលបានពិនិត្យ (ផ្នែកទី 7 និង 10)</td>
              </tr>
              <tr>
                <td>API9:2023 Improper Inventory Management</td>
                <td>Versions ចាស់ៗ និង test hosts ដែលភ្លេច នៅតែចូលដល់បាន</td>
                <td>បញ្ជី inventory ដែលថែទាំ និងការបញ្ឈប់ពិតប្រាកដ (ផ្នែកទី 11)</td>
              </tr>
              <tr>
                <td>API10:2023 Unsafe Consumption of APIs</td>
                <td>ទិន្នន័យពី third-party APIs ត្រូវបានទុកចិត្តដោយងងឹតងងល់</td>
                <td>ផ្ទៀងផ្ទាត់ responses របស់ដៃគូដូច user input; TLS និង timeouts</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. Authorization កម្រិត object (BOLA)</h2>
        <p>
          Authentication ប្រាប់អ្នកថា <em>នរណា</em> កំពុងហៅ។ វាមិននិយាយអ្វីទាល់តែសោះ
          ថាតើពួកគេអាចប៉ះ invoice <em>នេះ</em> បានឬអត់។ Bug មើលទៅដូចនេះ៖
        </p>
        <pre>
          <code>{BOLA_BAD}</code>
        </pre>
        <p>
          ការជួសជុលគឺធ្វើឱ្យម្ចាស់ក្លាយជាផ្នែកមួយនៃការស្វែងរកខ្លួនឯង ដូច្នេះការភ្លេចពិនិត្យ
          មិនអាចកើតឡើងនៅពេលក្រោយក្នុង handler បានទេ៖
        </p>
        <pre>
          <code>{BOLA_GOOD}</code>
        </pre>
        <p>លំនាំដូចគ្នាក្នុង Spring Data៖</p>
        <pre>
          <code>{BOLA_SPRING}</code>
        </pre>
        <ul>
          <li>
            Ids ចៃដន្យ (UUIDs) ធ្វើឱ្យការទាយពិបាកជាងមុន ប៉ុន្តែវាមិនមែនជា authorization ទេ។
            Ids លេចធ្លាយតាម logs, links និងរូបថតអេក្រង់ដែលចែករំលែក។
          </li>
          <li>
            អនុវត្តការពិនិត្យលើគ្រប់ verb៖ ការអាន ការកែ ការលុប និង routes ជាប់គ្នា
            ដូចជា <code>/api/invoices/:id/pdf</code>។
          </li>
          <li>
            សម្រាប់ objects ដែលចែករំលែក (ក្រុម អង្គការ) ពិនិត្យសមាជិកភាពតាមរបៀបដដែល៖{' '}
            <code>where: {'{'} id, team: {'{'} members: {'{'} some: {'{'} userId {'}'} {'}'} {'}'} {'}'}</code>។
          </li>
          <li>
            សរសេរ test សម្រាប់គ្រប់ endpoint ដែល user A ស្នើ object របស់ user B ហើយរំពឹង 404។
          </li>
        </ul>

        <h2>3. Authorization កម្រិត function</h2>
        <p>
          Admin panel អាចលាក់ប៊ូតុង &ldquo;refund&rdquo; ពី users ធម្មតា ប៉ុន្តែ endpoint
          នៅពីក្រោយវានៅតែមាន។ ដាក់ការពិនិត្យ role នៅលើ server នៅកម្រិតដែល route ថ្មីមិនអាចភ្លេចវាបាន៖
        </p>
        <pre>
          <code>{FUNCTION_LEVEL}</code>
        </pre>
        <pre>
          <code>{FUNCTION_LEVEL_SPRING}</code>
        </pre>
        <p>
          បដិសេធជាលំនាំដើម៖ អ្វីដែលអ្នកមិនបានបើកដោយច្បាស់ ត្រូវការ authentication
          ហើយ admin paths ត្រូវការ role admin។ កុំពឹងលើ URLs ដែលទាយមិនកើតដូចជា{' '}
          <code>/api/internal-x7f2/refund</code>។
        </p>

        <h2>4. Mass assignment និងការបង្ហាញទិន្នន័យហួសហេតុ</h2>
        <p>
          Bugs ពីរដែលជាកញ្ចក់ឆ្លុះគ្នា កើតចេញពីការបញ្ជូន objects ទាំងមូល។ ពេលចូល ការភ្ជាប់
          request body ដោយផ្ទាល់ទៅ database model អនុញ្ញាតឱ្យអ្នកហៅកំណត់ <code>role</code>,{' '}
          <code>isVerified</code> ឬ <code>balance</code>។ ពេលចេញ ការបញ្ជូន row ពី database
          ផ្ញើ password hashes, flags ខាងក្នុង និង email របស់អ្នកដទៃ ហើយ front end
          គ្រាន់តែមិនបង្ហាញវាប៉ុណ្ណោះ។ ប្រើ schema ច្បាស់លាស់ទាំងពីរទិស៖
        </p>
        <pre>
          <code>{MASS_ASSIGNMENT}</code>
        </pre>
        <p>ក្នុង Spring ប្រើ records សម្រាប់ requests និង responses ជំនួសឱ្យ entities៖</p>
        <pre>
          <code>{SPRING_DTO}</code>
        </pre>

        <h2>5. ដែនកំណត់ input និង rate limiting</h2>
        <p>
          ផ្ទៀងផ្ទាត់ប្រភេទ ប្រវែង និងចន្លោះតម្លៃសម្រាប់គ្រប់ input ហើយកំណត់ថាតើ request មួយ
          អាចបង្កការងារបានប៉ុន្មាន៖
        </p>
        <pre>
          <code>{SIZE_LIMITS}</code>
        </pre>
        <p>
          បន្ទាប់មកកំណត់ចំនួន requests ដែល client នីមួយៗអាចធ្វើបាន។ សម្រាប់ APIs សូមកំណត់ដែន
          តាម user ឬ API key ដែលបាន authenticate ហើយប្រើ IP address តែជាជម្រើសបម្រុង
          សម្រាប់ traffic អនាមិកប៉ុណ្ណោះ។ Store រួមដូចជា Redis រក្សាចំនួនឱ្យត្រឹមត្រូវ
          ឆ្លងកាត់ instances ច្រើន៖
        </p>
        <pre>
          <code>{RATE_LIMIT}</code>
        </pre>
        <p>
          ផ្តល់ដែនកំណត់តឹងជាងមុនដាច់ដោយឡែកសម្រាប់ប្រតិបត្តិការថ្លៃៗ (ស្វែងរក, exports,
          ផ្ញើ email, កំណត់ password ឡើងវិញ)។ ការការពារការជន់លិចកម្រិតបណ្តាញត្រូវបានពន្យល់ក្នុង{' '}
          <Link to="/docs/ddos-mitigation">ការកាត់បន្ថយការវាយប្រហារ DDoS</Link>។
        </p>

        <h2>6. API keys, OAuth 2.0 tokens និងការផ្ទៀងផ្ទាត់ JWT</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>API key</th>
                <th>OAuth 2.0 access token</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>សម្គាល់</td>
                <td>Project ឬ server មួយ</td>
                <td>User (ឬ client) និងអ្វីដែលពួកគេបានយល់ព្រម</td>
              </tr>
              <tr>
                <td>អាយុកាល</td>
                <td>វែង; rotate ដោយដៃ</td>
                <td>ប៉ុន្មាននាទី; refresh ដោយស្វ័យប្រវត្តិ</td>
              </tr>
              <tr>
                <td>សិទ្ធិ</td>
                <td>អ្វីក៏ដោយដែល key ត្រូវបានបង្កើតជាមួយ</td>
                <td>Scopes ដូចជា <code>orders:read</code></td>
              </tr>
              <tr>
                <td>ប្រើសម្រាប់</td>
                <td>ការហៅពី server ទៅ server ដែលអ្នកគ្រប់គ្រង</td>
                <td>អ្វីៗដែលធ្វើសកម្មភាពជំនួស user</td>
              </tr>
              <tr>
                <td>កុំដាច់ខាត</td>
                <td>ដាក់វាក្នុង mobile ឬ browser app</td>
                <td>ទទួលយកវាដោយមិនពិនិត្យ signature, issuer, audience និង expiry</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          រក្សាទុក API keys ជា hash (ដូច passwords) បង្ហាញវាតែម្តង ឱ្យ users បង្កើតបានច្រើន
          ហើយ revoke នីមួយៗបាន។ សម្រាប់ការចូលប្រើរបស់ user សូមប្រើ OAuth 2.0 / OpenID
          Connect provider ជាមួយ authorization code flow និង PKCE បន្ទាប់មកផ្ទៀងផ្ទាត់
          access token នីមួយៗឱ្យពេញលេញ៖
        </p>
        <pre>
          <code>{JWT_VERIFY}</code>
        </pre>
        <p>ក្នុង Spring Boot, resource server ធ្វើដូចគ្នាពី properties ពីរ៖</p>
        <pre>
          <code>{JWT_SPRING}</code>
        </pre>
        <ul>
          <li>
            Allow-list <code>algorithms</code> រារាំង tokens ដែលចុះហត្ថលេខាដោយ{' '}
            <code>none</code> និងល្បិចចាស់នៃការចុះហត្ថលេខាដោយ HS256 ដោយប្រើ public key ជា secret។
          </li>
          <li>
            ការពិនិត្យ <code>audience</code> បញ្ឈប់ token ដែលចេញសម្រាប់ API ផ្សេងរបស់ provider
            ដដែល មិនឱ្យដំណើរការលើ API របស់អ្នក។
          </li>
          <li>
            កុំដាក់ទិន្នន័យរសើបក្នុង payload របស់ JWT។ វាត្រូវបានចុះហត្ថលេខា មិនមែនអ៊ិនគ្រីបទេ៖
            នរណាក៏អាច decode វាបាន។
          </li>
        </ul>

        <h2>7. CORS ឱ្យត្រឹមត្រូវ</h2>
        <p>
          CORS សម្រេចថា <em>websites</em> ណាខ្លះអាចអាន responses របស់ API អ្នកពី browser
          របស់ user។ វាមិនមែនជាប្រព័ន្ធ authentication ទេ៖ curl, servers និង mobile apps
          មិនខ្វល់ពីវាទាល់តែសោះ។ កំហុសគ្រោះថ្នាក់គឺការឆ្លុះ origin ណាក៏ដោយ ខណៈពេលអនុញ្ញាត credentials៖
        </p>
        <pre>
          <code>{CORS_BAD}</code>
        </pre>
        <p>ជំនួសវិញ ប្រើបញ្ជី origins ពិតប្រាកដច្បាស់លាស់៖</p>
        <pre>
          <code>{CORS_GOOD}</code>
        </pre>
        <pre>
          <code>{CORS_SPRING}</code>
        </pre>
        <ul>
          <li>
            ប្រៀបធៀប origins ទាំងមូល។ ការពិនិត្យដូចជា{' '}
            <code>origin.endsWith(&apos;example.com&apos;)</code> ក៏ត្រូវនឹង{' '}
            <code>evil-example.com</code> ដែរ។
          </li>
          <li>
            កុំអនុញ្ញាត <code>null</code> ជា origin ដាច់ខាត; sandboxed iframes និងឯកសារ local ផ្ញើវា។
          </li>
          <li>
            API សាធារណៈ សម្រាប់តែអាន និងគ្មាន cookies អាចប្រើ{' '}
            <code>Access-Control-Allow-Origin: *</code> ដោយសុវត្ថិភាព។ Browsers
            មិនដែលផ្ញើ credentials ជាមួយ wildcard ទេ។
          </li>
        </ul>

        <h2>8. GraphQL</h2>
        <p>
          GraphQL endpoint មួយអាចដំណើរការ queries ធំប៉ុនណាក៏បាន ដូច្នេះដែនកំណត់ដែល REST
          ទទួលបានពី URLs ដាច់ដោយឡែក ត្រូវតែបន្ថែមដោយច្បាស់លាស់៖
        </p>
        <ul>
          <li>
            <strong>ដែនកំណត់ជម្រៅ និងភាពស្មុគស្មាញ</strong> ដូច្នេះ queries ជាប់គ្នាជាជាន់ៗ
            ដូចជា <code>{'author { posts { author { posts ... } } }'}</code>{' '}
            ត្រូវបានបដិសេធមុនពេលវាដំណើរការ។
          </li>
          <li>
            <strong>កំណត់ pagination</strong> លើគ្រប់ list field ដូច REST ដែរ។
          </li>
          <li>
            <strong>Authorization ក្នុង resolvers ឬ data layer</strong> មិនមែនតែនៅ endpoint
            ប៉ុណ្ណោះទេ។ គ្រប់ field ដែលបញ្ជូន object មកវិញ ត្រូវការការពិនិត្យនៃផ្នែកទី 2។
          </li>
          <li>
            <strong>Introspection។</strong> ការបិទវានៅ production លាក់ schema ពីការរុករកធម្មតា
            ប៉ុន្តែ web និង mobile clients របស់អ្នកបង្ហាញភាគច្រើនរបស់វារួចទៅហើយ។
            ចាត់ទុកវាជាភាពរៀបរយ មិនមែនការការពារទេ។
          </li>
          <li>
            <strong>Persisted queries</strong> (allow-list នៃ queries ដែល clients
            របស់អ្នកផ្ទាល់ផ្ញើ) គឺជាការគ្រប់គ្រងខ្លាំងបំផុតសម្រាប់ API ឯកជន៖ server
            គ្រាន់តែបដិសេធ query ណាដែលវាមិនធ្លាប់ឃើញពីមុន។
          </li>
          <li>
            កំណត់ batching និង aliases ដែលអនុញ្ញាតឱ្យ request មួយធ្វើប្រតិបត្តិការម្តងហើយម្តងទៀត
            រាប់រយដង (ឧទាហរណ៍ ការព្យាយាម login ច្រើនដង)។
          </li>
        </ul>
        <pre>
          <code>{GRAPHQL_APOLLO}</code>
        </pre>
        <pre>
          <code>{GRAPHQL_SPRING}</code>
        </pre>

        <h2>9. Webhooks</h2>
        <p>
          Webhook endpoint គឺជា URL សាធារណៈដែលនរណាក៏អាច POST ទៅបាន ដូច្នេះវាត្រូវតែបញ្ជាក់
          ថា request នីមួយៗមកពីអ្នកផ្ញើពិតប្រាកដ។ Providers ភាគច្រើនចុះហត្ថលេខាលើ raw body
          ដោយ HMAC-SHA256 និង secret រួម ហើយដាក់ timestamp ផង។ ប្រើ SDK របស់ provider
          នៅពេលវាមាន (ឧទាហរណ៍ <code>constructEvent</code> របស់ Stripe)។ បើមិនដូច្នោះទេ
          ផ្ទៀងផ្ទាត់វាដោយខ្លួនឯង ដោយកែឈ្មោះ headers និង string ដែលត្រូវចុះហត្ថលេខា
          ឱ្យស្របតាមឯកសាររបស់ provider៖
        </p>
        <pre>
          <code>{WEBHOOK}</code>
        </pre>
        <p>
          នៅពេលអ្នក <em>ផ្ញើ</em> webhooks សូមធ្វើផ្ទុយមកវិញ៖ ចុះហត្ថលេខាលើគ្រប់ request ដាក់
          timestamp និង event id ហើយអនុញ្ញាតឱ្យអតិថិជន rotate secret របស់ពួកគេ។
          អ្នកផ្ញើរបស់អ្នកក៏ជាហានិភ័យ SSRF ដែរ ព្រោះអតិថិជនជ្រើសរើស URL៖ សូមរារាំង
          addresses ឯកជន និងខាងក្នុង។
        </p>

        <h2>10. Errors ដែលមិនលេចធ្លាយ</h2>
        <p>
          Stack traces, SQL errors និង versions របស់ framework ប្រាប់អ្នកវាយប្រហារយ៉ាងច្បាស់
          ថាត្រូវសាកអ្វីបន្ទាប់។ Log ព័ត៌មានលម្អិត ហើយបញ្ជូនសារទូទៅ និង request id
          ដែលក្រុមគាំទ្រអាចស្វែងរកបាន៖
        </p>
        <pre>
          <code>{ERRORS}</code>
        </pre>
        <p>
          ប្រើ status codes ឱ្យស៊ីសង្វាក់៖ 401 ពេលគ្មាន credential ត្រឹមត្រូវ, 403 ពេលស្គាល់អ្នកហៅ
          ប៉ុន្តែមិនអនុញ្ញាត និង 404 ពេល object មិនមែនជារបស់ពួកគេ (មើលផ្នែកទី 2)។
          ធ្វើឱ្យ responses របស់ login និង password-reset ដូចគ្នាបេះបិទ ទោះ account មានឬអត់ក៏ដោយ។
        </p>

        <h2>11. Inventory និងការបញ្ឈប់ versions ចាស់</h2>
        <p>
          អ្នកវាយប្រហារចូលចិត្ត <code>/v1</code>, <code>staging-api</code> និង{' '}
          <code>/api/debug</code>៖ endpoints ចាស់ៗដែលខកខានរាល់ការជួសជុលក្រោយៗ។
        </p>
        <ul>
          <li>
            រក្សាការពិពណ៌នា OpenAPI សម្រាប់គ្រប់ API ហើយបង្កើតវាពី code ដើម្បីកុំឱ្យវាខុសពីការពិត។
            អ្វីដែលមិនមានក្នុងនោះ មិនគួរចូលដល់បានទេ។
          </li>
          <li>
            ផ្តល់ម្ចាស់ឱ្យ API នីមួយៗ ហើយរាយបញ្ជី environments ណាខ្លះជាសាធារណៈ។ Staging និង
            test hosts មិនគួរនៅលើ internet បើកចំហជាមួយទិន្នន័យពិតទេ។
          </li>
          <li>
            ប្រកាសការបញ្ឈប់នៅក្នុង responses ខ្លួនឯងដោយ headers <code>Deprecation</code> (RFC
            9745) និង <code>Sunset</code> (RFC 8594) បន្ទាប់មកបិទ version ចាស់ពិតប្រាកដនៅថ្ងៃនោះ។
          </li>
        </ul>
        <pre>
          <code>{DEPRECATION}</code>
        </pre>

        <h2>12. Logging និងការតាមដាន</h2>
        <p>
          អ្នកមិនអាចឆ្លើយតបនឹងការរំលោភដែលអ្នកមើលមិនឃើញបានទេ។ Log ព្រឹត្តិការណ៍សុវត្ថិភាព
          ជាទម្រង់មានរចនាសម្ព័ន្ធ៖ login បរាជ័យ, authorization ត្រូវបដិសេធ, ការប៉ះ rate limit,
          ការផ្ទៀងផ្ទាត់បរាជ័យ និងសកម្មភាព admin ដែលនីមួយៗមាន user, client, route និង request id។
        </p>
        <pre>
          <code>{LOG_LINE}</code>
        </pre>
        <ul>
          <li>
            កុំ log tokens, API keys, passwords ឬ request bodies ពេញលេញ។ មើល{' '}
            <Link to="/docs/security-secrets">ការគ្រប់គ្រង Secrets និង API Keys</Link>{' '}
            សម្រាប់ការលាក់ (redaction)។
          </li>
          <li>
            ដាក់ alert លើលំនាំ៖ user ម្នាក់ទទួល 404 ច្រើនលើ ids តាមលំដាប់ (នរណាម្នាក់កំពុងស៊ើបរក BOLA),
            ការកើនឡើងភ្លាមៗនៃ 401 ឬ key មួយស្រាប់តែហៅ endpoints ដែលវាមិនធ្លាប់ប្រើ។
          </li>
        </ul>

        {learn.km.bottom}

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គ្រប់ការស្វែងរក object រួមបញ្ចូលកម្មសិទ្ធិ ឬសមាជិកភាពរបស់អ្នកហៅ ជាមួយ test ដែល user A ស្នើ object របស់ user B។</li>
          <li>Admin និង routes ខាងក្នុងត្រូវបានការពារនៅកម្រិត router ឬ filter-chain ហើយម្តងទៀតលើ service method។</li>
          <li>Request bodies ត្រូវបានផ្ទៀងផ្ទាត់ជាមួយ schemas តឹងរ៉ឹង ហើយ responses ប្រើ DTOs ច្បាស់លាស់។</li>
          <li>ទំហំ body ទំហំទំព័រ និងអត្រា request តាម client ត្រូវបានកំណត់ ជាមួយដែនកំណត់តឹងជាងលើសកម្មភាពថ្លៃៗ។</li>
          <li>Access tokens ត្រូវបានពិនិត្យ signature, issuer, audience, expiry និង algorithm ដែលអនុញ្ញាត; scopes ត្រូវបានអនុវត្ត។</li>
          <li>API keys ត្រូវបានរក្សាទុកជា hash, អាច revoke បាន ហើយមិនដែលដាក់ក្នុង client apps។</li>
          <li>CORS ប្រើ allow-list ពិតប្រាកដនៃ origins ហើយមិនដែលឆ្លុះ header Origin ជាមួយ credentials។</li>
          <li>GraphQL មានដែនកំណត់ជម្រៅ ភាពស្មុគស្មាញ និង pagination ហើយមាន authorization ក្នុង resolvers។</li>
          <li>Webhooks ត្រូវបានផ្ទៀងផ្ទាត់ដោយ HMAC លើ raw body, ការប្រៀបធៀបពេលថេរ, ចន្លោះ timestamp និងការលុបស្ទួនតាម event id។</li>
          <li>Errors បញ្ជូនសារទូទៅ និង request id; stack traces មិនដែលទៅដល់ clients។</li>
          <li>មាន OpenAPI inventory ទាន់សម័យ ហើយ versions ចាស់ត្រូវបានបញ្ឈប់តាមកាលវិភាគ។</li>
          <li>ព្រឹត្តិការណ៍សុវត្ថិភាពត្រូវបាន log ដោយគ្មាន secrets ហើយលំនាំស៊ើបរកបង្ក alerts។</li>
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
