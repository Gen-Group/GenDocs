import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { httpsHeadersLearn as learn } from './httpsHeadersLearn'

const CERTBOT_INSTALL = `# Recommended by the Certbot project: the snap package
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/bin/certbot

# Or, on Debian and Ubuntu, the distribution packages
sudo apt install certbot python3-certbot-nginx`

const CERTBOT_ISSUE = `# Get a certificate and let Certbot edit the nginx server block
sudo certbot --nginx -d example.com -d www.example.com

# Only get the certificate; you edit nginx yourself
sudo certbot certonly --nginx -d example.com -d www.example.com`

const CERTBOT_RENEW = `# Both packages install a timer that renews automatically
systemctl list-timers | grep -i certbot

# Rehearse a renewal against the staging servers; changes nothing
sudo certbot renew --dry-run

# See what Certbot manages and when each certificate expires
sudo certbot certificates`

const NGINX_TLS = `# /etc/nginx/conf.d/example.com.conf
# Based on the Mozilla SSL Configuration Generator, "intermediate" profile
# (guidelines 6.0). Needs nginx 1.25.1+ for "http2 on".

server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;

    # Every plain-HTTP request goes to HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name example.com www.example.com;

    ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ecdh_curve X25519:prime256v1:secp384r1;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;
    ssl_prefer_server_ciphers off;

    ssl_session_timeout 1d;
    ssl_session_cache shared:MozSSL:10m;
    ssl_session_tickets off;

    # HSTS: two years. Read the HSTS section before adding includeSubDomains.
    add_header Strict-Transport-Security "max-age=63072000" always;

    root /var/www/example.com;
}`

const HSTS_PRELOAD = `# Only when every subdomain serves HTTPS, for good
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;`

const NGINX_HEADERS = `# /etc/nginx/snippets/security-headers.conf
# Include this file in every server or location that has its own add_header.

add_header Strict-Transport-Security "max-age=63072000" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
add_header X-Frame-Options "DENY" always;

# A policy for a static site that loads everything from its own origin
add_header Content-Security-Policy "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests" always;`

const INHERIT_GOTCHA = `server {
    include snippets/security-headers.conf;

    location / {
        # Inherits the security headers: no add_header here
    }

    location /assets/ {
        # This one add_header REPLACES everything inherited above,
        # so these responses have no security headers at all
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location /downloads/ {
        # Fix 1: include the snippet again
        include snippets/security-headers.conf;
        add_header Cache-Control "no-store" always;
    }
}

# Fix 2, nginx 1.29.3 and later: merge instead of replace
# (put this at the http level)
add_header_inherit merge;`

const CSP_REPORT_ONLY = `Content-Security-Policy-Report-Only: default-src 'self'; script-src 'nonce-R4nd0mPerResp0nse' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; report-to csp; report-uri https://example.com/csp-reports
Reporting-Endpoints: csp="https://example.com/csp-reports"`

const CSP_NONCE_HTML = `<!-- The server puts the same nonce in the header and on each script tag -->
<script nonce="R4nd0mPerResp0nse" src="/app.js"></script>
<script nonce="R4nd0mPerResp0nse">
  window.APP_CONFIG = { locale: 'en' }
</script>`

const CSP_EXPRESS = `import crypto from 'node:crypto'

app.use((req, res, next) => {
  // A fresh, unguessable value for every response
  const nonce = crypto.randomBytes(16).toString('base64')
  res.locals.cspNonce = nonce
  res.setHeader(
    'Content-Security-Policy',
    "script-src 'nonce-" + nonce + "' 'strict-dynamic'; " +
      "object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  )
  next()
})
// In the template: <script nonce="<%= cspNonce %>" src="/app.js"></script>`

const VERCEL_JSON = `{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
        { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
        }
      ]
    }
  ]
}`

const SPRING_HEADERS = `@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http
        // ... your authorizeHttpRequests rules ...
        .headers(headers -> headers
            .contentSecurityPolicy(csp -> csp
                .policyDirectives("default-src 'self'; object-src 'none'; frame-ancestors 'none'"))
            .httpStrictTransportSecurity(hsts -> hsts
                .maxAgeInSeconds(63072000))
            .referrerPolicy(referrer -> referrer
                .policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
            .permissionsPolicyHeader(permissions -> permissions
                .policy("camera=(), microphone=(), geolocation=()"))
            .frameOptions(frame -> frame.deny()));
    return http.build();
}`

const COOKIES = `Set-Cookie: __Host-session=8f2c...; Path=/; Secure; HttpOnly; SameSite=Lax

# Spring Boot: application.properties
server.servlet.session.cookie.secure=true
server.servlet.session.cookie.http-only=true
server.servlet.session.cookie.same-site=lax`

const TESTING = `# Plain HTTP must redirect to HTTPS
curl -sI http://example.com | head -3

# The headers a browser receives
curl -sI https://example.com

# Headers on a path with its own location block (catches the add_header trap)
curl -sI https://example.com/assets/app.js

# Old protocols must be refused; this handshake should FAIL
openssl s_client -connect example.com:443 -tls1_1 </dev/null

# Certificate dates and issuer
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \\
  | openssl x509 -noout -dates -issuer`

