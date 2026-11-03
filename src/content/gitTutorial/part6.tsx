import { Link } from 'react-router-dom'
import type { Doc } from '../types'

export const gitTutorialPart6: Doc[] = [
  {
    id: 'git-tut-43',
    slug: 'git-signing',
    title: { en: 'Git Signing Commits/Tags', km: 'ចុះហត្ថលេខាលើ Commits/Tags' },
    categoryId: 'git-advanced',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Anyone can type any name and email into <code>git config</code>, so
            the author line of a commit proves nothing on its own. Signing a
            commit or tag adds a cryptographic signature that shows it really
            came from the holder of your key. This lesson sets up signing with
            an SSH key, shows how to check signatures, and how to get
            GitHub&rsquo;s <strong>Verified</strong> badge.
          </p>

          <h2>1. Why sign commits and tags?</h2>
          <p>
            Git simply records whatever <code>user.name</code> and{' '}
            <code>user.email</code> say. Nothing stops someone from putting your
            email address in their own config and pushing commits that look as
            if you wrote them:
          </p>
          <pre>
            <code>{`git config user.name "Your Name"
git config user.email "you@example.com"
git commit -m "Looks like you wrote this, but did you?"`}</code>
          </pre>
          <p>
            A signature fixes this. When you sign, Git signs the commit (or tag)
            content with your <em>private</em> key. Anyone who has your{' '}
            <em>public</em> key can check two things: the content has not
            changed since it was signed, and it was signed by your key. Signing
            is most useful for:
          </p>
          <ul>
            <li>
              <strong>Release tags</strong>, so users can trust that{' '}
              <code>v1.0.0</code> points at the code you actually released.
            </li>
            <li>
              <strong>Protected branches</strong> in projects whose rules
              require signed commits before anything is merged.
            </li>
            <li>
              <strong>Your public history</strong>: GitHub shows a{' '}
              <strong>Verified</strong> badge next to signed commits and tags
              when the signature matches a key on your account.
            </li>
          </ul>
          <div className="doc__note">
            A signature proves <em>who</em> made a commit, not that the code is
            correct or safe. Code review still matters.
          </div>

          <h2>2. Set up SSH signing</h2>
          <p>
            Since Git 2.34 you can sign with an SSH key instead of a GPG key. If
            you followed <Link to="/docs/github-add-ssh">GitHub Add SSH</Link>,
            you already have a key at <code>~/.ssh/id_ed25519</code>. If not,
            create one:
          </p>
          <pre>
            <code>{`ssh-keygen -t ed25519 -C "you@example.com"`}</code>
          </pre>
          <p>Tell Git to sign with SSH and which key to use:</p>
          <pre>
            <code>{`git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub`}</code>
          </pre>
          <p>
            <code>user.signingkey</code> points at the <em>public</em> key file
            (<code>.pub</code>). Git asks <code>ssh-keygen</code> to sign with
            the matching private key, using <code>ssh-agent</code> when the key
            is loaded there. The settings live under <code>gpg.</code> for
            historical reasons (GPG was the first signing method), but no GPG
            software is needed.
          </p>
          <p>To sign every commit and tag automatically:</p>
          <pre>
            <code>{`git config --global commit.gpgsign true
git config --global tag.gpgSign true`}</code>
          </pre>

          <h2>3. Sign commits and tags</h2>
          <p>
            With <code>commit.gpgsign</code> turned on, every{' '}
            <code>git commit</code> is signed. Without it, sign a single commit
            with <code>-S</code> (capital S):
          </p>
          <pre>
            <code>{`git commit -S -m "Add contact page"`}</code>
          </pre>
          <p>
            For tags, <code>-s</code> (small s) creates a signed annotated tag.
            Signed tags are always annotated, because a lightweight tag is only
            a name and has nowhere to store a signature. (Tags are covered in{' '}
            <Link to="/docs/git-tagging">Git Tagging</Link>.)
          </p>
          <pre>
            <code>{`git tag -s v1.0.0 -m "First public release"
git push origin v1.0.0`}</code>
          </pre>
          <div className="doc__note">
            With <code>tag.gpgSign true</code>, even a plain{' '}
            <code>git tag v1.0.1</code> becomes a signed annotated tag, so Git
            needs a message: add <code>-m "..."</code> or let the editor open.
            If your key has a passphrase, you type it (or <code>ssh-agent</code>{' '}
            supplies it) each time Git signs.
          </div>

          <h2>4. Verify signatures locally</h2>
          <p>
            Signing needs no extra setup, but <em>checking</em> an SSH signature
            needs a list of keys you trust. Without that list Git refuses:
          </p>
          <pre>
            <code>{`$ git verify-commit HEAD
error: gpg.ssh.allowedSignersFile needs to be configured and exist for ssh signature verification`}</code>
          </pre>
          <p>
            Create an <em>allowed signers</em> file. Each line is an email
            address followed by that person&rsquo;s public key:
          </p>
          <pre>
            <code>{`mkdir -p ~/.config/git
echo "you@example.com $(cat ~/.ssh/id_ed25519.pub)" >> ~/.config/git/allowed_signers
git config --global gpg.ssh.allowedSignersFile ~/.config/git/allowed_signers`}</code>
          </pre>
          <p>
            Add one line for every teammate whose signatures you want to check.
            Now Git can show and verify signatures (your hashes and key
            fingerprint will differ):
          </p>
          <pre>
            <code>{`$ git log --show-signature -1
commit a28336d60ddc25f3ce517c439576a274d493e62e
Good "git" signature for you@example.com with ED25519 key SHA256:LqjfXwTRt/Rasi+4kR/GJG/pkeV738n6WS9V4B5PCBM
Author: Your Name <you@example.com>
Date:   Tue Nov 3 08:43:11 2026 +0700

    Add contact page

$ git verify-commit HEAD
Good "git" signature for you@example.com with ED25519 key SHA256:LqjfXwTRt/Rasi+4kR/GJG/pkeV738n6WS9V4B5PCBM

$ git verify-tag v1.0.0
Good "git" signature for you@example.com with ED25519 key SHA256:LqjfXwTRt/Rasi+4kR/GJG/pkeV738n6WS9V4B5PCBM`}</code>
          </pre>
          <p>
            <code>git verify-commit</code> and <code>git verify-tag</code> print
            nothing and exit with an error code for an unsigned commit or tag,
            which makes them handy in scripts. For a quick overview of a whole
            branch, the <code>%G?</code> placeholder prints one letter per
            commit: <code>G</code> for a good signature, <code>N</code> for no
            signature, <code>B</code> for a bad one and <code>E</code> when the
            signature cannot be checked:
          </p>
          <pre>
            <code>{`$ git log --format='%h %G? %s'
a28336d G Add contact page
f389b13 G Add stylesheet
cede5fa N Add index page`}</code>
          </pre>

          <h2>5. Add your signing key to GitHub</h2>
          <p>
            GitHub can only show <strong>Verified</strong> if it knows your
            public key <em>as a signing key</em>. Authentication keys (used to
            push) and signing keys are listed separately, so add the key again
            even if you already use it to push:
          </p>
          <ol>
            <li>
              Print the public key and copy it:{' '}
              <code>cat ~/.ssh/id_ed25519.pub</code>
            </li>
            <li>
              On GitHub, open <strong>Settings &rarr; SSH and GPG keys</strong>{' '}
              and choose <strong>New SSH key</strong>.
            </li>
            <li>
              Set the key type to <strong>Signing Key</strong>, paste the key
              and save.
            </li>
          </ol>
          <p>
            The email in your commits (<code>git config user.email</code>) must
            also be a verified email address on your GitHub account; otherwise
            the commit is marked <strong>Unverified</strong>. Commits you make in
            GitHub&rsquo;s web editor are signed by GitHub automatically.
          </p>

          <h2>6. The GPG alternative</h2>
          <p>
            GPG (GnuPG) is the older method and is still widely used. It needs
            the GPG software installed. In short:
          </p>
          <pre>
            <code>{`# Create a key; use the same email as your commits
gpg --full-generate-key

# Find the key ID: the part after the slash on the "sec" line
gpg --list-secret-keys --keyid-format=long

# Print the public key to paste into GitHub (New GPG key)
gpg --armor --export 3AA5C34371567BD2

# Tell Git to sign with GPG and this key
git config --global gpg.format openpgp
git config --global user.signingkey 3AA5C34371567BD2`}</code>
          </pre>
          <p>
            <code>3AA5C34371567BD2</code> is an example; use your own key ID.
            Everything else (<code>-S</code>, <code>-s</code>,{' '}
            <code>commit.gpgsign</code>, <code>git verify-commit</code>) works
            the same. GPG keys can have expiry dates and be revoked, which some
            organisations require. If you already use SSH, SSH signing is the
            simpler choice.
          </p>

          <h2>7. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command / setting</th>
                  <th>What it does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>gpg.format ssh</code>
                  </td>
                  <td>Sign with an SSH key instead of GPG</td>
                </tr>
                <tr>
                  <td>
                    <code>user.signingkey</code>
                  </td>
                  <td>The key to sign with (SSH public key path or GPG key ID)</td>
                </tr>
                <tr>
                  <td>
                    <code>commit.gpgsign</code> / <code>tag.gpgSign</code>
                  </td>
                  <td>Sign every commit / tag automatically</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit -S</code>
                  </td>
                  <td>Sign one commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag -s v1.0.0 -m "..."</code>
                  </td>
                  <td>Create a signed annotated tag</td>
                </tr>
                <tr>
                  <td>
                    <code>gpg.ssh.allowedSignersFile</code>
                  </td>
                  <td>List of trusted SSH keys, needed to verify locally</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --show-signature</code>
                  </td>
                  <td>Show the signature status of each commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git verify-commit</code> / <code>git verify-tag</code>
                  </td>
                  <td>Check one commit or tag; fails if it is not validly signed</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-commit" target="_blank" rel="noopener noreferrer">
                  git-commit
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-tag" target="_blank" rel="noopener noreferrer">
                  git-tag
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-verify-commit" target="_blank" rel="noopener noreferrer">
                  git-verify-commit
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-verify-tag" target="_blank" rel="noopener noreferrer">
                  git-verify-tag
                </a>
              </li>
              <li>
                <a href="https://docs.github.com/en/authentication/managing-commit-signature-verification" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Managing commit signature verification
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            អ្នកណាក៏អាចវាយឈ្មោះ និង email អ្វីក៏បានចូលក្នុង{' '}
            <code>git config</code> ដូច្នេះបន្ទាត់ author របស់ commit
            មួយមិនអាចបញ្ជាក់អ្វីបានដោយខ្លួនឯងទេ។ ការចុះហត្ថលេខាលើ commit ឬ tag
            បន្ថែមហត្ថលេខាគ្រីបតូ (cryptographic signature)
            ដែលបង្ហាញថាវាពិតជាមកពីម្ចាស់ key របស់អ្នក។ មេរៀននេះរៀបចំការចុះហត្ថលេខាដោយប្រើ
            SSH key បង្ហាញរបៀបពិនិត្យហត្ថលេខា និងរបៀបទទួលបានស្លាក{' '}
            <strong>Verified</strong> របស់ GitHub។
          </p>

          <h2>1. ហេតុអ្វីត្រូវចុះហត្ថលេខាលើ commits និង tags?</h2>
          <p>
            Git គ្រាន់តែកត់ត្រាអ្វីដែល <code>user.name</code> និង{' '}
            <code>user.email</code> ប្រាប់ប៉ុណ្ណោះ។ គ្មានអ្វីរារាំងនរណាម្នាក់មិនឱ្យដាក់
            email របស់អ្នកក្នុង config ផ្ទាល់ខ្លួនរបស់គេ ហើយ push commits
            ដែលមើលទៅដូចជាអ្នកជាអ្នកសរសេរនោះទេ៖
          </p>
          <pre>
            <code>{`git config user.name "Your Name"
git config user.email "you@example.com"
git commit -m "Looks like you wrote this, but did you?"`}</code>
          </pre>
          <p>
            ហត្ថលេខាដោះស្រាយបញ្ហានេះ។ ពេលអ្នកចុះហត្ថលេខា Git ចុះហត្ថលេខាលើខ្លឹមសាររបស់
            commit (ឬ tag) ដោយប្រើ <em>private</em> key របស់អ្នក។ អ្នកណាដែលមាន{' '}
            <em>public</em> key របស់អ្នក អាចពិនិត្យបានពីរយ៉ាង៖
            ខ្លឹមសារមិនបានផ្លាស់ប្ដូរតាំងពីពេលចុះហត្ថលេខា ហើយវាត្រូវបានចុះហត្ថលេខាដោយ key
            របស់អ្នកពិតមែន។ ការចុះហត្ថលេខាមានប្រយោជន៍បំផុតសម្រាប់៖
          </p>
          <ul>
            <li>
              <strong>Release tags</strong> ដើម្បីឱ្យអ្នកប្រើទុកចិត្តថា{' '}
              <code>v1.0.0</code> ចង្អុលទៅកូដដែលអ្នកបាន release ពិតប្រាកដ។
            </li>
            <li>
              <strong>Protected branches</strong> ក្នុង projects
              ដែលច្បាប់តម្រូវឱ្យ commits មានហត្ថលេខាសិន ទើបអាច merge បាន។
            </li>
            <li>
              <strong>History សាធារណៈរបស់អ្នក</strong>៖ GitHub បង្ហាញស្លាក{' '}
              <strong>Verified</strong> ក្បែរ commits និង tags
              ដែលមានហត្ថលេខា នៅពេលហត្ថលេខាត្រូវគ្នានឹង key មួយនៅលើ account របស់អ្នក។
            </li>
          </ul>
          <div className="doc__note">
            ហត្ថលេខាបញ្ជាក់ថា <em>នរណា</em> បានបង្កើត commit
            មិនមែនបញ្ជាក់ថាកូដនោះត្រឹមត្រូវ ឬមានសុវត្ថិភាពនោះទេ។ ការ review
            កូដនៅតែសំខាន់។
          </div>

          <h2>2. រៀបចំការចុះហត្ថលេខាដោយ SSH</h2>
          <p>
            ចាប់តាំងពី Git 2.34 អ្នកអាចចុះហត្ថលេខាដោយ SSH key ជំនួស GPG key បាន។
            បើអ្នកបានធ្វើតាមមេរៀន <Link to="/docs/github-add-ssh">GitHub Add SSH</Link>{' '}
            អ្នកមាន key រួចហើយនៅ <code>~/.ssh/id_ed25519</code>។ បើមិនទាន់មានទេ
            សូមបង្កើតមួយ៖
          </p>
          <pre>
            <code>{`ssh-keygen -t ed25519 -C "you@example.com"`}</code>
          </pre>
          <p>ប្រាប់ Git ឱ្យចុះហត្ថលេខាដោយ SSH និងប្រាប់ថាត្រូវប្រើ key មួយណា៖</p>
          <pre>
            <code>{`git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub`}</code>
          </pre>
          <p>
            <code>user.signingkey</code> ចង្អុលទៅ file <em>public</em> key (
            <code>.pub</code>)។ Git ស្នើឱ្យ <code>ssh-keygen</code> ចុះហត្ថលេខាដោយ
            private key ដែលត្រូវគ្នា ហើយប្រើ <code>ssh-agent</code> ប្រសិនបើ key
            ត្រូវបាន load នៅទីនោះ។ Settings ទាំងនេះស្ថិតនៅក្រោម <code>gpg.</code>{' '}
            ដោយសារហេតុផលប្រវត្តិសាស្ត្រ (GPG ជាវិធីចុះហត្ថលេខាដំបូងគេ)
            ប៉ុន្តែអ្នកមិនត្រូវការកម្មវិធី GPG ទេ។
          </p>
          <p>ដើម្បីចុះហត្ថលេខាលើរាល់ commit និង tag ដោយស្វ័យប្រវត្តិ៖</p>
          <pre>
            <code>{`git config --global commit.gpgsign true
git config --global tag.gpgSign true`}</code>
          </pre>

          <h2>3. ចុះហត្ថលេខាលើ commits និង tags</h2>
          <p>
            នៅពេលបើក <code>commit.gpgsign</code> រាល់ <code>git commit</code>{' '}
            នឹងមានហត្ថលេខា។ បើមិនបានបើកទេ អាចចុះហត្ថលេខាលើ commit តែមួយដោយ{' '}
            <code>-S</code> (S អក្សរធំ)៖
          </p>
          <pre>
            <code>{`git commit -S -m "Add contact page"`}</code>
          </pre>
          <p>
            សម្រាប់ tags, <code>-s</code> (s អក្សរតូច) បង្កើត annotated tag
            ដែលមានហត្ថលេខា។ Signed tags តែងតែជា annotated tags ជានិច្ច ព្រោះ
            lightweight tag គ្រាន់តែជាឈ្មោះមួយ ហើយគ្មានកន្លែងទុកហត្ថលេខាទេ។
            (Tags ត្រូវបានពន្យល់ក្នុងមេរៀន{' '}
            <Link to="/docs/git-tagging">Git Tagging</Link>។)
          </p>
          <pre>
            <code>{`git tag -s v1.0.0 -m "First public release"
git push origin v1.0.0`}</code>
          </pre>
          <div className="doc__note">
            នៅពេលកំណត់ <code>tag.gpgSign true</code> សូម្បីតែ{' '}
            <code>git tag v1.0.1</code> ធម្មតា ក៏ក្លាយជា annotated tag
            ដែលមានហត្ថលេខាដែរ ដូច្នេះ Git ត្រូវការសារ (message)៖ បន្ថែម{' '}
            <code>-m "..."</code> ឬទុកឱ្យ editor បើកឡើង។ ប្រសិនបើ key របស់អ្នកមាន
            passphrase អ្នកត្រូវវាយវា (ឬ <code>ssh-agent</code> ផ្ដល់ឱ្យ)
            រាល់ពេលដែល Git ចុះហត្ថលេខា។
          </div>

          <h2>4. ផ្ទៀងផ្ទាត់ហត្ថលេខានៅលើម៉ាស៊ីនរបស់អ្នក</h2>
          <p>
            ការចុះហត្ថលេខាមិនត្រូវការការរៀបចំបន្ថែមទេ ប៉ុន្តែការ <em>ពិនិត្យ</em>{' '}
            ហត្ថលេខា SSH ត្រូវការបញ្ជី keys ដែលអ្នកទុកចិត្ត។ បើគ្មានបញ្ជីនោះទេ Git
            នឹងបដិសេធ៖
          </p>
          <pre>
            <code>{`$ git verify-commit HEAD
error: gpg.ssh.allowedSignersFile needs to be configured and exist for ssh signature verification`}</code>
          </pre>
          <p>
            បង្កើត file <em>allowed signers</em>។ បន្ទាត់នីមួយៗមាន email address
            មួយ បន្តដោយ public key របស់មនុស្សនោះ៖
          </p>
          <pre>
            <code>{`mkdir -p ~/.config/git
echo "you@example.com $(cat ~/.ssh/id_ed25519.pub)" >> ~/.config/git/allowed_signers
git config --global gpg.ssh.allowedSignersFile ~/.config/git/allowed_signers`}</code>
          </pre>
          <p>
            បន្ថែមមួយបន្ទាត់សម្រាប់មិត្តរួមក្រុមម្នាក់ៗ ដែលអ្នកចង់ពិនិត្យហត្ថលេខារបស់គេ។
            ឥឡូវ Git អាចបង្ហាញ និងផ្ទៀងផ្ទាត់ហត្ថលេខាបានហើយ (hash និង key
            fingerprint របស់អ្នកនឹងខុសពីនេះ)៖
          </p>
          <pre>
            <code>{`$ git log --show-signature -1
commit a28336d60ddc25f3ce517c439576a274d493e62e
Good "git" signature for you@example.com with ED25519 key SHA256:LqjfXwTRt/Rasi+4kR/GJG/pkeV738n6WS9V4B5PCBM
Author: Your Name <you@example.com>
Date:   Tue Nov 3 08:43:11 2026 +0700

    Add contact page

$ git verify-commit HEAD
Good "git" signature for you@example.com with ED25519 key SHA256:LqjfXwTRt/Rasi+4kR/GJG/pkeV738n6WS9V4B5PCBM

$ git verify-tag v1.0.0
Good "git" signature for you@example.com with ED25519 key SHA256:LqjfXwTRt/Rasi+4kR/GJG/pkeV738n6WS9V4B5PCBM`}</code>
          </pre>
          <p>
            <code>git verify-commit</code> និង <code>git verify-tag</code>{' '}
            មិនបង្ហាញអ្វីសោះ ហើយចេញជាមួយ error code សម្រាប់ commit ឬ tag
            ដែលគ្មានហត្ថលេខា ដូច្នេះវាងាយស្រួលប្រើក្នុង scripts។
            ដើម្បីមើលទិដ្ឋភាពរួមនៃ branch ទាំងមូលយ៉ាងរហ័ស placeholder{' '}
            <code>%G?</code> បង្ហាញអក្សរមួយសម្រាប់ commit នីមួយៗ៖ <code>G</code>{' '}
            សម្រាប់ហត្ថលេខាល្អ, <code>N</code> សម្រាប់គ្មានហត្ថលេខា,{' '}
            <code>B</code> សម្រាប់ហត្ថលេខាខូច និង <code>E</code>{' '}
            នៅពេលមិនអាចពិនិត្យហត្ថលេខាបាន៖
          </p>
          <pre>
            <code>{`$ git log --format='%h %G? %s'
a28336d G Add contact page
f389b13 G Add stylesheet
cede5fa N Add index page`}</code>
          </pre>

          <h2>5. បន្ថែម signing key របស់អ្នកទៅ GitHub</h2>
          <p>
            GitHub អាចបង្ហាញ <strong>Verified</strong> បានលុះត្រាតែវាស្គាល់ public
            key របស់អ្នក <em>ជា signing key</em>។ Authentication keys (ប្រើសម្រាប់
            push) និង signing keys ត្រូវបានរាយដាច់ដោយឡែកពីគ្នា ដូច្នេះសូមបន្ថែម key
            ម្ដងទៀត ទោះបីអ្នកប្រើវាសម្រាប់ push រួចហើយក៏ដោយ៖
          </p>
          <ol>
            <li>
              បង្ហាញ public key ហើយ copy វា៖{' '}
              <code>cat ~/.ssh/id_ed25519.pub</code>
            </li>
            <li>
              នៅលើ GitHub បើក <strong>Settings &rarr; SSH and GPG keys</strong>{' '}
              ហើយជ្រើស <strong>New SSH key</strong>។
            </li>
            <li>
              កំណត់ប្រភេទ key ជា <strong>Signing Key</strong> បិទភ្ជាប់ key
              ហើយរក្សាទុក។
            </li>
          </ol>
          <p>
            Email ក្នុង commits របស់អ្នក (<code>git config user.email</code>)
            ក៏ត្រូវតែជា email address ដែលបាន verify នៅលើ GitHub account របស់អ្នកដែរ
            បើមិនដូច្នោះទេ commit នឹងត្រូវសម្គាល់ថា <strong>Unverified</strong>។
            Commits ដែលអ្នកធ្វើក្នុង web editor របស់ GitHub ត្រូវបាន GitHub
            ចុះហត្ថលេខាដោយស្វ័យប្រវត្តិ។
          </p>

          <h2>6. ជម្រើសផ្សេង៖ GPG</h2>
          <p>
            GPG (GnuPG) ជាវិធីចាស់ជាង ហើយនៅតែត្រូវបានប្រើយ៉ាងទូលំទូលាយ។
            វាត្រូវការដំឡើងកម្មវិធី GPG។ ដោយសង្ខេប៖
          </p>
          <pre>
            <code>{`# Create a key; use the same email as your commits
gpg --full-generate-key

# Find the key ID: the part after the slash on the "sec" line
gpg --list-secret-keys --keyid-format=long

# Print the public key to paste into GitHub (New GPG key)
gpg --armor --export 3AA5C34371567BD2

# Tell Git to sign with GPG and this key
git config --global gpg.format openpgp
git config --global user.signingkey 3AA5C34371567BD2`}</code>
          </pre>
          <p>
            <code>3AA5C34371567BD2</code> គ្រាន់តែជាឧទាហរណ៍ សូមប្រើ key ID
            ផ្ទាល់ខ្លួនរបស់អ្នក។ អ្វីៗផ្សេងទៀត (<code>-S</code>, <code>-s</code>,{' '}
            <code>commit.gpgsign</code>, <code>git verify-commit</code>)
            ដំណើរការដូចគ្នា។ GPG keys អាចមានថ្ងៃផុតកំណត់ និងអាចត្រូវបានដកហូត
            (revoke) ដែលអង្គភាពខ្លះតម្រូវ។ ប្រសិនបើអ្នកប្រើ SSH រួចហើយ
            ការចុះហត្ថលេខាដោយ SSH គឺជាជម្រើសដែលសាមញ្ញជាង។
          </p>

          <h2>7. សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command / setting</th>
                  <th>អ្វីដែលវាធ្វើ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>gpg.format ssh</code>
                  </td>
                  <td>ចុះហត្ថលេខាដោយ SSH key ជំនួស GPG</td>
                </tr>
                <tr>
                  <td>
                    <code>user.signingkey</code>
                  </td>
                  <td>Key សម្រាប់ចុះហត្ថលេខា (path នៃ SSH public key ឬ GPG key ID)</td>
                </tr>
                <tr>
                  <td>
                    <code>commit.gpgsign</code> / <code>tag.gpgSign</code>
                  </td>
                  <td>ចុះហត្ថលេខាលើរាល់ commit / tag ដោយស្វ័យប្រវត្តិ</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit -S</code>
                  </td>
                  <td>ចុះហត្ថលេខាលើ commit មួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git tag -s v1.0.0 -m "..."</code>
                  </td>
                  <td>បង្កើត annotated tag ដែលមានហត្ថលេខា</td>
                </tr>
                <tr>
                  <td>
                    <code>gpg.ssh.allowedSignersFile</code>
                  </td>
                  <td>បញ្ជី SSH keys ដែលទុកចិត្ត ត្រូវការសម្រាប់ផ្ទៀងផ្ទាត់នៅលើម៉ាស៊ីន</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --show-signature</code>
                  </td>
                  <td>បង្ហាញស្ថានភាពហត្ថលេខារបស់ commit នីមួយៗ</td>
                </tr>
                <tr>
                  <td>
                    <code>git verify-commit</code> / <code>git verify-tag</code>
                  </td>
                  <td>ពិនិត្យ commit ឬ tag មួយ; បរាជ័យបើវាគ្មានហត្ថលេខាត្រឹមត្រូវ</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-commit" target="_blank" rel="noopener noreferrer">
                  git-commit
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-tag" target="_blank" rel="noopener noreferrer">
                  git-tag
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-verify-commit" target="_blank" rel="noopener noreferrer">
                  git-verify-commit
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-verify-tag" target="_blank" rel="noopener noreferrer">
                  git-verify-tag
                </a>
              </li>
              <li>
                <a href="https://docs.github.com/en/authentication/managing-commit-signature-verification" target="_blank" rel="noopener noreferrer">
                  GitHub Docs: Managing commit signature verification
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-44',
    slug: 'git-cherry-pick-patch',
    title: { en: 'Git Cherry-pick & Patch', km: 'Cherry-pick និង Patch ក្នុង Git' },
    categoryId: 'git-advanced',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Sometimes you need one commit from another branch, not the whole
            branch. <code>git cherry-pick</code> copies a single commit onto
            the branch you are on. Patches go one step further: they turn
            changes into plain text files you can email or hand to someone who
            has no access to your remote.
          </p>

          <h2>1. Copy one commit with cherry-pick</h2>
          <p>
            In <code>hello-git</code>, a <code>release/1.0</code> branch was
            created from the first commit so the live site stays stable. Work
            continued on <code>main</code>, including a bug fix for the
            stylesheet link:
          </p>
          <pre>
            <code>{`$ git log --oneline main
0beb4f9 Style the heading
a5d4f79 Fix stylesheet link
31cfbfa Add contact page
682a6bf Initial website`}</code>
          </pre>
          <p>
            The release needs the fix, but not the new contact page or the new
            heading style. Switch to the release branch and cherry-pick only the
            fix by its hash (yours will differ):
          </p>
          <pre>
            <code>{`$ git switch release/1.0
$ git cherry-pick a5d4f79
[release/1.0 56b7cc0] Fix stylesheet link
 Date: Tue Nov 3 08:46:43 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git log --oneline
56b7cc0 Fix stylesheet link
682a6bf Initial website`}</code>
          </pre>
          <p>
            Git took the <em>change</em> that <code>a5d4f79</code> introduced
            and applied it here as a <strong>new</strong> commit. It keeps the
            original message and author, but gets a new hash (
            <code>56b7cc0</code>) because its parent is different.
          </p>
          <p>Typical reasons to cherry-pick:</p>
          <ul>
            <li>Move a bug fix from <code>main</code> to a release branch.</li>
            <li>Rescue a commit you made on the wrong branch.</li>
            <li>Take one good commit from a branch that will not be merged.</li>
          </ul>
          <div className="doc__note">
            Cherry-picking duplicates commits: the same change now exists twice
            with different hashes. Use it for a few selected commits. To bring
            a whole branch over, merge or rebase it instead (see{' '}
            <Link to="/docs/git-merge">Git Merge</Link> and{' '}
            <Link to="/docs/git-rebase">Git Rebase</Link>).
          </div>

          <h2>2. Useful options: -x, ranges and -n</h2>
          <p>
            <code>-x</code> adds a line to the message recording where the
            commit came from. This helps later when someone wonders why the fix
            appears on two branches. Here is the same pick made with{' '}
            <code>-x</code>:
          </p>
          <pre>
            <code>{`$ git cherry-pick -x a5d4f79
$ git log -1
commit 735f5bfc1d914db032be630d1bd570599731fa1a
Author: Your Name <you@example.com>
Date:   Tue Nov 3 08:46:43 2026 +0700

    Fix stylesheet link

    (cherry picked from commit a5d4f79b242e9a7da028004513634dab100e2bab)`}</code>
          </pre>
          <p>
            You can pass several hashes, or a range. In a range{' '}
            <code>A..B</code>, commit <code>A</code> itself is <em>not</em>{' '}
            included; write <code>A^..B</code> to include it. Commits are
            applied oldest first:
          </p>
          <pre>
            <code>{`# Two separate commits
git cherry-pick 31cfbfa a5d4f79

# Every commit from 31cfbfa up to and including a5d4f79
git cherry-pick 31cfbfa^..a5d4f79`}</code>
          </pre>
          <p>
            <code>-n</code> (<code>--no-commit</code>) applies the changes to
            your working tree and staging area but does not commit, so you can
            combine several picks into one commit or adjust them first. Say the
            last two commits on <code>main</code> added <code>about.html</code>{' '}
            and updated <code>README.md</code>:
          </p>
          <pre>
            <code>{`$ git cherry-pick -n main~1 main
$ git status --short
M  README.md
A  about.html
$ git commit -m "Backport about page and README update"`}</code>
          </pre>

          <h2>3. When a cherry-pick conflicts</h2>
          <p>
            Suppose <code>main</code> later reworded the welcome paragraph in{' '}
            <code>index.html</code>, while <code>release/1.0</code> changed the
            same line to show the version number. Git cannot apply that commit
            cleanly, so it stops:
          </p>
          <pre>
            <code>{`$ git cherry-pick da1d425
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
error: could not apply da1d425... Update welcome text
hint: After resolving the conflicts, mark them with
hint: "git add/rm <pathspec>", then run
hint: "git cherry-pick --continue".
hint: You can instead skip this commit with "git cherry-pick --skip".
hint: To abort and get back to the state before "git cherry-pick",
hint: run "git cherry-pick --abort".`}</code>
          </pre>
          <p>
            Open the file, fix the marked lines (exactly as in{' '}
            <Link to="/docs/git-merge-conflicts">Git Merge Conflicts</Link>),
            then stage it and continue:
          </p>
          <pre>
            <code>{`git add index.html
git cherry-pick --continue

# Or give up and return to where you started:
git cherry-pick --abort`}</code>
          </pre>
          <p>
            <code>--skip</code> drops the current commit and moves on to the
            next one when you are picking a range.
          </p>

          <h2>4. Share uncommitted changes as a patch</h2>
          <p>
            A <em>patch</em> is the output of <code>git diff</code> saved to a
            file. Anyone can apply it to their own copy of the project, even
            without access to your remote:
          </p>
          <pre>
            <code>{`$ git diff > change.patch
$ cat change.patch
diff --git a/style.css b/style.css
index 9d23ceb..ea8a6c4 100644
--- a/style.css
+++ b/style.css
@@ -1,3 +1,3 @@
 body {
-  font-family: sans-serif;
+  font-family: Georgia, serif;
 }`}</code>
          </pre>
          <p>
            <code>git diff</code> shows only unstaged changes; use{' '}
            <code>git diff --staged &gt; change.patch</code> for staged ones
            (this also includes new files once they are staged). The person who
            receives the file checks it first, then applies it:
          </p>
          <pre>
            <code>{`# Does it apply cleanly? Prints nothing if yes.
git apply --check change.patch

# Apply it to the working tree
git apply change.patch`}</code>
          </pre>
          <p>
            If the files have changed too much, <code>--check</code> reports{' '}
            <code>error: patch failed</code> and nothing is touched.{' '}
            <code>git apply</code> only changes files; it does not create a
            commit, so the receiver reviews, stages and commits as usual.
          </p>

          <h2>5. Send commits with format-patch and am</h2>
          <p>
            To share finished commits, including their message, author and
            date, use <code>git format-patch</code>. It writes one file per
            commit. Here <code>feature/contact-page</code> has two commits that
            are not on <code>origin/main</code> yet:
          </p>
          <pre>
            <code>{`# The latest commit only (or: git format-patch -1 <hash>)
$ git format-patch -1
0001-Link-contact-page-from-README.patch

# Every commit on this branch that is not on origin/main
$ git format-patch origin/main..HEAD
0001-Add-contact-page.patch
0002-Link-contact-page-from-README.patch`}</code>
          </pre>
          <p>Each file looks like an email, with the diff below the message:</p>
          <pre>
            <code>{`From 9450b5fef1b14c85d4173c8c9474f8004af82f25 Mon Sep 17 00:00:00 2001
From: Your Name <you@example.com>
Date: Tue, 3 Nov 2026 08:38:23 +0700
Subject: [PATCH 1/2] Add contact page

---
 contact.html | 2 ++
 1 file changed, 2 insertions(+)
 create mode 100644 contact.html
...`}</code>
          </pre>
          <p>
            The receiver turns the files back into commits with{' '}
            <code>git am</code> (&ldquo;apply mailbox&rdquo;):
          </p>
          <pre>
            <code>{`$ git am 0001-Add-contact-page.patch 0002-Link-contact-page-from-README.patch
Applying: Add contact page
Applying: Link contact page from README`}</code>
          </pre>
          <p>
            If a patch does not apply, fix the problem and run{' '}
            <code>git am --continue</code>, or <code>git am --abort</code> to
            undo the whole run. <code>git am -3</code> lets Git fall back to a
            three-way merge, which often resolves small differences.
          </p>
          <p>
            Patches are used where there is no shared remote: projects that
            review changes by email (the Linux kernel and Git itself, using{' '}
            <code>git send-email</code>), air-gapped machines, or simply sending
            a fix to someone as an attachment.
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
                    <code>git cherry-pick &lt;hash&gt;</code>
                  </td>
                  <td>Copy one commit onto the current branch</td>
                </tr>
                <tr>
                  <td>
                    <code>git cherry-pick -x &lt;hash&gt;</code>
                  </td>
                  <td>Same, and record the original hash in the message</td>
                </tr>
                <tr>
                  <td>
                    <code>git cherry-pick A^..B</code>
                  </td>
                  <td>Copy a range of commits, A included</td>
                </tr>
                <tr>
                  <td>
                    <code>git cherry-pick -n</code>
                  </td>
                  <td>Apply the changes without committing</td>
                </tr>
                <tr>
                  <td>
                    <code>--continue</code> / <code>--skip</code> /{' '}
                    <code>--abort</code>
                  </td>
                  <td>Go on after a conflict / drop this commit / cancel</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff &gt; change.patch</code>
                  </td>
                  <td>Save uncommitted changes as a patch file</td>
                </tr>
                <tr>
                  <td>
                    <code>git apply --check</code> / <code>git apply</code>
                  </td>
                  <td>Test / apply a patch to the working tree</td>
                </tr>
                <tr>
                  <td>
                    <code>git format-patch origin/main..HEAD</code>
                  </td>
                  <td>Write one patch file per commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git am *.patch</code>
                  </td>
                  <td>Turn patch files back into commits</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-cherry-pick" target="_blank" rel="noopener noreferrer">
                  git-cherry-pick
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-apply" target="_blank" rel="noopener noreferrer">
                  git-apply
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-format-patch" target="_blank" rel="noopener noreferrer">
                  git-format-patch
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-am" target="_blank" rel="noopener noreferrer">
                  git-am
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            ពេលខ្លះអ្នកត្រូវការតែ commit មួយពី branch ផ្សេង មិនមែន branch
            ទាំងមូលទេ។ <code>git cherry-pick</code> ចម្លង commit តែមួយមកដាក់លើ
            branch ដែលអ្នកកំពុងនៅ។ Patches ទៅមុខមួយជំហានទៀត៖
            វាបំប្លែងការផ្លាស់ប្ដូរទៅជា text files ធម្មតា ដែលអ្នកអាចផ្ញើតាម email
            ឬប្រគល់ឱ្យអ្នកដែលមិនអាចចូល remote របស់អ្នកបាន។
          </p>

          <h2>1. ចម្លង commit មួយដោយ cherry-pick</h2>
          <p>
            ក្នុង <code>hello-git</code> branch <code>release/1.0</code>{' '}
            ត្រូវបានបង្កើតពី commit ដំបូង ដើម្បីឱ្យគេហទំព័រដែលកំពុងដំណើរការនៅតែមានស្ថិរភាព។
            ការងារបានបន្តនៅលើ <code>main</code> រួមទាំងការជួសជុល bug
            នៃតំណភ្ជាប់ stylesheet៖
          </p>
          <pre>
            <code>{`$ git log --oneline main
0beb4f9 Style the heading
a5d4f79 Fix stylesheet link
31cfbfa Add contact page
682a6bf Initial website`}</code>
          </pre>
          <p>
            Release ត្រូវការការជួសជុលនេះ ប៉ុន្តែមិនត្រូវការទំព័រ contact ថ្មី
            ឬ style ថ្មីរបស់ heading ទេ។ ប្ដូរទៅ release branch ហើយ cherry-pick
            តែការជួសជុលនោះតាម hash របស់វា (hash របស់អ្នកនឹងខុសពីនេះ)៖
          </p>
          <pre>
            <code>{`$ git switch release/1.0
$ git cherry-pick a5d4f79
[release/1.0 56b7cc0] Fix stylesheet link
 Date: Tue Nov 3 08:46:43 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git log --oneline
56b7cc0 Fix stylesheet link
682a6bf Initial website`}</code>
          </pre>
          <p>
            Git បានយក <em>ការផ្លាស់ប្ដូរ</em> ដែល <code>a5d4f79</code>{' '}
            បាននាំមក ហើយអនុវត្តវានៅទីនេះជា commit <strong>ថ្មី</strong>។
            វារក្សាសារ និង author ដើម ប៉ុន្តែទទួលបាន hash ថ្មី (
            <code>56b7cc0</code>) ព្រោះ parent របស់វាខុសគ្នា។
          </p>
          <p>ហេតុផលទូទៅក្នុងការ cherry-pick៖</p>
          <ul>
            <li>យកការជួសជុល bug ពី <code>main</code> ទៅ release branch។</li>
            <li>សង្គ្រោះ commit ដែលអ្នកបានធ្វើលើ branch ខុស។</li>
            <li>យក commit ល្អមួយពី branch ដែលនឹងមិនត្រូវបាន merge។</li>
          </ul>
          <div className="doc__note">
            Cherry-pick បង្កើត commits ស្ទួន៖ ការផ្លាស់ប្ដូរដដែលឥឡូវមានពីរដង
            ដោយមាន hash ខុសគ្នា។ ប្រើវាសម្រាប់ commits ដែលបានជ្រើសរើសតែប៉ុន្មាន។
            ដើម្បីនាំ branch ទាំងមូលមក សូម merge ឬ rebase វាជំនួសវិញ (មើល{' '}
            <Link to="/docs/git-merge">Git Merge</Link> និង{' '}
            <Link to="/docs/git-rebase">Git Rebase</Link>)។
          </div>

          <h2>2. Options មានប្រយោជន៍៖ -x, ranges និង -n</h2>
          <p>
            <code>-x</code> បន្ថែមបន្ទាត់មួយទៅក្នុងសារ ដើម្បីកត់ត្រាថា commit
            នេះមកពីណា។ វាជួយនៅពេលក្រោយ ពេលនរណាម្នាក់ឆ្ងល់ថាហេតុអ្វីការជួសជុលនេះមាននៅលើ
            branch ពីរ។ នេះគឺជា pick ដដែល ប៉ុន្តែធ្វើជាមួយ <code>-x</code>៖
          </p>
          <pre>
            <code>{`$ git cherry-pick -x a5d4f79
$ git log -1
commit 735f5bfc1d914db032be630d1bd570599731fa1a
Author: Your Name <you@example.com>
Date:   Tue Nov 3 08:46:43 2026 +0700

    Fix stylesheet link

    (cherry picked from commit a5d4f79b242e9a7da028004513634dab100e2bab)`}</code>
          </pre>
          <p>
            អ្នកអាចផ្ដល់ hash ច្រើន ឬ range មួយ។ ក្នុង range <code>A..B</code>{' '}
            commit <code>A</code> ខ្លួនឯង <em>មិន</em>ត្រូវបានរាប់បញ្ចូលទេ
            សូមសរសេរ <code>A^..B</code> ដើម្បីរាប់បញ្ចូលវា។ Commits
            ត្រូវបានអនុវត្តពីចាស់បំផុតទៅថ្មីបំផុត៖
          </p>
          <pre>
            <code>{`# Two separate commits
git cherry-pick 31cfbfa a5d4f79

# Every commit from 31cfbfa up to and including a5d4f79
git cherry-pick 31cfbfa^..a5d4f79`}</code>
          </pre>
          <p>
            <code>-n</code> (<code>--no-commit</code>) អនុវត្តការផ្លាស់ប្ដូរទៅ
            working tree និង staging area ប៉ុន្តែមិន commit ទេ ដូច្នេះអ្នកអាចរួមបញ្ចូល
            picks ច្រើនទៅក្នុង commit តែមួយ ឬកែសម្រួលវាជាមុនសិន។ ឧបមាថា commits
            ពីរចុងក្រោយនៅលើ <code>main</code> បានបន្ថែម <code>about.html</code>{' '}
            និងកែ <code>README.md</code>៖
          </p>
          <pre>
            <code>{`$ git cherry-pick -n main~1 main
$ git status --short
M  README.md
A  about.html
$ git commit -m "Backport about page and README update"`}</code>
          </pre>

          <h2>3. ពេល cherry-pick មាន conflict</h2>
          <p>
            ឧបមាថាក្រោយមក <code>main</code> បានកែពាក្យក្នុងកថាខណ្ឌស្វាគមន៍នៃ{' '}
            <code>index.html</code> ខណៈពេលដែល <code>release/1.0</code>{' '}
            បានកែបន្ទាត់ដដែលនោះ ដើម្បីបង្ហាញលេខកំណែ។ Git មិនអាចអនុវត្ត commit
            នោះដោយរលូនបានទេ ដូច្នេះវាឈប់៖
          </p>
          <pre>
            <code>{`$ git cherry-pick da1d425
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
error: could not apply da1d425... Update welcome text
hint: After resolving the conflicts, mark them with
hint: "git add/rm <pathspec>", then run
hint: "git cherry-pick --continue".
hint: You can instead skip this commit with "git cherry-pick --skip".
hint: To abort and get back to the state before "git cherry-pick",
hint: run "git cherry-pick --abort".`}</code>
          </pre>
          <p>
            បើក file កែបន្ទាត់ដែលត្រូវបានសម្គាល់ (ដូចគ្នាបេះបិទនឹងមេរៀន{' '}
            <Link to="/docs/git-merge-conflicts">Git Merge Conflicts</Link>)
            រួច stage វា ហើយបន្ត៖
          </p>
          <pre>
            <code>{`git add index.html
git cherry-pick --continue

# Or give up and return to where you started:
git cherry-pick --abort`}</code>
          </pre>
          <p>
            <code>--skip</code> បោះបង់ commit បច្ចុប្បន្ន ហើយបន្តទៅ commit
            បន្ទាប់ នៅពេលអ្នកកំពុង pick range មួយ។
          </p>

          <h2>4. ចែករំលែកការផ្លាស់ប្ដូរដែលមិនទាន់ commit ជា patch</h2>
          <p>
            <em>Patch</em> គឺជាលទ្ធផលរបស់ <code>git diff</code>{' '}
            ដែលរក្សាទុកក្នុង file មួយ។ អ្នកណាក៏អាចអនុវត្តវាទៅលើ copy នៃ project
            របស់ខ្លួនបាន ទោះបីមិនអាចចូល remote របស់អ្នកក៏ដោយ៖
          </p>
          <pre>
            <code>{`$ git diff > change.patch
$ cat change.patch
diff --git a/style.css b/style.css
index 9d23ceb..ea8a6c4 100644
--- a/style.css
+++ b/style.css
@@ -1,3 +1,3 @@
 body {
-  font-family: sans-serif;
+  font-family: Georgia, serif;
 }`}</code>
          </pre>
          <p>
            <code>git diff</code> បង្ហាញតែការផ្លាស់ប្ដូរដែលមិនទាន់ stage ប៉ុណ្ណោះ
            សូមប្រើ <code>git diff --staged &gt; change.patch</code>{' '}
            សម្រាប់ការផ្លាស់ប្ដូរដែលបាន stage (វាក៏រាប់បញ្ចូល files ថ្មីដែរ
            នៅពេលវាត្រូវបាន stage)។ អ្នកដែលទទួល file ពិនិត្យវាជាមុនសិន
            រួចទើបអនុវត្ត៖
          </p>
          <pre>
            <code>{`# Does it apply cleanly? Prints nothing if yes.
git apply --check change.patch

# Apply it to the working tree
git apply change.patch`}</code>
          </pre>
          <p>
            ប្រសិនបើ files បានផ្លាស់ប្ដូរច្រើនពេក <code>--check</code> រាយការណ៍{' '}
            <code>error: patch failed</code> ហើយគ្មាន file ណាត្រូវបានប៉ះពាល់ទេ។{' '}
            <code>git apply</code> គ្រាន់តែកែ files ប៉ុណ្ណោះ វាមិនបង្កើត commit
            ទេ ដូច្នេះអ្នកទទួល review, stage និង commit ដូចធម្មតា។
          </p>

          <h2>5. ផ្ញើ commits ដោយ format-patch និង am</h2>
          <p>
            ដើម្បីចែករំលែក commits ដែលរួចរាល់ រួមទាំងសារ author និងកាលបរិច្ឆេទ
            សូមប្រើ <code>git format-patch</code>។ វាសរសេរ file មួយសម្រាប់ commit
            នីមួយៗ។ នៅទីនេះ <code>feature/contact-page</code> មាន commits
            ពីរដែលមិនទាន់មាននៅលើ <code>origin/main</code>៖
          </p>
          <pre>
            <code>{`# The latest commit only (or: git format-patch -1 <hash>)
$ git format-patch -1
0001-Link-contact-page-from-README.patch

# Every commit on this branch that is not on origin/main
$ git format-patch origin/main..HEAD
0001-Add-contact-page.patch
0002-Link-contact-page-from-README.patch`}</code>
          </pre>
          <p>File នីមួយៗមើលទៅដូច email មួយ ដោយមាន diff នៅខាងក្រោមសារ៖</p>
          <pre>
            <code>{`From 9450b5fef1b14c85d4173c8c9474f8004af82f25 Mon Sep 17 00:00:00 2001
From: Your Name <you@example.com>
Date: Tue, 3 Nov 2026 08:38:23 +0700
Subject: [PATCH 1/2] Add contact page

---
 contact.html | 2 ++
 1 file changed, 2 insertions(+)
 create mode 100644 contact.html
...`}</code>
          </pre>
          <p>
            អ្នកទទួលបំប្លែង files ទាំងនោះត្រឡប់ទៅជា commits វិញដោយ{' '}
            <code>git am</code> (&ldquo;apply mailbox&rdquo;)៖
          </p>
          <pre>
            <code>{`$ git am 0001-Add-contact-page.patch 0002-Link-contact-page-from-README.patch
Applying: Add contact page
Applying: Link contact page from README`}</code>
          </pre>
          <p>
            ប្រសិនបើ patch មួយអនុវត្តមិនបាន សូមដោះស្រាយបញ្ហា ហើយរត់{' '}
            <code>git am --continue</code> ឬ <code>git am --abort</code>{' '}
            ដើម្បីលុបចោលដំណើរការទាំងមូល។ <code>git am -3</code> អនុញ្ញាតឱ្យ Git
            ប្រើ three-way merge ជាជម្រើសបម្រុង ដែលច្រើនតែដោះស្រាយភាពខុសគ្នាតូចៗបាន។
          </p>
          <p>
            Patches ត្រូវបានប្រើនៅកន្លែងដែលគ្មាន remote រួម៖ projects ដែល review
            ការផ្លាស់ប្ដូរតាម email (Linux kernel និង Git ខ្លួនឯង ដោយប្រើ{' '}
            <code>git send-email</code>) ម៉ាស៊ីនដែលផ្ដាច់ពីបណ្ដាញ (air-gapped)
            ឬគ្រាន់តែផ្ញើការជួសជុលមួយទៅនរណាម្នាក់ជាឯកសារភ្ជាប់។
          </p>

          <h2>6. សេចក្ដីសង្ខេប</h2>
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
                    <code>git cherry-pick &lt;hash&gt;</code>
                  </td>
                  <td>ចម្លង commit មួយមកដាក់លើ branch បច្ចុប្បន្ន</td>
                </tr>
                <tr>
                  <td>
                    <code>git cherry-pick -x &lt;hash&gt;</code>
                  </td>
                  <td>ដូចខាងលើ ហើយកត់ត្រា hash ដើមក្នុងសារ</td>
                </tr>
                <tr>
                  <td>
                    <code>git cherry-pick A^..B</code>
                  </td>
                  <td>ចម្លង range នៃ commits ដោយរាប់បញ្ចូល A</td>
                </tr>
                <tr>
                  <td>
                    <code>git cherry-pick -n</code>
                  </td>
                  <td>អនុវត្តការផ្លាស់ប្ដូរដោយមិន commit</td>
                </tr>
                <tr>
                  <td>
                    <code>--continue</code> / <code>--skip</code> /{' '}
                    <code>--abort</code>
                  </td>
                  <td>បន្តក្រោយ conflict / បោះបង់ commit នេះ / លុបចោល</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff &gt; change.patch</code>
                  </td>
                  <td>រក្សាទុកការផ្លាស់ប្ដូរដែលមិនទាន់ commit ជា patch file</td>
                </tr>
                <tr>
                  <td>
                    <code>git apply --check</code> / <code>git apply</code>
                  </td>
                  <td>សាកល្បង / អនុវត្ត patch ទៅ working tree</td>
                </tr>
                <tr>
                  <td>
                    <code>git format-patch origin/main..HEAD</code>
                  </td>
                  <td>សរសេរ patch file មួយសម្រាប់ commit នីមួយៗ</td>
                </tr>
                <tr>
                  <td>
                    <code>git am *.patch</code>
                  </td>
                  <td>បំប្លែង patch files ត្រឡប់ទៅជា commits វិញ</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-cherry-pick" target="_blank" rel="noopener noreferrer">
                  git-cherry-pick
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-apply" target="_blank" rel="noopener noreferrer">
                  git-apply
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-format-patch" target="_blank" rel="noopener noreferrer">
                  git-format-patch
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-am" target="_blank" rel="noopener noreferrer">
                  git-am
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-45',
    slug: 'git-merge-conflicts',
    title: { en: 'Git Merge Conflicts', km: 'Merge Conflicts ក្នុង Git' },
    categoryId: 'git-advanced',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A merge conflict is not an error. It is Git telling you that two
            branches changed the same part of a file and it will not guess which
            version is right. This lesson creates a conflict on purpose, explains
            the markers Git writes into the file, and shows every way to resolve
            or cancel it.
          </p>

          <h2>1. Why conflicts happen</h2>
          <p>
            When you merge, Git compares both branches with their common
            ancestor (the <em>merge base</em>). Changes to different files, or
            to different parts of the same file, are combined automatically. A
            conflict happens only when:
          </p>
          <ul>
            <li>both branches changed the same lines (or lines right next to each other), or</li>
            <li>one branch edited a file that the other branch deleted or renamed.</li>
          </ul>
          <p>
            Git cannot know whether you want one version, the other, or a mix,
            so it pauses the merge and asks you to decide.
          </p>

          <h2>2. Create a conflict step by step</h2>
          <p>
            Start in <code>hello-git</code> on <code>main</code>. Change the
            heading in <code>index.html</code> on a feature branch, then change
            the same line differently on <code>main</code>:
          </p>
          <pre>
            <code>{`git switch -c feature/new-heading
# edit index.html: <h1>Hello from the feature branch!</h1>
git commit -am "Change heading on feature branch"

git switch main
# edit index.html: <h1>Welcome to hello-git</h1>
git commit -am "Change heading on main"`}</code>
          </pre>
          <p>Now merge the feature branch into <code>main</code>:</p>
          <pre>
            <code>{`$ git merge feature/new-heading
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
Automatic merge failed; fix conflicts and then commit the result.`}</code>
          </pre>
          <p>
            The merge is now <em>in progress</em>. Nothing is lost: both commits
            are safe, and Git is waiting for you.
          </p>

          <h2>3. Read the conflict markers</h2>
          <p>
            Git writes both versions into the file, surrounded by markers:
          </p>
          <pre>
            <code>{`<body>
<<<<<<< HEAD
  <h1>Welcome to hello-git</h1>
=======
  <h1>Hello from the feature branch!</h1>
>>>>>>> feature/new-heading
  <p>Welcome to my website.</p>
</body>`}</code>
          </pre>
          <ul>
            <li>
              <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> starts{' '}
              <strong>your</strong> side: the branch you are on (
              <code>main</code>).
            </li>
            <li>
              <code>=======</code> separates the two versions.
            </li>
            <li>
              <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; feature/new-heading</code> ends{' '}
              <strong>their</strong> side: the branch you are merging in.
            </li>
          </ul>
          <p>
            Lines outside the markers (like the <code>&lt;p&gt;</code>) merged
            without trouble. It often helps to also see what the line looked
            like <em>before</em> either change. Turn on the{' '}
            <code>zdiff3</code> style (Git 2.35 or newer) and Git adds a third
            section with the original text:
          </p>
          <pre>
            <code>{`$ git config --global merge.conflictStyle zdiff3

# After the next conflicting merge, index.html contains:
<<<<<<< HEAD
  <h1>Welcome to hello-git</h1>
||||||| f3dc331
  <h1>Hello, Git!</h1>
=======
  <h1>Hello from the feature branch!</h1>
>>>>>>> feature/new-heading`}</code>
          </pre>

          <h2>4. Inspect the conflict</h2>
          <p>
            <code>git status</code> tells you which files need attention and
            what to do next:
          </p>
          <pre>
            <code>{`$ git status
On branch main
You have unmerged paths.
  (fix conflicts and run "git commit")
  (use "git merge --abort" to abort the merge)

Unmerged paths:
  (use "git add <file>..." to mark resolution)
	both modified:   index.html`}</code>
          </pre>
          <p>
            During a conflict, <code>git diff</code> shows a{' '}
            <em>combined diff</em> with two columns of <code>+</code>/
            <code>-</code> signs, one for each side. To list just the
            conflicted files:
          </p>
          <pre>
            <code>{`git diff --name-only --diff-filter=U`}</code>
          </pre>

          <h2>5. Resolve, take one side, or abort</h2>
          <h3>Edit the file</h3>
          <p>
            Open <code>index.html</code>, write the version you want, and delete
            all three marker lines. You may keep one side, the other, or a
            combination:
          </p>
          <pre>
            <code>{`<body>
  <h1>Welcome to hello-git, from the feature branch!</h1>
  <p>Welcome to my website.</p>
</body>`}</code>
          </pre>
          <p>
            Then <code>git add</code> the file to mark it resolved, and finish
            the merge with <code>git commit</code> or{' '}
            <code>git merge --continue</code> (both open the editor with a
            ready-made merge message):
          </p>
          <pre>
            <code>{`$ git add index.html
$ git merge --continue
[main d6bd701] Merge branch 'feature/new-heading'

$ git log --oneline --graph
*   d6bd701 Merge branch 'feature/new-heading'
|\\
| * 0b4e743 Change heading on feature branch
* | 58c5363 Change heading on main
|/
* f3dc331 Initial website`}</code>
          </pre>
          <h3>Take one side for a whole file</h3>
          <pre>
            <code>{`# Keep the version from the branch you are on
git checkout --ours index.html
# ...or the version from the branch being merged in
git checkout --theirs index.html

# The same with the newer command
git restore --ours index.html
git restore --theirs index.html

# Either way, mark it resolved afterwards
git add index.html`}</code>
          </pre>
          <h3>Use a merge tool</h3>
          <p>
            <code>git mergetool</code> opens each conflicted file in a visual
            tool. <code>git mergetool --tool-help</code> lists the tools Git
            knows, for example VS Code:
          </p>
          <pre>
            <code>{`git config --global merge.tool vscode
git config --global mergetool.keepBackup false   # no leftover .orig files
git mergetool`}</code>
          </pre>
          <h3>Abort</h3>
          <p>
            To cancel the merge and return to exactly where you were before it:
          </p>
          <pre>
            <code>{`git merge --abort`}</code>
          </pre>
          <div className="doc__note">
            <code>git merge --abort</code> throws away any resolutions you have
            made so far, and <code>--ours</code>/<code>--theirs</code> overwrite
            the whole file, including your manual edits. Commit or stash
            unrelated work before you start a merge, so an abort only touches
            the merge itself.
          </div>
          <p>
            Conflicts during <Link to="/docs/git-rebase">rebase</Link> and{' '}
            <Link to="/docs/git-cherry-pick-patch">cherry-pick</Link> look and
            are resolved the same way, finishing with{' '}
            <code>git rebase --continue</code> or{' '}
            <code>git cherry-pick --continue</code>; note that during a rebase{' '}
            <code>--ours</code> and <code>--theirs</code> are swapped, because
            your commits are being replayed onto the other branch.
          </p>

          <h2>6. Avoid conflicts (and repeat fixes)</h2>
          <ul>
            <li>
              Keep branches short-lived and merge often, so they do not drift
              far apart.
            </li>
            <li>
              Update your branch from <code>main</code> regularly (
              <code>git merge main</code> or <code>git rebase main</code>).
            </li>
            <li>
              Make small, focused commits; avoid reformatting a whole file in
              the same commit as a real change.
            </li>
            <li>
              Agree on a code formatter and line endings, so whitespace changes
              do not fight each other (see{' '}
              <Link to="/docs/git-gitattributes">Git .gitattributes</Link>).
            </li>
            <li>Talk to teammates before large edits to shared files.</li>
          </ul>
          <p>
            If you resolve the same conflict again and again (for example while
            rebasing a long branch several times), turn on{' '}
            <strong>rerere</strong> (&ldquo;reuse recorded resolution&rdquo;).
            Git remembers how you fixed a conflict and applies the same fix next
            time; you still review and <code>git add</code> the result:
          </p>
          <pre>
            <code>{`$ git config --global rerere.enabled true
$ git merge feature/new-heading
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
Resolved 'index.html' using previous resolution.
Automatic merge failed; fix conflicts and then commit the result.`}</code>
          </pre>

          <h2>7. Summary</h2>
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
                    <code>git status</code>
                  </td>
                  <td>Show conflicted files and the next steps</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff</code>
                  </td>
                  <td>Show both sides of each conflict</td>
                </tr>
                <tr>
                  <td>
                    <code>git add &lt;file&gt;</code>
                  </td>
                  <td>Mark a file as resolved</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --continue</code> / <code>git commit</code>
                  </td>
                  <td>Finish the merge</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --abort</code>
                  </td>
                  <td>Cancel the merge and go back</td>
                </tr>
                <tr>
                  <td>
                    <code>git restore --ours/--theirs &lt;file&gt;</code>
                  </td>
                  <td>Take one side for a whole file</td>
                </tr>
                <tr>
                  <td>
                    <code>merge.conflictStyle zdiff3</code>
                  </td>
                  <td>Also show the original text in conflicts</td>
                </tr>
                <tr>
                  <td>
                    <code>git mergetool</code>
                  </td>
                  <td>Resolve in a visual tool</td>
                </tr>
                <tr>
                  <td>
                    <code>rerere.enabled true</code>
                  </td>
                  <td>Reuse resolutions you have made before</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-merge" target="_blank" rel="noopener noreferrer">
                  git-merge
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-mergetool" target="_blank" rel="noopener noreferrer">
                  git-mergetool
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-rerere" target="_blank" rel="noopener noreferrer">
                  git-rerere
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging" target="_blank" rel="noopener noreferrer">
                  Pro Git: Basic Branching and Merging
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Merge conflict មិនមែនជា error ទេ។ វាគឺជា Git ប្រាប់អ្នកថា branches
            ពីរបានកែផ្នែកដដែលនៃ file មួយ ហើយវានឹងមិនទាយថាកំណែមួយណាត្រឹមត្រូវនោះទេ។
            មេរៀននេះបង្កើត conflict ដោយចេតនា ពន្យល់សញ្ញាសម្គាល់ (markers) ដែល Git
            សរសេរចូលក្នុង file និងបង្ហាញគ្រប់វិធីដើម្បីដោះស្រាយ ឬលុបចោលវា។
          </p>

          <h2>1. ហេតុអ្វី conflicts កើតឡើង</h2>
          <p>
            ពេលអ្នក merge Git ប្រៀបធៀប branches ទាំងពីរជាមួយបុព្វបុរសរួមរបស់វា (
            <em>merge base</em>)។ ការផ្លាស់ប្ដូរលើ files ផ្សេងគ្នា
            ឬលើផ្នែកផ្សេងគ្នានៃ file ដដែល ត្រូវបានបញ្ចូលគ្នាដោយស្វ័យប្រវត្តិ។
            Conflict កើតឡើងតែនៅពេល៖
          </p>
          <ul>
            <li>branches ទាំងពីរបានកែបន្ទាត់ដដែល (ឬបន្ទាត់ដែលនៅជាប់គ្នា) ឬ</li>
            <li>branch មួយបានកែ file ដែល branch មួយទៀតបានលុប ឬប្ដូរឈ្មោះ។</li>
          </ul>
          <p>
            Git មិនអាចដឹងថាអ្នកចង់បានកំណែមួយ កំណែមួយទៀត ឬលាយគ្នានោះទេ
            ដូច្នេះវាផ្អាក merge ហើយសុំឱ្យអ្នកសម្រេចចិត្ត។
          </p>

          <h2>2. បង្កើត conflict មួយជំហានម្ដងៗ</h2>
          <p>
            ចាប់ផ្ដើមក្នុង <code>hello-git</code> នៅលើ <code>main</code>។ កែ
            heading ក្នុង <code>index.html</code> នៅលើ feature branch មួយ
            រួចកែបន្ទាត់ដដែលនោះឱ្យខុសពីនេះនៅលើ <code>main</code>៖
          </p>
          <pre>
            <code>{`git switch -c feature/new-heading
# edit index.html: <h1>Hello from the feature branch!</h1>
git commit -am "Change heading on feature branch"

git switch main
# edit index.html: <h1>Welcome to hello-git</h1>
git commit -am "Change heading on main"`}</code>
          </pre>
          <p>ឥឡូវ merge feature branch ចូល <code>main</code>៖</p>
          <pre>
            <code>{`$ git merge feature/new-heading
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
Automatic merge failed; fix conflicts and then commit the result.`}</code>
          </pre>
          <p>
            ឥឡូវ merge <em>កំពុងដំណើរការ</em>។ គ្មានអ្វីបាត់បង់ទេ៖ commits
            ទាំងពីរនៅមានសុវត្ថិភាព ហើយ Git កំពុងរង់ចាំអ្នក។
          </p>

          <h2>3. អានសញ្ញាសម្គាល់ conflict</h2>
          <p>Git សរសេរកំណែទាំងពីរចូលក្នុង file ដោយមាន markers នៅជុំវិញ៖</p>
          <pre>
            <code>{`<body>
<<<<<<< HEAD
  <h1>Welcome to hello-git</h1>
=======
  <h1>Hello from the feature branch!</h1>
>>>>>>> feature/new-heading
  <p>Welcome to my website.</p>
</body>`}</code>
          </pre>
          <ul>
            <li>
              <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> ចាប់ផ្ដើមផ្នែក{' '}
              <strong>របស់អ្នក</strong>៖ branch ដែលអ្នកកំពុងនៅ (
              <code>main</code>)។
            </li>
            <li>
              <code>=======</code> ខណ្ឌចែកកំណែទាំងពីរ។
            </li>
            <li>
              <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; feature/new-heading</code>{' '}
              បញ្ចប់ផ្នែក <strong>របស់គេ</strong>៖ branch ដែលអ្នកកំពុង merge ចូល។
            </li>
          </ul>
          <p>
            បន្ទាត់នៅក្រៅ markers (ដូចជា <code>&lt;p&gt;</code>) ត្រូវបាន merge
            ដោយគ្មានបញ្ហា។ ជារឿយៗ វាមានប្រយោជន៍ក្នុងការមើលថាបន្ទាត់នោះមានរូបរាងយ៉ាងណា{' '}
            <em>មុន</em>ការផ្លាស់ប្ដូរទាំងពីរ។ បើក style <code>zdiff3</code>{' '}
            (Git 2.35 ឬថ្មីជាង) ហើយ Git នឹងបន្ថែមផ្នែកទីបីដែលមានអត្ថបទដើម៖
          </p>
          <pre>
            <code>{`$ git config --global merge.conflictStyle zdiff3

# After the next conflicting merge, index.html contains:
<<<<<<< HEAD
  <h1>Welcome to hello-git</h1>
||||||| f3dc331
  <h1>Hello, Git!</h1>
=======
  <h1>Hello from the feature branch!</h1>
>>>>>>> feature/new-heading`}</code>
          </pre>

          <h2>4. ពិនិត្យ conflict</h2>
          <p>
            <code>git status</code> ប្រាប់អ្នកថា files ណាខ្លះត្រូវយកចិត្តទុកដាក់
            និងអ្វីដែលត្រូវធ្វើបន្ទាប់៖
          </p>
          <pre>
            <code>{`$ git status
On branch main
You have unmerged paths.
  (fix conflicts and run "git commit")
  (use "git merge --abort" to abort the merge)

Unmerged paths:
  (use "git add <file>..." to mark resolution)
	both modified:   index.html`}</code>
          </pre>
          <p>
            ក្នុងពេលមាន conflict <code>git diff</code> បង្ហាញ{' '}
            <em>combined diff</em> ដែលមានជួរសញ្ញា <code>+</code>/
            <code>-</code> ពីរ មួយសម្រាប់ផ្នែកនីមួយៗ។ ដើម្បីរាយតែ files ដែលមាន
            conflict៖
          </p>
          <pre>
            <code>{`git diff --name-only --diff-filter=U`}</code>
          </pre>

          <h2>5. ដោះស្រាយ យកផ្នែកម្ខាង ឬលុបចោល</h2>
          <h3>កែ file</h3>
          <p>
            បើក <code>index.html</code> សរសេរកំណែដែលអ្នកចង់បាន ហើយលុបបន្ទាត់ marker
            ទាំងបី។ អ្នកអាចរក្សាផ្នែកម្ខាង ផ្នែកម្ខាងទៀត ឬលាយបញ្ចូលគ្នា៖
          </p>
          <pre>
            <code>{`<body>
  <h1>Welcome to hello-git, from the feature branch!</h1>
  <p>Welcome to my website.</p>
</body>`}</code>
          </pre>
          <p>
            បន្ទាប់មក <code>git add</code> file នោះ ដើម្បីសម្គាល់ថាបានដោះស្រាយរួច
            ហើយបញ្ចប់ merge ដោយ <code>git commit</code> ឬ{' '}
            <code>git merge --continue</code> (ទាំងពីរបើក editor
            ជាមួយសារ merge ដែលរៀបចំរួចជាស្រេច)៖
          </p>
          <pre>
            <code>{`$ git add index.html
$ git merge --continue
[main d6bd701] Merge branch 'feature/new-heading'

$ git log --oneline --graph
*   d6bd701 Merge branch 'feature/new-heading'
|\\
| * 0b4e743 Change heading on feature branch
* | 58c5363 Change heading on main
|/
* f3dc331 Initial website`}</code>
          </pre>
          <h3>យកផ្នែកម្ខាងសម្រាប់ file ទាំងមូល</h3>
          <pre>
            <code>{`# Keep the version from the branch you are on
git checkout --ours index.html
# ...or the version from the branch being merged in
git checkout --theirs index.html

# The same with the newer command
git restore --ours index.html
git restore --theirs index.html

# Either way, mark it resolved afterwards
git add index.html`}</code>
          </pre>
          <h3>ប្រើ merge tool</h3>
          <p>
            <code>git mergetool</code> បើក file នីមួយៗដែលមាន conflict ក្នុងឧបករណ៍ដែលមើលឃើញជារូបភាព។{' '}
            <code>git mergetool --tool-help</code> រាយឧបករណ៍ដែល Git ស្គាល់
            ឧទាហរណ៍ VS Code៖
          </p>
          <pre>
            <code>{`git config --global merge.tool vscode
git config --global mergetool.keepBackup false   # no leftover .orig files
git mergetool`}</code>
          </pre>
          <h3>លុបចោល (abort)</h3>
          <p>ដើម្បីលុបចោល merge ហើយត្រឡប់ទៅកន្លែងដែលអ្នកនៅមុនពេល merge បេះបិទ៖</p>
          <pre>
            <code>{`git merge --abort`}</code>
          </pre>
          <div className="doc__note">
            <code>git merge --abort</code> បោះចោលការដោះស្រាយទាំងអស់ដែលអ្នកបានធ្វើរហូតមកដល់ពេលនេះ
            ហើយ <code>--ours</code>/<code>--theirs</code> សរសេរជាន់លើ file
            ទាំងមូល រួមទាំងការកែដោយដៃរបស់អ្នកផង។ សូម commit ឬ stash
            ការងារដែលមិនពាក់ព័ន្ធមុនពេលចាប់ផ្ដើម merge ដើម្បីឱ្យការ abort
            ប៉ះពាល់តែ merge ប៉ុណ្ណោះ។
          </div>
          <p>
            Conflicts ក្នុងពេល <Link to="/docs/git-rebase">rebase</Link> និង{' '}
            <Link to="/docs/git-cherry-pick-patch">cherry-pick</Link>{' '}
            មានរូបរាង និងត្រូវដោះស្រាយដូចគ្នា ហើយបញ្ចប់ដោយ{' '}
            <code>git rebase --continue</code> ឬ{' '}
            <code>git cherry-pick --continue</code>; សូមចំណាំថាក្នុងពេល rebase{' '}
            <code>--ours</code> និង <code>--theirs</code> ត្រូវបានប្ដូរទីតាំងគ្នា
            ព្រោះ commits របស់អ្នកកំពុងត្រូវបានចាក់ឡើងវិញលើ branch ម្ខាងទៀត។
          </p>

          <h2>6. ជៀសវាង conflicts (និងការជួសជុលដដែលៗ)</h2>
          <ul>
            <li>
              រក្សា branches ឱ្យមានអាយុខ្លី ហើយ merge ញឹកញាប់ ដើម្បីកុំឱ្យវាឃ្លាតឆ្ងាយពីគ្នា។
            </li>
            <li>
              Update branch របស់អ្នកពី <code>main</code> ជាប្រចាំ (
              <code>git merge main</code> ឬ <code>git rebase main</code>)។
            </li>
            <li>
              ធ្វើ commits តូចៗ ផ្ដោតលើរឿងតែមួយ ហើយជៀសវាងការរៀបចំទម្រង់ file
              ទាំងមូលក្នុង commit ជាមួយការផ្លាស់ប្ដូរពិតប្រាកដ។
            </li>
            <li>
              ព្រមព្រៀងគ្នាលើ code formatter និង line endings ដើម្បីកុំឱ្យការផ្លាស់ប្ដូរ
              whitespace ប៉ះទង្គិចគ្នា (មើល{' '}
              <Link to="/docs/git-gitattributes">Git .gitattributes</Link>)។
            </li>
            <li>និយាយជាមួយមិត្តរួមក្រុមមុនពេលកែ files រួមយ៉ាងធំ។</li>
          </ul>
          <p>
            ប្រសិនបើអ្នកដោះស្រាយ conflict ដដែលម្ដងហើយម្ដងទៀត (ឧទាហរណ៍ពេល rebase
            branch វែងមួយច្រើនដង) សូមបើក <strong>rerere</strong> (&ldquo;reuse
            recorded resolution&rdquo;)។ Git ចងចាំរបៀបដែលអ្នកបានជួសជុល conflict
            ហើយអនុវត្តការជួសជុលដដែលនៅលើកក្រោយ អ្នកនៅតែត្រូវពិនិត្យ និង{' '}
            <code>git add</code> លទ្ធផលដដែល៖
          </p>
          <pre>
            <code>{`$ git config --global rerere.enabled true
$ git merge feature/new-heading
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
Resolved 'index.html' using previous resolution.
Automatic merge failed; fix conflicts and then commit the result.`}</code>
          </pre>

          <h2>7. សេចក្ដីសង្ខេប</h2>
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
                    <code>git status</code>
                  </td>
                  <td>បង្ហាញ files ដែលមាន conflict និងជំហានបន្ទាប់</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff</code>
                  </td>
                  <td>បង្ហាញផ្នែកទាំងពីរនៃ conflict នីមួយៗ</td>
                </tr>
                <tr>
                  <td>
                    <code>git add &lt;file&gt;</code>
                  </td>
                  <td>សម្គាល់ file មួយថាបានដោះស្រាយរួច</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --continue</code> / <code>git commit</code>
                  </td>
                  <td>បញ្ចប់ merge</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --abort</code>
                  </td>
                  <td>លុបចោល merge ហើយត្រឡប់ក្រោយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git restore --ours/--theirs &lt;file&gt;</code>
                  </td>
                  <td>យកផ្នែកម្ខាងសម្រាប់ file ទាំងមូល</td>
                </tr>
                <tr>
                  <td>
                    <code>merge.conflictStyle zdiff3</code>
                  </td>
                  <td>បង្ហាញអត្ថបទដើមក្នុង conflicts ផងដែរ</td>
                </tr>
                <tr>
                  <td>
                    <code>git mergetool</code>
                  </td>
                  <td>ដោះស្រាយក្នុងឧបករណ៍ដែលមើលឃើញជារូបភាព</td>
                </tr>
                <tr>
                  <td>
                    <code>rerere.enabled true</code>
                  </td>
                  <td>ប្រើការដោះស្រាយដែលអ្នកធ្លាប់ធ្វើពីមុនឡើងវិញ</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-merge" target="_blank" rel="noopener noreferrer">
                  git-merge
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-mergetool" target="_blank" rel="noopener noreferrer">
                  git-mergetool
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-rerere" target="_blank" rel="noopener noreferrer">
                  git-rerere
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging" target="_blank" rel="noopener noreferrer">
                  Pro Git: Basic Branching and Merging
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-46',
    slug: 'git-ci-cd',
    title: { en: 'Git CI/CD', km: 'Git CI/CD' },
    categoryId: 'git-advanced',
    body: {
      en: (
        <>
          <p className="doc__lede">
            CI/CD lets a server test and deploy your project every time you
            push. Git is the trigger: a push, a pull request or a new tag starts
            the pipeline, and the pipeline itself is a file committed in the
            repository. This lesson explains the ideas and builds a small GitHub
            Actions workflow for <code>hello-git</code>.
          </p>

          <h2>1. CI and CD in plain words</h2>
          <ul>
            <li>
              <strong>Continuous Integration (CI)</strong>: every push and pull
              request is built and tested automatically on a clean machine.
              Problems show up minutes after the push, not weeks later, and
              &ldquo;it works on my machine&rdquo; stops being an excuse.
            </li>
            <li>
              <strong>Continuous Delivery (CD)</strong>: every change that
              passes CI is ready to release; a person decides when to deploy.
            </li>
            <li>
              <strong>Continuous Deployment</strong>: changes that pass are
              deployed automatically, with no manual step.
            </li>
          </ul>
          <p>
            Because the pipeline definition is a file in the repository, it is
            versioned, reviewed and branched like any other code.
          </p>

          <h2>2. Git events start the pipeline</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Git event</th>
                  <th>Typical pipeline</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Push to a branch</td>
                  <td>Build and run the tests</td>
                </tr>
                <tr>
                  <td>Open or update a pull request</td>
                  <td>Run the tests and report the result on the pull request</td>
                </tr>
                <tr>
                  <td>
                    Merge (push) to <code>main</code>
                  </td>
                  <td>Test again, then deploy</td>
                </tr>
                <tr>
                  <td>
                    Push a tag such as <code>v1.0.0</code>
                  </td>
                  <td>Build and publish a release</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            In everyday work that means the normal{' '}
            <Link to="/docs/github-flow">GitHub Flow</Link> is enough to run CI:
          </p>
          <pre>
            <code>{`git switch -c feature/contact-page
git add contact.html
git commit -m "Add contact page"
git push -u origin feature/contact-page
# Open a pull request on GitHub: the checks start automatically`}</code>
          </pre>

          <h2>3. Your first GitHub Actions workflow</h2>
          <p>
            Suppose <code>hello-git</code> has grown a <code>package.json</code>{' '}
            and <code>package-lock.json</code>, with a <code>test</code> script
            (for example one that runs an HTML validator) and a{' '}
            <code>build</code> script. GitHub Actions reads workflows from{' '}
            <code>.github/workflows/</code>. Create{' '}
            <code>.github/workflows/ci.yml</code>:
          </p>
          <pre>
            <code>{`name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Check out the code
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Run the tests
        run: npm test`}</code>
          </pre>
          <ul>
            <li>
              <code>on</code>: run for pushes to <code>main</code> and for pull
              requests that target <code>main</code>.
            </li>
            <li>
              <code>permissions</code>: give the workflow&rsquo;s automatic token
              read-only access; ask for more only when a job needs it.
            </li>
            <li>
              <code>jobs.test.runs-on</code>: a fresh Linux virtual machine for
              every run.
            </li>
            <li>
              <code>uses</code>: a ready-made action.{' '}
              <code>actions/checkout</code> clones your repository into the
              machine; <code>actions/setup-node</code> installs Node.js (here
              the current LTS release).
            </li>
            <li>
              <code>run</code>: a shell command. If any step fails, the job
              fails.
            </li>
          </ul>
          <p>Commit the file like any other change:</p>
          <pre>
            <code>{`git add .github/workflows/ci.yml
git commit -m "Add CI workflow"
git push`}</code>
          </pre>
          <p>
            Results appear in the repository&rsquo;s <strong>Actions</strong>{' '}
            tab and as a check (a green tick or a red cross) next to the commit
            and on every pull request.
          </p>
          <div className="doc__note">
            Actions are versioned by tags such as <code>@v4</code>. Check each
            action&rsquo;s page for its latest major version and update the tag
            from time to time. YAML is sensitive to indentation: use spaces, not
            tabs. To skip CI for one commit (for example a typo in a comment),
            put <code>[skip ci]</code> in the commit message.
          </div>

          <h2>4. Require checks before merging</h2>
          <p>
            CI is most useful when a failing test <em>blocks</em> the merge. In
            the repository settings, add a branch protection rule or a ruleset
            for <code>main</code> that:
          </p>
          <ul>
            <li>requires a pull request before merging (no direct pushes), and</li>
            <li>
              requires status checks to pass, selecting the <code>test</code>{' '}
              job from the workflow above.
            </li>
          </ul>
          <p>
            Now the merge button stays disabled until the checks are green. If a
            check fails, fix it on the branch and push again; the pull request
            and its checks update automatically.
          </p>

          <h2>5. Keep secrets out of the repository</h2>
          <p>
            Deploying usually needs a password or token. Never write it in the
            workflow file or commit it in a <code>.env</code> file: anyone who
            can read the repository, now or later, could use it. Store it as an
            encrypted <strong>repository secret</strong> instead (Settings
            &rarr; Secrets and variables &rarr; Actions &rarr; New repository
            secret), then reference it by name:
          </p>
          <pre>
            <code>{`      - name: Deploy the site
        run: npm run deploy
        env:
          DEPLOY_TOKEN: \${{ secrets.DEPLOY_TOKEN }}`}</code>
          </pre>
          <ul>
            <li>GitHub hides secret values in the logs.</li>
            <li>
              Workflows started by pull requests from forks do not receive your
              secrets, so strangers cannot steal them with a crafted pull
              request.
            </li>
          </ul>
          <div className="doc__note">
            If a secret was ever committed, treat it as leaked: revoke it and
            create a new one. Deleting it in a later commit does not remove it
            from history or from clones that already exist.
          </div>

          <h2>6. Deploy from main or from tags</h2>
          <p>
            Add a second job to <code>ci.yml</code>. <code>needs: test</code>{' '}
            makes it wait for the tests, and the <code>if</code> line limits it
            to pushes to <code>main</code>, so pull requests are tested but
            never deployed:
          </p>
          <pre>
            <code>{`jobs:
  test:
    # ... as above ...

  deploy:
    needs: test
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci
      - run: npm run build

      - name: Deploy the site
        run: npm run deploy
        env:
          DEPLOY_TOKEN: \${{ secrets.DEPLOY_TOKEN }}`}</code>
          </pre>
          <p>
            Many teams prefer to deploy only when they tag a release (see{' '}
            <Link to="/docs/git-tagging">Git Tagging</Link>). A separate
            workflow, <code>.github/workflows/release.yml</code>, can listen for
            tags instead of branches:
          </p>
          <pre>
            <code>{`name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy this version
        run: ./scripts/deploy.sh "$VERSION"
        env:
          VERSION: \${{ github.ref_name }}
          DEPLOY_TOKEN: \${{ secrets.DEPLOY_TOKEN }}`}</code>
          </pre>
          <p>Releasing is then just two Git commands:</p>
          <pre>
            <code>{`git tag -a v1.0.0 -m "First public release"
git push origin v1.0.0`}</code>
          </pre>
          <p>
            Other CI systems work the same way with their own file in the
            repository: GitLab CI/CD (<code>.gitlab-ci.yml</code>), Bitbucket
            Pipelines (<code>bitbucket-pipelines.yml</code>), Jenkins (
            <code>Jenkinsfile</code>), CircleCI (
            <code>.circleci/config.yml</code>) and Azure Pipelines (
            <code>azure-pipelines.yml</code>).
          </p>

          <h2>7. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>.github/workflows/ci.yml</code>
                  </td>
                  <td>Workflow file, committed with your code</td>
                </tr>
                <tr>
                  <td>
                    <code>on: push</code> / <code>pull_request</code>
                  </td>
                  <td>Which Git events start the workflow</td>
                </tr>
                <tr>
                  <td>
                    <code>uses: actions/checkout@v4</code>
                  </td>
                  <td>Clone the repository into the runner</td>
                </tr>
                <tr>
                  <td>
                    <code>run: npm test</code>
                  </td>
                  <td>Run a shell command; failure fails the job</td>
                </tr>
                <tr>
                  <td>Required status checks</td>
                  <td>Block merging until CI passes</td>
                </tr>
                <tr>
                  <td>
                    <code>{'${{ secrets.NAME }}'}</code>
                  </td>
                  <td>Use a repository secret without committing it</td>
                </tr>
                <tr>
                  <td>
                    <code>needs</code> / <code>if</code>
                  </td>
                  <td>
                    Deploy only after tests pass, only from <code>main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>on: push: tags: ['v*']</code>
                  </td>
                  <td>Deploy when a release tag is pushed</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">
                  GitHub Actions documentation
                </a>
              </li>
              <li>
                <a href="https://github.com/actions/checkout" target="_blank" rel="noopener noreferrer">
                  actions/checkout
                </a>
              </li>
              <li>
                <a href="https://github.com/actions/setup-node" target="_blank" rel="noopener noreferrer">
                  actions/setup-node
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            CI/CD អនុញ្ញាតឱ្យ server មួយ test និង deploy project របស់អ្នករាល់ពេលដែលអ្នក
            push។ Git គឺជាអ្នកចាប់ផ្ដើម៖ push មួយ pull request មួយ ឬ tag ថ្មីមួយ
            ចាប់ផ្ដើម pipeline ហើយ pipeline ខ្លួនឯងគឺជា file មួយដែលបាន commit ក្នុង
            repository។ មេរៀននេះពន្យល់គំនិតទាំងនេះ ហើយបង្កើត GitHub Actions
            workflow តូចមួយសម្រាប់ <code>hello-git</code>។
          </p>

          <h2>1. CI និង CD ជាពាក្យសាមញ្ញ</h2>
          <ul>
            <li>
              <strong>Continuous Integration (CI)</strong>៖ រាល់ push និង pull
              request ត្រូវបាន build និង test ដោយស្វ័យប្រវត្តិលើម៉ាស៊ីនស្អាតមួយ។
              បញ្ហាលេចឡើងប៉ុន្មាននាទីក្រោយ push មិនមែនប៉ុន្មានសប្ដាហ៍ក្រោយទេ ហើយ
              &ldquo;វាដំណើរការលើម៉ាស៊ីនខ្ញុំ&rdquo; លែងជាលេសទៀតហើយ។
            </li>
            <li>
              <strong>Continuous Delivery (CD)</strong>៖ រាល់ការផ្លាស់ប្ដូរដែលឆ្លងកាត់
              CI ត្រៀមរួចរាល់សម្រាប់ release ហើយមនុស្សជាអ្នកសម្រេចថាពេលណាត្រូវ
              deploy។
            </li>
            <li>
              <strong>Continuous Deployment</strong>៖ ការផ្លាស់ប្ដូរដែលឆ្លងកាត់ត្រូវបាន
              deploy ដោយស្វ័យប្រវត្តិ ដោយគ្មានជំហានធ្វើដោយដៃ។
            </li>
          </ul>
          <p>
            ដោយសារការកំណត់ pipeline គឺជា file មួយនៅក្នុង repository វាមាន
            version ត្រូវបាន review និងបែក branch ដូចកូដផ្សេងទៀតដែរ។
          </p>

          <h2>2. ព្រឹត្តិការណ៍ Git ចាប់ផ្ដើម pipeline</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ព្រឹត្តិការណ៍ Git</th>
                  <th>Pipeline ធម្មតា</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Push ទៅ branch មួយ</td>
                  <td>Build និងរត់ tests</td>
                </tr>
                <tr>
                  <td>បើក ឬ update pull request</td>
                  <td>រត់ tests ហើយរាយការណ៍លទ្ធផលនៅលើ pull request</td>
                </tr>
                <tr>
                  <td>
                    Merge (push) ទៅ <code>main</code>
                  </td>
                  <td>Test ម្ដងទៀត រួច deploy</td>
                </tr>
                <tr>
                  <td>
                    Push tag ដូចជា <code>v1.0.0</code>
                  </td>
                  <td>Build និងបោះពុម្ព release មួយ</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ក្នុងការងារប្រចាំថ្ងៃ នេះមានន័យថា{' '}
            <Link to="/docs/github-flow">GitHub Flow</Link>{' '}
            ធម្មតាគឺគ្រប់គ្រាន់ហើយដើម្បីរត់ CI៖
          </p>
          <pre>
            <code>{`git switch -c feature/contact-page
git add contact.html
git commit -m "Add contact page"
git push -u origin feature/contact-page
# Open a pull request on GitHub: the checks start automatically`}</code>
          </pre>

          <h2>3. GitHub Actions workflow ដំបូងរបស់អ្នក</h2>
          <p>
            ឧបមាថា <code>hello-git</code> ឥឡូវមាន <code>package.json</code> និង{' '}
            <code>package-lock.json</code> ដែលមាន script <code>test</code>{' '}
            (ឧទាហរណ៍មួយដែលរត់ HTML validator) និង script <code>build</code>។
            GitHub Actions អាន workflows ពី <code>.github/workflows/</code>។
            បង្កើត <code>.github/workflows/ci.yml</code>៖
          </p>
          <pre>
            <code>{`name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Check out the code
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Run the tests
        run: npm test`}</code>
          </pre>
          <ul>
            <li>
              <code>on</code>៖ រត់សម្រាប់ pushes ទៅ <code>main</code> និងសម្រាប់
              pull requests ដែលមានគោលដៅ <code>main</code>។
            </li>
            <li>
              <code>permissions</code>៖ ផ្ដល់ឱ្យ token ស្វ័យប្រវត្តិរបស់ workflow
              នូវសិទ្ធិអានតែប៉ុណ្ណោះ ហើយស្នើសុំសិទ្ធិបន្ថែមតែនៅពេល job
              ណាមួយត្រូវការ។
            </li>
            <li>
              <code>jobs.test.runs-on</code>៖ Linux virtual machine
              ថ្មីមួយសម្រាប់ការរត់នីមួយៗ។
            </li>
            <li>
              <code>uses</code>៖ action ដែលរៀបចំរួចជាស្រេច។{' '}
              <code>actions/checkout</code> clone repository របស់អ្នកចូលម៉ាស៊ីន
              ហើយ <code>actions/setup-node</code> ដំឡើង Node.js (នៅទីនេះគឺកំណែ
              LTS បច្ចុប្បន្ន)។
            </li>
            <li>
              <code>run</code>៖ shell command មួយ។ ប្រសិនបើជំហានណាមួយបរាជ័យ job
              នោះក៏បរាជ័យដែរ។
            </li>
          </ul>
          <p>Commit file នេះដូចការផ្លាស់ប្ដូរផ្សេងទៀតដែរ៖</p>
          <pre>
            <code>{`git add .github/workflows/ci.yml
git commit -m "Add CI workflow"
git push`}</code>
          </pre>
          <p>
            លទ្ធផលលេចឡើងក្នុង tab <strong>Actions</strong> របស់ repository
            និងជា check (សញ្ញាធីកពណ៌បៃតង ឬសញ្ញាខ្វែងពណ៌ក្រហម) ក្បែរ commit
            និងនៅលើរាល់ pull request។
          </p>
          <div className="doc__note">
            Actions មាន version តាម tags ដូចជា <code>@v4</code>។
            សូមពិនិត្យទំព័ររបស់ action នីមួយៗដើម្បីដឹង major version ចុងក្រោយ
            ហើយ update tag ម្ដងម្កាល។ YAML ប្រកាន់អំពី indentation៖ សូមប្រើ
            spaces មិនមែន tabs ទេ។ ដើម្បីរំលង CI សម្រាប់ commit មួយ
            (ឧទាហរណ៍កំហុសអក្ខរាវិរុទ្ធក្នុង comment) សូមដាក់{' '}
            <code>[skip ci]</code> ក្នុងសារ commit។
          </div>

          <h2>4. តម្រូវឱ្យ checks ឆ្លងកាត់មុន merge</h2>
          <p>
            CI មានប្រយោជន៍បំផុតនៅពេល test ដែលបរាជ័យ <em>រារាំង</em> merge។ ក្នុង
            settings របស់ repository សូមបន្ថែម branch protection rule ឬ ruleset
            សម្រាប់ <code>main</code> ដែល៖
          </p>
          <ul>
            <li>តម្រូវឱ្យមាន pull request មុន merge (មិនអនុញ្ញាតឱ្យ push ផ្ទាល់) និង</li>
            <li>
              តម្រូវឱ្យ status checks ឆ្លងកាត់ ដោយជ្រើស job <code>test</code>{' '}
              ពី workflow ខាងលើ។
            </li>
          </ul>
          <p>
            ឥឡូវប៊ូតុង merge នៅតែបិទរហូតដល់ checks ទៅជាពណ៌បៃតង។ ប្រសិនបើ check
            មួយបរាជ័យ សូមជួសជុលវានៅលើ branch ហើយ push ម្ដងទៀត ពេលនោះ pull request
            និង checks របស់វានឹង update ដោយស្វ័យប្រវត្តិ។
          </p>

          <h2>5. កុំដាក់ secrets ក្នុង repository</h2>
          <p>
            ការ deploy ជាធម្មតាត្រូវការ password ឬ token។ កុំសរសេរវាក្នុង workflow
            file ឬ commit វាក្នុង file <code>.env</code> ឱ្យសោះ៖
            អ្នកណាដែលអាចអាន repository ទាំងពេលនេះ ឬពេលក្រោយ អាចប្រើវាបាន។
            សូមរក្សាទុកវាជា <strong>repository secret</strong> ដែលបាន encrypt
            ជំនួសវិញ (Settings &rarr; Secrets and variables &rarr; Actions &rarr;
            New repository secret) រួចយោងវាតាមឈ្មោះ៖
          </p>
          <pre>
            <code>{`      - name: Deploy the site
        run: npm run deploy
        env:
          DEPLOY_TOKEN: \${{ secrets.DEPLOY_TOKEN }}`}</code>
          </pre>
          <ul>
            <li>GitHub លាក់តម្លៃ secret នៅក្នុង logs។</li>
            <li>
              Workflows ដែលចាប់ផ្ដើមដោយ pull requests ពី forks មិនទទួលបាន secrets
              របស់អ្នកទេ ដូច្នេះមនុស្សចម្លែកមិនអាចលួចវាដោយ pull request
              ដែលរៀបចំដោយចេតនាបានទេ។
            </li>
          </ul>
          <div className="doc__note">
            ប្រសិនបើ secret មួយធ្លាប់ត្រូវបាន commit សូមចាត់ទុកថាវាបានលេចធ្លាយ៖
            revoke វា ហើយបង្កើតថ្មីមួយ។ ការលុបវាក្នុង commit ក្រោយមិនដកវាចេញពី
            history ឬពី clones ដែលមានរួចហើយនោះទេ។
          </div>

          <h2>6. Deploy ពី main ឬពី tags</h2>
          <p>
            បន្ថែម job ទីពីរទៅ <code>ci.yml</code>។ <code>needs: test</code>{' '}
            ធ្វើឱ្យវារង់ចាំ tests ហើយបន្ទាត់ <code>if</code> កំណត់វាត្រឹមតែ
            pushes ទៅ <code>main</code> ដូច្នេះ pull requests ត្រូវបាន test
            ប៉ុន្តែមិនដែលត្រូវបាន deploy ទេ៖
          </p>
          <pre>
            <code>{`jobs:
  test:
    # ... as above ...

  deploy:
    needs: test
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci
      - run: npm run build

      - name: Deploy the site
        run: npm run deploy
        env:
          DEPLOY_TOKEN: \${{ secrets.DEPLOY_TOKEN }}`}</code>
          </pre>
          <p>
            ក្រុមជាច្រើនចូលចិត្ត deploy តែនៅពេលពួកគេ tag release មួយ (មើល{' '}
            <Link to="/docs/git-tagging">Git Tagging</Link>)។ Workflow
            ដាច់ដោយឡែកមួយ <code>.github/workflows/release.yml</code> អាចស្ដាប់
            tags ជំនួស branches៖
          </p>
          <pre>
            <code>{`name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy this version
        run: ./scripts/deploy.sh "$VERSION"
        env:
          VERSION: \${{ github.ref_name }}
          DEPLOY_TOKEN: \${{ secrets.DEPLOY_TOKEN }}`}</code>
          </pre>
          <p>ពេលនោះ ការ release គ្រាន់តែជា Git commands ពីរប៉ុណ្ណោះ៖</p>
          <pre>
            <code>{`git tag -a v1.0.0 -m "First public release"
git push origin v1.0.0`}</code>
          </pre>
          <p>
            ប្រព័ន្ធ CI ផ្សេងទៀតដំណើរការតាមរបៀបដូចគ្នា ដោយមាន file
            ផ្ទាល់ខ្លួនក្នុង repository៖ GitLab CI/CD (
            <code>.gitlab-ci.yml</code>), Bitbucket Pipelines (
            <code>bitbucket-pipelines.yml</code>), Jenkins (
            <code>Jenkinsfile</code>), CircleCI (
            <code>.circleci/config.yml</code>) និង Azure Pipelines (
            <code>azure-pipelines.yml</code>)។
          </p>

          <h2>7. សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ធាតុ</th>
                  <th>គោលបំណង</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>.github/workflows/ci.yml</code>
                  </td>
                  <td>Workflow file ដែល commit ជាមួយកូដរបស់អ្នក</td>
                </tr>
                <tr>
                  <td>
                    <code>on: push</code> / <code>pull_request</code>
                  </td>
                  <td>ព្រឹត្តិការណ៍ Git ណាខ្លះចាប់ផ្ដើម workflow</td>
                </tr>
                <tr>
                  <td>
                    <code>uses: actions/checkout@v4</code>
                  </td>
                  <td>Clone repository ចូល runner</td>
                </tr>
                <tr>
                  <td>
                    <code>run: npm test</code>
                  </td>
                  <td>រត់ shell command មួយ; បើបរាជ័យ job ក៏បរាជ័យ</td>
                </tr>
                <tr>
                  <td>Required status checks</td>
                  <td>រារាំង merge រហូតដល់ CI ឆ្លងកាត់</td>
                </tr>
                <tr>
                  <td>
                    <code>{'${{ secrets.NAME }}'}</code>
                  </td>
                  <td>ប្រើ repository secret ដោយមិនចាំបាច់ commit វា</td>
                </tr>
                <tr>
                  <td>
                    <code>needs</code> / <code>if</code>
                  </td>
                  <td>
                    Deploy តែក្រោយ tests ឆ្លងកាត់ និងតែពី <code>main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>on: push: tags: ['v*']</code>
                  </td>
                  <td>Deploy នៅពេល push release tag</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://docs.github.com/en/actions" target="_blank" rel="noopener noreferrer">
                  GitHub Actions documentation
                </a>
              </li>
              <li>
                <a href="https://github.com/actions/checkout" target="_blank" rel="noopener noreferrer">
                  actions/checkout
                </a>
              </li>
              <li>
                <a href="https://github.com/actions/setup-node" target="_blank" rel="noopener noreferrer">
                  actions/setup-node
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-47',
    slug: 'git-hooks',
    title: { en: 'Git Hooks', km: 'Hooks ក្នុង Git' },
    categoryId: 'git-advanced',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Hooks are small scripts that Git runs automatically at certain
            moments, such as just before a commit or a push. They can check your
            work and stop the action when something is wrong, so mistakes are
            caught on your machine before anyone else sees them.
          </p>

          <h2>1. What hooks are</h2>
          <p>
            A hook is an executable file with a special name. When Git reaches
            that moment, it runs the file. For hooks whose name starts with{' '}
            <code>pre-</code>, the exit code matters: <code>0</code> lets Git
            continue, anything else cancels the commit or push. Hooks can be
            written in any language (shell, Python, Node.js&hellip;) as long as
            the first line names the interpreter.
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Hook</th>
                  <th>Runs</th>
                  <th>Typical use</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>pre-commit</code>
                  </td>
                  <td>before the commit is created</td>
                  <td>lint, format check, find leftover debug code</td>
                </tr>
                <tr>
                  <td>
                    <code>prepare-commit-msg</code>
                  </td>
                  <td>before the editor opens</td>
                  <td>pre-fill the message (e.g. an issue number)</td>
                </tr>
                <tr>
                  <td>
                    <code>commit-msg</code>
                  </td>
                  <td>after you write the message</td>
                  <td>check the message format</td>
                </tr>
                <tr>
                  <td>
                    <code>post-commit</code>
                  </td>
                  <td>after the commit</td>
                  <td>notifications; cannot stop the commit</td>
                </tr>
                <tr>
                  <td>
                    <code>pre-push</code>
                  </td>
                  <td>before anything is sent</td>
                  <td>run tests, protect branches</td>
                </tr>
                <tr>
                  <td>
                    <code>post-checkout</code> / <code>post-merge</code>
                  </td>
                  <td>after switching branches / after a merge or pull</td>
                  <td>reinstall dependencies, clean build files</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>2. Where hooks live</h2>
          <p>
            Every repository has a <code>.git/hooks</code> folder, filled with
            examples when you run <code>git init</code> or{' '}
            <code>git clone</code>:
          </p>
          <pre>
            <code>{`$ ls .git/hooks
applypatch-msg.sample      pre-push.sample
commit-msg.sample          pre-rebase.sample
fsmonitor-watchman.sample  pre-receive.sample
post-update.sample         prepare-commit-msg.sample
pre-applypatch.sample      push-to-checkout.sample
pre-commit.sample          sendemail-validate.sample
pre-merge-commit.sample    update.sample`}</code>
          </pre>
          <p>
            The <code>.sample</code> files do nothing; they are there to read.
            To turn a hook on, create a file with the exact hook name (no
            extension), for example <code>.git/hooks/pre-commit</code>, and make
            it executable:
          </p>
          <pre>
            <code>{`chmod +x .git/hooks/pre-commit`}</code>
          </pre>
          <p>If you forget <code>chmod +x</code>, Git skips the hook and says so:</p>
          <pre>
            <code>{`hint: The '.git/hooks/pre-commit' hook was ignored because it's not set as executable.`}</code>
          </pre>

          <h2>3. A pre-commit hook</h2>
          <p>
            This hook uses <code>git diff --cached --check</code>, which reports
            trailing whitespace and leftover conflict markers (
            <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>,{' '}
            <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>) in the staged changes.
            Save it as <code>.git/hooks/pre-commit</code>:
          </p>
          <pre>
            <code>{`#!/bin/sh
# Stop the commit if the staged changes contain whitespace
# errors or leftover conflict markers.
if ! git diff --cached --check; then
  echo "pre-commit: fix the lines above, then commit again." >&2
  exit 1
fi`}</code>
          </pre>
          <p>Try it with a line that ends in spaces:</p>
          <pre>
            <code>{`$ git add index.html
$ git commit -m "Add index page"
index.html:1: trailing whitespace.
+<h1>Hello</h1>
pre-commit: fix the lines above, then commit again.`}</code>
          </pre>
          <p>
            The commit was not created. Remove the spaces, <code>git add</code>{' '}
            again, and the commit goes through.
          </p>

          <h2>4. commit-msg and pre-push hooks</h2>
          <h3>commit-msg: check the message</h3>
          <p>
            Git passes the path of a file holding the message as{' '}
            <code>$1</code>. This hook rejects first lines that are too short to
            be useful or too long to read in <code>git log --oneline</code>:
          </p>
          <pre>
            <code>{`#!/bin/sh
# $1 is the path to a file that holds the proposed commit message.
subject=$(head -n 1 "$1")

if [ \${#subject} -lt 10 ]; then
  echo "commit-msg: describe the change in at least 10 characters." >&2
  exit 1
fi
if [ \${#subject} -gt 72 ]; then
  echo "commit-msg: keep the first line at 72 characters or fewer." >&2
  exit 1
fi`}</code>
          </pre>
          <pre>
            <code>{`$ git commit -m "fix"
commit-msg: describe the change in at least 10 characters.
$ git commit -m "Add stylesheet"
[main 119f4ef] Add stylesheet`}</code>
          </pre>
          <h3>pre-push: protect main</h3>
          <p>
            <code>pre-push</code> receives the remote name and URL as arguments,
            and one line per ref being pushed on standard input. This hook stops
            direct pushes to <code>main</code>, so changes go through a pull
            request:
          </p>
          <pre>
            <code>{`#!/bin/sh
# $1 = remote name, $2 = remote URL.
# Each line on stdin: <local ref> <local oid> <remote ref> <remote oid>
while read local_ref local_oid remote_ref remote_oid; do
  if [ "$remote_ref" = "refs/heads/main" ]; then
    echo "pre-push: don't push straight to main from $1." >&2
    echo "Push a branch and open a pull request instead." >&2
    exit 1
  fi
done
exit 0`}</code>
          </pre>
          <pre>
            <code>{`$ git push origin main
pre-push: don't push straight to main from origin.
Push a branch and open a pull request instead.
error: failed to push some refs to 'github.com:your-username/hello-git.git'`}</code>
          </pre>
          <p>
            Pushing a feature branch such as <code>feature/contact-page</code>{' '}
            still works as usual. Remember <code>chmod +x</code> for each new
            hook. A{' '}
            <code>pre-push</code> hook is also a good place to run{' '}
            <code>npm test</code>, so broken code never leaves your machine.
          </p>

          <h2>5. Share hooks with your team</h2>
          <p>
            The <code>.git</code> folder is not part of what you push, so{' '}
            <strong>hooks are not cloned</strong>. Each person starts with only
            the <code>.sample</code> files. To share hooks, commit them in a
            normal folder and point Git at it with <code>core.hooksPath</code>:
          </p>
          <pre>
            <code>{`mkdir .githooks
cp .git/hooks/pre-commit .git/hooks/commit-msg .githooks/
git add .githooks
git commit -m "Share Git hooks in .githooks"
git push`}</code>
          </pre>
          <p>Every teammate then runs one command once in their clone:</p>
          <pre>
            <code>{`git config core.hooksPath .githooks`}</code>
          </pre>
          <p>
            Git stores the executable bit, so the scripts stay runnable after
            cloning. On Windows, set it explicitly with{' '}
            <code>git update-index --chmod=+x .githooks/pre-commit</code>.
          </p>
          <p>
            Tools can install hooks for you: <strong>Husky</strong> (JavaScript
            projects, set up through <code>npm install</code>),{' '}
            <strong>pre-commit</strong> (a Python-based framework with a large
            library of ready checks) and <strong>Lefthook</strong> (a fast,
            language-neutral runner). Pick one per project.
          </p>

          <h2>6. Bypassing hooks, and server-side hooks</h2>
          <p>
            <code>--no-verify</code> skips the <code>pre-commit</code> and{' '}
            <code>commit-msg</code> hooks for one commit, and the{' '}
            <code>pre-push</code> hook for one push:
          </p>
          <pre>
            <code>{`git commit --no-verify -m "Hotfix: restore missing page"
git push --no-verify`}</code>
          </pre>
          <div className="doc__note">
            Use <code>--no-verify</code> only in a real emergency, and fix what
            the hook complained about right afterwards. Local hooks are a
            convenience, not a security control: anyone can skip or delete
            them. Rules that must always hold belong in CI and branch protection
            on the server (see <Link to="/docs/git-ci-cd">Git CI/CD</Link>).
          </div>
          <p>
            <strong>Server-side hooks</strong> such as <code>pre-receive</code>,{' '}
            <code>update</code> and <code>post-receive</code> run on the machine
            that <em>receives</em> a push. Because they run on the server, users
            cannot skip them, and <code>pre-receive</code> can reject a whole
            push. You can install them only on Git servers you run yourself
            (or on self-hosted platforms that allow it). On GitHub.com you
            cannot add your own server hooks; use rulesets or branch protection,
            required status checks and webhooks instead.
          </p>

          <h2>7. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command / file</th>
                  <th>What it does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>.git/hooks/&lt;name&gt;</code>
                  </td>
                  <td>Where Git looks for hooks by default</td>
                </tr>
                <tr>
                  <td>
                    <code>chmod +x .git/hooks/pre-commit</code>
                  </td>
                  <td>Make a hook executable, or Git ignores it</td>
                </tr>
                <tr>
                  <td>
                    <code>pre-commit</code> / <code>commit-msg</code> /{' '}
                    <code>pre-push</code>
                  </td>
                  <td>Check content / message / what is pushed; non-zero exit cancels</td>
                </tr>
                <tr>
                  <td>
                    <code>git config core.hooksPath .githooks</code>
                  </td>
                  <td>Use hooks committed in the repository</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit --no-verify</code>
                  </td>
                  <td>Skip commit hooks once (emergencies only)</td>
                </tr>
                <tr>
                  <td>
                    <code>pre-receive</code> (server)
                  </td>
                  <td>Reject pushes on a server you control</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/githooks" target="_blank" rel="noopener noreferrer">
                  githooks
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/book/en/v2/Customizing-Git-Git-Hooks" target="_blank" rel="noopener noreferrer">
                  Pro Git: Git Hooks
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-config" target="_blank" rel="noopener noreferrer">
                  git-config (core.hooksPath)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Hooks គឺជា scripts តូចៗដែល Git រត់ដោយស្វ័យប្រវត្តិនៅពេលជាក់លាក់
            ដូចជាមុនពេល commit ឬ push។ វាអាចពិនិត្យការងាររបស់អ្នក
            ហើយបញ្ឈប់សកម្មភាពនៅពេលមានអ្វីខុស ដូច្នេះកំហុសត្រូវបានរកឃើញនៅលើម៉ាស៊ីនរបស់អ្នក
            មុនពេលអ្នកដទៃឃើញ។
          </p>

          <h2>1. Hooks ជាអ្វី</h2>
          <p>
            Hook គឺជា file ដែលអាចរត់បាន (executable) ដែលមានឈ្មោះពិសេស។ ពេល Git
            ដល់ពេលនោះ វារត់ file នោះ។ សម្រាប់ hooks ដែលឈ្មោះចាប់ផ្ដើមដោយ{' '}
            <code>pre-</code> exit code មានសារៈសំខាន់៖ <code>0</code>{' '}
            អនុញ្ញាតឱ្យ Git បន្ត ហើយលេខផ្សេងពីនេះលុបចោល commit ឬ push។ Hooks
            អាចសរសេរជាភាសាណាក៏បាន (shell, Python, Node.js&hellip;)
            ឱ្យតែបន្ទាត់ទីមួយប្រាប់ឈ្មោះ interpreter។
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Hook</th>
                  <th>រត់នៅពេល</th>
                  <th>ការប្រើប្រាស់ទូទៅ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>pre-commit</code>
                  </td>
                  <td>មុនពេល commit ត្រូវបានបង្កើត</td>
                  <td>lint ពិនិត្យទម្រង់ ស្វែងរកកូដ debug ដែលនៅសល់</td>
                </tr>
                <tr>
                  <td>
                    <code>prepare-commit-msg</code>
                  </td>
                  <td>មុនពេល editor បើក</td>
                  <td>បំពេញសារជាមុន (ឧ. លេខ issue)</td>
                </tr>
                <tr>
                  <td>
                    <code>commit-msg</code>
                  </td>
                  <td>ក្រោយពេលអ្នកសរសេរសារ</td>
                  <td>ពិនិត្យទម្រង់សារ</td>
                </tr>
                <tr>
                  <td>
                    <code>post-commit</code>
                  </td>
                  <td>ក្រោយ commit</td>
                  <td>ការជូនដំណឹង; មិនអាចបញ្ឈប់ commit បានទេ</td>
                </tr>
                <tr>
                  <td>
                    <code>pre-push</code>
                  </td>
                  <td>មុនពេលផ្ញើអ្វីមួយ</td>
                  <td>រត់ tests ការពារ branches</td>
                </tr>
                <tr>
                  <td>
                    <code>post-checkout</code> / <code>post-merge</code>
                  </td>
                  <td>ក្រោយប្ដូរ branch / ក្រោយ merge ឬ pull</td>
                  <td>ដំឡើង dependencies ឡើងវិញ សម្អាត build files</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>2. Hooks ស្ថិតនៅទីណា</h2>
          <p>
            Repository នីមួយៗមាន folder <code>.git/hooks</code>{' '}
            ដែលមានឧទាហរណ៍ពេញ នៅពេលអ្នករត់ <code>git init</code> ឬ{' '}
            <code>git clone</code>៖
          </p>
          <pre>
            <code>{`$ ls .git/hooks
applypatch-msg.sample      pre-push.sample
commit-msg.sample          pre-rebase.sample
fsmonitor-watchman.sample  pre-receive.sample
post-update.sample         prepare-commit-msg.sample
pre-applypatch.sample      push-to-checkout.sample
pre-commit.sample          sendemail-validate.sample
pre-merge-commit.sample    update.sample`}</code>
          </pre>
          <p>
            Files <code>.sample</code> មិនធ្វើអ្វីទេ វាមានសម្រាប់អាន។
            ដើម្បីបើក hook មួយ សូមបង្កើត file ដែលមានឈ្មោះ hook ពិតប្រាកដ (គ្មាន
            extension) ឧទាហរណ៍ <code>.git/hooks/pre-commit</code>{' '}
            ហើយធ្វើឱ្យវាអាចរត់បាន៖
          </p>
          <pre>
            <code>{`chmod +x .git/hooks/pre-commit`}</code>
          </pre>
          <p>
            ប្រសិនបើអ្នកភ្លេច <code>chmod +x</code> Git នឹងរំលង hook នោះ
            ហើយប្រាប់អ្នក៖
          </p>
          <pre>
            <code>{`hint: The '.git/hooks/pre-commit' hook was ignored because it's not set as executable.`}</code>
          </pre>

          <h2>3. Hook pre-commit មួយ</h2>
          <p>
            Hook នេះប្រើ <code>git diff --cached --check</code>{' '}
            ដែលរាយការណ៍ពី whitespace នៅចុងបន្ទាត់ និង conflict markers ដែលនៅសល់ (
            <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>,{' '}
            <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>) ក្នុងការផ្លាស់ប្ដូរដែលបាន
            stage។ រក្សាទុកវាជា <code>.git/hooks/pre-commit</code>៖
          </p>
          <pre>
            <code>{`#!/bin/sh
# Stop the commit if the staged changes contain whitespace
# errors or leftover conflict markers.
if ! git diff --cached --check; then
  echo "pre-commit: fix the lines above, then commit again." >&2
  exit 1
fi`}</code>
          </pre>
          <p>សាកល្បងវាជាមួយបន្ទាត់ដែលបញ្ចប់ដោយ spaces៖</p>
          <pre>
            <code>{`$ git add index.html
$ git commit -m "Add index page"
index.html:1: trailing whitespace.
+<h1>Hello</h1>
pre-commit: fix the lines above, then commit again.`}</code>
          </pre>
          <p>
            Commit មិនត្រូវបានបង្កើតទេ។ លុប spaces ចេញ <code>git add</code>{' '}
            ម្ដងទៀត ហើយ commit នឹងដំណើរការ។
          </p>

          <h2>4. Hooks commit-msg និង pre-push</h2>
          <h3>commit-msg៖ ពិនិត្យសារ</h3>
          <p>
            Git ផ្ដល់ path នៃ file ដែលផ្ទុកសារ ជា <code>$1</code>។ Hook
            នេះបដិសេធបន្ទាត់ទីមួយដែលខ្លីពេកមិនមានប្រយោជន៍
            ឬវែងពេកពិបាកអានក្នុង <code>git log --oneline</code>៖
          </p>
          <pre>
            <code>{`#!/bin/sh
# $1 is the path to a file that holds the proposed commit message.
subject=$(head -n 1 "$1")

if [ \${#subject} -lt 10 ]; then
  echo "commit-msg: describe the change in at least 10 characters." >&2
  exit 1
fi
if [ \${#subject} -gt 72 ]; then
  echo "commit-msg: keep the first line at 72 characters or fewer." >&2
  exit 1
fi`}</code>
          </pre>
          <pre>
            <code>{`$ git commit -m "fix"
commit-msg: describe the change in at least 10 characters.
$ git commit -m "Add stylesheet"
[main 119f4ef] Add stylesheet`}</code>
          </pre>
          <h3>pre-push៖ ការពារ main</h3>
          <p>
            <code>pre-push</code> ទទួលឈ្មោះ និង URL របស់ remote ជា arguments
            ហើយទទួលមួយបន្ទាត់សម្រាប់ ref នីមួយៗដែលកំពុង push តាម standard input។
            Hook នេះបញ្ឈប់ការ push ផ្ទាល់ទៅ <code>main</code>{' '}
            ដូច្នេះការផ្លាស់ប្ដូរត្រូវឆ្លងកាត់ pull request៖
          </p>
          <pre>
            <code>{`#!/bin/sh
# $1 = remote name, $2 = remote URL.
# Each line on stdin: <local ref> <local oid> <remote ref> <remote oid>
while read local_ref local_oid remote_ref remote_oid; do
  if [ "$remote_ref" = "refs/heads/main" ]; then
    echo "pre-push: don't push straight to main from $1." >&2
    echo "Push a branch and open a pull request instead." >&2
    exit 1
  fi
done
exit 0`}</code>
          </pre>
          <pre>
            <code>{`$ git push origin main
pre-push: don't push straight to main from origin.
Push a branch and open a pull request instead.
error: failed to push some refs to 'github.com:your-username/hello-git.git'`}</code>
          </pre>
          <p>
            ការ push feature branch ដូចជា <code>feature/contact-page</code>{' '}
            នៅតែដំណើរការដូចធម្មតា។ កុំភ្លេច <code>chmod +x</code> សម្រាប់ hook
            ថ្មីនីមួយៗ។ Hook{' '}
            <code>pre-push</code> ក៏ជាកន្លែងល្អសម្រាប់រត់ <code>npm test</code>{' '}
            ដែរ ដូច្នេះកូដដែលខូចមិនដែលចាកចេញពីម៉ាស៊ីនរបស់អ្នកឡើយ។
          </p>

          <h2>5. ចែករំលែក hooks ជាមួយក្រុម</h2>
          <p>
            Folder <code>.git</code> មិនមែនជាផ្នែកនៃអ្វីដែលអ្នក push ទេ ដូច្នេះ{' '}
            <strong>hooks មិនត្រូវបាន clone ទេ</strong>។ មនុស្សម្នាក់ៗចាប់ផ្ដើមដោយមានតែ
            files <code>.sample</code> ប៉ុណ្ណោះ។ ដើម្បីចែករំលែក hooks សូម commit
            វាក្នុង folder ធម្មតាមួយ ហើយប្រាប់ Git ឱ្យប្រើ folder នោះដោយ{' '}
            <code>core.hooksPath</code>៖
          </p>
          <pre>
            <code>{`mkdir .githooks
cp .git/hooks/pre-commit .git/hooks/commit-msg .githooks/
git add .githooks
git commit -m "Share Git hooks in .githooks"
git push`}</code>
          </pre>
          <p>បន្ទាប់មក មិត្តរួមក្រុមម្នាក់ៗរត់ command មួយនេះតែម្ដងក្នុង clone របស់ខ្លួន៖</p>
          <pre>
            <code>{`git config core.hooksPath .githooks`}</code>
          </pre>
          <p>
            Git រក្សាទុក executable bit ដូច្នេះ scripts នៅតែអាចរត់បានក្រោយពេល
            clone។ នៅលើ Windows សូមកំណត់វាឱ្យច្បាស់ដោយ{' '}
            <code>git update-index --chmod=+x .githooks/pre-commit</code>។
          </p>
          <p>
            ឧបករណ៍មួយចំនួនអាចដំឡើង hooks ឱ្យអ្នក៖ <strong>Husky</strong> (projects
            JavaScript ដែលរៀបចំតាមរយៈ <code>npm install</code>),{' '}
            <strong>pre-commit</strong> (framework ផ្អែកលើ Python
            ដែលមានបណ្ណាល័យ checks ស្រាប់ៗជាច្រើន) និង <strong>Lefthook</strong>{' '}
            (runner លឿន ដែលមិនជាប់នឹងភាសាណាមួយ)។ ជ្រើសរើសមួយសម្រាប់ project
            នីមួយៗ។
          </p>

          <h2>6. ការរំលង hooks និង server-side hooks</h2>
          <p>
            <code>--no-verify</code> រំលង hooks <code>pre-commit</code> និង{' '}
            <code>commit-msg</code> សម្រាប់ commit មួយ និង hook{' '}
            <code>pre-push</code> សម្រាប់ push មួយ៖
          </p>
          <pre>
            <code>{`git commit --no-verify -m "Hotfix: restore missing page"
git push --no-verify`}</code>
          </pre>
          <div className="doc__note">
            ប្រើ <code>--no-verify</code> តែក្នុងករណីបន្ទាន់ពិតប្រាកដប៉ុណ្ណោះ
            ហើយជួសជុលអ្វីដែល hook បានត្អូញត្អែរភ្លាមៗបន្ទាប់ពីនោះ។ Local hooks
            គ្រាន់តែជាភាពងាយស្រួល មិនមែនជាវិធានការសុវត្ថិភាពទេ៖
            អ្នកណាក៏អាចរំលង ឬលុបវាបានដែរ។ ច្បាប់ដែលត្រូវតែគោរពជានិច្ច គួរស្ថិតនៅក្នុង
            CI និង branch protection នៅលើ server (មើល{' '}
            <Link to="/docs/git-ci-cd">Git CI/CD</Link>)។
          </div>
          <p>
            <strong>Server-side hooks</strong> ដូចជា <code>pre-receive</code>,{' '}
            <code>update</code> និង <code>post-receive</code> រត់នៅលើម៉ាស៊ីនដែល{' '}
            <em>ទទួល</em> push។ ដោយសារវារត់នៅលើ server អ្នកប្រើមិនអាចរំលងវាបានទេ
            ហើយ <code>pre-receive</code> អាចបដិសេធ push ទាំងមូលបាន។
            អ្នកអាចដំឡើងវាបានតែនៅលើ Git servers ដែលអ្នកគ្រប់គ្រងខ្លួនឯង
            (ឬនៅលើ platforms ដែល host ដោយខ្លួនឯង ហើយអនុញ្ញាត)។ នៅលើ GitHub.com
            អ្នកមិនអាចបន្ថែម server hooks ផ្ទាល់ខ្លួនបានទេ សូមប្រើ rulesets ឬ
            branch protection, required status checks និង webhooks ជំនួសវិញ។
          </p>

          <h2>7. សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command / file</th>
                  <th>អ្វីដែលវាធ្វើ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>.git/hooks/&lt;name&gt;</code>
                  </td>
                  <td>កន្លែងដែល Git រក hooks តាមលំនាំដើម</td>
                </tr>
                <tr>
                  <td>
                    <code>chmod +x .git/hooks/pre-commit</code>
                  </td>
                  <td>ធ្វើឱ្យ hook អាចរត់បាន បើមិនដូច្នោះ Git មិនអើពើវាទេ</td>
                </tr>
                <tr>
                  <td>
                    <code>pre-commit</code> / <code>commit-msg</code> /{' '}
                    <code>pre-push</code>
                  </td>
                  <td>ពិនិត្យខ្លឹមសារ / សារ / អ្វីដែលត្រូវ push; exit ខុសពី 0 លុបចោល</td>
                </tr>
                <tr>
                  <td>
                    <code>git config core.hooksPath .githooks</code>
                  </td>
                  <td>ប្រើ hooks ដែលបាន commit ក្នុង repository</td>
                </tr>
                <tr>
                  <td>
                    <code>git commit --no-verify</code>
                  </td>
                  <td>រំលង commit hooks ម្ដង (តែករណីបន្ទាន់)</td>
                </tr>
                <tr>
                  <td>
                    <code>pre-receive</code> (server)
                  </td>
                  <td>បដិសេធ pushes នៅលើ server ដែលអ្នកគ្រប់គ្រង</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/githooks" target="_blank" rel="noopener noreferrer">
                  githooks
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/book/en/v2/Customizing-Git-Git-Hooks" target="_blank" rel="noopener noreferrer">
                  Pro Git: Git Hooks
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-config" target="_blank" rel="noopener noreferrer">
                  git-config (core.hooksPath)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-48',
    slug: 'git-submodules',
    title: { en: 'Git Submodules', km: 'Submodules ក្នុង Git' },
    categoryId: 'git-advanced',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A submodule is a Git repository kept inside another repository, in
            a subfolder, pinned to one exact commit. It lets several projects
            share the same code while each one decides when to take updates.
            This lesson adds, clones, updates and removes a submodule.
          </p>

          <h2>1. When to use a submodule</h2>
          <p>
            Imagine you keep your colours and fonts in a separate repository,{' '}
            <code>your-username/site-theme</code>, used by several websites.
            You want <code>hello-git</code> to include it in a{' '}
            <code>theme/</code> folder, but:
          </p>
          <ul>
            <li>the theme keeps its own history, issues and releases;</li>
            <li>
              <code>hello-git</code> should stay on a known version until you
              choose to upgrade.
            </li>
          </ul>
          <p>
            That is what submodules are for. The outer repository (the{' '}
            <em>superproject</em>) does not store the theme&rsquo;s files. It
            stores only the theme&rsquo;s URL and the hash of one commit.
          </p>

          <h2>2. Add a submodule</h2>
          <pre>
            <code>{`git submodule add https://github.com/your-username/site-theme.git theme`}</code>
          </pre>
          <p>
            Git clones the theme into <code>theme/</code> and stages two
            things:
          </p>
          <pre>
            <code>{`$ git status
On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
	new file:   .gitmodules
	new file:   theme`}</code>
          </pre>
          <p>
            <code>.gitmodules</code> is a small, committed config file that maps
            the folder to its URL:
          </p>
          <pre>
            <code>{`[submodule "theme"]
	path = theme
	url = https://github.com/your-username/site-theme.git`}</code>
          </pre>
          <p>
            And <code>theme</code> itself is stored as a single pointer to a
            commit (the special mode <code>160000</code>), not as files:
          </p>
          <pre>
            <code>{`$ git diff --cached theme
diff --git a/theme b/theme
new file mode 160000
index 0000000..fa98fdf
--- /dev/null
+++ b/theme
@@ -0,0 +1 @@
+Subproject commit fa98fdf37d639b2260a343fc391ad1815ae2e62b`}</code>
          </pre>
          <p>Commit both and push as usual:</p>
          <pre>
            <code>{`git commit -m "Add site-theme as a submodule in theme/"
git push`}</code>
          </pre>

          <h2>3. Clone a project that has submodules</h2>
          <p>
            A plain <code>git clone</code> creates the <code>theme/</code>{' '}
            folder but leaves it <strong>empty</strong>. Ask for the submodules
            while cloning:
          </p>
          <pre>
            <code>{`git clone --recurse-submodules git@github.com:your-username/hello-git.git`}</code>
          </pre>
          <p>
            If you already cloned without it, fill in the submodules afterwards.{' '}
            <code>--init</code> registers them and <code>--recursive</code> also
            handles submodules inside submodules:
          </p>
          <pre>
            <code>{`$ git submodule status
-fa98fdf37d639b2260a343fc391ad1815ae2e62b theme

$ git submodule update --init --recursive
Submodule 'theme' (https://github.com/your-username/site-theme.git) registered for path 'theme'
Cloning into '/path/to/hello-git/theme'...
done.
Submodule path 'theme': checked out 'fa98fdf37d639b2260a343fc391ad1815ae2e62b'`}</code>
          </pre>
          <p>
            The leading <code>-</code> in <code>git submodule status</code>{' '}
            means &ldquo;not initialised yet&rdquo;.
          </p>

          <h2>4. Update a submodule to a newer commit</h2>
          <p>
            The theme&rsquo;s authors released <code>v1.1</code>. Nothing changes
            in <code>hello-git</code> until you move the pointer yourself.
            Inside the submodule, fetch and check out the version you want:
          </p>
          <pre>
            <code>{`cd theme
git fetch
git checkout v1.1
cd ..`}</code>
          </pre>
          <p>The superproject sees that the pointer moved:</p>
          <pre>
            <code>{`$ git status
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   theme (new commits)

$ git diff --submodule=log
Submodule theme fa98fdf..7aaecdc:
  > Switch brand colour to teal`}</code>
          </pre>
          <p>Commit the new pointer, exactly like a changed file:</p>
          <pre>
            <code>{`git add theme
git commit -m "Update site-theme to v1.1"
git push`}</code>
          </pre>
          <p>
            To jump straight to the newest commit of the submodule&rsquo;s
            default branch instead, use <code>--remote</code>, then review and
            commit the same way:
          </p>
          <pre>
            <code>{`$ git submodule update --remote
From https://github.com/your-username/site-theme
   fa98fdf..7aaecdc  main       -> origin/main
 * [new tag]         v1.1       -> v1.1
Submodule path 'theme': checked out '7aaecdcce70577894d485b46ad3f4fc535e1769c'`}</code>
          </pre>
          <p>
            Teammates get your new pointer with <code>git pull</code>, but their{' '}
            <code>theme/</code> folder does not move by itself. They run{' '}
            <code>git submodule update --init --recursive</code> after pulling,
            or set this once so pull, switch and similar commands do it
            automatically:
          </p>
          <pre>
            <code>{`git config --global submodule.recurse true`}</code>
          </pre>
          <div className="doc__note">
            If <code>git status</code> shows <code>theme (new commits)</code>{' '}
            right after a pull, you have not changed anything: your submodule
            is simply behind the new pointer. Run{' '}
            <code>git submodule update</code> instead of committing it, or you
            would move the pointer back for everyone.
          </div>

          <h2>5. The detached HEAD inside a submodule</h2>
          <p>
            Because the superproject records a commit, not a branch,{' '}
            <code>git submodule update</code> checks out that exact commit:
          </p>
          <pre>
            <code>{`$ cd theme
$ git status
HEAD detached at fa98fdf
nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            That is normal for reading and building. If you want to{' '}
            <em>change</em> the theme from inside <code>hello-git</code>, switch
            to a branch first, commit and push there, then commit the new
            pointer in the superproject:
          </p>
          <pre>
            <code>{`cd theme
git switch main
# edit theme.css
git commit -am "Add a dark mode colour"
git push
cd ..
git add theme
git commit -m "Update site-theme for dark mode"`}</code>
          </pre>
          <div className="doc__note">
            Commits made on a detached HEAD belong to no branch, and the next{' '}
            <code>git submodule update</code> moves away from them. Always{' '}
            <code>git switch</code> to a branch inside the submodule before you
            commit there. If it already happened,{' '}
            <Link to="/docs/git-reflog">git reflog</Link> inside the submodule
            can still find the commits.
          </div>

          <h2>6. Remove a submodule, and alternatives</h2>
          <pre>
            <code>{`git submodule deinit -f theme     # empty the folder, forget the local config
git rm theme                      # remove the pointer and its .gitmodules entry
rm -rf .git/modules/theme         # delete the submodule's stored repository
git commit -m "Remove the site-theme submodule"`}</code>
          </pre>
          <p>
            Submodules add steps for everyone (clone flags, updates, detached
            HEADs). Consider the alternatives first:
          </p>
          <ul>
            <li>
              <strong>A package manager</strong> (npm, Composer, pip&hellip;) when
              the shared code can be published as a versioned package. This is
              usually the simplest choice.
            </li>
            <li>
              <strong>
                <code>git subtree</code>
              </strong>
              , which copies the other project&rsquo;s files (and optionally its
              history) into a normal subfolder. Cloners need no extra commands,
              but pushing changes back is more work. For example:{' '}
              <code>
                git subtree add --prefix=theme
                https://github.com/your-username/site-theme.git main --squash
              </code>
              .
            </li>
            <li>
              <strong>Simply copying</strong> the files in, when the shared code
              rarely changes.
            </li>
          </ul>

          <h2>7. Summary</h2>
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
                    <code>git submodule add &lt;url&gt; &lt;path&gt;</code>
                  </td>
                  <td>Add a repository as a submodule</td>
                </tr>
                <tr>
                  <td>
                    <code>.gitmodules</code>
                  </td>
                  <td>Committed file mapping each submodule path to its URL</td>
                </tr>
                <tr>
                  <td>
                    <code>git clone --recurse-submodules</code>
                  </td>
                  <td>Clone the project and its submodules</td>
                </tr>
                <tr>
                  <td>
                    <code>git submodule update --init --recursive</code>
                  </td>
                  <td>Check out the commits the superproject records</td>
                </tr>
                <tr>
                  <td>
                    <code>git submodule update --remote</code>
                  </td>
                  <td>Move submodules to their branch&rsquo;s latest commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git add theme</code> + <code>git commit</code>
                  </td>
                  <td>Record a new submodule pointer</td>
                </tr>
                <tr>
                  <td>
                    <code>git submodule status</code>
                  </td>
                  <td>Show each submodule&rsquo;s commit and state</td>
                </tr>
                <tr>
                  <td>
                    <code>git submodule deinit -f</code> + <code>git rm</code>
                  </td>
                  <td>Remove a submodule</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-submodule" target="_blank" rel="noopener noreferrer">
                  git-submodule
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/gitmodules" target="_blank" rel="noopener noreferrer">
                  gitmodules
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/book/en/v2/Git-Tools-Submodules" target="_blank" rel="noopener noreferrer">
                  Pro Git: Submodules
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Submodule គឺជា Git repository មួយដែលរក្សាទុកនៅខាងក្នុង repository
            មួយទៀត ក្នុង subfolder មួយ ហើយត្រូវបានចងភ្ជាប់ទៅ commit ជាក់លាក់មួយ។
            វាអនុញ្ញាតឱ្យ projects ច្រើនចែករំលែកកូដដដែល ខណៈពេលដែល project
            នីមួយៗសម្រេចចិត្តដោយខ្លួនឯងថាពេលណាត្រូវយក updates។ មេរៀននេះបន្ថែម
            clone, update និងលុប submodule មួយ។
          </p>

          <h2>1. ពេលណាគួរប្រើ submodule</h2>
          <p>
            ស្រមៃថាអ្នករក្សាទុកពណ៌ និង fonts របស់អ្នកក្នុង repository
            ដាច់ដោយឡែកមួយ <code>your-username/site-theme</code>{' '}
            ដែលគេហទំព័រច្រើនប្រើ។ អ្នកចង់ឱ្យ <code>hello-git</code>{' '}
            រួមបញ្ចូលវាក្នុង folder <code>theme/</code> ប៉ុន្តែ៖
          </p>
          <ul>
            <li>theme មាន history, issues និង releases ផ្ទាល់ខ្លួន;</li>
            <li>
              <code>hello-git</code> គួរនៅលើកំណែដែលស្គាល់ច្បាស់
              រហូតដល់អ្នកសម្រេចចិត្ត upgrade។
            </li>
          </ul>
          <p>
            នោះហើយជាអ្វីដែល submodules មានសម្រាប់។ Repository ខាងក្រៅ (
            <em>superproject</em>) មិនរក្សាទុក files របស់ theme ទេ។
            វារក្សាទុកតែ URL របស់ theme និង hash នៃ commit មួយប៉ុណ្ណោះ។
          </p>

          <h2>2. បន្ថែម submodule មួយ</h2>
          <pre>
            <code>{`git submodule add https://github.com/your-username/site-theme.git theme`}</code>
          </pre>
          <p>Git clone theme ចូល <code>theme/</code> ហើយ stage របស់ពីរ៖</p>
          <pre>
            <code>{`$ git status
On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
	new file:   .gitmodules
	new file:   theme`}</code>
          </pre>
          <p>
            <code>.gitmodules</code> គឺជា config file តូចមួយដែលត្រូវបាន commit
            ហើយភ្ជាប់ folder ទៅនឹង URL របស់វា៖
          </p>
          <pre>
            <code>{`[submodule "theme"]
	path = theme
	url = https://github.com/your-username/site-theme.git`}</code>
          </pre>
          <p>
            ហើយ <code>theme</code> ខ្លួនឯងត្រូវបានរក្សាទុកជា pointer
            តែមួយទៅកាន់ commit មួយ (mode ពិសេស <code>160000</code>)
            មិនមែនជា files ទេ៖
          </p>
          <pre>
            <code>{`$ git diff --cached theme
diff --git a/theme b/theme
new file mode 160000
index 0000000..fa98fdf
--- /dev/null
+++ b/theme
@@ -0,0 +1 @@
+Subproject commit fa98fdf37d639b2260a343fc391ad1815ae2e62b`}</code>
          </pre>
          <p>Commit ទាំងពីរ ហើយ push ដូចធម្មតា៖</p>
          <pre>
            <code>{`git commit -m "Add site-theme as a submodule in theme/"
git push`}</code>
          </pre>

          <h2>3. Clone project ដែលមាន submodules</h2>
          <p>
            <code>git clone</code> ធម្មតាបង្កើត folder <code>theme/</code>{' '}
            ប៉ុន្តែទុកវា<strong>ទទេ</strong>។ សូមស្នើសុំ submodules ពេល clone៖
          </p>
          <pre>
            <code>{`git clone --recurse-submodules git@github.com:your-username/hello-git.git`}</code>
          </pre>
          <p>
            ប្រសិនបើអ្នកបាន clone ដោយគ្មាន option នេះរួចហើយ
            សូមបំពេញ submodules នៅពេលក្រោយ។ <code>--init</code> ចុះឈ្មោះវា
            ហើយ <code>--recursive</code> ក៏ដោះស្រាយ submodules
            ដែលនៅខាងក្នុង submodules ផងដែរ៖
          </p>
          <pre>
            <code>{`$ git submodule status
-fa98fdf37d639b2260a343fc391ad1815ae2e62b theme

$ git submodule update --init --recursive
Submodule 'theme' (https://github.com/your-username/site-theme.git) registered for path 'theme'
Cloning into '/path/to/hello-git/theme'...
done.
Submodule path 'theme': checked out 'fa98fdf37d639b2260a343fc391ad1815ae2e62b'`}</code>
          </pre>
          <p>
            សញ្ញា <code>-</code> នៅខាងមុខក្នុង <code>git submodule status</code>{' '}
            មានន័យថា &ldquo;មិនទាន់ initialise នៅឡើយ&rdquo;។
          </p>

          <h2>4. Update submodule ទៅ commit ថ្មីជាង</h2>
          <p>
            អ្នកនិពន្ធ theme បាន release <code>v1.1</code>។ គ្មានអ្វីផ្លាស់ប្ដូរក្នុង{' '}
            <code>hello-git</code> ទេ រហូតដល់អ្នកផ្លាស់ pointer ដោយខ្លួនឯង។
            នៅខាងក្នុង submodule សូម fetch ហើយ checkout កំណែដែលអ្នកចង់បាន៖
          </p>
          <pre>
            <code>{`cd theme
git fetch
git checkout v1.1
cd ..`}</code>
          </pre>
          <p>Superproject ឃើញថា pointer បានផ្លាស់ទី៖</p>
          <pre>
            <code>{`$ git status
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   theme (new commits)

$ git diff --submodule=log
Submodule theme fa98fdf..7aaecdc:
  > Switch brand colour to teal`}</code>
          </pre>
          <p>Commit pointer ថ្មី ដូចគ្នានឹង file ដែលបានកែដែរ៖</p>
          <pre>
            <code>{`git add theme
git commit -m "Update site-theme to v1.1"
git push`}</code>
          </pre>
          <p>
            ដើម្បីលោតទៅ commit ថ្មីបំផុតនៃ default branch របស់ submodule ភ្លាមៗ
            សូមប្រើ <code>--remote</code> រួច review និង commit តាមរបៀបដដែល៖
          </p>
          <pre>
            <code>{`$ git submodule update --remote
From https://github.com/your-username/site-theme
   fa98fdf..7aaecdc  main       -> origin/main
 * [new tag]         v1.1       -> v1.1
Submodule path 'theme': checked out '7aaecdcce70577894d485b46ad3f4fc535e1769c'`}</code>
          </pre>
          <p>
            មិត្តរួមក្រុមទទួលបាន pointer ថ្មីរបស់អ្នកតាម <code>git pull</code>{' '}
            ប៉ុន្តែ folder <code>theme/</code> របស់គេមិនផ្លាស់ទីដោយខ្លួនឯងទេ។
            ពួកគេរត់ <code>git submodule update --init --recursive</code>{' '}
            ក្រោយពេល pull ឬកំណត់ការនេះតែម្ដង ដើម្បីឱ្យ pull, switch និង commands
            ស្រដៀងគ្នាធ្វើវាដោយស្វ័យប្រវត្តិ៖
          </p>
          <pre>
            <code>{`git config --global submodule.recurse true`}</code>
          </pre>
          <div className="doc__note">
            ប្រសិនបើ <code>git status</code> បង្ហាញ{' '}
            <code>theme (new commits)</code> ភ្លាមៗក្រោយ pull
            អ្នកមិនបានផ្លាស់ប្ដូរអ្វីទេ៖ submodule របស់អ្នកគ្រាន់តែនៅពីក្រោយ pointer
            ថ្មីប៉ុណ្ណោះ។ សូមរត់ <code>git submodule update</code>{' '}
            ជំនួសឱ្យការ commit វា បើមិនដូច្នោះទេ អ្នកនឹងផ្លាស់ pointer
            ថយក្រោយវិញសម្រាប់មនុស្សគ្រប់គ្នា។
          </div>

          <h2>5. Detached HEAD នៅខាងក្នុង submodule</h2>
          <p>
            ដោយសារ superproject កត់ត្រា commit មិនមែន branch ទេ{' '}
            <code>git submodule update</code> checkout commit ពិតប្រាកដនោះ៖
          </p>
          <pre>
            <code>{`$ cd theme
$ git status
HEAD detached at fa98fdf
nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            នោះជារឿងធម្មតាសម្រាប់ការអាន និងការ build។ ប្រសិនបើអ្នកចង់{' '}
            <em>កែ</em> theme ពីខាងក្នុង <code>hello-git</code> សូមប្ដូរទៅ branch
            មួយជាមុនសិន commit និង push នៅទីនោះ រួច commit pointer ថ្មីក្នុង
            superproject៖
          </p>
          <pre>
            <code>{`cd theme
git switch main
# edit theme.css
git commit -am "Add a dark mode colour"
git push
cd ..
git add theme
git commit -m "Update site-theme for dark mode"`}</code>
          </pre>
          <div className="doc__note">
            Commits ដែលធ្វើលើ detached HEAD មិនមែនជារបស់ branch ណាទេ ហើយ{' '}
            <code>git submodule update</code> លើកក្រោយនឹងចាកចេញពីវា។ សូម{' '}
            <code>git switch</code> ទៅ branch មួយនៅខាងក្នុង submodule ជានិច្ច
            មុនពេល commit នៅទីនោះ។ ប្រសិនបើវាបានកើតឡើងរួចហើយ{' '}
            <Link to="/docs/git-reflog">git reflog</Link> នៅខាងក្នុង submodule
            នៅតែអាចរក commits ទាំងនោះឃើញ។
          </div>

          <h2>6. លុប submodule និងជម្រើសផ្សេងៗ</h2>
          <pre>
            <code>{`git submodule deinit -f theme     # empty the folder, forget the local config
git rm theme                      # remove the pointer and its .gitmodules entry
rm -rf .git/modules/theme         # delete the submodule's stored repository
git commit -m "Remove the site-theme submodule"`}</code>
          </pre>
          <p>
            Submodules បន្ថែមជំហានសម្រាប់មនុស្សគ្រប់គ្នា (clone flags, updates,
            detached HEADs)។ សូមពិចារណាជម្រើសផ្សេងៗជាមុនសិន៖
          </p>
          <ul>
            <li>
              <strong>Package manager</strong> (npm, Composer, pip&hellip;)
              នៅពេលកូដរួមអាចបោះពុម្ពជា package ដែលមាន version បាន។
              នេះជាធម្មតាជាជម្រើសសាមញ្ញបំផុត។
            </li>
            <li>
              <strong>
                <code>git subtree</code>
              </strong>{' '}
              ដែលចម្លង files របស់ project ផ្សេង (និង history របស់វា
              បើចង់បាន) ចូលក្នុង subfolder ធម្មតាមួយ។ អ្នក clone
              មិនត្រូវការ commands បន្ថែមទេ ប៉ុន្តែការ push ការផ្លាស់ប្ដូរត្រឡប់ទៅវិញ
              ពិបាកជាង។ ឧទាហរណ៍៖{' '}
              <code>
                git subtree add --prefix=theme
                https://github.com/your-username/site-theme.git main --squash
              </code>
              ។
            </li>
            <li>
              <strong>គ្រាន់តែចម្លង</strong> files ចូល
              នៅពេលកូដរួមកម្រផ្លាស់ប្ដូរ។
            </li>
          </ul>

          <h2>7. សេចក្ដីសង្ខេប</h2>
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
                    <code>git submodule add &lt;url&gt; &lt;path&gt;</code>
                  </td>
                  <td>បន្ថែម repository មួយជា submodule</td>
                </tr>
                <tr>
                  <td>
                    <code>.gitmodules</code>
                  </td>
                  <td>File ដែលបាន commit ភ្ជាប់ path នៃ submodule នីមួយៗទៅ URL របស់វា</td>
                </tr>
                <tr>
                  <td>
                    <code>git clone --recurse-submodules</code>
                  </td>
                  <td>Clone project និង submodules របស់វា</td>
                </tr>
                <tr>
                  <td>
                    <code>git submodule update --init --recursive</code>
                  </td>
                  <td>Checkout commits ដែល superproject កត់ត្រា</td>
                </tr>
                <tr>
                  <td>
                    <code>git submodule update --remote</code>
                  </td>
                  <td>ផ្លាស់ submodules ទៅ commit ចុងក្រោយនៃ branch របស់វា</td>
                </tr>
                <tr>
                  <td>
                    <code>git add theme</code> + <code>git commit</code>
                  </td>
                  <td>កត់ត្រា pointer ថ្មីរបស់ submodule</td>
                </tr>
                <tr>
                  <td>
                    <code>git submodule status</code>
                  </td>
                  <td>បង្ហាញ commit និងស្ថានភាពរបស់ submodule នីមួយៗ</td>
                </tr>
                <tr>
                  <td>
                    <code>git submodule deinit -f</code> + <code>git rm</code>
                  </td>
                  <td>លុប submodule មួយ</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-submodule" target="_blank" rel="noopener noreferrer">
                  git-submodule
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/gitmodules" target="_blank" rel="noopener noreferrer">
                  gitmodules
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/book/en/v2/Git-Tools-Submodules" target="_blank" rel="noopener noreferrer">
                  Pro Git: Submodules
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-49',
    slug: 'git-remote-advanced',
    title: { en: 'Git Remote Advanced', km: 'Remote កម្រិតខ្ពស់ក្នុង Git' },
    categoryId: 'git-advanced',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A repository can talk to more than one remote. This lesson shows how
            to work with a fork and its original project at the same time, keep
            remotes and remote-tracking branches tidy, push to several places,
            and read the refspecs that tell Git what to fetch and push.
          </p>

          <h2>1. Several remotes: origin and upstream</h2>
          <p>
            After you <Link to="/docs/github-fork">fork</Link> a project such
            as <code>example-org/web-guide</code> and clone your fork (
            <code>your-username/web-guide</code>), <code>origin</code> points
            at <em>your</em> copy.
            To follow the original project too, add it as a second remote. By
            convention it is called <code>upstream</code>:
          </p>
          <pre>
            <code>{`$ git remote add upstream https://github.com/example-org/web-guide.git
$ git remote -v
origin	git@github.com:your-username/web-guide.git (fetch)
origin	git@github.com:your-username/web-guide.git (push)
upstream	https://github.com/example-org/web-guide.git (fetch)
upstream	https://github.com/example-org/web-guide.git (push)

$ git fetch upstream
From https://github.com/example-org/web-guide
 * [new branch]      fix/readme-typo -> upstream/fix/readme-typo
 * [new branch]      main            -> upstream/main`}</code>
          </pre>
          <p>
            A remote is just a name for a URL. You can have as many as you
            like, and each one gets its own set of remote-tracking branches (
            <code>origin/main</code>, <code>upstream/main</code>&hellip;).
          </p>

          <h2>2. Sync your fork with upstream</h2>
          <p>
            New commits arrive in the original project while you work. To bring
            them into your fork:
          </p>
          <pre>
            <code>{`$ git fetch upstream
From https://github.com/example-org/web-guide
   6cc7991..b8e0010  main       -> upstream/main

$ git switch main
$ git merge upstream/main
Updating 6cc7991..b8e0010
Fast-forward
 about.html | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 about.html

$ git push origin main
To github.com:your-username/web-guide.git
   6cc7991..b8e0010  main -> main`}</code>
          </pre>
          <p>
            Fetch downloads, merge updates your local <code>main</code>, and
            push updates your fork on GitHub. If you never commit directly on{' '}
            <code>main</code> (do your work on branches), this is always a
            clean fast-forward. Your feature branches can then be updated from
            the fresh <code>main</code>. GitHub also offers a{' '}
            <strong>Sync fork</strong> button on the fork&rsquo;s page that
            does the same on the server; run <code>git pull</code> afterwards.
          </p>

          <h2>3. Inspect and manage remotes</h2>
          <p>
            <code>git remote show</code> contacts the remote and explains how
            your branches relate to it (add <code>-n</code> to skip the network
            call):
          </p>
          <pre>
            <code>{`$ git remote show origin
* remote origin
  Fetch URL: git@github.com:your-username/web-guide.git
  Push  URL: git@github.com:your-username/web-guide.git
  HEAD branch: main
  Remote branches:
    feature/contact-page tracked
    main                 tracked
  Local branches configured for 'git pull':
    feature/contact-page merges with remote feature/contact-page
    main                 merges with remote main
  Local refs configured for 'git push':
    feature/contact-page pushes to feature/contact-page (up to date)
    main                 pushes to main                 (up to date)`}</code>
          </pre>
          <p>Rename, re-point or delete a remote:</p>
          <pre>
            <code>{`# Rename (remote-tracking branches are renamed too)
git remote rename upstream source

# Change the URL, e.g. after renaming the repository on GitHub
git remote set-url origin git@github.com:your-username/my-web-guide.git

# Remove a remote and its remote-tracking branches
git remote remove source`}</code>
          </pre>
          <p>
            <code>git ls-remote</code> lists the branches and tags on a remote
            directly, without fetching anything into your repository:
          </p>
          <pre>
            <code>{`$ git ls-remote origin
b8e00107a40d5adcaa70bc32be6b993dc02203a2	HEAD
b62e85ca1487a4a3ad2465e331ead62486753136	refs/heads/feature/contact-page
b8e00107a40d5adcaa70bc32be6b993dc02203a2	refs/heads/main

# Only branches, or only tags
git ls-remote --branches origin    # Git 2.46+; older versions: --heads
git ls-remote --tags origin`}</code>
          </pre>

          <h2>4. Remote-tracking branches and pruning</h2>
          <p>
            <code>origin/main</code> is a <em>remote-tracking branch</em>: your
            local, read-only record of where <code>main</code> was on{' '}
            <code>origin</code> the last time you fetched. It moves only when
            you <code>git fetch</code> (or <code>git pull</code>), never when
            someone else pushes.
          </p>
          <pre>
            <code>{`$ git branch -r
  origin/HEAD -> origin/main
  origin/feature/contact-page
  origin/main
  upstream/HEAD -> upstream/main
  upstream/main

$ git branch -vv
  feature/contact-page b62e85c [origin/feature/contact-page] Add contact page
* main                 b8e0010 [origin/main] Add about page`}</code>
          </pre>
          <p>
            When a branch is deleted on the remote (for example after its pull
            request is merged), your remote-tracking copy stays behind. Git
            calls it <em>stale</em>. <code>--prune</code> removes stale copies
            while fetching:
          </p>
          <pre>
            <code>{`$ git fetch --prune upstream
From https://github.com/example-org/web-guide
 - [deleted]         (none)     -> upstream/fix/readme-typo

# Prune on every fetch from now on
git config --global fetch.prune true`}</code>
          </pre>
          <p>
            Pruning only deletes remote-tracking branches such as{' '}
            <code>upstream/fix/readme-typo</code>. Your own local branches are
            never touched.
          </p>

          <h2>5. Separate push URLs and pushing to several remotes</h2>
          <p>
            A remote can fetch from one URL and push to another with{' '}
            <code>pushurl</code>. Two common uses:
          </p>
          <pre>
            <code>{`# origin was cloned over HTTPS: keep fetching that way, push over SSH
git remote set-url --push origin git@github.com:your-username/web-guide.git

# Make accidental pushes to upstream impossible
git remote set-url --push upstream no_push`}</code>
          </pre>
          <pre>
            <code>{`$ git push upstream main
fatal: 'no_push' does not appear to be a git repository
fatal: Could not read from remote repository.`}</code>
          </pre>
          <p>
            To keep a backup copy elsewhere, give one remote several push URLs.
            The first <code>--add --push</code> replaces the default push URL,
            so add the original one too:
          </p>
          <pre>
            <code>{`$ git remote set-url --add --push origin git@github.com:your-username/web-guide.git
$ git remote set-url --add --push origin git@gitlab.com:your-username/web-guide.git
$ git remote -v
origin	git@github.com:your-username/web-guide.git (fetch)
origin	git@github.com:your-username/web-guide.git (push)
origin	git@gitlab.com:your-username/web-guide.git (push)

$ git push origin main
To github.com:your-username/web-guide.git
   b8e0010..077afbe  main -> main
To gitlab.com:your-username/web-guide.git
   b8e0010..077afbe  main -> main`}</code>
          </pre>
          <p>
            Alternatively keep two separate remotes and push to each one:{' '}
            <code>git push origin main</code> and{' '}
            <code>git push backup main</code>.
          </p>

          <h2>6. Refspecs, briefly</h2>
          <p>
            A <em>refspec</em> tells Git which refs to copy and where to put
            them: <code>source:destination</code>. Every remote has a fetch
            refspec in its config:
          </p>
          <pre>
            <code>{`$ git config --get remote.origin.fetch
+refs/heads/*:refs/remotes/origin/*`}</code>
          </pre>
          <p>
            Read it as: &ldquo;take every branch on the remote (
            <code>refs/heads/*</code>) and store it locally under{' '}
            <code>refs/remotes/origin/*</code>&rdquo;. That is where{' '}
            <code>origin/main</code> comes from. The leading <code>+</code>{' '}
            means the local copy may be overwritten even if the remote branch
            was rewritten, which is safe for remote-tracking branches.
          </p>
          <p>You can also give a refspec on the command line:</p>
          <pre>
            <code>{`# Push local fix/readme-typo to a remote branch called fix/typo
git push origin fix/readme-typo:fix/typo

# An empty source deletes the remote branch (same as --delete)
git push origin :fix/typo

# GitHub only: fetch pull request #42 into a local branch pr-42
git fetch upstream pull/42/head:pr-42`}</code>
          </pre>
          <div className="doc__note">
            Do not put <code>+</code> in front of a <em>push</em> refspec: like{' '}
            <code>--force</code>, it overwrites the remote branch and can
            destroy other people&rsquo;s commits. When you really must rewrite
            a branch you own, use{' '}
            <code>git push --force-with-lease</code>, which refuses if the
            remote has commits you have not fetched. Leave the default fetch
            refspec alone unless you know why you are changing it.
          </div>

          <h2>7. Summary</h2>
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
                    <code>git remote add upstream &lt;url&gt;</code>
                  </td>
                  <td>Add a second remote</td>
                </tr>
                <tr>
                  <td>
                    <code>git fetch upstream</code> + <code>git merge upstream/main</code>
                  </td>
                  <td>Bring upstream changes into your <code>main</code></td>
                </tr>
                <tr>
                  <td>
                    <code>git remote show origin</code>
                  </td>
                  <td>Explain a remote and how branches track it</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote rename</code> / <code>set-url</code> /{' '}
                    <code>remove</code>
                  </td>
                  <td>Manage remotes</td>
                </tr>
                <tr>
                  <td>
                    <code>git fetch --prune</code>, <code>fetch.prune true</code>
                  </td>
                  <td>Delete stale remote-tracking branches</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote set-url --push</code>
                  </td>
                  <td>Use a different URL for pushing</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote set-url --add --push</code>
                  </td>
                  <td>Push to several URLs at once</td>
                </tr>
                <tr>
                  <td>
                    <code>git ls-remote</code>
                  </td>
                  <td>List refs on a remote without fetching</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin src:dst</code>
                  </td>
                  <td>Push using an explicit refspec</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-remote" target="_blank" rel="noopener noreferrer">
                  git-remote
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-fetch" target="_blank" rel="noopener noreferrer">
                  git-fetch
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-push" target="_blank" rel="noopener noreferrer">
                  git-push
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-ls-remote" target="_blank" rel="noopener noreferrer">
                  git-ls-remote
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/book/en/v2/Git-Internals-The-Refspec" target="_blank" rel="noopener noreferrer">
                  Pro Git: The Refspec
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Repository មួយអាចទាក់ទងជាមួយ remote ច្រើនជាងមួយ។
            មេរៀននេះបង្ហាញរបៀបធ្វើការជាមួយ fork និង project ដើមរបស់វាក្នុងពេលតែមួយ
            រក្សា remotes និង remote-tracking branches ឱ្យមានរបៀប push
            ទៅកន្លែងច្រើន និងអាន refspecs ដែលប្រាប់ Git ថាត្រូវ fetch និង push
            អ្វី។
          </p>

          <h2>1. Remotes ច្រើន៖ origin និង upstream</h2>
          <p>
            បន្ទាប់ពីអ្នក <Link to="/docs/github-fork">fork</Link> project មួយ
            ដូចជា <code>example-org/web-guide</code> ហើយ clone fork របស់អ្នក (
            <code>your-username/web-guide</code>) <code>origin</code> ចង្អុលទៅ
            copy{' '}
            <em>របស់អ្នក</em>។ ដើម្បីតាមដាន project ដើមផងដែរ
            សូមបន្ថែមវាជា remote ទីពីរ។ តាមទម្លាប់ គេហៅវាថា{' '}
            <code>upstream</code>៖
          </p>
          <pre>
            <code>{`$ git remote add upstream https://github.com/example-org/web-guide.git
$ git remote -v
origin	git@github.com:your-username/web-guide.git (fetch)
origin	git@github.com:your-username/web-guide.git (push)
upstream	https://github.com/example-org/web-guide.git (fetch)
upstream	https://github.com/example-org/web-guide.git (push)

$ git fetch upstream
From https://github.com/example-org/web-guide
 * [new branch]      fix/readme-typo -> upstream/fix/readme-typo
 * [new branch]      main            -> upstream/main`}</code>
          </pre>
          <p>
            Remote គ្រាន់តែជាឈ្មោះសម្រាប់ URL មួយប៉ុណ្ណោះ។
            អ្នកអាចមានប៉ុន្មានក៏បានតាមចិត្ត ហើយ remote នីមួយៗមាន
            remote-tracking branches ផ្ទាល់ខ្លួន (<code>origin/main</code>,{' '}
            <code>upstream/main</code>&hellip;)។
          </p>

          <h2>2. Sync fork របស់អ្នកជាមួយ upstream</h2>
          <p>
            Commits ថ្មីៗចូលមកក្នុង project ដើម ខណៈពេលដែលអ្នកកំពុងធ្វើការ។
            ដើម្បីនាំវាចូល fork របស់អ្នក៖
          </p>
          <pre>
            <code>{`$ git fetch upstream
From https://github.com/example-org/web-guide
   6cc7991..b8e0010  main       -> upstream/main

$ git switch main
$ git merge upstream/main
Updating 6cc7991..b8e0010
Fast-forward
 about.html | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 about.html

$ git push origin main
To github.com:your-username/web-guide.git
   6cc7991..b8e0010  main -> main`}</code>
          </pre>
          <p>
            Fetch ទាញយក merge update <code>main</code> នៅលើម៉ាស៊ីនរបស់អ្នក
            ហើយ push update fork របស់អ្នកនៅលើ GitHub។ ប្រសិនបើអ្នកមិនដែល commit
            ផ្ទាល់លើ <code>main</code> ទេ (ធ្វើការងារលើ branches) នេះនឹងតែងតែជា
            fast-forward ស្អាត។ បន្ទាប់មក feature branches របស់អ្នកអាចត្រូវបាន
            update ពី <code>main</code> ថ្មីនោះ។ GitHub ក៏មានប៊ូតុង{' '}
            <strong>Sync fork</strong> នៅលើទំព័ររបស់ fork ដែលធ្វើដូចគ្នានៅលើ
            server ដែរ បន្ទាប់មកសូមរត់ <code>git pull</code>។
          </p>

          <h2>3. ពិនិត្យ និងគ្រប់គ្រង remotes</h2>
          <p>
            <code>git remote show</code> ទាក់ទងទៅ remote
            ហើយពន្យល់ពីទំនាក់ទំនងរវាង branches របស់អ្នកជាមួយវា (បន្ថែម{' '}
            <code>-n</code> ដើម្បីរំលងការហៅតាមបណ្ដាញ)៖
          </p>
          <pre>
            <code>{`$ git remote show origin
* remote origin
  Fetch URL: git@github.com:your-username/web-guide.git
  Push  URL: git@github.com:your-username/web-guide.git
  HEAD branch: main
  Remote branches:
    feature/contact-page tracked
    main                 tracked
  Local branches configured for 'git pull':
    feature/contact-page merges with remote feature/contact-page
    main                 merges with remote main
  Local refs configured for 'git push':
    feature/contact-page pushes to feature/contact-page (up to date)
    main                 pushes to main                 (up to date)`}</code>
          </pre>
          <p>ប្ដូរឈ្មោះ ប្ដូរ URL ឬលុប remote មួយ៖</p>
          <pre>
            <code>{`# Rename (remote-tracking branches are renamed too)
git remote rename upstream source

# Change the URL, e.g. after renaming the repository on GitHub
git remote set-url origin git@github.com:your-username/my-web-guide.git

# Remove a remote and its remote-tracking branches
git remote remove source`}</code>
          </pre>
          <p>
            <code>git ls-remote</code> រាយ branches និង tags នៅលើ remote
            ដោយផ្ទាល់ ដោយមិន fetch អ្វីចូល repository របស់អ្នកទេ៖
          </p>
          <pre>
            <code>{`$ git ls-remote origin
b8e00107a40d5adcaa70bc32be6b993dc02203a2	HEAD
b62e85ca1487a4a3ad2465e331ead62486753136	refs/heads/feature/contact-page
b8e00107a40d5adcaa70bc32be6b993dc02203a2	refs/heads/main

# Only branches, or only tags
git ls-remote --branches origin    # Git 2.46+; older versions: --heads
git ls-remote --tags origin`}</code>
          </pre>

          <h2>4. Remote-tracking branches និងការ prune</h2>
          <p>
            <code>origin/main</code> គឺជា <em>remote-tracking branch</em>៖
            កំណត់ត្រាអានតែប៉ុណ្ណោះនៅលើម៉ាស៊ីនរបស់អ្នក អំពីទីតាំងរបស់{' '}
            <code>main</code> នៅលើ <code>origin</code> កាលពីលើកចុងក្រោយដែលអ្នក
            fetch។ វាផ្លាស់ទីតែនៅពេលអ្នក <code>git fetch</code> (ឬ{' '}
            <code>git pull</code>) ប៉ុណ្ណោះ មិនមែននៅពេលអ្នកផ្សេង push នោះទេ។
          </p>
          <pre>
            <code>{`$ git branch -r
  origin/HEAD -> origin/main
  origin/feature/contact-page
  origin/main
  upstream/HEAD -> upstream/main
  upstream/main

$ git branch -vv
  feature/contact-page b62e85c [origin/feature/contact-page] Add contact page
* main                 b8e0010 [origin/main] Add about page`}</code>
          </pre>
          <p>
            នៅពេល branch មួយត្រូវបានលុបនៅលើ remote (ឧទាហរណ៍ក្រោយពេល pull
            request របស់វាត្រូវបាន merge) copy remote-tracking របស់អ្នកនៅតែមាន។
            Git ហៅវាថា <em>stale</em>។ <code>--prune</code> លុប copies stale
            ទាំងនោះនៅពេល fetch៖
          </p>
          <pre>
            <code>{`$ git fetch --prune upstream
From https://github.com/example-org/web-guide
 - [deleted]         (none)     -> upstream/fix/readme-typo

# Prune on every fetch from now on
git config --global fetch.prune true`}</code>
          </pre>
          <p>
            ការ prune លុបតែ remote-tracking branches ដូចជា{' '}
            <code>upstream/fix/readme-typo</code> ប៉ុណ្ណោះ។ Local branches
            ផ្ទាល់ខ្លួនរបស់អ្នកមិនដែលត្រូវបានប៉ះពាល់ទេ។
          </p>

          <h2>5. Push URL ដាច់ដោយឡែក និងការ push ទៅ remotes ច្រើន</h2>
          <p>
            Remote មួយអាច fetch ពី URL មួយ ហើយ push ទៅ URL មួយទៀតដោយ{' '}
            <code>pushurl</code>។ ការប្រើប្រាស់ទូទៅពីរ៖
          </p>
          <pre>
            <code>{`# origin was cloned over HTTPS: keep fetching that way, push over SSH
git remote set-url --push origin git@github.com:your-username/web-guide.git

# Make accidental pushes to upstream impossible
git remote set-url --push upstream no_push`}</code>
          </pre>
          <pre>
            <code>{`$ git push upstream main
fatal: 'no_push' does not appear to be a git repository
fatal: Could not read from remote repository.`}</code>
          </pre>
          <p>
            ដើម្បីរក្សា backup copy នៅកន្លែងផ្សេង សូមផ្ដល់ push URLs ច្រើនឱ្យ
            remote មួយ។ <code>--add --push</code> លើកដំបូងជំនួស push URL
            លំនាំដើម ដូច្នេះសូមបន្ថែម URL ដើមផងដែរ៖
          </p>
          <pre>
            <code>{`$ git remote set-url --add --push origin git@github.com:your-username/web-guide.git
$ git remote set-url --add --push origin git@gitlab.com:your-username/web-guide.git
$ git remote -v
origin	git@github.com:your-username/web-guide.git (fetch)
origin	git@github.com:your-username/web-guide.git (push)
origin	git@gitlab.com:your-username/web-guide.git (push)

$ git push origin main
To github.com:your-username/web-guide.git
   b8e0010..077afbe  main -> main
To gitlab.com:your-username/web-guide.git
   b8e0010..077afbe  main -> main`}</code>
          </pre>
          <p>
            ឬមួយទៀត រក្សា remotes ពីរដាច់ដោយឡែក ហើយ push ទៅម្ដងមួយៗ៖{' '}
            <code>git push origin main</code> និង{' '}
            <code>git push backup main</code>។
          </p>

          <h2>6. Refspecs ដោយសង្ខេប</h2>
          <p>
            <em>Refspec</em> ប្រាប់ Git ថាត្រូវចម្លង refs ណា ហើយដាក់វានៅទីណា៖{' '}
            <code>source:destination</code>។ Remote នីមួយៗមាន fetch refspec
            មួយនៅក្នុង config របស់វា៖
          </p>
          <pre>
            <code>{`$ git config --get remote.origin.fetch
+refs/heads/*:refs/remotes/origin/*`}</code>
          </pre>
          <p>
            អានវាថា៖ &ldquo;យក branch នីមួយៗនៅលើ remote (
            <code>refs/heads/*</code>) ហើយរក្សាទុកវានៅលើម៉ាស៊ីនក្រោម{' '}
            <code>refs/remotes/origin/*</code>&rdquo;។ នោះហើយជាកន្លែងដែល{' '}
            <code>origin/main</code> កើតចេញមក។ សញ្ញា <code>+</code>{' '}
            នៅខាងមុខមានន័យថា copy នៅលើម៉ាស៊ីនអាចត្រូវបានសរសេរជាន់លើ ទោះបី remote
            branch ត្រូវបានសរសេរឡើងវិញក៏ដោយ ដែលមានសុវត្ថិភាពសម្រាប់
            remote-tracking branches។
          </p>
          <p>អ្នកក៏អាចផ្ដល់ refspec នៅលើ command line ផងដែរ៖</p>
          <pre>
            <code>{`# Push local fix/readme-typo to a remote branch called fix/typo
git push origin fix/readme-typo:fix/typo

# An empty source deletes the remote branch (same as --delete)
git push origin :fix/typo

# GitHub only: fetch pull request #42 into a local branch pr-42
git fetch upstream pull/42/head:pr-42`}</code>
          </pre>
          <div className="doc__note">
            កុំដាក់ <code>+</code> នៅខាងមុខ refspec សម្រាប់ <em>push</em>៖ ដូច{' '}
            <code>--force</code> ដែរ វាសរសេរជាន់លើ remote branch
            ហើយអាចបំផ្លាញ commits របស់អ្នកដទៃ។ នៅពេលអ្នកពិតជាត្រូវសរសេរ branch
            ដែលជារបស់អ្នកឡើងវិញ សូមប្រើ <code>git push --force-with-lease</code>{' '}
            ដែលបដិសេធប្រសិនបើ remote មាន commits ដែលអ្នកមិនទាន់ fetch។ ទុក fetch
            refspec លំនាំដើមឱ្យនៅដដែល លុះត្រាតែអ្នកដឹងច្បាស់ថាហេតុអ្វីអ្នកកំពុងប្ដូរវា។
          </div>

          <h2>7. សេចក្ដីសង្ខេប</h2>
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
                    <code>git remote add upstream &lt;url&gt;</code>
                  </td>
                  <td>បន្ថែម remote ទីពីរ</td>
                </tr>
                <tr>
                  <td>
                    <code>git fetch upstream</code> + <code>git merge upstream/main</code>
                  </td>
                  <td>នាំការផ្លាស់ប្ដូរពី upstream ចូល <code>main</code> របស់អ្នក</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote show origin</code>
                  </td>
                  <td>ពន្យល់ពី remote មួយ និងរបៀបដែល branches តាមដានវា</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote rename</code> / <code>set-url</code> /{' '}
                    <code>remove</code>
                  </td>
                  <td>គ្រប់គ្រង remotes</td>
                </tr>
                <tr>
                  <td>
                    <code>git fetch --prune</code>, <code>fetch.prune true</code>
                  </td>
                  <td>លុប remote-tracking branches ដែល stale</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote set-url --push</code>
                  </td>
                  <td>ប្រើ URL ផ្សេងសម្រាប់ push</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote set-url --add --push</code>
                  </td>
                  <td>Push ទៅ URLs ច្រើនក្នុងពេលតែមួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git ls-remote</code>
                  </td>
                  <td>រាយ refs នៅលើ remote ដោយមិន fetch</td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin src:dst</code>
                  </td>
                  <td>Push ដោយប្រើ refspec ច្បាស់លាស់</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a href="https://git-scm.com/docs/git-remote" target="_blank" rel="noopener noreferrer">
                  git-remote
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-fetch" target="_blank" rel="noopener noreferrer">
                  git-fetch
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-push" target="_blank" rel="noopener noreferrer">
                  git-push
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/docs/git-ls-remote" target="_blank" rel="noopener noreferrer">
                  git-ls-remote
                </a>
              </li>
              <li>
                <a href="https://git-scm.com/book/en/v2/Git-Internals-The-Refspec" target="_blank" rel="noopener noreferrer">
                  Pro Git: The Refspec
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
]
