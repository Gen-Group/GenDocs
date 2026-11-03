import { Link } from 'react-router-dom'
import type { Doc } from '../types'

export const gitTutorialPart1: Doc[] = [
  {
    id: 'git-tut-02',
    slug: 'git-intro',
    title: { en: 'Git Intro', km: 'ណែនាំ Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Git is a version control system: it remembers every version of
            your project that you choose to save, together with who changed
            what and why. This lesson explains the problem Git solves, what
            makes it different from other tools, how it relates to GitHub, and
            the three areas that every Git command works with.
          </p>

          <h2>1. What is version control?</h2>
          <p>
            Without version control, people protect their work by making
            copies: <code>index-old.html</code>, <code>index-final.html</code>,{' '}
            <code>index-final-2.html</code>, or a zip file sent to a teammate by
            email. After a few weeks nobody remembers which copy is the latest,
            what changed between two copies, or how to combine the edits two
            people made to the same file.
          </p>
          <p>
            A <strong>version control system</strong> (VCS) replaces those
            copies with one organised history. Whenever your work reaches a
            good point, you save a version &mdash; in Git this is called a{' '}
            <strong>commit</strong>. Each commit records:
          </p>
          <ul>
            <li>exactly which files changed, and which lines inside them;</li>
            <li>who made the change, and when;</li>
            <li>a short message that explains why.</li>
          </ul>
          <p>
            With that history you can compare any two versions, go back to a
            version that worked, try an idea without breaking the version that
            works, and merge your work with other people&rsquo;s work instead of
            overwriting it.
          </p>

          <h2>2. Why Git?</h2>
          <p>
            Git was created by Linus Torvalds in 2005 to manage the source code
            of the Linux kernel. Today it is the most widely used version
            control system. Its main ideas are:
          </p>
          <ul>
            <li>
              <strong>Distributed.</strong> Every copy of a repository (a{' '}
              <em>clone</em>) contains the complete history, not just the latest
              files. You do not depend on one central server to work, and every
              clone is also a backup. Older centralised systems such as
              Subversion keep the history on a single server.
            </li>
            <li>
              <strong>Snapshots, not lists of changes.</strong> Each commit
              stores a snapshot of the whole project as it looked at that
              moment. Files that did not change are not stored again; Git simply
              points to the copy it already has, so snapshots stay small.
            </li>
            <li>
              <strong>Works offline.</strong> Committing, reading the history,
              comparing versions and creating branches all happen on your own
              disk, so they are fast and need no network. You only go online to
              share work with other people.
            </li>
            <li>
              <strong>Cheap branching.</strong> A branch is just a movable name
              that points to a commit, so creating one is instant. That is why
              teams create a separate branch for every feature or fix (see{' '}
              <Link to="/docs/git-branch">Git Branch</Link>).
            </li>
            <li>
              <strong>Integrity.</strong> Every commit is identified by a hash
              calculated from its contents. If anything in the history changed,
              the hash would change too, so history cannot be altered without
              anyone noticing.
            </li>
          </ul>

          <h2>3. Git vs GitHub</h2>
          <p>The names are similar, but they are different things:</p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Git</th>
                  <th>GitHub</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>What it is</td>
                  <td>A program you install on your computer</td>
                  <td>A website and service that hosts Git repositories</td>
                </tr>
                <tr>
                  <td>Where it runs</td>
                  <td>On your machine, online or offline</td>
                  <td>On the internet, at github.com</td>
                </tr>
                <tr>
                  <td>What it does</td>
                  <td>Records commits, branches, merges and history</td>
                  <td>
                    Shares repositories and adds pull requests, issues, code
                    review, Actions and Pages
                  </td>
                </tr>
                <tr>
                  <td>Who makes it</td>
                  <td>A free, open-source project</td>
                  <td>A company (part of Microsoft)</td>
                </tr>
                <tr>
                  <td>Similar options</td>
                  <td>Mercurial, Subversion (other version control systems)</td>
                  <td>GitLab, Bitbucket, Codeberg</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            You could use Git for years without ever opening GitHub, and the
            same commands work with any other host. This tutorial teaches Git on
            your own computer first; the GitHub part starts in{' '}
            <Link to="/docs/github-get-started">GitHub Get Started</Link>.
          </p>

          <h2>4. The three areas</h2>
          <p>
            Almost every Git command moves changes between three places. Once
            you can picture them, the later commands make much more sense.
          </p>
          <pre>
            <code>{`+----------------+  git add   +----------------+  git commit  +----------------+
|  Working tree  | ---------> |  Staging area  | -----------> |   Repository   |
| files you edit |            |  next commit   |              | .git: history  |
+----------------+            +----------------+              +----------------+`}</code>
          </pre>
          <ul>
            <li>
              <strong>Working tree</strong> &mdash; the ordinary files and
              folders you see and edit in your editor.
            </li>
            <li>
              <strong>Staging area</strong> (also called the <em>index</em>)
              &mdash; a draft of the next commit. You choose which changes go
              into it with <code>git add</code>.
            </li>
            <li>
              <strong>Repository</strong> &mdash; the hidden <code>.git</code>{' '}
              folder where Git keeps every commit. <code>git commit</code> takes
              what is in the staging area and saves it as a new, permanent
              snapshot.
            </li>
          </ul>
          <p>
            Why have a middle step? Because real work is messy. Imagine you fixed
            a typo in the README and, at the same time, started a new page that
            is only half done. The staging area lets you commit the typo fix on
            its own now and the new page later, so each commit tells one clear
            story.
          </p>

          <h2>5. What you will build</h2>
          <p>
            Throughout the tutorial you will build <code>hello-git</code>, a
            tiny website. It starts with three files:
          </p>
          <pre>
            <code>{`hello-git/
├── index.html
├── style.css
└── README.md`}</code>
          </pre>
          <p>
            Later lessons add pages such as <code>contact.html</code> and{' '}
            <code>about.html</code> on their own branches, publish the project
            to GitHub as <code>your-username/hello-git</code>, and practise
            undoing mistakes safely. All you need is a terminal and a text
            editor such as Visual Studio Code. The next lesson installs Git.
          </p>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Term</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Version control</td>
                  <td>A system that records versions of files over time</td>
                </tr>
                <tr>
                  <td>Git</td>
                  <td>
                    A free, distributed version control program that runs on
                    your computer
                  </td>
                </tr>
                <tr>
                  <td>GitHub</td>
                  <td>
                    An online service that hosts Git repositories and adds
                    collaboration tools
                  </td>
                </tr>
                <tr>
                  <td>Repository</td>
                  <td>
                    A project folder plus its full history, stored in{' '}
                    <code>.git</code>
                  </td>
                </tr>
                <tr>
                  <td>Commit</td>
                  <td>
                    A saved snapshot of the project, with author, date and
                    message
                  </td>
                </tr>
                <tr>
                  <td>Working tree</td>
                  <td>The files you edit</td>
                </tr>
                <tr>
                  <td>Staging area</td>
                  <td>The draft of the next commit</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: About Version Control
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/gitglossary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  gitglossary &mdash; Git terms explained
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/get-started"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Get started
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Git គឺជាប្រព័ន្ធ version control៖ វាចងចាំគ្រប់ version នៃ project
            របស់អ្នកដែលអ្នកជ្រើសរើសរក្សាទុក រួមជាមួយព័ត៌មានថាអ្នកណាបានផ្លាស់ប្តូរអ្វី
            និងហេតុអ្វី។ មេរៀននេះពន្យល់ពីបញ្ហាដែល Git ដោះស្រាយ
            ចំណុចដែលធ្វើឱ្យវាខុសពីឧបករណ៍ផ្សេងៗ ទំនាក់ទំនងរវាងវា និង GitHub
            ព្រមទាំងតំបន់ទាំងបីដែល command របស់ Git ទាំងអស់ធ្វើការជាមួយ។
          </p>

          <h2>1. តើ version control ជាអ្វី?</h2>
          <p>
            បើគ្មាន version control មនុស្សការពារការងាររបស់ខ្លួនដោយការថតចម្លងឯកសារ៖{' '}
            <code>index-old.html</code>, <code>index-final.html</code>,{' '}
            <code>index-final-2.html</code> ឬឯកសារ zip
            មួយដែលផ្ញើទៅមិត្តរួមក្រុមតាម email។ ក្រោយពីពីរបីសប្តាហ៍
            គ្មាននរណាចាំថាច្បាប់ចម្លងមួយណាថ្មីជាងគេ
            អ្វីបានផ្លាស់ប្តូររវាងច្បាប់ចម្លងទាំងពីរ
            ឬរបៀបបញ្ចូលការកែដែលមនុស្សពីរនាក់បានធ្វើលើឯកសារតែមួយនោះទេ។
          </p>
          <p>
            <strong>ប្រព័ន្ធ version control</strong> (VCS)
            ជំនួសច្បាប់ចម្លងទាំងនោះដោយ history តែមួយដែលមានរបៀបរៀបរយ។
            រាល់ពេលការងាររបស់អ្នកដល់ចំណុចល្អមួយ អ្នករក្សាទុក version មួយ &mdash;
            ក្នុង Git វាត្រូវបានហៅថា <strong>commit</strong>។ Commit
            នីមួយៗកត់ត្រា៖
          </p>
          <ul>
            <li>ឯកសារណាខ្លះបានផ្លាស់ប្តូរ និងបន្ទាត់ណាខ្លះនៅក្នុងឯកសារនោះ។</li>
            <li>អ្នកណាជាអ្នកផ្លាស់ប្តូរ និងនៅពេលណា។</li>
            <li>សារខ្លីមួយដែលពន្យល់ពីមូលហេតុ។</li>
          </ul>
          <p>
            ជាមួយ history នោះ អ្នកអាចប្រៀបធៀប version ពីរណាមួយ ត្រឡប់ទៅ version
            ដែលធ្លាប់ដំណើរការល្អ សាកល្បងគំនិតថ្មីដោយមិនធ្វើឱ្យ version
            ដែលកំពុងដំណើរការខូច និង merge ការងាររបស់អ្នកជាមួយការងាររបស់អ្នកដទៃ
            ជំនួសឱ្យការសរសេរជាន់លើគ្នា។
          </p>

          <h2>2. ហេតុអ្វីជ្រើសរើស Git?</h2>
          <p>
            Git ត្រូវបានបង្កើតដោយ Linus Torvalds ក្នុងឆ្នាំ 2005 ដើម្បីគ្រប់គ្រង
            source code របស់ Linux kernel។ សព្វថ្ងៃនេះ វាជាប្រព័ន្ធ version
            control ដែលគេប្រើច្រើនជាងគេ។ គំនិតសំខាន់ៗរបស់វាមាន៖
          </p>
          <ul>
            <li>
              <strong>Distributed (ចែកចាយ)។</strong> ច្បាប់ចម្លងនីមួយៗនៃ
              repository (ហៅថា <em>clone</em>) មាន history ពេញលេញ
              មិនមែនត្រឹមតែឯកសារចុងក្រោយប៉ុណ្ណោះទេ។ អ្នកមិនពឹងលើ server
              កណ្តាលតែមួយដើម្បីធ្វើការទេ ហើយ clone នីមួយៗក៏ជា backup ផងដែរ។
              ប្រព័ន្ធចាស់ៗដែលប្រើ server កណ្តាល ដូចជា Subversion រក្សាទុក
              history នៅលើ server តែមួយ។
            </li>
            <li>
              <strong>Snapshot មិនមែនបញ្ជីនៃការផ្លាស់ប្តូរ។</strong> Commit
              នីមួយៗរក្សាទុក snapshot នៃ project ទាំងមូល ដូចដែលវាមាននៅពេលនោះ។
              ឯកសារដែលមិនបានផ្លាស់ប្តូរ មិនត្រូវបានរក្សាទុកម្តងទៀតទេ; Git
              គ្រាន់តែចង្អុលទៅច្បាប់ចម្លងដែលវាមានរួចហើយ ដូច្នេះ snapshot
              នៅតែតូច។
            </li>
            <li>
              <strong>ធ្វើការបានដោយគ្មានអ៊ីនធឺណិត។</strong> ការ commit ការអាន
              history ការប្រៀបធៀប version និងការបង្កើត branch
              សុទ្ធតែកើតឡើងនៅលើ disk របស់អ្នកផ្ទាល់ ដូច្នេះវាលឿន
              ហើយមិនត្រូវការ network ទេ។
              អ្នកត្រូវការអ៊ីនធឺណិតតែពេលចែករំលែកការងារជាមួយអ្នកដទៃប៉ុណ្ណោះ។
            </li>
            <li>
              <strong>Branch ងាយ និងលឿន។</strong> Branch
              គ្រាន់តែជាឈ្មោះដែលអាចផ្លាស់ទីបាន ហើយចង្អុលទៅ commit មួយ
              ដូច្នេះការបង្កើតវាកើតឡើងភ្លាមៗ។
              នេះហើយជាមូលហេតុដែលក្រុមការងារបង្កើត branch ដាច់ដោយឡែកសម្រាប់
              feature ឬការជួសជុលនីមួយៗ (សូមមើល{' '}
              <Link to="/docs/git-branch">Git Branch</Link>)។
            </li>
            <li>
              <strong>ភាពត្រឹមត្រូវ (Integrity)។</strong> Commit
              នីមួយៗត្រូវបានសម្គាល់ដោយ hash ដែលគណនាពីខ្លឹមសាររបស់វា។
              បើមានអ្វីមួយនៅក្នុង history ផ្លាស់ប្តូរ hash ក៏នឹងផ្លាស់ប្តូរដែរ
              ដូច្នេះ history មិនអាចត្រូវបានកែប្រែដោយគ្មាននរណាដឹងនោះទេ។
            </li>
          </ul>

          <h2>3. Git និង GitHub ខុសគ្នាដូចម្តេច?</h2>
          <p>ឈ្មោះស្រដៀងគ្នា ប៉ុន្តែវាជារបស់ពីរផ្សេងគ្នា៖</p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Git</th>
                  <th>GitHub</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>តើវាជាអ្វី</td>
                  <td>កម្មវិធីដែលអ្នកដំឡើងនៅលើកុំព្យូទ័ររបស់អ្នក</td>
                  <td>គេហទំព័រ និងសេវាកម្មដែល host Git repositories</td>
                </tr>
                <tr>
                  <td>ដំណើរការនៅឯណា</td>
                  <td>នៅលើម៉ាស៊ីនរបស់អ្នក ទោះមាន ឬគ្មានអ៊ីនធឺណិត</td>
                  <td>នៅលើអ៊ីនធឺណិត នៅ github.com</td>
                </tr>
                <tr>
                  <td>ធ្វើអ្វី</td>
                  <td>កត់ត្រា commits, branches, merges និង history</td>
                  <td>
                    ចែករំលែក repositories ហើយបន្ថែម pull requests, issues, code
                    review, Actions និង Pages
                  </td>
                </tr>
                <tr>
                  <td>អ្នកបង្កើត</td>
                  <td>គម្រោង open-source ឥតគិតថ្លៃ</td>
                  <td>ក្រុមហ៊ុនមួយ (ជាផ្នែកមួយរបស់ Microsoft)</td>
                </tr>
                <tr>
                  <td>ជម្រើសស្រដៀងគ្នា</td>
                  <td>
                    Mercurial, Subversion (ប្រព័ន្ធ version control ផ្សេងទៀត)
                  </td>
                  <td>GitLab, Bitbucket, Codeberg</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            អ្នកអាចប្រើ Git រាប់ឆ្នាំដោយមិនដែលបើក GitHub ក៏បាន ហើយ commands
            ដដែលនេះក៏ដំណើរការជាមួយ host ផ្សេងទៀតដែរ។ មេរៀននេះបង្រៀន Git
            នៅលើកុំព្យូទ័ររបស់អ្នកជាមុនសិន; ផ្នែក GitHub ចាប់ផ្តើមនៅ{' '}
            <Link to="/docs/github-get-started">GitHub Get Started</Link>។
          </p>

          <h2>4. តំបន់ទាំងបី</h2>
          <p>
            Command របស់ Git ស្ទើរតែទាំងអស់ផ្លាស់ទីការផ្លាស់ប្តូររវាងកន្លែងបី។
            ពេលអ្នកអាចស្រមៃឃើញវា commands ក្រោយៗនឹងងាយយល់ជាងមុនច្រើន។
          </p>
          <pre>
            <code>{`+----------------+  git add   +----------------+  git commit  +----------------+
|  Working tree  | ---------> |  Staging area  | -----------> |   Repository   |
| files you edit |            |  next commit   |              | .git: history  |
+----------------+            +----------------+              +----------------+`}</code>
          </pre>
          <ul>
            <li>
              <strong>Working tree</strong> &mdash; ឯកសារ និងថតធម្មតាដែលអ្នកឃើញ
              ហើយកែនៅក្នុង editor របស់អ្នក។
            </li>
            <li>
              <strong>Staging area</strong> (ហៅម្យ៉ាងទៀតថា <em>index</em>)
              &mdash; សេចក្តីព្រាងនៃ commit បន្ទាប់។
              អ្នកជ្រើសរើសការផ្លាស់ប្តូរណាដែលត្រូវចូលទៅក្នុងនោះ ដោយប្រើ{' '}
              <code>git add</code>។
            </li>
            <li>
              <strong>Repository</strong> &mdash; ថត <code>.git</code> ដែលលាក់
              ជាកន្លែងដែល Git រក្សាទុកគ្រប់ commit។ <code>git commit</code>{' '}
              យកអ្វីដែលនៅក្នុង staging area ហើយរក្សាទុកវាជា snapshot
              ថ្មីមួយជាអចិន្ត្រៃយ៍។
            </li>
          </ul>
          <p>
            ហេតុអ្វីត្រូវមានជំហានកណ្តាល? ព្រោះការងារពិតប្រាកដតែងតែរញ៉េរញ៉ៃ។
            ស្រមៃថាអ្នកបានកែកំហុសអក្ខរាវិរុទ្ធក្នុង README ហើយក្នុងពេលជាមួយគ្នា
            អ្នកបានចាប់ផ្តើមទំព័រថ្មីមួយដែលទើបធ្វើបានពាក់កណ្តាល។ Staging area
            អនុញ្ញាតឱ្យអ្នក commit ការកែកំហុសអក្ខរាវិរុទ្ធនោះតែឯងឥឡូវនេះ ហើយ
            commit ទំព័រថ្មីនៅពេលក្រោយ ដូច្នេះ commit
            នីមួយៗប្រាប់រឿងតែមួយយ៉ាងច្បាស់។
          </p>

          <h2>5. អ្វីដែលអ្នកនឹងសាងសង់</h2>
          <p>
            ពេញមួយមេរៀននេះ អ្នកនឹងសាងសង់ <code>hello-git</code>{' '}
            ដែលជាគេហទំព័រតូចមួយ។ វាចាប់ផ្តើមដោយឯកសារបី៖
          </p>
          <pre>
            <code>{`hello-git/
├── index.html
├── style.css
└── README.md`}</code>
          </pre>
          <p>
            មេរៀនក្រោយៗនឹងបន្ថែមទំព័រដូចជា <code>contact.html</code> និង{' '}
            <code>about.html</code> នៅលើ branch ផ្ទាល់ខ្លួនរបស់វា បង្ហោះ project
            ទៅ GitHub ជា <code>your-username/hello-git</code> និងហាត់ undo
            កំហុសដោយសុវត្ថិភាព។ អ្វីដែលអ្នកត្រូវការមានតែ terminal និង text
            editor មួយ ដូចជា Visual Studio Code។ មេរៀនបន្ទាប់នឹងដំឡើង Git។
          </p>

          <h2>6. សេចក្តីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ពាក្យ</th>
                  <th>អត្ថន័យ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Version control</td>
                  <td>ប្រព័ន្ធដែលកត់ត្រា version របស់ឯកសារតាមពេលវេលា</td>
                </tr>
                <tr>
                  <td>Git</td>
                  <td>
                    កម្មវិធី version control ប្រភេទ distributed ឥតគិតថ្លៃ
                    ដែលដំណើរការនៅលើកុំព្យូទ័ររបស់អ្នក
                  </td>
                </tr>
                <tr>
                  <td>GitHub</td>
                  <td>
                    សេវាកម្មអនឡាញដែល host Git repositories
                    ហើយបន្ថែមឧបករណ៍សម្រាប់សហការ
                  </td>
                </tr>
                <tr>
                  <td>Repository</td>
                  <td>
                    ថត project មួយ រួមជាមួយ history ពេញលេញរបស់វា
                    ដែលរក្សាទុកក្នុង <code>.git</code>
                  </td>
                </tr>
                <tr>
                  <td>Commit</td>
                  <td>
                    Snapshot ដែលបានរក្សាទុកនៃ project ជាមួយអ្នកនិពន្ធ
                    កាលបរិច្ឆេទ និងសារ
                  </td>
                </tr>
                <tr>
                  <td>Working tree</td>
                  <td>ឯកសារដែលអ្នកកែ</td>
                </tr>
                <tr>
                  <td>Staging area</td>
                  <td>សេចក្តីព្រាងនៃ commit បន្ទាប់</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: About Version Control
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/gitglossary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  gitglossary &mdash; ពន្យល់ពាក្យរបស់ Git
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/get-started"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Get started
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-03',
    slug: 'git-install',
    title: { en: 'Git Install', km: 'ដំឡើង Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Git is free and runs on Windows, macOS and Linux. In this lesson you
            check whether Git is already on your computer, install it if it is
            not, confirm that it works, and learn how to keep it up to date.
          </p>

          <h2>1. Check whether Git is already installed</h2>
          <p>
            Open a terminal (Terminal on macOS and Linux; PowerShell or Windows
            Terminal on Windows) and run:
          </p>
          <pre>
            <code>{`git --version`}</code>
          </pre>
          <p>
            If you see something like <code>git version 2.56.0</code>, Git is
            installed and you can jump to section 5. If you see{' '}
            <code>command not found</code> or{' '}
            <code>&lsquo;git&rsquo; is not recognized</code>, install it using
            the section for your system below.
          </p>
          <p>
            Any recent 2.x release works for this tutorial. The lessons use{' '}
            <code>git switch</code> and <code>git restore</code>, which need Git
            2.23 or newer. At the time of writing, the latest release is 2.56.0.
          </p>

          <h2>2. Windows</h2>
          <p>
            Install <strong>Git for Windows</strong>. Either download the
            installer from{' '}
            <a
              href="https://git-scm.com/downloads"
              target="_blank"
              rel="noopener noreferrer"
            >
              git-scm.com/downloads
            </a>
            , or install it from PowerShell with <code>winget</code>, the
            package manager included in current versions of Windows 10 and 11:
          </p>
          <pre>
            <code>{`winget install --id Git.Git -e --source winget`}</code>
          </pre>
          <p>
            The installer asks many questions. If you are unsure, the defaults
            are fine, but a few screens are worth reading:
          </p>
          <ul>
            <li>
              <strong>Default editor</strong> &mdash; the editor Git opens for
              commit messages. The default is Vim, which surprises many
              beginners; pick one you know, such as Visual Studio Code or
              Notepad. You can change it later in{' '}
              <Link to="/docs/git-config">Git Config</Link>.
            </li>
            <li>
              <strong>Initial branch name</strong> &mdash; choose the option to
              override the default and type <code>main</code>.
            </li>
            <li>
              <strong>PATH</strong> &mdash; keep the recommended option, so that{' '}
              <code>git</code> also works in PowerShell and Command Prompt, not
              only in Git Bash.
            </li>
            <li>
              <strong>Line endings</strong> &mdash; keep the recommended Windows
              setting (check out Windows-style, commit Unix-style).
            </li>
            <li>
              <strong>Credential helper</strong> &mdash; keep{' '}
              <strong>Git Credential Manager</strong>. It stores your sign-in
              safely when you connect to GitHub later.
            </li>
          </ul>
          <p>
            Git for Windows also installs <strong>Git Bash</strong>, a terminal
            with the Bash shell and common Unix tools such as <code>ls</code>,{' '}
            <code>mkdir</code> and <code>rm</code>. Every command in this
            tutorial works in Git Bash exactly as it does on macOS and Linux, so
            it is a good choice if you are new to the command line. After
            installing, close and reopen your terminal so that it picks up the
            new <code>PATH</code>.
          </p>

          <h2>3. macOS</h2>
          <h3>Option A: Xcode Command Line Tools</h3>
          <pre>
            <code>{`xcode-select --install`}</code>
          </pre>
          <p>
            This installs Apple&rsquo;s developer tools, which include
            Apple&rsquo;s build of Git. On a Mac without them, simply running{' '}
            <code>git --version</code> also offers to install them. Apple&rsquo;s
            Git is usually a little behind the latest release and is updated
            through Software Update.
          </p>
          <h3>Option B: Homebrew</h3>
          <p>If you use Homebrew, install the latest Git with:</p>
          <pre>
            <code>{`brew install git`}</code>
          </pre>
          <p>Then check which Git your terminal actually runs:</p>
          <pre>
            <code>{`which git`}</code>
          </pre>
          <p>
            <code>/opt/homebrew/bin/git</code> (Apple silicon) or{' '}
            <code>/usr/local/bin/git</code> (Intel) is Homebrew&rsquo;s Git. If
            you still see <code>/usr/bin/git</code>, open a new terminal window;
            if it does not change, add Homebrew to your <code>PATH</code> as the
            Homebrew installer told you to.
          </p>

          <h2>4. Linux</h2>
          <p>Use your distribution&rsquo;s package manager:</p>
          <pre>
            <code>{`# Debian, Ubuntu, Linux Mint
sudo apt update
sudo apt install git

# Fedora, RHEL, CentOS Stream
sudo dnf install git

# Arch Linux
sudo pacman -S git

# openSUSE
sudo zypper install git`}</code>
          </pre>
          <p>
            Distribution packages are sometimes a few releases behind the latest
            Git. That is fine for learning: every command in this tutorial works
            with any recent version.
          </p>

          <h2>5. Verify and keep Git updated</h2>
          <p>Run the version check again:</p>
          <pre>
            <code>{`git --version`}</code>
          </pre>
          <p>The exact text depends on how you installed Git, for example:</p>
          <pre>
            <code>{`git version 2.56.0                    # Linux or Homebrew
git version 2.56.0.windows.1          # Git for Windows
git version 2.54.0 (Apple Git-157)    # Xcode Command Line Tools`}</code>
          </pre>
          <p>
            Any version number means Git is ready. Update it now and then: new
            releases fix security problems and add features. Updating Git never
            changes your repositories or your settings.
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>System</th>
                  <th>How to update</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Windows</td>
                  <td>
                    <code>git update-git-for-windows</code> or{' '}
                    <code>winget upgrade --id Git.Git -e --source winget</code>
                  </td>
                </tr>
                <tr>
                  <td>macOS with Homebrew</td>
                  <td>
                    <code>brew upgrade git</code>
                  </td>
                </tr>
                <tr>
                  <td>macOS with Command Line Tools</td>
                  <td>Install updates from Software Update in System Settings</td>
                </tr>
                <tr>
                  <td>Debian / Ubuntu</td>
                  <td>
                    <code>sudo apt update &amp;&amp; sudo apt install git</code>
                  </td>
                </tr>
                <tr>
                  <td>Fedora</td>
                  <td>
                    <code>sudo dnf upgrade git</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Command</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Check the installed version</td>
                  <td>
                    <code>git --version</code>
                  </td>
                </tr>
                <tr>
                  <td>Install on Windows</td>
                  <td>
                    <code>winget install --id Git.Git -e --source winget</code>
                  </td>
                </tr>
                <tr>
                  <td>Install on macOS</td>
                  <td>
                    <code>xcode-select --install</code> or{' '}
                    <code>brew install git</code>
                  </td>
                </tr>
                <tr>
                  <td>Install on Debian / Ubuntu</td>
                  <td>
                    <code>sudo apt install git</code>
                  </td>
                </tr>
                <tr>
                  <td>Install on Fedora</td>
                  <td>
                    <code>sudo dnf install git</code>
                  </td>
                </tr>
                <tr>
                  <td>See which Git runs</td>
                  <td>
                    <code>which git</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/downloads"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Git downloads for every system
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Getting-Started-Installing-Git"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Installing Git
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Git ឥតគិតថ្លៃ ហើយដំណើរការលើ Windows, macOS និង Linux។
            ក្នុងមេរៀននេះ អ្នកនឹងពិនិត្យមើលថាតើ Git
            មាននៅលើកុំព្យូទ័ររបស់អ្នករួចហើយឬនៅ ដំឡើងវាបើមិនទាន់មាន
            បញ្ជាក់ថាវាដំណើរការ ហើយរៀនពីរបៀបធ្វើឱ្យវាទាន់សម័យជានិច្ច។
          </p>

          <h2>1. ពិនិត្យថាតើ Git ត្រូវបានដំឡើងរួចហើយឬនៅ</h2>
          <p>
            បើក terminal (Terminal នៅលើ macOS និង Linux; PowerShell ឬ Windows
            Terminal នៅលើ Windows) ហើយរត់៖
          </p>
          <pre>
            <code>{`git --version`}</code>
          </pre>
          <p>
            ប្រសិនបើអ្នកឃើញអ្វីមួយដូចជា <code>git version 2.56.0</code>{' '}
            មានន័យថា Git ត្រូវបានដំឡើងរួចហើយ ហើយអ្នកអាចរំលងទៅផ្នែកទី 5។
            ប្រសិនបើអ្នកឃើញ <code>command not found</code> ឬ{' '}
            <code>&lsquo;git&rsquo; is not recognized</code> សូមដំឡើងវាតាមផ្នែក
            សម្រាប់ប្រព័ន្ធរបស់អ្នកខាងក្រោម។
          </p>
          <p>
            Git 2.x ថ្មីៗណាមួយក៏អាចប្រើជាមួយមេរៀននេះបាន។ មេរៀនទាំងនេះប្រើ{' '}
            <code>git switch</code> និង <code>git restore</code> ដែលត្រូវការ Git
            2.23 ឬថ្មីជាងនេះ។ នៅពេលសរសេរនេះ release ចុងក្រោយគឺ 2.56.0។
          </p>

          <h2>2. Windows</h2>
          <p>
            ដំឡើង <strong>Git for Windows</strong>។ អ្នកអាចទាញយក installer ពី{' '}
            <a
              href="https://git-scm.com/downloads"
              target="_blank"
              rel="noopener noreferrer"
            >
              git-scm.com/downloads
            </a>{' '}
            ឬដំឡើងវាពី PowerShell ដោយប្រើ <code>winget</code> ដែលជា package
            manager មានស្រាប់នៅក្នុង Windows 10 និង 11 ជំនាន់បច្ចុប្បន្ន៖
          </p>
          <pre>
            <code>{`winget install --id Git.Git -e --source winget`}</code>
          </pre>
          <p>
            Installer នឹងសួរសំណួរជាច្រើន។ បើអ្នកមិនប្រាកដ
            ការកំណត់លំនាំដើម (defaults) គឺល្អគ្រប់គ្រាន់ហើយ
            ប៉ុន្តែមានអេក្រង់មួយចំនួនដែលគួរអាន៖
          </p>
          <ul>
            <li>
              <strong>Default editor</strong> &mdash; editor ដែល Git បើកសម្រាប់
              commit message។ លំនាំដើមគឺ Vim
              ដែលធ្វើឱ្យអ្នកចាប់ផ្តើមដំបូងជាច្រើននាក់ភ្ញាក់ផ្អើល; សូមជ្រើសរើស
              editor ដែលអ្នកស្គាល់ ដូចជា Visual Studio Code ឬ Notepad។
              អ្នកអាចប្តូរវាពេលក្រោយក្នុង{' '}
              <Link to="/docs/git-config">Git Config</Link>។
            </li>
            <li>
              <strong>Initial branch name</strong> &mdash; ជ្រើសរើសជម្រើសដែល
              override ឈ្មោះលំនាំដើម ហើយវាយ <code>main</code>។
            </li>
            <li>
              <strong>PATH</strong> &mdash; ទុកជម្រើសដែលគេណែនាំ ដើម្បីឱ្យ{' '}
              <code>git</code> ដំណើរការក្នុង PowerShell និង Command Prompt ផងដែរ
              មិនមែនតែក្នុង Git Bash ប៉ុណ្ណោះទេ។
            </li>
            <li>
              <strong>Line endings</strong> &mdash;
              ទុកការកំណត់ដែលគេណែនាំសម្រាប់ Windows (check out ជាទម្រង់ Windows,
              commit ជាទម្រង់ Unix)។
            </li>
            <li>
              <strong>Credential helper</strong> &mdash; ទុក{' '}
              <strong>Git Credential Manager</strong>។ វារក្សាទុកការ sign-in
              របស់អ្នកដោយសុវត្ថិភាព នៅពេលអ្នកភ្ជាប់ទៅ GitHub ពេលក្រោយ។
            </li>
          </ul>
          <p>
            Git for Windows ក៏ដំឡើង <strong>Git Bash</strong> ផងដែរ ដែលជា
            terminal មាន Bash shell និងឧបករណ៍ Unix ទូទៅដូចជា <code>ls</code>,{' '}
            <code>mkdir</code> និង <code>rm</code>។ គ្រប់ command ក្នុងមេរៀននេះ
            ដំណើរការក្នុង Git Bash ដូចគ្នាបេះបិទនឹងនៅលើ macOS និង Linux
            ដូច្នេះវាជាជម្រើសល្អ ប្រសិនបើអ្នកទើបនឹងស្គាល់ command line។
            បន្ទាប់ពីដំឡើងរួច សូមបិទ ហើយបើក terminal ឡើងវិញ ដើម្បីឱ្យវាស្គាល់{' '}
            <code>PATH</code> ថ្មី។
          </p>

          <h2>3. macOS</h2>
          <h3>ជម្រើស A៖ Xcode Command Line Tools</h3>
          <pre>
            <code>{`xcode-select --install`}</code>
          </pre>
          <p>
            វាដំឡើងឧបករណ៍សម្រាប់អ្នកអភិវឌ្ឍន៍របស់ Apple ដែលរួមមាន Git
            ជំនាន់របស់ Apple។ នៅលើ Mac ដែលមិនទាន់មានឧបករណ៍ទាំងនេះ
            គ្រាន់តែរត់ <code>git --version</code> ក៏វានឹងស្នើឱ្យដំឡើងដែរ។ Git
            របស់ Apple ជាធម្មតាយឺតជាង release ចុងក្រោយបន្តិច ហើយត្រូវបាន update
            តាមរយៈ Software Update។
          </p>
          <h3>ជម្រើស B៖ Homebrew</h3>
          <p>ប្រសិនបើអ្នកប្រើ Homebrew សូមដំឡើង Git ចុងក្រោយដោយ៖</p>
          <pre>
            <code>{`brew install git`}</code>
          </pre>
          <p>បន្ទាប់មកពិនិត្យមើលថា terminal របស់អ្នកពិតជារត់ Git មួយណា៖</p>
          <pre>
            <code>{`which git`}</code>
          </pre>
          <p>
            <code>/opt/homebrew/bin/git</code> (Apple silicon) ឬ{' '}
            <code>/usr/local/bin/git</code> (Intel) គឺជា Git របស់ Homebrew។
            ប្រសិនបើអ្នកនៅតែឃើញ <code>/usr/bin/git</code> សូមបើក terminal
            window ថ្មី; បើវានៅតែមិនប្តូរ សូមបន្ថែម Homebrew ទៅក្នុង{' '}
            <code>PATH</code> តាមការណែនាំដែល installer របស់ Homebrew
            បានប្រាប់អ្នក។
          </p>

          <h2>4. Linux</h2>
          <p>ប្រើ package manager នៃ distribution របស់អ្នក៖</p>
          <pre>
            <code>{`# Debian, Ubuntu, Linux Mint
sudo apt update
sudo apt install git

# Fedora, RHEL, CentOS Stream
sudo dnf install git

# Arch Linux
sudo pacman -S git

# openSUSE
sudo zypper install git`}</code>
          </pre>
          <p>
            Packages របស់ distribution ពេលខ្លះយឺតជាង Git ចុងក្រោយពីរបី release។
            នោះមិនអីទេសម្រាប់ការរៀន៖ គ្រប់ command ក្នុងមេរៀននេះដំណើរការជាមួយ
            version ថ្មីៗណាមួយ។
          </p>

          <h2>5. ផ្ទៀងផ្ទាត់ និងធ្វើឱ្យ Git ទាន់សម័យ</h2>
          <p>រត់ការពិនិត្យ version ម្តងទៀត៖</p>
          <pre>
            <code>{`git --version`}</code>
          </pre>
          <p>អក្សរដែលបង្ហាញពិតប្រាកដអាស្រ័យលើរបៀបដែលអ្នកដំឡើង Git ឧទាហរណ៍៖</p>
          <pre>
            <code>{`git version 2.56.0                    # Linux or Homebrew
git version 2.56.0.windows.1          # Git for Windows
git version 2.54.0 (Apple Git-157)    # Xcode Command Line Tools`}</code>
          </pre>
          <p>
            លេខ version ណាមួយក៏មានន័យថា Git រួចរាល់សម្រាប់ប្រើហើយ។ សូម update
            វាម្តងម្កាល៖ release ថ្មីៗជួសជុលបញ្ហាសុវត្ថិភាព និងបន្ថែម features
            ថ្មី។ ការ update Git មិនដែលផ្លាស់ប្តូរ repositories
            ឬការកំណត់របស់អ្នកទេ។
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ប្រព័ន្ធ</th>
                  <th>របៀប update</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Windows</td>
                  <td>
                    <code>git update-git-for-windows</code> ឬ{' '}
                    <code>winget upgrade --id Git.Git -e --source winget</code>
                  </td>
                </tr>
                <tr>
                  <td>macOS ជាមួយ Homebrew</td>
                  <td>
                    <code>brew upgrade git</code>
                  </td>
                </tr>
                <tr>
                  <td>macOS ជាមួយ Command Line Tools</td>
                  <td>ដំឡើង updates ពី Software Update ក្នុង System Settings</td>
                </tr>
                <tr>
                  <td>Debian / Ubuntu</td>
                  <td>
                    <code>sudo apt update &amp;&amp; sudo apt install git</code>
                  </td>
                </tr>
                <tr>
                  <td>Fedora</td>
                  <td>
                    <code>sudo dnf upgrade git</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>6. សេចក្តីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>កិច្ចការ</th>
                  <th>Command</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>ពិនិត្យ version ដែលបានដំឡើង</td>
                  <td>
                    <code>git --version</code>
                  </td>
                </tr>
                <tr>
                  <td>ដំឡើងលើ Windows</td>
                  <td>
                    <code>winget install --id Git.Git -e --source winget</code>
                  </td>
                </tr>
                <tr>
                  <td>ដំឡើងលើ macOS</td>
                  <td>
                    <code>xcode-select --install</code> ឬ{' '}
                    <code>brew install git</code>
                  </td>
                </tr>
                <tr>
                  <td>ដំឡើងលើ Debian / Ubuntu</td>
                  <td>
                    <code>sudo apt install git</code>
                  </td>
                </tr>
                <tr>
                  <td>ដំឡើងលើ Fedora</td>
                  <td>
                    <code>sudo dnf install git</code>
                  </td>
                </tr>
                <tr>
                  <td>មើលថា Git មួយណាកំពុងរត់</td>
                  <td>
                    <code>which git</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/downloads"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ទាញយក Git សម្រាប់គ្រប់ប្រព័ន្ធ
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Getting-Started-Installing-Git"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Installing Git
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-04',
    slug: 'git-config',
    title: { en: 'Git Config', km: 'ការកំណត់ Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Before your first commit, tell Git who you are: every commit stores
            a name and an email address. This lesson sets them once for your
            whole computer, chooses the default branch name and editor, explains
            where Git keeps its settings, and shows how to use a different email
            in one repository.
          </p>

          <h2>1. Set your name and email</h2>
          <pre>
            <code>{`git config --global user.name "Your Name"
git config --global user.email "you@example.com"`}</code>
          </pre>
          <p>
            Replace the sample values with your own. <code>--global</code> saves
            them for every repository of your user account, so you do this once
            per computer. The commands print nothing when they succeed.
          </p>
          <p>
            These values are copied into every commit you make, and anyone who
            can see the repository can see them. Use the same email as your
            GitHub account &mdash; GitHub uses it to link commits to your
            profile. If you prefer to keep your address private, GitHub&rsquo;s
            email settings give you a private no-reply address that you can use
            here instead.
          </p>
          <p>
            <code>user.name</code> is not a login or a username; it is only the
            label shown next to your commits. Changing it later affects new
            commits only.
          </p>

          <h2>2. Default branch name and editor</h2>
          <pre>
            <code>{`git config --global init.defaultBranch main`}</code>
          </pre>
          <p>
            Unless you set this, <code>git init</code> still names the first
            branch <code>master</code> and prints a long hint about it. With
            this setting every new repository starts on <code>main</code>, which
            matches what GitHub uses for new repositories.
          </p>
          <p>
            Next, choose the editor Git opens when it needs longer text from
            you, such as a commit message when you run <code>git commit</code>{' '}
            without <code>-m</code>:
          </p>
          <pre>
            <code>{`# Visual Studio Code (Git waits until you close the tab)
git config --global core.editor "code --wait"

# nano, a simple editor inside the terminal
git config --global core.editor "nano"`}</code>
          </pre>
          <p>
            The <code>--wait</code> flag matters: without it VS Code returns
            immediately and Git sees an empty message. If the <code>code</code>{' '}
            command is not found on macOS, open VS Code, open the Command Palette
            and run <strong>Shell Command: Install &lsquo;code&rsquo; command in
            PATH</strong>.
          </p>
          <div className="doc__note">
            Stuck in Vim? If you never set an editor, Git usually opens Vim.
            Press <kbd>Esc</kbd>, type <code>:wq</code> and press{' '}
            <kbd>Enter</kbd> to save and quit, or type <code>:q!</code> to quit
            without saving.
          </div>

          <h2>3. See your settings and where they live</h2>
          <pre>
            <code>{`git config --global --list`}</code>
          </pre>
          <pre>
            <code>{`user.name=Your Name
user.email=you@example.com
init.defaultbranch=main
core.editor=code --wait`}</code>
          </pre>
          <p>
            Key names are not case-sensitive, so Git prints{' '}
            <code>init.defaultBranch</code> as <code>init.defaultbranch</code>.
            To read one value, give only the key:
          </p>
          <pre>
            <code>{`$ git config user.name
Your Name`}</code>
          </pre>
          <p>
            Global settings are stored in a plain text file in your home folder,{' '}
            <code>~/.gitconfig</code> (<code>~</code> means your home folder, for
            example <code>/home/you</code>, <code>/Users/you</code> or{' '}
            <code>C:/Users/you</code>). Open it with{' '}
            <code>git config --global --edit</code>:
          </p>
          <pre>
            <code>{`[user]
	name = Your Name
	email = you@example.com
[init]
	defaultBranch = main
[core]
	editor = code --wait`}</code>
          </pre>
          <p>Git reads settings from three levels:</p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Level</th>
                  <th>Option</th>
                  <th>File</th>
                  <th>Applies to</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>System</td>
                  <td>
                    <code>--system</code>
                  </td>
                  <td>
                    <code>/etc/gitconfig</code> (Git for Windows:{' '}
                    <code>C:/Program Files/Git/etc/gitconfig</code>)
                  </td>
                  <td>Every user on this computer</td>
                </tr>
                <tr>
                  <td>Global</td>
                  <td>
                    <code>--global</code>
                  </td>
                  <td>
                    <code>~/.gitconfig</code>
                  </td>
                  <td>All of your repositories</td>
                </tr>
                <tr>
                  <td>Local</td>
                  <td>
                    <code>--local</code> (the default inside a repository)
                  </td>
                  <td>
                    <code>.git/config</code>
                  </td>
                  <td>One repository</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            When the same key is set in several places, the most specific level
            wins: local beats global, and global beats system. To see every
            setting together with the file it came from:
          </p>
          <pre>
            <code>{`git config --list --show-origin`}</code>
          </pre>
          <pre>
            <code>{`file:/Users/you/.gitconfig	user.name=Your Name
file:/Users/you/.gitconfig	user.email=you@example.com
file:/Users/you/.gitconfig	init.defaultbranch=main
file:/Users/you/.gitconfig	core.editor=code --wait`}</code>
          </pre>
          <p>
            Inside a repository you also see lines from{' '}
            <code>file:.git/config</code>, and on Windows there may be extra
            lines from the system file, such as the credential helper the
            installer chose. Use <code>--show-scope</code> instead of{' '}
            <code>--show-origin</code> to see the words <code>system</code>,{' '}
            <code>global</code> or <code>local</code> instead of file names.
          </p>

          <h2>4. A different email for one repository</h2>
          <p>
            Perhaps you use your personal email globally, but one project
            belongs to work. Inside that repository, run{' '}
            <code>git config</code> without <code>--global</code>:
          </p>
          <pre>
            <code>{`cd hello-git
git config user.email "you@work-example.com"
git config --show-origin user.email`}</code>
          </pre>
          <pre>
            <code>{`file:.git/config	you@work-example.com`}</code>
          </pre>
          <p>
            Without <code>--global</code> or <code>--system</code>,{' '}
            <code>git config</code> writes to the current repository&rsquo;s{' '}
            <code>.git/config</code>. Commits in this repository now use the
            work address; every other repository still uses the global one. To
            go back to the global value, remove the local setting with{' '}
            <code>git config --unset user.email</code>.
          </p>
          <div className="doc__note">
            This works only inside a repository. Anywhere else Git answers{' '}
            <code>fatal: not in a git directory</code>. You create{' '}
            <code>hello-git</code> in{' '}
            <Link to="/docs/git-get-started">Git Get Started</Link>.
          </div>
          <h3>Many repositories in one folder</h3>
          <p>
            If all your work projects live under one folder, put the work
            settings in a separate file and include it conditionally from{' '}
            <code>~/.gitconfig</code>:
          </p>
          <pre>
            <code>{`[includeIf "gitdir:~/work/"]
	path = ~/.gitconfig-work`}</code>
          </pre>
          <p>
            and give <code>~/.gitconfig-work</code> the settings that differ:
          </p>
          <pre>
            <code>{`[user]
	email = you@work-example.com`}</code>
          </pre>
          <p>
            Every repository under <code>~/work/</code> now uses the work email
            automatically.
          </p>

          <h2>5. Line endings (briefly)</h2>
          <p>
            Windows ends lines in text files with two invisible characters
            (CRLF), while macOS and Linux use one (LF). When people on different
            systems edit the same files, every line can look changed. The{' '}
            <code>core.autocrlf</code> setting converts line endings for you:
          </p>
          <pre>
            <code>{`# Windows: store LF in the repository, use CRLF in your files
git config --global core.autocrlf true

# macOS and Linux: turn any CRLF into LF when committing
git config --global core.autocrlf input`}</code>
          </pre>
          <p>
            The Git for Windows installer normally sets this for you. For rules
            that should apply to everyone working on a project, a committed{' '}
            <code>.gitattributes</code> file is more reliable; see{' '}
            <Link to="/docs/git-gitattributes">Git .gitattributes</Link>.
          </p>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>What it does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git config --global user.name "Your Name"</code>
                  </td>
                  <td>Sets your name for all repositories</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global user.email "you@example.com"</code>
                  </td>
                  <td>Sets your email for all repositories</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global init.defaultBranch main</code>
                  </td>
                  <td>
                    Starts new repositories on <code>main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global core.editor "code --wait"</code>
                  </td>
                  <td>Chooses the editor Git opens</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global --list</code>
                  </td>
                  <td>Lists your global settings</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --list --show-origin</code>
                  </td>
                  <td>Lists every setting and the file it comes from</td>
                </tr>
                <tr>
                  <td>
                    <code>git config user.email "you@work-example.com"</code>
                  </td>
                  <td>Sets a value for the current repository only</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --unset user.email</code>
                  </td>
                  <td>Removes a local setting</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-config"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-config
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: First-Time Git Setup
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            មុនពេល commit ដំបូង សូមប្រាប់ Git ថាអ្នកជានរណា៖ commit
            នីមួយៗរក្សាទុកឈ្មោះ និងអាសយដ្ឋាន email។
            មេរៀននេះកំណត់ព័ត៌មានទាំងនោះម្តងសម្រាប់កុំព្យូទ័រទាំងមូល ជ្រើសរើសឈ្មោះ
            branch លំនាំដើម និង editor ពន្យល់ពីកន្លែងដែល Git
            រក្សាទុកការកំណត់របស់វា ហើយបង្ហាញពីរបៀបប្រើ email ផ្សេងសម្រាប់
            repository មួយ។
          </p>

          <h2>1. កំណត់ឈ្មោះ និង email របស់អ្នក</h2>
          <pre>
            <code>{`git config --global user.name "Your Name"
git config --global user.email "you@example.com"`}</code>
          </pre>
          <p>
            ជំនួសតម្លៃគំរូដោយព័ត៌មានរបស់អ្នកផ្ទាល់។ <code>--global</code>{' '}
            រក្សាទុកវាសម្រាប់គ្រប់ repository នៃ user account របស់អ្នក
            ដូច្នេះអ្នកធ្វើវាតែម្តងគត់ក្នុងកុំព្យូទ័រមួយ។ Commands
            ទាំងនេះមិនបង្ហាញអ្វីទេពេលវាជោគជ័យ។
          </p>
          <p>
            តម្លៃទាំងនេះត្រូវបានចម្លងចូលគ្រប់ commit ដែលអ្នកធ្វើ ហើយអ្នកណាក៏ដោយ
            ដែលអាចមើល repository បាន ក៏អាចឃើញវាដែរ។ សូមប្រើ email
            ដូចគ្នានឹង GitHub account របស់អ្នក &mdash; GitHub ប្រើវាដើម្បីភ្ជាប់
            commits ទៅ profile របស់អ្នក។
            ប្រសិនបើអ្នកចង់រក្សាអាសយដ្ឋានរបស់អ្នកជាឯកជន ការកំណត់ email របស់
            GitHub ផ្តល់អាសយដ្ឋាន no-reply ឯកជនមួយ
            ដែលអ្នកអាចប្រើនៅទីនេះជំនួសវិញ។
          </p>
          <p>
            <code>user.name</code> មិនមែនជា login ឬ username ទេ;
            វាគ្រាន់តែជាស្លាកដែលបង្ហាញក្បែរ commits របស់អ្នក។
            ការប្តូរវាពេលក្រោយ មានឥទ្ធិពលតែលើ commits ថ្មីប៉ុណ្ណោះ។
          </p>

          <h2>2. ឈ្មោះ branch លំនាំដើម និង editor</h2>
          <pre>
            <code>{`git config --global init.defaultBranch main`}</code>
          </pre>
          <p>
            បើអ្នកមិនកំណត់វាទេ <code>git init</code> នៅតែដាក់ឈ្មោះ branch
            ដំបូងថា <code>master</code> ហើយបង្ហាញ hint វែងមួយអំពីវា។
            ជាមួយការកំណត់នេះ គ្រប់ repository ថ្មីនឹងចាប់ផ្តើមនៅលើ{' '}
            <code>main</code> ដែលត្រូវគ្នានឹងអ្វីដែល GitHub ប្រើសម្រាប់
            repositories ថ្មី។
          </p>
          <p>
            បន្ទាប់មក ជ្រើសរើស editor ដែល Git បើកនៅពេលវាត្រូវការអត្ថបទវែងពីអ្នក
            ដូចជា commit message នៅពេលអ្នករត់ <code>git commit</code>{' '}
            ដោយគ្មាន <code>-m</code>៖
          </p>
          <pre>
            <code>{`# Visual Studio Code (Git waits until you close the tab)
git config --global core.editor "code --wait"

# nano, a simple editor inside the terminal
git config --global core.editor "nano"`}</code>
          </pre>
          <p>
            Flag <code>--wait</code> សំខាន់ណាស់៖ បើគ្មានវាទេ VS Code
            ត្រឡប់មកវិញភ្លាមៗ ហើយ Git ឃើញ message ទទេ។ ប្រសិនបើរកមិនឃើញ
            command <code>code</code> នៅលើ macOS សូមបើក VS Code បើក Command
            Palette ហើយរត់{' '}
            <strong>Shell Command: Install &lsquo;code&rsquo; command in PATH</strong>។
          </p>
          <div className="doc__note">
            ជាប់ក្នុង Vim? ប្រសិនបើអ្នកមិនដែលកំណត់ editor ទេ Git ជាធម្មតាបើក
            Vim។ ចុច <kbd>Esc</kbd> វាយ <code>:wq</code> ហើយចុច{' '}
            <kbd>Enter</kbd> ដើម្បីរក្សាទុក ហើយចាកចេញ ឬវាយ <code>:q!</code>{' '}
            ដើម្បីចាកចេញដោយមិនរក្សាទុក។
          </div>

          <h2>3. មើលការកំណត់របស់អ្នក និងកន្លែងដែលវាត្រូវបានរក្សាទុក</h2>
          <pre>
            <code>{`git config --global --list`}</code>
          </pre>
          <pre>
            <code>{`user.name=Your Name
user.email=you@example.com
init.defaultbranch=main
core.editor=code --wait`}</code>
          </pre>
          <p>
            ឈ្មោះ key មិនប្រកាន់អក្សរធំតូចទេ ដូច្នេះ Git បង្ហាញ{' '}
            <code>init.defaultBranch</code> ជា <code>init.defaultbranch</code>។
            ដើម្បីអានតម្លៃតែមួយ សូមផ្តល់តែ key ប៉ុណ្ណោះ៖
          </p>
          <pre>
            <code>{`$ git config user.name
Your Name`}</code>
          </pre>
          <p>
            ការកំណត់ global ត្រូវបានរក្សាទុកក្នុងឯកសារអត្ថបទធម្មតាមួយនៅក្នុងថត
            home របស់អ្នក គឺ <code>~/.gitconfig</code> (<code>~</code>{' '}
            មានន័យថាថត home ឧទាហរណ៍ <code>/home/you</code>,{' '}
            <code>/Users/you</code> ឬ <code>C:/Users/you</code>)។ បើកវាដោយ{' '}
            <code>git config --global --edit</code>៖
          </p>
          <pre>
            <code>{`[user]
	name = Your Name
	email = you@example.com
[init]
	defaultBranch = main
[core]
	editor = code --wait`}</code>
          </pre>
          <p>Git អានការកំណត់ពីបីកម្រិត៖</p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>កម្រិត</th>
                  <th>Option</th>
                  <th>ឯកសារ</th>
                  <th>អនុវត្តចំពោះ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>System</td>
                  <td>
                    <code>--system</code>
                  </td>
                  <td>
                    <code>/etc/gitconfig</code> (Git for Windows:{' '}
                    <code>C:/Program Files/Git/etc/gitconfig</code>)
                  </td>
                  <td>អ្នកប្រើទាំងអស់នៅលើកុំព្យូទ័រនេះ</td>
                </tr>
                <tr>
                  <td>Global</td>
                  <td>
                    <code>--global</code>
                  </td>
                  <td>
                    <code>~/.gitconfig</code>
                  </td>
                  <td>Repositories ទាំងអស់របស់អ្នក</td>
                </tr>
                <tr>
                  <td>Local</td>
                  <td>
                    <code>--local</code> (លំនាំដើមនៅខាងក្នុង repository)
                  </td>
                  <td>
                    <code>.git/config</code>
                  </td>
                  <td>Repository តែមួយ</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            នៅពេល key ដូចគ្នាត្រូវបានកំណត់នៅកន្លែងច្រើន កម្រិតដែលជាក់លាក់ជាងគេ
            ឈ្នះ៖ local គ្របលើ global ហើយ global គ្របលើ system។
            ដើម្បីមើលគ្រប់ការកំណត់ រួមជាមួយឯកសារដែលវាមកពី៖
          </p>
          <pre>
            <code>{`git config --list --show-origin`}</code>
          </pre>
          <pre>
            <code>{`file:/Users/you/.gitconfig	user.name=Your Name
file:/Users/you/.gitconfig	user.email=you@example.com
file:/Users/you/.gitconfig	init.defaultbranch=main
file:/Users/you/.gitconfig	core.editor=code --wait`}</code>
          </pre>
          <p>
            នៅខាងក្នុង repository អ្នកក៏នឹងឃើញបន្ទាត់ពី{' '}
            <code>file:.git/config</code> ផងដែរ ហើយនៅលើ Windows
            អាចមានបន្ទាត់បន្ថែមពីឯកសារ system ដូចជា credential helper ដែល
            installer បានជ្រើសរើស។ ប្រើ <code>--show-scope</code> ជំនួស{' '}
            <code>--show-origin</code> ប្រសិនបើអ្នកចង់ឃើញពាក្យ{' '}
            <code>system</code>, <code>global</code> ឬ <code>local</code>{' '}
            ជំនួសឱ្យឈ្មោះឯកសារ។
          </p>

          <h2>4. Email ផ្សេងសម្រាប់ repository មួយ</h2>
          <p>
            ប្រហែលជាអ្នកប្រើ email ផ្ទាល់ខ្លួនជា global ប៉ុន្តែ project
            មួយជារបស់កន្លែងធ្វើការ។ នៅខាងក្នុង repository នោះ សូមរត់{' '}
            <code>git config</code> ដោយគ្មាន <code>--global</code>៖
          </p>
          <pre>
            <code>{`cd hello-git
git config user.email "you@work-example.com"
git config --show-origin user.email`}</code>
          </pre>
          <pre>
            <code>{`file:.git/config	you@work-example.com`}</code>
          </pre>
          <p>
            បើគ្មាន <code>--global</code> ឬ <code>--system</code> ទេ{' '}
            <code>git config</code> សរសេរទៅក្នុង <code>.git/config</code> នៃ
            repository បច្ចុប្បន្ន។ Commits ក្នុង repository
            នេះឥឡូវប្រើអាសយដ្ឋានការងារ; repositories ផ្សេងទៀតទាំងអស់នៅតែប្រើ
            email global។ ដើម្បីត្រឡប់ទៅតម្លៃ global វិញ សូមលុបការកំណត់ local
            ដោយ <code>git config --unset user.email</code>។
          </p>
          <div className="doc__note">
            វាដំណើរការតែនៅខាងក្នុង repository ប៉ុណ្ណោះ។ នៅកន្លែងផ្សេង Git
            ឆ្លើយថា <code>fatal: not in a git directory</code>។ អ្នកនឹងបង្កើត{' '}
            <code>hello-git</code> នៅក្នុង{' '}
            <Link to="/docs/git-get-started">Git Get Started</Link>។
          </div>
          <h3>Repositories ច្រើននៅក្នុងថតតែមួយ</h3>
          <p>
            ប្រសិនបើ projects ការងាររបស់អ្នកទាំងអស់នៅក្រោមថតតែមួយ
            សូមដាក់ការកំណត់ការងារនៅក្នុងឯកសារដាច់ដោយឡែកមួយ ហើយ include
            វាតាមលក្ខខណ្ឌពី <code>~/.gitconfig</code>៖
          </p>
          <pre>
            <code>{`[includeIf "gitdir:~/work/"]
	path = ~/.gitconfig-work`}</code>
          </pre>
          <p>
            ហើយដាក់ក្នុង <code>~/.gitconfig-work</code> នូវការកំណត់ដែលខុសគ្នា៖
          </p>
          <pre>
            <code>{`[user]
	email = you@work-example.com`}</code>
          </pre>
          <p>
            គ្រប់ repository នៅក្រោម <code>~/work/</code> ឥឡូវប្រើ email
            ការងារដោយស្វ័យប្រវត្តិ។
          </p>

          <h2>5. Line endings (សង្ខេប)</h2>
          <p>
            Windows បញ្ចប់បន្ទាត់ក្នុងឯកសារអត្ថបទដោយតួអក្សរមើលមិនឃើញពីរ (CRLF)
            ខណៈ macOS និង Linux ប្រើតែមួយ (LF)។
            នៅពេលមនុស្សនៅលើប្រព័ន្ធផ្សេងគ្នាកែឯកសារដូចគ្នា
            គ្រប់បន្ទាត់អាចមើលទៅដូចជាបានផ្លាស់ប្តូរ។ ការកំណត់{' '}
            <code>core.autocrlf</code> បំប្លែង line endings ឱ្យអ្នក៖
          </p>
          <pre>
            <code>{`# Windows: store LF in the repository, use CRLF in your files
git config --global core.autocrlf true

# macOS and Linux: turn any CRLF into LF when committing
git config --global core.autocrlf input`}</code>
          </pre>
          <p>
            Installer របស់ Git for Windows ជាធម្មតាកំណត់វាឱ្យអ្នករួចហើយ។
            សម្រាប់ច្បាប់ដែលគួរអនុវត្តចំពោះអ្នកទាំងអស់ដែលធ្វើការលើ project មួយ
            ឯកសារ <code>.gitattributes</code> ដែលបាន commit
            គឺគួរឱ្យទុកចិត្តជាង; សូមមើល{' '}
            <Link to="/docs/git-gitattributes">Git .gitattributes</Link>។
          </p>

          <h2>6. សេចក្តីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>អ្វីដែលវាធ្វើ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git config --global user.name "Your Name"</code>
                  </td>
                  <td>កំណត់ឈ្មោះរបស់អ្នកសម្រាប់គ្រប់ repositories</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global user.email "you@example.com"</code>
                  </td>
                  <td>កំណត់ email របស់អ្នកសម្រាប់គ្រប់ repositories</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global init.defaultBranch main</code>
                  </td>
                  <td>
                    ឱ្យ repositories ថ្មីចាប់ផ្តើមនៅលើ <code>main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global core.editor "code --wait"</code>
                  </td>
                  <td>ជ្រើសរើស editor ដែល Git បើក</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global --list</code>
                  </td>
                  <td>បង្ហាញការកំណត់ global របស់អ្នក</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --list --show-origin</code>
                  </td>
                  <td>បង្ហាញគ្រប់ការកំណត់ និងឯកសារដែលវាមកពី</td>
                </tr>
                <tr>
                  <td>
                    <code>git config user.email "you@work-example.com"</code>
                  </td>
                  <td>កំណត់តម្លៃសម្រាប់តែ repository បច្ចុប្បន្ន</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --unset user.email</code>
                  </td>
                  <td>លុបការកំណត់ local</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-config"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-config
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: First-Time Git Setup
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-05',
    slug: 'git-get-started',
    title: { en: 'Git Get Started', km: 'ចាប់ផ្តើមជាមួយ Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A Git repository is an ordinary folder that Git keeps track of. In
            this lesson you create the <code>hello-git</code> project folder,
            turn it into a repository with <code>git init</code>, look at what
            Git created, and learn how to undo it.
          </p>

          <h2>1. Create the project folder</h2>
          <pre>
            <code>{`mkdir hello-git
cd hello-git`}</code>
          </pre>
          <p>
            These commands work in Git Bash, PowerShell, and the macOS and Linux
            terminals. Create the folder somewhere you will find again, such as
            a <code>projects</code> folder inside your home folder. The{' '}
            <code>pwd</code> command prints the folder you are in.
          </p>
          <div className="doc__note">
            Run <code>git init</code> inside the project folder, never in your
            home folder or in a folder full of unrelated files: Git would treat
            everything under it as one project. Give every project its own
            folder.
          </div>

          <h2>2. Initialize the repository</h2>
          <pre>
            <code>{`git init -b main`}</code>
          </pre>
          <pre>
            <code>{`Initialized empty Git repository in /Users/you/projects/hello-git/.git/`}</code>
          </pre>
          <p>
            <code>git init</code> creates an empty repository in the current
            folder. <code>-b main</code> (long form{' '}
            <code>--initial-branch=main</code>) names the first branch{' '}
            <code>main</code>. If you set <code>init.defaultBranch</code> in{' '}
            <Link to="/docs/git-config">Git Config</Link>, a plain{' '}
            <code>git init</code> does the same. Without either, Git names the
            branch <code>master</code> and prints a hint explaining how to
            change it; you can rename it later with{' '}
            <code>git branch -m main</code>.
          </p>
          <p>
            Running <code>git init</code> again in an existing repository is
            safe. Git prints <code>Reinitialized existing Git repository</code>{' '}
            and keeps all of your history.
          </p>

          <h2>3. What is the .git folder?</h2>
          <pre>
            <code>{`ls -a
ls .git`}</code>
          </pre>
          <pre>
            <code>{`.     ..    .git
HEAD  config  description  hooks  info  objects  refs`}</code>
          </pre>
          <p>
            The <code>.git</code> folder <em>is</em> the repository. Your
            project files are the working tree; <code>.git</code> holds
            Git&rsquo;s database and settings. It is hidden because its name
            starts with a dot, which is why <code>ls</code> needs{' '}
            <code>-a</code>. In PowerShell, use <code>Get-ChildItem -Force</code>{' '}
            to see it.
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Entry</th>
                  <th>What it holds</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>HEAD</code>
                  </td>
                  <td>
                    The branch you are on; right now{' '}
                    <code>ref: refs/heads/main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>config</code>
                  </td>
                  <td>
                    Settings for this repository only (the local level from Git
                    Config)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>objects/</code>
                  </td>
                  <td>
                    Git&rsquo;s database: every version of every file, folder
                    listings and commits
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>refs/</code>
                  </td>
                  <td>Branches and tags: names that point to commits</td>
                </tr>
                <tr>
                  <td>
                    <code>hooks/</code>
                  </td>
                  <td>
                    Sample scripts Git can run automatically (see{' '}
                    <Link to="/docs/git-hooks">Git Hooks</Link>)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>info/</code>, <code>description</code>
                  </td>
                  <td>Small extras you rarely need</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            More entries appear as you work: <code>index</code> (the staging
            area) after your first <code>git add</code>, and <code>logs</code>{' '}
            after your first commit.
          </p>
          <div className="doc__note">
            Do not edit, move or delete files inside <code>.git</code> by hand.
            Use Git commands instead; a careless change can corrupt the
            repository, and deleting <code>.git</code> deletes the whole
            history.
          </div>

          <h2>4. git status in an empty repository</h2>
          <pre>
            <code>{`git status`}</code>
          </pre>
          <pre>
            <code>{`On branch main

No commits yet

nothing to commit (create/copy files and use "git add" to track)`}</code>
          </pre>
          <p>Line by line:</p>
          <ul>
            <li>
              <code>On branch main</code> &mdash; you are on the branch{' '}
              <code>main</code>.
            </li>
            <li>
              <code>No commits yet</code> &mdash; the history is empty; the
              branch really exists only after the first commit.
            </li>
            <li>
              <code>nothing to commit</code> &mdash; Git does not see any files
              yet; the hint in brackets tells you what to do next.
            </li>
          </ul>
          <p>
            <code>git status</code> is the command you will run most often. It
            only reads information, so it is always safe. Git looks for{' '}
            <code>.git</code> in the current folder and its parent folders, so
            it also works in subfolders of a project. Outside any repository you
            get:
          </p>
          <pre>
            <code>{`fatal: not a git repository (or any of the parent directories): .git`}</code>
          </pre>
          <p>
            That means you are in the wrong folder: <code>cd</code> into your
            project.
          </p>

          <h2>5. Undo git init</h2>
          <p>
            If you ran <code>git init</code> in the wrong folder, remove the{' '}
            <code>.git</code> folder:
          </p>
          <pre>
            <code>{`# macOS, Linux, Git Bash
rm -rf .git

# PowerShell
Remove-Item -Recurse -Force .git`}</code>
          </pre>
          <p>
            This turns the folder back into a plain folder: your files stay
            exactly as they are, but Git forgets the repository.{' '}
            <code>git status</code> then prints the &ldquo;not a git
            repository&rdquo; error again.
          </p>
          <div className="doc__note">
            Right after <code>git init</code> this is harmless. Once you have
            commits, deleting <code>.git</code> destroys the entire history of
            the project and cannot be undone. Check that you are in the right
            folder with <code>pwd</code> before running <code>rm -rf</code>.
          </div>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>What it does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>mkdir hello-git</code>, <code>cd hello-git</code>
                  </td>
                  <td>Creates the project folder and enters it</td>
                </tr>
                <tr>
                  <td>
                    <code>git init -b main</code>
                  </td>
                  <td>
                    Turns the folder into a repository whose first branch is{' '}
                    <code>main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>ls -a</code>
                  </td>
                  <td>
                    Lists files, including hidden ones such as <code>.git</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git status</code>
                  </td>
                  <td>Shows the state of the repository (always safe)</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -m main</code>
                  </td>
                  <td>Renames the current branch to main</td>
                </tr>
                <tr>
                  <td>
                    <code>rm -rf .git</code>
                  </td>
                  <td>Removes the repository but keeps your files</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-init"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-init
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-status"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-status
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Getting-a-Git-Repository"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Getting a Git Repository
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Git repository គឺជាថតធម្មតាមួយដែល Git តាមដាន។ ក្នុងមេរៀននេះ
            អ្នកនឹងបង្កើតថត project <code>hello-git</code> បំប្លែងវាទៅជា
            repository ដោយ <code>git init</code> មើលអ្វីដែល Git បានបង្កើត
            និងរៀនពីរបៀប undo វា។
          </p>

          <h2>1. បង្កើតថត project</h2>
          <pre>
            <code>{`mkdir hello-git
cd hello-git`}</code>
          </pre>
          <p>
            Commands ទាំងនេះដំណើរការក្នុង Git Bash, PowerShell និង terminal
            របស់ macOS និង Linux។ បង្កើតថតនេះនៅកន្លែងដែលអ្នកអាចរកឃើញវិញ
            ដូចជាថត <code>projects</code> នៅក្នុងថត home របស់អ្នក។ Command{' '}
            <code>pwd</code> បង្ហាញថតដែលអ្នកកំពុងនៅ។
          </p>
          <div className="doc__note">
            រត់ <code>git init</code> នៅខាងក្នុងថត project ហើយកុំរត់វានៅក្នុងថត
            home ឬថតដែលពោរពេញដោយឯកសារមិនពាក់ព័ន្ធ៖ Git
            នឹងចាត់ទុកអ្វីៗទាំងអស់នៅក្រោមវាជា project តែមួយ។
            ផ្តល់ថតផ្ទាល់ខ្លួនដល់ project នីមួយៗ។
          </div>

          <h2>2. បង្កើត repository ដោយ git init</h2>
          <pre>
            <code>{`git init -b main`}</code>
          </pre>
          <pre>
            <code>{`Initialized empty Git repository in /Users/you/projects/hello-git/.git/`}</code>
          </pre>
          <p>
            <code>git init</code> បង្កើត repository ទទេមួយនៅក្នុងថតបច្ចុប្បន្ន។{' '}
            <code>-b main</code> (ទម្រង់វែង <code>--initial-branch=main</code>)
            ដាក់ឈ្មោះ branch ដំបូងថា <code>main</code>។ ប្រសិនបើអ្នកបានកំណត់{' '}
            <code>init.defaultBranch</code> ក្នុង{' '}
            <Link to="/docs/git-config">Git Config</Link> នោះ{' '}
            <code>git init</code> ធម្មតាក៏ធ្វើដូចគ្នាដែរ។ បើគ្មានទាំងពីរនេះទេ
            Git ដាក់ឈ្មោះ branch ថា <code>master</code> ហើយបង្ហាញ hint
            ពន្យល់ពីរបៀបប្តូរវា; អ្នកអាចប្តូរឈ្មោះវាពេលក្រោយដោយ{' '}
            <code>git branch -m main</code>។
          </p>
          <p>
            ការរត់ <code>git init</code> ម្តងទៀតនៅក្នុង repository ដែលមានស្រាប់
            គឺមានសុវត្ថិភាព។ Git បង្ហាញ{' '}
            <code>Reinitialized existing Git repository</code> ហើយរក្សា history
            របស់អ្នកទាំងអស់។
          </p>

          <h2>3. តើថត .git ជាអ្វី?</h2>
          <pre>
            <code>{`ls -a
ls .git`}</code>
          </pre>
          <pre>
            <code>{`.     ..    .git
HEAD  config  description  hooks  info  objects  refs`}</code>
          </pre>
          <p>
            ថត <code>.git</code> <em>គឺជា</em> repository ពិតប្រាកដ។ ឯកសារ
            project របស់អ្នកគឺជា working tree; <code>.git</code> ផ្ទុក
            database និងការកំណត់របស់ Git។ វាត្រូវបានលាក់
            ព្រោះឈ្មោះរបស់វាចាប់ផ្តើមដោយចំណុច ហេតុនេះហើយបានជា{' '}
            <code>ls</code> ត្រូវការ <code>-a</code>។ នៅក្នុង PowerShell សូមប្រើ{' '}
            <code>Get-ChildItem -Force</code> ដើម្បីមើលវា។
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ធាតុ</th>
                  <th>អ្វីដែលវាផ្ទុក</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>HEAD</code>
                  </td>
                  <td>
                    Branch ដែលអ្នកកំពុងនៅ; ឥឡូវនេះគឺ{' '}
                    <code>ref: refs/heads/main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>config</code>
                  </td>
                  <td>
                    ការកំណត់សម្រាប់តែ repository នេះ (កម្រិត local ពីមេរៀន Git
                    Config)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>objects/</code>
                  </td>
                  <td>
                    Database របស់ Git៖ គ្រប់ version នៃគ្រប់ឯកសារ បញ្ជីថត និង
                    commits
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>refs/</code>
                  </td>
                  <td>Branches និង tags៖ ឈ្មោះដែលចង្អុលទៅ commits</td>
                </tr>
                <tr>
                  <td>
                    <code>hooks/</code>
                  </td>
                  <td>
                    Scripts គំរូដែល Git អាចរត់ដោយស្វ័យប្រវត្តិ (សូមមើល{' '}
                    <Link to="/docs/git-hooks">Git Hooks</Link>)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>info/</code>, <code>description</code>
                  </td>
                  <td>ធាតុបន្ថែមតូចៗ ដែលអ្នកកម្រត្រូវការ</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ធាតុថ្មីៗនឹងលេចឡើងនៅពេលអ្នកធ្វើការ៖ <code>index</code> (staging
            area) បន្ទាប់ពី <code>git add</code> លើកដំបូង និង{' '}
            <code>logs</code> បន្ទាប់ពី commit ដំបូង។
          </p>
          <div className="doc__note">
            កុំកែ ផ្លាស់ទី ឬលុបឯកសារនៅខាងក្នុង <code>.git</code> ដោយដៃ។ ប្រើ
            Git commands ជំនួសវិញ; ការផ្លាស់ប្តូរដោយមិនប្រុងប្រយ័ត្នអាចធ្វើឱ្យ
            repository ខូច ហើយការលុប <code>.git</code> គឺលុប history ទាំងមូល។
          </div>

          <h2>4. git status នៅក្នុង repository ទទេ</h2>
          <pre>
            <code>{`git status`}</code>
          </pre>
          <pre>
            <code>{`On branch main

No commits yet

nothing to commit (create/copy files and use "git add" to track)`}</code>
          </pre>
          <p>ម្តងមួយបន្ទាត់៖</p>
          <ul>
            <li>
              <code>On branch main</code> &mdash; អ្នកកំពុងនៅលើ branch{' '}
              <code>main</code>។
            </li>
            <li>
              <code>No commits yet</code> &mdash; history នៅទទេ; branch
              នឹងមានពិតប្រាកដតែបន្ទាប់ពី commit ដំបូងប៉ុណ្ណោះ។
            </li>
            <li>
              <code>nothing to commit</code> &mdash; Git
              មិនទាន់ឃើញឯកសារណាមួយទេ; hint
              ក្នុងវង់ក្រចកប្រាប់ពីអ្វីដែលត្រូវធ្វើបន្ទាប់។
            </li>
          </ul>
          <p>
            <code>git status</code> គឺជា command ដែលអ្នកនឹងរត់ញឹកញាប់ជាងគេ។
            វាគ្រាន់តែអានព័ត៌មាន ដូច្នេះវាតែងតែមានសុវត្ថិភាព។ Git ស្វែងរក{' '}
            <code>.git</code> នៅក្នុងថតបច្ចុប្បន្ន និងថតមេរបស់វា
            ដូច្នេះវាក៏ដំណើរការនៅក្នុងថតរងនៃ project ផងដែរ។ នៅខាងក្រៅ
            repository ណាមួយ អ្នកនឹងឃើញ៖
          </p>
          <pre>
            <code>{`fatal: not a git repository (or any of the parent directories): .git`}</code>
          </pre>
          <p>
            នោះមានន័យថាអ្នកនៅក្នុងថតខុស៖ សូម <code>cd</code> ចូលទៅក្នុង project
            របស់អ្នក។
          </p>

          <h2>5. Undo ការ git init</h2>
          <p>
            ប្រសិនបើអ្នកបានរត់ <code>git init</code> នៅក្នុងថតខុស
            សូមលុបថត <code>.git</code> ចេញ៖
          </p>
          <pre>
            <code>{`# macOS, Linux, Git Bash
rm -rf .git

# PowerShell
Remove-Item -Recurse -Force .git`}</code>
          </pre>
          <p>
            នេះបំប្លែងថតនោះត្រឡប់ទៅជាថតធម្មតាវិញ៖
            ឯកសាររបស់អ្នកនៅដដែលទាំងស្រុង ប៉ុន្តែ Git លែងស្គាល់ repository
            នោះទៀតហើយ។ បន្ទាប់មក <code>git status</code> បង្ហាញកំហុស
            &ldquo;not a git repository&rdquo; ម្តងទៀត។
          </p>
          <div className="doc__note">
            ភ្លាមៗបន្ទាប់ពី <code>git init</code> ការធ្វើបែបនេះគ្មានគ្រោះថ្នាក់ទេ។
            ប៉ុន្តែពេលអ្នកមាន commits ហើយ ការលុប <code>.git</code> បំផ្លាញ
            history ទាំងមូលនៃ project ហើយមិនអាច undo បានទេ។
            សូមពិនិត្យថាអ្នកនៅក្នុងថតត្រឹមត្រូវដោយ <code>pwd</code> មុនពេលរត់{' '}
            <code>rm -rf</code>។
          </div>

          <h2>6. សេចក្តីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>អ្វីដែលវាធ្វើ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>mkdir hello-git</code>, <code>cd hello-git</code>
                  </td>
                  <td>បង្កើតថត project ហើយចូលទៅក្នុងវា</td>
                </tr>
                <tr>
                  <td>
                    <code>git init -b main</code>
                  </td>
                  <td>
                    បំប្លែងថតទៅជា repository ដែល branch ដំបូងរបស់វាគឺ{' '}
                    <code>main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>ls -a</code>
                  </td>
                  <td>
                    បង្ហាញឯកសារ រួមទាំងឯកសារលាក់ដូចជា <code>.git</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git status</code>
                  </td>
                  <td>បង្ហាញស្ថានភាពនៃ repository (តែងតែមានសុវត្ថិភាព)</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -m main</code>
                  </td>
                  <td>ប្តូរឈ្មោះ branch បច្ចុប្បន្នទៅជា main</td>
                </tr>
                <tr>
                  <td>
                    <code>rm -rf .git</code>
                  </td>
                  <td>លុប repository ប៉ុន្តែរក្សាឯកសាររបស់អ្នក</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-init"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-init
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-status"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-status
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Getting-a-Git-Repository"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Getting a Git Repository
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-06',
    slug: 'git-new-files',
    title: { en: 'Git New Files', km: 'ឯកសារថ្មីក្នុង Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A new repository is empty. In this lesson you create the first two
            files of the website and see how Git reports files that it is not
            tracking yet &mdash; including hidden ones.
          </p>

          <h2>1. Create index.html</h2>
          <p>
            Open the <code>hello-git</code> folder in your editor (for VS Code,
            run <code>code .</code> in the terminal) and create a file named{' '}
            <code>index.html</code>:
          </p>
          <pre>
            <code>{`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Hello Git</title>
  </head>
  <body>
    <h1>Hello, Git!</h1>
  </body>
</html>`}</code>
          </pre>
          <p>
            Save it. You can open the file in a browser to see the heading.
          </p>

          <h2>2. Create README.md</h2>
          <p>
            Create a second file, <code>README.md</code>:
          </p>
          <pre>
            <code>{`# hello-git

A tiny website for learning Git.`}</code>
          </pre>
          <p>
            A README explains what a project is and how to use it. The{' '}
            <code>.md</code> extension means Markdown, a simple text format;
            GitHub shows a project&rsquo;s README below its list of files. Check
            that both files are there:
          </p>
          <pre>
            <code>{`$ ls
README.md  index.html`}</code>
          </pre>

          <h2>3. Untracked and tracked files</h2>
          <p>
            Creating a file in the folder does not make Git record it. Every
            file in the working tree is either:
          </p>
          <ul>
            <li>
              <strong>Untracked</strong> &mdash; the file exists, but Git has
              never been asked to record it. Git ignores changes to it and will
              not put it in commits.
            </li>
            <li>
              <strong>Tracked</strong> &mdash; Git already has a copy in the
              staging area or in the last commit, and notices every change. A
              tracked file is <em>unmodified</em>, <em>modified</em> (changed
              since the last commit) or <em>staged</em> (changed and added to
              the next commit).
            </li>
          </ul>
          <pre>
            <code>{`untracked --git add--> staged --git commit--> unmodified
                         ^                        |
                         |                      edit
                         |                        v
                         +------- git add ------ modified`}</code>
          </pre>
          <p>
            This is deliberate. Project folders often contain things that
            should not be recorded &mdash; build output, log files, a{' '}
            <code>.env</code> file with passwords &mdash; so Git waits for you to
            choose. To make Git ignore some files permanently, see{' '}
            <Link to="/docs/git-gitignore">Git .gitignore</Link>.
          </p>

          <h2>4. See them with git status</h2>
          <pre>
            <code>{`git status`}</code>
          </pre>
          <pre>
            <code>{`On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	README.md
	index.html

nothing added to commit but untracked files present (use "git add" to track)`}</code>
          </pre>
          <p>
            <strong>Untracked files</strong> lists the two new files, and the
            hint tells you that <code>git add</code> will include them. The last
            line confirms that nothing is staged yet. For a compact view, use the
            short format:
          </p>
          <pre>
            <code>{`git status --short`}</code>
          </pre>
          <pre>
            <code>{`?? README.md
?? index.html`}</code>
          </pre>
          <p>
            <code>??</code> means untracked, and <code>-s</code> is the same as{' '}
            <code>--short</code>. You will meet the other two-letter codes in
            the next lesson. <code>README.md</code> comes first because Git
            sorts names byte by byte, and capital letters come before lowercase
            ones.
          </p>
          <h3>Folders</h3>
          <p>
            Git tracks files, not folders. An empty folder such as{' '}
            <code>images/</code> does not appear in <code>git status</code> at
            all. As soon as it contains a file, the short status shows just the
            folder (<code>?? images/</code>); add <code>-uall</code> to list
            every file inside it: <code>git status --short -uall</code>.
          </p>

          <h2>5. Hidden files</h2>
          <p>
            Files whose names start with a dot &mdash; <code>.env</code>,{' '}
            <code>.gitignore</code>, <code>.editorconfig</code> &mdash; are
            hidden by <code>ls</code>, Finder and File Explorer, but Git sees
            them like any other file. For example, if a tool had created a{' '}
            <code>.env</code> file containing a secret:
          </p>
          <pre>
            <code>{`$ ls
README.md  index.html

$ ls -a
.  ..  .env  .git  README.md  index.html

$ git status --short
?? .env
?? README.md
?? index.html`}</code>
          </pre>
          <p>To see hidden files:</p>
          <ul>
            <li>
              Terminal: <code>ls -a</code>
            </li>
            <li>
              PowerShell: <code>Get-ChildItem -Force</code>
            </li>
            <li>
              macOS Finder: press <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>.</kbd>
            </li>
            <li>Windows File Explorer: View &rarr; Show &rarr; Hidden items</li>
          </ul>
          <div className="doc__note">
            Before every commit &mdash; especially the first one &mdash; read the{' '}
            <code>git status</code> list for hidden files you do not want to
            share. A committed <code>.env</code> file with passwords or API keys
            stays in the history even if you delete the file later. Add such
            files to <code>.gitignore</code> instead.
          </div>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command or code</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git status</code>
                  </td>
                  <td>
                    Full report: branch, staged, modified and untracked files
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git status --short</code> (<code>-s</code>)
                  </td>
                  <td>One line per file with a two-letter code</td>
                </tr>
                <tr>
                  <td>
                    <code>??</code>
                  </td>
                  <td>Untracked: Git sees the file but does not record it</td>
                </tr>
                <tr>
                  <td>
                    <code>git status --short -uall</code>
                  </td>
                  <td>Also lists every untracked file inside new folders</td>
                </tr>
                <tr>
                  <td>
                    <code>ls -a</code>, <code>Get-ChildItem -Force</code>
                  </td>
                  <td>Shows hidden files</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-status"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-status
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Recording Changes to the Repository
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Repository ថ្មីគឺទទេ។ ក្នុងមេរៀននេះ
            អ្នកនឹងបង្កើតឯកសារពីរដំបូងនៃគេហទំព័រ ហើយមើលពីរបៀបដែល Git
            រាយការណ៍អំពីឯកសារដែលវាមិនទាន់តាមដាន &mdash; រួមទាំងឯកសារលាក់ផងដែរ។
          </p>

          <h2>1. បង្កើត index.html</h2>
          <p>
            បើកថត <code>hello-git</code> នៅក្នុង editor របស់អ្នក (សម្រាប់ VS
            Code សូមរត់ <code>code .</code> ក្នុង terminal)
            ហើយបង្កើតឯកសារមួយឈ្មោះ <code>index.html</code>៖
          </p>
          <pre>
            <code>{`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Hello Git</title>
  </head>
  <body>
    <h1>Hello, Git!</h1>
  </body>
</html>`}</code>
          </pre>
          <p>
            រក្សាទុកវា។ អ្នកអាចបើកឯកសារនេះនៅក្នុង browser ដើម្បីមើលចំណងជើង។
          </p>

          <h2>2. បង្កើត README.md</h2>
          <p>
            បង្កើតឯកសារទីពីរ <code>README.md</code>៖
          </p>
          <pre>
            <code>{`# hello-git

A tiny website for learning Git.`}</code>
          </pre>
          <p>
            README ពន្យល់ថា project មួយជាអ្វី និងរបៀបប្រើវា។ កន្ទុយ{' '}
            <code>.md</code> មានន័យថា Markdown ដែលជាទម្រង់អត្ថបទសាមញ្ញមួយ;
            GitHub បង្ហាញ README របស់ project
            នៅខាងក្រោមបញ្ជីឯកសាររបស់វា។ ពិនិត្យថាឯកសារទាំងពីរមាន៖
          </p>
          <pre>
            <code>{`$ ls
README.md  index.html`}</code>
          </pre>

          <h2>3. ឯកសារ untracked និង tracked</h2>
          <p>
            ការបង្កើតឯកសារនៅក្នុងថត មិនធ្វើឱ្យ Git កត់ត្រាវាទេ។
            ឯកសារនីមួយៗនៅក្នុង working tree គឺជា៖
          </p>
          <ul>
            <li>
              <strong>Untracked</strong> &mdash; ឯកសារមាន ប៉ុន្តែ Git
              មិនដែលត្រូវបានស្នើឱ្យកត់ត្រាវាទេ។ Git
              មិនខ្វល់ពីការផ្លាស់ប្តូររបស់វា ហើយនឹងមិនដាក់វាចូលក្នុង commits
              ទេ។
            </li>
            <li>
              <strong>Tracked</strong> &mdash; Git មានច្បាប់ចម្លងរបស់វារួចហើយ
              នៅក្នុង staging area ឬ commit ចុងក្រោយ
              ហើយកត់សម្គាល់គ្រប់ការផ្លាស់ប្តូរ។ ឯកសារ tracked អាចជា{' '}
              <em>unmodified</em> (មិនបានផ្លាស់ប្តូរ), <em>modified</em>{' '}
              (បានផ្លាស់ប្តូរតាំងពី commit ចុងក្រោយ) ឬ <em>staged</em>{' '}
              (បានផ្លាស់ប្តូរ ហើយបានដាក់ចូល commit បន្ទាប់)។
            </li>
          </ul>
          <pre>
            <code>{`untracked --git add--> staged --git commit--> unmodified
                         ^                        |
                         |                      edit
                         |                        v
                         +------- git add ------ modified`}</code>
          </pre>
          <p>
            នេះគឺជាចេតនា។ ថត project ជាញឹកញាប់មានរបស់ដែលមិនគួរកត់ត្រា &mdash;
            លទ្ធផល build ឯកសារ log ឯកសារ <code>.env</code> ដែលមាន passwords
            &mdash; ដូច្នេះ Git រង់ចាំឱ្យអ្នកជ្រើសរើស។ ដើម្បីឱ្យ Git
            មិនអើពើឯកសារខ្លះជាអចិន្ត្រៃយ៍ សូមមើល{' '}
            <Link to="/docs/git-gitignore">Git .gitignore</Link>។
          </p>

          <h2>4. មើលវាដោយ git status</h2>
          <pre>
            <code>{`git status`}</code>
          </pre>
          <pre>
            <code>{`On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	README.md
	index.html

nothing added to commit but untracked files present (use "git add" to track)`}</code>
          </pre>
          <p>
            ផ្នែក <strong>Untracked files</strong> រាយឈ្មោះឯកសារថ្មីទាំងពីរ
            ហើយ hint ប្រាប់អ្នកថា <code>git add</code> នឹងដាក់វាចូល។
            បន្ទាត់ចុងក្រោយបញ្ជាក់ថាមិនទាន់មានអ្វីត្រូវបាន stage នៅឡើយទេ។
            សម្រាប់ទិដ្ឋភាពខ្លី សូមប្រើទម្រង់ short៖
          </p>
          <pre>
            <code>{`git status --short`}</code>
          </pre>
          <pre>
            <code>{`?? README.md
?? index.html`}</code>
          </pre>
          <p>
            <code>??</code> មានន័យថា untracked ហើយ <code>-s</code>{' '}
            គឺដូចគ្នានឹង <code>--short</code>។
            អ្នកនឹងជួបលេខកូដពីរតួអក្សរផ្សេងទៀតនៅក្នុងមេរៀនបន្ទាប់។{' '}
            <code>README.md</code> ត្រូវបានរាយមុនគេ ព្រោះ Git តម្រៀបឈ្មោះតាម
            byte ហើយអក្សរធំមកមុនអក្សរតូច។
          </p>
          <h3>ថត</h3>
          <p>
            Git តាមដានឯកសារ មិនមែនថតទេ។ ថតទទេដូចជា <code>images/</code>{' '}
            មិនបង្ហាញនៅក្នុង <code>git status</code> ទាល់តែសោះ។
            ពេលដែលវាមានឯកសារនៅខាងក្នុង status ខ្លីបង្ហាញតែឈ្មោះថតប៉ុណ្ណោះ (
            <code>?? images/</code>); បន្ថែម <code>-uall</code>{' '}
            ដើម្បីរាយគ្រប់ឯកសារនៅខាងក្នុង៖ <code>git status --short -uall</code>។
          </p>

          <h2>5. ឯកសារលាក់</h2>
          <p>
            ឯកសារដែលឈ្មោះចាប់ផ្តើមដោយចំណុច &mdash; <code>.env</code>,{' '}
            <code>.gitignore</code>, <code>.editorconfig</code> &mdash;
            ត្រូវបានលាក់ដោយ <code>ls</code>, Finder និង File Explorer ប៉ុន្តែ Git
            មើលឃើញវាដូចឯកសារដទៃទៀតដែរ។ ឧទាហរណ៍
            ប្រសិនបើឧបករណ៍មួយបានបង្កើតឯកសារ <code>.env</code> ដែលមាន secret៖
          </p>
          <pre>
            <code>{`$ ls
README.md  index.html

$ ls -a
.  ..  .env  .git  README.md  index.html

$ git status --short
?? .env
?? README.md
?? index.html`}</code>
          </pre>
          <p>របៀបមើលឯកសារលាក់៖</p>
          <ul>
            <li>
              Terminal៖ <code>ls -a</code>
            </li>
            <li>
              PowerShell៖ <code>Get-ChildItem -Force</code>
            </li>
            <li>
              macOS Finder៖ ចុច <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>.</kbd>
            </li>
            <li>Windows File Explorer៖ View &rarr; Show &rarr; Hidden items</li>
          </ul>
          <div className="doc__note">
            មុនរាល់ commit &mdash; ជាពិសេស commit ដំបូង &mdash; សូមអានបញ្ជី{' '}
            <code>git status</code>{' '}
            ដើម្បីរកឯកសារលាក់ដែលអ្នកមិនចង់ចែករំលែក។ ឯកសារ <code>.env</code>{' '}
            ដែលមាន passwords ឬ API keys ហើយត្រូវបាន commit នឹងនៅតែមាននៅក្នុង
            history ទោះបីអ្នកលុបឯកសារនោះនៅពេលក្រោយក៏ដោយ។
            សូមបន្ថែមឯកសារបែបនេះទៅក្នុង <code>.gitignore</code> ជំនួសវិញ។
          </div>

          <h2>6. សេចក្តីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command ឬលេខកូដ</th>
                  <th>អត្ថន័យ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git status</code>
                  </td>
                  <td>
                    របាយការណ៍ពេញ៖ branch ឯកសារ staged, modified និង untracked
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git status --short</code> (<code>-s</code>)
                  </td>
                  <td>មួយបន្ទាត់សម្រាប់ឯកសារនីមួយៗ ជាមួយលេខកូដពីរតួអក្សរ</td>
                </tr>
                <tr>
                  <td>
                    <code>??</code>
                  </td>
                  <td>Untracked៖ Git ឃើញឯកសារ ប៉ុន្តែមិនកត់ត្រាវាទេ</td>
                </tr>
                <tr>
                  <td>
                    <code>git status --short -uall</code>
                  </td>
                  <td>រាយគ្រប់ឯកសារ untracked នៅខាងក្នុងថតថ្មីផងដែរ</td>
                </tr>
                <tr>
                  <td>
                    <code>ls -a</code>, <code>Get-ChildItem -Force</code>
                  </td>
                  <td>បង្ហាញឯកសារលាក់</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-status"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-status
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Recording Changes to the Repository
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-07',
    slug: 'git-staging',
    title: { en: 'Git Staging', km: 'Staging Area ក្នុង Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            The staging area is where you prepare the next commit. You choose
            exactly which changes go in, check them, and take out anything that
            does not belong &mdash; all before anything is saved in the history.
          </p>

          <h2>1. Stage a file with git add</h2>
          <pre>
            <code>{`git add index.html
git status`}</code>
          </pre>
          <pre>
            <code>{`On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
	new file:   index.html

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	README.md`}</code>
          </pre>
          <p>
            <code>git add</code> copies the current content of{' '}
            <code>index.html</code> into the staging area. The file is now
            tracked and listed under <strong>Changes to be committed</strong>,
            while <code>README.md</code> is still untracked. The short status
            shows the same thing:
          </p>
          <pre>
            <code>{`$ git status --short
A  index.html
?? README.md`}</code>
          </pre>
          <p>
            You can name several files at once:{' '}
            <code>git add index.html README.md</code>. Keep one detail in mind:{' '}
            <code>git add</code> stages the file as it is <em>at that moment</em>
            . If you edit it again, the new edit is not staged until you run{' '}
            <code>git add</code> again.
          </p>

          <h2>2. Read the status codes</h2>
          <p>
            See that for yourself. Link a stylesheet by adding one line to the{' '}
            <code>&lt;head&gt;</code> of <code>index.html</code>:
          </p>
          <pre>
            <code>{`  <head>
    <meta charset="utf-8">
    <title>Hello Git</title>
    <link rel="stylesheet" href="style.css">
  </head>`}</code>
          </pre>
          <pre>
            <code>{`$ git status --short
AM index.html
?? README.md`}</code>
          </pre>
          <p>
            The short format has two columns. The <strong>left</strong> column
            describes the staging area and the <strong>right</strong> column the
            working tree. <code>AM</code> means the file was added to the staging
            area (<code>A</code>) and has been modified in the working tree since
            then (<code>M</code>). The staging area still holds the version
            without the <code>&lt;link&gt;</code> line.
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Left</th>
                  <th>Right</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>?</code>
                  </td>
                  <td>
                    <code>?</code>
                  </td>
                  <td>Untracked</td>
                </tr>
                <tr>
                  <td>
                    <code>A</code>
                  </td>
                  <td>(blank)</td>
                  <td>New file, staged</td>
                </tr>
                <tr>
                  <td>
                    <code>A</code>
                  </td>
                  <td>
                    <code>M</code>
                  </td>
                  <td>New file staged, then changed again</td>
                </tr>
                <tr>
                  <td>
                    <code>M</code>
                  </td>
                  <td>(blank)</td>
                  <td>Modified, and the change is staged</td>
                </tr>
                <tr>
                  <td>(blank)</td>
                  <td>
                    <code>M</code>
                  </td>
                  <td>Modified, not staged yet</td>
                </tr>
                <tr>
                  <td>
                    <code>M</code>
                  </td>
                  <td>
                    <code>M</code>
                  </td>
                  <td>Some changes staged, newer changes not staged</td>
                </tr>
                <tr>
                  <td>
                    <code>D</code>
                  </td>
                  <td>(blank)</td>
                  <td>Deletion staged</td>
                </tr>
                <tr>
                  <td>(blank)</td>
                  <td>
                    <code>D</code>
                  </td>
                  <td>Deleted from the folder, deletion not staged</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The long <code>git status</code> tells the same story, listing{' '}
            <code>index.html</code> in two sections:
          </p>
          <pre>
            <code>{`Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
	new file:   index.html

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   index.html`}</code>
          </pre>

          <h2>3. Compare with git diff and git diff --staged</h2>
          <p>Two commands show exactly what changed, line by line:</p>
          <ul>
            <li>
              <code>git diff</code> &mdash; changes in the working tree that are{' '}
              <em>not staged</em> yet (working tree compared with the staging
              area).
            </li>
            <li>
              <code>git diff --staged</code> &mdash; what <em>is staged</em>, in
              other words what the next commit will contain (staging area
              compared with the last commit). <code>--cached</code> means the
              same.
            </li>
          </ul>
          <pre>
            <code>{`git diff`}</code>
          </pre>
          <pre>
            <code>{`diff --git a/index.html b/index.html
index 1581ce6..8569801 100644
--- a/index.html
+++ b/index.html
@@ -3,6 +3,7 @@
   <head>
     <meta charset="utf-8">
     <title>Hello Git</title>
+    <link rel="stylesheet" href="style.css">
   </head>
   <body>
     <h1>Hello, Git!</h1>`}</code>
          </pre>
          <p>
            Lines that start with <code>+</code> were added and lines that start
            with <code>-</code> were removed; the others are context. The only
            unstaged change is the new <code>&lt;link&gt;</code> line.
          </p>
          <pre>
            <code>{`git diff --staged`}</code>
          </pre>
          <pre>
            <code>{`diff --git a/index.html b/index.html
new file mode 100644
index 0000000..1581ce6
--- /dev/null
+++ b/index.html
@@ -0,0 +1,10 @@
+<!DOCTYPE html>
+<html lang="en">
+  <head>
+    <meta charset="utf-8">
+    <title>Hello Git</title>
+  </head>
+  <body>
+    <h1>Hello, Git!</h1>
+  </body>
+</html>`}</code>
          </pre>
          <p>
            There are no commits yet, so the whole staged file is new and every
            line starts with <code>+</code>. Make <code>git diff --staged</code>{' '}
            a habit before each commit: it shows exactly what you are about to
            save.
          </p>

          <h2>4. Stage everything with git add . or git add -A</h2>
          <p>
            Now create <code>style.css</code>, the file that the new{' '}
            <code>&lt;link&gt;</code> points to:
          </p>
          <pre>
            <code>{`body {
  font-family: sans-serif;
  margin: 2rem;
}`}</code>
          </pre>
          <pre>
            <code>{`$ git add .
$ git status --short
A  README.md
A  index.html
A  style.css`}</code>
          </pre>
          <p>
            <code>git add .</code> stages every new, modified and deleted file in
            the current folder and its subfolders. <code>AM</code> has become{' '}
            <code>A</code>, because the newest version of{' '}
            <code>index.html</code> is now staged.
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>What it stages</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git add &lt;file&gt;</code>
                  </td>
                  <td>Only that file</td>
                </tr>
                <tr>
                  <td>
                    <code>git add .</code>
                  </td>
                  <td>All changes in the current folder and below</td>
                </tr>
                <tr>
                  <td>
                    <code>git add -A</code>
                  </td>
                  <td>
                    All changes in the whole repository, wherever you run it
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            In the top folder of the repository, <code>git add .</code> and{' '}
            <code>git add -A</code> do the same thing. They differ only when you
            run them inside a subfolder.
          </p>
          <div className="doc__note">
            <code>git add .</code> and <code>git add -A</code> stage everything,
            including files you never meant to share, such as a{' '}
            <code>.env</code> file with passwords or a large zip file. Run{' '}
            <code>git status</code> first, and check the result with{' '}
            <code>git diff --staged</code>.
          </div>

          <h2>5. Unstage a file, or stage part of a file</h2>
          <p>
            Staged something by mistake? Take it out of the staging area. The
            file itself stays exactly as it is in your folder.
          </p>
          <pre>
            <code>{`# Before the first commit
git rm --cached style.css

# After the first commit
git restore --staged style.css`}</code>
          </pre>
          <p>
            <code>hello-git</code> has no commits yet, so{' '}
            <code>git restore --staged</code> would fail with{' '}
            <code>fatal: could not resolve &apos;HEAD&apos;</code>: there is no
            commit to restore from. The hint in <code>git status</code> always
            names the right command. Try it, then stage the file again:
          </p>
          <pre>
            <code>{`$ git rm --cached style.css
rm 'style.css'

$ git status --short
A  README.md
A  index.html
?? style.css

$ git add style.css`}</code>
          </pre>
          <p>
            Older guides use <code>git reset HEAD &lt;file&gt;</code>, which does
            the same as <code>git restore --staged</code>.
          </p>
          <div className="doc__note">
            Keep the <code>--cached</code> and <code>--staged</code> options.
            Plain <code>git rm &lt;file&gt;</code> also deletes the file from
            your folder, and plain <code>git restore &lt;file&gt;</code> throws
            away your unstaged edits to it.
          </div>
          <h3>Stage part of a file with git add -p</h3>
          <p>
            Sometimes one file contains two unrelated changes.{' '}
            <code>git add -p</code> (<code>--patch</code>) shows each changed
            block, called a <em>hunk</em>, and asks what to do with it:
          </p>
          <pre>
            <code>{`(1/1) Stage this hunk [y,n,q,a,d,e,p,P,?]?`}</code>
          </pre>
          <p>
            Answer <code>y</code> to stage the hunk, <code>n</code> to skip it,{' '}
            <code>s</code> to split it into smaller hunks (offered when
            possible), <code>q</code> to quit or <code>?</code> for help. The
            staged hunks go into the next commit; the rest stay in the working
            tree for later.
          </p>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>What it does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git add &lt;file&gt;</code>
                  </td>
                  <td>Stages one file as it is now</td>
                </tr>
                <tr>
                  <td>
                    <code>git add .</code> / <code>git add -A</code>
                  </td>
                  <td>
                    Stages all changes in the current folder / whole repository
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git add -p</code>
                  </td>
                  <td>Stages selected hunks of a file</td>
                </tr>
                <tr>
                  <td>
                    <code>git status --short</code>
                  </td>
                  <td>Shows two-column codes: staging area, working tree</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff</code>
                  </td>
                  <td>Shows changes that are not staged</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff --staged</code>
                  </td>
                  <td>Shows what the next commit will contain</td>
                </tr>
                <tr>
                  <td>
                    <code>git rm --cached &lt;file&gt;</code>
                  </td>
                  <td>Unstages a file before the first commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git restore --staged &lt;file&gt;</code>
                  </td>
                  <td>Unstages a file once commits exist</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-add"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-add
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-diff"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-diff
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-restore"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-restore
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Staging area គឺជាកន្លែងដែលអ្នករៀបចំ commit បន្ទាប់។
            អ្នកជ្រើសរើសឱ្យច្បាស់ថាការផ្លាស់ប្តូរណាខ្លះត្រូវចូល ពិនិត្យវា
            ហើយដកចេញនូវអ្វីដែលមិនគួរនៅទីនោះ &mdash; ទាំងអស់នេះមុនពេលមានអ្វីមួយ
            ត្រូវបានរក្សាទុកក្នុង history។
          </p>

          <h2>1. Stage ឯកសារមួយដោយ git add</h2>
          <pre>
            <code>{`git add index.html
git status`}</code>
          </pre>
          <pre>
            <code>{`On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
	new file:   index.html

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	README.md`}</code>
          </pre>
          <p>
            <code>git add</code> ចម្លងខ្លឹមសារបច្ចុប្បន្នរបស់{' '}
            <code>index.html</code> ចូលទៅក្នុង staging area។ ឥឡូវនេះឯកសារនេះ
            ជា tracked ហើយត្រូវបានរាយនៅក្រោម{' '}
            <strong>Changes to be committed</strong> ខណៈ <code>README.md</code>{' '}
            នៅតែជា untracked។ Status ខ្លីបង្ហាញរឿងដដែល៖
          </p>
          <pre>
            <code>{`$ git status --short
A  index.html
?? README.md`}</code>
          </pre>
          <p>
            អ្នកអាចដាក់ឈ្មោះឯកសារច្រើនក្នុងពេលតែមួយ៖{' '}
            <code>git add index.html README.md</code>។ សូមចងចាំចំណុចមួយ៖{' '}
            <code>git add</code> stage ឯកសារដូចដែលវាមាន <em>នៅពេលនោះ</em>។
            ប្រសិនបើអ្នកកែវាម្តងទៀត ការកែថ្មីនោះមិនត្រូវបាន stage ទេ
            រហូតដល់អ្នករត់ <code>git add</code> ម្តងទៀត។
          </p>

          <h2>2. អានលេខកូដ status</h2>
          <p>
            សូមមើលវាដោយខ្លួនឯង។ ភ្ជាប់ stylesheet
            ដោយបន្ថែមបន្ទាត់មួយទៅក្នុង <code>&lt;head&gt;</code> នៃ{' '}
            <code>index.html</code>៖
          </p>
          <pre>
            <code>{`  <head>
    <meta charset="utf-8">
    <title>Hello Git</title>
    <link rel="stylesheet" href="style.css">
  </head>`}</code>
          </pre>
          <pre>
            <code>{`$ git status --short
AM index.html
?? README.md`}</code>
          </pre>
          <p>
            ទម្រង់ខ្លីមានពីរជួរឈរ។ ជួរ <strong>ឆ្វេង</strong>{' '}
            ពិពណ៌នាអំពី staging area ហើយជួរ <strong>ស្តាំ</strong> ពិពណ៌នាអំពី
            working tree។ <code>AM</code> មានន័យថាឯកសារត្រូវបានបន្ថែមចូល
            staging area (<code>A</code>) ហើយត្រូវបានកែនៅក្នុង working tree
            បន្ទាប់ពីនោះ (<code>M</code>)។ Staging area នៅតែរក្សា version
            ដែលគ្មានបន្ទាត់ <code>&lt;link&gt;</code>។
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ឆ្វេង</th>
                  <th>ស្តាំ</th>
                  <th>អត្ថន័យ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>?</code>
                  </td>
                  <td>
                    <code>?</code>
                  </td>
                  <td>Untracked</td>
                </tr>
                <tr>
                  <td>
                    <code>A</code>
                  </td>
                  <td>(ទទេ)</td>
                  <td>ឯកសារថ្មី ត្រូវបាន stage</td>
                </tr>
                <tr>
                  <td>
                    <code>A</code>
                  </td>
                  <td>
                    <code>M</code>
                  </td>
                  <td>ឯកសារថ្មីត្រូវបាន stage រួចហើយត្រូវបានកែម្តងទៀត</td>
                </tr>
                <tr>
                  <td>
                    <code>M</code>
                  </td>
                  <td>(ទទេ)</td>
                  <td>បានកែ ហើយការកែត្រូវបាន stage</td>
                </tr>
                <tr>
                  <td>(ទទេ)</td>
                  <td>
                    <code>M</code>
                  </td>
                  <td>បានកែ ប៉ុន្តែមិនទាន់ stage</td>
                </tr>
                <tr>
                  <td>
                    <code>M</code>
                  </td>
                  <td>
                    <code>M</code>
                  </td>
                  <td>ការកែខ្លះត្រូវបាន stage ការកែថ្មីជាងនោះមិនទាន់ stage</td>
                </tr>
                <tr>
                  <td>
                    <code>D</code>
                  </td>
                  <td>(ទទេ)</td>
                  <td>ការលុបត្រូវបាន stage</td>
                </tr>
                <tr>
                  <td>(ទទេ)</td>
                  <td>
                    <code>D</code>
                  </td>
                  <td>បានលុបចេញពីថត ប៉ុន្តែការលុបមិនទាន់ stage</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            <code>git status</code> ទម្រង់វែងប្រាប់រឿងដដែល ដោយរាយ{' '}
            <code>index.html</code> នៅក្នុងផ្នែកពីរ៖
          </p>
          <pre>
            <code>{`Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
	new file:   index.html

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   index.html`}</code>
          </pre>

          <h2>3. ប្រៀបធៀបដោយ git diff និង git diff --staged</h2>
          <p>Commands ពីរបង្ហាញយ៉ាងច្បាស់ពីអ្វីដែលបានផ្លាស់ប្តូរ ម្តងមួយបន្ទាត់៖</p>
          <ul>
            <li>
              <code>git diff</code> &mdash; ការផ្លាស់ប្តូរនៅក្នុង working tree
              ដែល <em>មិនទាន់ stage</em> (ប្រៀបធៀប working tree ជាមួយ staging
              area)។
            </li>
            <li>
              <code>git diff --staged</code> &mdash; អ្វីដែល{' '}
              <em>បាន stage រួច</em> ពោលគឺអ្វីដែល commit បន្ទាប់នឹងមាន
              (ប្រៀបធៀប staging area ជាមួយ commit ចុងក្រោយ)។{' '}
              <code>--cached</code> មានន័យដូចគ្នា។
            </li>
          </ul>
          <pre>
            <code>{`git diff`}</code>
          </pre>
          <pre>
            <code>{`diff --git a/index.html b/index.html
index 1581ce6..8569801 100644
--- a/index.html
+++ b/index.html
@@ -3,6 +3,7 @@
   <head>
     <meta charset="utf-8">
     <title>Hello Git</title>
+    <link rel="stylesheet" href="style.css">
   </head>
   <body>
     <h1>Hello, Git!</h1>`}</code>
          </pre>
          <p>
            បន្ទាត់ដែលចាប់ផ្តើមដោយ <code>+</code> ត្រូវបានបន្ថែម
            ហើយបន្ទាត់ដែលចាប់ផ្តើមដោយ <code>-</code> ត្រូវបានលុប;
            បន្ទាត់ផ្សេងទៀតគឺជាបរិបទ។ ការផ្លាស់ប្តូរតែមួយគត់ដែលមិនទាន់ stage
            គឺបន្ទាត់ <code>&lt;link&gt;</code> ថ្មី។
          </p>
          <pre>
            <code>{`git diff --staged`}</code>
          </pre>
          <pre>
            <code>{`diff --git a/index.html b/index.html
new file mode 100644
index 0000000..1581ce6
--- /dev/null
+++ b/index.html
@@ -0,0 +1,10 @@
+<!DOCTYPE html>
+<html lang="en">
+  <head>
+    <meta charset="utf-8">
+    <title>Hello Git</title>
+  </head>
+  <body>
+    <h1>Hello, Git!</h1>
+  </body>
+</html>`}</code>
          </pre>
          <p>
            មិនទាន់មាន commit ណាមួយនៅឡើយទេ ដូច្នេះឯកសារដែលបាន stage
            ទាំងមូលគឺថ្មី ហើយគ្រប់បន្ទាត់ចាប់ផ្តើមដោយ <code>+</code>។
            សូមធ្វើឱ្យ <code>git diff --staged</code> ក្លាយជាទម្លាប់មុនរាល់
            commit៖ វាបង្ហាញយ៉ាងច្បាស់ពីអ្វីដែលអ្នកហៀបនឹងរក្សាទុក។
          </p>

          <h2>4. Stage ទាំងអស់ដោយ git add . ឬ git add -A</h2>
          <p>
            ឥឡូវបង្កើត <code>style.css</code> ដែលជាឯកសារដែល{' '}
            <code>&lt;link&gt;</code> ថ្មីចង្អុលទៅ៖
          </p>
          <pre>
            <code>{`body {
  font-family: sans-serif;
  margin: 2rem;
}`}</code>
          </pre>
          <pre>
            <code>{`$ git add .
$ git status --short
A  README.md
A  index.html
A  style.css`}</code>
          </pre>
          <p>
            <code>git add .</code> stage គ្រប់ឯកសារថ្មី ឯកសារដែលបានកែ
            និងឯកសារដែលបានលុប នៅក្នុងថតបច្ចុប្បន្ន និងថតរងរបស់វា។{' '}
            <code>AM</code> បានក្លាយជា <code>A</code> ព្រោះ version ថ្មីបំផុតនៃ{' '}
            <code>index.html</code> ឥឡូវត្រូវបាន stage ហើយ។
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>អ្វីដែលវា stage</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git add &lt;file&gt;</code>
                  </td>
                  <td>តែឯកសារនោះប៉ុណ្ណោះ</td>
                </tr>
                <tr>
                  <td>
                    <code>git add .</code>
                  </td>
                  <td>គ្រប់ការផ្លាស់ប្តូរនៅក្នុងថតបច្ចុប្បន្ន និងខាងក្រោម</td>
                </tr>
                <tr>
                  <td>
                    <code>git add -A</code>
                  </td>
                  <td>
                    គ្រប់ការផ្លាស់ប្តូរនៅក្នុង repository ទាំងមូល
                    ទោះអ្នករត់វានៅទីណាក៏ដោយ
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            នៅក្នុងថតកំពូលនៃ repository <code>git add .</code> និង{' '}
            <code>git add -A</code> ធ្វើដូចគ្នា។ វាខុសគ្នាតែនៅពេលអ្នករត់វា
            នៅខាងក្នុងថតរងប៉ុណ្ណោះ។
          </p>
          <div className="doc__note">
            <code>git add .</code> និង <code>git add -A</code> stage អ្វីៗទាំងអស់
            រួមទាំងឯកសារដែលអ្នកមិនដែលចង់ចែករំលែក ដូចជាឯកសារ{' '}
            <code>.env</code> ដែលមាន passwords ឬឯកសារ zip ធំៗ។ សូមរត់{' '}
            <code>git status</code> ជាមុនសិន ហើយពិនិត្យលទ្ធផលដោយ{' '}
            <code>git diff --staged</code>។
          </div>

          <h2>5. Unstage ឯកសារ ឬ stage ផ្នែកខ្លះនៃឯកសារ</h2>
          <p>
            បាន stage អ្វីមួយដោយច្រឡំ? ដកវាចេញពី staging area។
            ឯកសារខ្លួនវានៅដដែលទាំងស្រុងនៅក្នុងថតរបស់អ្នក។
          </p>
          <pre>
            <code>{`# Before the first commit
git rm --cached style.css

# After the first commit
git restore --staged style.css`}</code>
          </pre>
          <p>
            <code>hello-git</code> មិនទាន់មាន commit ណាមួយទេ ដូច្នេះ{' '}
            <code>git restore --staged</code> នឹងបរាជ័យជាមួយ{' '}
            <code>fatal: could not resolve &apos;HEAD&apos;</code>៖ គ្មាន commit
            ណាមួយសម្រាប់ restore ពីវាទេ។ Hint នៅក្នុង <code>git status</code>{' '}
            តែងតែប្រាប់ពី command ត្រឹមត្រូវ។ សាកល្បងវា រួច stage ឯកសារនោះម្តងទៀត៖
          </p>
          <pre>
            <code>{`$ git rm --cached style.css
rm 'style.css'

$ git status --short
A  README.md
A  index.html
?? style.css

$ git add style.css`}</code>
          </pre>
          <p>
            មគ្គុទ្ទេសក៍ចាស់ៗប្រើ <code>git reset HEAD &lt;file&gt;</code>{' '}
            ដែលធ្វើដូចគ្នានឹង <code>git restore --staged</code>។
          </p>
          <div className="doc__note">
            កុំភ្លេច options <code>--cached</code> និង <code>--staged</code>។{' '}
            <code>git rm &lt;file&gt;</code> ធម្មតាលុបឯកសារចេញពីថតរបស់អ្នកផងដែរ
            ហើយ <code>git restore &lt;file&gt;</code>{' '}
            ធម្មតាបោះចោលការកែដែលមិនទាន់ stage របស់អ្នកលើឯកសារនោះ។
          </div>
          <h3>Stage ផ្នែកខ្លះនៃឯកសារដោយ git add -p</h3>
          <p>
            ពេលខ្លះឯកសារមួយមានការផ្លាស់ប្តូរពីរដែលមិនពាក់ព័ន្ធគ្នា។{' '}
            <code>git add -p</code> (<code>--patch</code>)
            បង្ហាញប្លុកដែលបានផ្លាស់ប្តូរនីមួយៗ ដែលហៅថា <em>hunk</em>{' '}
            ហើយសួរថាត្រូវធ្វើអ្វីជាមួយវា៖
          </p>
          <pre>
            <code>{`(1/1) Stage this hunk [y,n,q,a,d,e,p,P,?]?`}</code>
          </pre>
          <p>
            ឆ្លើយ <code>y</code> ដើម្បី stage hunk នោះ <code>n</code>{' '}
            ដើម្បីរំលងវា <code>s</code> ដើម្បីបំបែកវាជា hunks តូចៗ
            (មាននៅពេលអាចធ្វើបាន) <code>q</code> ដើម្បីចាកចេញ ឬ <code>?</code>{' '}
            សម្រាប់ជំនួយ។ Hunks ដែលបាន stage ចូលទៅក្នុង commit បន្ទាប់;
            ផ្នែកដែលនៅសល់ស្ថិតក្នុង working tree សម្រាប់ពេលក្រោយ។
          </p>

          <h2>6. សេចក្តីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>អ្វីដែលវាធ្វើ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git add &lt;file&gt;</code>
                  </td>
                  <td>Stage ឯកសារមួយដូចដែលវាមានឥឡូវនេះ</td>
                </tr>
                <tr>
                  <td>
                    <code>git add .</code> / <code>git add -A</code>
                  </td>
                  <td>
                    Stage គ្រប់ការផ្លាស់ប្តូរក្នុងថតបច្ចុប្បន្ន / repository
                    ទាំងមូល
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git add -p</code>
                  </td>
                  <td>Stage hunks ដែលបានជ្រើសរើសនៃឯកសារមួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git status --short</code>
                  </td>
                  <td>បង្ហាញលេខកូដពីរជួរ៖ staging area, working tree</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff</code>
                  </td>
                  <td>បង្ហាញការផ្លាស់ប្តូរដែលមិនទាន់ stage</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff --staged</code>
                  </td>
                  <td>បង្ហាញអ្វីដែល commit បន្ទាប់នឹងមាន</td>
                </tr>
                <tr>
                  <td>
                    <code>git rm --cached &lt;file&gt;</code>
                  </td>
                  <td>Unstage ឯកសារមុន commit ដំបូង</td>
                </tr>
                <tr>
                  <td>
                    <code>git restore --staged &lt;file&gt;</code>
                  </td>
                  <td>Unstage ឯកសារនៅពេលមាន commits រួចហើយ</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-add"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-add
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-diff"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-diff
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-restore"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-restore
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-08',
    slug: 'git-commit',
    title: { en: 'Git Commit', km: 'Commit ក្នុង Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A commit saves the staged snapshot in the repository for good,
            together with your name, the date and a message. In this lesson you
            make the first commits of <code>hello-git</code>, learn to write
            useful messages, and read the result in the history.
          </p>

          <h2>1. Make your first commit</h2>
          <p>
            At the end of the last lesson, <code>index.html</code>,{' '}
            <code>style.css</code> and <code>README.md</code> were all staged.
            Commit them:
          </p>
          <pre>
            <code>{`git commit -m "Add home page, stylesheet and README"`}</code>
          </pre>
          <pre>
            <code>{`[main (root-commit) 5035bfa] Add home page, stylesheet and README
 3 files changed, 18 insertions(+)
 create mode 100644 README.md
 create mode 100644 index.html
 create mode 100644 style.css`}</code>
          </pre>
          <p>
            <code>main</code> is the branch that received the commit, and{' '}
            <code>root-commit</code> marks the very first commit, which has no
            parent. <code>5035bfa</code> is the start of the new commit&rsquo;s
            hash (yours will be different). Then come the message and a summary;{' '}
            <code>create mode 100644</code> means a new, ordinary file.
          </p>
          <pre>
            <code>{`$ git status
On branch main
nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            <strong>Working tree clean</strong> means your files, the staging
            area and the last commit all match.
          </p>
          <div className="doc__note">
            If Git prints <code>Author identity unknown</code>, or warns that
            your name and email &ldquo;were configured automatically&rdquo;, set
            them as shown in <Link to="/docs/git-config">Git Config</Link>, then
            fix the commit with <code>git commit --amend --reset-author</code>.
          </div>

          <h2>2. Write good commit messages</h2>
          <p>
            A commit message is a note to your future self and to your
            teammates. <code>git log --oneline</code> shows only its first
            line, so make that line count:
          </p>
          <ul>
            <li>
              <strong>Imperative subject.</strong> Write &ldquo;Add contact
              page&rdquo;, not &ldquo;Added contact page&rdquo; or &ldquo;Adds
              contact page&rdquo;. The subject should complete the sentence
              &ldquo;If applied, this commit will&hellip;&rdquo;.
            </li>
            <li>
              <strong>Short.</strong> About 50 characters, with no full stop at
              the end.
            </li>
            <li>
              <strong>One logical change per commit.</strong> If the subject
              needs several &ldquo;and&rdquo;s, the commit probably does too
              much.
            </li>
            <li>
              <strong>Optional body.</strong> After a blank line, explain{' '}
              <em>why</em> the change was needed, in lines of about 72
              characters.
            </li>
          </ul>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Weak</th>
                  <th>Better</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>fix</code>
                  </td>
                  <td>
                    <code>Fix broken link to stylesheet</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>stuff</code>
                  </td>
                  <td>
                    <code>Add contact form to contact page</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>changes</code>
                  </td>
                  <td>
                    <code>Update README with run instructions</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>WIP!!!</code>
                  </td>
                  <td>
                    <code>Add draft styles for the header</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            To add a body without an editor, give <code>-m</code> twice; each
            one becomes its own paragraph:{' '}
            <code>git commit -m "Subject" -m "Why the change was needed."</code>{' '}
            Some teams use prefixes such as <code>feat:</code> and{' '}
            <code>fix:</code> (Conventional Commits). Follow the style of the
            project you work on.
          </p>

          <h2>3. Skip the staging step with git commit -a</h2>
          <p>
            Make two small edits. In <code>index.html</code>, add a paragraph
            under the heading:
          </p>
          <pre>
            <code>{`    <h1>Hello, Git!</h1>
    <p>This page is tracked by Git.</p>`}</code>
          </pre>
          <p>
            Add a line to <code>README.md</code>, so that it reads:
          </p>
          <pre>
            <code>{`# hello-git

A tiny website for learning Git.

Open index.html in a browser to see the page.`}</code>
          </pre>
          <p>
            Also create a new file, <code>CHANGELOG.md</code>:
          </p>
          <pre>
            <code>{`# Changelog

## 1.0.0

- First version of the home page.`}</code>
          </pre>
          <pre>
            <code>{`$ git status --short
 M README.md
 M index.html
?? CHANGELOG.md`}</code>
          </pre>
          <p>Now commit with <code>-a</code>:</p>
          <pre>
            <code>{`$ git commit -a -m "Add intro paragraph and run instructions"
[main ee839c0] Add intro paragraph and run instructions
 2 files changed, 3 insertions(+)

$ git status --short
?? CHANGELOG.md`}</code>
          </pre>
          <p>
            <code>-a</code> stages every change to <em>tracked</em> files and
            commits them in one step. <code>CHANGELOG.md</code> was left out:{' '}
            <code>-a</code> never includes new, untracked files, so you must{' '}
            <code>git add</code> them first. The two options can be combined as{' '}
            <code>git commit -am "&hellip;"</code>.
          </p>
          <div className="doc__note">
            <code>-a</code> commits every modified tracked file, including edits
            you forgot about. Check <code>git status</code> and{' '}
            <code>git diff</code> first, and when in doubt, stage files one by
            one.
          </div>

          <h2>4. Write the message in your editor</h2>
          <p>
            Stage the changelog and commit <em>without</em> <code>-m</code>:
          </p>
          <pre>
            <code>{`git add CHANGELOG.md
git commit`}</code>
          </pre>
          <p>
            Git opens the editor you set in <code>core.editor</code> with this
            template:
          </p>
          <pre>
            <code>{`
# Please enter the commit message for your changes. Lines starting
# with '#' will be ignored, and an empty message aborts the commit.
#
# On branch main
# Changes to be committed:
#	new file:   CHANGELOG.md
#`}</code>
          </pre>
          <p>Type the message at the top: subject, blank line, body.</p>
          <pre>
            <code>{`Add changelog

Record notable changes for each release so visitors can see what is new.`}</code>
          </pre>
          <p>
            Save and close the file (in VS Code, close the tab; in nano, press{' '}
            <kbd>Ctrl</kbd>+<kbd>O</kbd>, <kbd>Enter</kbd>, <kbd>Ctrl</kbd>+
            <kbd>X</kbd>; in Vim, press <kbd>Esc</kbd> and type{' '}
            <code>:wq</code>). Git then makes the commit:
          </p>
          <pre>
            <code>{`[main a329621] Add changelog
 1 file changed, 5 insertions(+)
 create mode 100644 CHANGELOG.md`}</code>
          </pre>
          <p>
            Lines that start with <code>#</code> are ignored. If you save an
            empty message, Git stops with{' '}
            <code>Aborting commit due to empty commit message.</code> and
            nothing is committed &mdash; a handy way to cancel.
          </p>

          <h2>5. See the result with git log</h2>
          <pre>
            <code>{`git log --oneline`}</code>
          </pre>
          <pre>
            <code>{`a329621 Add changelog
ee839c0 Add intro paragraph and run instructions
5035bfa Add home page, stylesheet and README`}</code>
          </pre>
          <p>
            The newest commit is at the top. Without <code>--oneline</code> you
            see the details; <code>-1</code> limits the list to the latest
            commit:
          </p>
          <pre>
            <code>{`git log -1`}</code>
          </pre>
          <pre>
            <code>{`commit a3296216829a089f24e3c38180f4cde64b23513d
Author: Your Name <you@example.com>
Date:   Tue Nov 3 08:38:40 2026 +0700

    Add changelog

    Record notable changes for each release so visitors can see what is new.`}</code>
          </pre>
          <h3>What is the commit hash?</h3>
          <p>
            The long hexadecimal string is the commit&rsquo;s <strong>hash</strong>
            , its ID. Git calculates it (with SHA-1 by default) from everything
            in the commit: the snapshot, the parent commit, the author, the
            dates and the message. As a result:
          </p>
          <ul>
            <li>
              it identifies the commit uniquely, and you use it to view,
              compare or return to that commit;
            </li>
            <li>
              the first few characters are enough (Git shows 7) as long as they
              are unique in the repository;
            </li>
            <li>
              your hashes differ from the ones on this page, because your name,
              time and content differ;
            </li>
            <li>
              changing anything in a commit produces a new hash, which is why
              history cannot be changed silently.
            </li>
          </ul>
          <p>
            Made a mistake in the last commit, such as a typo in the message or
            a forgotten file? Fix it with <code>git commit --amend</code>, as
            explained in <Link to="/docs/git-amend">Git Amend</Link>. For more
            ways to read the history, see{' '}
            <Link to="/docs/git-history">Git History</Link>.
          </p>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>What it does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git commit -m "Message"</code>
                  </td>
                  <td>Commits the staged snapshot with a one-line message</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit -m "Subject" -m "Body"</code>
                  </td>
                  <td>Adds a body paragraph without opening an editor</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit</code>
                  </td>
                  <td>Opens your editor to write the message</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit -a -m "Message"</code>
                  </td>
                  <td>
                    Stages changes to tracked files and commits (new files are
                    not included)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline</code>
                  </td>
                  <td>Lists commits, one line each, newest first</td>
                </tr>
                <tr>
                  <td>
                    <code>git log -1</code>
                  </td>
                  <td>Shows the full details of the latest commit</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-commit"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-commit
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-log"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-log
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Viewing-the-Commit-History"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Viewing the Commit History
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Commit រក្សាទុក snapshot ដែលបាន stage ចូលក្នុង repository
            ជាអចិន្ត្រៃយ៍ រួមជាមួយឈ្មោះរបស់អ្នក កាលបរិច្ឆេទ និងសារ (message)។
            ក្នុងមេរៀននេះ អ្នកនឹងធ្វើ commits ដំបូងនៃ <code>hello-git</code>{' '}
            រៀនសរសេរ messages ដែលមានប្រយោជន៍ ហើយអានលទ្ធផលនៅក្នុង history។
          </p>

          <h2>1. ធ្វើ commit ដំបូងរបស់អ្នក</h2>
          <p>
            នៅចុងមេរៀនមុន <code>index.html</code>, <code>style.css</code> និង{' '}
            <code>README.md</code> ត្រូវបាន stage ទាំងអស់។ សូម commit វា៖
          </p>
          <pre>
            <code>{`git commit -m "Add home page, stylesheet and README"`}</code>
          </pre>
          <pre>
            <code>{`[main (root-commit) 5035bfa] Add home page, stylesheet and README
 3 files changed, 18 insertions(+)
 create mode 100644 README.md
 create mode 100644 index.html
 create mode 100644 style.css`}</code>
          </pre>
          <p>
            <code>main</code> គឺជា branch ដែលទទួល commit នេះ ហើយ{' '}
            <code>root-commit</code> សម្គាល់ commit ដំបូងបង្អស់ ដែលគ្មាន parent។{' '}
            <code>5035bfa</code> គឺជាផ្នែកខាងដើមនៃ hash របស់ commit ថ្មី (hash
            របស់អ្នកនឹងខុសពីនេះ)។ បន្ទាប់មកគឺ message និងសេចក្តីសង្ខេប;{' '}
            <code>create mode 100644</code> មានន័យថាជាឯកសារធម្មតាថ្មីមួយ។
          </p>
          <pre>
            <code>{`$ git status
On branch main
nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            <strong>Working tree clean</strong> មានន័យថាឯកសាររបស់អ្នក staging
            area និង commit ចុងក្រោយ ទាំងអស់ដូចគ្នា។
          </p>
          <div className="doc__note">
            ប្រសិនបើ Git បង្ហាញ <code>Author identity unknown</code> ឬព្រមានថា
            ឈ្មោះ និង email របស់អ្នក &ldquo;were configured
            automatically&rdquo; សូមកំណត់វាដូចបង្ហាញក្នុង{' '}
            <Link to="/docs/git-config">Git Config</Link> រួចជួសជុល commit
            នោះដោយ <code>git commit --amend --reset-author</code>។
          </div>

          <h2>2. សរសេរ commit messages ឱ្យបានល្អ</h2>
          <p>
            Commit message
            គឺជាកំណត់ចំណាំសម្រាប់ខ្លួនអ្នកនៅថ្ងៃអនាគត និងសម្រាប់មិត្តរួមក្រុម។{' '}
            <code>git log --oneline</code> បង្ហាញតែបន្ទាត់ទីមួយរបស់វាប៉ុណ្ណោះ
            ដូច្នេះសូមធ្វើឱ្យបន្ទាត់នោះមានន័យ៖
          </p>
          <ul>
            <li>
              <strong>Subject ជាទម្រង់បញ្ជា (imperative)។</strong> សរសេរ
              &ldquo;Add contact page&rdquo; មិនមែន &ldquo;Added contact
              page&rdquo; ឬ &ldquo;Adds contact page&rdquo; ទេ។ Subject
              គួរបំពេញប្រយោគ &ldquo;If applied, this commit
              will&hellip;&rdquo; បាន។
            </li>
            <li>
              <strong>ខ្លី។</strong> ប្រហែល 50 តួអក្សរ ហើយគ្មានចំណុចនៅខាងចុង។
            </li>
            <li>
              <strong>ការផ្លាស់ប្តូរដែលមានន័យតែមួយក្នុងមួយ commit។</strong>{' '}
              ប្រសិនបើ subject ត្រូវការពាក្យ &ldquo;and&rdquo; ច្រើនដង commit
              នោះប្រហែលជាធ្វើច្រើនពេក។
            </li>
            <li>
              <strong>Body ជាជម្រើស។</strong> បន្ទាប់ពីបន្ទាត់ទទេមួយ សូមពន្យល់{' '}
              <em>ហេតុអ្វី</em> បានជាត្រូវការការផ្លាស់ប្តូរនេះ
              ជាបន្ទាត់ប្រវែងប្រហែល 72 តួអក្សរ។
            </li>
          </ul>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ខ្សោយ</th>
                  <th>ល្អជាង</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>fix</code>
                  </td>
                  <td>
                    <code>Fix broken link to stylesheet</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>stuff</code>
                  </td>
                  <td>
                    <code>Add contact form to contact page</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>changes</code>
                  </td>
                  <td>
                    <code>Update README with run instructions</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>WIP!!!</code>
                  </td>
                  <td>
                    <code>Add draft styles for the header</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ដើម្បីបន្ថែម body ដោយមិនបើក editor សូមផ្តល់ <code>-m</code>{' '}
            ពីរដង; នីមួយៗក្លាយជាកថាខណ្ឌផ្ទាល់ខ្លួន៖{' '}
            <code>git commit -m "Subject" -m "Why the change was needed."</code>
            ។ ក្រុមខ្លះប្រើបុព្វបទដូចជា <code>feat:</code> និង{' '}
            <code>fix:</code> (Conventional Commits)។ សូមធ្វើតាមរបៀបសរសេររបស់
            project ដែលអ្នកកំពុងធ្វើការ។
          </p>

          <h2>3. រំលងជំហាន staging ដោយ git commit -a</h2>
          <p>
            ធ្វើការកែតូចៗពីរ។ នៅក្នុង <code>index.html</code>{' '}
            សូមបន្ថែមកថាខណ្ឌមួយនៅក្រោមចំណងជើង៖
          </p>
          <pre>
            <code>{`    <h1>Hello, Git!</h1>
    <p>This page is tracked by Git.</p>`}</code>
          </pre>
          <p>
            បន្ថែមបន្ទាត់មួយទៅក្នុង <code>README.md</code> ឱ្យវាក្លាយជា៖
          </p>
          <pre>
            <code>{`# hello-git

A tiny website for learning Git.

Open index.html in a browser to see the page.`}</code>
          </pre>
          <p>
            ហើយបង្កើតឯកសារថ្មីមួយទៀត <code>CHANGELOG.md</code>៖
          </p>
          <pre>
            <code>{`# Changelog

## 1.0.0

- First version of the home page.`}</code>
          </pre>
          <pre>
            <code>{`$ git status --short
 M README.md
 M index.html
?? CHANGELOG.md`}</code>
          </pre>
          <p>ឥឡូវ commit ជាមួយ <code>-a</code>៖</p>
          <pre>
            <code>{`$ git commit -a -m "Add intro paragraph and run instructions"
[main ee839c0] Add intro paragraph and run instructions
 2 files changed, 3 insertions(+)

$ git status --short
?? CHANGELOG.md`}</code>
          </pre>
          <p>
            <code>-a</code> stage គ្រប់ការផ្លាស់ប្តូរលើឯកសារ <em>tracked</em>{' '}
            ហើយ commit វាក្នុងជំហានតែមួយ។ <code>CHANGELOG.md</code>{' '}
            ត្រូវបានទុកចោល៖ <code>-a</code> មិនដែលដាក់ឯកសារថ្មីដែលជា untracked
            ចូលទេ ដូច្នេះអ្នកត្រូវ <code>git add</code> វាជាមុនសិន។ Options
            ទាំងពីរអាចបញ្ចូលគ្នាជា <code>git commit -am "&hellip;"</code>។
          </p>
          <div className="doc__note">
            <code>-a</code> commit គ្រប់ឯកសារ tracked ដែលបានកែ
            រួមទាំងការកែដែលអ្នកភ្លេចផងដែរ។ សូមពិនិត្យ <code>git status</code>{' '}
            និង <code>git diff</code> ជាមុនសិន ហើយបើមិនប្រាកដ សូម stage
            ឯកសារម្តងមួយៗ។
          </div>

          <h2>4. សរសេរ message នៅក្នុង editor របស់អ្នក</h2>
          <p>
            Stage changelog ហើយ commit <em>ដោយគ្មាន</em> <code>-m</code>៖
          </p>
          <pre>
            <code>{`git add CHANGELOG.md
git commit`}</code>
          </pre>
          <p>
            Git បើក editor ដែលអ្នកបានកំណត់ក្នុង <code>core.editor</code>{' '}
            ជាមួយគំរូនេះ៖
          </p>
          <pre>
            <code>{`
# Please enter the commit message for your changes. Lines starting
# with '#' will be ignored, and an empty message aborts the commit.
#
# On branch main
# Changes to be committed:
#	new file:   CHANGELOG.md
#`}</code>
          </pre>
          <p>វាយ message នៅខាងលើ៖ subject បន្ទាត់ទទេ រួច body។</p>
          <pre>
            <code>{`Add changelog

Record notable changes for each release so visitors can see what is new.`}</code>
          </pre>
          <p>
            រក្សាទុក ហើយបិទឯកសារ (ក្នុង VS Code បិទ tab; ក្នុង nano ចុច{' '}
            <kbd>Ctrl</kbd>+<kbd>O</kbd>, <kbd>Enter</kbd>, <kbd>Ctrl</kbd>+
            <kbd>X</kbd>; ក្នុង Vim ចុច <kbd>Esc</kbd> ហើយវាយ <code>:wq</code>
            )។ បន្ទាប់មក Git ធ្វើ commit៖
          </p>
          <pre>
            <code>{`[main a329621] Add changelog
 1 file changed, 5 insertions(+)
 create mode 100644 CHANGELOG.md`}</code>
          </pre>
          <p>
            បន្ទាត់ដែលចាប់ផ្តើមដោយ <code>#</code> ត្រូវបានមិនអើពើ។
            ប្រសិនបើអ្នករក្សាទុក message ទទេ Git ឈប់ដោយ{' '}
            <code>Aborting commit due to empty commit message.</code>{' '}
            ហើយគ្មានអ្វីត្រូវបាន commit ទេ &mdash;
            ជាវិធីងាយស្រួលមួយដើម្បីបោះបង់។
          </p>

          <h2>5. មើលលទ្ធផលដោយ git log</h2>
          <pre>
            <code>{`git log --oneline`}</code>
          </pre>
          <pre>
            <code>{`a329621 Add changelog
ee839c0 Add intro paragraph and run instructions
5035bfa Add home page, stylesheet and README`}</code>
          </pre>
          <p>
            Commit ថ្មីបំផុតនៅខាងលើគេ។ បើគ្មាន <code>--oneline</code>{' '}
            អ្នកនឹងឃើញព័ត៌មានលម្អិត; <code>-1</code> កំណត់បញ្ជីឱ្យនៅត្រឹម
            commit ចុងក្រោយ៖
          </p>
          <pre>
            <code>{`git log -1`}</code>
          </pre>
          <pre>
            <code>{`commit a3296216829a089f24e3c38180f4cde64b23513d
Author: Your Name <you@example.com>
Date:   Tue Nov 3 08:38:40 2026 +0700

    Add changelog

    Record notable changes for each release so visitors can see what is new.`}</code>
          </pre>
          <h3>តើ commit hash ជាអ្វី?</h3>
          <p>
            ខ្សែអក្សរ hexadecimal វែងនោះគឺជា <strong>hash</strong> របស់ commit
            ពោលគឺ ID របស់វា។ Git គណនាវា (ដោយប្រើ SHA-1 តាមលំនាំដើម)
            ពីអ្វីៗទាំងអស់នៅក្នុង commit៖ snapshot, parent commit, អ្នកនិពន្ធ,
            កាលបរិច្ឆេទ និង message។ ហេតុនេះ៖
          </p>
          <ul>
            <li>
              វាសម្គាល់ commit នោះដោយមិនជាន់គ្នា ហើយអ្នកប្រើវាដើម្បីមើល
              ប្រៀបធៀប ឬត្រឡប់ទៅ commit នោះ។
            </li>
            <li>
              តួអក្សរពីរបីខាងដើមគឺគ្រប់គ្រាន់ហើយ (Git បង្ហាញ 7)
              ដរាបណាវាមិនជាន់គ្នាក្នុង repository។
            </li>
            <li>
              Hashes របស់អ្នកខុសពី hashes នៅលើទំព័រនេះ ព្រោះឈ្មោះ ពេលវេលា
              និងខ្លឹមសាររបស់អ្នកខុសគ្នា។
            </li>
            <li>
              ការផ្លាស់ប្តូរអ្វីមួយនៅក្នុង commit បង្កើត hash ថ្មី
              ហេតុនេះហើយបានជា history មិនអាចត្រូវបានផ្លាស់ប្តូរដោយស្ងាត់ៗបានទេ។
            </li>
          </ul>
          <p>
            បានធ្វើកំហុសនៅក្នុង commit ចុងក្រោយ ដូចជាសរសេរ message ខុស
            ឬភ្លេចឯកសារមួយ? ជួសជុលវាដោយ <code>git commit --amend</code>{' '}
            ដូចដែលបានពន្យល់ក្នុង <Link to="/docs/git-amend">Git Amend</Link>។
            សម្រាប់វិធីផ្សេងទៀតដើម្បីអាន history សូមមើល{' '}
            <Link to="/docs/git-history">Git History</Link>។
          </p>

          <h2>6. សេចក្តីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>អ្វីដែលវាធ្វើ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git commit -m "Message"</code>
                  </td>
                  <td>Commit snapshot ដែលបាន stage ជាមួយ message មួយបន្ទាត់</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit -m "Subject" -m "Body"</code>
                  </td>
                  <td>បន្ថែមកថាខណ្ឌ body ដោយមិនបើក editor</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit</code>
                  </td>
                  <td>បើក editor របស់អ្នកដើម្បីសរសេរ message</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit -a -m "Message"</code>
                  </td>
                  <td>
                    Stage ការផ្លាស់ប្តូរលើឯកសារ tracked ហើយ commit
                    (មិនរួមបញ្ចូលឯកសារថ្មីទេ)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline</code>
                  </td>
                  <td>រាយ commits មួយបន្ទាត់ម្តង ថ្មីបំផុតមុនគេ</td>
                </tr>
                <tr>
                  <td>
                    <code>git log -1</code>
                  </td>
                  <td>បង្ហាញព័ត៌មានលម្អិតនៃ commit ចុងក្រោយ</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-commit"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-commit
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-log"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-log
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Viewing-the-Commit-History"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Viewing the Commit History
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-09',
    slug: 'git-tagging',
    title: { en: 'Git Tagging', km: 'ការដាក់ Tag ក្នុង Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A tag is a permanent name for one commit, such as{' '}
            <code>v1.0.0</code>. Tags mark releases, so that you and everyone
            else can find exactly which code was shipped, long after the
            branch has moved on.
          </p>

          <h2>1. What is a tag?</h2>
          <p>
            A branch name moves forward every time you commit. A tag stays on
            the commit you gave it, forever. That makes tags ideal for marking
            versions: <code>v1.0.0</code> always means the same snapshot. Git
            has two kinds of tags:
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Lightweight tag</th>
                  <th>Annotated tag</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>What it stores</td>
                  <td>Only a name that points to a commit</td>
                  <td>
                    A full Git object: tagger name, email, date and message
                    (and optionally a signature)
                  </td>
                </tr>
                <tr>
                  <td>Created with</td>
                  <td>
                    <code>git tag v1.0.0</code>
                  </td>
                  <td>
                    <code>git tag -a v1.0.0 -m "&hellip;"</code>
                  </td>
                </tr>
                <tr>
                  <td>Use it for</td>
                  <td>Private, temporary bookmarks</td>
                  <td>Releases you share with others</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Use annotated tags for releases. They record who tagged what and
            why, and some commands use only annotated tags by default, such as{' '}
            <code>git describe</code> and <code>git push --follow-tags</code>.
            Signed tags are covered in{' '}
            <Link to="/docs/git-signing">Git Signing Commits/Tags</Link>.
          </p>

          <h2>2. Create a tag</h2>
          <pre>
            <code>{`# Lightweight tag: only a name
git tag v1.0.0

# Annotated tag: name, tagger, date and message
git tag -a v1.0.0 -m "First public version of hello-git"`}</code>
          </pre>
          <p>
            Choose one: a tag name can be used only once, and a second attempt
            fails with <code>fatal: tag &apos;v1.0.0&apos; already exists</code>.
            If you do not name a commit, the tag goes on the commit you are on
            now (<code>HEAD</code>). Without <code>-m</code>, Git opens your
            editor for the message, just as it does for commits.
          </p>
          <p>
            In <code>hello-git</code>, create the annotated tag and look at the
            history:
          </p>
          <pre>
            <code>{`git tag -a v1.0.0 -m "First public version of hello-git"
git log --oneline --decorate`}</code>
          </pre>
          <pre>
            <code>{`a329621 (HEAD -> main, tag: v1.0.0) Add changelog
ee839c0 Add intro paragraph and run instructions
5035bfa Add home page, stylesheet and README`}</code>
          </pre>
          <h3>Choosing a version number</h3>
          <p>
            Many projects follow semantic versioning,{' '}
            <code>MAJOR.MINOR.PATCH</code>: increase PATCH for bug fixes, MINOR
            for new features that keep working with existing code, and MAJOR
            for changes that break compatibility. The leading <code>v</code> in{' '}
            <code>v1.0.0</code> is a common naming habit for tags, not part of
            the version number itself (see{' '}
            <a
              href="https://semver.org/"
              target="_blank"
              rel="noopener noreferrer"
            >
              semver.org
            </a>
            ).
          </p>

          <h2>3. List and show tags</h2>
          <pre>
            <code>{`# All tags, in alphabetical order
git tag

# Only tags that match a pattern
git tag -l "v1.*"

# Tags with the first line of their message
git tag -n`}</code>
          </pre>
          <p>
            To see what a tag points to, use <code>git show</code>:
          </p>
          <pre>
            <code>{`git show v1.0.0`}</code>
          </pre>
          <pre>
            <code>{`tag v1.0.0
Tagger: Your Name <you@example.com>
Date:   Tue Nov 3 08:38:50 2026 +0700

First public version of hello-git

commit a3296216829a089f24e3c38180f4cde64b23513d
Author: Your Name <you@example.com>
Date:   Tue Nov 3 08:38:40 2026 +0700

    Add changelog

    Record notable changes for each release so visitors can see what is new.`}</code>
          </pre>
          <p>
            The first block is the annotated tag itself; then comes the commit
            it points to, followed by that commit&rsquo;s changes. For a
            lightweight tag, <code>git show</code> shows only the commit,
            because there is no tag information to show.
          </p>

          <h2>4. Tag an older commit</h2>
          <p>
            You can tag any commit, not only the latest one. Find its hash with{' '}
            <code>git log --oneline</code>, then give it to{' '}
            <code>git tag</code>. Use the hash from your own history:
          </p>
          <pre>
            <code>{`git tag -a v0.1.0 5035bfa -m "First draft of the home page"
git log --oneline --decorate`}</code>
          </pre>
          <pre>
            <code>{`a329621 (HEAD -> main, tag: v1.0.0) Add changelog
ee839c0 Add intro paragraph and run instructions
5035bfa (tag: v0.1.0) Add home page, stylesheet and README`}</code>
          </pre>
          <pre>
            <code>{`$ git tag -n
v0.1.0          First draft of the home page
v1.0.0          First public version of hello-git`}</code>
          </pre>

          <h2>5. Push and delete tags</h2>
          <p>
            Tags live in your local repository until you send them. A plain{' '}
            <code>git push</code> does <em>not</em> send tags. Once your
            repository has a remote called <code>origin</code> (set up in{' '}
            <Link to="/docs/github-set-remote">GitHub Set Remote</Link> and{' '}
            <Link to="/docs/git-push-to-github">Push to GitHub</Link>), push
            them explicitly:
          </p>
          <pre>
            <code>{`# Push one tag
git push origin v1.0.0

# Push every tag you have
git push origin --tags`}</code>
          </pre>
          <pre>
            <code>{`To github.com:your-username/hello-git.git
 * [new tag]         v1.0.0 -> v1.0.0`}</code>
          </pre>
          <p>
            <code>git push --follow-tags</code> pushes your commits together
            with the annotated tags that point to them. On GitHub, pushed tags
            appear on the repository page under the tags list, and GitHub
            Releases are built on them.
          </p>
          <p>To delete a tag, remove it locally and, if you pushed it, on the remote:</p>
          <pre>
            <code>{`# Delete the local tag
$ git tag -d v0.1.0
Deleted tag 'v0.1.0' (was d43aa08)

# Delete the tag on the remote
$ git push origin --delete v0.1.0
To github.com:your-username/hello-git.git
 - [deleted]         v0.1.0`}</code>
          </pre>
          <p>
            For an annotated tag, the hash in brackets is the tag object&rsquo;s
            own ID, not the commit&rsquo;s.
          </p>
          <div className="doc__note">
            Do not delete or move a tag that other people may already have
            fetched. Git does not silently replace a tag that someone already
            has, so their copy keeps pointing at the old commit and the same
            version name now means two different things. If a release was
            wrong, leave its tag in place and publish a new version, such as{' '}
            <code>v1.0.1</code>.
          </div>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>What it does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git tag v1.0.0</code>
                  </td>
                  <td>Creates a lightweight tag on the current commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag -a v1.0.0 -m "&hellip;"</code>
                  </td>
                  <td>Creates an annotated tag with a message</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag -a v0.1.0 5035bfa -m "&hellip;"</code>
                  </td>
                  <td>Tags an older commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag</code>, <code>git tag -l "v1.*"</code>,{' '}
                    <code>git tag -n</code>
                  </td>
                  <td>Lists tags (all, by pattern, with messages)</td>
                </tr>
                <tr>
                  <td>
                    <code>git show v1.0.0</code>
                  </td>
                  <td>Shows the tag and the commit it points to</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin v1.0.0</code>
                  </td>
                  <td>Pushes one tag</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin --tags</code>
                  </td>
                  <td>Pushes all tags</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag -d v0.1.0</code>
                  </td>
                  <td>Deletes a local tag</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin --delete v0.1.0</code>
                  </td>
                  <td>Deletes a tag on the remote</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-tag"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-tag
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Tagging"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Tagging
                </a>
              </li>
              <li>
                <a
                  href="https://semver.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Semantic Versioning
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Tag គឺជាឈ្មោះអចិន្ត្រៃយ៍សម្រាប់ commit មួយ ដូចជា{' '}
            <code>v1.0.0</code>។ Tags សម្គាល់ releases
            ដើម្បីឱ្យអ្នក និងអ្នកដទៃទាំងអស់អាចរកឃើញយ៉ាងច្បាស់ថាកូដណាត្រូវបាន
            release ទោះបីជា branch បានរំកិលទៅមុខយូរហើយក៏ដោយ។
          </p>

          <h2>1. តើ tag ជាអ្វី?</h2>
          <p>
            ឈ្មោះ branch រំកិលទៅមុខរាល់ពេលអ្នក commit។ Tag វិញនៅជាប់លើ commit
            ដែលអ្នកបានផ្តល់ឱ្យវាជារៀងរហូត។ នេះធ្វើឱ្យ tags
            ល្អឥតខ្ចោះសម្រាប់សម្គាល់ versions៖ <code>v1.0.0</code>{' '}
            តែងតែមានន័យថា snapshot ដដែល។ Git មាន tags ពីរប្រភេទ៖
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Lightweight tag</th>
                  <th>Annotated tag</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>អ្វីដែលវារក្សាទុក</td>
                  <td>មានតែឈ្មោះដែលចង្អុលទៅ commit មួយ</td>
                  <td>
                    Git object ពេញលេញ៖ ឈ្មោះអ្នកដាក់ tag, email, កាលបរិច្ឆេទ
                    និង message (ហើយអាចមាន signature)
                  </td>
                </tr>
                <tr>
                  <td>បង្កើតដោយ</td>
                  <td>
                    <code>git tag v1.0.0</code>
                  </td>
                  <td>
                    <code>git tag -a v1.0.0 -m "&hellip;"</code>
                  </td>
                </tr>
                <tr>
                  <td>ប្រើសម្រាប់</td>
                  <td>ចំណាំឯកជន និងបណ្តោះអាសន្ន</td>
                  <td>Releases ដែលអ្នកចែករំលែកជាមួយអ្នកដទៃ</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            សូមប្រើ annotated tags សម្រាប់ releases។ វាកត់ត្រាថាអ្នកណាបានដាក់
            tag លើអ្វី និងហេតុអ្វី ហើយ commands ខ្លះប្រើតែ annotated tags
            តាមលំនាំដើម ដូចជា <code>git describe</code> និង{' '}
            <code>git push --follow-tags</code>។ Signed tags ត្រូវបានពន្យល់ក្នុង{' '}
            <Link to="/docs/git-signing">Git Signing Commits/Tags</Link>។
          </p>

          <h2>2. បង្កើត tag</h2>
          <pre>
            <code>{`# Lightweight tag: only a name
git tag v1.0.0

# Annotated tag: name, tagger, date and message
git tag -a v1.0.0 -m "First public version of hello-git"`}</code>
          </pre>
          <p>
            ជ្រើសរើសមួយ៖ ឈ្មោះ tag មួយអាចប្រើបានតែម្តងគត់
            ហើយការព្យាយាមលើកទីពីរនឹងបរាជ័យជាមួយ{' '}
            <code>fatal: tag &apos;v1.0.0&apos; already exists</code>។
            បើមិនបញ្ជាក់ commit ទេ tag ត្រូវបានដាក់លើ commit ដែលអ្នកកំពុងនៅ
            ឥឡូវនេះ (<code>HEAD</code>)។ បើគ្មាន <code>-m</code> ទេ Git បើក
            editor របស់អ្នកសម្រាប់ message ដូចដែលវាធ្វើសម្រាប់ commits ដែរ។
          </p>
          <p>
            នៅក្នុង <code>hello-git</code> សូមបង្កើត annotated tag ហើយមើល
            history៖
          </p>
          <pre>
            <code>{`git tag -a v1.0.0 -m "First public version of hello-git"
git log --oneline --decorate`}</code>
          </pre>
          <pre>
            <code>{`a329621 (HEAD -> main, tag: v1.0.0) Add changelog
ee839c0 Add intro paragraph and run instructions
5035bfa Add home page, stylesheet and README`}</code>
          </pre>
          <h3>ការជ្រើសរើសលេខ version</h3>
          <p>
            Projects ជាច្រើនប្រើ semantic versioning ក្នុងទម្រង់{' '}
            <code>MAJOR.MINOR.PATCH</code>៖ បង្កើន PATCH សម្រាប់ការជួសជុល bug
            បង្កើន MINOR សម្រាប់ features ថ្មីដែលនៅតែដំណើរការជាមួយកូដដែលមានស្រាប់
            ហើយបង្កើន MAJOR សម្រាប់ការផ្លាស់ប្តូរដែលបំបែកភាពត្រូវគ្នា
            (compatibility)។ អក្សរ <code>v</code> នៅខាងមុខ <code>v1.0.0</code>{' '}
            គឺជាទម្លាប់ដាក់ឈ្មោះ tag ទូទៅ មិនមែនជាផ្នែកនៃលេខ version ខ្លួនឯងទេ
            (សូមមើល{' '}
            <a
              href="https://semver.org/"
              target="_blank"
              rel="noopener noreferrer"
            >
              semver.org
            </a>
            )។
          </p>

          <h2>3. រាយ និងបង្ហាញ tags</h2>
          <pre>
            <code>{`# All tags, in alphabetical order
git tag

# Only tags that match a pattern
git tag -l "v1.*"

# Tags with the first line of their message
git tag -n`}</code>
          </pre>
          <p>
            ដើម្បីមើលថា tag មួយចង្អុលទៅអ្វី សូមប្រើ <code>git show</code>៖
          </p>
          <pre>
            <code>{`git show v1.0.0`}</code>
          </pre>
          <pre>
            <code>{`tag v1.0.0
Tagger: Your Name <you@example.com>
Date:   Tue Nov 3 08:38:50 2026 +0700

First public version of hello-git

commit a3296216829a089f24e3c38180f4cde64b23513d
Author: Your Name <you@example.com>
Date:   Tue Nov 3 08:38:40 2026 +0700

    Add changelog

    Record notable changes for each release so visitors can see what is new.`}</code>
          </pre>
          <p>
            ប្លុកទីមួយគឺជា annotated tag ខ្លួនឯង; បន្ទាប់មកគឺ commit
            ដែលវាចង្អុលទៅ អមដោយការផ្លាស់ប្តូររបស់ commit នោះ។ សម្រាប់
            lightweight tag, <code>git show</code> បង្ហាញតែ commit ប៉ុណ្ណោះ
            ព្រោះគ្មានព័ត៌មាន tag ដើម្បីបង្ហាញទេ។
          </p>

          <h2>4. ដាក់ tag លើ commit ចាស់</h2>
          <p>
            អ្នកអាចដាក់ tag លើ commit ណាមួយក៏បាន មិនមែនតែ commit
            ចុងក្រោយប៉ុណ្ណោះទេ។ រក hash របស់វាដោយ{' '}
            <code>git log --oneline</code> រួចផ្តល់វាឱ្យ <code>git tag</code>។
            សូមប្រើ hash ពី history របស់អ្នកផ្ទាល់៖
          </p>
          <pre>
            <code>{`git tag -a v0.1.0 5035bfa -m "First draft of the home page"
git log --oneline --decorate`}</code>
          </pre>
          <pre>
            <code>{`a329621 (HEAD -> main, tag: v1.0.0) Add changelog
ee839c0 Add intro paragraph and run instructions
5035bfa (tag: v0.1.0) Add home page, stylesheet and README`}</code>
          </pre>
          <pre>
            <code>{`$ git tag -n
v0.1.0          First draft of the home page
v1.0.0          First public version of hello-git`}</code>
          </pre>

          <h2>5. Push និងលុប tags</h2>
          <p>
            Tags ស្ថិតនៅក្នុង local repository របស់អ្នក រហូតដល់អ្នកផ្ញើវា។{' '}
            <code>git push</code> ធម្មតា <em>មិន</em> ផ្ញើ tags ទេ។ នៅពេល
            repository របស់អ្នកមាន remote ឈ្មោះ <code>origin</code>{' '}
            (រៀបចំក្នុង{' '}
            <Link to="/docs/github-set-remote">GitHub Set Remote</Link> និង{' '}
            <Link to="/docs/git-push-to-github">Push to GitHub</Link>) សូម push
            វាដោយបញ្ជាក់ច្បាស់៖
          </p>
          <pre>
            <code>{`# Push one tag
git push origin v1.0.0

# Push every tag you have
git push origin --tags`}</code>
          </pre>
          <pre>
            <code>{`To github.com:your-username/hello-git.git
 * [new tag]         v1.0.0 -> v1.0.0`}</code>
          </pre>
          <p>
            <code>git push --follow-tags</code> push commits របស់អ្នក
            រួមជាមួយ annotated tags ដែលចង្អុលទៅ commits ទាំងនោះ។ នៅលើ GitHub
            tags ដែលបាន push បង្ហាញនៅលើទំព័រ repository ក្នុងបញ្ជី tags ហើយ
            GitHub Releases ត្រូវបានបង្កើតឡើងលើ tags ទាំងនោះ។
          </p>
          <p>
            ដើម្បីលុប tag មួយ សូមលុបវានៅ local ហើយបើអ្នកបាន push វារួច
            សូមលុបវានៅលើ remote ផងដែរ៖
          </p>
          <pre>
            <code>{`# Delete the local tag
$ git tag -d v0.1.0
Deleted tag 'v0.1.0' (was d43aa08)

# Delete the tag on the remote
$ git push origin --delete v0.1.0
To github.com:your-username/hello-git.git
 - [deleted]         v0.1.0`}</code>
          </pre>
          <p>
            សម្រាប់ annotated tag, hash ក្នុងវង់ក្រចកគឺជា ID ផ្ទាល់របស់ tag
            object មិនមែនរបស់ commit ទេ។
          </p>
          <div className="doc__note">
            កុំលុប ឬផ្លាស់ទី tag ដែលអ្នកដទៃប្រហែលជាបាន fetch រួចហើយ។ Git
            មិនជំនួស tag ដែលនរណាម្នាក់មានរួចហើយដោយស្ងាត់ៗទេ
            ដូច្នេះច្បាប់ចម្លងរបស់ពួកគេនៅតែចង្អុលទៅ commit ចាស់ ហើយឈ្មោះ
            version តែមួយឥឡូវមានន័យពីរផ្សេងគ្នា។ ប្រសិនបើ release មួយខុស
            សូមទុក tag របស់វានៅដដែល ហើយ release version ថ្មីមួយ ដូចជា{' '}
            <code>v1.0.1</code>។
          </div>

          <h2>6. សេចក្តីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>អ្វីដែលវាធ្វើ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git tag v1.0.0</code>
                  </td>
                  <td>បង្កើត lightweight tag លើ commit បច្ចុប្បន្ន</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag -a v1.0.0 -m "&hellip;"</code>
                  </td>
                  <td>បង្កើត annotated tag ជាមួយ message</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag -a v0.1.0 5035bfa -m "&hellip;"</code>
                  </td>
                  <td>ដាក់ tag លើ commit ចាស់</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag</code>, <code>git tag -l "v1.*"</code>,{' '}
                    <code>git tag -n</code>
                  </td>
                  <td>រាយ tags (ទាំងអស់ តាម pattern ជាមួយ messages)</td>
                </tr>
                <tr>
                  <td>
                    <code>git show v1.0.0</code>
                  </td>
                  <td>បង្ហាញ tag និង commit ដែលវាចង្អុលទៅ</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin v1.0.0</code>
                  </td>
                  <td>Push tag មួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin --tags</code>
                  </td>
                  <td>Push tags ទាំងអស់</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag -d v0.1.0</code>
                  </td>
                  <td>លុប local tag</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin --delete v0.1.0</code>
                  </td>
                  <td>លុប tag នៅលើ remote</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-tag"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-tag
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Tagging"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Tagging
                </a>
              </li>
              <li>
                <a
                  href="https://semver.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Semantic Versioning
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
]
