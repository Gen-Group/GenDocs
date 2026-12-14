import type { LocalizedLearn } from '../security/learnTypes'

const SHUTDOWN_TASK = `# Use config.js, logger.js and server.js from sections 2-4,
# but start with a server.js that has NO shutdown code.

npm init -y && npm pkg set type=module && npm install pino
DATABASE_URL=x PORT=3100 node server.js &
curl localhost:3100/slow &        # takes 2 seconds
sleep 0.3; kill -TERM %1          # stop the server while it runs
wait`

const SHUTDOWN_BEFORE = `# Without a SIGTERM handler
curl: (52) Empty reply from server   # the slow request is cut off
{"level":30,"port":3100,"msg":"listening"}
# the process exits at once; no "shutting down" line is logged`

const SHUTDOWN_AFTER = `# With the shutdown() function from section 4
slow request finished
{"level":30,"port":3100,"msg":"listening"}
{"level":30,"signal":"SIGTERM","msg":"shutting down"}
{"level":30,"msg":"closed cleanly"}
# exit code 0`

const NPM_TASK = `# Build the image from section 6, then a second one that starts with npm
sed 's/CMD \\["node", "server.js"\\]/CMD ["npm", "start"]/' Dockerfile > Dockerfile.npm
docker build -t shop-api:node .
docker build -f Dockerfile.npm -t shop-api:npm .

docker run -d --name a -e DATABASE_URL=x shop-api:node
docker run -d --name b -e DATABASE_URL=x shop-api:npm
sleep 2
docker stop a b
docker logs a; docker logs b
docker inspect a b --format '{{.Name}} exit={{.State.ExitCode}}'`

const NPM_RESULT = `# a: CMD ["node", "server.js"]
{"level":30,"port":3000,"msg":"listening"}
{"level":30,"signal":"SIGTERM","msg":"shutting down"}
{"level":30,"msg":"closed cleanly"}
/a exit=0

# b: CMD ["npm", "start"]
> shop-api@1.0.0 start
> node server.js
{"level":30,"port":3000,"msg":"listening"}
npm error path /app
npm error command failed
npm error signal SIGTERM
npm error command sh -c node server.js
/b exit=1`

const PERM_TASK = `# Start the server from section 4 with the Permission Model on
DATABASE_URL=x PORT=3102 node --permission server.js

# Read each error, add ONE flag that fixes it, and try again.
# Stop when the server answers:
curl localhost:3102/healthz`

const PERM_ANSWER = `$ node --permission server.js
Error: Access to this API has been restricted. Use --allow-fs-read to manage permissions.
  code: 'ERR_ACCESS_DENIED', permission: 'FileSystemRead',
  resource: '/.../config.js'

$ node --permission --allow-fs-read=./ server.js
Error: Access to this API has been restricted. Use --allow-net to manage permissions.

$ node --permission --allow-fs-read=./ --allow-net server.js
(node:39088) ExperimentalWarning: The flag --allow-net is under experimental phase.
{"level":30,"port":3102,"msg":"listening"}

$ curl localhost:3102/healthz
ok`