const references = [
  {
    href: 'https://ssl-config.mozilla.org/',
    en: 'Mozilla SSL Configuration Generator',
    km: 'Mozilla SSL Configuration Generator',
  },
  {
    href: 'https://wiki.mozilla.org/Security/Server_Side_TLS',
    en: 'Mozilla: Server Side TLS guidelines',
    km: 'Mozilla: គោលការណ៍ណែនាំ Server Side TLS',
  },
  {
    href: 'https://certbot.eff.org/',
    en: 'Certbot instructions',
    km: 'ការណែនាំ Certbot',
  },
  {
    href: 'https://letsencrypt.org/docs/',
    en: "Let's Encrypt documentation",
    km: "ឯកសារ Let's Encrypt",
  },
  {
    href: 'https://letsencrypt.org/2024/12/05/ending-ocsp/',
    en: "Let's Encrypt: Ending OCSP support in 2025",
    km: "Let's Encrypt: ការបញ្ចប់ OCSP ក្នុងឆ្នាំ 2025",
  },
  {
    href: 'https://nginx.org/en/docs/http/ngx_http_ssl_module.html',
    en: 'nginx: ngx_http_ssl_module',
    km: 'nginx: ngx_http_ssl_module',
  },
  {
    href: 'https://nginx.org/en/docs/http/ngx_http_headers_module.html',
    en: 'nginx: add_header and add_header_inherit',
    km: 'nginx: add_header និង add_header_inherit',
  },
  {
    href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security',
    en: 'MDN: Strict-Transport-Security',
    km: 'MDN: Strict-Transport-Security',
  },
  {
    href: 'https://hstspreload.org/',
    en: 'HSTS preload list submission',
    km: 'ការដាក់ស្នើបញ្ជី HSTS preload',
  },
  {
    href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP',
    en: 'MDN: Content Security Policy',
    km: 'MDN: Content Security Policy',
  },
  {
    href: 'https://web.dev/articles/strict-csp',
    en: 'web.dev: Mitigate XSS with a strict CSP',
    km: 'web.dev: កាត់បន្ថយ XSS ដោយ strict CSP',
  },
  {
    href: 'https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html',
    en: 'OWASP: HTTP Security Response Headers Cheat Sheet',
    km: 'OWASP: HTTP Security Response Headers Cheat Sheet',
  },
  {
    href: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies',
    en: 'MDN: Using HTTP cookies',
    km: 'MDN: ការប្រើ HTTP cookies',
  },
  {
    href: 'https://vercel.com/docs/project-configuration#headers',
    en: 'Vercel: headers in project configuration',
    km: 'Vercel: headers ក្នុង project configuration',
  },
  {
    href: 'https://docs.spring.io/spring-security/reference/servlet/exploits/headers.html',
    en: 'Spring Security: HTTP response headers',
    km: 'Spring Security: HTTP response headers',
  },
  {
    href: 'https://www.ssllabs.com/ssltest/',
    en: 'Qualys SSL Labs server test',
    km: 'Qualys SSL Labs server test',
  },
  {
    href: 'https://developer.mozilla.org/en-US/observatory',
    en: 'MDN HTTP Observatory',
    km: 'MDN HTTP Observatory',
  },
  {
    href: 'https://securityheaders.com/',
    en: 'securityheaders.com',
    km: 'securityheaders.com',
  },
]

