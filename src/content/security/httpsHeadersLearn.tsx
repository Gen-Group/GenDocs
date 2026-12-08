import type { LocalizedLearn } from './learnTypes'

const LAB_SETUP = `mkdir -p headers-lab/conf.d headers-lab/html && cd headers-lab

cat > html/index.html <<'EOF'
<!doctype html>
<title>Headers lab</title>
<h1>Hello</h1>
<script>document.querySelector('h1').textContent = 'Hello from inline JS'</script>
EOF

cat > conf.d/default.conf <<'EOF'
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;
}
EOF

docker run --rm -d --name headers-lab -p 8080:80 \\
  -v "$PWD/conf.d:/etc/nginx/conf.d:ro" \\
  -v "$PWD/html:/usr/share/nginx/html:ro" \\
  nginx:stable

curl -I http://localhost:8080/`

const LAB_RELOAD = `# After editing conf.d/default.conf
docker exec headers-lab nginx -t
docker exec headers-lab nginx -s reload
curl -I http://localhost:8080/

# When you are done
docker stop headers-lab`

const LAB_ANSWER = `server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
    add_header Content-Security-Policy "frame-ancestors 'none'" always;
}`

const CSP_RO = `add_header Content-Security-Policy-Report-Only "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'" always;`

const CSP_FIX = `<!-- html/index.html -->
<!doctype html>
<title>Headers lab</title>
<h1>Hello</h1>
<script src="/app.js"></script>

// html/app.js
document.querySelector('h1').textContent = 'Hello from app.js'`

const TLS_CHECK = `# Who issued the certificate, and when does it expire?
openssl s_client -connect github.com:443 -servername github.com </dev/null 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates

# Does the site send HSTS?
curl -sI https://github.com | grep -i strict-transport-security`