export const productionLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 17,
      level: 'advanced',
      points: [
        'How to read and check configuration from environment variables, and what NODE_ENV really does.',
        'How to write JSON logs with secrets redacted, and add health checks and a graceful shutdown.',
        'How to run Node.js under systemd or in a small, non-root Docker image.',
        'What the Permission Model protects against, and what it does not.',
        'Why blocking the event loop hurts every request, and how to stay on a supported LTS version.',
      ],
    },
    terms: [
      { term: 'Environment variable', meaning: 'A setting given to the process by the system that starts it, instead of being written in the code.' },
      { term: 'Graceful shutdown', meaning: 'Stopping a server so it refuses new work, finishes the requests it already has, then exits.' },
      { term: 'SIGTERM', meaning: 'The signal platforms send to ask a process to stop. SIGKILL follows if it does not stop in time.' },
      { term: 'Liveness / readiness', meaning: 'Two health checks: "is the process alive?" (restart it if not) and "can it take traffic now?" (route around it if not).' },
      { term: 'Event loop', meaning: 'The single thread that runs your JavaScript. While it is blocked, no other request is handled.' },
      { term: 'Permission Model', meaning: 'A Node.js mode (--permission) that denies file, network and process access unless flags allow it.' },
      { term: 'LTS', meaning: 'Long-term support: a release line that gets fixes for 30 months. Production should run one.' },
    ],
    exercises: [
      {
        title: 'Stop without dropping a request',
        goal: 'See what SIGTERM does to a server with and without a shutdown handler.',
        task: (
          <>
            <pre>
              <code>{SHUTDOWN_TASK}</code>
            </pre>
            <p>
              What happens to the slow request? Then add the{' '}
              <code>shutdown()</code> function from section 4 and run the same
              steps again.
            </p>
          </>
        ),
        hint: (
          <p>
            By default Node.js exits immediately on SIGTERM. Registering{' '}
            <code>process.on(&apos;SIGTERM&apos;, ...)</code> replaces that
            default with your code.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SHUTDOWN_BEFORE}</code>
            </pre>
            <pre>
              <code>{SHUTDOWN_AFTER}</code>
            </pre>
            <p>
              With the handler, <code>server.close()</code> stops new
              connections but waits for the request in flight, which finishes
              normally. Both outputs are from real runs.
            </p>
          </>
        ),
      },
      {
        title: 'Why CMD should run node, not npm start',
        goal: 'Compare how two images react to docker stop.',
        task: (
          <>
            <pre>
              <code>{NPM_TASK}</code>
            </pre>
            <p>Which container shuts down cleanly? Look at the logs and exit codes.</p>
          </>
        ),
        hint: (
          <p>
            In image <code>b</code>, the process that receives the signal is
            npm, not your app. Look for the &ldquo;shutting down&rdquo; line.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{NPM_RESULT}</code>
            </pre>
            <p>
              Container <code>a</code> logs the shutdown and exits with 0.
              In container <code>b</code>, npm runs the app through{' '}
              <code>sh -c</code>; the app never logs &ldquo;shutting
              down&rdquo;, npm reports an error and the exit code is 1. In
              production that means cut-off requests and noisy alerts. Use{' '}
              <code>CMD [&quot;node&quot;, &quot;server.js&quot;]</code>.
            </p>
          </>
        ),
      },
      {
        title: 'Run the API with the fewest permissions',
        goal: 'Use the Permission Model and find exactly which permissions the app needs.',
        task: (
          <>
            <pre>
              <code>{PERM_TASK}</code>
            </pre>
            <p>Which flags did you need? Why not simply allow everything?</p>
          </>
        ),
        hint: (
          <p>
            Each <code>ERR_ACCESS_DENIED</code> message names the flag to use.
            Allow only the app folder for reading, not <code>*</code>.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{PERM_ANSWER}</code>
            </pre>
            <p>
              The app needs to read its own folder and use the network. It
              cannot write files, start other programs or load native add-ons,
              so a bug or a bad dependency cannot do those things by mistake.
              Remember that this is a seat belt for trusted code, not a sandbox
              for malicious code, and that <code>--allow-net</code> is still
              experimental.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'What does Node.js itself do with NODE_ENV=production?',
        options: [
          'It turns on a faster JavaScript engine',
          'Nothing; only some libraries read it',
          'It disables console.log',
        ],
        correct: 1,
        explanation: 'Node.js ignores NODE_ENV. Libraries such as Express read it, so set it, but do not build your own behaviour on it.',
      },
      {
        question: 'Your liveness endpoint checks the database. The database goes down for a minute. What happens?',
        options: [
          'Nothing, liveness is only informational',
          'Every instance is marked dead and restarted, which makes the outage worse',
          'Traffic is moved to a healthy region automatically',
        ],
        correct: 1,
        explanation: 'Liveness should only answer "is this process alive?". Put dependency checks in readiness, which removes the instance from the load balancer instead of restarting it.',
      },
      {
        question: 'A request handler calls pbkdf2Sync. What is the effect under load?',
        options: [
          'Only that request is slower',
          'Every request waits, because the event loop is blocked',
          'Node.js moves it to another thread automatically',
        ],
        correct: 1,
        explanation: 'In the test on this page, p99 latency was 1.7 s with the sync call and 0.33 s with the async one.',
      },
      {
        question: 'What does the Permission Model protect against?',
        options: [
          'Malicious packages that try to escape it',
          'Your own trusted code accessing files, network or processes it was not meant to',
          'All DDoS attacks',
        ],
        correct: 1,
        explanation: 'The docs call it a seat belt for trusted code. Malicious code can bypass it, so it is an extra layer, not a sandbox.',
      },
      {
        question: 'Which Node.js line should a new production service use in December 2026?',
        options: ['20.x', '26.x (Active LTS)', '27.x (Alpha)'],
        correct: 1,
        explanation: '20.x reached end-of-life in April 2026 and 27.x is still Alpha. 26.x is the Active LTS line, supported until April 2029.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 17,
      level: 'advanced',
      points: [
        'របៀបអាន និងពិនិត្យ configuration ពី environment variables ហើយ NODE_ENV ពិតជាធ្វើអ្វី។',
        'របៀបសរសេរ JSON logs ដោយលាក់ secrets ហើយបន្ថែម health checks និង graceful shutdown។',
        'របៀបដំណើរការ Node.js ក្រោម systemd ឬក្នុង Docker image តូច ដែលមិនមែន root។',
        'អ្វីដែល Permission Model ការពារ និងអ្វីដែលវាមិនការពារ។',
        'ហេតុអ្វីការរារាំង event loop ប៉ះពាល់គ្រប់ request ហើយរបៀបនៅលើកំណែ LTS ដែលនៅទទួលការគាំទ្រ។',
      ],
    },
    terms: [
      { term: 'Environment variable', meaning: 'Setting ដែលប្រព័ន្ធដែលចាប់ផ្តើម process ផ្តល់ឱ្យវា ជំនួសឱ្យការសរសេរក្នុងកូដ។' },
      { term: 'Graceful shutdown', meaning: 'ការបញ្ឈប់ server ដើម្បីឱ្យវាបដិសេធការងារថ្មី បញ្ចប់ requests ដែលវាមានរួច ហើយចេញ។' },
      { term: 'SIGTERM', meaning: 'Signal ដែល platforms ផ្ញើដើម្បីស្នើឱ្យ process ឈប់។ SIGKILL នឹងមកតាម បើវាមិនឈប់ទាន់ពេល។' },
      { term: 'Liveness / readiness', meaning: 'Health checks ពីរ៖ "process នៅរស់ទេ?" (restart បើមិនរស់) និង "វាអាចទទួល traffic ឥឡូវបានទេ?" (បង្វែរ traffic ចេញ បើមិនបាន)។' },
      { term: 'Event loop', meaning: 'Thread តែមួយដែលដំណើរការ JavaScript របស់អ្នក។ ពេលវាត្រូវបានរារាំង គ្មាន request ផ្សេងត្រូវបានដោះស្រាយទេ។' },
      { term: 'Permission Model', meaning: 'Mode មួយរបស់ Node.js (--permission) ដែលបដិសេធការចូលប្រើឯកសារ បណ្តាញ និង processes លុះត្រាតែ flags អនុញ្ញាត។' },
      { term: 'LTS', meaning: 'Long-term support៖ release line ដែលទទួលការជួសជុលរយៈពេល 30 ខែ។ Production គួរប្រើវា។' },
    ],
    exercises: [
      {
        title: 'ឈប់ដោយមិនបោះបង់ request',
        goal: 'មើលថា SIGTERM ធ្វើអ្វីចំពោះ server ដែលមាន និងគ្មាន shutdown handler។',
        task: (
          <>
            <pre>
              <code>{SHUTDOWN_TASK}</code>
            </pre>
            <p>
              តើមានអ្វីកើតឡើងចំពោះ request យឺត? បន្ទាប់មកបន្ថែម function{' '}
              <code>shutdown()</code> ពីផ្នែកទី 4 ហើយធ្វើជំហានដដែលម្តងទៀត។
            </p>
          </>
        ),
        hint: (
          <p>
            តាមលំនាំដើម Node.js ចេញភ្លាមៗពេលទទួល SIGTERM។ ការចុះឈ្មោះ{' '}
            <code>process.on(&apos;SIGTERM&apos;, ...)</code> ជំនួសលំនាំដើមនោះដោយកូដរបស់អ្នក។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SHUTDOWN_BEFORE}</code>
            </pre>
            <pre>
              <code>{SHUTDOWN_AFTER}</code>
            </pre>
            <p>
              ជាមួយ handler <code>server.close()</code> បញ្ឈប់ connections ថ្មី
              ប៉ុន្តែរង់ចាំ request ដែលកំពុងដំណើរការ ដែលបញ្ចប់ធម្មតា។ Outputs ទាំងពីរមកពីការដំណើរការពិត។
            </p>
          </>
        ),
      },
      {
        title: 'ហេតុអ្វី CMD គួរដំណើរការ node មិនមែន npm start',
        goal: 'ប្រៀបធៀបរបៀបដែល images ពីរឆ្លើយតបនឹង docker stop។',
        task: (
          <>
            <pre>
              <code>{NPM_TASK}</code>
            </pre>
            <p>Container ណាដែលបិទយ៉ាងស្អាត? មើល logs និង exit codes។</p>
          </>
        ),
        hint: (
          <p>
            ក្នុង image <code>b</code> process ដែលទទួល signal គឺ npm មិនមែន app
            របស់អ្នកទេ។ រកមើលជួរ &ldquo;shutting down&rdquo;។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{NPM_RESULT}</code>
            </pre>
            <p>
              Container <code>a</code> log ការបិទ ហើយចេញដោយ 0។ ក្នុង container{' '}
              <code>b</code> npm ដំណើរការ app តាម <code>sh -c</code>; app មិនដែល
              log &ldquo;shutting down&rdquo; ទេ npm រាយការណ៍ error ហើយ exit code
              គឺ 1។ ក្នុង production នោះមានន័យថា requests ត្រូវកាត់ផ្តាច់ និង alerts
              រំខាន។ ប្រើ <code>CMD [&quot;node&quot;, &quot;server.js&quot;]</code>។
            </p>
          </>
        ),
      },
      {
        title: 'ដំណើរការ API ជាមួយសិទ្ធិតិចបំផុត',
        goal: 'ប្រើ Permission Model ហើយរកឱ្យឃើញច្បាស់ថា app ត្រូវការសិទ្ធិអ្វីខ្លះ។',
        task: (
          <>
            <pre>
              <code>{PERM_TASK}</code>
            </pre>
            <p>តើអ្នកត្រូវការ flags ណាខ្លះ? ហេតុអ្វីមិនអនុញ្ញាតទាំងអស់តែម្តង?</p>
          </>
        ),
        hint: (
          <p>
            សារ <code>ERR_ACCESS_DENIED</code> នីមួយៗប្រាប់ឈ្មោះ flag ដែលត្រូវប្រើ។
            អនុញ្ញាតឱ្យអានតែ folder របស់ app មិនមែន <code>*</code> ទេ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{PERM_ANSWER}</code>
            </pre>
            <p>
              App ត្រូវការអាន folder ផ្ទាល់ខ្លួន និងប្រើបណ្តាញ។ វាមិនអាចសរសេរឯកសារ
              ចាប់ផ្តើមកម្មវិធីផ្សេង ឬ load native add-ons បានទេ ដូច្នេះ bug ឬ
              dependency អាក្រក់មិនអាចធ្វើរឿងទាំងនោះដោយច្រឡំបានទេ។ ចងចាំថានេះជាខ្សែក្រវាត់សុវត្ថិភាព
              សម្រាប់កូដដែលទុកចិត្ត មិនមែន sandbox សម្រាប់កូដព្យាបាទទេ ហើយ{' '}
              <code>--allow-net</code> នៅជា experimental។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើ Node.js ខ្លួនឯងធ្វើអ្វីជាមួយ NODE_ENV=production?',
        options: [
          'វាបើក JavaScript engine លឿនជាង',
          'គ្មានអ្វីទេ; មានតែ libraries មួយចំនួនដែលអានវា',
          'វាបិទ console.log',
        ],
        correct: 1,
        explanation: 'Node.js មិនខ្វល់ពី NODE_ENV ទេ។ Libraries ដូចជា Express អានវា ដូច្នេះកំណត់វា ប៉ុន្តែកុំបង្កើតឥរិយាបថផ្ទាល់ខ្លួនលើវា។',
      },
      {
        question: 'Liveness endpoint របស់អ្នកពិនិត្យ database។ Database គាំងមួយនាទី។ តើមានអ្វីកើតឡើង?',
        options: [
          'គ្មានអ្វីទេ liveness គ្រាន់តែជាព័ត៌មាន',
          'គ្រប់ instance ត្រូវបានចាត់ទុកថាស្លាប់ ហើយ restart ដែលធ្វើឱ្យការគាំងកាន់តែអាក្រក់',
          'Traffic ត្រូវបានផ្លាស់ទៅតំបន់ដែលល្អដោយស្វ័យប្រវត្តិ',
        ],
        correct: 1,
        explanation: 'Liveness គួរឆ្លើយតែ "process នេះនៅរស់ទេ?"។ ដាក់ការពិនិត្យ dependencies ក្នុង readiness ដែលដក instance ចេញពី load balancer ជំនួសការ restart វា។',
      },
      {
        question: 'Request handler មួយហៅ pbkdf2Sync។ តើមានផលអ្វីពេលមាន load ច្រើន?',
        options: [
          'មានតែ request នោះទេដែលយឺត',
          'គ្រប់ request ត្រូវរង់ចាំ ព្រោះ event loop ត្រូវបានរារាំង',
          'Node.js ផ្លាស់វាទៅ thread ផ្សេងដោយស្វ័យប្រវត្តិ',
        ],
        correct: 1,
        explanation: 'ក្នុងការតេស្តលើទំព័រនេះ p99 latency គឺ 1.7 s ជាមួយការហៅ sync និង 0.33 s ជាមួយ async។',
      },
      {
        question: 'តើ Permission Model ការពារពីអ្វី?',
        options: [
          'Packages ព្យាបាទដែលព្យាយាមគេចចេញពីវា',
          'កូដដែលអ្នកទុកចិត្តរបស់អ្នក ចូលប្រើឯកសារ បណ្តាញ ឬ processes ដែលវាមិនគួរប្រើ',
          'គ្រប់ការវាយប្រហារ DDoS',
        ],
        correct: 1,
        explanation: 'ឯកសារហៅវាថាខ្សែក្រវាត់សុវត្ថិភាពសម្រាប់កូដដែលទុកចិត្ត។ កូដព្យាបាទអាចគេចពីវាបាន ដូច្នេះវាជាស្រទាប់បន្ថែម មិនមែន sandbox ទេ។',
      },
      {
        question: 'តើ service production ថ្មីគួរប្រើ Node.js line ណានៅខែធ្នូ ឆ្នាំ 2026?',
        options: ['20.x', '26.x (Active LTS)', '27.x (Alpha)'],
        correct: 1,
        explanation: '20.x បានដល់ end-of-life នៅខែមេសា 2026 ហើយ 27.x នៅជា Alpha។ 26.x គឺជា Active LTS line ដែលគាំទ្ររហូតដល់ខែមេសា 2029។',
      },
    ],
  },
}