export const httpsHeadersDoc: Doc = {
  id: 'doc-security-https-headers',
  slug: 'security-https-headers',
  title: {
    en: 'HTTPS, TLS and Security Headers',
    km: 'HTTPS, TLS និង Security Headers',
  },
  categoryId: 'security-essentials',
  body: {
    en: (
      <>
        <p className="doc__lede">
          HTTPS keeps traffic between the browser and your server private and
          untampered. Security headers then tell the browser how strictly to
          treat your pages: always use HTTPS, never guess content types, refuse
          to be framed, and run only the scripts you approved. This page sets
          up a free certificate, configures nginx with a modern TLS profile,
          and adds the headers that matter, then shows how to check the result.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Headers are a second line of defense. A Content Security Policy
          limits the damage of a cross-site scripting bug; it does not replace
          escaping output and validating input. Fix the bug first, then add the
          header.
        </div>

        <h2>1. What TLS protects, and what it does not</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>TLS protects</th>
                <th>TLS does not protect</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Confidentiality: nobody on the network (Wi-Fi, ISP, proxy) can read requests, cookies or passwords.</td>
                <td>Your server and application: a SQL injection or a stolen admin password works just as well over HTTPS.</td>
              </tr>
              <tr>
                <td>Integrity: nobody in between can change pages or inject scripts and ads.</td>
                <td>The data once it arrives: logs, databases and backups need their own protection.</td>
              </tr>
              <tr>
                <td>Authentication of the server: the certificate proves the browser reached the real domain.</td>
                <td>Trustworthiness of the site: phishing sites get valid certificates too. The padlock means &ldquo;encrypted&rdquo;, not &ldquo;safe&rdquo;.</td>
              </tr>
              <tr>
                <td>Metadata partly: paths, query strings and headers are encrypted.</td>
                <td>Which site you visit: the IP address is visible, and usually the hostname too.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Every site needs HTTPS, including &ldquo;brochure&rdquo; sites with
          no login. Without it, anyone on the path can inject content into your
          pages, and browsers mark the site as not secure.
        </p>

        <h2>2. Get a certificate with Let&apos;s Encrypt</h2>
        <p>
          Let&apos;s Encrypt issues free, trusted certificates through the ACME
          protocol. Certbot is the usual client on a server running nginx. The
          Certbot project recommends its snap package; distribution packages
          also work:
        </p>
        <pre>
          <code>{CERTBOT_INSTALL}</code>
        </pre>
        <p>
          The domain must already point at this server and port 80 must be
          reachable, because Let&apos;s Encrypt checks that you control the
          domain by fetching a file over HTTP. Then:
        </p>
        <pre>
          <code>{CERTBOT_ISSUE}</code>
        </pre>
        <p>
          Certificates are short-lived on purpose, and lifetimes across the
          industry keep getting shorter. Never renew by hand; check that the
          timer exists and that a renewal would succeed:
        </p>
        <pre>
          <code>{CERTBOT_RENEW}</code>
        </pre>
        <p>
          Certbot reloads nginx after a successful renewal when it installed
          the certificate itself. If you used <code>certonly</code>, add a
          deploy hook such as{' '}
          <code>--deploy-hook &quot;systemctl reload nginx&quot;</code>, or the
          old certificate stays in memory until the next restart.
        </p>
        <p>
          Behind a CDN or on a platform such as Vercel, the edge terminates TLS
          and manages certificates for you. You still need HTTPS between the
          edge and your origin, with the CDN set to verify the origin
          certificate (Cloudflare calls this &ldquo;Full (strict)&rdquo;).
        </p>

        <h2>3. A modern nginx TLS configuration</h2>
        <p>
          Do not invent cipher lists. Mozilla&apos;s generator publishes three
          profiles; <strong>intermediate</strong> is the right default because
          it supports every browser in use today while allowing only TLS 1.2
          and 1.3 with forward-secret AEAD ciphers. This is its nginx output,
          trimmed to the essentials:
        </p>
        <pre>
          <code>{NGINX_TLS}</code>
        </pre>
        <ul>
          <li>
            <strong>TLS 1.0 and 1.1 are off.</strong> They are deprecated by
            RFC 8996 and no current browser needs them.
          </li>
          <li>
            <strong><code>ssl_prefer_server_ciphers off</code></strong> lets
            the client pick, which is fine because every offered cipher is
            strong. Clients without AES hardware choose ChaCha20, which is
            faster for them.
          </li>
          <li>
            <strong><code>ssl_session_tickets off</code></strong> protects
            forward secrecy unless you rotate ticket keys yourself.
          </li>
          <li>
            <strong>Post-quantum key exchange.</strong> The current Mozilla
            guidelines put the hybrid group <code>X25519MLKEM768</code> first
            in the curve list. It needs OpenSSL 3.5 or later; add it to the
            front of <code>ssl_ecdh_curve</code> only if{' '}
            <code>openssl version</code> shows 3.5+, or nginx will not start.
          </li>
        </ul>

        <div className="doc__note">
          <strong>OCSP stapling and Let&apos;s Encrypt.</strong> Older guides
          tell you to enable <code>ssl_stapling</code>. Let&apos;s Encrypt
          ended OCSP support in 2025: its certificates no longer contain an
          OCSP URL and its OCSP service is shut down, with revocation published
          through CRLs instead. With Let&apos;s Encrypt certificates, leave
          stapling off; nginx would only log warnings. Keep it on for a CA that
          still runs OCSP.
        </div>

        <p>
          Check the syntax before every reload:{' '}
          <code>sudo nginx -t &amp;&amp; sudo systemctl reload nginx</code>.
        </p>

        <h2>4. HSTS: always use HTTPS</h2>
        <p>
          A redirect from HTTP to HTTPS still leaves the very first request in
          plain text, where it can be intercepted. The{' '}
          <code>Strict-Transport-Security</code> header tells the browser to
          use HTTPS for this host for <code>max-age</code> seconds, so later
          visits never try HTTP at all, and certificate errors can no longer be
          clicked through.
        </p>
        <ul>
          <li>Send it only over HTTPS; browsers ignore it on HTTP.</li>
          <li>
            Start with a short <code>max-age</code> such as{' '}
            <code>300</code> while testing, then raise it to one or two years.
            Browsers remember the value, so a mistake lasts as long as the
            max-age you sent.
          </li>
          <li>
            <code>includeSubDomains</code> applies the rule to every
            subdomain, including internal hosts and old tools that may still
            be HTTP-only. Inventory them first.
          </li>
        </ul>
        <p>
          <strong>Preloading</strong> puts your domain in a list built into
          browsers, so even the first visit uses HTTPS. It requires{' '}
          <code>includeSubDomains</code>, a max-age of at least one year and
          the <code>preload</code> token, and then a submission at
          hstspreload.org:
        </p>
        <pre>
          <code>{HSTS_PRELOAD}</code>
        </pre>
        <div className="doc__note">
          Preloading is close to permanent. Removal takes months to reach
          users through browser releases, and meanwhile any subdomain without
          HTTPS is unreachable. Preload only when HTTPS is certain for the
          whole domain, for years.
        </div>

        <h2>5. The security headers that matter</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Header</th>
                <th>Recommended value</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Content-Security-Policy</code></td>
                <td>See section 6</td>
                <td>Lists where scripts, styles, images and frames may come from. The strongest defense against XSS after fixing the code.</td>
              </tr>
              <tr>
                <td><code>Strict-Transport-Security</code></td>
                <td><code>max-age=63072000</code></td>
                <td>Forces HTTPS (section 4).</td>
              </tr>
              <tr>
                <td><code>X-Content-Type-Options</code></td>
                <td><code>nosniff</code></td>
                <td>Stops the browser from guessing a type, so an uploaded &ldquo;image&rdquo; is never run as a script.</td>
              </tr>
              <tr>
                <td>CSP <code>frame-ancestors</code></td>
                <td><code>&apos;none&apos;</code> or <code>&apos;self&apos;</code></td>
                <td>Controls who may embed your pages in a frame, which prevents clickjacking. Replaces <code>X-Frame-Options</code>.</td>
              </tr>
              <tr>
                <td><code>X-Frame-Options</code></td>
                <td><code>DENY</code></td>
                <td>The older clickjacking header. Keep it for old browsers; when both are present, modern browsers follow <code>frame-ancestors</code>.</td>
              </tr>
              <tr>
                <td><code>Referrer-Policy</code></td>
                <td><code>strict-origin-when-cross-origin</code></td>
                <td>Sends only the origin, never full paths with tokens or IDs, to other sites. This is the browser default, but setting it is explicit.</td>
              </tr>
              <tr>
                <td><code>Permissions-Policy</code></td>
                <td><code>camera=(), microphone=(), geolocation=()</code></td>
                <td>Turns off powerful browser features your site does not use, for your pages and any frames inside them.</td>
              </tr>
              <tr>
                <td><code>Cross-Origin-Opener-Policy</code></td>
                <td><code>same-origin</code></td>
                <td>Puts your page in its own browsing context group, so a window it opens, or that opens it, cannot reach it. Use <code>same-origin-allow-popups</code> if you rely on OAuth or payment popups.</td>
              </tr>
              <tr>
                <td><code>Cross-Origin-Resource-Policy</code></td>
                <td><code>same-origin</code></td>
                <td>Stops other sites from loading your resources, which limits side-channel leaks. Use <code>cross-origin</code> on assets meant to be embedded elsewhere.</td>
              </tr>
              <tr>
                <td><code>X-XSS-Protection</code></td>
                <td><code>0</code> or absent</td>
                <td>The old XSS filter is removed from modern browsers and could itself be abused. Do not enable it.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          In nginx, keep the headers in one snippet and include it. The{' '}
          <code>always</code> parameter adds the header to error responses
          (404, 500) too; without it, nginx sends headers only on success and
          redirect codes.
        </p>
        <pre>
          <code>{NGINX_HEADERS}</code>
        </pre>

        <h3>The add_header inheritance trap</h3>
        <p>
          A block inherits <code>add_header</code> directives from its parent{' '}
          <em>only if it has none of its own</em>. One{' '}
          <code>add_header Cache-Control</code> in a location silently drops
          every security header for that location:
        </p>
        <pre>
          <code>{INHERIT_GOTCHA}</code>
        </pre>
        <p>
          Always test a path from each location block, not just the home page.
        </p>

        <h2>6. Content Security Policy without breaking the site</h2>
        <p>
          A policy that lists allowed domains is easy to bypass when one of
          those domains hosts something an attacker can use. The approach
          recommended by web.dev and OWASP is a <strong>strict CSP</strong>:
          scripts run only when they carry a nonce the server generated for
          that response.
        </p>
        <ul>
          <li>
            <code>&apos;nonce-…&apos;</code>: a fresh random value per
            response, put both in the header and on each{' '}
            <code>&lt;script&gt;</code> tag. Never reuse a nonce or hard-code
            it.
          </li>
          <li>
            <code>&apos;strict-dynamic&apos;</code>: scripts that a trusted
            script loads are trusted too, so bundlers and tag loaders keep
            working without listing domains.
          </li>
          <li>
            <code>object-src &apos;none&apos;</code> and{' '}
            <code>base-uri &apos;none&apos;</code> close two common bypasses.
          </li>
        </ul>
        <p>
          Roll it out in <strong>Report-Only</strong> mode first: the browser
          reports what would be blocked but blocks nothing.
        </p>
        <pre>
          <code>{CSP_REPORT_ONLY}</code>
        </pre>
        <pre>
          <code>{CSP_NONCE_HTML}</code>
        </pre>
        <p>
          Nonces must be generated by the application, because nginx serving
          static files cannot know which nonce went into which page. In
          Express:
        </p>
        <pre>
          <code>{CSP_EXPRESS}</code>
        </pre>
        <p>
          Watch the reports for a week or two, move inline event handlers such
          as <code>onclick=&quot;…&quot;</code> into script files (nonces do
          not cover them), then rename the header to{' '}
          <code>Content-Security-Policy</code>. Fully static sites with no
          inline scripts can use the simpler <code>&apos;self&apos;</code>{' '}
          policy from the nginx snippet above.
        </p>

        <h2>7. Headers on Vercel and in Spring Boot</h2>
        <p>
          On Vercel, TLS and certificates are managed for you. Add headers in{' '}
          <code>vercel.json</code> (or the equivalent <code>headers</code> in{' '}
          <code>vercel.ts</code>). Run <code>curl -sI</code> against your
          deployment first to see what the platform already sends, so you do
          not duplicate it:
        </p>
        <pre>
          <code>{VERCEL_JSON}</code>
        </pre>
        <p>
          Spring Security already sends <code>X-Content-Type-Options</code>,{' '}
          <code>X-Frame-Options: DENY</code>, cache-control headers and, over
          HTTPS, HSTS. Add the rest in the filter chain:
        </p>
        <pre>
          <code>{SPRING_HEADERS}</code>
        </pre>

        <h2>8. Cookies</h2>
        <p>
          A session cookie without <code>Secure</code> is sent over plain HTTP
          whenever the browser makes such a request, which undoes HTTPS. Set
          these attributes on every session or authentication cookie:
        </p>
        <ul>
          <li><code>Secure</code>: sent only over HTTPS.</li>
          <li><code>HttpOnly</code>: not readable by JavaScript, so an XSS bug cannot steal it directly.</li>
          <li><code>SameSite=Lax</code> (or <code>Strict</code>): not sent on most cross-site requests, which blocks most CSRF.</li>
          <li>The <code>__Host-</code> name prefix: the browser accepts the cookie only with <code>Secure</code>, <code>Path=/</code> and no <code>Domain</code>, so a subdomain cannot overwrite it.</li>
        </ul>
        <pre>
          <code>{COOKIES}</code>
        </pre>

        <h2>9. Test the result</h2>
        <pre>
          <code>{TESTING}</code>
        </pre>
        <p>Then run the free online scanners against the public site:</p>
        <ul>
          <li>
            <Ext href="https://www.ssllabs.com/ssltest/">Qualys SSL Labs</Ext>
            : certificate chain, protocols and ciphers. The intermediate
            profile should score A or better.
          </li>
          <li>
            <Ext href="https://developer.mozilla.org/en-US/observatory">MDN HTTP Observatory</Ext>
            : headers, cookies and redirects, with advice for each finding.
          </li>
          <li>
            <Ext href="https://securityheaders.com/">securityheaders.com</Ext>
            : a quick grade of the response headers.
          </li>
        </ul>
        <p>
          Re-run them after every change to the server or CDN configuration,
          and add a <code>curl -sI</code> check for the key headers to your
          deployment pipeline so a regression fails the build.
        </p>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Every hostname serves HTTPS, and HTTP redirects to it with a 301.</li>
          <li>Certificates renew automatically, <code>certbot renew --dry-run</code> succeeds, and nginx reloads after renewal.</li>
          <li>TLS follows the Mozilla intermediate profile: TLS 1.2 and 1.3 only.</li>
          <li>OCSP stapling is off for Let&apos;s Encrypt certificates.</li>
          <li>HSTS is sent with <code>always</code>; <code>includeSubDomains</code> and preload were added only after checking every subdomain.</li>
          <li>Security headers live in one snippet, and every location with its own <code>add_header</code> includes it (or <code>add_header_inherit merge</code> is used).</li>
          <li>CSP ran in Report-Only mode before enforcing, and uses per-response nonces with <code>&apos;strict-dynamic&apos;</code>.</li>
          <li>Session cookies are <code>Secure</code>, <code>HttpOnly</code> and <code>SameSite</code>.</li>
          <li>The CDN verifies the origin certificate; the origin is not reachable over plain HTTP.</li>
          <li>SSL Labs and the HTTP Observatory were run, and header checks run in CI.</li>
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
          HTTPS រក្សាចរាចរណ៍រវាង browser និង server របស់អ្នកឱ្យជាឯកជន
          ហើយគ្មាននរណាកែប្រែបាន។ បន្ទាប់មក security headers ប្រាប់ browser
          ថាត្រូវប្រព្រឹត្តចំពោះទំព័ររបស់អ្នកតឹងរ៉ឹងប៉ុណ្ណា៖ ប្រើ HTTPS ជានិច្ច
          កុំទាយប្រភេទ content កុំឱ្យគេដាក់ក្នុង frame និងដំណើរការតែ scripts
          ដែលអ្នកបានអនុញ្ញាត។ ទំព័រនេះបង្កើត certificate ឥតគិតថ្លៃ កំណត់ nginx
          ជាមួយ TLS profile ទំនើប បន្ថែម headers ដែលសំខាន់
          រួចបង្ហាញពីរបៀបពិនិត្យលទ្ធផល។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          Headers គឺជាខ្សែការពារទីពីរ។ Content Security Policy
          កាត់បន្ថយការខូចខាតពី bug cross-site scripting ប៉ុន្តែវាមិនជំនួសការ
          escape output និងការផ្ទៀងផ្ទាត់ input ទេ។ ជួសជុល bug ជាមុនសិន
          រួចទើបបន្ថែម header។
        </div>

        <h2>1. អ្វីដែល TLS ការពារ និងអ្វីដែលវាមិនការពារ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>TLS ការពារ</th>
                <th>TLS មិនការពារ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ភាពសម្ងាត់៖ គ្មាននរណានៅលើបណ្តាញ (Wi-Fi, ISP, proxy) អាចអាន requests, cookies ឬ passwords បានទេ។</td>
                <td>Server និង application របស់អ្នក៖ SQL injection ឬ admin password ដែលត្រូវគេលួច នៅតែដំណើរការដូចគ្នាលើ HTTPS។</td>
              </tr>
              <tr>
                <td>ភាពត្រឹមត្រូវ៖ គ្មាននរណានៅកណ្តាលអាចកែទំព័រ ឬបញ្ចូល scripts និងពាណិជ្ជកម្មបានទេ។</td>
                <td>ទិន្នន័យក្រោយពេលវាមកដល់៖ logs, databases និង backups ត្រូវការការពារផ្ទាល់ខ្លួន។</td>
              </tr>
              <tr>
                <td>ការផ្ទៀងផ្ទាត់ server៖ certificate បញ្ជាក់ថា browser បានទៅដល់ domain ពិតប្រាកដ។</td>
                <td>ភាពគួរទុកចិត្តរបស់គេហទំព័រ៖ គេហទំព័រ phishing ក៏ទទួលបាន certificate ត្រឹមត្រូវដែរ។ រូបសោមានន័យថា &ldquo;បានអ៊ិនគ្រីប&rdquo; មិនមែន &ldquo;មានសុវត្ថិភាព&rdquo; ទេ។</td>
              </tr>
              <tr>
                <td>Metadata មួយផ្នែក៖ paths, query strings និង headers ត្រូវបានអ៊ិនគ្រីប។</td>
                <td>គេហទំព័រណាដែលអ្នកចូល៖ IP address អាចមើលឃើញ ហើយជាធម្មតា hostname ក៏ដូចគ្នា។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          គ្រប់គេហទំព័រត្រូវការ HTTPS រួមទាំងគេហទំព័រ &ldquo;ផ្សព្វផ្សាយ&rdquo;
          ដែលគ្មាន login ផងដែរ។ បើគ្មានវាទេ នរណាម្នាក់នៅលើផ្លូវអាចបញ្ចូល content
          ទៅក្នុងទំព័ររបស់អ្នក ហើយ browsers សម្គាល់គេហទំព័រថាមិនមានសុវត្ថិភាព។
        </p>

        <h2>2. យក certificate ពី Let&apos;s Encrypt</h2>
        <p>
          Let&apos;s Encrypt ចេញ certificates ឥតគិតថ្លៃ ដែលគេទុកចិត្ត តាមរយៈ
          protocol ACME។ Certbot គឺជា client ធម្មតាលើ server ដែលដំណើរការ nginx។
          គម្រោង Certbot ណែនាំ snap package របស់វា ហើយ packages
          របស់ distribution ក៏ប្រើបានដែរ៖
        </p>
        <pre>
          <code>{CERTBOT_INSTALL}</code>
        </pre>
        <p>
          Domain ត្រូវតែចង្អុលមក server នេះរួចហើយ ហើយ port 80 ត្រូវតែអាចចូលបាន
          ព្រោះ Let&apos;s Encrypt ពិនិត្យថាអ្នកគ្រប់គ្រង domain
          ដោយទាញយកឯកសារមួយតាម HTTP។ បន្ទាប់មក៖
        </p>
        <pre>
          <code>{CERTBOT_ISSUE}</code>
        </pre>
        <p>
          Certificates មានអាយុខ្លីដោយចេតនា ហើយអាយុនៅទូទាំងឧស្សាហកម្មកាន់តែខ្លីទៅៗ។
          កុំបន្តដោយដៃ។ ពិនិត្យថា timer មាន ហើយថាការបន្តនឹងជោគជ័យ៖
        </p>
        <pre>
          <code>{CERTBOT_RENEW}</code>
        </pre>
        <p>
          Certbot reload nginx ក្រោយការបន្តជោគជ័យ ពេលវាដំឡើង certificate
          ដោយខ្លួនឯង។ បើអ្នកប្រើ <code>certonly</code> សូមបន្ថែម deploy hook ដូចជា{' '}
          <code>--deploy-hook &quot;systemctl reload nginx&quot;</code> បើមិនដូច្នោះទេ
          certificate ចាស់នៅក្នុង memory រហូតដល់ restart លើកក្រោយ។
        </p>
        <p>
          នៅក្រោយ CDN ឬលើ platform ដូចជា Vercel, edge បញ្ចប់ TLS ហើយគ្រប់គ្រង
          certificates ជំនួសអ្នក។ អ្នកនៅតែត្រូវការ HTTPS រវាង edge និង origin
          របស់អ្នក ដោយកំណត់ CDN ឱ្យផ្ទៀងផ្ទាត់ certificate របស់ origin
          (Cloudflare ហៅវាថា &ldquo;Full (strict)&rdquo;)។
        </p>

        <h2>3. ការកំណត់ TLS ទំនើបក្នុង nginx</h2>
        <p>
          កុំបង្កើតបញ្ជី ciphers ដោយខ្លួនឯង។ Generator របស់ Mozilla បោះពុម្ព
          profiles បី។ <strong>intermediate</strong> គឺជាលំនាំដើមត្រឹមត្រូវ
          ព្រោះវាគាំទ្រគ្រប់ browser ដែលកំពុងប្រើសព្វថ្ងៃ ខណៈអនុញ្ញាតតែ TLS 1.2
          និង 1.3 ជាមួយ AEAD ciphers ដែលមាន forward secrecy។
          នេះជា output nginx របស់វា ដែលកាត់ឱ្យនៅតែផ្នែកសំខាន់៖
        </p>
        <pre>
          <code>{NGINX_TLS}</code>
        </pre>
        <ul>
          <li>
            <strong>TLS 1.0 និង 1.1 ត្រូវបានបិទ។</strong> RFC 8996
            បានបោះបង់វា ហើយគ្មាន browser បច្ចុប្បន្នណាត្រូវការវាទេ។
          </li>
          <li>
            <strong><code>ssl_prefer_server_ciphers off</code></strong>{' '}
            ឱ្យ client ជ្រើសរើស ដែលមិនអីទេ ព្រោះគ្រប់ cipher ដែលផ្តល់ជូនសុទ្ធតែរឹងមាំ។
            Clients ដែលគ្មាន AES hardware ជ្រើស ChaCha20 ដែលលឿនជាងសម្រាប់ពួកវា។
          </li>
          <li>
            <strong><code>ssl_session_tickets off</code></strong> ការពារ forward
            secrecy លុះត្រាតែអ្នកបង្វិល ticket keys ដោយខ្លួនឯង។
          </li>
          <li>
            <strong>Post-quantum key exchange។</strong> គោលការណ៍ Mozilla
            បច្ចុប្បន្នដាក់ hybrid group <code>X25519MLKEM768</code>
            ជាដំបូងក្នុងបញ្ជី curves។ វាត្រូវការ OpenSSL 3.5 ឬថ្មីជាង។
            បន្ថែមវាពីមុខ <code>ssl_ecdh_curve</code> តែពេល{' '}
            <code>openssl version</code> បង្ហាញ 3.5+ ប៉ុណ្ណោះ បើមិនដូច្នោះទេ
            nginx នឹងមិនចាប់ផ្តើម។
          </li>
        </ul>

        <div className="doc__note">
          <strong>OCSP stapling និង Let&apos;s Encrypt។</strong> មគ្គុទ្ទេសក៍ចាស់ៗ
          ប្រាប់ឱ្យបើក <code>ssl_stapling</code>។ Let&apos;s Encrypt
          បានបញ្ចប់ការគាំទ្រ OCSP ក្នុងឆ្នាំ 2025៖ certificates របស់វាលែងមាន OCSP
          URL ហើយសេវា OCSP របស់វាត្រូវបានបិទ ដោយប្រើ CRLs
          សម្រាប់ការដកហូតវិញ។ ជាមួយ certificates Let&apos;s Encrypt
          ទុក stapling ឱ្យបិទ ព្រោះ nginx នឹងគ្រាន់តែ log ការព្រមាន។
          បើកវាសម្រាប់ CA ដែលនៅតែដំណើរការ OCSP។
        </div>

        <p>
          ពិនិត្យ syntax មុនរាល់ការ reload៖{' '}
          <code>sudo nginx -t &amp;&amp; sudo systemctl reload nginx</code>។
        </p>

        <h2>4. HSTS៖ ប្រើ HTTPS ជានិច្ច</h2>
        <p>
          Redirect ពី HTTP ទៅ HTTPS នៅតែទុក request ដំបូងបង្អស់ជាអក្សរធម្មតា
          ដែលអាចត្រូវគេស្ទាក់ចាប់។ Header <code>Strict-Transport-Security</code>{' '}
          ប្រាប់ browser ឱ្យប្រើ HTTPS សម្រាប់ host នេះរយៈពេល{' '}
          <code>max-age</code> វិនាទី ដូច្នេះការចូលលើកក្រោយមិនសាកល្បង HTTP
          ទាល់តែសោះ ហើយកំហុស certificate មិនអាចចុចរំលងបានទៀតទេ។
        </p>
        <ul>
          <li>ផ្ញើវាតែលើ HTTPS ប៉ុណ្ណោះ។ Browsers មិនអើពើវានៅលើ HTTP ទេ។</li>
          <li>
            ចាប់ផ្តើមជាមួយ <code>max-age</code> ខ្លី ដូចជា <code>300</code>{' '}
            ពេលកំពុងសាកល្បង រួចដំឡើងវាទៅមួយ ឬពីរឆ្នាំ។ Browsers ចងចាំតម្លៃនេះ
            ដូច្នេះកំហុសមួយស្ថិតនៅយូរដូច max-age ដែលអ្នកបានផ្ញើ។
          </li>
          <li>
            <code>includeSubDomains</code> អនុវត្តច្បាប់នេះលើគ្រប់ subdomain
            រួមទាំង hosts ខាងក្នុង និងឧបករណ៍ចាស់ៗ ដែលប្រហែលនៅតែប្រើ HTTP
            តែប៉ុណ្ណោះ។ ធ្វើបញ្ជីពួកវាជាមុនសិន។
          </li>
        </ul>
        <p>
          <strong>Preloading</strong> ដាក់ domain របស់អ្នកក្នុងបញ្ជីមួយដែលមានស្រាប់ក្នុង
          browsers ដូច្នេះសូម្បីតែការចូលលើកដំបូងក៏ប្រើ HTTPS។ វាតម្រូវឱ្យមាន{' '}
          <code>includeSubDomains</code>, max-age យ៉ាងតិចមួយឆ្នាំ និង token{' '}
          <code>preload</code> រួចដាក់ស្នើនៅ hstspreload.org៖
        </p>
        <pre>
          <code>{HSTS_PRELOAD}</code>
        </pre>
        <div className="doc__note">
          Preloading ស្ទើរតែជាអចិន្ត្រៃយ៍។ ការដកចេញត្រូវការច្រើនខែ
          ដើម្បីទៅដល់អ្នកប្រើតាមរយៈ browser releases ហើយក្នុងពេលនោះ subdomain
          ណាដែលគ្មាន HTTPS មិនអាចចូលបាន។ Preload តែពេលប្រាកដថា HTTPS
          សម្រាប់ domain ទាំងមូល អស់រយៈពេលច្រើនឆ្នាំ។
        </div>

        <h2>5. Security headers ដែលសំខាន់</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Header</th>
                <th>តម្លៃដែលណែនាំ</th>
                <th>អ្វីដែលវាធ្វើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Content-Security-Policy</code></td>
                <td>មើលផ្នែកទី 6</td>
                <td>រាយកន្លែងដែល scripts, styles, images និង frames អាចមកពី។ ការការពារខ្លាំងបំផុតប្រឆាំង XSS ក្រោយពីជួសជុល code។</td>
              </tr>
              <tr>
                <td><code>Strict-Transport-Security</code></td>
                <td><code>max-age=63072000</code></td>
                <td>បង្ខំឱ្យប្រើ HTTPS (ផ្នែកទី 4)។</td>
              </tr>
              <tr>
                <td><code>X-Content-Type-Options</code></td>
                <td><code>nosniff</code></td>
                <td>បញ្ឈប់ browser មិនឱ្យទាយប្រភេទ ដូច្នេះ &ldquo;រូបភាព&rdquo; ដែល upload មិនដែលដំណើរការជា script។</td>
              </tr>
              <tr>
                <td>CSP <code>frame-ancestors</code></td>
                <td><code>&apos;none&apos;</code> ឬ <code>&apos;self&apos;</code></td>
                <td>គ្រប់គ្រងថានរណាអាចដាក់ទំព័ររបស់អ្នកក្នុង frame ដែលការពារ clickjacking។ ជំនួស <code>X-Frame-Options</code>។</td>
              </tr>
              <tr>
                <td><code>X-Frame-Options</code></td>
                <td><code>DENY</code></td>
                <td>Header clickjacking ចាស់។ រក្សាវាសម្រាប់ browsers ចាស់ៗ។ ពេលមានទាំងពីរ browsers ទំនើបធ្វើតាម <code>frame-ancestors</code>។</td>
              </tr>
              <tr>
                <td><code>Referrer-Policy</code></td>
                <td><code>strict-origin-when-cross-origin</code></td>
                <td>ផ្ញើតែ origin មិនដែលផ្ញើ paths ពេញដែលមាន tokens ឬ IDs ទៅគេហទំព័រផ្សេងទេ។ នេះជាលំនាំដើមរបស់ browser ប៉ុន្តែការកំណត់វាធ្វើឱ្យច្បាស់លាស់។</td>
              </tr>
              <tr>
                <td><code>Permissions-Policy</code></td>
                <td><code>camera=(), microphone=(), geolocation=()</code></td>
                <td>បិទមុខងារ browser ដែលមានឥទ្ធិពល ដែលគេហទំព័ររបស់អ្នកមិនប្រើ សម្រាប់ទំព័ររបស់អ្នក និង frames ណាដែលនៅខាងក្នុង។</td>
              </tr>
              <tr>
                <td><code>Cross-Origin-Opener-Policy</code></td>
                <td><code>same-origin</code></td>
                <td>ដាក់ទំព័ររបស់អ្នកក្នុង browsing context group ផ្ទាល់ខ្លួន ដូច្នេះ window ដែលវាបើក ឬដែលបើកវា មិនអាចចូលដល់វាបានទេ។ ប្រើ <code>same-origin-allow-popups</code> បើអ្នកពឹងលើ popups OAuth ឬការទូទាត់។</td>
              </tr>
              <tr>
                <td><code>Cross-Origin-Resource-Policy</code></td>
                <td><code>same-origin</code></td>
                <td>បញ្ឈប់គេហទំព័រផ្សេងមិនឱ្យផ្ទុក resources របស់អ្នក ដែលកាត់បន្ថយការលេចធ្លាយតាម side-channel។ ប្រើ <code>cross-origin</code> លើ assets ដែលចង់ឱ្យគេដាក់នៅកន្លែងផ្សេង។</td>
              </tr>
              <tr>
                <td><code>X-XSS-Protection</code></td>
                <td><code>0</code> ឬមិនដាក់</td>
                <td>XSS filter ចាស់ត្រូវបានដកចេញពី browsers ទំនើប ហើយវាខ្លួនឯងអាចត្រូវគេរំលោភ។ កុំបើកវា។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ក្នុង nginx រក្សា headers ក្នុង snippet តែមួយ ហើយ include វា។ Parameter{' '}
          <code>always</code> បន្ថែម header ទៅ error responses (404, 500) ផងដែរ។
          បើគ្មានវា nginx ផ្ញើ headers តែលើ codes ជោគជ័យ និង redirect ប៉ុណ្ណោះ។
        </p>
        <pre>
          <code>{NGINX_HEADERS}</code>
        </pre>

        <h3>អន្ទាក់ការទទួលមរតក add_header</h3>
        <p>
          Block មួយទទួល directives <code>add_header</code> ពី parent របស់វា{' '}
          <em>លុះត្រាតែវាគ្មាន add_header ផ្ទាល់ខ្លួន</em>។{' '}
          <code>add_header Cache-Control</code> តែមួយក្នុង location
          ទម្លាក់គ្រប់ security header សម្រាប់ location នោះដោយស្ងាត់ៗ៖
        </p>
        <pre>
          <code>{INHERIT_GOTCHA}</code>
        </pre>
        <p>
          តែងតែសាកល្បង path មួយពីគ្រប់ location block មិនមែនតែទំព័រដើមទេ។
        </p>

        <h2>6. Content Security Policy ដោយមិនធ្វើឱ្យគេហទំព័រខូច</h2>
        <p>
          Policy ដែលរាយ domains ដែលអនុញ្ញាត ងាយនឹងត្រូវរំលង ពេល domain
          មួយក្នុងចំណោមនោះមានអ្វីដែលអ្នកវាយប្រហារអាចប្រើ។ វិធីដែល web.dev និង OWASP
          ណែនាំគឺ <strong>strict CSP</strong>៖ scripts ដំណើរការតែពេលវាមាន nonce
          ដែល server បានបង្កើតសម្រាប់ response នោះ។
        </p>
        <ul>
          <li>
            <code>&apos;nonce-…&apos;</code>៖ តម្លៃចៃដន្យថ្មីសម្រាប់គ្រប់ response
            ដាក់ទាំងក្នុង header និងលើ tag <code>&lt;script&gt;</code> នីមួយៗ។
            កុំប្រើ nonce ឡើងវិញ ឬសរសេរវាថេរ។
          </li>
          <li>
            <code>&apos;strict-dynamic&apos;</code>៖ scripts ដែល script
            ដែលគួរទុកចិត្តផ្ទុក ក៏ត្រូវបានទុកចិត្តដែរ ដូច្នេះ bundlers និង tag
            loaders នៅតែដំណើរការដោយមិនចាំបាច់រាយ domains។
          </li>
          <li>
            <code>object-src &apos;none&apos;</code> និង{' '}
            <code>base-uri &apos;none&apos;</code> បិទការរំលងទូទៅពីរ។
          </li>
        </ul>
        <p>
          ដាក់ឱ្យប្រើក្នុងរបៀប <strong>Report-Only</strong> ជាមុនសិន៖ browser
          រាយការណ៍អ្វីដែលនឹងត្រូវបិទ ប៉ុន្តែមិនបិទអ្វីទេ។
        </p>
        <pre>
          <code>{CSP_REPORT_ONLY}</code>
        </pre>
        <pre>
          <code>{CSP_NONCE_HTML}</code>
        </pre>
        <p>
          Nonces ត្រូវតែបង្កើតដោយ application ព្រោះ nginx ដែលបម្រើឯកសារ static
          មិនអាចដឹងថា nonce មួយណាទៅក្នុងទំព័រមួយណាទេ។ ក្នុង Express៖
        </p>
        <pre>
          <code>{CSP_EXPRESS}</code>
        </pre>
        <p>
          តាមដាន reports រយៈពេលមួយ ឬពីរសប្តាហ៍ ផ្លាស់ inline event handlers ដូចជា{' '}
          <code>onclick=&quot;…&quot;</code> ទៅក្នុងឯកសារ script (nonces
          មិនគ្របដណ្តប់វាទេ) រួចប្តូរឈ្មោះ header ទៅ{' '}
          <code>Content-Security-Policy</code>។ គេហទំព័រ static សុទ្ធ
          ដែលគ្មាន inline scripts អាចប្រើ policy <code>&apos;self&apos;</code>{' '}
          ដែលសាមញ្ញជាង ពី nginx snippet ខាងលើ។
        </p>

        <h2>7. Headers លើ Vercel និងក្នុង Spring Boot</h2>
        <p>
          លើ Vercel, TLS និង certificates ត្រូវបានគ្រប់គ្រងជំនួសអ្នក។ បន្ថែម headers
          ក្នុង <code>vercel.json</code> (ឬ <code>headers</code> ដូចគ្នាក្នុង{' '}
          <code>vercel.ts</code>)។ ដំណើរការ <code>curl -sI</code> លើ deployment
          របស់អ្នកជាមុនសិន ដើម្បីមើលអ្វីដែល platform ផ្ញើរួចហើយ
          ដើម្បីកុំឱ្យជាន់គ្នា៖
        </p>
        <pre>
          <code>{VERCEL_JSON}</code>
        </pre>
        <p>
          Spring Security ផ្ញើ <code>X-Content-Type-Options</code>,{' '}
          <code>X-Frame-Options: DENY</code>, cache-control headers ហើយលើ HTTPS
          ក៏ផ្ញើ HSTS រួចហើយ។ បន្ថែមផ្នែកដែលនៅសល់ក្នុង filter chain៖
        </p>
        <pre>
          <code>{SPRING_HEADERS}</code>
        </pre>

        <h2>8. Cookies</h2>
        <p>
          Session cookie ដែលគ្មាន <code>Secure</code> ត្រូវបានផ្ញើតាម HTTP
          ធម្មតារាល់ពេល browser ធ្វើ request បែបនោះ ដែលលុបចោលប្រយោជន៍របស់ HTTPS។
          កំណត់ attributes ទាំងនេះលើគ្រប់ session ឬ authentication cookie៖
        </p>
        <ul>
          <li><code>Secure</code>៖ ផ្ញើតែលើ HTTPS ប៉ុណ្ណោះ។</li>
          <li><code>HttpOnly</code>៖ JavaScript មិនអាចអានបាន ដូច្នេះ bug XSS មិនអាចលួចវាដោយផ្ទាល់។</li>
          <li><code>SameSite=Lax</code> (ឬ <code>Strict</code>)៖ មិនត្រូវបានផ្ញើលើ cross-site requests ភាគច្រើន ដែលបិទ CSRF ភាគច្រើន។</li>
          <li>បុព្វបទឈ្មោះ <code>__Host-</code>៖ browser ទទួល cookie តែពេលមាន <code>Secure</code>, <code>Path=/</code> និងគ្មាន <code>Domain</code> ដូច្នេះ subdomain មិនអាចសរសេរជាន់វាបានទេ។</li>
        </ul>
        <pre>
          <code>{COOKIES}</code>
        </pre>

        <h2>9. សាកល្បងលទ្ធផល</h2>
        <pre>
          <code>{TESTING}</code>
        </pre>
        <p>បន្ទាប់មកដំណើរការ scanners online ឥតគិតថ្លៃលើគេហទំព័រសាធារណៈ៖</p>
        <ul>
          <li>
            <Ext href="https://www.ssllabs.com/ssltest/">Qualys SSL Labs</Ext>
            ៖ certificate chain, protocols និង ciphers។ Profile intermediate
            គួរទទួលបានពិន្ទុ A ឬល្អជាង។
          </li>
          <li>
            <Ext href="https://developer.mozilla.org/en-US/observatory">MDN HTTP Observatory</Ext>
            ៖ headers, cookies និង redirects ជាមួយដំបូន្មានសម្រាប់ការរកឃើញនីមួយៗ។
          </li>
          <li>
            <Ext href="https://securityheaders.com/">securityheaders.com</Ext>
            ៖ ការដាក់ពិន្ទុរហ័សលើ response headers។
          </li>
        </ul>
        <p>
          ដំណើរការពួកវាម្តងទៀតក្រោយរាល់ការផ្លាស់ប្តូរការកំណត់ server ឬ CDN
          ហើយបន្ថែមការពិនិត្យ <code>curl -sI</code> សម្រាប់ headers សំខាន់ៗ
          ទៅក្នុង deployment pipeline ដូច្នេះការថយក្រោយធ្វើឱ្យ build បរាជ័យ។
        </p>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គ្រប់ hostname បម្រើ HTTPS ហើយ HTTP redirect ទៅវាដោយ 301។</li>
          <li>Certificates បន្តដោយស្វ័យប្រវត្តិ <code>certbot renew --dry-run</code> ជោគជ័យ ហើយ nginx reload ក្រោយការបន្ត។</li>
          <li>TLS ធ្វើតាម profile intermediate របស់ Mozilla៖ តែ TLS 1.2 និង 1.3 ប៉ុណ្ណោះ។</li>
          <li>OCSP stapling ត្រូវបានបិទសម្រាប់ certificates Let&apos;s Encrypt។</li>
          <li>HSTS ត្រូវបានផ្ញើជាមួយ <code>always</code>។ <code>includeSubDomains</code> និង preload ត្រូវបានបន្ថែមតែក្រោយពិនិត្យគ្រប់ subdomain។</li>
          <li>Security headers នៅក្នុង snippet តែមួយ ហើយគ្រប់ location ដែលមាន <code>add_header</code> ផ្ទាល់ខ្លួន include វា (ឬប្រើ <code>add_header_inherit merge</code>)។</li>
          <li>CSP បានដំណើរការក្នុងរបៀប Report-Only មុនពេលអនុវត្ត ហើយប្រើ nonces តាម response ជាមួយ <code>&apos;strict-dynamic&apos;</code>។</li>
          <li>Session cookies មាន <code>Secure</code>, <code>HttpOnly</code> និង <code>SameSite</code>។</li>
          <li>CDN ផ្ទៀងផ្ទាត់ certificate របស់ origin ហើយ origin មិនអាចចូលបានតាម HTTP ធម្មតា។</li>
          <li>SSL Labs និង HTTP Observatory ត្រូវបានដំណើរការ ហើយការពិនិត្យ headers ដំណើរការក្នុង CI។</li>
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
