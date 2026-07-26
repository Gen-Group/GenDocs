import type { Doc } from './types'

export const githubCommandsDoc: Doc = {
  id: 'doc-git-github-commands',
  slug: 'git-github-command-guide',
  title: {
    en: 'Git & GitHub Command Guide',
    km: 'មគ្គុទ្ទេសក៍ Command របស់ Git និង GitHub',
  },
  categoryId: 'development-tools',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Use Git to record changes on your computer and GitHub to share those
          changes with other people. This practical guide covers the commands
          you need from your first repository through branches, pull requests,
          issues, releases, and safe recovery.
        </p>

        <div className="doc__note">
          When you feel lost, run <code>git status</code>, <code>git diff</code>,
          and <code>git log --oneline --graph --decorate --all</code>. These
          commands only inspect the repository and are safe to run.
        </div>

        <h2>1. Set up Git and GitHub CLI</h2>
        <p>Configure the name and email stored in your commits:</p>
        <pre>
          <code>{`git --version
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
git config --global --list`}</code>
        </pre>
        <p>
          GitHub CLI uses the <code>gh</code> command for repositories, pull
          requests, issues, Actions, and releases. After installing it,
          authenticate and check your account:
        </p>
        <pre>
          <code>{`gh --version
gh auth login
gh auth status`}</code>
        </pre>

        <h2>2. Start a repository</h2>
        <h3>Clone a repository that already exists</h3>
        <pre>
          <code>{`git clone https://github.com/OWNER/REPOSITORY.git
# Or, with GitHub CLI:
gh repo clone OWNER/REPOSITORY

cd REPOSITORY
git remote -v`}</code>
        </pre>

        <h3>Create a new local project and publish it</h3>
        <pre>
          <code>{`mkdir my-project
cd my-project
git init -b main

git add .
git commit -m "chore: initial commit"

gh repo create my-project --private --source=. --remote=origin --push`}</code>
        </pre>
        <p>
          Change <code>--private</code> to <code>--public</code> only when the
          project is ready to be public. Review files before the first commit;
          never commit passwords, API keys, <code>.env</code> files, or private
          certificates.
        </p>

        <h2>3. Everyday edit, stage, and commit workflow</h2>
        <pre>
          <code>{`git status
git diff
git add path/to/file
# Or select individual changes:
git add -p

git diff --staged
git commit -m "feat: add customer search"
git push`}</code>
        </pre>
        <ul>
          <li>
            <code>git status</code> shows what is staged, unstaged, or untracked.
          </li>
          <li>
            <code>git diff</code> shows unstaged edits;{' '}
            <code>git diff --staged</code> previews the next commit.
          </li>
          <li>
            <code>git add</code> stages content. <code>git commit</code> records
            the staged snapshot locally.
          </li>
          <li>
            <code>git push</code> uploads local commits to the remote branch.
          </li>
        </ul>

        <h2>4. Work on a branch</h2>
        <pre>
          <code>{`# Update main first
git switch main
git pull --ff-only

# Create and enter a feature branch
git switch -c feature/customer-search

# After committing your work
git push -u origin feature/customer-search

# List local and remote branches
git branch
git branch -a`}</code>
        </pre>
        <p>
          The <code>-u</code> option connects the local branch to its remote
          branch. Later, plain <code>git push</code> and <code>git pull</code>{' '}
          know which branch to use.
        </p>

        <h2>5. Keep your branch up to date</h2>
        <pre>
          <code>{`git fetch --prune
git switch feature/customer-search

# Option A: replay your work on the latest main
git rebase origin/main

# Option B: merge the latest main into your branch
git merge origin/main`}</code>
        </pre>
        <p>
          Use the workflow your team has chosen. Rebase produces a linear
          branch history, but do not rebase commits that other people already
          depend on. If a conflict occurs, edit the conflicted files, stage
          them, and continue:
        </p>
        <pre>
          <code>{`git status
git add path/to/resolved-file
git rebase --continue

# Cancel the rebase and return to the starting point:
git rebase --abort`}</code>
        </pre>
        <p>
          Rebasing changes commit IDs. If you previously pushed this branch and
          nobody else uses it, update the remote with{' '}
          <code>git push --force-with-lease</code>. The lease protects you from
          overwriting remote work you have not fetched; never use a plain forced
          push on a shared branch.
        </p>

        <h2>6. Create and manage pull requests</h2>
        <pre>
          <code>{`gh pr create --fill
gh pr status
gh pr view --web
gh pr diff
gh pr checks

# Review another pull request
gh pr checkout 123
gh pr review 123 --approve

# Merge when review and checks are complete
gh pr merge 123 --squash --delete-branch`}</code>
        </pre>
        <p>
          A pull request compares your branch with a base branch such as{' '}
          <code>main</code>. Use the description to explain why the change is
          needed, how it works, and how it was tested.
        </p>
        <h3>Clean up after the pull request is merged</h3>
        <pre>
          <code>{`git switch main
git pull --ff-only
git branch -d feature/customer-search
git fetch --prune`}</code>
        </pre>

        <h2>7. Work with GitHub issues</h2>
        <pre>
          <code>{`gh issue list
gh issue view 42
gh issue create --title "Fix login error" --body "Steps to reproduce..."
gh issue comment 42 --body "I am working on this."
gh issue close 42 --comment "Fixed by #57"

# Create and check out a branch linked to an issue
gh issue develop 42 --checkout`}</code>
        </pre>

        <h2>8. Inspect history and find changes</h2>
        <pre>
          <code>{`git log --oneline --graph --decorate --all
git log --stat
git log -p -- path/to/file
git show HEAD
git show COMMIT_HASH
git blame path/to/file
git diff main...feature/customer-search`}</code>
        </pre>
        <p>
          <code>git blame</code> is best used to find the commit that introduced
          a line and understand its context—not to blame a person.
        </p>

        <h2>9. Undo changes safely</h2>
        <pre>
          <code>{`# Discard unstaged edits in one file
git restore path/to/file

# Unstage a file but keep its edits
git restore --staged path/to/file

# Correct the latest commit before sharing it
git commit --amend

# Undo a shared commit with a new inverse commit
git revert COMMIT_HASH

# Find a lost commit or previous branch position
git reflog`}</code>
        </pre>
        <div className="doc__note">
          Check <code>git status</code> and make a backup branch before history
          repair. Commands such as <code>git reset --hard</code>,{' '}
          <code>git clean -fd</code>, and forced pushes can permanently discard
          work. Do not copy them from a tutorial without understanding the
          exact target.
        </div>

        <h2>10. Temporarily store unfinished work</h2>
        <pre>
          <code>{`git stash push -u -m "WIP: customer search"
git stash list
git stash show -p stash@{0}
git stash pop

# Apply without deleting the saved stash
git stash apply stash@{0}`}</code>
        </pre>

        <h2>11. Tags and GitHub releases</h2>
        <pre>
          <code>{`git tag -a v1.0.0 -m "Version 1.0.0"
git push origin v1.0.0

gh release create v1.0.0 --generate-notes
gh release list
gh release view v1.0.0`}</code>
        </pre>

        <h2>12. Useful remote, fork, and automation commands</h2>
        <pre>
          <code>{`git remote -v
git remote show origin
git remote add upstream https://github.com/ORIGINAL_OWNER/REPOSITORY.git
git fetch upstream

gh repo view --web
gh repo fork OWNER/REPOSITORY --clone
gh repo sync

gh run list
gh run view --log
gh workflow list
gh workflow run WORKFLOW_NAME`}</code>
        </pre>

        <h2>Quick command map</h2>
        <ul>
          <li>
            Inspect: <code>status</code>, <code>diff</code>, <code>log</code>,{' '}
            <code>show</code>, <code>reflog</code>
          </li>
          <li>
            Save work: <code>add</code>, <code>commit</code>,{' '}
            <code>stash</code>
          </li>
          <li>
            Branch: <code>switch</code>, <code>branch</code>,{' '}
            <code>merge</code>, <code>rebase</code>
          </li>
          <li>
            Share: <code>fetch</code>, <code>pull</code>, <code>push</code>
          </li>
          <li>
            Recover: <code>restore</code>, <code>revert</code>,{' '}
            <code>reflog</code>
          </li>
          <li>
            GitHub: <code>gh repo</code>, <code>gh pr</code>,{' '}
            <code>gh issue</code>, <code>gh run</code>,{' '}
            <code>gh release</code>
          </li>
        </ul>
        <p>
          For every option supported by your installed version, run{' '}
          <code>git help COMMAND</code>, <code>gh help COMMAND</code>, or add{' '}
          <code>--help</code> to a command.
        </p>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a
                href="https://git-scm.com/docs"
                target="_blank"
                rel="noopener noreferrer"
              >
                Git command reference
              </a>
            </li>
            <li>
              <a
                href="https://docs.github.com/en/get-started/using-git/about-git"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Docs: About Git
              </a>
            </li>
            <li>
              <a
                href="https://cli.github.com/manual/"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub CLI manual
              </a>
            </li>
            <li>
              <a
                href="https://docs.github.com/en/get-started/git-basics"
                target="_blank"
                rel="noopener noreferrer"
              >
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
          ប្រើ Git ដើម្បីកត់ត្រាការផ្លាស់ប្ដូរនៅលើកុំព្យូទ័ររបស់អ្នក និងប្រើ GitHub
          ដើម្បីចែករំលែកការផ្លាស់ប្ដូរទាំងនោះជាមួយអ្នកដទៃ។ មគ្គុទ្ទេសក៍នេះគ្របដណ្ដប់
          command សំខាន់ៗ ចាប់ពី repository ដំបូង រហូតដល់ branch, pull request,
          issue, release និងការសង្គ្រោះការងារដោយសុវត្ថិភាព។
        </p>

        <div className="doc__note">
          ពេលអ្នកមិនប្រាកដថា repository ស្ថិតនៅស្ថានភាពណា សូមរត់{' '}
          <code>git status</code>, <code>git diff</code> និង{' '}
          <code>git log --oneline --graph --decorate --all</code>។ Command ទាំងនេះ
          គ្រាន់តែពិនិត្យព័ត៌មាន និងមានសុវត្ថិភាពក្នុងការប្រើ។
        </div>

        <h2>១. កំណត់ Git និង GitHub CLI</h2>
        <p>កំណត់ឈ្មោះ និង email ដែលត្រូវរក្សាទុកក្នុង commit របស់អ្នក៖</p>
        <pre>
          <code>{`git --version
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
git config --global --list`}</code>
        </pre>
        <p>
          GitHub CLI ប្រើ command <code>gh</code> សម្រាប់ repository, pull
          request, issue, Actions និង release។ បន្ទាប់ពីដំឡើងរួច សូម login
          និងពិនិត្យ account៖
        </p>
        <pre>
          <code>{`gh --version
gh auth login
gh auth status`}</code>
        </pre>

        <h2>២. ចាប់ផ្ដើម repository</h2>
        <h3>Clone repository ដែលមានរួច</h3>
        <pre>
          <code>{`git clone https://github.com/OWNER/REPOSITORY.git
# ឬប្រើ GitHub CLI:
gh repo clone OWNER/REPOSITORY

cd REPOSITORY
git remote -v`}</code>
        </pre>

        <h3>បង្កើត local project ថ្មី ហើយបង្ហោះទៅ GitHub</h3>
        <pre>
          <code>{`mkdir my-project
cd my-project
git init -b main

git add .
git commit -m "chore: initial commit"

gh repo create my-project --private --source=. --remote=origin --push`}</code>
        </pre>
        <p>
          ប្ដូរ <code>--private</code> ទៅ <code>--public</code> តែនៅពេល project
          រួចរាល់សម្រាប់សាធារណៈ។ ពិនិត្យ files មុន commit ដំបូង ហើយកុំ commit
          password, API key, file <code>.env</code> ឬ private certificate។
        </p>

        <h2>៣. Workflow ប្រចាំថ្ងៃ៖ កែ Stage និង Commit</h2>
        <pre>
          <code>{`git status
git diff
git add path/to/file
# ឬជ្រើសការផ្លាស់ប្ដូរម្ដងមួយផ្នែក:
git add -p

git diff --staged
git commit -m "feat: add customer search"
git push`}</code>
        </pre>
        <ul>
          <li>
            <code>git status</code> បង្ហាញអ្វីដែល staged, unstaged ឬ untracked។
          </li>
          <li>
            <code>git diff</code> បង្ហាញការកែដែលមិនទាន់ stage;{' '}
            <code>git diff --staged</code> បង្ហាញអ្វីដែលនឹងចូល commit បន្ទាប់។
          </li>
          <li>
            <code>git add</code> ដាក់ content ចូល staging area ហើយ{' '}
            <code>git commit</code> កត់ត្រា snapshot នោះនៅ local។
          </li>
          <li>
            <code>git push</code> បង្ហោះ local commits ទៅ remote branch។
          </li>
        </ul>

        <h2>៤. ធ្វើការលើ branch</h2>
        <pre>
          <code>{`# Update main ជាមុន
git switch main
git pull --ff-only

# បង្កើត និងចូល feature branch
git switch -c feature/customer-search

# បន្ទាប់ពី commit ការងារ
git push -u origin feature/customer-search

# បង្ហាញ local និង remote branches
git branch
git branch -a`}</code>
        </pre>
        <p>
          Option <code>-u</code> ភ្ជាប់ local branch ជាមួយ remote branch។ លើកក្រោយ{' '}
          <code>git push</code> និង <code>git pull</code> នឹងស្គាល់ branch
          ដែលត្រូវប្រើដោយស្វ័យប្រវត្តិ។
        </p>

        <h2>៥. ធ្វើឱ្យ branch របស់អ្នកទាន់សម័យ</h2>
        <pre>
          <code>{`git fetch --prune
git switch feature/customer-search

# ជម្រើស A: ដាក់ការងាររបស់អ្នកលើ main ថ្មីបំផុត
git rebase origin/main

# ជម្រើស B: merge main ថ្មីបំផុតចូល branch
git merge origin/main`}</code>
        </pre>
        <p>
          ប្រើ workflow ដែលក្រុមបានជ្រើស។ Rebase បង្កើត history ជាបន្ទាត់តែមួយ
          ប៉ុន្តែកុំ rebase commits ដែលអ្នកដទៃកំពុងប្រើ។ បើមាន conflict សូមកែ file,
          stage ហើយបន្ត៖
        </p>
        <pre>
          <code>{`git status
git add path/to/resolved-file
git rebase --continue

# បោះបង់ rebase ហើយត្រឡប់ទៅចំណុចដើម:
git rebase --abort`}</code>
        </pre>
        <p>
          Rebase ផ្លាស់ប្ដូរ commit IDs។ ប្រសិនបើអ្នកបាន push branch នេះពីមុន
          ហើយគ្មានអ្នកផ្សេងប្រើវា សូម update remote ដោយ{' '}
          <code>git push --force-with-lease</code>។ Lease ជួយការពារកុំឱ្យអ្នក
          overwrite remote work ដែលមិនទាន់ fetch។ កុំប្រើ forced push ធម្មតា
          លើ shared branch។
        </p>

        <h2>៦. បង្កើត និងគ្រប់គ្រង Pull Request</h2>
        <pre>
          <code>{`gh pr create --fill
gh pr status
gh pr view --web
gh pr diff
gh pr checks

# Review pull request របស់អ្នកផ្សេង
gh pr checkout 123
gh pr review 123 --approve

# Merge ពេល review និង checks រួចរាល់
gh pr merge 123 --squash --delete-branch`}</code>
        </pre>
        <p>
          Pull request ប្រៀបធៀប branch របស់អ្នកជាមួយ base branch ដូចជា{' '}
          <code>main</code>។ ក្នុង description សូមពន្យល់ថា ហេតុអ្វីត្រូវការការកែនេះ
          វាដំណើរការដូចម្ដេច និងបាន test ដោយរបៀបណា។
        </p>
        <h3>សម្អាត branch បន្ទាប់ពី Pull Request បាន Merge</h3>
        <pre>
          <code>{`git switch main
git pull --ff-only
git branch -d feature/customer-search
git fetch --prune`}</code>
        </pre>

        <h2>៧. ធ្វើការជាមួយ GitHub Issues</h2>
        <pre>
          <code>{`gh issue list
gh issue view 42
gh issue create --title "Fix login error" --body "Steps to reproduce..."
gh issue comment 42 --body "I am working on this."
gh issue close 42 --comment "Fixed by #57"

# បង្កើត branch ដែលភ្ជាប់ issue ហើយ checkout
gh issue develop 42 --checkout`}</code>
        </pre>

        <h2>៨. ពិនិត្យ History និងស្វែងរកការផ្លាស់ប្ដូរ</h2>
        <pre>
          <code>{`git log --oneline --graph --decorate --all
git log --stat
git log -p -- path/to/file
git show HEAD
git show COMMIT_HASH
git blame path/to/file
git diff main...feature/customer-search`}</code>
        </pre>
        <p>
          គួរប្រើ <code>git blame</code> ដើម្បីរក commit ដែលបានបង្កើតបន្ទាត់មួយ
          និងយល់ពី context របស់វា មិនមែនដើម្បីបន្ទោសមនុស្សទេ។
        </p>

        <h2>៩. ត្រឡប់ការផ្លាស់ប្ដូរដោយសុវត្ថិភាព</h2>
        <pre>
          <code>{`# បោះចោល unstaged edits ក្នុង file មួយ
git restore path/to/file

# Unstage file ប៉ុន្តែរក្សា edits
git restore --staged path/to/file

# កែ commit ចុងក្រោយ មុនចែករំលែក
git commit --amend

# ត្រឡប់ shared commit ដោយបង្កើត inverse commit ថ្មី
git revert COMMIT_HASH

# រក lost commit ឬទីតាំង branch ពីមុន
git reflog`}</code>
        </pre>
        <div className="doc__note">
          ពិនិត្យ <code>git status</code> និងបង្កើត backup branch មុន repair history។
          Command ដូចជា <code>git reset --hard</code>, <code>git clean -fd</code>{' '}
          និង forced push អាចបាត់បង់ការងារជាអចិន្ត្រៃយ៍។ កុំ copy command ទាំងនេះ
          មកប្រើ ប្រសិនបើអ្នកមិនយល់ target ច្បាស់។
        </div>

        <h2>១០. រក្សាទុកការងារដែលមិនទាន់រួចជាបណ្ដោះអាសន្ន</h2>
        <pre>
          <code>{`git stash push -u -m "WIP: customer search"
git stash list
git stash show -p stash@{0}
git stash pop

# Apply ដោយមិនលុប saved stash
git stash apply stash@{0}`}</code>
        </pre>

        <h2>១១. Tags និង GitHub Releases</h2>
        <pre>
          <code>{`git tag -a v1.0.0 -m "Version 1.0.0"
git push origin v1.0.0

gh release create v1.0.0 --generate-notes
gh release list
gh release view v1.0.0`}</code>
        </pre>

        <h2>១២. Remote, Fork និង Automation Commands ដែលមានប្រយោជន៍</h2>
        <pre>
          <code>{`git remote -v
git remote show origin
git remote add upstream https://github.com/ORIGINAL_OWNER/REPOSITORY.git
git fetch upstream

gh repo view --web
gh repo fork OWNER/REPOSITORY --clone
gh repo sync

gh run list
gh run view --log
gh workflow list
gh workflow run WORKFLOW_NAME`}</code>
        </pre>

        <h2>បញ្ជី Command រហ័ស</h2>
        <ul>
          <li>
            ពិនិត្យ៖ <code>status</code>, <code>diff</code>, <code>log</code>,{' '}
            <code>show</code>, <code>reflog</code>
          </li>
          <li>
            រក្សាការងារ៖ <code>add</code>, <code>commit</code>,{' '}
            <code>stash</code>
          </li>
          <li>
            Branch៖ <code>switch</code>, <code>branch</code>,{' '}
            <code>merge</code>, <code>rebase</code>
          </li>
          <li>
            ចែករំលែក៖ <code>fetch</code>, <code>pull</code>, <code>push</code>
          </li>
          <li>
            សង្គ្រោះ៖ <code>restore</code>, <code>revert</code>,{' '}
            <code>reflog</code>
          </li>
          <li>
            GitHub៖ <code>gh repo</code>, <code>gh pr</code>,{' '}
            <code>gh issue</code>, <code>gh run</code>,{' '}
            <code>gh release</code>
          </li>
        </ul>
        <p>
          ដើម្បីមើល options ទាំងអស់សម្រាប់ version ដែលអ្នកបានដំឡើង សូមរត់{' '}
          <code>git help COMMAND</code>, <code>gh help COMMAND</code> ឬបន្ថែម{' '}
          <code>--help</code> នៅចុង command។
        </p>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a
                href="https://git-scm.com/docs"
                target="_blank"
                rel="noopener noreferrer"
              >
                ឯកសារយោង Git commands
              </a>
            </li>
            <li>
              <a
                href="https://docs.github.com/en/get-started/using-git/about-git"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Docs: About Git
              </a>
            </li>
            <li>
              <a
                href="https://cli.github.com/manual/"
                target="_blank"
                rel="noopener noreferrer"
              >
                សៀវភៅណែនាំ GitHub CLI
              </a>
            </li>
            <li>
              <a
                href="https://docs.github.com/en/get-started/git-basics"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Docs: Git basics
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}
