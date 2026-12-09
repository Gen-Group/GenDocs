import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { authenticationLearn as learn } from './authenticationLearn'

const NODE_ARGON2 = `// npm install argon2
import argon2 from 'argon2'

// OWASP minimum for Argon2id: 19 MiB memory, 2 iterations, 1 lane.
const OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456, // KiB
  timeCost: 2,
  parallelism: 1,
}

export async function hashPassword(password) {
  // The salt is generated for you and stored inside the returned string:
  // $argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>
  return argon2.hash(password, OPTIONS)
}

export async function verifyPassword(storedHash, password) {
  return argon2.verify(storedHash, password)
}

export function needsRehash(storedHash) {
  // True when the hash was made with weaker settings than OPTIONS.
  return argon2.needsRehash(storedHash, OPTIONS)
}`

const SPRING_ENCODER = `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration(proxyBeanMethods = false)
public class PasswordConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        // Stores hashes as {bcrypt}..., {argon2@SpringSecurity_v5_8}... and so on.
        // New hashes use the default id; old hashes still verify, so you can
        // upgrade the algorithm without forcing every user to reset.
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}

// To make Argon2id the default for new hashes
// (needs org.bouncycastle:bcprov-jdk18on on the classpath):
//
// Map<String, PasswordEncoder> encoders = new HashMap<>();
// encoders.put("argon2", Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8());
// encoders.put("bcrypt", new BCryptPasswordEncoder(12));
// return new DelegatingPasswordEncoder("argon2", encoders);`

const LOGIN_FLOW = `POST /login
  1. Rate limit by IP and by account (e.g. 5 failures / 15 min per account,
     with a growing delay rather than a hard lock).
  2. Look up the user. If not found, still run a dummy hash verify,
     so the response time does not reveal which emails exist.
  3. Verify the password hash.
  4. On failure: return the same message every time:
       "Incorrect email or password."
  5. On success:
       - if MFA is enabled, ask for the second factor before creating a session
       - create a NEW session id (never reuse the pre-login one)
       - if needsRehash(hash), re-hash with current settings and save
       - log the event (user id, time, IP, user agent; never the password)`

const COOKIE = `Set-Cookie: __Host-session=3f9c2a...e81; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=28800`

const EXPRESS_SESSION = `// npm install express-session connect-redis redis
import session from 'express-session'
import { RedisStore } from 'connect-redis'
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()

app.set('trust proxy', 1) // behind a TLS-terminating proxy

app.use(session({
  name: '__Host-session',
  store: new RedisStore({ client: redis }),
  secret: process.env.SESSION_SECRET, // long random value, not in git
  resave: false,
  saveUninitialized: false,
  rolling: true, // idle timeout: maxAge restarts on each request
  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 60 * 1000, // 30 minutes idle
  },
}))

app.post('/login', async (req, res, next) => {
  const user = await checkCredentials(req.body) // your function
  if (!user) return res.status(401).json({ error: 'Incorrect email or password.' })
  // New session id on login prevents session fixation.
  req.session.regenerate((err) => {
    if (err) return next(err)
    req.session.userId = user.id
    req.session.createdAt = Date.now() // for an absolute timeout check
    res.json({ ok: true })
  })
})

app.post('/logout', (req, res, next) => {
  // Destroy on the server, not only the cookie in the browser.
  req.session.destroy((err) => {
    if (err) return next(err)
    res.clearCookie('__Host-session', { path: '/', secure: true, httpOnly: true, sameSite: 'lax' })
    res.status(204).end()
  })
})`

const JWT_VERIFY = `// npm install jose
import { jwtVerify, createRemoteJWKSet } from 'jose'

const JWKS = createRemoteJWKSet(new URL('https://auth.example.com/.well-known/jwks.json'))

export async function verifyAccessToken(token) {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: 'https://auth.example.com/',
    audience: 'api.example.com',
    algorithms: ['RS256'], // allow-list: never accept "none" or an unexpected alg
    maxTokenAge: '15m',
  })
  return payload
}`

const RESET_FLOW = `Request reset (POST /password/forgot)
  - Always answer: "If an account exists for that email, we sent a link."
  - Generate 32+ random bytes from a CSPRNG -> token.
  - Store only SHA-256(token), the user id and an expiry (15-60 minutes).
  - Email https://app.example.com/reset?token=<token>  (HTTPS only).
  - Rate limit requests per email and per IP.

Use reset (POST /password/reset)
  - Hash the submitted token, look it up, check expiry, delete it (single use).
  - Apply the normal password rules (length, breached-password check).
  - Hash and store the new password.
  - Invalidate all existing sessions and remember-me tokens for the user.
  - Email the user that the password was changed.
  - Do not log the user in automatically if MFA is enabled; ask for it.`

const PKCE = `1. App creates code_verifier = random 43-128 chars
   and code_challenge = BASE64URL(SHA-256(code_verifier)).
2. Redirect the user to the provider:
   /authorize?response_type=code&client_id=...&redirect_uri=...
     &scope=openid%20email&state=<random>&nonce=<random>
     &code_challenge=<challenge>&code_challenge_method=S256
3. Provider redirects back with ?code=...&state=...
   -> check state matches what you stored.
4. App exchanges code + code_verifier at /token.
5. Validate the ID token (signature, iss, aud, exp, nonce) with a library.`