export const httpsHeadersLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'What HTTPS protects, and what it leaves to you.',
        'How to get and renew a free certificate with Certbot.',
        'A modern nginx TLS setup and how HSTS keeps users on HTTPS.',
        'Which security headers matter, including a CSP you can roll out safely.',
        'How to test the result from the command line and online.',
      ],
    },
    terms: [
      { term: 'TLS', meaning: 'The encryption behind HTTPS. It hides and protects data while it travels between browser and server.' },
      { term: 'Certificate', meaning: 'A file that proves a server really owns a domain name, signed by a trusted authority.' },
      { term: 'HSTS', meaning: 'A header that tells the browser to use only HTTPS for your site from now on.' },
      { term: 'Security header', meaning: 'An HTTP response header that turns on a browser protection, such as blocking framing.' },
      { term: 'CSP', meaning: 'Content Security Policy: a header that lists where scripts and other content may load from.' },
      { term: 'Report-Only', meaning: 'A CSP mode that only reports what would be blocked, so you can test a policy without breaking the site.' },
    ],
    exercises: [
      {
        title: 'Add security headers to a local nginx',
        goal: 'See which headers are missing, add them, and confirm they are sent.',
        task: (
          <>
            <p>You need Docker. Build a small lab on your own machine:</p>
            <pre>
              <code>{LAB_SETUP}</code>
            </pre>
            <p>
              Note which security headers are missing. Add four of them from
              section 5 to <code>conf.d/default.conf</code>, then reload and check:
            </p>
            <pre>
              <code>{LAB_RELOAD}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Use <code>add_header … always;</code> so the header is also sent on
            error responses. If you later add <code>add_header</code> inside a{' '}
            <code>location</code>, the server-level ones stop applying there.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{LAB_ANSWER}</code>
            </pre>
            <p>
              <code>curl -I</code> now lists all four. HSTS is left out on
              purpose: it only counts over HTTPS, and this lab uses plain HTTP.
            </p>
          </>
        ),
      },
      {
        title: 'Try a CSP in Report-Only mode',
        goal: 'Find what a strict policy would block before you enforce it.',
        task: (
          <>
            <p>In the same lab, add this line to the server block and reload:</p>
            <pre>
              <code>{CSP_RO}</code>
            </pre>
            <ol>
              <li>Open <code>http://localhost:8080/</code> with the browser DevTools console open.</li>
              <li>Read the report-only message. Does the page still work?</li>
              <li>Change the page so the policy has nothing to report.</li>
            </ol>
          </>
        ),
        hint: (
          <p>
            <code>script-src &apos;self&apos;</code> allows script files from your
            own site, but not inline <code>&lt;script&gt;</code> blocks.
          </p>
        ),
        answer: (
          <>
            <p>
              The console reports the inline script, but the page still works
              because Report-Only blocks nothing. Move the script to a file:
            </p>
            <pre>
              <code>{CSP_FIX}</code>
            </pre>
            <p>
              Once the console is clean, rename the header to{' '}
              <code>Content-Security-Policy</code> to enforce it.
            </p>
          </>
        ),
      },
      {
        title: 'Read a real certificate and HSTS header',
        goal: 'Learn to check any public site’s TLS setup from the terminal.',
        task: (
          <>
            <p>These commands only read public information:</p>
            <pre>
              <code>{TLS_CHECK}</code>
            </pre>
            <p>
              Answer: who issued the certificate, when does it expire, and how
              long does the browser remember the HSTS rule?
            </p>
          </>
        ),
        hint: (
          <p>
            <code>max-age</code> is in seconds. 31,536,000 seconds is one year.
          </p>
        ),
        answer: (
          <p>
            <code>issuer=</code> names the certificate authority, and{' '}
            <code>notAfter=</code> is the expiry date. The HSTS header has a{' '}
            <code>max-age</code> of 31536000 (one year), plus{' '}
            <code>includeSubdomains</code> and <code>preload</code>, so browsers
            will use only HTTPS for every subdomain. Run the same commands
            against your own site after you deploy.
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'What does HTTPS NOT protect you from?',
        options: [
          'Someone on the café Wi-Fi reading the traffic',
          'An XSS bug in your own page',
          'Someone changing the page while it travels',
        ],
        correct: 1,
        explanation: 'TLS protects data in transit. Bugs in your application, such as XSS or SQL injection, are untouched by it.',
      },
      {
        question: 'What does HSTS do?',
        options: [
          'Encrypts the cookies',
          'Tells the browser to use only HTTPS for the site from now on',
          'Renews the certificate automatically',
        ],
        correct: 1,
        explanation: 'After the browser has seen HSTS once, it upgrades every future visit to HTTPS before any request is sent.',
      },
      {
        question: 'How should you roll out a new, strict CSP?',
        options: [
          'Enforce it directly in production',
          'Start with Content-Security-Policy-Report-Only and fix the reports',
          'Add unsafe-inline so nothing breaks',
        ],
        correct: 1,
        explanation: 'Report-Only shows what would break without breaking it. unsafe-inline removes most of the protection against XSS.',
      },
      {
        question: 'You set add_header at server level, then add one add_header inside a location. What happens in that location?',
        options: [
          'Both sets of headers are sent',
          'Only the location’s headers are sent',
          'nginx refuses to start',
        ],
        correct: 1,
        explanation: 'nginx only inherits add_header from the level above when the current level has none. Repeat the headers, or use an include file.',
      },
      {
        question: 'What does X-Content-Type-Options: nosniff do?',
        options: [
          'Stops the browser from guessing a file’s type',
          'Stops the page from being framed',
          'Hides the server version',
        ],
        correct: 0,
        explanation: 'With nosniff, the browser trusts the declared Content-Type, so an uploaded text file cannot be run as a script.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 14,
      level: 'intermediate',
      points: [
        'អ្វីដែល HTTPS ការពារ និងអ្វីដែលវាទុកឱ្យអ្នកទទួលខុសត្រូវ។',
        'របៀបទទួល និងបន្តសុពលភាព certificate ឥតគិតថ្លៃដោយ Certbot។',
        'ការរៀបចំ TLS ទំនើបលើ nginx និងរបៀបដែល HSTS រក្សាអ្នកប្រើឱ្យនៅលើ HTTPS។',
        'Security headers ណាខ្លះសំខាន់ រួមទាំង CSP ដែលអ្នកអាចដាក់ប្រើដោយសុវត្ថិភាព។',
        'របៀបតេស្តលទ្ធផលពី command line និងតាមអ៊ីនធឺណិត។',
      ],
    },
    terms: [
      { term: 'TLS', meaning: 'ការអ៊ិនគ្រីបនៅពីក្រោយ HTTPS។ វាលាក់ និងការពារទិន្នន័យពេលវាធ្វើដំណើររវាង browser និង server។' },
      { term: 'Certificate', meaning: 'File ដែលបញ្ជាក់ថា server ពិតជាម្ចាស់ domain name ដែលចុះហត្ថលេខាដោយស្ថាប័នដែលគួរទុកចិត្ត។' },
      { term: 'HSTS', meaning: 'Header ដែលប្រាប់ browser ឱ្យប្រើតែ HTTPS សម្រាប់គេហទំព័ររបស់អ្នកចាប់ពីពេលនេះតទៅ។' },
      { term: 'Security header', meaning: 'HTTP response header ដែលបើកការការពាររបស់ browser ដូចជាការរារាំងការដាក់ក្នុង frame។' },
      { term: 'CSP', meaning: 'Content Security Policy៖ header ដែលរាយកន្លែងដែល scripts និងមាតិកាផ្សេងទៀតអាចផ្ទុកពីបាន។' },
      { term: 'Report-Only', meaning: 'Mode របស់ CSP ដែលគ្រាន់តែរាយការណ៍អ្វីដែលនឹងត្រូវរារាំង ដូច្នេះអ្នកអាចតេស្ត policy ដោយមិនធ្វើឱ្យគេហទំព័រខូច។' },
    ],
    exercises: [
      {
        title: 'បន្ថែម security headers ទៅ nginx លើម៉ាស៊ីន',
        goal: 'មើលថា headers ណាខ្លះបាត់ បន្ថែមវា និងបញ្ជាក់ថាវាត្រូវបានផ្ញើ។',
        task: (
          <>
            <p>អ្នកត្រូវការ Docker។ បង្កើត lab តូចមួយលើម៉ាស៊ីនផ្ទាល់ខ្លួន៖</p>
            <pre>
              <code>{LAB_SETUP}</code>
            </pre>
            <p>
              កត់សម្គាល់ថា security headers ណាខ្លះបាត់។ បន្ថែមបួនក្នុងចំណោមវាពីផ្នែកទី 5
              ទៅ <code>conf.d/default.conf</code> រួច reload និងពិនិត្យ៖
            </p>
            <pre>
              <code>{LAB_RELOAD}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            ប្រើ <code>add_header … always;</code> ដើម្បីឱ្យ header ក៏ត្រូវបានផ្ញើលើ
            error responses ដែរ។ បើក្រោយមកអ្នកបន្ថែម <code>add_header</code> ក្នុង{' '}
            <code>location</code> មួយ headers កម្រិត server នឹងឈប់អនុវត្តនៅទីនោះ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{LAB_ANSWER}</code>
            </pre>
            <p>
              ឥឡូវ <code>curl -I</code> បង្ហាញទាំងបួន។ HSTS ត្រូវបានទុកចោលដោយចេតនា៖
              វាមានប្រសិទ្ធភាពតែតាម HTTPS ហើយ lab នេះប្រើ HTTP ធម្មតា។
            </p>
          </>
        ),
      },
      {
        title: 'សាកល្បង CSP ក្នុង mode Report-Only',
        goal: 'រកអ្វីដែល policy តឹងរ៉ឹងនឹងរារាំង មុនពេលអ្នកអនុវត្តវាពិតប្រាកដ។',
        task: (
          <>
            <p>ក្នុង lab ដដែល បន្ថែមបន្ទាត់នេះទៅ server block រួច reload៖</p>
            <pre>
              <code>{CSP_RO}</code>
            </pre>
            <ol>
              <li>បើក <code>http://localhost:8080/</code> ដោយបើក console របស់ DevTools ក្នុង browser។</li>
              <li>អានសារ report-only។ តើទំព័រនៅតែដំណើរការឬទេ?</li>
              <li>ផ្លាស់ប្តូរទំព័រ ដើម្បីឱ្យ policy គ្មានអ្វីត្រូវរាយការណ៍។</li>
            </ol>
          </>
        ),
        hint: (
          <p>
            <code>script-src &apos;self&apos;</code> អនុញ្ញាត script files ពីគេហទំព័ររបស់អ្នក
            ប៉ុន្តែមិនអនុញ្ញាត blocks <code>&lt;script&gt;</code> inline ទេ។
          </p>
        ),
        answer: (
          <>
            <p>
              Console រាយការណ៍ពី inline script ប៉ុន្តែទំព័រនៅតែដំណើរការ
              ព្រោះ Report-Only មិនរារាំងអ្វីទេ។ ផ្លាស់ script ទៅក្នុង file មួយ៖
            </p>
            <pre>
              <code>{CSP_FIX}</code>
            </pre>
            <p>
              នៅពេល console ស្អាត ប្តូរឈ្មោះ header ទៅ{' '}
              <code>Content-Security-Policy</code> ដើម្បីអនុវត្តវាពិតប្រាកដ។
            </p>
          </>
        ),
      },
      {
        title: 'អាន certificate និង HSTS header ពិតប្រាកដ',
        goal: 'រៀនពិនិត្យការរៀបចំ TLS របស់គេហទំព័រសាធារណៈណាមួយពី terminal។',
        task: (
          <>
            <p>Commands ទាំងនេះគ្រាន់តែអានព័ត៌មានសាធារណៈប៉ុណ្ណោះ៖</p>
            <pre>
              <code>{TLS_CHECK}</code>
            </pre>
            <p>
              ឆ្លើយ៖ អ្នកណាចេញ certificate, វាផុតកំណត់នៅពេលណា
              និង browser ចងចាំច្បាប់ HSTS រយៈពេលប៉ុន្មាន?
            </p>
          </>
        ),
        hint: (
          <p>
            <code>max-age</code> គិតជាវិនាទី។ 31,536,000 វិនាទីស្មើនឹងមួយឆ្នាំ។
          </p>
        ),
        answer: (
          <p>
            <code>issuer=</code> ដាក់ឈ្មោះស្ថាប័នចេញ certificate ហើយ{' '}
            <code>notAfter=</code> ជាកាលបរិច្ឆេទផុតកំណត់។ HSTS header មាន{' '}
            <code>max-age</code> 31536000 (មួយឆ្នាំ) បូក{' '}
            <code>includeSubdomains</code> និង <code>preload</code> ដូច្នេះ browsers
            នឹងប្រើតែ HTTPS សម្រាប់គ្រប់ subdomain។ ដំណើរការ commands ដដែលនេះ
            លើគេហទំព័ររបស់អ្នកបន្ទាប់ពីអ្នក deploy។
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើ HTTPS មិនការពារអ្នកពីអ្វី?',
        options: [
          'នរណាម្នាក់លើ Wi-Fi ហាងកាហ្វេអានចរាចរណ៍',
          'កំហុស XSS ក្នុងទំព័ររបស់អ្នកផ្ទាល់',
          'នរណាម្នាក់កែប្រែទំព័រពេលវាកំពុងធ្វើដំណើរ',
        ],
        correct: 1,
        explanation: 'TLS ការពារទិន្នន័យពេលធ្វើដំណើរ។ កំហុសក្នុង application របស់អ្នក ដូចជា XSS ឬ SQL injection មិនត្រូវបានវាប៉ះពាល់ទេ។',
      },
      {
        question: 'តើ HSTS ធ្វើអ្វី?',
        options: [
          'អ៊ិនគ្រីប cookies',
          'ប្រាប់ browser ឱ្យប្រើតែ HTTPS សម្រាប់គេហទំព័រចាប់ពីពេលនេះតទៅ',
          'បន្តសុពលភាព certificate ដោយស្វ័យប្រវត្តិ',
        ],
        correct: 1,
        explanation: 'បន្ទាប់ពី browser បានឃើញ HSTS ម្តង វា upgrade ការចូលមើលនាពេលអនាគតទាំងអស់ទៅ HTTPS មុនពេលផ្ញើ request ណាមួយ។',
      },
      {
        question: 'តើអ្នកគួរដាក់ប្រើ CSP ថ្មីដ៏តឹងរ៉ឹងដោយរបៀបណា?',
        options: [
          'អនុវត្តវាដោយផ្ទាល់ក្នុង production',
          'ចាប់ផ្តើមជាមួយ Content-Security-Policy-Report-Only ហើយជួសជុលរបាយការណ៍',
          'បន្ថែម unsafe-inline ដើម្បីកុំឱ្យអ្វីខូច',
        ],
        correct: 1,
        explanation: 'Report-Only បង្ហាញអ្វីដែលនឹងខូចដោយមិនធ្វើឱ្យវាខូច។ unsafe-inline លុបការការពារភាគច្រើនប្រឆាំងនឹង XSS។',
      },
      {
        question: 'អ្នកកំណត់ add_header នៅកម្រិត server រួចបន្ថែម add_header មួយក្នុង location។ តើមានអ្វីកើតឡើងក្នុង location នោះ?',
        options: [
          'Headers ទាំងពីរក្រុមត្រូវបានផ្ញើ',
          'មានតែ headers របស់ location ប៉ុណ្ណោះត្រូវបានផ្ញើ',
          'nginx បដិសេធមិនព្រមចាប់ផ្តើម',
        ],
        correct: 1,
        explanation: 'nginx ទទួលមរតក add_header ពីកម្រិតខាងលើ តែនៅពេលកម្រិតបច្ចុប្បន្នគ្មានវាប៉ុណ្ណោះ។ សរសេរ headers ឡើងវិញ ឬប្រើ include file។',
      },
      {
        question: 'តើ X-Content-Type-Options: nosniff ធ្វើអ្វី?',
        options: [
          'រារាំង browser មិនឱ្យទាយប្រភេទ file',
          'រារាំងទំព័រមិនឱ្យត្រូវបានដាក់ក្នុង frame',
          'លាក់ version របស់ server',
        ],
        correct: 0,
        explanation: 'ជាមួយ nosniff browser ទុកចិត្ត Content-Type ដែលបានប្រកាស ដូច្នេះ text file ដែលបាន upload មិនអាចដំណើរការជា script បានទេ។',
      },
    ],
  },
}
