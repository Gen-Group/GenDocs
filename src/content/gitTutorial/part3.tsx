import { Link } from 'react-router-dom'
import type { Doc } from '../types'

export const gitTutorialPart3: Doc[] = [
  {
    id: 'git-tut-18',
    slug: 'github-get-started',
    title: { en: 'GitHub Get Started', km: 'ចាប់ផ្តើមជាមួយ GitHub' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Git works entirely on your own computer. GitHub is a website that
            keeps a copy of your Git repository online, so you can back it up,
            reach it from any machine and work on it with other people. In
            this lesson you create an account, create an empty{' '}
            <code>hello-git</code> repository, learn your way around a
            repository page and choose how Git will sign in to GitHub.
          </p>

          <h2>1. Git and GitHub are not the same thing</h2>
          <p>
            Git is the version control program you installed. It records
            commits, branches and history in the hidden <code>.git</code>{' '}
            folder and does not need the internet. GitHub is a hosting service
            built around Git. It stores repositories on its servers and adds
            tools for working together. GitLab, Bitbucket and self-hosted
            Gitea do the same job, and every Git command you learn works with
            all of them.
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>GitHub feature</th>
                  <th>What it gives you</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Repository hosting</td>
                  <td>
                    An online copy of your repository (a <em>remote</em>) that
                    you push to and pull from.
                  </td>
                </tr>
                <tr>
                  <td>Issues</td>
                  <td>A to-do list and bug tracker attached to the repository.</td>
                </tr>
                <tr>
                  <td>Pull requests</td>
                  <td>
                    A page where changes on a branch are proposed, reviewed and
                    discussed before they are merged.
                  </td>
                </tr>
                <tr>
                  <td>Actions</td>
                  <td>
                    Automation that runs on GitHub&apos;s servers when something
                    happens, for example running tests on every push.
                  </td>
                </tr>
                <tr>
                  <td>Pages</td>
                  <td>
                    Publishing a static website straight from a repository (see{' '}
                    <Link to="/docs/github-pages">GitHub Pages</Link>).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>2. Create a GitHub account</h2>
          <p>
            Open <code>github.com</code>, choose <strong>Sign up</strong> and
            enter an email address, a password and a username. Then confirm
            your email address from the message GitHub sends you.
          </p>
          <ul>
            <li>
              <strong>Pick the username with care.</strong> It appears in every
              repository URL, such as{' '}
              <code>github.com/your-username/hello-git</code>.
            </li>
            <li>
              <strong>Turn on two-factor authentication (2FA)</strong> under
              your account settings. GitHub asks most accounts that contribute
              code to enable it, and it protects your work if your password
              leaks.
            </li>
            <li>
              <strong>Match your commit email.</strong> GitHub links a commit
              to your profile when its author email (the{' '}
              <code>user.email</code> from{' '}
              <Link to="/docs/git-config">Git Config</Link>) is one of the
              addresses on your account. If you prefer to keep your address
              private, the email settings page offers a{' '}
              <code>noreply</code> address you can use instead.
            </li>
          </ul>

          <h2>3. Create the hello-git repository</h2>
          <p>
            You already have a local <code>hello-git</code> repository with a
            few commits. Now create an empty partner for it on GitHub:
          </p>
          <ol>
            <li>
              Click the <strong>+</strong> menu at the top of any GitHub page
              and choose <strong>New repository</strong>.
            </li>
            <li>
              Leave yourself as the owner and type <code>hello-git</code> as
              the repository name. A short description is optional.
            </li>
            <li>Choose <strong>Public</strong> or <strong>Private</strong> (see the table below).</li>
            <li>
              Leave <strong>Add a README</strong> unticked and keep the
              .gitignore and license choices set to none.
            </li>
            <li>Click <strong>Create repository</strong>.</li>
          </ol>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Visibility</th>
                  <th>Who can see it</th>
                  <th>Good for</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Public</td>
                  <td>
                    Anyone on the internet can view and clone it. Only you and
                    collaborators you invite can push.
                  </td>
                  <td>Open source, portfolios, learning projects</td>
                </tr>
                <tr>
                  <td>Private</td>
                  <td>Only you and the people you invite.</td>
                  <td>Personal or client work, experiments</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            You can change the visibility later in the repository settings.
          </p>
          <div className="doc__note">
            <strong>Why leave &ldquo;Add a README&rdquo; unticked?</strong> If
            GitHub creates a README, it makes its own first commit. Your local
            repository has a different first commit, so the two histories share
            no starting point and your first push is rejected:
            <pre>
              <code>{` ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:your-username/hello-git.git'`}</code>
            </pre>
            Ticking the box is fine when you have nothing on your computer yet;
            then you start by cloning the repository instead (see{' '}
            <Link to="/docs/git-clone-from-github">Git Clone from GitHub</Link>).
          </div>
          <p>
            Because the new repository is empty, GitHub shows a quick setup
            page. Its &ldquo;push an existing repository&rdquo; section lists
            commands like these:
          </p>
          <pre>
            <code>{`git remote add origin git@github.com:your-username/hello-git.git
git branch -M main
git push -u origin main`}</code>
          </pre>
          <p>
            The first line connects your local repository to GitHub, the
            second makes sure your branch is called <code>main</code>, and the
            third uploads it. Do not run them yet: Git first needs a way to
            sign in (section 5). The next lessons explain each line.
          </p>
          <div className="doc__note">
            A public repository shows its full history, including every file
            in every old commit. A password or API key that you committed and
            later deleted is still readable there. Never commit secrets.
          </div>

          <h2>4. Find your way around a repository page</h2>
          <p>
            Once you have pushed, the repository page fills up. GitHub adjusts
            its layout from time to time, but the main parts stay the same:
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Part of the page</th>
                  <th>What it is for</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    Heading <code>your-username / hello-git</code>
                  </td>
                  <td>Owner and repository name, with a Public or Private label.</td>
                </tr>
                <tr>
                  <td>Tabs</td>
                  <td>
                    Code, Issues, Pull requests, Actions, Settings and, depending
                    on the repository, Projects, Wiki, Security and Insights.
                  </td>
                </tr>
                <tr>
                  <td>Branch selector</td>
                  <td>Chooses which branch&apos;s files you are looking at (for example <code>main</code>).</td>
                </tr>
                <tr>
                  <td>File list</td>
                  <td>
                    The files and folders of that branch, the latest commit
                    message, and a link to the full commit history.
                  </td>
                </tr>
                <tr>
                  <td>README</td>
                  <td>
                    <code>README.md</code> rendered as a formatted page below
                    the file list.
                  </td>
                </tr>
                <tr>
                  <td>
                    Green <strong>Code</strong> button
                  </td>
                  <td>
                    The clone URLs (HTTPS, SSH, GitHub CLI), Download ZIP and
                    Codespaces.
                  </td>
                </tr>
                <tr>
                  <td>About sidebar</td>
                  <td>Description, website link, topics, releases and tags.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>5. Choose how Git signs in to GitHub</h2>
          <p>
            Anyone may read a public repository, but GitHub must know who you
            are before it accepts a push. GitHub does <strong>not</strong>{' '}
            accept your account password for Git over HTTPS. Use one of these
            methods instead:
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Remote URL</th>
                  <th>How you sign in</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>HTTPS + personal access token</td>
                  <td>
                    <code>https://github.com/your-username/hello-git.git</code>
                  </td>
                  <td>
                    Create a token under Settings &rarr; Developer settings
                    &rarr; Personal access tokens and paste it when Git asks for
                    a password. A credential helper remembers it.
                  </td>
                </tr>
                <tr>
                  <td>HTTPS + Git Credential Manager</td>
                  <td>same HTTPS URL</td>
                  <td>
                    Opens a browser window to sign in once and stores the
                    result securely. Included with Git for Windows; available
                    for macOS and Linux.
                  </td>
                </tr>
                <tr>
                  <td>HTTPS + GitHub CLI</td>
                  <td>same HTTPS URL</td>
                  <td>
                    <code>gh auth login</code> signs you in through the browser
                    and can set Git up to use the same login.
                  </td>
                </tr>
                <tr>
                  <td>SSH key</td>
                  <td>
                    <code>git@github.com:your-username/hello-git.git</code>
                  </td>
                  <td>
                    Create a key pair once and add the public key to GitHub. No
                    prompts after that.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>With a token over HTTPS, the first push looks like this:</p>
          <pre>
            <code>{`Username for 'https://github.com': your-username
Password for 'https://your-username@github.com':
# Paste the token here, not your GitHub password. Nothing appears as you type.`}</code>
          </pre>
          <p>With GitHub CLI installed, the browser flow is:</p>
          <pre>
            <code>{`gh auth login
gh auth status`}</code>
          </pre>
          <p>
            Both families are equally safe. HTTPS with a credential manager is
            the quickest start; SSH is popular with developers because it
            never asks again once set up. The next two lessons,{' '}
            <Link to="/docs/git-what-is-ssh">Git What is SSH?</Link> and{' '}
            <Link to="/docs/github-add-ssh">GitHub Add SSH</Link>, set up SSH
            step by step. You can switch methods at any time.
          </p>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Step</th>
                  <th>What you did</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Account</td>
                  <td>Signed up, confirmed your email, turned on 2FA.</td>
                </tr>
                <tr>
                  <td>Repository</td>
                  <td>
                    Created an empty <code>hello-git</code> (no README) to
                    receive your existing local repository.
                  </td>
                </tr>
                <tr>
                  <td>Quick setup</td>
                  <td>
                    <code>git remote add origin …</code>, then{' '}
                    <code>git push -u origin main</code>.
                  </td>
                </tr>
                <tr>
                  <td>Sign-in</td>
                  <td>
                    HTTPS with a token, Git Credential Manager or{' '}
                    <code>gh auth login</code>, or an SSH key.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://docs.github.com/en/get-started" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Get started
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Creating a new repository
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Managing your personal access tokens
                </a>
              </li>
              <li>
                <a href="https://github.com/git-ecosystem/git-credential-manager" target="_blank" rel="noopener noreferrer">
                  Git Credential Manager
                </a>
              </li>
              <li>
                <a href="https://cli.github.com/manual/gh_auth_login" target="_blank" rel="noopener noreferrer">
                  GitHub CLI manual: gh auth login
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/GitHub-Account-Setup-and-Configuration"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: GitHub account setup and configuration
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Git ដំណើរការទាំងស្រុងនៅលើកុំព្យូទ័ររបស់អ្នក។ GitHub គឺជាគេហទំព័រដែលរក្សាទុកច្បាប់ចម្លងនៃ
            Git repository របស់អ្នកនៅលើ online ដូច្នេះអ្នកអាច backup វា ចូលប្រើវាពីម៉ាស៊ីនណាក៏បាន
            និងធ្វើការលើវាជាមួយអ្នកដទៃ។ ក្នុងមេរៀននេះ អ្នកនឹងបង្កើត account បង្កើត repository
            ទទេមួយឈ្មោះ <code>hello-git</code> ស្គាល់ផ្នែកនានានៃទំព័រ repository
            និងជ្រើសរើសវិធីដែល Git នឹង sign in ទៅ GitHub។
          </p>

          <h2>1. Git និង GitHub មិនមែនជារបស់តែមួយទេ</h2>
          <p>
            Git គឺជាកម្មវិធី version control ដែលអ្នកបានដំឡើង។ វាកត់ត្រា commit, branch និង history
            នៅក្នុង folder លាក់ <code>.git</code> ហើយមិនត្រូវការ internet ទេ។ GitHub គឺជាសេវា
            hosting ដែលបង្កើតឡើងជុំវិញ Git។ វារក្សាទុក repository នៅលើ server របស់វា
            ហើយបន្ថែមឧបករណ៍សម្រាប់ធ្វើការរួមគ្នា។ GitLab, Bitbucket និង Gitea ដែលដំឡើងលើ server
            ផ្ទាល់ខ្លួន ធ្វើការងារដូចគ្នា ហើយ Git command គ្រប់យ៉ាងដែលអ្នករៀន ប្រើបានជាមួយពួកវាទាំងអស់។
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>មុខងាររបស់ GitHub</th>
                  <th>អ្វីដែលវាផ្តល់ឱ្យអ្នក</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Repository hosting</td>
                  <td>
                    ច្បាប់ចម្លង online នៃ repository របស់អ្នក (ហៅថា <em>remote</em>)
                    ដែលអ្នក push ទៅ និង pull ពី។
                  </td>
                </tr>
                <tr>
                  <td>Issues</td>
                  <td>បញ្ជីការងារត្រូវធ្វើ និងកន្លែងតាមដាន bug ដែលភ្ជាប់ជាមួយ repository។</td>
                </tr>
                <tr>
                  <td>Pull requests</td>
                  <td>
                    ទំព័រដែលការផ្លាស់ប្តូរនៅលើ branch មួយត្រូវបានស្នើ ពិនិត្យ (review) និងពិភាក្សា
                    មុនពេលវាត្រូវបាន merge។
                  </td>
                </tr>
                <tr>
                  <td>Actions</td>
                  <td>
                    ស្វ័យប្រវត្តិកម្មដែលដំណើរការលើ server របស់ GitHub នៅពេលមានអ្វីមួយកើតឡើង
                    ឧទាហរណ៍ ដំណើរការ test រាល់ពេល push។
                  </td>
                </tr>
                <tr>
                  <td>Pages</td>
                  <td>
                    ការបោះពុម្ពគេហទំព័រ static ដោយផ្ទាល់ពី repository (មើល{' '}
                    <Link to="/docs/github-pages">GitHub Pages</Link>)។
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>2. បង្កើត account GitHub</h2>
          <p>
            បើក <code>github.com</code> ជ្រើស <strong>Sign up</strong> ហើយបញ្ចូល email,
            password (ពាក្យសម្ងាត់) និង username។ បន្ទាប់មក បញ្ជាក់ email របស់អ្នកតាមសារដែល GitHub
            ផ្ញើមក។
          </p>
          <ul>
            <li>
              <strong>ជ្រើស username ដោយប្រុងប្រយ័ត្ន។</strong> វាលេចឡើងនៅក្នុង URL
              របស់ repository គ្រប់មួយ ដូចជា <code>github.com/your-username/hello-git</code>។
            </li>
            <li>
              <strong>បើក two-factor authentication (2FA)</strong> នៅក្នុង settings
              របស់ account។ GitHub ស្នើឱ្យ account ភាគច្រើនដែល contribute កូដបើកវា
              ហើយវាការពារការងាររបស់អ្នក ប្រសិនបើ password របស់អ្នកត្រូវលេចធ្លាយ។
            </li>
            <li>
              <strong>ធ្វើឱ្យ email ក្នុង commit ត្រូវគ្នា។</strong> GitHub ភ្ជាប់ commit មួយទៅ
              profile របស់អ្នក នៅពេល email អ្នកនិពន្ធ (<code>user.email</code> ពី{' '}
              <Link to="/docs/git-config">Git Config</Link>) ជាអាសយដ្ឋានមួយក្នុងចំណោមអាសយដ្ឋាននៅលើ
              account របស់អ្នក។ ប្រសិនបើអ្នកចង់រក្សាអាសយដ្ឋានរបស់អ្នកជាឯកជន ទំព័រ email settings
              ផ្តល់អាសយដ្ឋាន <code>noreply</code> មួយដែលអ្នកអាចប្រើជំនួសបាន។
            </li>
          </ul>

          <h2>3. បង្កើត repository hello-git</h2>
          <p>
            អ្នកមាន local repository <code>hello-git</code> ដែលមាន commit ពីរបីរួចហើយ។ ឥឡូវ
            បង្កើតដៃគូទទេមួយសម្រាប់វានៅលើ GitHub៖
          </p>
          <ol>
            <li>
              ចុចម៉ឺនុយ <strong>+</strong> នៅផ្នែកខាងលើនៃទំព័រ GitHub ណាមួយ ហើយជ្រើស{' '}
              <strong>New repository</strong>។
            </li>
            <li>
              ទុកខ្លួនអ្នកជាម្ចាស់ (owner) ហើយវាយ <code>hello-git</code> ជាឈ្មោះ repository។
              ការពិពណ៌នាខ្លី (description) គឺស្រេចចិត្ត។
            </li>
            <li>ជ្រើស <strong>Public</strong> ឬ <strong>Private</strong> (មើលតារាងខាងក្រោម)។</li>
            <li>
              កុំធីក <strong>Add a README</strong> ហើយទុកជម្រើស .gitignore និង license
              ជា none។
            </li>
            <li>ចុច <strong>Create repository</strong>។</li>
          </ol>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Visibility</th>
                  <th>អ្នកណាអាចមើលឃើញ</th>
                  <th>សមស្របសម្រាប់</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Public</td>
                  <td>
                    អ្នកណាក៏ដោយនៅលើ internet អាចមើល និង clone វាបាន។ មានតែអ្នក និង
                    collaborator ដែលអ្នកអញ្ជើញប៉ុណ្ណោះដែលអាច push បាន។
                  </td>
                  <td>Open source, portfolio, project សម្រាប់រៀន</td>
                </tr>
                <tr>
                  <td>Private</td>
                  <td>មានតែអ្នក និងមនុស្សដែលអ្នកអញ្ជើញប៉ុណ្ណោះ។</td>
                  <td>ការងារផ្ទាល់ខ្លួន ឬការងាររបស់អតិថិជន ការពិសោធន៍</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>អ្នកអាចប្តូរ visibility នៅពេលក្រោយក្នុង settings របស់ repository។</p>
          <div className="doc__note">
            <strong>ហេតុអ្វីមិនធីក &ldquo;Add a README&rdquo;?</strong> ប្រសិនបើ GitHub បង្កើត
            README វាបង្កើត commit ដំបូងផ្ទាល់ខ្លួនរបស់វា។ Local repository របស់អ្នកមាន commit
            ដំបូងខុសពីនោះ ដូច្នេះ history ទាំងពីរគ្មានចំណុចចាប់ផ្តើមរួមគ្នាទេ ហើយការ push
            លើកដំបូងរបស់អ្នកត្រូវបានបដិសេធ៖
            <pre>
              <code>{` ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:your-username/hello-git.git'`}</code>
            </pre>
            ការធីកប្រអប់នោះគឺមិនអីទេ នៅពេលអ្នកមិនទាន់មានអ្វីនៅលើកុំព្យូទ័រ។ ក្នុងករណីនោះ
            អ្នកចាប់ផ្តើមដោយ clone repository ជំនួសវិញ (មើល{' '}
            <Link to="/docs/git-clone-from-github">Git Clone from GitHub</Link>)។
          </div>
          <p>
            ដោយសារ repository ថ្មីនៅទទេ GitHub បង្ហាញទំព័រ quick setup។ ផ្នែក &ldquo;push an
            existing repository&rdquo; របស់វារាយ command ប្រហាក់ប្រហែលនឹងខាងក្រោម៖
          </p>
          <pre>
            <code>{`git remote add origin git@github.com:your-username/hello-git.git
git branch -M main
git push -u origin main`}</code>
          </pre>
          <p>
            បន្ទាត់ទីមួយភ្ជាប់ local repository របស់អ្នកទៅ GitHub បន្ទាត់ទីពីរធានាថា branch
            របស់អ្នកមានឈ្មោះ <code>main</code> ហើយបន្ទាត់ទីបី upload វា។ កុំទាន់រត់វា៖ Git
            ត្រូវការវិធី sign in ជាមុនសិន (ផ្នែកទី 5)។ មេរៀនបន្ទាប់ៗពន្យល់បន្ទាត់នីមួយៗ។
          </p>
          <div className="doc__note">
            Public repository បង្ហាញ history ពេញលេញរបស់វា រួមទាំង file គ្រប់មួយនៅក្នុង commit
            ចាស់ៗទាំងអស់។ Password ឬ API key ដែលអ្នកបាន commit ហើយលុបចោលនៅពេលក្រោយ
            នៅតែអាចអានបាននៅទីនោះ។ កុំ commit ព័ត៌មានសម្ងាត់ជាដាច់ខាត។
          </div>

          <h2>4. ស្គាល់ផ្នែកនានានៃទំព័រ repository</h2>
          <p>
            នៅពេលអ្នក push រួច ទំព័រ repository នឹងមានខ្លឹមសារពេញ។ GitHub កែប្លង់របស់វាម្តងម្កាល
            ប៉ុន្តែផ្នែកសំខាន់ៗនៅតែដដែល៖
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ផ្នែកនៃទំព័រ</th>
                  <th>ប្រើសម្រាប់អ្វី</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    ចំណងជើង <code>your-username / hello-git</code>
                  </td>
                  <td>ម្ចាស់ និងឈ្មោះ repository ជាមួយស្លាក Public ឬ Private។</td>
                </tr>
                <tr>
                  <td>Tabs</td>
                  <td>
                    Code, Issues, Pull requests, Actions, Settings ហើយអាស្រ័យលើ repository
                    ក៏មាន Projects, Wiki, Security និង Insights ផងដែរ។
                  </td>
                </tr>
                <tr>
                  <td>Branch selector</td>
                  <td>ជ្រើសថាអ្នកកំពុងមើល file នៃ branch ណា (ឧទាហរណ៍ <code>main</code>)។</td>
                </tr>
                <tr>
                  <td>បញ្ជី file</td>
                  <td>
                    File និង folder នៃ branch នោះ សារ commit ចុងក្រោយ និង link ទៅ commit history
                    ពេញលេញ។
                  </td>
                </tr>
                <tr>
                  <td>README</td>
                  <td>
                    <code>README.md</code> ដែលបង្ហាញជាទំព័រមានទម្រង់ស្អាត នៅខាងក្រោមបញ្ជី file។
                  </td>
                </tr>
                <tr>
                  <td>
                    ប៊ូតុង <strong>Code</strong> ពណ៌បៃតង
                  </td>
                  <td>URL សម្រាប់ clone (HTTPS, SSH, GitHub CLI), Download ZIP និង Codespaces។</td>
                </tr>
                <tr>
                  <td>របារ About</td>
                  <td>Description, link គេហទំព័រ, topics, releases និង tags។</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>5. ជ្រើសរើសវិធីដែល Git sign in ទៅ GitHub</h2>
          <p>
            អ្នកណាក៏អាចអាន public repository បាន ប៉ុន្តែ GitHub ត្រូវដឹងថាអ្នកជានរណា មុនពេលវាទទួលយក
            push។ GitHub <strong>មិន</strong>ទទួល password របស់ account អ្នកសម្រាប់ Git តាម
            HTTPS ទេ។ សូមប្រើវិធីមួយក្នុងចំណោមវិធីទាំងនេះជំនួសវិញ៖
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>វិធី</th>
                  <th>Remote URL</th>
                  <th>របៀប sign in</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>HTTPS + personal access token</td>
                  <td>
                    <code>https://github.com/your-username/hello-git.git</code>
                  </td>
                  <td>
                    បង្កើត token នៅ Settings &rarr; Developer settings &rarr; Personal access
                    tokens ហើយ paste វានៅពេល Git សួររក password។ Credential helper
                    ចងចាំវាជំនួសអ្នក។
                  </td>
                </tr>
                <tr>
                  <td>HTTPS + Git Credential Manager</td>
                  <td>HTTPS URL ដដែល</td>
                  <td>
                    បើកផ្ទាំង browser ដើម្បី sign in តែម្តង ហើយរក្សាទុកលទ្ធផលដោយសុវត្ថិភាព។
                    មានភ្ជាប់មកជាមួយ Git for Windows ហើយអាចដំឡើងបានសម្រាប់ macOS និង Linux។
                  </td>
                </tr>
                <tr>
                  <td>HTTPS + GitHub CLI</td>
                  <td>HTTPS URL ដដែល</td>
                  <td>
                    <code>gh auth login</code> ឱ្យអ្នក sign in តាម browser ហើយអាចកំណត់ឱ្យ Git
                    ប្រើការ login ដដែលនោះ។
                  </td>
                </tr>
                <tr>
                  <td>SSH key</td>
                  <td>
                    <code>git@github.com:your-username/hello-git.git</code>
                  </td>
                  <td>
                    បង្កើត key pair តែម្តង ហើយបន្ថែម public key ទៅ GitHub។ បន្ទាប់ពីនោះ
                    គ្មានការសួររកអ្វីទៀតទេ។
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>ជាមួយ token តាម HTTPS ការ push លើកដំបូងមើលទៅដូចនេះ៖</p>
          <pre>
            <code>{`Username for 'https://github.com': your-username
Password for 'https://your-username@github.com':
# Paste the token here, not your GitHub password. Nothing appears as you type.`}</code>
          </pre>
          <p>ប្រសិនបើបានដំឡើង GitHub CLI ដំណើរការតាម browser គឺ៖</p>
          <pre>
            <code>{`gh auth login
gh auth status`}</code>
          </pre>
          <p>
            វិធីទាំងពីរក្រុមមានសុវត្ថិភាពស្មើគ្នា។ HTTPS ជាមួយ credential manager
            ជាការចាប់ផ្តើមលឿនបំផុត ចំណែក SSH ពេញនិយមក្នុងចំណោម developer ព្រោះវាមិនសួររកអ្វីទៀតទេ
            នៅពេលរៀបចំរួច។ មេរៀនពីរបន្ទាប់គឺ{' '}
            <Link to="/docs/git-what-is-ssh">Git What is SSH?</Link> និង{' '}
            <Link to="/docs/github-add-ssh">GitHub Add SSH</Link> រៀបចំ SSH មួយជំហានម្តងៗ។
            អ្នកអាចប្តូរវិធីនៅពេលណាក៏បាន។
          </p>

          <h2>6. សង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ជំហាន</th>
                  <th>អ្វីដែលអ្នកបានធ្វើ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Account</td>
                  <td>Sign up បញ្ជាក់ email និងបើក 2FA។</td>
                </tr>
                <tr>
                  <td>Repository</td>
                  <td>
                    បានបង្កើត <code>hello-git</code> ទទេ (គ្មាន README)
                    ដើម្បីទទួល local repository ដែលអ្នកមានស្រាប់។
                  </td>
                </tr>
                <tr>
                  <td>Quick setup</td>
                  <td>
                    <code>git remote add origin …</code> បន្ទាប់មក{' '}
                    <code>git push -u origin main</code>។
                  </td>
                </tr>
                <tr>
                  <td>Sign-in</td>
                  <td>
                    HTTPS ជាមួយ token, Git Credential Manager ឬ <code>gh auth login</code>{' '}
                    ឬប្រើ SSH key។
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://docs.github.com/en/get-started" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Get started
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Creating a new repository
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Managing your personal access tokens
                </a>
              </li>
              <li>
                <a href="https://github.com/git-ecosystem/git-credential-manager" target="_blank" rel="noopener noreferrer">
                  Git Credential Manager
                </a>
              </li>
              <li>
                <a href="https://cli.github.com/manual/gh_auth_login" target="_blank" rel="noopener noreferrer">
                  GitHub CLI manual: gh auth login
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/GitHub-Account-Setup-and-Configuration"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: GitHub account setup and configuration
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-19',
    slug: 'git-what-is-ssh',
    title: { en: 'Git What is SSH?', km: 'SSH ជាអ្វី?' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            SSH is the secure connection many developers use between Git and
            GitHub. Before you create a key in the next lesson, this one
            explains what SSH is, how a key pair proves who you are without
            sending a password, and what the files in your{' '}
            <code>~/.ssh</code> folder are for.
          </p>

          <h2>1. What SSH is</h2>
          <p>
            SSH (Secure Shell) is a network protocol for talking to another
            computer over an encrypted connection. It was designed for logging
            in to the command line (the &ldquo;shell&rdquo;) of a remote
            server, and today it also carries traffic for other programs. Git
            is one of them.
          </p>
          <p>
            When a remote URL looks like{' '}
            <code>git@github.com:your-username/hello-git.git</code>, Git starts
            the <code>ssh</code> program, which opens an encrypted connection
            to GitHub. Git&apos;s data then travels through that tunnel, so
            nobody on the network, for example on public Wi-Fi, can read or
            change it. The user name is always <code>git</code>; GitHub works
            out who you are from your key, not from the name in the URL.
            GitHub does not give you a shell on its servers, only Git access.
          </p>

          <h2>2. Key pairs: a private key and a public key</h2>
          <p>
            SSH logs you in with a <strong>key pair</strong>: two matching
            pieces of data created together on your computer.
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>File</th>
                  <th>Name</th>
                  <th>Rule</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>~/.ssh/id_ed25519</code>
                  </td>
                  <td>Private key</td>
                  <td>
                    Stays on your computer. Never share it, commit it, email it
                    or paste it into a website.
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>~/.ssh/id_ed25519.pub</code>
                  </td>
                  <td>Public key</td>
                  <td>Safe to share. This is the one you give to GitHub.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Something signed with the private key can be checked with the
            public key, but the public key cannot create signatures. When you
            connect, GitHub sends a random challenge, <code>ssh</code> signs it
            with your private key, and GitHub checks the signature against the
            public key saved on your account. The private key never leaves your
            machine and nothing secret crosses the network.
          </p>
          <p>A public key is a single line of text:</p>
          <pre>
            <code>{`ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMM9biLDkmV/4hRVkrwbLOITqTPuGLMLOZzXlCRo5kGq you@example.com`}</code>
          </pre>
          <p>
            It has three parts: the key type, the key data, and a comment (a
            label, usually your email address).
          </p>
          <div className="doc__note">
            If your private key ever leaks, delete the matching public key
            from your GitHub account straight away and create a new pair.
            Anyone holding the private key can push as you.
          </div>

          <h2>3. Why Git uses SSH, and how it compares with HTTPS</h2>
          <ul>
            <li>
              <strong>No password every time.</strong> Once the key is set up,
              pushes and pulls just work.
            </li>
            <li>
              <strong>Nothing secret is sent.</strong> Only signatures travel,
              never the key itself.
            </li>
            <li>
              <strong>One key per computer.</strong> If a laptop is lost, you
              remove only that laptop&apos;s key from GitHub.
            </li>
            <li>
              <strong>Works everywhere.</strong> The same key works with
              GitLab, Bitbucket and your own servers.
            </li>
          </ul>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>SSH</th>
                  <th>HTTPS</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Remote URL</td>
                  <td>
                    <code>git@github.com:your-username/hello-git.git</code>
                  </td>
                  <td>
                    <code>https://github.com/your-username/hello-git.git</code>
                  </td>
                </tr>
                <tr>
                  <td>Proof of identity</td>
                  <td>Key pair; the public key is saved on GitHub</td>
                  <td>Personal access token or browser sign-in, stored by a credential helper</td>
                </tr>
                <tr>
                  <td>One-time setup</td>
                  <td>Create a key, load it into ssh-agent, add it to GitHub</td>
                  <td>Install Git Credential Manager or GitHub CLI, or create a token</td>
                </tr>
                <tr>
                  <td>Network port</td>
                  <td>
                    22 (GitHub also offers SSH on port 443 at{' '}
                    <code>ssh.github.com</code> for strict networks)
                  </td>
                  <td>443, rarely blocked</td>
                </tr>
                <tr>
                  <td>Day to day</td>
                  <td>No prompts while the agent holds your key</td>
                  <td>No prompts while the helper holds your credential</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Both are secure when used properly, and you can switch a
            repository from one to the other at any time (see{' '}
            <Link to="/docs/github-set-remote">GitHub Set Remote</Link>).
          </p>

          <h2>4. Key types: why ed25519</h2>
          <p>
            SSH supports several key algorithms. Choose{' '}
            <strong>Ed25519</strong>: its keys are short, fast and strong, and
            GitHub recommends it. Only if an old system cannot handle Ed25519,
            use RSA with 4096 bits instead. DSA keys are obsolete: GitHub and
            current OpenSSH no longer accept them.
          </p>
          <pre>
            <code>{`# Recommended
ssh-keygen -t ed25519 -C "you@example.com"

# Fallback for very old systems only
ssh-keygen -t rsa -b 4096 -C "you@example.com"`}</code>
          </pre>
          <p>
            Do not run these yet; the next lesson walks through key creation
            step by step.
          </p>

          <h2>5. Host fingerprints and known_hosts</h2>
          <p>
            Keys work in both directions. GitHub also has a key pair, its{' '}
            <strong>host key</strong>, and uses it to prove to you that you
            reached the real GitHub and not an impostor. The first time you
            connect, <code>ssh</code> has never seen that key, so it asks:
          </p>
          <pre>
            <code>{`The authenticity of host 'github.com (IP ADDRESS)' can't be established.
ED25519 key fingerprint is SHA256:...
This key is not known by any other names.
Are you sure you want to continue connecting (yes/no/[fingerprint])?`}</code>
          </pre>
          <p>
            A <strong>fingerprint</strong> is a short hash of a public key.
            Compare the value on your screen with the fingerprints GitHub
            publishes in its documentation (&ldquo;GitHub&apos;s SSH key
            fingerprints&rdquo;, linked below). Type <code>yes</code> only when
            they match. <code>ssh</code> then saves GitHub&apos;s host key in{' '}
            <code>~/.ssh/known_hosts</code> and checks it silently on every
            later connection:
          </p>
          <pre>
            <code>{`Warning: Permanently added 'github.com' (ED25519) to the list of known hosts.`}</code>
          </pre>
          <p>
            If the host key ever changes, <code>ssh</code> refuses to connect
            and prints a large <code>REMOTE HOST IDENTIFICATION HAS CHANGED!</code>{' '}
            warning. That can mean someone is intercepting the connection, or
            simply that the service replaced its key (GitHub replaced its RSA
            host key in 2023). Check GitHub&apos;s published fingerprints
            first; only then remove the old entry and connect again:
          </p>
          <pre>
            <code>{`# Show the saved entry for github.com
ssh-keygen -F github.com

# Remove an outdated entry (only after checking GitHub's published fingerprints)
ssh-keygen -R github.com`}</code>
          </pre>

          <h2>6. Passphrases and ssh-agent</h2>
          <p>
            A <strong>passphrase</strong> encrypts your private key file on
            disk. If someone copies the file, it is useless to them without
            the passphrase. Use one, especially on a laptop.
          </p>
          <p>
            Typing the passphrase on every push would be tiresome, so SSH has{' '}
            <strong>ssh-agent</strong>: a small background program that holds
            your unlocked key in memory during your login session. When Git
            connects, <code>ssh</code> asks the agent to sign the challenge,
            and you are not prompted. On macOS the Keychain can remember the
            passphrase across restarts; on Windows, the OpenSSH Authentication
            Agent service or Git Bash&apos;s agent does the job; most Linux
            desktops start an agent for you. The next lesson sets this up on
            each system.
          </p>

          <h2>7. Summary</h2>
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
                  <td>SSH</td>
                  <td>Encrypted connection that Git uses for <code>git@github.com:</code> URLs.</td>
                </tr>
                <tr>
                  <td>Private key</td>
                  <td>
                    <code>~/.ssh/id_ed25519</code>: proves who you are; never
                    leaves your computer.
                  </td>
                </tr>
                <tr>
                  <td>Public key</td>
                  <td>
                    <code>~/.ssh/id_ed25519.pub</code>: added to your GitHub
                    account; safe to share.
                  </td>
                </tr>
                <tr>
                  <td>Ed25519</td>
                  <td>The recommended key type.</td>
                </tr>
                <tr>
                  <td>Fingerprint / known_hosts</td>
                  <td>How you check, once, that you reached the real GitHub.</td>
                </tr>
                <tr>
                  <td>Passphrase / ssh-agent</td>
                  <td>Protects the key file / unlocks it once per session.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/connecting-to-github-with-ssh"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Connecting to GitHub with SSH
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub&apos;s SSH key fingerprints
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-on-the-Server-Generating-Your-SSH-Public-Key"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Generating your SSH public key
                </a>
              </li>
              <li>
                <a href="https://man.openbsd.org/ssh" target="_blank" rel="noopener noreferrer">
                  OpenSSH manual: ssh
                </a>
              </li>
              <li>
                <a href="https://man.openbsd.org/ssh-agent" target="_blank" rel="noopener noreferrer">
                  OpenSSH manual: ssh-agent
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            SSH គឺជាការតភ្ជាប់ដែលមានសុវត្ថិភាព ដែល developer ជាច្រើនប្រើរវាង Git និង GitHub។
            មុនពេលអ្នកបង្កើត key នៅក្នុងមេរៀនបន្ទាប់ មេរៀននេះពន្យល់ថា SSH ជាអ្វី របៀបដែល key
            pair បញ្ជាក់ថាអ្នកជានរណាដោយមិនចាំបាច់ផ្ញើ password និងតួនាទីរបស់ file
            នានានៅក្នុង folder <code>~/.ssh</code> របស់អ្នក។
          </p>

          <h2>1. SSH ជាអ្វី</h2>
          <p>
            SSH (Secure Shell) គឺជា network protocol សម្រាប់ទំនាក់ទំនងជាមួយកុំព្យូទ័រមួយទៀត
            តាមរយៈការតភ្ជាប់ដែលត្រូវបាន encrypt។ ដំបូងឡើយ វាត្រូវបានរចនាឡើងសម្រាប់ login
            ចូលទៅ command line (&ldquo;shell&rdquo;) របស់ server ពីចម្ងាយ ហើយសព្វថ្ងៃនេះ
            វាក៏ដឹកទិន្នន័យសម្រាប់កម្មវិធីផ្សេងទៀតផងដែរ។ Git គឺជាកម្មវិធីមួយក្នុងចំណោមនោះ។
          </p>
          <p>
            នៅពេល remote URL មានរាងដូច{' '}
            <code>git@github.com:your-username/hello-git.git</code> Git ចាប់ផ្តើមកម្មវិធី{' '}
            <code>ssh</code> ដែលបើកការតភ្ជាប់ encrypt មួយទៅ GitHub។ បន្ទាប់មក
            ទិន្នន័យរបស់ Git ធ្វើដំណើរតាមផ្លូវរូងនោះ ដូច្នេះគ្មាននរណាម្នាក់នៅលើ network
            ឧទាហរណ៍នៅលើ Wi-Fi សាធារណៈ អាចអាន ឬកែប្រែវាបានទេ។ ឈ្មោះអ្នកប្រើគឺ{' '}
            <code>git</code> ជានិច្ច។ GitHub ស្គាល់ថាអ្នកជានរណាតាមរយៈ key របស់អ្នក មិនមែនតាមឈ្មោះនៅក្នុង
            URL ទេ។ GitHub មិនផ្តល់ shell នៅលើ server របស់វាឱ្យអ្នកទេ គឺផ្តល់តែការចូលប្រើ Git
            ប៉ុណ្ណោះ។
          </p>

          <h2>2. Key pair៖ private key និង public key</h2>
          <p>
            SSH ឱ្យអ្នក login ដោយប្រើ <strong>key pair</strong>៖ ទិន្នន័យពីរដុំដែលត្រូវគ្នា
            ហើយត្រូវបានបង្កើតជាមួយគ្នានៅលើកុំព្យូទ័ររបស់អ្នក។
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>File</th>
                  <th>ឈ្មោះ</th>
                  <th>ច្បាប់</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>~/.ssh/id_ed25519</code>
                  </td>
                  <td>Private key</td>
                  <td>
                    នៅលើកុំព្យូទ័ររបស់អ្នកជានិច្ច។ កុំចែករំលែក កុំ commit កុំផ្ញើតាម email
                    ហើយកុំ paste វាចូលគេហទំព័រណាមួយឡើយ។
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>~/.ssh/id_ed25519.pub</code>
                  </td>
                  <td>Public key</td>
                  <td>អាចចែករំលែកបានដោយសុវត្ថិភាព។ នេះជា key ដែលអ្នកផ្តល់ឱ្យ GitHub។</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            អ្វីដែលត្រូវបាន sign ដោយ private key អាចត្រូវបានពិនិត្យដោយ public key
            ប៉ុន្តែ public key មិនអាចបង្កើត signature បានទេ។ នៅពេលអ្នកតភ្ជាប់ GitHub
            ផ្ញើ challenge ចៃដន្យមួយ <code>ssh</code> sign វាដោយ private key របស់អ្នក ហើយ
            GitHub ពិនិត្យ signature នោះជាមួយ public key ដែលរក្សាទុកនៅលើ account របស់អ្នក។
            Private key មិនដែលចាកចេញពីម៉ាស៊ីនរបស់អ្នកទេ ហើយគ្មានអ្វីសម្ងាត់ឆ្លងកាត់ network ឡើយ។
          </p>
          <p>Public key គឺជាអត្ថបទតែមួយបន្ទាត់៖</p>
          <pre>
            <code>{`ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMM9biLDkmV/4hRVkrwbLOITqTPuGLMLOZzXlCRo5kGq you@example.com`}</code>
          </pre>
          <p>
            វាមានបីផ្នែក៖ ប្រភេទ key ទិន្នន័យ key និង comment (ស្លាកមួយ
            ដែលជាធម្មតាជា email របស់អ្នក)។
          </p>
          <div className="doc__note">
            ប្រសិនបើ private key របស់អ្នកលេចធ្លាយ សូមលុប public key ដែលត្រូវគ្នាចេញពី account
            GitHub របស់អ្នកភ្លាមៗ ហើយបង្កើត key pair ថ្មី។ អ្នកណាដែលមាន private key
            អាច push ក្នុងនាមអ្នកបាន។
          </div>

          <h2>3. ហេតុអ្វី Git ប្រើ SSH និងការប្រៀបធៀបជាមួយ HTTPS</h2>
          <ul>
            <li>
              <strong>មិនចាំបាច់វាយ password រាល់ដង។</strong> នៅពេលរៀបចំ key រួច ការ push
              និង pull ដំណើរការដោយរលូន។
            </li>
            <li>
              <strong>គ្មានអ្វីសម្ងាត់ត្រូវបានផ្ញើទេ។</strong> មានតែ signature ប៉ុណ្ណោះដែលធ្វើដំណើរ
              មិនមែន key ខ្លួនឯងទេ។
            </li>
            <li>
              <strong>Key មួយសម្រាប់កុំព្យូទ័រមួយ។</strong> ប្រសិនបើ laptop បាត់
              អ្នកគ្រាន់តែលុប key របស់ laptop នោះចេញពី GitHub។
            </li>
            <li>
              <strong>ប្រើបានគ្រប់ទីកន្លែង។</strong> Key ដដែលប្រើបានជាមួយ GitLab, Bitbucket
              និង server ផ្ទាល់ខ្លួនរបស់អ្នក។
            </li>
          </ul>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>SSH</th>
                  <th>HTTPS</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Remote URL</td>
                  <td>
                    <code>git@github.com:your-username/hello-git.git</code>
                  </td>
                  <td>
                    <code>https://github.com/your-username/hello-git.git</code>
                  </td>
                </tr>
                <tr>
                  <td>ការបញ្ជាក់អត្តសញ្ញាណ</td>
                  <td>Key pair ដោយ public key ត្រូវបានរក្សាទុកនៅលើ GitHub</td>
                  <td>Personal access token ឬការ sign in តាម browser ដែល credential helper រក្សាទុក</td>
                </tr>
                <tr>
                  <td>ការរៀបចំតែម្តង</td>
                  <td>បង្កើត key ដាក់វាចូល ssh-agent ហើយបន្ថែមវាទៅ GitHub</td>
                  <td>ដំឡើង Git Credential Manager ឬ GitHub CLI ឬបង្កើត token</td>
                </tr>
                <tr>
                  <td>Network port</td>
                  <td>
                    22 (GitHub ក៏ផ្តល់ SSH លើ port 443 នៅ <code>ssh.github.com</code>{' '}
                    សម្រាប់ network ដែលតឹងរ៉ឹង)
                  </td>
                  <td>443 ដែលកម្រត្រូវបានបិទ</td>
                </tr>
                <tr>
                  <td>ការប្រើប្រចាំថ្ងៃ</td>
                  <td>គ្មានការសួរ ខណៈដែល agent កាន់ key របស់អ្នក</td>
                  <td>គ្មានការសួរ ខណៈដែល helper កាន់ credential របស់អ្នក</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ទាំងពីរមានសុវត្ថិភាពនៅពេលប្រើត្រឹមត្រូវ ហើយអ្នកអាចប្តូរ repository
            មួយពីវិធីមួយទៅវិធីមួយទៀតនៅពេលណាក៏បាន (មើល{' '}
            <Link to="/docs/github-set-remote">GitHub Set Remote</Link>)។
          </p>

          <h2>4. ប្រភេទ key៖ ហេតុអ្វីជ្រើស ed25519</h2>
          <p>
            SSH គាំទ្រ algorithm key ច្រើនប្រភេទ។ សូមជ្រើស <strong>Ed25519</strong>៖ key
            របស់វាខ្លី លឿន និងរឹងមាំ ហើយ GitHub ណែនាំវា។ លុះត្រាតែប្រព័ន្ធចាស់មួយមិនអាចប្រើ
            Ed25519 បាន ទើបប្រើ RSA ទំហំ 4096 bits ជំនួសវិញ។ Key ប្រភេទ DSA ហួសសម័យហើយ៖ GitHub
            និង OpenSSH បច្ចុប្បន្នលែងទទួលយកវាទៀតហើយ។
          </p>
          <pre>
            <code>{`# Recommended
ssh-keygen -t ed25519 -C "you@example.com"

# Fallback for very old systems only
ssh-keygen -t rsa -b 4096 -C "you@example.com"`}</code>
          </pre>
          <p>កុំទាន់រត់ command ទាំងនេះ។ មេរៀនបន្ទាប់នាំអ្នកបង្កើត key មួយជំហានម្តងៗ។</p>

          <h2>5. Host fingerprint និង known_hosts</h2>
          <p>
            Key ដំណើរការទាំងពីរទិស។ GitHub ក៏មាន key pair ដែរ ហៅថា <strong>host key</strong>{' '}
            ហើយប្រើវាដើម្បីបញ្ជាក់ប្រាប់អ្នកថា អ្នកបានទៅដល់ GitHub ពិតប្រាកដ មិនមែនអ្នកក្លែងបន្លំទេ។
            លើកដំបូងដែលអ្នកតភ្ជាប់ <code>ssh</code> មិនធ្លាប់ឃើញ key នោះទេ ដូច្នេះវាសួរ៖
          </p>
          <pre>
            <code>{`The authenticity of host 'github.com (IP ADDRESS)' can't be established.
ED25519 key fingerprint is SHA256:...
This key is not known by any other names.
Are you sure you want to continue connecting (yes/no/[fingerprint])?`}</code>
          </pre>
          <p>
            <strong>Fingerprint</strong> គឺជា hash ខ្លីមួយនៃ public key។ សូមប្រៀបធៀបតម្លៃនៅលើអេក្រង់
            របស់អ្នកជាមួយ fingerprint ដែល GitHub បោះពុម្ពនៅក្នុងឯកសាររបស់វា (&ldquo;GitHub&apos;s
            SSH key fingerprints&rdquo; មាន link នៅខាងក្រោម)។ វាយ <code>yes</code>{' '}
            លុះត្រាតែវាដូចគ្នា។ បន្ទាប់មក <code>ssh</code> រក្សាទុក host key របស់ GitHub
            នៅក្នុង <code>~/.ssh/known_hosts</code> ហើយពិនិត្យវាដោយស្ងាត់ៗរាល់ការតភ្ជាប់ក្រោយៗ៖
          </p>
          <pre>
            <code>{`Warning: Permanently added 'github.com' (ED25519) to the list of known hosts.`}</code>
          </pre>
          <p>
            ប្រសិនបើ host key ផ្លាស់ប្តូរនៅពេលណាមួយ <code>ssh</code> បដិសេធមិនតភ្ជាប់
            ហើយបង្ហាញការព្រមានធំមួយ <code>REMOTE HOST IDENTIFICATION HAS CHANGED!</code>។
            នោះអាចមានន័យថាមាននរណាម្នាក់កំពុងស្ទាក់ចាប់ការតភ្ជាប់ ឬគ្រាន់តែសេវានោះបានប្តូរ key
            របស់វា (GitHub បានប្តូរ RSA host key របស់វានៅឆ្នាំ 2023)។ សូមពិនិត្យ fingerprint
            ដែល GitHub បោះពុម្ពជាមុនសិន ទើបលុប entry ចាស់ ហើយតភ្ជាប់ម្តងទៀត៖
          </p>
          <pre>
            <code>{`# Show the saved entry for github.com
ssh-keygen -F github.com

# Remove an outdated entry (only after checking GitHub's published fingerprints)
ssh-keygen -R github.com`}</code>
          </pre>

          <h2>6. Passphrase និង ssh-agent</h2>
          <p>
            <strong>Passphrase</strong> encrypt file private key របស់អ្នកនៅលើ disk។
            ប្រសិនបើនរណាម្នាក់ចម្លង file នោះ វាគ្មានប្រយោជន៍សម្រាប់ពួកគេទេ បើគ្មាន passphrase។
            សូមប្រើវា ជាពិសេសនៅលើ laptop។
          </p>
          <p>
            ការវាយ passphrase រាល់ពេល push គឺធុញទ្រាន់ ដូច្នេះ SSH មាន{' '}
            <strong>ssh-agent</strong>៖ កម្មវិធីតូចមួយដែលដំណើរការនៅខាងក្រោយ
            ហើយកាន់ key ដែលបានដោះសោរួចនៅក្នុង memory ពេញមួយ session login របស់អ្នក។ នៅពេល
            Git តភ្ជាប់ <code>ssh</code> ស្នើឱ្យ agent sign challenge ហើយអ្នកមិនត្រូវបានសួរទេ។
            នៅលើ macOS Keychain អាចចងចាំ passphrase ទោះបីជា restart ក៏ដោយ។ នៅលើ Windows សេវា
            OpenSSH Authentication Agent ឬ agent របស់ Git Bash ធ្វើការងារនេះ។ Linux desktop
            ភាគច្រើនចាប់ផ្តើម agent ឱ្យអ្នកដោយស្វ័យប្រវត្តិ។ មេរៀនបន្ទាប់រៀបចំវានៅលើប្រព័ន្ធនីមួយៗ។
          </p>

          <h2>7. សង្ខេប</h2>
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
                  <td>SSH</td>
                  <td>ការតភ្ជាប់ encrypt ដែល Git ប្រើសម្រាប់ URL <code>git@github.com:</code>។</td>
                </tr>
                <tr>
                  <td>Private key</td>
                  <td>
                    <code>~/.ssh/id_ed25519</code>៖ បញ្ជាក់ថាអ្នកជានរណា
                    ហើយមិនដែលចាកចេញពីកុំព្យូទ័ររបស់អ្នកទេ។
                  </td>
                </tr>
                <tr>
                  <td>Public key</td>
                  <td>
                    <code>~/.ssh/id_ed25519.pub</code>៖ បន្ថែមទៅ account GitHub
                    របស់អ្នក ហើយអាចចែករំលែកបានដោយសុវត្ថិភាព។
                  </td>
                </tr>
                <tr>
                  <td>Ed25519</td>
                  <td>ប្រភេទ key ដែលត្រូវបានណែនាំ។</td>
                </tr>
                <tr>
                  <td>Fingerprint / known_hosts</td>
                  <td>វិធីដែលអ្នកពិនិត្យម្តង ថាអ្នកបានទៅដល់ GitHub ពិតប្រាកដ។</td>
                </tr>
                <tr>
                  <td>Passphrase / ssh-agent</td>
                  <td>ការពារ file key / ដោះសោវាម្តងក្នុងមួយ session។</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/connecting-to-github-with-ssh"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Connecting to GitHub with SSH
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub&apos;s SSH key fingerprints
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-on-the-Server-Generating-Your-SSH-Public-Key"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Generating your SSH public key
                </a>
              </li>
              <li>
                <a href="https://man.openbsd.org/ssh" target="_blank" rel="noopener noreferrer">
                  OpenSSH manual: ssh
                </a>
              </li>
              <li>
                <a href="https://man.openbsd.org/ssh-agent" target="_blank" rel="noopener noreferrer">
                  OpenSSH manual: ssh-agent
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-20',
    slug: 'github-add-ssh',
    title: { en: 'GitHub Add SSH', km: 'បន្ថែម SSH ទៅ GitHub' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            In this lesson you create an SSH key on your computer, load it into
            ssh-agent, add the public half to your GitHub account and test the
            connection. You do this once per computer; after that, every push
            and pull over SSH works without a password. If the terms are new,
            read <Link to="/docs/git-what-is-ssh">Git What is SSH?</Link>{' '}
            first.
          </p>

          <h2>1. Check for existing keys</h2>
          <p>
            Open a terminal (on Windows, use <strong>Git Bash</strong>) and list
            the contents of your SSH folder:
          </p>
          <pre>
            <code>{`ls -al ~/.ssh`}</code>
          </pre>
          <p>Sample output when a key already exists:</p>
          <pre>
            <code>{`drwx------   5 you  staff   160 Nov  3 08:39 .
drwxr-x---+ 42 you  staff  1344 Nov  3 08:39 ..
-rw-------   1 you  staff   464 Nov  3 08:39 id_ed25519
-rw-r--r--   1 you  staff    97 Nov  3 08:39 id_ed25519.pub
-rw-r--r--   1 you  staff   828 Nov  3 08:39 known_hosts`}</code>
          </pre>
          <p>
            A pair such as <code>id_ed25519</code> and{' '}
            <code>id_ed25519.pub</code> (or <code>id_ecdsa</code>,{' '}
            <code>id_rsa</code>) means you already have a key. You can reuse it
            and skip to step 3. An error such as{' '}
            <code>No such file or directory</code> means you have no keys yet.
          </p>

          <h2>2. Generate a new ed25519 key</h2>
          <pre>
            <code>{`ssh-keygen -t ed25519 -C "you@example.com"`}</code>
          </pre>
          <p>
            <code>-t ed25519</code> picks the recommended key type.{' '}
            <code>-C</code> adds a comment, a label that helps you recognise
            the key later; your GitHub email is a common choice. The program
            asks three questions:
          </p>
          <pre>
            <code>{`Generating public/private ed25519 key pair.
Enter file in which to save the key (/Users/you/.ssh/id_ed25519):
Enter passphrase for "/Users/you/.ssh/id_ed25519" (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in /Users/you/.ssh/id_ed25519
Your public key has been saved in /Users/you/.ssh/id_ed25519.pub
The key fingerprint is:
SHA256:ea+svnbf36rGutpOWATDW9EhvaPehJkaiyiWym75RDA you@example.com
The key's randomart image is:
+--[ED25519 256]--+
|       .o o+..   |
|        .o..o    |
| E       o.  .   |
|  o     .o  o    |
|   .    S o= .   |
|  .     .+=..    |
|  .o . ..=.+.    |
|.o= . . ++o.+.  .|
|+=.o   o=*B=o.ooo|
+----[SHA256]-----+`}</code>
          </pre>
          <ul>
            <li>
              <strong>File:</strong> press Enter to accept the default path.
            </li>
            <li>
              <strong>Passphrase:</strong> type a passphrase you will remember
              and type it again. Nothing appears on screen while you type;
              that is normal. Older OpenSSH versions word this prompt as{' '}
              <code>Enter passphrase (empty for no passphrase):</code>.
            </li>
          </ul>
          <p>
            Your fingerprint and picture will be different; every key is
            unique.
          </p>
          <div className="doc__note">
            If <code>ssh-keygen</code> says the file already exists and asks{' '}
            <code>Overwrite (y/n)?</code>, answer <code>n</code>. Overwriting
            destroys the old private key, and every server or service that
            trusted it stops letting you in. Reuse the existing key, or run the
            command again with a different file name, for example{' '}
            <code>-f ~/.ssh/id_ed25519_github</code>.
          </div>

          <h2>3. Add the key to ssh-agent</h2>
          <h3>macOS</h3>
          <p>
            macOS already runs an agent for you. Create (or open) the SSH
            config file:
          </p>
          <pre>
            <code>{`touch ~/.ssh/config
open -e ~/.ssh/config`}</code>
          </pre>
          <p>Add these lines, save, and close the editor:</p>
          <pre>
            <code>{`Host github.com
  AddKeysToAgent yes
  UseKeychain yes
  IdentityFile ~/.ssh/id_ed25519`}</code>
          </pre>
          <p>
            <code>AddKeysToAgent</code> loads the key into the agent the first
            time it is used, <code>UseKeychain</code> lets ssh read the
            passphrase from your macOS Keychain, and <code>IdentityFile</code>{' '}
            says which key to use for GitHub. Leave out{' '}
            <code>UseKeychain</code> if your key has no passphrase. Then add
            the key and store its passphrase in the Keychain:
          </p>
          <pre>
            <code>{`ssh-add --apple-use-keychain ~/.ssh/id_ed25519`}</code>
          </pre>
          <h3>Linux and Git Bash on Windows</h3>
          <p>Start an agent in the current terminal, then add the key:</p>
          <pre>
            <code>{`eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519`}</code>
          </pre>
          <pre>
            <code>{`Agent pid 59566
Enter passphrase for /home/you/.ssh/id_ed25519:
Identity added: /home/you/.ssh/id_ed25519 (you@example.com)`}</code>
          </pre>
          <p>
            <code>ssh-agent -s</code> prints shell commands that tell this
            terminal where the agent is; <code>eval</code> runs them. Many
            Linux desktops start an agent automatically, so try{' '}
            <code>ssh-add</code> first; you only need the <code>eval</code>{' '}
            line if it reports{' '}
            <code>Could not open a connection to your authentication agent.</code>
          </p>
          <p>On every system, list the keys the agent holds:</p>
          <pre>
            <code>{`$ ssh-add -l
256 SHA256:ea+svnbf36rGutpOWATDW9EhvaPehJkaiyiWym75RDA you@example.com (ED25519)`}</code>
          </pre>

          <h2>4. Copy the public key and add it to GitHub</h2>
          <p>
            Copy the contents of the <strong>.pub</strong> file to the
            clipboard:
          </p>
          <pre>
            <code>{`# macOS
pbcopy < ~/.ssh/id_ed25519.pub

# Windows (Git Bash)
clip < ~/.ssh/id_ed25519.pub

# Linux or anywhere else: print it, then select and copy the line
cat ~/.ssh/id_ed25519.pub`}</code>
          </pre>
          <div className="doc__note">
            Copy only the file that ends in <code>.pub</code>. The file without
            an extension is your private key and must never be pasted
            anywhere.
          </div>
          <p>Now, on GitHub:</p>
          <ol>
            <li>
              Click your profile picture and open <strong>Settings</strong>.
            </li>
            <li>
              Choose <strong>SSH and GPG keys</strong>, then{' '}
              <strong>New SSH key</strong>.
            </li>
            <li>
              Give it a title that names the computer, such as &ldquo;Work
              laptop&rdquo;, and keep the key type as{' '}
              <strong>Authentication Key</strong>.
            </li>
            <li>
              Paste the key into the Key box and click{' '}
              <strong>Add SSH key</strong>. GitHub may ask you to confirm with
              your password or 2FA.
            </li>
          </ol>

          <h2>5. Test the connection</h2>
          <pre>
            <code>{`ssh -T git@github.com`}</code>
          </pre>
          <p>
            <code>-T</code> tells ssh not to ask for a terminal, because
            GitHub does not provide one. The first time, you see the host
            fingerprint prompt explained in{' '}
            <Link to="/docs/git-what-is-ssh">Git What is SSH?</Link>. Compare
            the fingerprint with the values GitHub publishes in its docs (&ldquo;GitHub&apos;s
            SSH key fingerprints&rdquo;) and type <code>yes</code> only if it
            matches. Then GitHub greets you:
          </p>
          <pre>
            <code>{`Hi your-username! You've successfully authenticated, but GitHub does not provide shell access.`}</code>
          </pre>
          <p>
            Seeing your own username means everything works. The command
            finishes with exit status 1 even on success, simply because no
            shell was opened, so you can ignore that.
          </p>

          <h2>6. Fix &ldquo;Permission denied (publickey)&rdquo;</h2>
          <p>
            This error means GitHub did not accept any key that ssh offered.
            From Git it looks like this:
          </p>
          <pre>
            <code>{`git@github.com: Permission denied (publickey).
fatal: Could not read from remote repository.

Please make sure you have the correct access rights
and the repository exists.`}</code>
          </pre>
          <p>Work through these checks in order:</p>
          <ol>
            <li>
              <strong>Is the key loaded?</strong> Run <code>ssh-add -l</code>.
              If it says <code>The agent has no identities.</code>, add the key
              again with <code>ssh-add</code> (step 3).
            </li>
            <li>
              <strong>Is it the same key GitHub has?</strong> Run{' '}
              <code>ssh-keygen -lf ~/.ssh/id_ed25519.pub</code> and compare the{' '}
              <code>SHA256:</code> value with the one shown next to the key in
              Settings &rarr; SSH and GPG keys.
            </li>
            <li>
              <strong>Are you using the git user?</strong> The address is
              always <code>git@github.com</code>, never{' '}
              <code>your-username@github.com</code>.
            </li>
            <li>
              <strong>Does the remote use SSH?</strong>{' '}
              <code>git remote get-url origin</code> must start with{' '}
              <code>git@github.com:</code>. HTTPS URLs never use your key (see{' '}
              <Link to="/docs/github-set-remote">GitHub Set Remote</Link>).
            </li>
            <li>
              <strong>Are the file permissions right?</strong> ssh ignores a
              private key that other users can read and prints{' '}
              <code>UNPROTECTED PRIVATE KEY FILE!</code>. Fix it with{' '}
              <code>chmod 600 ~/.ssh/id_ed25519</code>.
            </li>
            <li>
              <strong>Still stuck?</strong> Run <code>ssh -vT git@github.com</code>{' '}
              and read the lines that contain <code>Offering public key</code>:
              they show which key files ssh tried. If your key is not among
              them, add an <code>IdentityFile</code> line for it to{' '}
              <code>~/.ssh/config</code>.
            </li>
          </ol>

          <h2>7. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>ls -al ~/.ssh</code>
                  </td>
                  <td>Look for existing keys</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh-keygen -t ed25519 -C "you@example.com"</code>
                  </td>
                  <td>Create a new key pair with a passphrase</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh-add --apple-use-keychain ~/.ssh/id_ed25519</code>
                  </td>
                  <td>macOS: load the key and store the passphrase in Keychain</td>
                </tr>
                <tr>
                  <td>
                    <code>eval "$(ssh-agent -s)"</code>, <code>ssh-add</code>
                  </td>
                  <td>Linux / Git Bash: start an agent and load the key</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh-add -l</code>
                  </td>
                  <td>List the keys the agent holds</td>
                </tr>
                <tr>
                  <td>
                    <code>pbcopy</code> / <code>clip</code> / <code>cat</code>
                  </td>
                  <td>Copy the public key for GitHub</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh -T git@github.com</code>
                  </td>
                  <td>Test the connection</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh -vT git@github.com</code>
                  </td>
                  <td>Debug which keys are offered</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Generating a new SSH key and adding it to the ssh-agent
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/connecting-to-github-with-ssh/adding-a-new-ssh-key-to-your-github-account"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Adding a new SSH key to your GitHub account
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/connecting-to-github-with-ssh/testing-your-ssh-connection"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Testing your SSH connection
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub&apos;s SSH key fingerprints
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/troubleshooting-ssh/error-permission-denied-publickey"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Error: Permission denied (publickey)
                </a>
              </li>
              <li>
                <a href="https://man.openbsd.org/ssh-keygen" target="_blank" rel="noopener noreferrer">
                  OpenSSH manual: ssh-keygen
                </a>
              </li>
              <li>
                <a href="https://man.openbsd.org/ssh-add" target="_blank" rel="noopener noreferrer">
                  OpenSSH manual: ssh-add
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            ក្នុងមេរៀននេះ អ្នកនឹងបង្កើត SSH key មួយនៅលើកុំព្យូទ័ររបស់អ្នក ដាក់វាចូល ssh-agent
            បន្ថែមផ្នែក public ទៅ account GitHub របស់អ្នក ហើយសាកល្បងការតភ្ជាប់។
            អ្នកធ្វើបែបនេះតែម្តងគត់សម្រាប់កុំព្យូទ័រមួយ។ បន្ទាប់ពីនោះ រាល់ការ push និង pull តាម SSH
            ដំណើរការដោយមិនត្រូវការ password។ ប្រសិនបើពាក្យទាំងនេះនៅថ្មីសម្រាប់អ្នក សូមអាន{' '}
            <Link to="/docs/git-what-is-ssh">Git What is SSH?</Link> ជាមុនសិន។
          </p>

          <h2>1. ពិនិត្យរក key ដែលមានស្រាប់</h2>
          <p>
            បើក terminal (នៅលើ Windows សូមប្រើ <strong>Git Bash</strong>)
            ហើយបង្ហាញខ្លឹមសារនៃ folder SSH របស់អ្នក៖
          </p>
          <pre>
            <code>{`ls -al ~/.ssh`}</code>
          </pre>
          <p>ឧទាហរណ៍លទ្ធផល នៅពេលមាន key រួចហើយ៖</p>
          <pre>
            <code>{`drwx------   5 you  staff   160 Nov  3 08:39 .
drwxr-x---+ 42 you  staff  1344 Nov  3 08:39 ..
-rw-------   1 you  staff   464 Nov  3 08:39 id_ed25519
-rw-r--r--   1 you  staff    97 Nov  3 08:39 id_ed25519.pub
-rw-r--r--   1 you  staff   828 Nov  3 08:39 known_hosts`}</code>
          </pre>
          <p>
            គូ file ដូចជា <code>id_ed25519</code> និង <code>id_ed25519.pub</code> (ឬ{' '}
            <code>id_ecdsa</code>, <code>id_rsa</code>) មានន័យថាអ្នកមាន key រួចហើយ។
            អ្នកអាចប្រើវាឡើងវិញ ហើយរំលងទៅជំហានទី 3។ Error ដូចជា{' '}
            <code>No such file or directory</code> មានន័យថាអ្នកមិនទាន់មាន key ទេ។
          </p>

          <h2>2. បង្កើត key ed25519 ថ្មី</h2>
          <pre>
            <code>{`ssh-keygen -t ed25519 -C "you@example.com"`}</code>
          </pre>
          <p>
            <code>-t ed25519</code> ជ្រើសប្រភេទ key ដែលត្រូវបានណែនាំ។ <code>-C</code> បន្ថែម
            comment ដែលជាស្លាកជួយឱ្យអ្នកស្គាល់ key នេះនៅពេលក្រោយ។ Email GitHub
            របស់អ្នកជាជម្រើសទូទៅ។ កម្មវិធីនឹងសួរសំណួរបី៖
          </p>
          <pre>
            <code>{`Generating public/private ed25519 key pair.
Enter file in which to save the key (/Users/you/.ssh/id_ed25519):
Enter passphrase for "/Users/you/.ssh/id_ed25519" (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in /Users/you/.ssh/id_ed25519
Your public key has been saved in /Users/you/.ssh/id_ed25519.pub
The key fingerprint is:
SHA256:ea+svnbf36rGutpOWATDW9EhvaPehJkaiyiWym75RDA you@example.com
The key's randomart image is:
+--[ED25519 256]--+
|       .o o+..   |
|        .o..o    |
| E       o.  .   |
|  o     .o  o    |
|   .    S o= .   |
|  .     .+=..    |
|  .o . ..=.+.    |
|.o= . . ++o.+.  .|
|+=.o   o=*B=o.ooo|
+----[SHA256]-----+`}</code>
          </pre>
          <ul>
            <li>
              <strong>File៖</strong> ចុច Enter ដើម្បីទទួលយកទីតាំងលំនាំដើម។
            </li>
            <li>
              <strong>Passphrase៖</strong> វាយ passphrase មួយដែលអ្នកនឹងចងចាំបាន ហើយវាយវាម្តងទៀត។
              គ្មានអ្វីបង្ហាញនៅលើអេក្រង់ពេលអ្នកវាយទេ ហើយនោះជារឿងធម្មតា។ OpenSSH
              ជំនាន់ចាស់ៗសរសេរសំណួរនេះថា <code>Enter passphrase (empty for no passphrase):</code>។
            </li>
          </ul>
          <p>Fingerprint និងរូបភាពរបស់អ្នកនឹងខុសពីនេះ ព្រោះ key នីមួយៗមានតែមួយគត់។</p>
          <div className="doc__note">
            ប្រសិនបើ <code>ssh-keygen</code> ប្រាប់ថា file មានរួចហើយ ហើយសួរ{' '}
            <code>Overwrite (y/n)?</code> សូមឆ្លើយ <code>n</code>។ ការសរសេរជាន់បំផ្លាញ
            private key ចាស់ ហើយ server ឬសេវាទាំងអស់ដែលធ្លាប់ទុកចិត្តវានឹងលែងឱ្យអ្នកចូល។
            សូមប្រើ key ដែលមានស្រាប់ ឬរត់ command ម្តងទៀតជាមួយឈ្មោះ file ផ្សេង ឧទាហរណ៍{' '}
            <code>-f ~/.ssh/id_ed25519_github</code>។
          </div>

          <h2>3. បន្ថែម key ទៅ ssh-agent</h2>
          <h3>macOS</h3>
          <p>macOS ដំណើរការ agent ឱ្យអ្នករួចជាស្រេច។ បង្កើត (ឬបើក) file config របស់ SSH៖</p>
          <pre>
            <code>{`touch ~/.ssh/config
open -e ~/.ssh/config`}</code>
          </pre>
          <p>បន្ថែមបន្ទាត់ទាំងនេះ រក្សាទុក ហើយបិទកម្មវិធីកែអត្ថបទ៖</p>
          <pre>
            <code>{`Host github.com
  AddKeysToAgent yes
  UseKeychain yes
  IdentityFile ~/.ssh/id_ed25519`}</code>
          </pre>
          <p>
            <code>AddKeysToAgent</code> ដាក់ key ចូល agent នៅលើកដំបូងដែលវាត្រូវបានប្រើ{' '}
            <code>UseKeychain</code> អនុញ្ញាតឱ្យ ssh អាន passphrase ពី Keychain របស់ macOS ហើយ{' '}
            <code>IdentityFile</code> ប្រាប់ថាត្រូវប្រើ key មួយណាសម្រាប់ GitHub។ សូមលុប{' '}
            <code>UseKeychain</code> ចេញ ប្រសិនបើ key របស់អ្នកគ្មាន passphrase។ បន្ទាប់មក
            បន្ថែម key ហើយរក្សាទុក passphrase របស់វានៅក្នុង Keychain៖
          </p>
          <pre>
            <code>{`ssh-add --apple-use-keychain ~/.ssh/id_ed25519`}</code>
          </pre>
          <h3>Linux និង Git Bash នៅលើ Windows</h3>
          <p>ចាប់ផ្តើម agent មួយនៅក្នុង terminal បច្ចុប្បន្ន រួចបន្ថែម key៖</p>
          <pre>
            <code>{`eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519`}</code>
          </pre>
          <pre>
            <code>{`Agent pid 59566
Enter passphrase for /home/you/.ssh/id_ed25519:
Identity added: /home/you/.ssh/id_ed25519 (you@example.com)`}</code>
          </pre>
          <p>
            <code>ssh-agent -s</code> បោះពុម្ព shell command ដែលប្រាប់ terminal នេះថា agent
            នៅឯណា ហើយ <code>eval</code> រត់ command ទាំងនោះ។ Linux desktop ជាច្រើនចាប់ផ្តើម
            agent ដោយស្វ័យប្រវត្តិ ដូច្នេះសូមសាក <code>ssh-add</code> ជាមុនសិន។ អ្នកត្រូវការបន្ទាត់{' '}
            <code>eval</code> តែនៅពេលវារាយការណ៍ថា{' '}
            <code>Could not open a connection to your authentication agent.</code> ប៉ុណ្ណោះ។
          </p>
          <p>នៅលើគ្រប់ប្រព័ន្ធ សូមបង្ហាញបញ្ជី key ដែល agent កំពុងកាន់៖</p>
          <pre>
            <code>{`$ ssh-add -l
256 SHA256:ea+svnbf36rGutpOWATDW9EhvaPehJkaiyiWym75RDA you@example.com (ED25519)`}</code>
          </pre>

          <h2>4. ចម្លង public key ហើយបន្ថែមវាទៅ GitHub</h2>
          <p>ចម្លងខ្លឹមសារនៃ file <strong>.pub</strong> ទៅ clipboard៖</p>
          <pre>
            <code>{`# macOS
pbcopy < ~/.ssh/id_ed25519.pub

# Windows (Git Bash)
clip < ~/.ssh/id_ed25519.pub

# Linux or anywhere else: print it, then select and copy the line
cat ~/.ssh/id_ed25519.pub`}</code>
          </pre>
          <div className="doc__note">
            ចម្លងតែ file ដែលបញ្ចប់ដោយ <code>.pub</code> ប៉ុណ្ណោះ។ File ដែលគ្មាន extension
            គឺជា private key របស់អ្នក ហើយមិនត្រូវ paste នៅកន្លែងណាមួយជាដាច់ខាត។
          </div>
          <p>ឥឡូវ នៅលើ GitHub៖</p>
          <ol>
            <li>
              ចុចរូប profile របស់អ្នក ហើយបើក <strong>Settings</strong>។
            </li>
            <li>
              ជ្រើស <strong>SSH and GPG keys</strong> បន្ទាប់មក <strong>New SSH key</strong>។
            </li>
            <li>
              ដាក់ចំណងជើងដែលបញ្ជាក់ឈ្មោះកុំព្យូទ័រ ដូចជា &ldquo;Work laptop&rdquo; ហើយទុកប្រភេទ
              key ជា <strong>Authentication Key</strong>។
            </li>
            <li>
              Paste key ចូលប្រអប់ Key ហើយចុច <strong>Add SSH key</strong>។ GitHub
              អាចសុំឱ្យអ្នកបញ្ជាក់ដោយ password ឬ 2FA។
            </li>
          </ol>

          <h2>5. សាកល្បងការតភ្ជាប់</h2>
          <pre>
            <code>{`ssh -T git@github.com`}</code>
          </pre>
          <p>
            <code>-T</code> ប្រាប់ ssh កុំសុំ terminal ព្រោះ GitHub មិនផ្តល់វាទេ។ លើកដំបូង
            អ្នកនឹងឃើញសំណួរអំពី host fingerprint ដែលបានពន្យល់នៅក្នុង{' '}
            <Link to="/docs/git-what-is-ssh">Git What is SSH?</Link>។ សូមប្រៀបធៀប fingerprint
            ជាមួយតម្លៃដែល GitHub បោះពុម្ពនៅក្នុងឯកសាររបស់វា (&ldquo;GitHub&apos;s SSH key
            fingerprints&rdquo;) ហើយវាយ <code>yes</code> លុះត្រាតែវាដូចគ្នា។ បន្ទាប់មក GitHub
            ស្វាគមន៍អ្នក៖
          </p>
          <pre>
            <code>{`Hi your-username! You've successfully authenticated, but GitHub does not provide shell access.`}</code>
          </pre>
          <p>
            ការឃើញ username ផ្ទាល់ខ្លួនរបស់អ្នក មានន័យថាអ្វីៗដំណើរការល្អ។ Command
            នេះបញ្ចប់ដោយ exit status 1 ទោះបីជាជោគជ័យក៏ដោយ គ្រាន់តែដោយសារគ្មាន shell ត្រូវបានបើក
            ដូច្នេះអ្នកអាចមិនខ្វល់ពីវាបាន។
          </p>

          <h2>6. ដោះស្រាយ &ldquo;Permission denied (publickey)&rdquo;</h2>
          <p>
            Error នេះមានន័យថា GitHub មិនបានទទួលយក key ណាមួយដែល ssh បានផ្តល់ឱ្យទេ។ នៅពេលរត់ពី
            Git វាមើលទៅដូចនេះ៖
          </p>
          <pre>
            <code>{`git@github.com: Permission denied (publickey).
fatal: Could not read from remote repository.

Please make sure you have the correct access rights
and the repository exists.`}</code>
          </pre>
          <p>ពិនិត្យចំណុចទាំងនេះតាមលំដាប់៖</p>
          <ol>
            <li>
              <strong>តើ key ត្រូវបានដាក់ចូល agent ហើយឬនៅ?</strong> រត់ <code>ssh-add -l</code>។
              ប្រសិនបើវាបង្ហាញ <code>The agent has no identities.</code> សូមបន្ថែម key ម្តងទៀតដោយ{' '}
              <code>ssh-add</code> (ជំហានទី 3)។
            </li>
            <li>
              <strong>តើវាជា key ដូចគ្នានឹងអ្វីដែល GitHub មានឬទេ?</strong> រត់{' '}
              <code>ssh-keygen -lf ~/.ssh/id_ed25519.pub</code> ហើយប្រៀបធៀបតម្លៃ{' '}
              <code>SHA256:</code> ជាមួយតម្លៃដែលបង្ហាញក្បែរ key នៅក្នុង Settings &rarr; SSH and
              GPG keys។
            </li>
            <li>
              <strong>តើអ្នកកំពុងប្រើ user git ឬទេ?</strong> អាសយដ្ឋានគឺ{' '}
              <code>git@github.com</code> ជានិច្ច មិនមែន <code>your-username@github.com</code>{' '}
              ទេ។
            </li>
            <li>
              <strong>តើ remote ប្រើ SSH ឬទេ?</strong> <code>git remote get-url origin</code>{' '}
              ត្រូវតែចាប់ផ្តើមដោយ <code>git@github.com:</code>។ HTTPS URL មិនដែលប្រើ key
              របស់អ្នកទេ (មើល <Link to="/docs/github-set-remote">GitHub Set Remote</Link>)។
            </li>
            <li>
              <strong>តើសិទ្ធិ (permission) របស់ file ត្រឹមត្រូវឬទេ?</strong> ssh មិនប្រើ
              private key ដែល user ផ្សេងអាចអានបាន ហើយបង្ហាញ{' '}
              <code>UNPROTECTED PRIVATE KEY FILE!</code>។ ដោះស្រាយដោយ{' '}
              <code>chmod 600 ~/.ssh/id_ed25519</code>។
            </li>
            <li>
              <strong>នៅតែមិនបានទេ?</strong> រត់ <code>ssh -vT git@github.com</code>{' '}
              ហើយអានបន្ទាត់ដែលមាន <code>Offering public key</code>៖ វាបង្ហាញថា ssh បានសាក
              file key មួយណាខ្លះ។ ប្រសិនបើ key របស់អ្នកមិននៅក្នុងចំណោមនោះ សូមបន្ថែមបន្ទាត់{' '}
              <code>IdentityFile</code> សម្រាប់វានៅក្នុង <code>~/.ssh/config</code>។
            </li>
          </ol>

          <h2>7. សង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>គោលបំណង</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>ls -al ~/.ssh</code>
                  </td>
                  <td>រក key ដែលមានស្រាប់</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh-keygen -t ed25519 -C "you@example.com"</code>
                  </td>
                  <td>បង្កើត key pair ថ្មីជាមួយ passphrase</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh-add --apple-use-keychain ~/.ssh/id_ed25519</code>
                  </td>
                  <td>macOS៖ ដាក់ key ចូល agent ហើយរក្សាទុក passphrase ក្នុង Keychain</td>
                </tr>
                <tr>
                  <td>
                    <code>eval "$(ssh-agent -s)"</code>, <code>ssh-add</code>
                  </td>
                  <td>Linux / Git Bash៖ ចាប់ផ្តើម agent ហើយដាក់ key ចូល</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh-add -l</code>
                  </td>
                  <td>បង្ហាញបញ្ជី key ដែល agent កំពុងកាន់</td>
                </tr>
                <tr>
                  <td>
                    <code>pbcopy</code> / <code>clip</code> / <code>cat</code>
                  </td>
                  <td>ចម្លង public key សម្រាប់ GitHub</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh -T git@github.com</code>
                  </td>
                  <td>សាកល្បងការតភ្ជាប់</td>
                </tr>
                <tr>
                  <td>
                    <code>ssh -vT git@github.com</code>
                  </td>
                  <td>ស្វែងរកបញ្ហាថា key មួយណាត្រូវបានផ្តល់ឱ្យ</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Generating a new SSH key and adding it to the ssh-agent
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/connecting-to-github-with-ssh/adding-a-new-ssh-key-to-your-github-account"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Adding a new SSH key to your GitHub account
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/connecting-to-github-with-ssh/testing-your-ssh-connection"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Testing your SSH connection
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub&apos;s SSH key fingerprints
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/troubleshooting-ssh/error-permission-denied-publickey"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Error: Permission denied (publickey)
                </a>
              </li>
              <li>
                <a href="https://man.openbsd.org/ssh-keygen" target="_blank" rel="noopener noreferrer">
                  OpenSSH manual: ssh-keygen
                </a>
              </li>
              <li>
                <a href="https://man.openbsd.org/ssh-add" target="_blank" rel="noopener noreferrer">
                  OpenSSH manual: ssh-add
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-21',
    slug: 'github-set-remote',
    title: { en: 'GitHub Set Remote', km: 'កំណត់ Remote ទៅ GitHub' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A remote is a saved name for another copy of your repository. In
            this lesson you connect the local <code>hello-git</code> repository
            to the empty repository you created on GitHub, check the
            connection, switch between SSH and HTTPS, and see what upstream
            tracking means after the first push.
          </p>

          <h2>1. What a remote is</h2>
          <p>
            A remote is nothing more than a <strong>name</strong> and a{' '}
            <strong>URL</strong>, stored in your repository&apos;s{' '}
            <code>.git/config</code> file. The name saves you typing the URL
            every time. By convention the main remote is called{' '}
            <code>origin</code>; <code>git clone</code> creates it for you, but
            a repository you made with <code>git init</code> starts with no
            remotes at all, so <code>git remote -v</code> prints nothing.
          </p>
          <p>
            For each branch on a remote, Git also keeps a{' '}
            <strong>remote-tracking branch</strong> such as{' '}
            <code>origin/main</code>. It is a read-only bookmark that records
            where <code>main</code> was on GitHub the last time your computer
            talked to it.
          </p>

          <h2>2. Add the remote</h2>
          <p>
            Copy the URL from the quick setup page or the green{' '}
            <strong>Code</strong> button on GitHub, choosing SSH or HTTPS to
            match the sign-in method you set up. Then, inside the project
            folder:
          </p>
          <pre>
            <code>{`cd hello-git
git remote add origin git@github.com:your-username/hello-git.git
git remote -v`}</code>
          </pre>
          <pre>
            <code>{`origin	git@github.com:your-username/hello-git.git (fetch)
origin	git@github.com:your-username/hello-git.git (push)`}</code>
          </pre>
          <p>
            The two lines show the URL used for downloading (fetch) and for
            uploading (push); normally they are the same. Git wrote this into{' '}
            <code>.git/config</code>:
          </p>
          <pre>
            <code>{`[remote "origin"]
	url = git@github.com:your-username/hello-git.git
	fetch = +refs/heads/*:refs/remotes/origin/*`}</code>
          </pre>
          <p>
            The <code>fetch</code> line says that branches on GitHub (
            <code>refs/heads/*</code>) are stored locally as{' '}
            <code>origin/*</code>.
          </p>
          <div className="doc__note">
            <code>git remote add</code> does not contact GitHub, so a typo in
            the URL goes unnoticed until you push or fetch. To test the
            connection without changing anything, run{' '}
            <code>git ls-remote origin</code>: it lists the branches on GitHub
            (nothing yet for an empty repository) or fails with an error if
            the URL or your sign-in is wrong.
          </div>
          <p>If a remote with that name already exists, Git refuses:</p>
          <pre>
            <code>{`$ git remote add origin https://github.com/your-username/hello-git.git
error: remote origin already exists.`}</code>
          </pre>
          <p>Change the existing one with <code>set-url</code> instead (next section).</p>

          <h2>3. SSH or HTTPS URL, and switching between them</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>URL</th>
                  <th>Signs in with</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>SSH</td>
                  <td>
                    <code>git@github.com:your-username/hello-git.git</code>
                  </td>
                  <td>
                    Your SSH key (<Link to="/docs/github-add-ssh">GitHub Add SSH</Link>)
                  </td>
                </tr>
                <tr>
                  <td>HTTPS</td>
                  <td>
                    <code>https://github.com/your-username/hello-git.git</code>
                  </td>
                  <td>
                    A token, Git Credential Manager or <code>gh auth login</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Both point to the same repository. Switch at any time with{' '}
            <code>git remote set-url</code>; nothing else in your repository
            changes:
          </p>
          <pre>
            <code>{`# Switch origin to HTTPS
$ git remote set-url origin https://github.com/your-username/hello-git.git
$ git remote -v
origin	https://github.com/your-username/hello-git.git (fetch)
origin	https://github.com/your-username/hello-git.git (push)

# Switch back to SSH
$ git remote set-url origin git@github.com:your-username/hello-git.git
$ git remote get-url origin
git@github.com:your-username/hello-git.git`}</code>
          </pre>
          <p>
            Use <code>set-url</code> also when you rename the repository or
            move it to another account on GitHub. GitHub redirects old URLs
            after a rename, but updating the remote avoids surprises later.
          </p>

          <h2>4. Rename or remove a remote</h2>
          <pre>
            <code>{`# Rename origin to github
$ git remote rename origin github
$ git remote -v
github	git@github.com:your-username/hello-git.git (fetch)
github	git@github.com:your-username/hello-git.git (push)

# Remove it again
$ git remote remove github
$ git remote -v`}</code>
          </pre>
          <p>
            Renaming also renames the remote-tracking branches (
            <code>origin/main</code> becomes <code>github/main</code>) and
            updates any branch that tracked them. Removing deletes the name,
            its URL and its remote-tracking branches.
          </p>
          <div className="doc__note">
            <code>git remote remove</code> only deletes the bookmark on your
            computer. It does not delete anything on GitHub and does not touch
            your local branches or commits. You can add the remote again at any
            time.
          </div>
          <p>
            A repository can have several remotes. When you contribute to
            someone else&apos;s project, for example, <code>origin</code> is
            usually your fork and <code>upstream</code> is the original (see{' '}
            <Link to="/docs/github-fork">GitHub Fork</Link> and{' '}
            <Link to="/docs/git-remote-advanced">Git Remote Advanced</Link>).
          </p>

          <h2>5. The first push and upstream tracking</h2>
          <p>
            With <code>origin</code> in place and your sign-in working, upload{' '}
            <code>main</code>:
          </p>
          <pre>
            <code>{`git push -u origin main`}</code>
          </pre>
          <pre>
            <code>{`To github.com:your-username/hello-git.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.`}</code>
          </pre>
          <p>
            (A few progress lines such as <code>Writing objects</code> appear
            before this.) <code>-u</code> is short for{' '}
            <code>--set-upstream</code>. It tells Git that your local{' '}
            <code>main</code> is paired with <code>origin/main</code>; that
            pairing is called the branch&apos;s <strong>upstream</strong>. You
            can see it with <code>git branch -vv</code>:
          </p>
          <pre>
            <code>{`$ git branch -vv
* main 5dc2fab [origin/main] Add first version of the website`}</code>
          </pre>
          <p>
            Commit hashes in this tutorial will differ on your machine. Because
            of the upstream, plain <code>git push</code> and{' '}
            <code>git pull</code> now know where to go, and{' '}
            <code>git status</code> compares your branch with GitHub&apos;s:
          </p>
          <pre>
            <code>{`$ git status
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            Without an upstream, a bare <code>git push</code> stops and tells
            you what to type:
          </p>
          <pre>
            <code>{`fatal: The current branch main has no upstream branch.
To push the current branch and set the remote as upstream, use

    git push --set-upstream origin main`}</code>
          </pre>
          <p>
            The <code>git branch -M main</code> line from GitHub&apos;s quick
            setup renames your current branch to <code>main</code>. It does
            nothing harmful if the branch already has that name and helps when
            an older setup created <code>master</code>. Pushing in depth,
            including rejected pushes, is covered in{' '}
            <Link to="/docs/git-push-to-github">Push to GitHub</Link>.
          </p>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git remote add origin &lt;url&gt;</code>
                  </td>
                  <td>Save GitHub&apos;s URL under the name origin</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote -v</code>
                  </td>
                  <td>List remotes with their fetch and push URLs</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote get-url origin</code>
                  </td>
                  <td>Print one remote&apos;s URL</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote set-url origin &lt;url&gt;</code>
                  </td>
                  <td>Change the URL, e.g. HTTPS to SSH</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote rename origin github</code>
                  </td>
                  <td>Rename a remote and its tracking branches</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote remove github</code>
                  </td>
                  <td>Forget a remote (nothing is deleted on GitHub)</td>
                </tr>
                <tr>
                  <td>
                    <code>git ls-remote origin</code>
                  </td>
                  <td>Test the connection by listing remote branches</td>
                </tr>
                <tr>
                  <td>
                    <code>git push -u origin main</code>
                  </td>
                  <td>First push; sets origin/main as the upstream</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -vv</code>
                  </td>
                  <td>Show each branch&apos;s upstream</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-remote" target="_blank" rel="noopener noreferrer">
                  git-remote documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-push" target="_blank" rel="noopener noreferrer">
                  git-push documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Working with remotes
                </a>
              </li>
              <li>
                <a href="https://docs.github.com/en/get-started/git-basics" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Git basics
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Remote គឺជាឈ្មោះដែលបានរក្សាទុកសម្រាប់ច្បាប់ចម្លងមួយផ្សេងទៀតនៃ repository របស់អ្នក។
            ក្នុងមេរៀននេះ អ្នកនឹងភ្ជាប់ local repository <code>hello-git</code> ទៅ repository
            ទទេដែលអ្នកបានបង្កើតនៅលើ GitHub ពិនិត្យការតភ្ជាប់ ប្តូររវាង SSH និង HTTPS
            ហើយមើលថា upstream tracking មានន័យដូចម្តេចបន្ទាប់ពីការ push លើកដំបូង។
          </p>

          <h2>1. Remote ជាអ្វី</h2>
          <p>
            Remote គ្មានអ្វីក្រៅពី <strong>ឈ្មោះ</strong> មួយ និង <strong>URL</strong>{' '}
            មួយដែលរក្សាទុកនៅក្នុង file <code>.git/config</code> របស់ repository អ្នកទេ។ ឈ្មោះនោះ
            ជួយឱ្យអ្នកមិនចាំបាច់វាយ URL រាល់ដង។ តាមទម្លាប់ remote ចម្បងមានឈ្មោះថា{' '}
            <code>origin</code>។ <code>git clone</code> បង្កើតវាឱ្យអ្នក ប៉ុន្តែ repository
            ដែលអ្នកបង្កើតដោយ <code>git init</code> ចាប់ផ្តើមដោយគ្មាន remote សោះ ដូច្នេះ{' '}
            <code>git remote -v</code> មិនបង្ហាញអ្វីទាំងអស់។
          </p>
          <p>
            សម្រាប់ branch នីមួយៗនៅលើ remote Git ក៏រក្សាទុក <strong>remote-tracking branch</strong>{' '}
            មួយដូចជា <code>origin/main</code> ផងដែរ។ វាជា bookmark សម្រាប់តែអាន
            ដែលកត់ត្រាថា <code>main</code> នៅលើ GitHub ស្ថិតនៅត្រង់ណា
            នៅពេលចុងក្រោយដែលកុំព្យូទ័ររបស់អ្នកបានទំនាក់ទំនងជាមួយវា។
          </p>

          <h2>2. បន្ថែម remote</h2>
          <p>
            ចម្លង URL ពីទំព័រ quick setup ឬពីប៊ូតុង <strong>Code</strong> ពណ៌បៃតងនៅលើ GitHub
            ដោយជ្រើស SSH ឬ HTTPS ឱ្យត្រូវនឹងវិធី sign in ដែលអ្នកបានរៀបចំ។ បន្ទាប់មក នៅក្នុង folder
            របស់ project៖
          </p>
          <pre>
            <code>{`cd hello-git
git remote add origin git@github.com:your-username/hello-git.git
git remote -v`}</code>
          </pre>
          <pre>
            <code>{`origin	git@github.com:your-username/hello-git.git (fetch)
origin	git@github.com:your-username/hello-git.git (push)`}</code>
          </pre>
          <p>
            បន្ទាត់ទាំងពីរបង្ហាញ URL ដែលប្រើសម្រាប់ទាញយក (fetch) និងសម្រាប់ upload (push)។
            ជាធម្មតាវាដូចគ្នា។ Git បានសរសេរព័ត៌មាននេះចូល <code>.git/config</code>៖
          </p>
          <pre>
            <code>{`[remote "origin"]
	url = git@github.com:your-username/hello-git.git
	fetch = +refs/heads/*:refs/remotes/origin/*`}</code>
          </pre>
          <p>
            បន្ទាត់ <code>fetch</code> មានន័យថា branch នានានៅលើ GitHub (<code>refs/heads/*</code>)
            ត្រូវបានរក្សាទុកនៅ local ជា <code>origin/*</code>។
          </p>
          <div className="doc__note">
            <code>git remote add</code> មិនទាក់ទង GitHub ទេ ដូច្នេះកំហុសវាយអក្សរនៅក្នុង URL
            នឹងមិនត្រូវបានគេកត់សម្គាល់ រហូតដល់អ្នក push ឬ fetch។ ដើម្បីសាកល្បងការតភ្ជាប់ដោយមិនផ្លាស់ប្តូរអ្វី
            សូមរត់ <code>git ls-remote origin</code>៖ វាបង្ហាញបញ្ជី branch នៅលើ GitHub
            (មិនទាន់មានអ្វីទេសម្រាប់ repository ទទេ) ឬបរាជ័យជាមួយ error ប្រសិនបើ URL ឬការ sign in
            របស់អ្នកខុស។
          </div>
          <p>ប្រសិនបើ remote ដែលមានឈ្មោះនោះមានរួចហើយ Git បដិសេធ៖</p>
          <pre>
            <code>{`$ git remote add origin https://github.com/your-username/hello-git.git
error: remote origin already exists.`}</code>
          </pre>
          <p>សូមប្តូរ remote ដែលមានស្រាប់ដោយ <code>set-url</code> ជំនួសវិញ (ផ្នែកបន្ទាប់)។</p>

          <h2>3. SSH ឬ HTTPS URL និងការប្តូររវាងវា</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ប្រភេទ</th>
                  <th>URL</th>
                  <th>Sign in ដោយ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>SSH</td>
                  <td>
                    <code>git@github.com:your-username/hello-git.git</code>
                  </td>
                  <td>
                    SSH key របស់អ្នក (<Link to="/docs/github-add-ssh">GitHub Add SSH</Link>)
                  </td>
                </tr>
                <tr>
                  <td>HTTPS</td>
                  <td>
                    <code>https://github.com/your-username/hello-git.git</code>
                  </td>
                  <td>
                    Token, Git Credential Manager ឬ <code>gh auth login</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ទាំងពីរចង្អុលទៅ repository តែមួយ។ ប្តូរនៅពេលណាក៏បានដោយ{' '}
            <code>git remote set-url</code> ហើយគ្មានអ្វីផ្សេងទៀតនៅក្នុង repository
            របស់អ្នកផ្លាស់ប្តូរទេ៖
          </p>
          <pre>
            <code>{`# Switch origin to HTTPS
$ git remote set-url origin https://github.com/your-username/hello-git.git
$ git remote -v
origin	https://github.com/your-username/hello-git.git (fetch)
origin	https://github.com/your-username/hello-git.git (push)

# Switch back to SSH
$ git remote set-url origin git@github.com:your-username/hello-git.git
$ git remote get-url origin
git@github.com:your-username/hello-git.git`}</code>
          </pre>
          <p>
            ប្រើ <code>set-url</code> ផងដែរ នៅពេលអ្នកប្តូរឈ្មោះ repository ឬផ្លាស់វាទៅ account
            ផ្សេងនៅលើ GitHub។ GitHub បញ្ជូន URL ចាស់ទៅ URL ថ្មី (redirect) បន្ទាប់ពីការប្តូរឈ្មោះ
            ប៉ុន្តែការ update remote ជួយជៀសវាងការភ្ញាក់ផ្អើលនៅពេលក្រោយ។
          </p>

          <h2>4. ប្តូរឈ្មោះ ឬលុប remote</h2>
          <pre>
            <code>{`# Rename origin to github
$ git remote rename origin github
$ git remote -v
github	git@github.com:your-username/hello-git.git (fetch)
github	git@github.com:your-username/hello-git.git (push)

# Remove it again
$ git remote remove github
$ git remote -v`}</code>
          </pre>
          <p>
            ការប្តូរឈ្មោះក៏ប្តូរឈ្មោះ remote-tracking branch ដែរ (<code>origin/main</code>{' '}
            ក្លាយជា <code>github/main</code>) ហើយ update branch ណាដែល track វា។ ការលុបលុបឈ្មោះ URL
            និង remote-tracking branch របស់វា។
          </p>
          <div className="doc__note">
            <code>git remote remove</code> គ្រាន់តែលុប bookmark នៅលើកុំព្យូទ័ររបស់អ្នកប៉ុណ្ណោះ។
            វាមិនលុបអ្វីនៅលើ GitHub ទេ ហើយក៏មិនប៉ះពាល់ local branch ឬ commit របស់អ្នកដែរ។
            អ្នកអាចបន្ថែម remote នោះម្តងទៀតនៅពេលណាក៏បាន។
          </div>
          <p>
            Repository មួយអាចមាន remote ច្រើន។ ឧទាហរណ៍ នៅពេលអ្នក contribute ទៅ project
            របស់អ្នកដទៃ ជាធម្មតា <code>origin</code> គឺជា fork របស់អ្នក ហើយ{' '}
            <code>upstream</code> គឺជា repository ដើម (មើល{' '}
            <Link to="/docs/github-fork">GitHub Fork</Link> និង{' '}
            <Link to="/docs/git-remote-advanced">Git Remote Advanced</Link>)។
          </p>

          <h2>5. ការ push លើកដំបូង និង upstream tracking</h2>
          <p>
            នៅពេលមាន <code>origin</code> ហើយការ sign in របស់អ្នកដំណើរការ សូម upload{' '}
            <code>main</code>៖
          </p>
          <pre>
            <code>{`git push -u origin main`}</code>
          </pre>
          <pre>
            <code>{`To github.com:your-username/hello-git.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.`}</code>
          </pre>
          <p>
            (មានបន្ទាត់បង្ហាញដំណើរការពីរបីដូចជា <code>Writing objects</code> លេចឡើងមុននេះ)។{' '}
            <code>-u</code> គឺជាទម្រង់ខ្លីនៃ <code>--set-upstream</code>។ វាប្រាប់ Git ថា{' '}
            <code>main</code> នៅ local របស់អ្នកជាគូជាមួយ <code>origin/main</code>{' '}
            ហើយការផ្គូផ្គងនោះហៅថា <strong>upstream</strong> របស់ branch។ អ្នកអាចមើលវាដោយ{' '}
            <code>git branch -vv</code>៖
          </p>
          <pre>
            <code>{`$ git branch -vv
* main 5dc2fab [origin/main] Add first version of the website`}</code>
          </pre>
          <p>
            Commit hash នៅក្នុង tutorial នេះនឹងខុសគ្នានៅលើម៉ាស៊ីនរបស់អ្នក។ ដោយសារមាន upstream
            ឥឡូវ <code>git push</code> និង <code>git pull</code> ធម្មតាដឹងថាត្រូវទៅណា ហើយ{' '}
            <code>git status</code> ប្រៀបធៀប branch របស់អ្នកជាមួយ branch របស់ GitHub៖
          </p>
          <pre>
            <code>{`$ git status
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            បើគ្មាន upstream ទេ <code>git push</code> ទទេៗនឹងឈប់ ហើយប្រាប់អ្នកថាត្រូវវាយអ្វី៖
          </p>
          <pre>
            <code>{`fatal: The current branch main has no upstream branch.
To push the current branch and set the remote as upstream, use

    git push --set-upstream origin main`}</code>
          </pre>
          <p>
            បន្ទាត់ <code>git branch -M main</code> ពី quick setup របស់ GitHub ប្តូរឈ្មោះ branch
            បច្ចុប្បន្នរបស់អ្នកទៅជា <code>main</code>។ វាមិនបង្កគ្រោះថ្នាក់ទេ ប្រសិនបើ branch
            មានឈ្មោះនោះរួចហើយ ហើយវាមានប្រយោជន៍នៅពេលការរៀបចំចាស់បានបង្កើត <code>master</code>។
            ការ push លម្អិត រួមទាំងការ push ដែលត្រូវបានបដិសេធ ត្រូវបានពន្យល់នៅក្នុង{' '}
            <Link to="/docs/git-push-to-github">Push to GitHub</Link>។
          </p>

          <h2>6. សង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>គោលបំណង</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git remote add origin &lt;url&gt;</code>
                  </td>
                  <td>រក្សាទុក URL របស់ GitHub ក្រោមឈ្មោះ origin</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote -v</code>
                  </td>
                  <td>បង្ហាញបញ្ជី remote ជាមួយ URL សម្រាប់ fetch និង push</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote get-url origin</code>
                  </td>
                  <td>បង្ហាញ URL របស់ remote មួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote set-url origin &lt;url&gt;</code>
                  </td>
                  <td>ប្តូរ URL ឧទាហរណ៍ពី HTTPS ទៅ SSH</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote rename origin github</code>
                  </td>
                  <td>ប្តូរឈ្មោះ remote និង tracking branch របស់វា</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote remove github</code>
                  </td>
                  <td>បំភ្លេច remote មួយ (គ្មានអ្វីត្រូវបានលុបនៅលើ GitHub ទេ)</td>
                </tr>
                <tr>
                  <td>
                    <code>git ls-remote origin</code>
                  </td>
                  <td>សាកល្បងការតភ្ជាប់ដោយបង្ហាញបញ្ជី remote branch</td>
                </tr>
                <tr>
                  <td>
                    <code>git push -u origin main</code>
                  </td>
                  <td>Push លើកដំបូង ហើយកំណត់ origin/main ជា upstream</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -vv</code>
                  </td>
                  <td>បង្ហាញ upstream របស់ branch នីមួយៗ</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-remote" target="_blank" rel="noopener noreferrer">
                  git-remote documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-push" target="_blank" rel="noopener noreferrer">
                  git-push documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Working with remotes
                </a>
              </li>
              <li>
                <a href="https://docs.github.com/en/get-started/git-basics" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Git basics
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-22',
    slug: 'github-edit-code',
    title: { en: 'GitHub Edit Code', km: 'កែកូដនៅលើ GitHub' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            You do not always need your own computer to change a repository.
            GitHub lets you edit files in the browser and commit them on the
            spot. This lesson edits <code>README.md</code> on GitHub, explains
            the two ways to commit the change, introduces the github.dev editor
            and Codespaces, and shows why your local copy is now out of date.
          </p>

          <h2>1. Edit a file in the browser</h2>
          <ol>
            <li>
              Open <code>your-username/hello-git</code> on GitHub and click{' '}
              <code>README.md</code> in the file list.
            </li>
            <li>
              Click the <strong>pencil</strong> icon (&ldquo;Edit this
              file&rdquo;) at the top right of the file view. The file opens in
              an editor with <strong>Edit</strong> and{' '}
              <strong>Preview</strong> tabs.
            </li>
            <li>Add a short section at the end of the file:</li>
          </ol>
          <pre>
            <code>{`## How to view

Open index.html in your browser.`}</code>
          </pre>
          <p>
            Use the <strong>Preview</strong> tab to see the Markdown rendered
            before you commit. Other changes work the same way from the file
            list: <strong>Add file</strong> &rarr; <strong>Create new file</strong>{' '}
            (type a path such as <code>images/README.md</code> to create a
            folder too) or <strong>Upload files</strong>, and the{' '}
            <strong>&hellip;</strong> menu of a file offers{' '}
            <strong>Delete file</strong>.
          </p>
          <div className="doc__note">
            You can edit directly only in repositories where you have write
            access. In someone else&apos;s repository, GitHub offers to fork it
            first and turns your edit into a pull request (see{' '}
            <Link to="/docs/github-fork">GitHub Fork</Link>).
          </div>

          <h2>2. Commit the change</h2>
          <p>
            Click <strong>Commit changes&hellip;</strong>. A dialog opens with:
          </p>
          <ul>
            <li>
              <strong>Commit message</strong>, pre-filled with something like{' '}
              <code>Update README.md</code>. Replace it with a message that
              says why, for example <code>Add viewing instructions to README</code>.
            </li>
            <li>
              <strong>Extended description</strong>, optional: the commit body
              for longer explanations.
            </li>
            <li>A choice of where the commit goes:</li>
          </ul>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Option</th>
                  <th>What happens</th>
                  <th>Use it when</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Commit directly to the main branch</td>
                  <td>
                    The commit is added to <code>main</code> on GitHub right
                    away.
                  </td>
                  <td>Small fixes in your own project</td>
                </tr>
                <tr>
                  <td>Create a new branch for this commit and start a pull request</td>
                  <td>
                    GitHub creates a branch (it suggests a name such as{' '}
                    <code>your-username-patch-1</code>; something like{' '}
                    <code>fix/readme-typo</code> is clearer), commits there and
                    opens the pull request form.
                  </td>
                  <td>
                    Team projects, anything that should be reviewed, or when{' '}
                    <code>main</code> is protected
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            For this lesson, commit directly to <code>main</code>. A commit
            made on GitHub is a normal Git commit, exactly like one made with{' '}
            <code>git commit</code>: it has a hash, an author (your GitHub
            account) and a parent, and it appears in the history. GitHub also
            signs web commits, so they show a <strong>Verified</strong> badge.
            Branches and pull requests are covered in{' '}
            <Link to="/docs/github-branch">GitHub Branch</Link> and{' '}
            <Link to="/docs/github-send-pull-request">GitHub Send Pull Request</Link>.
          </p>

          <h2>3. github.dev: a full editor in the browser</h2>
          <p>
            For changes that touch several files, press the{' '}
            <strong>.</strong> (full stop) key while viewing the repository on
            GitHub, outside any text box. The repository opens in{' '}
            <strong>github.dev</strong>, a lightweight version of Visual Studio
            Code that runs in your browser. Replacing <code>github.com</code>{' '}
            with <code>github.dev</code> in the address bar does the same.
          </p>
          <ul>
            <li>Open, edit, search and rename files in the left-hand explorer.</li>
            <li>
              Open the <strong>Source Control</strong> view, type a commit
              message and commit: github.dev commits straight to the
              repository on GitHub, with no separate push step.
            </li>
            <li>
              Click the branch name in the bottom status bar to switch to
              another branch or create a new one.
            </li>
          </ul>
          <div className="doc__note">
            github.dev has no terminal and cannot run or build your code. Edits
            are not saved to the repository until you commit them, so commit
            before closing the tab.
          </div>

          <h2>4. Codespaces: a development computer in the cloud</h2>
          <p>
            When you need a terminal, for example to run a development server,
            install packages or run tests, use{' '}
            <strong>GitHub Codespaces</strong>. A codespace is a complete
            development environment running on a virtual machine in the cloud,
            opened in VS Code in the browser or on your desktop. Start one from
            the green <strong>Code</strong> button &rarr;{' '}
            <strong>Codespaces</strong> tab &rarr; create a codespace on{' '}
            <code>main</code>.
          </p>
          <p>
            Inside it you have a normal Linux terminal with Git already signed
            in to GitHub, so everything from the earlier lessons works:{' '}
            <code>git status</code>, <code>git add</code>,{' '}
            <code>git commit</code>, <code>git push</code>. Stop a codespace when
            you finish working and delete the ones you no longer need.
          </p>

          <h2>5. Your local copy is now behind</h2>
          <p>
            After the edit, GitHub&apos;s <code>main</code> has a commit that
            your computer does not. Git never checks the network on its own,
            so at first your laptop does not notice:
          </p>
          <pre>
            <code>{`$ git status
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            &ldquo;Up to date&rdquo; here means up to date with the last{' '}
            <code>origin/main</code> your computer saw, which is now old.
            Download the latest information and ask again:
          </p>
          <pre>
            <code>{`$ git fetch
$ git status
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            Bring that commit into your local branch before you start new work
            on the computer; otherwise your history and GitHub&apos;s will
            diverge and your next push will be rejected. The next lesson,{' '}
            <Link to="/docs/git-pull-from-github">Pull from GitHub</Link>,
            shows how.
          </p>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>How</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Edit one file</td>
                  <td>Open it on GitHub &rarr; pencil icon &rarr; Commit changes&hellip;</td>
                </tr>
                <tr>
                  <td>Commit target</td>
                  <td>Directly to <code>main</code>, or a new branch plus a pull request</td>
                </tr>
                <tr>
                  <td>Edit many files</td>
                  <td>
                    Press <strong>.</strong> to open github.dev, commit from
                    Source Control
                  </td>
                </tr>
                <tr>
                  <td>Need a terminal</td>
                  <td>Code &rarr; Codespaces &rarr; create a codespace</td>
                </tr>
                <tr>
                  <td>Update your computer afterwards</td>
                  <td>
                    <code>git fetch</code>, <code>git status</code>, then{' '}
                    <code>git pull</code>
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
                  href="https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Editing files
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/codespaces/the-githubdev-web-based-editor"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: The github.dev web-based editor
                </a>
              </li>
              <li>
                <a href="https://docs.github.com/en/codespaces" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Codespaces
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-fetch" target="_blank" rel="noopener noreferrer">
                  git-fetch documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            អ្នកមិនចាំបាច់ប្រើកុំព្យូទ័រផ្ទាល់ខ្លួនជានិច្ចដើម្បីកែ repository ទេ។ GitHub
            អនុញ្ញាតឱ្យអ្នកកែ file នៅក្នុង browser ហើយ commit វាភ្លាមៗ។ មេរៀននេះកែ{' '}
            <code>README.md</code> នៅលើ GitHub ពន្យល់វិធីពីរយ៉ាងក្នុងការ commit ការផ្លាស់ប្តូរ
            ណែនាំកម្មវិធីកែកូដ github.dev និង Codespaces ហើយបង្ហាញថាហេតុអ្វីច្បាប់ចម្លងនៅ local
            របស់អ្នកឥឡូវហួសសម័យ។
          </p>

          <h2>1. កែ file នៅក្នុង browser</h2>
          <ol>
            <li>
              បើក <code>your-username/hello-git</code> នៅលើ GitHub ហើយចុច{' '}
              <code>README.md</code> នៅក្នុងបញ្ជី file។
            </li>
            <li>
              ចុចរូប <strong>ខ្មៅដៃ</strong> (&ldquo;Edit this file&rdquo;)
              នៅជ្រុងខាងលើស្តាំនៃផ្ទាំងបង្ហាញ file។ File នោះបើកក្នុងកម្មវិធីកែដែលមាន tab{' '}
              <strong>Edit</strong> និង <strong>Preview</strong>។
            </li>
            <li>បន្ថែមផ្នែកខ្លីមួយនៅចុង file៖</li>
          </ol>
          <pre>
            <code>{`## How to view

Open index.html in your browser.`}</code>
          </pre>
          <p>
            ប្រើ tab <strong>Preview</strong> ដើម្បីមើល Markdown ដែលបង្ហាញជាទម្រង់ មុនពេល
            commit។ ការផ្លាស់ប្តូរផ្សេងទៀតធ្វើដូចគ្នាពីបញ្ជី file៖ <strong>Add file</strong>{' '}
            &rarr; <strong>Create new file</strong> (វាយផ្លូវដូចជា <code>images/README.md</code>{' '}
            ដើម្បីបង្កើត folder ផងដែរ) ឬ <strong>Upload files</strong> ហើយម៉ឺនុយ{' '}
            <strong>&hellip;</strong> របស់ file មានជម្រើស <strong>Delete file</strong>។
          </p>
          <div className="doc__note">
            អ្នកអាចកែដោយផ្ទាល់បាន តែនៅក្នុង repository ដែលអ្នកមានសិទ្ធិសរសេរ (write access)
            ប៉ុណ្ណោះ។ នៅក្នុង repository របស់អ្នកដទៃ GitHub ស្នើឱ្យ fork វាជាមុនសិន
            ហើយប្តូរការកែរបស់អ្នកទៅជា pull request (មើល{' '}
            <Link to="/docs/github-fork">GitHub Fork</Link>)។
          </div>

          <h2>2. Commit ការផ្លាស់ប្តូរ</h2>
          <p>
            ចុច <strong>Commit changes&hellip;</strong>។ ប្រអប់មួយបើកឡើងដែលមាន៖
          </p>
          <ul>
            <li>
              <strong>Commit message</strong> ដែលបានបំពេញជាមុនដោយអ្វីមួយដូចជា{' '}
              <code>Update README.md</code>។ សូមជំនួសវាដោយសារដែលប្រាប់ពីមូលហេតុ ឧទាហរណ៍{' '}
              <code>Add viewing instructions to README</code>។
            </li>
            <li>
              <strong>Extended description</strong> ជាជម្រើស៖ ផ្នែក body របស់ commit
              សម្រាប់ការពន្យល់វែងជាងនេះ។
            </li>
            <li>ជម្រើសថា commit នឹងទៅកន្លែងណា៖</li>
          </ul>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ជម្រើស</th>
                  <th>អ្វីដែលកើតឡើង</th>
                  <th>ប្រើនៅពេល</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Commit directly to the main branch</td>
                  <td>Commit ត្រូវបានបន្ថែមទៅ <code>main</code> នៅលើ GitHub ភ្លាមៗ។</td>
                  <td>ការកែតូចៗនៅក្នុង project ផ្ទាល់ខ្លួនរបស់អ្នក</td>
                </tr>
                <tr>
                  <td>Create a new branch for this commit and start a pull request</td>
                  <td>
                    GitHub បង្កើត branch មួយ (វាស្នើឈ្មោះដូចជា{' '}
                    <code>your-username-patch-1</code> ប៉ុន្តែឈ្មោះដូចជា{' '}
                    <code>fix/readme-typo</code> ច្បាស់ជាង) commit នៅទីនោះ ហើយបើកទម្រង់ pull
                    request។
                  </td>
                  <td>
                    Project ជាក្រុម អ្វីៗដែលគួរត្រូវបាន review ឬនៅពេល <code>main</code>{' '}
                    ត្រូវបានការពារ (protected)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            សម្រាប់មេរៀននេះ សូម commit ដោយផ្ទាល់ទៅ <code>main</code>។ Commit ដែលធ្វើនៅលើ
            GitHub គឺជា Git commit ធម្មតា ដូចគ្នាបេះបិទនឹង commit ដែលធ្វើដោយ{' '}
            <code>git commit</code>៖ វាមាន hash អ្នកនិពន្ធ (account GitHub របស់អ្នក) និង parent
            ហើយវាលេចឡើងនៅក្នុង history។ GitHub ក៏ sign commit ដែលធ្វើនៅលើ web ផងដែរ
            ដូច្នេះវាបង្ហាញស្លាក <strong>Verified</strong>។ Branch និង pull request
            ត្រូវបានពន្យល់នៅក្នុង <Link to="/docs/github-branch">GitHub Branch</Link> និង{' '}
            <Link to="/docs/github-send-pull-request">GitHub Send Pull Request</Link>។
          </p>

          <h2>3. github.dev៖ កម្មវិធីកែកូដពេញលេញនៅក្នុង browser</h2>
          <p>
            សម្រាប់ការផ្លាស់ប្តូរដែលប៉ះពាល់ file ច្រើន សូមចុចគ្រាប់ចុច <strong>.</strong> (ចំណុច)
            ខណៈពេលកំពុងមើល repository នៅលើ GitHub ដោយមិននៅក្នុងប្រអប់អត្ថបទណាមួយ។ Repository
            នឹងបើកនៅក្នុង <strong>github.dev</strong> ដែលជាកំណែស្រាលនៃ Visual Studio Code
            ដំណើរការនៅក្នុង browser របស់អ្នក។ ការជំនួស <code>github.com</code> ដោយ{' '}
            <code>github.dev</code> នៅក្នុងរបារអាសយដ្ឋានក៏ធ្វើដូចគ្នាដែរ។
          </p>
          <ul>
            <li>បើក កែ ស្វែងរក និងប្តូរឈ្មោះ file នៅក្នុង explorer ខាងឆ្វេង។</li>
            <li>
              បើកផ្ទាំង <strong>Source Control</strong> វាយ commit message ហើយ commit៖
              github.dev commit ដោយផ្ទាល់ទៅ repository នៅលើ GitHub
              ដោយមិនចាំបាច់មានជំហាន push ដាច់ដោយឡែកទេ។
            </li>
            <li>
              ចុចឈ្មោះ branch នៅក្នុងរបារស្ថានភាពខាងក្រោម ដើម្បីប្តូរទៅ branch ផ្សេង
              ឬបង្កើត branch ថ្មី។
            </li>
          </ul>
          <div className="doc__note">
            github.dev គ្មាន terminal ទេ ហើយមិនអាចដំណើរការ ឬ build កូដរបស់អ្នកបានទេ។
            ការកែមិនត្រូវបានរក្សាទុកទៅក្នុង repository ទេ រហូតដល់អ្នក commit វា ដូច្នេះសូម commit
            មុនពេលបិទ tab។
          </div>

          <h2>4. Codespaces៖ កុំព្យូទ័រសម្រាប់អភិវឌ្ឍនៅលើ cloud</h2>
          <p>
            នៅពេលអ្នកត្រូវការ terminal ឧទាហរណ៍ដើម្បីដំណើរការ development server ដំឡើង package
            ឬរត់ test សូមប្រើ <strong>GitHub Codespaces</strong>។ Codespace
            គឺជាបរិស្ថានអភិវឌ្ឍពេញលេញមួយដែលដំណើរការលើ virtual machine នៅលើ cloud
            ហើយបើកក្នុង VS Code នៅក្នុង browser ឬនៅលើ desktop របស់អ្នក។ ចាប់ផ្តើមមួយពីប៊ូតុង{' '}
            <strong>Code</strong> ពណ៌បៃតង &rarr; tab <strong>Codespaces</strong> &rarr;
            បង្កើត codespace នៅលើ <code>main</code>។
          </p>
          <p>
            នៅខាងក្នុងវា អ្នកមាន Linux terminal ធម្មតាមួយ ដែល Git បាន sign in ទៅ GitHub
            រួចជាស្រេច ដូច្នេះអ្វីៗទាំងអស់ពីមេរៀនមុនៗដំណើរការ៖ <code>git status</code>,{' '}
            <code>git add</code>, <code>git commit</code>, <code>git push</code>។ សូមបញ្ឈប់
            codespace នៅពេលអ្នកធ្វើការរួច ហើយលុបវាចោលនៅពេលលែងត្រូវការ។
          </p>

          <h2>5. ច្បាប់ចម្លងនៅ local របស់អ្នកឥឡូវនៅពីក្រោយ</h2>
          <p>
            បន្ទាប់ពីការកែ <code>main</code> របស់ GitHub មាន commit មួយដែលកុំព្យូទ័ររបស់អ្នកមិនមាន។
            Git មិនដែលពិនិត្យ network ដោយខ្លួនឯងទេ ដូច្នេះដំបូង laptop របស់អ្នកមិនដឹងទេ៖
          </p>
          <pre>
            <code>{`$ git status
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            &ldquo;Up to date&rdquo; នៅទីនេះមានន័យថាទាន់សម័យជាមួយ <code>origin/main</code>{' '}
            ចុងក្រោយដែលកុំព្យូទ័ររបស់អ្នកបានឃើញ ដែលឥឡូវចាស់ហើយ។ សូមទាញយកព័ត៌មានថ្មីបំផុត
            ហើយសួរម្តងទៀត៖
          </p>
          <pre>
            <code>{`$ git fetch
$ git status
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            សូមនាំ commit នោះចូលទៅក្នុង local branch របស់អ្នក មុនពេលចាប់ផ្តើមការងារថ្មីនៅលើកុំព្យូទ័រ
            បើមិនដូច្នោះទេ history របស់អ្នក និងរបស់ GitHub នឹងបែកផ្លូវគ្នា (diverge)
            ហើយការ push បន្ទាប់របស់អ្នកនឹងត្រូវបានបដិសេធ។ មេរៀនបន្ទាប់{' '}
            <Link to="/docs/git-pull-from-github">Pull from GitHub</Link> បង្ហាញពីរបៀប។
          </p>

          <h2>6. សង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ការងារ</th>
                  <th>របៀប</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>កែ file មួយ</td>
                  <td>បើកវានៅលើ GitHub &rarr; រូបខ្មៅដៃ &rarr; Commit changes&hellip;</td>
                </tr>
                <tr>
                  <td>គោលដៅ commit</td>
                  <td>ដោយផ្ទាល់ទៅ <code>main</code> ឬ branch ថ្មីមួយ រួមជាមួយ pull request</td>
                </tr>
                <tr>
                  <td>កែ file ច្រើន</td>
                  <td>
                    ចុច <strong>.</strong> ដើម្បីបើក github.dev ហើយ commit ពី Source Control
                  </td>
                </tr>
                <tr>
                  <td>ត្រូវការ terminal</td>
                  <td>Code &rarr; Codespaces &rarr; បង្កើត codespace</td>
                </tr>
                <tr>
                  <td>Update កុំព្យូទ័ររបស់អ្នកបន្ទាប់មក</td>
                  <td>
                    <code>git fetch</code>, <code>git status</code> រួច <code>git pull</code>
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
                  href="https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Editing files
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/codespaces/the-githubdev-web-based-editor"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: The github.dev web-based editor
                </a>
              </li>
              <li>
                <a href="https://docs.github.com/en/codespaces" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Codespaces
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-fetch" target="_blank" rel="noopener noreferrer">
                  git-fetch documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-23',
    slug: 'git-pull-from-github',
    title: { en: 'Pull from GitHub', km: 'Pull ពី GitHub' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            When GitHub has commits that your computer does not, because you
            edited on GitHub, worked on another machine or a teammate pushed,
            you bring them down with <code>git fetch</code> and{' '}
            <code>git pull</code>. This lesson shows how to look before you
            update, what <code>git pull</code> really does, and how to answer
            Git when your history and GitHub&apos;s have diverged.
          </p>

          <h2>1. Fetch vs pull</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>What it does</th>
                  <th>Changes your files?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git fetch</code>
                  </td>
                  <td>
                    Downloads new commits and moves the remote-tracking branches
                    such as <code>origin/main</code>.
                  </td>
                  <td>No. Safe to run at any time.</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull</code>
                  </td>
                  <td>
                    Runs <code>git fetch</code>, then integrates{' '}
                    <code>origin/main</code> into your current branch (by
                    fast-forward, merge or rebase).
                  </td>
                  <td>Yes. Your branch and working files are updated.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Think of fetch as &ldquo;check the post&rdquo; and pull as
            &ldquo;check the post and file the letters&rdquo;. Fetching first
            lets you see what is coming before anything changes.
          </p>

          <h2>2. Fetch and inspect what changed</h2>
          <p>
            In the previous lesson you added viewing instructions to{' '}
            <code>README.md</code> on GitHub. Fetch them:
          </p>
          <pre>
            <code>{`$ git fetch origin
From github.com:your-username/hello-git
   370b5d8..3e5bce3  main       -> origin/main`}</code>
          </pre>
          <p>
            The last line says that <code>origin/main</code> moved from{' '}
            <code>370b5d8</code> to <code>3e5bce3</code> (your hashes will
            differ). If <code>git fetch</code> prints nothing, there was nothing
            new. Now <code>git status</code> knows you are behind:
          </p>
          <pre>
            <code>{`$ git status
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean`}</code>
          </pre>
          <p>Look at the incoming commits and the exact line changes:</p>
          <pre>
            <code>{`# Commits on GitHub that you do not have yet
$ git log --oneline main..origin/main
3e5bce3 Add viewing instructions to README

# The changes those commits would bring
$ git diff main origin/main
diff --git a/README.md b/README.md
index 6c69f94..d83539f 100644
--- a/README.md
+++ b/README.md
@@ -1,3 +1,7 @@
 # hello-git
 
 A tiny website.
+
+## How to view
+
+Open index.html in your browser.`}</code>
          </pre>
          <p>
            <code>A..B</code> means &ldquo;commits reachable from B but not
            from A&rdquo;. Turned around, <code>git log --oneline origin/main..main</code>{' '}
            lists your local commits that GitHub does not have yet.
          </p>

          <h2>3. Bring the changes in</h2>
          <p>
            You have fetched, so you can integrate <code>origin/main</code>{' '}
            yourself:
          </p>
          <pre>
            <code>{`$ git merge origin/main
Updating 370b5d8..3e5bce3
Fast-forward
 README.md | 4 ++++
 1 file changed, 4 insertions(+)`}</code>
          </pre>
          <p>
            <strong>Fast-forward</strong> means you had no new commits of your
            own, so Git simply moved <code>main</code> forward to GitHub&apos;s
            commit. No merge commit is needed. <code>git pull</code> does fetch
            and integrate in one step. Suppose another change, a heading
            colour in <code>style.css</code>, has been pushed to GitHub in the
            meantime:
          </p>
          <pre>
            <code>{`$ git pull
From github.com:your-username/hello-git
   3e5bce3..7a16840  main       -> origin/main
Updating 3e5bce3..7a16840
Fast-forward
 style.css | 1 +
 1 file changed, 1 insertion(+)`}</code>
          </pre>
          <p>
            Because <code>main</code> has an upstream (set by{' '}
            <code>git push -u</code>), plain <code>git pull</code> knows to use{' '}
            <code>origin main</code>. The safest everyday form is{' '}
            <code>git pull --ff-only</code>: it updates only when a
            fast-forward is possible and otherwise stops without changing
            anything.
          </p>
          <div className="doc__note">
            Commit or stash your work before pulling. If uncommitted edits
            touch a file that the pull changes, Git refuses rather than
            overwrite them:
            <pre>
              <code>{`error: Your local changes to the following files would be overwritten by merge:
	index.html
Please commit your changes or stash them before you merge.
Aborting`}</code>
            </pre>
            See <Link to="/docs/git-stash">Git Stash</Link> for putting work
            aside temporarily.
          </div>

          <h2>4. When the histories diverge</h2>
          <p>
            Now suppose you committed &ldquo;Add welcome paragraph&rdquo; on
            your computer while a license section was added to the README on
            GitHub. Each side has a commit the other lacks:
          </p>
          <pre>
            <code>{`$ git fetch
$ git status
On branch main
Your branch and 'origin/main' have diverged,
and have 1 and 1 different commits each, respectively.
  (use "git pull" if you want to integrate the remote branch with yours)`}</code>
          </pre>
          <p>
            A fast-forward is impossible. If you have not told Git how to
            combine the two lines of history, <code>git pull</code> stops and
            asks:
          </p>
          <pre>
            <code>{`$ git pull
hint: You have divergent branches and need to specify how to reconcile them.
hint: You can do so by running one of the following commands sometime before
hint: your next pull:
hint:
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
hint:
hint: You can replace "git config" with "git config --global" to set a default
hint: preference for all repositories. You can also pass --rebase, --no-rebase,
hint: or --ff-only on the command line to override the configured default per
hint: invocation.
fatal: Need to specify how to reconcile divergent branches.`}</code>
          </pre>
          <p>Nothing has been changed yet. Pick one of the three answers:</p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Choice</th>
                  <th>Set once</th>
                  <th>Or per pull</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Merge</td>
                  <td>
                    <code>git config --global pull.rebase false</code>
                  </td>
                  <td>
                    <code>git pull --no-rebase</code>
                  </td>
                  <td>
                    Creates a merge commit joining both lines. History shows
                    exactly what happened; no commit is rewritten.
                  </td>
                </tr>
                <tr>
                  <td>Rebase</td>
                  <td>
                    <code>git config --global pull.rebase true</code>
                  </td>
                  <td>
                    <code>git pull --rebase</code>
                  </td>
                  <td>
                    Replays your unpushed commits on top of GitHub&apos;s.
                    History stays a straight line; your replayed commits get
                    new hashes.
                  </td>
                </tr>
                <tr>
                  <td>Fast-forward only</td>
                  <td>
                    <code>git config --global pull.ff only</code>
                  </td>
                  <td>
                    <code>git pull --ff-only</code>
                  </td>
                  <td>
                    Refuses to combine diverged histories, so you decide each
                    time with <code>--rebase</code> or <code>--no-rebase</code>.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            If you are unsure, start with <code>pull.rebase false</code>{' '}
            (merge), which never rewrites anything. With merge, Git opens your
            editor with a ready-made message; save and close it to accept:
          </p>
          <pre>
            <code>{`$ git pull --no-rebase
Merge made by the 'ort' strategy.
 README.md | 4 ++++
 1 file changed, 4 insertions(+)

$ git log --oneline --graph
*   986362d Merge branch 'main' of github.com:your-username/hello-git
|\\
| * ad4ab47 Add license section to README
* | bb006be Add welcome paragraph
|/
* 7a16840 Color the main heading
* 3e5bce3 Add viewing instructions to README
* 370b5d8 Add first version of the website`}</code>
          </pre>
          <p>The same situation resolved with rebase instead:</p>
          <pre>
            <code>{`$ git pull --rebase
Successfully rebased and updated refs/heads/main.

$ git log --oneline --graph
* a18602d Add welcome paragraph
* ad4ab47 Add license section to README
* 7a16840 Color the main heading
* 3e5bce3 Add viewing instructions to README
* 370b5d8 Add first version of the website`}</code>
          </pre>
          <div className="doc__note">
            Rebasing rewrites commits. Pulling with rebase is safe for local
            commits you have not pushed yet, but never rebase commits that
            other people already have (see{' '}
            <Link to="/docs/git-rebase">Git Rebase</Link>). If both sides
            changed the same lines, Git stops with a conflict; fix it as shown
            in <Link to="/docs/git-merge-conflicts">Git Merge Conflicts</Link>,
            or back out with <code>git merge --abort</code> or{' '}
            <code>git rebase --abort</code>.
          </div>
          <p>
            After either choice, your branch contains both changes and is ahead
            of GitHub; publish the result with <code>git push</code> (see{' '}
            <Link to="/docs/git-push-to-github">Push to GitHub</Link>).
          </p>

          <h2>5. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git fetch origin</code>
                  </td>
                  <td>Download new commits; update origin/main only</td>
                </tr>
                <tr>
                  <td>
                    <code>git status</code>
                  </td>
                  <td>Ahead, behind or diverged (as of the last fetch)</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline main..origin/main</code>
                  </td>
                  <td>Commits you are about to receive</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff main origin/main</code>
                  </td>
                  <td>Line changes you are about to receive</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge origin/main</code>
                  </td>
                  <td>Integrate what you fetched</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull</code>
                  </td>
                  <td>Fetch and integrate in one step</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull --ff-only</code>
                  </td>
                  <td>Update only if no merge or rebase is needed</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull --no-rebase</code> / <code>--rebase</code>
                  </td>
                  <td>Combine diverged histories by merge / by rebase</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global pull.rebase false</code>
                  </td>
                  <td>Choose the default answer once</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-fetch" target="_blank" rel="noopener noreferrer">
                  git-fetch documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-pull" target="_blank" rel="noopener noreferrer">
                  git-pull documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-merge" target="_blank" rel="noopener noreferrer">
                  git-merge documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/gitrevisions" target="_blank" rel="noopener noreferrer">
                  gitrevisions: specifying ranges such as A..B
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Working with remotes
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            នៅពេល GitHub មាន commit ដែលកុំព្យូទ័ររបស់អ្នកមិនមាន ដោយសារអ្នកបានកែនៅលើ GitHub
            បានធ្វើការលើម៉ាស៊ីនផ្សេង ឬមិត្តរួមក្រុមបាន push អ្នកទាញវាមកដោយ{' '}
            <code>git fetch</code> និង <code>git pull</code>។ មេរៀននេះបង្ហាញពីរបៀបពិនិត្យមើលមុនពេល
            update អ្វីដែល <code>git pull</code> ធ្វើពិតប្រាកដ និងរបៀបឆ្លើយ Git នៅពេល history
            របស់អ្នក និងរបស់ GitHub បានបែកផ្លូវគ្នា (diverged)។
          </p>

          <h2>1. Fetch ធៀបនឹង pull</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>អ្វីដែលវាធ្វើ</th>
                  <th>ផ្លាស់ប្តូរ file របស់អ្នកឬទេ?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git fetch</code>
                  </td>
                  <td>
                    ទាញយក commit ថ្មីៗ ហើយរំកិល remote-tracking branch ដូចជា{' '}
                    <code>origin/main</code>។
                  </td>
                  <td>ទេ។ អាចរត់បានដោយសុវត្ថិភាពគ្រប់ពេល។</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull</code>
                  </td>
                  <td>
                    រត់ <code>git fetch</code> រួចបញ្ចូល <code>origin/main</code> ទៅក្នុង branch
                    បច្ចុប្បន្នរបស់អ្នក (ដោយ fast-forward, merge ឬ rebase)។
                  </td>
                  <td>ផ្លាស់ប្តូរ។ Branch និង working file របស់អ្នកត្រូវបាន update។</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            សូមគិតថា fetch ជា &ldquo;ពិនិត្យប្រអប់សំបុត្រ&rdquo; ហើយ pull ជា
            &ldquo;ពិនិត្យប្រអប់សំបុត្រ ហើយរៀបចំសំបុត្រចូលឯកសារ&rdquo;។ ការ fetch ជាមុន
            អនុញ្ញាតឱ្យអ្នកមើលឃើញអ្វីដែលនឹងមកដល់ មុនពេលអ្វីមួយផ្លាស់ប្តូរ។
          </p>

          <h2>2. Fetch ហើយពិនិត្យមើលអ្វីដែលបានផ្លាស់ប្តូរ</h2>
          <p>
            នៅក្នុងមេរៀនមុន អ្នកបានបន្ថែមការណែនាំអំពីរបៀបមើលទៅក្នុង <code>README.md</code>{' '}
            នៅលើ GitHub។ សូម fetch វា៖
          </p>
          <pre>
            <code>{`$ git fetch origin
From github.com:your-username/hello-git
   370b5d8..3e5bce3  main       -> origin/main`}</code>
          </pre>
          <p>
            បន្ទាត់ចុងក្រោយប្រាប់ថា <code>origin/main</code> បានរំកិលពី <code>370b5d8</code>{' '}
            ទៅ <code>3e5bce3</code> (hash របស់អ្នកនឹងខុសពីនេះ)។ ប្រសិនបើ <code>git fetch</code>{' '}
            មិនបង្ហាញអ្វីទេ មានន័យថាគ្មានអ្វីថ្មីទេ។ ឥឡូវ <code>git status</code>{' '}
            ដឹងថាអ្នកនៅពីក្រោយ៖
          </p>
          <pre>
            <code>{`$ git status
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean`}</code>
          </pre>
          <p>មើល commit ដែលកំពុងមកដល់ និងការផ្លាស់ប្តូរបន្ទាត់ពិតប្រាកដ៖</p>
          <pre>
            <code>{`# Commits on GitHub that you do not have yet
$ git log --oneline main..origin/main
3e5bce3 Add viewing instructions to README

# The changes those commits would bring
$ git diff main origin/main
diff --git a/README.md b/README.md
index 6c69f94..d83539f 100644
--- a/README.md
+++ b/README.md
@@ -1,3 +1,7 @@
 # hello-git
 
 A tiny website.
+
+## How to view
+
+Open index.html in your browser.`}</code>
          </pre>
          <p>
            <code>A..B</code> មានន័យថា &ldquo;commit ដែលអាចទៅដល់ពី B ប៉ុន្តែមិនមែនពី
            A&rdquo;។ បើបញ្ច្រាសវិញ <code>git log --oneline origin/main..main</code>{' '}
            បង្ហាញ local commit របស់អ្នកដែល GitHub មិនទាន់មាន។
          </p>

          <h2>3. នាំការផ្លាស់ប្តូរចូល</h2>
          <p>អ្នកបាន fetch រួចហើយ ដូច្នេះអ្នកអាចបញ្ចូល <code>origin/main</code> ដោយខ្លួនឯង៖</p>
          <pre>
            <code>{`$ git merge origin/main
Updating 370b5d8..3e5bce3
Fast-forward
 README.md | 4 ++++
 1 file changed, 4 insertions(+)`}</code>
          </pre>
          <p>
            <strong>Fast-forward</strong> មានន័យថាអ្នកមិនមាន commit ថ្មីផ្ទាល់ខ្លួនទេ ដូច្នេះ
            Git គ្រាន់តែរំកិល <code>main</code> ទៅមុខដល់ commit របស់ GitHub។ មិនចាំបាច់មាន merge
            commit ទេ។ <code>git pull</code> ធ្វើ fetch និងបញ្ចូលក្នុងជំហានតែមួយ។ ឧបមាថា
            ការផ្លាស់ប្តូរមួយទៀត គឺពណ៌ចំណងជើងនៅក្នុង <code>style.css</code> ត្រូវបាន push ទៅ
            GitHub ក្នុងពេលនេះ៖
          </p>
          <pre>
            <code>{`$ git pull
From github.com:your-username/hello-git
   3e5bce3..7a16840  main       -> origin/main
Updating 3e5bce3..7a16840
Fast-forward
 style.css | 1 +
 1 file changed, 1 insertion(+)`}</code>
          </pre>
          <p>
            ដោយសារ <code>main</code> មាន upstream (កំណត់ដោយ <code>git push -u</code>){' '}
            <code>git pull</code> ធម្មតាដឹងថាត្រូវប្រើ <code>origin main</code>។
            ទម្រង់ដែលមានសុវត្ថិភាពបំផុតសម្រាប់ប្រើប្រចាំថ្ងៃគឺ <code>git pull --ff-only</code>៖
            វា update តែនៅពេលអាច fast-forward បាន ហើយបើមិនដូច្នោះទេ វាឈប់ដោយមិនផ្លាស់ប្តូរអ្វីឡើយ។
          </p>
          <div className="doc__note">
            សូម commit ឬ stash ការងាររបស់អ្នក មុនពេល pull។ ប្រសិនបើការកែដែលមិនទាន់ commit
            ប៉ះពាល់ file ដែលការ pull ផ្លាស់ប្តូរ Git នឹងបដិសេធ ជាជាងសរសេរជាន់វា៖
            <pre>
              <code>{`error: Your local changes to the following files would be overwritten by merge:
	index.html
Please commit your changes or stash them before you merge.
Aborting`}</code>
            </pre>
            មើល <Link to="/docs/git-stash">Git Stash</Link> សម្រាប់ការទុកការងារមួយឡែកជាបណ្តោះអាសន្ន។
          </div>

          <h2>4. នៅពេល history បែកផ្លូវគ្នា</h2>
          <p>
            ឥឡូវឧបមាថា អ្នកបាន commit &ldquo;Add welcome paragraph&rdquo; នៅលើកុំព្យូទ័ររបស់អ្នក
            ខណៈពេលដែលផ្នែក license ត្រូវបានបន្ថែមទៅ README នៅលើ GitHub។ ភាគីនីមួយៗមាន commit
            ដែលភាគីម្ខាងទៀតគ្មាន៖
          </p>
          <pre>
            <code>{`$ git fetch
$ git status
On branch main
Your branch and 'origin/main' have diverged,
and have 1 and 1 different commits each, respectively.
  (use "git pull" if you want to integrate the remote branch with yours)`}</code>
          </pre>
          <p>
            Fast-forward មិនអាចធ្វើបានទេ។ ប្រសិនបើអ្នកមិនទាន់ប្រាប់ Git ពីរបៀបបញ្ចូល history
            ទាំងពីរខ្សែទេ <code>git pull</code> នឹងឈប់ ហើយសួរ៖
          </p>
          <pre>
            <code>{`$ git pull
hint: You have divergent branches and need to specify how to reconcile them.
hint: You can do so by running one of the following commands sometime before
hint: your next pull:
hint:
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
hint:
hint: You can replace "git config" with "git config --global" to set a default
hint: preference for all repositories. You can also pass --rebase, --no-rebase,
hint: or --ff-only on the command line to override the configured default per
hint: invocation.
fatal: Need to specify how to reconcile divergent branches.`}</code>
          </pre>
          <p>មិនទាន់មានអ្វីត្រូវបានផ្លាស់ប្តូរទេ។ សូមជ្រើសចម្លើយមួយក្នុងចំណោមចម្លើយទាំងបី៖</p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ជម្រើស</th>
                  <th>កំណត់តែម្តង</th>
                  <th>ឬរាល់ពេល pull</th>
                  <th>លទ្ធផល</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Merge</td>
                  <td>
                    <code>git config --global pull.rebase false</code>
                  </td>
                  <td>
                    <code>git pull --no-rebase</code>
                  </td>
                  <td>
                    បង្កើត merge commit ដែលភ្ជាប់ខ្សែទាំងពីរ។ History បង្ហាញអ្វីដែលបានកើតឡើងពិតប្រាកដ
                    ហើយគ្មាន commit ណាត្រូវបានសរសេរឡើងវិញទេ។
                  </td>
                </tr>
                <tr>
                  <td>Rebase</td>
                  <td>
                    <code>git config --global pull.rebase true</code>
                  </td>
                  <td>
                    <code>git pull --rebase</code>
                  </td>
                  <td>
                    ចាក់ commit ដែលមិនទាន់ push របស់អ្នកឡើងវិញនៅលើ commit របស់ GitHub។ History
                    នៅតែជាបន្ទាត់ត្រង់ ហើយ commit ដែលបានចាក់ឡើងវិញរបស់អ្នកទទួលបាន hash ថ្មី។
                  </td>
                </tr>
                <tr>
                  <td>Fast-forward តែប៉ុណ្ណោះ</td>
                  <td>
                    <code>git config --global pull.ff only</code>
                  </td>
                  <td>
                    <code>git pull --ff-only</code>
                  </td>
                  <td>
                    បដិសេធមិនបញ្ចូល history ដែលបែកផ្លូវគ្នា ដូច្នេះអ្នកសម្រេចចិត្តរាល់ដងដោយ{' '}
                    <code>--rebase</code> ឬ <code>--no-rebase</code>។
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ប្រសិនបើអ្នកមិនប្រាកដ សូមចាប់ផ្តើមជាមួយ <code>pull.rebase false</code> (merge)
            ដែលមិនដែលសរសេរអ្វីឡើងវិញទេ។ ជាមួយ merge Git បើកកម្មវិធីកែអត្ថបទរបស់អ្នក
            ជាមួយសារដែលបានរៀបចំរួច។ រក្សាទុក ហើយបិទវាដើម្បីទទួលយក៖
          </p>
          <pre>
            <code>{`$ git pull --no-rebase
Merge made by the 'ort' strategy.
 README.md | 4 ++++
 1 file changed, 4 insertions(+)

$ git log --oneline --graph
*   986362d Merge branch 'main' of github.com:your-username/hello-git
|\\
| * ad4ab47 Add license section to README
* | bb006be Add welcome paragraph
|/
* 7a16840 Color the main heading
* 3e5bce3 Add viewing instructions to README
* 370b5d8 Add first version of the website`}</code>
          </pre>
          <p>ស្ថានភាពដដែល ដែលដោះស្រាយដោយ rebase ជំនួសវិញ៖</p>
          <pre>
            <code>{`$ git pull --rebase
Successfully rebased and updated refs/heads/main.

$ git log --oneline --graph
* a18602d Add welcome paragraph
* ad4ab47 Add license section to README
* 7a16840 Color the main heading
* 3e5bce3 Add viewing instructions to README
* 370b5d8 Add first version of the website`}</code>
          </pre>
          <div className="doc__note">
            Rebase សរសេរ commit ឡើងវិញ។ ការ pull ជាមួយ rebase មានសុវត្ថិភាពសម្រាប់ local commit
            ដែលអ្នកមិនទាន់ push ប៉ុន្តែកុំ rebase commit ដែលអ្នកដទៃមានរួចហើយជាដាច់ខាត (មើល{' '}
            <Link to="/docs/git-rebase">Git Rebase</Link>)។ ប្រសិនបើភាគីទាំងពីរបានកែបន្ទាត់ដដែល
            Git នឹងឈប់ជាមួយ conflict។ សូមដោះស្រាយវាដូចបង្ហាញនៅក្នុង{' '}
            <Link to="/docs/git-merge-conflicts">Git Merge Conflicts</Link> ឬដកថយវិញដោយ{' '}
            <code>git merge --abort</code> ឬ <code>git rebase --abort</code>។
          </div>
          <p>
            បន្ទាប់ពីជម្រើសណាមួយ branch របស់អ្នកមានការផ្លាស់ប្តូរទាំងពីរ ហើយនៅមុខ GitHub។
            សូមបោះពុម្ពលទ្ធផលដោយ <code>git push</code> (មើល{' '}
            <Link to="/docs/git-push-to-github">Push to GitHub</Link>)។
          </p>

          <h2>5. សង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>គោលបំណង</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git fetch origin</code>
                  </td>
                  <td>ទាញយក commit ថ្មីៗ ហើយ update តែ origin/main ប៉ុណ្ណោះ</td>
                </tr>
                <tr>
                  <td>
                    <code>git status</code>
                  </td>
                  <td>នៅមុខ នៅពីក្រោយ ឬបែកផ្លូវ (គិតត្រឹម fetch ចុងក្រោយ)</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline main..origin/main</code>
                  </td>
                  <td>Commit ដែលអ្នកហៀបនឹងទទួល</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff main origin/main</code>
                  </td>
                  <td>ការផ្លាស់ប្តូរបន្ទាត់ដែលអ្នកហៀបនឹងទទួល</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge origin/main</code>
                  </td>
                  <td>បញ្ចូលអ្វីដែលអ្នកបាន fetch</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull</code>
                  </td>
                  <td>Fetch និងបញ្ចូលក្នុងជំហានតែមួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull --ff-only</code>
                  </td>
                  <td>Update តែនៅពេលមិនត្រូវការ merge ឬ rebase</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull --no-rebase</code> / <code>--rebase</code>
                  </td>
                  <td>បញ្ចូល history ដែលបែកផ្លូវគ្នាដោយ merge / ដោយ rebase</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global pull.rebase false</code>
                  </td>
                  <td>ជ្រើសចម្លើយលំនាំដើមតែម្តង</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-fetch" target="_blank" rel="noopener noreferrer">
                  git-fetch documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-pull" target="_blank" rel="noopener noreferrer">
                  git-pull documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-merge" target="_blank" rel="noopener noreferrer">
                  git-merge documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/gitrevisions" target="_blank" rel="noopener noreferrer">
                  gitrevisions: specifying ranges such as A..B
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Working with remotes
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-24',
    slug: 'git-push-to-github',
    title: { en: 'Push to GitHub', km: 'Push ទៅ GitHub' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Pushing uploads your local commits to GitHub, where they are backed
            up and visible to everyone who works on the project. This lesson
            covers everyday <code>git push</code>, what <code>-u</code> does
            the first time, why GitHub sometimes rejects a push and how to fix
            it safely, when force pushing is acceptable, how to push tags, and
            how to check the result.
          </p>

          <h2>1. Push your commits</h2>
          <p>
            Add an about page to <code>hello-git</code> and commit it. Git
            tells you that your branch now has a commit GitHub does not:
          </p>
          <pre>
            <code>{`$ git add about.html
$ git commit -m "Add about page"
[main 4fcadb3] Add about page
 1 file changed, 2 insertions(+)
 create mode 100644 about.html

$ git status
On branch main
Your branch is ahead of 'origin/main' by 1 commit.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean

$ git log --oneline origin/main..main
4fcadb3 Add about page`}</code>
          </pre>
          <p>Upload it:</p>
          <pre>
            <code>{`$ git push
Enumerating objects: 4, done.
Counting objects: 100% (4/4), done.
Delta compression using up to 8 threads
Compressing objects: 100% (2/2), done.
Writing objects: 100% (3/3), 370 bytes | 370.00 KiB/s, done.
Total 3 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
To github.com:your-username/hello-git.git
   b17eefb..4fcadb3  main -> main`}</code>
          </pre>
          <p>
            The first lines show Git packing and sending the new objects
            (GitHub may add a few lines starting with <code>remote:</code>).
            The last line is the important one: <code>main</code> on GitHub
            moved from <code>b17eefb</code> to <code>4fcadb3</code>. Your hashes
            will differ. If there is nothing new, Git replies{' '}
            <code>Everything up-to-date</code>.
          </p>
          <div className="doc__note">
            <code>git push</code> sends <strong>commits</strong>, nothing else.
            Edits you have not committed and untracked files stay on your
            computer. If something is missing on GitHub, check{' '}
            <code>git status</code> first.
          </div>

          <h2>2. The first push: -u and upstream</h2>
          <p>
            A plain <code>git push</code> pushes the current branch to its{' '}
            <strong>upstream</strong>, the remote branch it is paired with. A
            new branch has no upstream yet, so the first push names the remote
            and branch and adds <code>-u</code> (<code>--set-upstream</code>) to
            remember them:
          </p>
          <pre>
            <code>{`$ git push -u origin main
To github.com:your-username/hello-git.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.`}</code>
          </pre>
          <p>
            Without <code>-u</code>, Git cannot guess where a bare{' '}
            <code>git push</code> should go and stops with{' '}
            <code>fatal: The current branch main has no upstream branch.</code>{' '}
            followed by the exact command to run. <code>git branch -vv</code>{' '}
            shows each branch&apos;s upstream in square brackets. If you would
            like plain <code>git push</code> to set the upstream for new
            branches automatically, run{' '}
            <code>git config --global push.autoSetupRemote true</code>. The
            details of setting up <code>origin</code> are in{' '}
            <Link to="/docs/github-set-remote">GitHub Set Remote</Link>, and
            pushing feature branches is covered in{' '}
            <Link to="/docs/git-push-branch-to-github">Push Branch to GitHub</Link>.
          </p>

          <h2>3. When GitHub rejects your push</h2>
          <p>
            GitHub only accepts a push that moves its branch forward: your
            commits must sit on top of everything already there. If someone
            (or you, on GitHub or another computer) pushed in the meantime,
            the push is rejected:
          </p>
          <pre>
            <code>{`$ git push
To github.com:your-username/hello-git.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:your-username/hello-git.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.`}</code>
          </pre>
          <p>
            If you have already fetched those commits but not integrated them,
            the reason in brackets reads <code>(non-fast-forward)</code>{' '}
            instead, with the hint{' '}
            <code>
              Updates were rejected because the tip of your current branch is
              behind its remote counterpart.
            </code>{' '}
            Either way, nothing was lost and nothing was changed on GitHub.
            The fix is to pull first, then push:
          </p>
          <pre>
            <code>{`$ git pull --no-rebase    # or: git pull --rebase
$ git push
To github.com:your-username/hello-git.git
   1d3439e..8d9d17e  main -> main`}</code>
          </pre>
          <p>
            <Link to="/docs/git-pull-from-github">Pull from GitHub</Link>{' '}
            explains the choice between merge and rebase, and what to do if the
            pull reports a conflict.
          </p>

          <h2>4. Force pushing: --force vs --force-with-lease</h2>
          <p>
            Sometimes you rewrite commits that you have already pushed, for
            example with <code>git commit --amend</code> or{' '}
            <code>git rebase</code> on your own feature branch. Your branch is
            then no longer a continuation of GitHub&apos;s, so a normal push is
            rejected as <code>non-fast-forward</code>, and pulling would bring
            the old commits back. In that case a force push is the intended
            tool.
          </p>
          <div className="doc__note">
            <strong>Never force-push <code>main</code> or any branch other
            people use.</strong> <code>git push --force</code> makes GitHub&apos;s
            branch match yours exactly, and any commits that others pushed in
            the meantime disappear from it. Everyone who already pulled the old
            commits will also run into confusing conflicts. Many teams block
            force pushes to <code>main</code> with branch protection rules.
          </div>
          <p>
            On a branch that only you work on, such as{' '}
            <code>feature/contact-page</code>, use{' '}
            <code>--force-with-lease</code>. It overwrites the remote branch
            only if it is still where your last fetch saw it:
          </p>
          <pre>
            <code>{`$ git commit --amend -m "Add contact page with heading"
$ git push --force-with-lease
To github.com:your-username/hello-git.git
 + f4e1383...1e35c97 feature/contact-page -> feature/contact-page (forced update)`}</code>
          </pre>
          <p>
            If someone else pushed to that branch since your last fetch, the
            lease fails and their work is safe:
          </p>
          <pre>
            <code>{`$ git push --force-with-lease
To github.com:your-username/hello-git.git
 ! [rejected]        feature/contact-page -> feature/contact-page (stale info)
error: failed to push some refs to 'github.com:your-username/hello-git.git'`}</code>
          </pre>
          <p>
            Fetch, look at what arrived with{' '}
            <code>git log feature/contact-page..origin/feature/contact-page</code>,
            and integrate it before trying again. Be aware that the lease
            compares with your last fetch: if you fetch and then force-push
            without looking, you can still overwrite what you just fetched.
            Setting <code>git config --global push.useForceIfIncludes true</code>{' '}
            adds a second check against exactly that. If a force push did
            remove commits, they can usually be recovered with{' '}
            <Link to="/docs/git-reflog">Git Reflog</Link>.
          </p>

          <h2>5. Push tags</h2>
          <p>
            <code>git push</code> does not send tags unless you ask. Push a
            single tag by name:
          </p>
          <pre>
            <code>{`$ git tag -a v1.0.0 -m "First public version"
$ git push origin v1.0.0
To github.com:your-username/hello-git.git
 * [new tag]         v1.0.0 -> v1.0.0`}</code>
          </pre>
          <pre>
            <code>{`# Push annotated tags that point at the commits you are pushing
git push --follow-tags

# Push every local tag, including lightweight test tags
git push --tags`}</code>
          </pre>
          <p>
            <code>--follow-tags</code> is the safer habit because it skips
            lightweight tags you may have made only for yourself. On GitHub,
            pushed tags appear under the repository&apos;s tags and releases,
            where you can turn a tag into a release. Tags themselves are
            explained in <Link to="/docs/git-tagging">Git Tagging</Link>.
          </p>

          <h2>6. Check the result on GitHub</h2>
          <p>On your computer, Git should now agree with GitHub:</p>
          <pre>
            <code>{`$ git status
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean

$ git log --oneline -1
4fcadb3 (HEAD -> main, origin/main, origin/HEAD) Add about page`}</code>
          </pre>
          <p>Then refresh the repository page on GitHub:</p>
          <ul>
            <li>
              The bar above the file list shows the latest commit message and
              its short hash. It should match <code>git log --oneline -1</code>.
            </li>
            <li>
              The commits link opens the full history; click a commit to see
              its changes.
            </li>
            <li>
              The branch selector lists every branch you have pushed, and the
              tags list shows pushed tags.
            </li>
            <li>
              If the repository has workflows, the <strong>Actions</strong> tab
              shows the checks your push started.
            </li>
          </ul>

          <h2>7. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git push</code>
                  </td>
                  <td>Upload new commits on the current branch to its upstream</td>
                </tr>
                <tr>
                  <td>
                    <code>git push -u origin main</code>
                  </td>
                  <td>First push of a branch; remember origin/main as upstream</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline origin/main..main</code>
                  </td>
                  <td>Commits that are not on GitHub yet</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull</code>, then <code>git push</code>
                  </td>
                  <td>Fix a rejected (fetch first / non-fast-forward) push</td>
                </tr>
                <tr>
                  <td>
                    <code>git push --force-with-lease</code>
                  </td>
                  <td>Replace rewritten commits on your own branch, safely</td>
                </tr>
                <tr>
                  <td>
                    <code>git push --force</code>
                  </td>
                  <td>Overwrite the remote branch unconditionally; avoid on shared branches</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin v1.0.0</code>
                  </td>
                  <td>Push one tag</td>
                </tr>
                <tr>
                  <td>
                    <code>git push --follow-tags</code>
                  </td>
                  <td>Push commits plus their annotated tags</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-push" target="_blank" rel="noopener noreferrer">
                  git-push documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-pull" target="_blank" rel="noopener noreferrer">
                  git-pull documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-tag" target="_blank" rel="noopener noreferrer">
                  git-tag documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Working with remotes
                </a>
              </li>
              <li>
                <a href="https://docs.github.com/en/get-started/git-basics" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Git basics
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            ការ push upload local commit របស់អ្នកទៅ GitHub ដែលនៅទីនោះ វាត្រូវបាន backup
            ហើយមនុស្សគ្រប់គ្នាដែលធ្វើការលើ project អាចមើលឃើញ។ មេរៀននេះគ្របដណ្តប់{' '}
            <code>git push</code> ប្រចាំថ្ងៃ អ្វីដែល <code>-u</code> ធ្វើនៅលើកដំបូង
            ហេតុអ្វីពេលខ្លះ GitHub បដិសេធការ push និងរបៀបដោះស្រាយវាដោយសុវត្ថិភាព
            ពេលណាដែល force push អាចទទួលយកបាន របៀប push tag និងរបៀបពិនិត្យលទ្ធផល។
          </p>

          <h2>1. Push commit របស់អ្នក</h2>
          <p>
            បន្ថែមទំព័រ about ទៅ <code>hello-git</code> ហើយ commit វា។ Git ប្រាប់អ្នកថា branch
            របស់អ្នកឥឡូវមាន commit មួយដែល GitHub មិនមាន៖
          </p>
          <pre>
            <code>{`$ git add about.html
$ git commit -m "Add about page"
[main 4fcadb3] Add about page
 1 file changed, 2 insertions(+)
 create mode 100644 about.html

$ git status
On branch main
Your branch is ahead of 'origin/main' by 1 commit.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean

$ git log --oneline origin/main..main
4fcadb3 Add about page`}</code>
          </pre>
          <p>Upload វា៖</p>
          <pre>
            <code>{`$ git push
Enumerating objects: 4, done.
Counting objects: 100% (4/4), done.
Delta compression using up to 8 threads
Compressing objects: 100% (2/2), done.
Writing objects: 100% (3/3), 370 bytes | 370.00 KiB/s, done.
Total 3 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
To github.com:your-username/hello-git.git
   b17eefb..4fcadb3  main -> main`}</code>
          </pre>
          <p>
            បន្ទាត់ដំបូងៗបង្ហាញ Git កំពុងវេចខ្ចប់ និងផ្ញើ object ថ្មីៗ (GitHub
            អាចបន្ថែមបន្ទាត់ពីរបីដែលចាប់ផ្តើមដោយ <code>remote:</code>)។ បន្ទាត់ចុងក្រោយគឺសំខាន់បំផុត៖{' '}
            <code>main</code> នៅលើ GitHub បានរំកិលពី <code>b17eefb</code> ទៅ{' '}
            <code>4fcadb3</code>។ Hash របស់អ្នកនឹងខុសពីនេះ។ ប្រសិនបើគ្មានអ្វីថ្មីទេ Git ឆ្លើយថា{' '}
            <code>Everything up-to-date</code>។
          </p>
          <div className="doc__note">
            <code>git push</code> ផ្ញើតែ <strong>commit</strong> ប៉ុណ្ណោះ គ្មានអ្វីផ្សេងទេ។
            ការកែដែលអ្នកមិនទាន់ commit និង untracked file នៅតែនៅលើកុំព្យូទ័ររបស់អ្នក។
            ប្រសិនបើមានអ្វីបាត់នៅលើ GitHub សូមពិនិត្យ <code>git status</code> ជាមុនសិន។
          </div>

          <h2>2. ការ push លើកដំបូង៖ -u និង upstream</h2>
          <p>
            <code>git push</code> ធម្មតា push branch បច្ចុប្បន្នទៅ <strong>upstream</strong>{' '}
            របស់វា ដែលជា remote branch ដែលវាផ្គូផ្គងជាមួយ។ Branch ថ្មីមិនទាន់មាន upstream ទេ
            ដូច្នេះការ push លើកដំបូងត្រូវដាក់ឈ្មោះ remote និង branch ហើយបន្ថែម <code>-u</code>{' '}
            (<code>--set-upstream</code>) ដើម្បីចងចាំវា៖
          </p>
          <pre>
            <code>{`$ git push -u origin main
To github.com:your-username/hello-git.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.`}</code>
          </pre>
          <p>
            បើគ្មាន <code>-u</code> ទេ Git មិនអាចទាយថា <code>git push</code> ទទេៗគួរទៅណា
            ហើយវាឈប់ដោយ <code>fatal: The current branch main has no upstream branch.</code>{' '}
            បន្ទាប់មកដោយ command ពិតប្រាកដដែលត្រូវរត់។ <code>git branch -vv</code> បង្ហាញ upstream
            របស់ branch នីមួយៗនៅក្នុងវង់ក្រចកជ្រុង។ ប្រសិនបើអ្នកចង់ឱ្យ <code>git push</code>{' '}
            ធម្មតាកំណត់ upstream សម្រាប់ branch ថ្មីដោយស្វ័យប្រវត្តិ សូមរត់{' '}
            <code>git config --global push.autoSetupRemote true</code>។ ព័ត៌មានលម្អិតអំពីការរៀបចំ{' '}
            <code>origin</code> មាននៅក្នុង{' '}
            <Link to="/docs/github-set-remote">GitHub Set Remote</Link> ហើយការ push feature
            branch ត្រូវបានពន្យល់នៅក្នុង{' '}
            <Link to="/docs/git-push-branch-to-github">Push Branch to GitHub</Link>។
          </p>

          <h2>3. នៅពេល GitHub បដិសេធការ push របស់អ្នក</h2>
          <p>
            GitHub ទទួលយកតែការ push ដែលរំកិល branch របស់វាទៅមុខប៉ុណ្ណោះ៖ commit របស់អ្នកត្រូវតែនៅពីលើ
            អ្វីៗទាំងអស់ដែលមាននៅទីនោះរួចហើយ។ ប្រសិនបើនរណាម្នាក់ (ឬអ្នកផ្ទាល់ នៅលើ GitHub
            ឬនៅលើកុំព្យូទ័រផ្សេង) បាន push ក្នុងពេលនេះ ការ push នឹងត្រូវបានបដិសេធ៖
          </p>
          <pre>
            <code>{`$ git push
To github.com:your-username/hello-git.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:your-username/hello-git.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.`}</code>
          </pre>
          <p>
            ប្រសិនបើអ្នកបាន fetch commit ទាំងនោះរួចហើយ ប៉ុន្តែមិនទាន់បញ្ចូលវា
            មូលហេតុក្នុងវង់ក្រចកនឹងសរសេរថា <code>(non-fast-forward)</code> ជំនួសវិញ
            ជាមួយ hint{' '}
            <code>
              Updates were rejected because the tip of your current branch is
              behind its remote counterpart.
            </code>{' '}
            ទោះយ៉ាងណាក៏ដោយ គ្មានអ្វីបាត់បង់ ហើយគ្មានអ្វីត្រូវបានផ្លាស់ប្តូរនៅលើ GitHub ទេ។
            ដំណោះស្រាយគឺ pull ជាមុនសិន រួចទើប push៖
          </p>
          <pre>
            <code>{`$ git pull --no-rebase    # or: git pull --rebase
$ git push
To github.com:your-username/hello-git.git
   1d3439e..8d9d17e  main -> main`}</code>
          </pre>
          <p>
            <Link to="/docs/git-pull-from-github">Pull from GitHub</Link> ពន្យល់ពីការជ្រើសរើសរវាង
            merge និង rebase និងអ្វីដែលត្រូវធ្វើ ប្រសិនបើការ pull រាយការណ៍ពី conflict។
          </p>

          <h2>4. Force push៖ --force ធៀបនឹង --force-with-lease</h2>
          <p>
            ពេលខ្លះ អ្នកសរសេរឡើងវិញនូវ commit ដែលអ្នកបាន push រួចហើយ ឧទាហរណ៍ដោយ{' '}
            <code>git commit --amend</code> ឬ <code>git rebase</code> នៅលើ feature branch
            ផ្ទាល់ខ្លួនរបស់អ្នក។ ពេលនោះ branch របស់អ្នកលែងជាការបន្តពី branch របស់ GitHub
            ទៀតហើយ ដូច្នេះការ push ធម្មតាត្រូវបានបដិសេធជា <code>non-fast-forward</code>{' '}
            ហើយការ pull នឹងនាំ commit ចាស់ៗត្រឡប់មកវិញ។ ក្នុងករណីនោះ force push
            គឺជាឧបករណ៍ដែលត្រូវប្រើ។
          </p>
          <div className="doc__note">
            <strong>
              កុំ force-push <code>main</code> ឬ branch ណាដែលអ្នកដទៃប្រើជាដាច់ខាត។
            </strong>{' '}
            <code>git push --force</code> ធ្វើឱ្យ branch របស់ GitHub ដូចនឹង branch របស់អ្នកបេះបិទ
            ហើយ commit ណាដែលអ្នកដទៃបាន push ក្នុងពេលនេះនឹងបាត់ពីវា។ អ្នកដែលបាន pull commit
            ចាស់ៗរួចហើយក៏នឹងជួប conflict ដែលច្របូកច្របល់ផងដែរ។ ក្រុមជាច្រើនរារាំង force push ទៅ{' '}
            <code>main</code> ដោយ branch protection rule។
          </div>
          <p>
            នៅលើ branch ដែលមានតែអ្នកម្នាក់គត់ធ្វើការ ដូចជា <code>feature/contact-page</code> សូមប្រើ <code>--force-with-lease</code>។
            វាសរសេរជាន់ remote branch លុះត្រាតែវានៅតែស្ថិតនៅកន្លែងដែល fetch ចុងក្រោយរបស់អ្នកបានឃើញ៖
          </p>
          <pre>
            <code>{`$ git commit --amend -m "Add contact page with heading"
$ git push --force-with-lease
To github.com:your-username/hello-git.git
 + f4e1383...1e35c97 feature/contact-page -> feature/contact-page (forced update)`}</code>
          </pre>
          <p>
            ប្រសិនបើមាននរណាម្នាក់ផ្សេងបាន push ទៅ branch នោះ តាំងពី fetch ចុងក្រោយរបស់អ្នក lease
            នឹងបរាជ័យ ហើយការងាររបស់ពួកគេមានសុវត្ថិភាព៖
          </p>
          <pre>
            <code>{`$ git push --force-with-lease
To github.com:your-username/hello-git.git
 ! [rejected]        feature/contact-page -> feature/contact-page (stale info)
error: failed to push some refs to 'github.com:your-username/hello-git.git'`}</code>
          </pre>
          <p>
            សូម fetch មើលអ្វីដែលបានមកដល់ដោយ{' '}
            <code>git log feature/contact-page..origin/feature/contact-page</code> ហើយបញ្ចូលវា
            មុនពេលសាកម្តងទៀត។ សូមដឹងថា lease ប្រៀបធៀបជាមួយ fetch ចុងក្រោយរបស់អ្នក៖
            ប្រសិនបើអ្នក fetch រួច force-push ដោយមិនមើល អ្នកនៅតែអាចសរសេរជាន់អ្វីដែលអ្នកទើបតែ
            fetch បាន។ ការកំណត់ <code>git config --global push.useForceIfIncludes true</code>{' '}
            បន្ថែមការពិនិត្យទីពីរប្រឆាំងនឹងករណីនោះយ៉ាងជាក់លាក់។ ប្រសិនបើ force push
            បានលុប commit ចេញមែន ជាធម្មតាអាចសង្គ្រោះវាវិញបានដោយ{' '}
            <Link to="/docs/git-reflog">Git Reflog</Link>។
          </p>

          <h2>5. Push tag</h2>
          <p>
            <code>git push</code> មិនផ្ញើ tag ទេ លុះត្រាតែអ្នកស្នើ។ Push tag មួយតាមឈ្មោះ៖
          </p>
          <pre>
            <code>{`$ git tag -a v1.0.0 -m "First public version"
$ git push origin v1.0.0
To github.com:your-username/hello-git.git
 * [new tag]         v1.0.0 -> v1.0.0`}</code>
          </pre>
          <pre>
            <code>{`# Push annotated tags that point at the commits you are pushing
git push --follow-tags

# Push every local tag, including lightweight test tags
git push --tags`}</code>
          </pre>
          <p>
            <code>--follow-tags</code> ជាទម្លាប់ដែលមានសុវត្ថិភាពជាង ព្រោះវារំលង lightweight tag
            ដែលអ្នកប្រហែលជាបានបង្កើតសម្រាប់តែខ្លួនឯង។ នៅលើ GitHub tag ដែលបាន push លេចឡើងនៅក្នុង
            tags និង releases របស់ repository ដែលអ្នកអាចប្តូរ tag មួយទៅជា release បាន។ Tag
            ខ្លួនវាត្រូវបានពន្យល់នៅក្នុង <Link to="/docs/git-tagging">Git Tagging</Link>។
          </p>

          <h2>6. ពិនិត្យលទ្ធផលនៅលើ GitHub</h2>
          <p>នៅលើកុំព្យូទ័ររបស់អ្នក Git ឥឡូវគួរតែយល់ស្របជាមួយ GitHub៖</p>
          <pre>
            <code>{`$ git status
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean

$ git log --oneline -1
4fcadb3 (HEAD -> main, origin/main, origin/HEAD) Add about page`}</code>
          </pre>
          <p>បន្ទាប់មក refresh ទំព័រ repository នៅលើ GitHub៖</p>
          <ul>
            <li>
              របារខាងលើបញ្ជី file បង្ហាញសារ commit ចុងក្រោយ និង hash ខ្លីរបស់វា។ វាគួរតែដូចនឹង{' '}
              <code>git log --oneline -1</code>។
            </li>
            <li>
              Link commits បើក history ពេញលេញ។ ចុចលើ commit មួយដើម្បីមើលការផ្លាស់ប្តូររបស់វា។
            </li>
            <li>
              Branch selector បង្ហាញ branch គ្រប់មួយដែលអ្នកបាន push ហើយបញ្ជី tags បង្ហាញ tag
              ដែលបាន push។
            </li>
            <li>
              ប្រសិនបើ repository មាន workflow, tab <strong>Actions</strong> បង្ហាញការពិនិត្យ
              (checks) ដែលការ push របស់អ្នកបានចាប់ផ្តើម។
            </li>
          </ul>

          <h2>7. សង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>គោលបំណង</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git push</code>
                  </td>
                  <td>Upload commit ថ្មីៗនៅលើ branch បច្ចុប្បន្នទៅ upstream របស់វា</td>
                </tr>
                <tr>
                  <td>
                    <code>git push -u origin main</code>
                  </td>
                  <td>Push branch លើកដំបូង ហើយចងចាំ origin/main ជា upstream</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline origin/main..main</code>
                  </td>
                  <td>Commit ដែលមិនទាន់នៅលើ GitHub</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull</code> បន្ទាប់មក <code>git push</code>
                  </td>
                  <td>ដោះស្រាយការ push ដែលត្រូវបានបដិសេធ (fetch first / non-fast-forward)</td>
                </tr>
                <tr>
                  <td>
                    <code>git push --force-with-lease</code>
                  </td>
                  <td>ជំនួស commit ដែលបានសរសេរឡើងវិញនៅលើ branch ផ្ទាល់ខ្លួនដោយសុវត្ថិភាព</td>
                </tr>
                <tr>
                  <td>
                    <code>git push --force</code>
                  </td>
                  <td>សរសេរជាន់ remote branch ដោយគ្មានលក្ខខណ្ឌ។ ជៀសវាងនៅលើ shared branch</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin v1.0.0</code>
                  </td>
                  <td>Push tag មួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git push --follow-tags</code>
                  </td>
                  <td>Push commit រួមជាមួយ annotated tag របស់វា</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-push" target="_blank" rel="noopener noreferrer">
                  git-push documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-pull" target="_blank" rel="noopener noreferrer">
                  git-pull documentation
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-tag" target="_blank" rel="noopener noreferrer">
                  git-tag documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git: Working with remotes
                </a>
              </li>
              <li>
                <a href="https://docs.github.com/en/get-started/git-basics" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Git basics
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
]