const references = [
  {
    href: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
    en: 'NIST SP 800-63B-4: Authentication and Authenticator Management',
    km: 'NIST SP 800-63B-4: ការផ្ទៀងផ្ទាត់ និងការគ្រប់គ្រង Authenticator',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
    en: 'OWASP: Password Storage Cheat Sheet',
    km: 'OWASP: Password Storage Cheat Sheet',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
    en: 'OWASP: Authentication Cheat Sheet',
    km: 'OWASP: Authentication Cheat Sheet',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html',
    en: 'OWASP: Session Management Cheat Sheet',
    km: 'OWASP: Session Management Cheat Sheet',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html',
    en: 'OWASP: Multifactor Authentication Cheat Sheet',
    km: 'OWASP: Multifactor Authentication Cheat Sheet',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html',
    en: 'OWASP: Forgot Password Cheat Sheet',
    km: 'OWASP: Forgot Password Cheat Sheet',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html',
    en: 'OWASP: JSON Web Token Cheat Sheet',
    km: 'OWASP: JSON Web Token Cheat Sheet',
  },
  {
    href: 'https://www.rfc-editor.org/rfc/rfc8725',
    en: 'RFC 8725: JSON Web Token Best Current Practices',
    km: 'RFC 8725: JSON Web Token Best Current Practices',
  },
  {
    href: 'https://www.rfc-editor.org/rfc/rfc7636',
    en: 'RFC 7636: PKCE',
    km: 'RFC 7636: PKCE',
  },
  {
    href: 'https://www.rfc-editor.org/rfc/rfc9700',
    en: 'RFC 9700: OAuth 2.0 Security Best Current Practice',
    km: 'RFC 9700: OAuth 2.0 Security Best Current Practice',
  },
  {
    href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies',
    en: 'MDN: Using HTTP cookies',
    km: 'MDN: ការប្រើ HTTP cookies',
  },
  {
    href: 'https://passkeys.dev/',
    en: 'passkeys.dev: Passkeys developer resources',
    km: 'passkeys.dev: ធនធានសម្រាប់អ្នកអភិវឌ្ឍ Passkeys',
  },
  {
    href: 'https://haveibeenpwned.com/API/v3',
    en: 'Have I Been Pwned: Pwned Passwords API',
    km: 'Have I Been Pwned: Pwned Passwords API',
  },
  {
    href: 'https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html',
    en: 'Spring Security: Password storage',
    km: 'Spring Security: ការរក្សាទុក password',
  },
  {
    href: 'https://github.com/ranisalt/node-argon2',
    en: 'node-argon2 (npm package argon2)',
    km: 'node-argon2 (npm package argon2)',
  },
]

export const authenticationDoc: Doc = {
  id: 'doc-security-authentication',
  slug: 'security-authentication',
  title: {
    en: 'Authentication, Passwords and Sessions',
    km: 'ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណ ពាក្យសម្ងាត់ និង Sessions',
  },
  categoryId: 'security-essentials',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Most account takeovers do not break cryptography. They reuse a
          leaked password, guess a weak one, steal a session cookie or abuse a
          careless password-reset link. This page covers the parts you build
          yourself: password rules, how to store passwords, protecting the
          login form, multi-factor authentication, sessions, JWTs, password
          reset and signing in with an external provider. The password rules
          follow NIST SP 800-63B-4 (final, July 2025) and the storage settings
          follow the OWASP Password Storage Cheat Sheet.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          If you can use a well-maintained identity provider or framework
          (Spring Security, Auth.js, Keycloak, Auth0, Clerk, Firebase
          Authentication and so on), do. Everything below still applies, but
          as a checklist for configuring the provider rather than code you
          write from scratch.
        </div>

        <h2>1. Password rules</h2>
        <p>
          NIST rewrote its password advice because the old rules (one
          uppercase letter, one symbol, change every 90 days) produced
          passwords like <code>Summer2025!</code> that are easy to guess and
          hard to remember. The current rules:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Rule</th>
                <th>NIST SP 800-63B-4</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Minimum length</td>
                <td>
                  15 characters when the password is the only factor; 8 when
                  it is one part of multi-factor authentication
                </td>
              </tr>
              <tr>
                <td>Maximum length</td>
                <td>Allow at least 64 characters, so passphrases fit</td>
              </tr>
              <tr>
                <td>Characters</td>
                <td>Accept every printable character, spaces and Unicode</td>
              </tr>
              <tr>
                <td>Composition rules</td>
                <td>Not allowed: do not require mixtures of character types</td>
              </tr>
              <tr>
                <td>Blocklist</td>
                <td>
                  Reject passwords found in breaches, dictionary words and
                  context words such as the service name
                </td>
              </tr>
              <tr>
                <td>Periodic change</td>
                <td>
                  Not allowed; force a change only when there is evidence of
                  compromise
                </td>
              </tr>
              <tr>
                <td>Hints and security questions</td>
                <td>Not allowed</td>
              </tr>
              <tr>
                <td>Paste and password managers</td>
                <td>Allow them</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          To check a password against known breaches without sending it
          anywhere, use the{' '}
          <Ext href="https://haveibeenpwned.com/API/v3">Pwned Passwords API</Ext>
          : hash the password with SHA-1, send only the first five hex
          characters, and look for the rest of the hash in the list that comes
          back (k-anonymity). Show a clear message such as &ldquo;This
          password appeared in a data breach; choose another&rdquo; and a
          strength meter rather than a list of rules.
        </p>

        <h2>2. Storing passwords</h2>
        <p>
          Never store a password in a form you can turn back into the
          password. Encryption is reversible, and fast hashes such as MD5,
          SHA-1 or a single SHA-256 can be guessed billions of times per
          second on a graphics card. Use a slow, salted password-hashing
          function designed for the job:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>OWASP minimum settings</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Argon2id</td>
                <td>
                  19 MiB memory, 2 iterations, parallelism 1 (or 46 MiB, 1
                  iteration)
                </td>
                <td>First choice for new systems</td>
              </tr>
              <tr>
                <td>scrypt</td>
                <td>N=2^17, r=8, p=1</td>
                <td>When Argon2id is not available</td>
              </tr>
              <tr>
                <td>bcrypt</td>
                <td>Work factor 10 or more; input limited to 72 bytes</td>
                <td>Existing systems</td>
              </tr>
              <tr>
                <td>PBKDF2-HMAC-SHA256</td>
                <td>600,000 iterations</td>
                <td>When FIPS-140 compliance is required</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          These libraries create a random salt per password and store it,
          with the settings, inside the hash string, so you keep one column.
          Tune the settings so one hash takes well under a second on your
          server; slower is stronger, but every login and every attacker
          attempt pays that cost on your CPU. In Node.js:
        </p>
        <pre>
          <code>{NODE_ARGON2}</code>
        </pre>
        <p>
          In Spring Security, the delegating encoder prefixes each hash with
          its algorithm id. That lets you move from bcrypt to Argon2id
          gradually: old hashes still verify, and you re-hash each user&apos;s
          password with the new algorithm the next time they log in.
        </p>
        <pre>
          <code>{SPRING_ENCODER}</code>
        </pre>
        <div className="doc__note">
          If you inherit a database of MD5 or SHA-1 hashes, do not wait for
          users to log in. Wrap each old hash immediately, for example
          <code> argon2id(md5_hash)</code>, mark it as wrapped, and replace it
          with a plain Argon2id hash at the next successful login.
        </div>

        <h2>3. Protecting the login form</h2>
        <p>
          Attackers try lists of leaked email and password pairs against your
          login form (credential stuffing) or try common passwords across many
          accounts (password spraying). A good login endpoint:
        </p>
        <pre>
          <code>{LOGIN_FLOW}</code>
        </pre>
        <ul>
          <li>
            <strong>Rate limits by account and by IP.</strong> A per-IP limit
            alone misses attacks spread across many IPs; a per-account limit
            alone misses one IP trying one password on many accounts.
          </li>
          <li>
            <strong>Prefers delays over hard lockouts.</strong> Locking an
            account after five failures lets anyone lock out any user whose
            email they know. Growing delays, a CAPTCHA or a bot check after a
            few failures, and an email to the owner are usually better.
          </li>
          <li>
            <strong>Gives the same answer every time.</strong> &ldquo;No
            account with that email&rdquo; tells an attacker which emails are
            registered. Apply the same rule to sign-up and password reset.
          </li>
          <li>
            <strong>Takes the same time every time.</strong> Returning faster
            for unknown emails leaks the same information, so run a dummy
            hash when the user does not exist.
          </li>
          <li>
            <strong>Logs and alerts.</strong> Record successes and failures
            (never the password) and alert on spikes in failures.
          </li>
        </ul>

        <h2>4. Multi-factor authentication</h2>
        <p>
          A second factor stops most attacks that rely on a stolen password.
          The factors are not equally strong:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Factor</th>
                <th>Stops password reuse</th>
                <th>Stops phishing</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Passkeys / WebAuthn (security keys, Face ID, Windows Hello)</td>
                <td>Yes</td>
                <td>Yes</td>
                <td>
                  Bound to your domain, so a fake site cannot use it. The
                  strongest option, and can replace the password entirely
                </td>
              </tr>
              <tr>
                <td>TOTP authenticator app</td>
                <td>Yes</td>
                <td>No</td>
                <td>
                  A phishing site can relay the 6-digit code in real time
                </td>
              </tr>
              <tr>
                <td>Push approval</td>
                <td>Yes</td>
                <td>Partly</td>
                <td>
                  Show a number to match; plain &ldquo;Approve?&rdquo; prompts
                  invite fatigue attacks
                </td>
              </tr>
              <tr>
                <td>SMS or voice code</td>
                <td>Yes</td>
                <td>No</td>
                <td>
                  Exposed to SIM swapping and number porting; NIST classes it
                  as restricted. Better than nothing, worst of the list
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>
            Give users one-time recovery codes when they enrol, store them
            hashed like passwords, and let each be used once.
          </li>
          <li>
            Let users register more than one factor, such as two security
            keys or a passkey on two devices.
          </li>
          <li>
            Require the second factor again for sensitive actions: changing
            the email, password or MFA settings, or adding a payout account.
          </li>
          <li>
            Treat account recovery as the weak point. If support staff can
            remove MFA after a phone call, attackers will make that call.
          </li>
        </ul>

        <h2>5. Sessions and cookies</h2>
        <p>
          After login, the session id is as good as the password. Keep it in
          a cookie the page&apos;s JavaScript cannot read:
        </p>
        <pre>
          <code>{COOKIE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Attribute</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>HttpOnly</code>
                </td>
                <td>
                  JavaScript cannot read the cookie, so an XSS bug cannot
                  simply copy it
                </td>
              </tr>
              <tr>
                <td>
                  <code>Secure</code>
                </td>
                <td>Sent only over HTTPS</td>
              </tr>
              <tr>
                <td>
                  <code>SameSite=Lax</code> or <code>Strict</code>
                </td>
                <td>
                  Not sent on most cross-site requests, which blocks most CSRF
                </td>
              </tr>
              <tr>
                <td>
                  <code>__Host-</code> name prefix
                </td>
                <td>
                  The browser accepts it only with <code>Secure</code>,{' '}
                  <code>Path=/</code> and no <code>Domain</code>, so a
                  subdomain cannot overwrite it
                </td>
              </tr>
              <tr>
                <td>
                  <code>Max-Age</code>
                </td>
                <td>
                  Limits how long the browser keeps it; the server must still
                  enforce its own expiry
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>
            <strong>New id on login.</strong> Issue a fresh session id when
            the user logs in or raises their privileges. Reusing the
            pre-login id allows session fixation.
          </li>
          <li>
            <strong>Two timeouts.</strong> An idle timeout (for example 15-30
            minutes for sensitive apps) and an absolute timeout (for example 8
            hours or a few days), both enforced on the server.
          </li>
          <li>
            <strong>Real logout.</strong> Delete the session on the server,
            not only the cookie. Offer &ldquo;log out of all devices&rdquo;
            and do it automatically after a password change or reset.
          </li>
          <li>
            <strong>Random, opaque ids.</strong> At least 128 bits from a
            secure random generator, with nothing meaningful inside.
          </li>
        </ul>
        <p>An Express setup with sessions stored in Redis:</p>
        <pre>
          <code>{EXPRESS_SESSION}</code>
        </pre>

        <h2>6. JWTs: pitfalls and when not to use them</h2>
        <p>
          A JSON Web Token is a signed statement that the server can check
          without a database lookup. That is useful between services, but it
          brings problems that server-side sessions do not have:
        </p>
        <ul>
          <li>
            <strong>Algorithm confusion.</strong> Libraries that trust the{' '}
            <code>alg</code> header have accepted <code>alg: none</code>{' '}
            (no signature) or treated an RSA public key as an HMAC secret.
            Always pass an explicit list of allowed algorithms.
          </li>
          <li>
            <strong>No easy revocation.</strong> A stolen token stays valid
            until it expires. Keep access tokens short (5-15 minutes) and use
            refresh tokens that the server can revoke, rotate on each use and
            detect when reused.
          </li>
          <li>
            <strong>Storage.</strong> A token in <code>localStorage</code> can
            be read by any script on the page, so one XSS bug leaks it. In a
            browser, prefer an <code>HttpOnly</code> cookie.
          </li>
          <li>
            <strong>Unchecked claims.</strong> Verify <code>iss</code>,{' '}
            <code>aud</code> and <code>exp</code> every time, and never put
            secrets in the payload: it is only Base64-encoded, not encrypted.
          </li>
        </ul>
        <pre>
          <code>{JWT_VERIFY}</code>
        </pre>
        <div className="doc__note">
          For a normal web app where the browser talks to its own backend,
          a server-side session in an <code>HttpOnly</code> cookie is simpler
          and safer than a JWT. Reach for JWTs when separate services or
          third parties must verify identity without calling you.
        </div>

        <h2>7. Password reset done right</h2>
        <p>
          A reset link is a temporary password sent by email, so it needs the
          same care:
        </p>
        <pre>
          <code>{RESET_FLOW}</code>
        </pre>
        <ul>
          <li>
            Build the link from a configured base URL, never from the{' '}
            <code>Host</code> header, or an attacker can make your email point
            to their site.
          </li>
          <li>
            Add <code>Referrer-Policy: no-referrer</code> to the reset page so
            the token does not leak to third-party scripts or links.
          </li>
          <li>
            Changing the email address should confirm with both the old and
            the new address.
          </li>
        </ul>

        <h2>8. Signing in with an external provider (OAuth 2.0 and OIDC)</h2>
        <p>
          &ldquo;Sign in with Google&rdquo; and similar buttons use OpenID
          Connect, which sits on top of OAuth 2.0. Use a certified library
          or your framework&apos;s support; do not write the protocol by hand.
          Use the authorization code flow with PKCE for every client,
          including server-side apps, as RFC 9700 recommends. The implicit
          flow and the password grant are deprecated.
        </p>
        <pre>
          <code>{PKCE}</code>
        </pre>
        <ul>
          <li>
            Register exact redirect URIs, with no wildcards.
          </li>
          <li>
            Check <code>state</code> (against CSRF) and <code>nonce</code>{' '}
            (against replayed ID tokens).
          </li>
          <li>
            Identify users by the provider&apos;s stable <code>sub</code>{' '}
            claim plus issuer, not by email alone, and only trust an email the
            provider marks as verified before linking it to an existing
            account.
          </li>
          <li>Request only the scopes you need.</li>
        </ul>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Passwords: at least 15 characters (8 with MFA), up to 64 or more, no composition rules, no forced rotation.</li>
          <li>New passwords are checked against a breached-password list.</li>
          <li>Passwords are hashed with Argon2id (or bcrypt, scrypt, PBKDF2 at OWASP settings); no MD5, SHA-1 or plain SHA-256.</li>
          <li>Hashes are upgraded on login when settings change.</li>
          <li>Login is rate limited by account and by IP, with the same message and timing for every failure.</li>
          <li>MFA is offered, passkeys are supported, recovery codes exist, and sensitive actions ask for MFA again.</li>
          <li>Session cookies use <code>__Host-</code>, <code>Secure</code>, <code>HttpOnly</code> and <code>SameSite</code>.</li>
          <li>A new session id is issued at login; idle and absolute timeouts are enforced on the server.</li>
          <li>Logout and password changes destroy sessions on the server.</li>
          <li>JWTs, if used, have short lives, an algorithm allow-list, checked <code>iss</code>/<code>aud</code>/<code>exp</code> and revocable refresh tokens.</li>
          <li>Reset tokens are random, stored hashed, single-use, short-lived and invalidate all sessions.</li>
          <li>External sign-in uses a library with authorization code + PKCE, exact redirect URIs, <code>state</code> and <code>nonce</code>.</li>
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
          ការលួចគណនីភាគច្រើនមិនបានបំបែក cryptography ទេ។ ពួកវាប្រើពាក្យសម្ងាត់ដែលលេចធ្លាយម្តងទៀត
          ទាយពាក្យសម្ងាត់ខ្សោយ លួច session cookie ឬរំលោភ link កំណត់ពាក្យសម្ងាត់ឡើងវិញដែលធ្វើដោយមិនប្រុងប្រយ័ត្ន។
          ទំព័រនេះនិយាយពីផ្នែកដែលអ្នកសាងសង់ដោយខ្លួនឯង៖ ច្បាប់ពាក្យសម្ងាត់ របៀបរក្សាទុកពាក្យសម្ងាត់
          ការការពារទម្រង់ login ការផ្ទៀងផ្ទាត់ពហុកត្តា sessions, JWTs ការកំណត់ពាក្យសម្ងាត់ឡើងវិញ
          និងការចូលតាម provider ខាងក្រៅ។ ច្បាប់ពាក្យសម្ងាត់ធ្វើតាម NIST SP 800-63B-4 (final, ខែកក្កដា 2025)
          ហើយការកំណត់ការរក្សាទុកធ្វើតាម OWASP Password Storage Cheat Sheet។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          បើអ្នកអាចប្រើ identity provider ឬ framework ដែលត្រូវបានថែទាំល្អ (Spring Security, Auth.js,
          Keycloak, Auth0, Clerk, Firebase Authentication ជាដើម) សូមប្រើវា។ អ្វីៗខាងក្រោមនៅតែអនុវត្ត
          ប៉ុន្តែជាបញ្ជីពិនិត្យសម្រាប់កំណត់ provider ជាជាងកូដដែលអ្នកសរសេរពីសូន្យ។
        </div>

        <h2>1. ច្បាប់ពាក្យសម្ងាត់</h2>
        <p>
          NIST បានសរសេរការណែនាំពាក្យសម្ងាត់ឡើងវិញ ព្រោះច្បាប់ចាស់ (អក្សរធំមួយ និមិត្តសញ្ញាមួយ
          ប្តូររៀងរាល់ 90 ថ្ងៃ) បង្កើតពាក្យសម្ងាត់ដូចជា <code>Summer2025!</code> ដែលងាយទាយ
          និងពិបាកចងចាំ។ ច្បាប់បច្ចុប្បន្ន៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ច្បាប់</th>
                <th>NIST SP 800-63B-4</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ប្រវែងអប្បបរមា</td>
                <td>
                  15 តួអក្សរ ពេលពាក្យសម្ងាត់ជាកត្តាតែមួយ; 8 ពេលវាជាផ្នែកមួយនៃការផ្ទៀងផ្ទាត់ពហុកត្តា
                </td>
              </tr>
              <tr>
                <td>ប្រវែងអតិបរមា</td>
                <td>អនុញ្ញាតយ៉ាងហោចណាស់ 64 តួអក្សរ ដើម្បីឱ្យ passphrases ដាក់ចូលបាន</td>
              </tr>
              <tr>
                <td>តួអក្សរ</td>
                <td>ទទួលគ្រប់តួអក្សរដែលបោះពុម្ពបាន ដកឃ្លា និង Unicode</td>
              </tr>
              <tr>
                <td>ច្បាប់សមាសភាព</td>
                <td>មិនអនុញ្ញាត៖ កុំតម្រូវឱ្យលាយប្រភេទតួអក្សរ</td>
              </tr>
              <tr>
                <td>Blocklist</td>
                <td>
                  បដិសេធពាក្យសម្ងាត់ដែលរកឃើញក្នុងការលេចធ្លាយ ពាក្យក្នុងវចនានុក្រម
                  និងពាក្យតាមបរិបទដូចជាឈ្មោះសេវាកម្ម
                </td>
              </tr>
              <tr>
                <td>ការប្តូរតាមកាលកំណត់</td>
                <td>មិនអនុញ្ញាត; បង្ខំឱ្យប្តូរតែពេលមានភស្តុតាងថាត្រូវបានលួចប៉ុណ្ណោះ</td>
              </tr>
              <tr>
                <td>Hints និងសំណួរសុវត្ថិភាព</td>
                <td>មិនអនុញ្ញាត</td>
              </tr>
              <tr>
                <td>Paste និង password managers</td>
                <td>អនុញ្ញាតវា</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ដើម្បីពិនិត្យពាក្យសម្ងាត់ជាមួយការលេចធ្លាយដែលគេស្គាល់ ដោយមិនផ្ញើវាទៅណា សូមប្រើ{' '}
          <Ext href="https://haveibeenpwned.com/API/v3">Pwned Passwords API</Ext>៖
          hash ពាក្យសម្ងាត់ដោយ SHA-1 ផ្ញើតែតួ hex ប្រាំដំបូង ហើយរកផ្នែកដែលនៅសល់នៃ hash
          ក្នុងបញ្ជីដែលត្រឡប់មកវិញ (k-anonymity)។ បង្ហាញសារច្បាស់ដូចជា &ldquo;ពាក្យសម្ងាត់នេះបានលេចក្នុងការលេចធ្លាយទិន្នន័យ
          សូមជ្រើសមួយផ្សេង&rdquo; និង strength meter ជាជាងបញ្ជីច្បាប់។
        </p>

        <h2>2. ការរក្សាទុកពាក្យសម្ងាត់</h2>
        <p>
          កុំរក្សាទុកពាក្យសម្ងាត់ក្នុងទម្រង់ដែលអាចបម្លែងត្រឡប់ទៅជាពាក្យសម្ងាត់វិញ។ Encryption អាចបម្លែងត្រឡប់វិញបាន
          ហើយ hashes លឿនដូចជា MD5, SHA-1 ឬ SHA-256 តែមួយដង អាចត្រូវបានទាយរាប់ពាន់លានដងក្នុងមួយវិនាទី
          នៅលើកាតក្រាហ្វិក។ ប្រើ password-hashing function យឺត មាន salt ដែលរចនាសម្រាប់ការងារនេះ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>ការកំណត់អប្បបរមារបស់ OWASP</th>
                <th>ពេលណា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Argon2id</td>
                <td>memory 19 MiB, iterations 2, parallelism 1 (ឬ 46 MiB, 1 iteration)</td>
                <td>ជម្រើសទីមួយសម្រាប់ប្រព័ន្ធថ្មី</td>
              </tr>
              <tr>
                <td>scrypt</td>
                <td>N=2^17, r=8, p=1</td>
                <td>ពេលមិនមាន Argon2id</td>
              </tr>
              <tr>
                <td>bcrypt</td>
                <td>Work factor 10 ឬច្រើនជាង; input កំណត់ត្រឹម 72 bytes</td>
                <td>ប្រព័ន្ធដែលមានស្រាប់</td>
              </tr>
              <tr>
                <td>PBKDF2-HMAC-SHA256</td>
                <td>600,000 iterations</td>
                <td>ពេលតម្រូវឱ្យអនុលោមតាម FIPS-140</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Libraries ទាំងនេះបង្កើត salt ចៃដន្យសម្រាប់ពាក្យសម្ងាត់នីមួយៗ ហើយរក្សាទុកវារួមជាមួយការកំណត់
          នៅក្នុង hash string ដូច្នេះអ្នករក្សាតែ column មួយ។ កែការកំណត់ឱ្យ hash មួយចំណាយពេលតិចជាងមួយវិនាទីច្រើន
          នៅលើ server របស់អ្នក; កាន់តែយឺតកាន់តែខ្លាំង ប៉ុន្តែរាល់ login និងរាល់ការព្យាយាមរបស់អ្នកវាយប្រហារ
          បង់តម្លៃនោះលើ CPU របស់អ្នក។ ក្នុង Node.js៖
        </p>
        <pre>
          <code>{NODE_ARGON2}</code>
        </pre>
        <p>
          ក្នុង Spring Security, delegating encoder ដាក់ id algorithm នៅមុខ hash នីមួយៗ។
          វាអនុញ្ញាតឱ្យអ្នកផ្លាស់ពី bcrypt ទៅ Argon2id បន្តិចម្តងៗ៖ hashes ចាស់នៅតែផ្ទៀងផ្ទាត់បាន
          ហើយអ្នក hash ពាក្យសម្ងាត់របស់ user ម្នាក់ៗឡើងវិញដោយ algorithm ថ្មីនៅពេលពួកគេ login លើកក្រោយ។
        </p>
        <pre>
          <code>{SPRING_ENCODER}</code>
        </pre>
        <div className="doc__note">
          បើអ្នកទទួលបាន database នៃ hashes MD5 ឬ SHA-1 កុំរង់ចាំ users login។ រុំ hash ចាស់នីមួយៗភ្លាមៗ
          ឧទាហរណ៍ <code>argon2id(md5_hash)</code> សម្គាល់វាថាត្រូវបានរុំ
          ហើយជំនួសវាដោយ hash Argon2id ធម្មតានៅ login ជោគជ័យបន្ទាប់។
        </div>

        <h2>3. ការការពារទម្រង់ login</h2>
        <p>
          អ្នកវាយប្រហារសាកល្បងបញ្ជីគូ email និងពាក្យសម្ងាត់ដែលលេចធ្លាយលើទម្រង់ login របស់អ្នក
          (credential stuffing) ឬសាកពាក្យសម្ងាត់ទូទៅលើគណនីជាច្រើន (password spraying)។ Login endpoint ល្អ៖
        </p>
        <pre>
          <code>{LOGIN_FLOW}</code>
        </pre>
        <ul>
          <li>
            <strong>កំណត់អត្រាតាមគណនី និងតាម IP។</strong> ការកំណត់តាម IP តែមួយមុខខកខានការវាយប្រហារដែលចែកលើ
            IPs ជាច្រើន; ការកំណត់តាមគណនីតែមួយមុខខកខាន IP មួយដែលសាកពាក្យសម្ងាត់មួយលើគណនីជាច្រើន។
          </li>
          <li>
            <strong>ចូលចិត្តការពន្យារពេលជាងការចាក់សោដាច់ខាត។</strong> ការចាក់សោគណនីបន្ទាប់ពីបរាជ័យប្រាំដង
            អនុញ្ញាតឱ្យនរណាក៏បានចាក់សោ user ណាដែលគេស្គាល់ email។ ការពន្យារពេលកើនឡើង CAPTCHA
            ឬការពិនិត្យ bot បន្ទាប់ពីបរាជ័យពីរបីដង និង email ទៅម្ចាស់ ជាធម្មតាល្អជាង។
          </li>
          <li>
            <strong>ឆ្លើយដូចគ្នារាល់ដង។</strong> &ldquo;គ្មានគណនីជាមួយ email នោះទេ&rdquo; ប្រាប់អ្នកវាយប្រហារថា
            emails ណាខ្លះបានចុះឈ្មោះ។ អនុវត្តច្បាប់ដូចគ្នាចំពោះការចុះឈ្មោះ និងការកំណត់ពាក្យសម្ងាត់ឡើងវិញ។
          </li>
          <li>
            <strong>ចំណាយពេលដូចគ្នារាល់ដង។</strong> ការឆ្លើយលឿនជាងសម្រាប់ emails ដែលមិនស្គាល់ លេចធ្លាយព័ត៌មានដូចគ្នា
            ដូច្នេះដំណើរការ dummy hash ពេល user មិនមាន។
          </li>
          <li>
            <strong>កត់ត្រា និងជូនដំណឹង។</strong> កត់ត្រាការជោគជ័យ និងបរាជ័យ (មិនដែលកត់ពាក្យសម្ងាត់)
            ហើយជូនដំណឹងពេលការបរាជ័យកើនឡើងខ្លាំង។
          </li>
        </ul>

        <h2>4. ការផ្ទៀងផ្ទាត់ពហុកត្តា (MFA)</h2>
        <p>
          កត្តាទីពីរបញ្ឈប់ការវាយប្រហារភាគច្រើនដែលពឹងលើពាក្យសម្ងាត់ដែលត្រូវបានលួច។ កត្តាទាំងនោះមិនខ្លាំងស្មើគ្នាទេ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>កត្តា</th>
                <th>បញ្ឈប់ការប្រើពាក្យសម្ងាត់ឡើងវិញ</th>
                <th>បញ្ឈប់ phishing</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Passkeys / WebAuthn (security keys, Face ID, Windows Hello)</td>
                <td>បាទ/ចាស</td>
                <td>បាទ/ចាស</td>
                <td>
                  ភ្ជាប់នឹង domain របស់អ្នក ដូច្នេះគេហទំព័រក្លែងក្លាយមិនអាចប្រើវាបាន។ ជម្រើសខ្លាំងបំផុត
                  ហើយអាចជំនួសពាក្យសម្ងាត់ទាំងស្រុង
                </td>
              </tr>
              <tr>
                <td>កម្មវិធី TOTP authenticator</td>
                <td>បាទ/ចាស</td>
                <td>ទេ</td>
                <td>គេហទំព័រ phishing អាចបញ្ជូនបន្តលេខកូដ 6 ខ្ទង់ក្នុងពេលជាក់ស្តែង</td>
              </tr>
              <tr>
                <td>ការអនុម័តតាម push</td>
                <td>បាទ/ចាស</td>
                <td>មួយផ្នែក</td>
                <td>
                  បង្ហាញលេខឱ្យផ្គូផ្គង; ការសួរ &ldquo;Approve?&rdquo; ធម្មតា បើកឱកាសឱ្យការវាយប្រហារបែបធុញទ្រាន់ (fatigue)
                </td>
              </tr>
              <tr>
                <td>លេខកូដ SMS ឬសំឡេង</td>
                <td>បាទ/ចាស</td>
                <td>ទេ</td>
                <td>
                  ងាយរងគ្រោះពី SIM swapping និងការផ្ទេរលេខ; NIST ចាត់វាជា restricted។
                  ល្អជាងគ្មាន ប៉ុន្តែខ្សោយបំផុតក្នុងបញ្ជី
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>
            ផ្តល់ recovery codes ប្រើម្តងដល់ users ពេលចុះឈ្មោះ រក្សាទុកវាជា hash ដូចពាក្យសម្ងាត់
            ហើយឱ្យនីមួយៗប្រើបានតែម្តង។
          </li>
          <li>អនុញ្ញាតឱ្យ users ចុះឈ្មោះកត្តាច្រើនជាងមួយ ដូចជា security keys ពីរ ឬ passkey លើឧបករណ៍ពីរ។</li>
          <li>
            តម្រូវកត្តាទីពីរម្តងទៀតសម្រាប់សកម្មភាពរសើប៖ ប្តូរ email ពាក្យសម្ងាត់ ឬការកំណត់ MFA
            ឬបន្ថែមគណនីទទួលប្រាក់។
          </li>
          <li>
            ចាត់ទុកការស្តារគណនីជាចំណុចខ្សោយ។ បើបុគ្គលិក support អាចដក MFA បន្ទាប់ពីការហៅទូរស័ព្ទ
            អ្នកវាយប្រហារនឹងហៅទូរស័ព្ទនោះ។
          </li>
        </ul>

        <h2>5. Sessions និង cookies</h2>
        <p>
          បន្ទាប់ពី login, session id មានតម្លៃស្មើពាក្យសម្ងាត់។ រក្សាវាក្នុង cookie ដែល JavaScript
          របស់ទំព័រមិនអាចអានបាន៖
        </p>
        <pre>
          <code>{COOKIE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Attribute</th>
                <th>អ្វីដែលវាធ្វើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>HttpOnly</code>
                </td>
                <td>JavaScript មិនអាចអាន cookie បាន ដូច្នេះ bug XSS មិនអាចចម្លងវាបានយ៉ាងងាយ</td>
              </tr>
              <tr>
                <td>
                  <code>Secure</code>
                </td>
                <td>ផ្ញើតែតាម HTTPS ប៉ុណ្ណោះ</td>
              </tr>
              <tr>
                <td>
                  <code>SameSite=Lax</code> ឬ <code>Strict</code>
                </td>
                <td>មិនផ្ញើលើ requests ឆ្លងគេហទំព័រភាគច្រើន ដែលរារាំង CSRF ភាគច្រើន</td>
              </tr>
              <tr>
                <td>
                  បុព្វបទឈ្មោះ <code>__Host-</code>
                </td>
                <td>
                  Browser ទទួលវាតែជាមួយ <code>Secure</code>, <code>Path=/</code> និងគ្មាន{' '}
                  <code>Domain</code> ដូច្នេះ subdomain មិនអាចសរសេរជាន់លើវាបាន
                </td>
              </tr>
              <tr>
                <td>
                  <code>Max-Age</code>
                </td>
                <td>កំណត់រយៈពេលដែល browser រក្សាវា; server នៅតែត្រូវអនុវត្តការផុតកំណត់ផ្ទាល់ខ្លួន</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>
            <strong>Id ថ្មីពេល login។</strong> ចេញ session id ថ្មីពេល user login ឬបង្កើនសិទ្ធិ។
            ការប្រើ id មុន login ឡើងវិញ បើកឱកាសឱ្យ session fixation។
          </li>
          <li>
            <strong>Timeouts ពីរ។</strong> Idle timeout (ឧទាហរណ៍ 15-30 នាទីសម្រាប់ apps រសើប)
            និង absolute timeout (ឧទាហរណ៍ 8 ម៉ោង ឬពីរបីថ្ងៃ) ទាំងពីរត្រូវអនុវត្តនៅលើ server។
          </li>
          <li>
            <strong>Logout ពិតប្រាកដ។</strong> លុប session នៅលើ server មិនមែនត្រឹមតែ cookie ទេ។
            ផ្តល់ &ldquo;log out ពីគ្រប់ឧបករណ៍&rdquo; ហើយធ្វើវាដោយស្វ័យប្រវត្តិបន្ទាប់ពីប្តូរ ឬកំណត់ពាក្យសម្ងាត់ឡើងវិញ។
          </li>
          <li>
            <strong>Ids ចៃដន្យ និងមិនមានអត្ថន័យ។</strong> យ៉ាងហោចណាស់ 128 bits ពី secure random generator
            ដោយគ្មានអ្វីមានអត្ថន័យនៅខាងក្នុង។
          </li>
        </ul>
        <p>ការរៀបចំ Express ដែលរក្សា sessions ក្នុង Redis៖</p>
        <pre>
          <code>{EXPRESS_SESSION}</code>
        </pre>

        <h2>6. JWTs៖ អន្ទាក់ និងពេលមិនគួរប្រើ</h2>
        <p>
          JSON Web Token គឺជាសេចក្តីថ្លែងដែលមានហត្ថលេខា ដែល server អាចពិនិត្យដោយមិនចាំបាច់រកក្នុង database។
          វាមានប្រយោជន៍រវាង services ប៉ុន្តែវានាំមកនូវបញ្ហាដែល sessions ខាង server មិនមាន៖
        </p>
        <ul>
          <li>
            <strong>ការច្រឡំ algorithm។</strong> Libraries ដែលទុកចិត្ត header <code>alg</code>
            ធ្លាប់ទទួល <code>alg: none</code> (គ្មានហត្ថលេខា) ឬចាត់ RSA public key ជា HMAC secret។
            តែងតែផ្តល់បញ្ជី algorithms ដែលអនុញ្ញាតយ៉ាងច្បាស់។
          </li>
          <li>
            <strong>ដកហូតមិនងាយ។</strong> Token ដែលត្រូវបានលួចនៅតែមានសុពលភាពរហូតដល់វាផុតកំណត់។
            រក្សា access tokens ឱ្យខ្លី (5-15 នាទី) ហើយប្រើ refresh tokens ដែល server អាចដកហូតបាន
            បង្វិលរាល់ពេលប្រើ និងរកឃើញពេលត្រូវបានប្រើឡើងវិញ។
          </li>
          <li>
            <strong>ការរក្សាទុក។</strong> Token ក្នុង <code>localStorage</code> អាចត្រូវបានអានដោយ script ណាមួយលើទំព័រ
            ដូច្នេះ bug XSS មួយលេចធ្លាយវា។ ក្នុង browser ចូលចិត្ត cookie <code>HttpOnly</code>។
          </li>
          <li>
            <strong>Claims ដែលមិនបានពិនិត្យ។</strong> ផ្ទៀងផ្ទាត់ <code>iss</code>, <code>aud</code> និង{' '}
            <code>exp</code> រាល់ដង ហើយកុំដាក់ secrets ក្នុង payload៖ វាគ្រាន់តែ encode ជា Base64
            មិនមែន encrypt ទេ។
          </li>
        </ul>
        <pre>
          <code>{JWT_VERIFY}</code>
        </pre>
        <div className="doc__note">
          សម្រាប់ web app ធម្មតាដែល browser និយាយជាមួយ backend ផ្ទាល់ខ្លួន session ខាង server ក្នុង cookie{' '}
          <code>HttpOnly</code> សាមញ្ញ និងមានសុវត្ថិភាពជាង JWT។ ប្រើ JWTs ពេល services ដាច់ដោយឡែក
          ឬភាគីទីបីត្រូវផ្ទៀងផ្ទាត់អត្តសញ្ញាណដោយមិនហៅមកអ្នក។
        </div>

        <h2>7. ការកំណត់ពាក្យសម្ងាត់ឡើងវិញឱ្យត្រឹមត្រូវ</h2>
        <p>
          Link កំណត់ឡើងវិញគឺជាពាក្យសម្ងាត់បណ្តោះអាសន្នដែលផ្ញើតាម email ដូច្នេះវាត្រូវការការយកចិត្តទុកដាក់ដូចគ្នា៖
        </p>
        <pre>
          <code>{RESET_FLOW}</code>
        </pre>
        <ul>
          <li>
            បង្កើត link ពី base URL ដែលបានកំណត់ មិនដែលពី header <code>Host</code> ទេ
            បើមិនដូច្នោះ អ្នកវាយប្រហារអាចធ្វើឱ្យ email របស់អ្នកចង្អុលទៅគេហទំព័ររបស់គេ។
          </li>
          <li>
            បន្ថែម <code>Referrer-Policy: no-referrer</code> ទៅទំព័រកំណត់ឡើងវិញ ដើម្បីកុំឱ្យ token
            លេចធ្លាយទៅ scripts ឬ links ភាគីទីបី។
          </li>
          <li>ការប្តូរអាសយដ្ឋាន email គួរបញ្ជាក់ជាមួយទាំងអាសយដ្ឋានចាស់ និងថ្មី។</li>
        </ul>

        <h2>8. ការចូលតាម provider ខាងក្រៅ (OAuth 2.0 និង OIDC)</h2>
        <p>
          ប៊ូតុង &ldquo;Sign in with Google&rdquo; និងស្រដៀងគ្នាប្រើ OpenID Connect ដែលស្ថិតនៅលើ OAuth 2.0។
          ប្រើ library ដែលមានវិញ្ញាបនបត្រ ឬការគាំទ្ររបស់ framework អ្នក; កុំសរសេរ protocol ដោយដៃ។
          ប្រើ authorization code flow ជាមួយ PKCE សម្រាប់គ្រប់ client រួមទាំង apps ខាង server
          ដូចដែល RFC 9700 ណែនាំ។ Implicit flow និង password grant ត្រូវបានបោះបង់ (deprecated)។
        </p>
        <pre>
          <code>{PKCE}</code>
        </pre>
        <ul>
          <li>ចុះឈ្មោះ redirect URIs ពិតប្រាកដ ដោយគ្មាន wildcards។</li>
          <li>
            ពិនិត្យ <code>state</code> (ប្រឆាំង CSRF) និង <code>nonce</code> (ប្រឆាំង ID tokens ដែលត្រូវបានចាក់ឡើងវិញ)។
          </li>
          <li>
            កំណត់អត្តសញ្ញាណ users តាម claim <code>sub</code> ថេររបស់ provider រួមនឹង issuer មិនមែនតាម email
            តែមួយមុខទេ ហើយទុកចិត្តតែ email ដែល provider សម្គាល់ថាបានផ្ទៀងផ្ទាត់ មុនពេលភ្ជាប់វាទៅគណនីដែលមានស្រាប់។
          </li>
          <li>ស្នើតែ scopes ដែលអ្នកត្រូវការ។</li>
        </ul>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>ពាក្យសម្ងាត់៖ យ៉ាងហោចណាស់ 15 តួអក្សរ (8 ជាមួយ MFA) រហូតដល់ 64 ឬច្រើនជាង គ្មានច្បាប់សមាសភាព គ្មានការបង្ខំឱ្យប្តូរ។</li>
          <li>ពាក្យសម្ងាត់ថ្មីត្រូវបានពិនិត្យជាមួយបញ្ជីពាក្យសម្ងាត់ដែលលេចធ្លាយ។</li>
          <li>ពាក្យសម្ងាត់ត្រូវបាន hash ដោយ Argon2id (ឬ bcrypt, scrypt, PBKDF2 តាមការកំណត់ OWASP); គ្មាន MD5, SHA-1 ឬ SHA-256 ធម្មតា។</li>
          <li>Hashes ត្រូវបានធ្វើឱ្យប្រសើរឡើងពេល login នៅពេលការកំណត់ផ្លាស់ប្តូរ។</li>
          <li>Login ត្រូវបានកំណត់អត្រាតាមគណនី និងតាម IP ជាមួយសារ និងពេលវេលាដូចគ្នាសម្រាប់គ្រប់ការបរាជ័យ។</li>
          <li>MFA ត្រូវបានផ្តល់ passkeys ត្រូវបានគាំទ្រ recovery codes មាន ហើយសកម្មភាពរសើបសួរ MFA ម្តងទៀត។</li>
          <li>Session cookies ប្រើ <code>__Host-</code>, <code>Secure</code>, <code>HttpOnly</code> និង <code>SameSite</code>។</li>
          <li>Session id ថ្មីត្រូវបានចេញពេល login; idle និង absolute timeouts ត្រូវបានអនុវត្តនៅលើ server។</li>
          <li>Logout និងការប្តូរពាក្យសម្ងាត់បំផ្លាញ sessions នៅលើ server។</li>
          <li>JWTs បើប្រើ មានអាយុខ្លី បញ្ជី algorithms ដែលអនុញ្ញាត ពិនិត្យ <code>iss</code>/<code>aud</code>/<code>exp</code> និង refresh tokens ដែលអាចដកហូតបាន។</li>
          <li>Reset tokens ចៃដន្យ រក្សាទុកជា hash ប្រើម្តង អាយុខ្លី ហើយធ្វើឱ្យគ្រប់ sessions អស់សុពលភាព។</li>
          <li>ការចូលខាងក្រៅប្រើ library ជាមួយ authorization code + PKCE, redirect URIs ពិតប្រាកដ, <code>state</code> និង <code>nonce</code>។</li>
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
