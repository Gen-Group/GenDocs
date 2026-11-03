import { Link } from 'react-router-dom'
import type { Doc } from '../types'

export const gitTutorialPart2: Doc[] = [
  {
    id: 'git-tut-10',
    slug: 'git-stash',
    title: { en: 'Git Stash', km: 'Stash ក្នុង Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Sometimes you are halfway through a change when something more
            urgent comes up. <code>git stash</code> puts your unfinished work
            aside, gives you a clean working tree, and lets you bring the work
            back later exactly as you left it. This lesson shows how to save,
            name, inspect, restore and clean up stashes.
          </p>

          <h2>1. Why stash?</h2>
          <p>
            Imagine you are adding a navigation menu to{' '}
            <code>index.html</code> and <code>style.css</code>. The menu is half
            done when you notice that the README needs a small fix, and that fix
            should be committed on its own, right now. Without stash you have
            two poor options: commit the half-finished menu, which leaves a
            broken step in your history, or copy the files somewhere by hand,
            which is easy to get wrong.
          </p>
          <pre>
            <code>{`$ git status
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   index.html
        modified:   style.css

no changes added to commit (use "git add" and/or "git commit -a")`}</code>
          </pre>
          <p>
            A stash is the clean third option. Git saves the changes in your
            tracked files, staged and unstaged, into a special stash entry, then
            resets those files to match the last commit. Stashes live only in
            your local repository; they are never pushed to GitHub.
          </p>

          <h2>2. Save your work and get it back</h2>
          <p>
            Run <code>git stash</code>, which is short for{' '}
            <code>git stash push</code>:
          </p>
          <pre>
            <code>{`$ git stash
Saved working directory and index state WIP on main: f1536d1 Fix README wording

$ git status
On branch main
nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            &ldquo;WIP&rdquo; means work in progress, and the message records the
            branch and commit you were on. The working tree is now clean, so you
            can fix the README, switch branches or pull without the menu getting
            in the way:
          </p>
          <pre>
            <code>{`# edit README.md, then:
git commit -am "Explain how to open the site"`}</code>
          </pre>
          <p>
            When you are ready to continue, bring the menu back with{' '}
            <code>git stash pop</code>. It reapplies the newest stash and, if
            that works, deletes the entry:
          </p>
          <pre>
            <code>{`$ git stash pop
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   index.html
        modified:   style.css

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (4a34b5b4de5c198fab851c187506882bd95b6558)`}</code>
          </pre>
          <div className="doc__note">
            Commit hashes such as <code>f1536d1</code> will be different on your
            computer. Also note that <code>pop</code> restores everything as
            unstaged, even files you had staged with <code>git add</code>. Use{' '}
            <code>git stash pop --index</code> to restore the staging area as
            well.
          </div>

          <h2>3. Name your stashes and include new files</h2>
          <p>
            After a few days, a list full of &ldquo;WIP on main&rdquo; entries is
            hard to tell apart. Add a message with <code>-m</code>:
          </p>
          <pre>
            <code>{`$ git stash push -m "Navigation menu, half done"
Saved working directory and index state On main: Navigation menu, half done`}</code>
          </pre>
          <p>
            Now say you start an About page: you add a link to the footer of{' '}
            <code>index.html</code> and create a new file,{' '}
            <code>about.html</code>:
          </p>
          <pre>
            <code>{`$ git status --short
 M index.html
?? about.html`}</code>
          </pre>
          <p>
            By default a stash takes only tracked files. A plain{' '}
            <code>git stash</code> here would save the change to{' '}
            <code>index.html</code> but leave the untracked{' '}
            <code>about.html</code> in your folder, where it would follow you to
            whatever you do next. Add <code>-u</code> (
            <code>--include-untracked</code>) to stash new files too:
          </p>
          <pre>
            <code>{`$ git stash push -u -m "About page draft"
Saved working directory and index state On main: About page draft

$ git status --short
# (no output: the working tree is clean)`}</code>
          </pre>
          <p>
            Files matched by <code>.gitignore</code> are still left alone.{' '}
            <code>-a</code> (<code>--all</code>) would stash those as well, but
            that is rarely what you want.
          </p>

          <h2>4. Inspect stashes, then pop or apply</h2>
          <pre>
            <code>{`$ git stash list
stash@{0}: On main: About page draft
stash@{1}: On main: Navigation menu, half done`}</code>
          </pre>
          <p>
            Stashes form a stack. The newest is always{' '}
            <code>{'stash@{0}'}</code>, and older entries move down one number
            each time you stash again. Before restoring an entry, check what is
            inside: <code>git stash show</code> gives a summary and{' '}
            <code>-p</code> shows the full diff:
          </p>
          <pre>
            <code>{`$ git stash show stash@{1}
 index.html | 1 +
 style.css  | 1 +
 2 files changed, 2 insertions(+)

$ git stash show -p stash@{1}
diff --git a/index.html b/index.html
index 3cae404..c270ec2 100644
--- a/index.html
+++ b/index.html
@@ -5,6 +5,7 @@
   <link rel="stylesheet" href="style.css">
 </head>
 <body>
+  <nav><a href="index.html">Home</a></nav>
   <h1>Hello, Git!</h1>
   <footer>Made while learning Git</footer>
 </body>
diff --git a/style.css b/style.css
index 04580f2..01fbd31 100644
--- a/style.css
+++ b/style.css
@@ -1,3 +1,4 @@
 body { font-family: sans-serif; }
 h1 { color: navy; }
 footer { color: gray; }
+nav a { margin-right: 1rem; }`}</code>
          </pre>
          <p>
            For a stash made with <code>-u</code>, add{' '}
            <code>--include-untracked</code> to <code>git stash show</code> to
            list the new files too. There are two ways to restore an entry:
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>Your changes</th>
                  <th>The stash entry afterwards</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git stash pop</code>
                  </td>
                  <td>Restored</td>
                  <td>Deleted, if it applied without conflicts</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash apply</code>
                  </td>
                  <td>Restored</td>
                  <td>Kept; you drop it yourself when you are done</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Use <code>apply</code> when you want to keep the stash as a backup,
            or apply the same changes to more than one branch. Here we restore
            the menu, finish it and commit it:
          </p>
          <pre>
            <code>{`$ git stash apply stash@{1}
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   index.html
        modified:   style.css

no changes added to commit (use "git add" and/or "git commit -a")

$ git commit -am "Add a navigation menu"
[main f931a85] Add a navigation menu
 2 files changed, 2 insertions(+)

$ git stash list
stash@{0}: On main: About page draft
stash@{1}: On main: Navigation menu, half done`}</code>
          </pre>
          <div className="doc__note">
            If <code>pop</code> or <code>apply</code> runs into a conflict
            (the same lines changed after you stashed), Git marks the conflicted
            file and prints &ldquo;The stash entry is kept in case you need it
            again.&rdquo; Resolve the conflict as you would after a merge (see{' '}
            <Link to="/docs/git-merge">Git Merge</Link>), then drop the entry
            yourself.
          </div>

          <h2>5. Delete stashes you no longer need</h2>
          <p>
            The menu is committed, so its stash is now just clutter.{' '}
            <code>git stash drop</code> deletes one entry (the newest if you do
            not name one), and <code>git stash clear</code> deletes all of them:
          </p>
          <pre>
            <code>{`$ git stash drop stash@{1}
Dropped stash@{1} (f1fa62d11ecfad4bfb1127d1ca09f0e3eb5c77c5)

$ git stash list
stash@{0}: On main: About page draft

# delete every stash at once (careful!)
git stash clear`}</code>
          </pre>
          <div className="doc__note">
            <strong>Warning:</strong> <code>drop</code> and <code>clear</code>{' '}
            delete stashed work without asking, and there is no undo command.
            Run <code>git stash list</code> and <code>git stash show -p</code>{' '}
            first, and drop entries one at a time instead of clearing them all.
            If you drop the wrong one, the <code>Dropped</code> line shows its
            commit ID, and <code>git stash apply &lt;commit-id&gt;</code> can
            usually bring it back if you act soon (see{' '}
            <Link to="/docs/git-recovery">Git Recovery</Link>).
          </div>

          <h2>6. Turn a stash into a branch</h2>
          <p>
            The About page is really a separate task, so it deserves its own
            branch. <code>git stash branch</code> creates a new branch at the
            commit where the stash was made, restores the stash there, and drops
            it if that succeeds:
          </p>
          <pre>
            <code>{`$ git stash branch feature/about-page
Switched to a new branch 'feature/about-page'
On branch feature/about-page
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   index.html

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        about.html

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (86c7fe9f29df5a6fc323cae87e6004613833164e)`}</code>
          </pre>
          <p>
            Because the new branch starts from the commit the stash was based
            on, the changes always apply cleanly, even if <code>main</code> has
            moved on since. That also makes it the easy way out when a stash no
            longer applies to your current branch. Branches are explained in{' '}
            <Link to="/docs/git-branch">Git Branch</Link>.
          </p>

          <h2>Summary</h2>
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
                    <code>git stash</code>
                  </td>
                  <td>Save tracked changes and clean the working tree</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash push -m "message"</code>
                  </td>
                  <td>Same, with a name you will recognise later</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash push -u</code>
                  </td>
                  <td>Also stash untracked (new) files</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash list</code>
                  </td>
                  <td>List stashes, newest first</td>
                </tr>
                <tr>
                  <td>
                    <code>{'git stash show -p stash@{n}'}</code>
                  </td>
                  <td>Show the full diff inside a stash</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash pop</code>
                  </td>
                  <td>Restore the newest stash and delete it</td>
                </tr>
                <tr>
                  <td>
                    <code>{'git stash apply stash@{n}'}</code>
                  </td>
                  <td>Restore a stash and keep it</td>
                </tr>
                <tr>
                  <td>
                    <code>{'git stash drop stash@{n}'}</code>
                  </td>
                  <td>Delete one stash</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash clear</code>
                  </td>
                  <td>Delete all stashes</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash branch &lt;name&gt;</code>
                  </td>
                  <td>Create a branch from a stash and restore it there</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-stash"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-stash documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            ពេលខ្លះ អ្នកកំពុងកែការងារបានពាក់កណ្ដាល ស្រាប់តែមានរឿងបន្ទាន់ជាងនេះកើតឡើង។{' '}
            <code>git stash</code> ដាក់ការងារដែលមិនទាន់រួចរបស់អ្នកទុកមួយឡែក ធ្វើឱ្យ
            working tree ស្អាតវិញ ហើយអនុញ្ញាតឱ្យអ្នកយកការងារនោះមកវិញនៅពេលក្រោយ
            ដូចពេលដែលអ្នកទុកវាចោលបេះបិទ។ មេរៀននេះបង្ហាញពីរបៀបរក្សាទុក ដាក់ឈ្មោះ ពិនិត្យ
            ស្ដារ និងសម្អាត stash។
          </p>

          <h2>1. ហេតុអ្វីត្រូវប្រើ stash?</h2>
          <p>
            ស្រមៃថាអ្នកកំពុងបន្ថែម navigation menu ទៅក្នុង <code>index.html</code>{' '}
            និង <code>style.css</code>។ Menu ទើបធ្វើបានពាក់កណ្ដាល អ្នកក៏សង្កេតឃើញថា
            README ត្រូវការកែបន្តិចបន្តួច ហើយការកែនោះគួរតែ commit ដាច់ដោយឡែក
            ឥឡូវនេះតែម្ដង។ បើគ្មាន stash អ្នកមានជម្រើសមិនល្អពីរ៖ commit menu
            ដែលធ្វើមិនទាន់រួច ដែលទុកជំហានខូចមួយនៅក្នុង history របស់អ្នក ឬ copy files
            ទៅកន្លែងផ្សេងដោយដៃ ដែលងាយនឹងធ្វើខុស។
          </p>
          <pre>
            <code>{`$ git status
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   index.html
        modified:   style.css

no changes added to commit (use "git add" and/or "git commit -a")`}</code>
          </pre>
          <p>
            Stash គឺជាជម្រើសទីបីដែលស្អាត។ Git រក្សាទុកការផ្លាស់ប្ដូរនៅក្នុង tracked files
            របស់អ្នក ទាំង staged និង unstaged ទៅក្នុង stash entry ពិសេសមួយ
            រួចកំណត់ files ទាំងនោះឱ្យដូច commit ចុងក្រោយវិញ។ Stash នៅតែក្នុង local
            repository របស់អ្នកប៉ុណ្ណោះ វាមិនដែលត្រូវបាន push ទៅ GitHub ទេ។
          </p>

          <h2>2. រក្សាទុកការងារ ហើយយកវាមកវិញ</h2>
          <p>
            រត់ <code>git stash</code> ដែលជាទម្រង់ខ្លីរបស់ <code>git stash push</code>៖
          </p>
          <pre>
            <code>{`$ git stash
Saved working directory and index state WIP on main: f1536d1 Fix README wording

$ git status
On branch main
nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            &ldquo;WIP&rdquo; មានន័យថា work in progress (ការងារកំពុងធ្វើ) ហើយសារនេះកត់ត្រា
            branch និង commit ដែលអ្នកកំពុងនៅ។ ឥឡូវ working tree ស្អាតហើយ
            ដូច្នេះអ្នកអាចកែ README, switch branch ឬ pull បាន ដោយ menu មិនរំខាន៖
          </p>
          <pre>
            <code>{`# edit README.md, then:
git commit -am "Explain how to open the site"`}</code>
          </pre>
          <p>
            ពេលអ្នករួចរាល់ដើម្បីបន្តការងារ សូមយក menu មកវិញដោយ{' '}
            <code>git stash pop</code>។ វាដាក់ stash ថ្មីបំផុតមកវិញ ហើយបើជោគជ័យ
            វាលុប entry នោះចោល៖
          </p>
          <pre>
            <code>{`$ git stash pop
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   index.html
        modified:   style.css

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (4a34b5b4de5c198fab851c187506882bd95b6558)`}</code>
          </pre>
          <div className="doc__note">
            Commit hashes ដូចជា <code>f1536d1</code> នឹងខុសគ្នានៅលើកុំព្យូទ័ររបស់អ្នក។
            សូមចំណាំផងដែរថា <code>pop</code> ស្ដារអ្វីៗទាំងអស់ជា unstaged សូម្បីតែ files
            ដែលអ្នកបាន stage ដោយ <code>git add</code> ក៏ដោយ។ ប្រើ{' '}
            <code>git stash pop --index</code> ដើម្បីស្ដារ staging area ផងដែរ។
          </div>

          <h2>3. ដាក់ឈ្មោះឱ្យ stash និងរួមបញ្ចូល files ថ្មី</h2>
          <p>
            ក្រោយពីរបីថ្ងៃ បញ្ជីដែលពេញដោយ entries &ldquo;WIP on main&rdquo;
            គឺពិបាកបែងចែកណាស់។ សូមបន្ថែមសារដោយ <code>-m</code>៖
          </p>
          <pre>
            <code>{`$ git stash push -m "Navigation menu, half done"
Saved working directory and index state On main: Navigation menu, half done`}</code>
          </pre>
          <p>
            ឥឡូវឧបមាថាអ្នកចាប់ផ្ដើមធ្វើទំព័រ About៖ អ្នកបន្ថែម link មួយទៅក្នុង footer
            នៃ <code>index.html</code> ហើយបង្កើត file ថ្មីមួយឈ្មោះ{' '}
            <code>about.html</code>៖
          </p>
          <pre>
            <code>{`$ git status --short
 M index.html
?? about.html`}</code>
          </pre>
          <p>
            តាមលំនាំដើម stash យកតែ tracked files ប៉ុណ្ណោះ។ បើរត់ <code>git stash</code>{' '}
            ធម្មតានៅទីនេះ វានឹងរក្សាទុកការផ្លាស់ប្ដូរក្នុង <code>index.html</code>{' '}
            ប៉ុន្តែទុក <code>about.html</code> ដែល untracked នៅក្នុង folder
            របស់អ្នក ហើយវានឹងតាមអ្នកទៅគ្រប់ការងារដែលអ្នកធ្វើបន្ទាប់។ បន្ថែម{' '}
            <code>-u</code> (<code>--include-untracked</code>) ដើម្បី stash files
            ថ្មីផងដែរ៖
          </p>
          <pre>
            <code>{`$ git stash push -u -m "About page draft"
Saved working directory and index state On main: About page draft

$ git status --short
# (no output: the working tree is clean)`}</code>
          </pre>
          <p>
            Files ដែលត្រូវនឹង <code>.gitignore</code> នៅតែមិនត្រូវបានប៉ះពាល់។{' '}
            <code>-a</code> (<code>--all</code>) នឹង stash files ទាំងនោះផងដែរ
            ប៉ុន្តែកម្រណាស់ដែលអ្នកចង់បានបែបនោះ។
          </p>

          <h2>4. ពិនិត្យ stash រួច pop ឬ apply</h2>
          <pre>
            <code>{`$ git stash list
stash@{0}: On main: About page draft
stash@{1}: On main: Navigation menu, half done`}</code>
          </pre>
          <p>
            Stash ត្រូវបានរៀបជាជង់ (stack)។ Entry ថ្មីបំផុតគឺ <code>{'stash@{0}'}</code>{' '}
            ជានិច្ច ហើយ entries ចាស់ៗរំកិលចុះមួយលេខរាល់ពេលអ្នក stash ម្ដងទៀត។
            មុននឹងស្ដារ entry ណាមួយ សូមពិនិត្យមើលអ្វីដែលនៅខាងក្នុង៖{' '}
            <code>git stash show</code> ផ្ដល់សេចក្ដីសង្ខេប ហើយ <code>-p</code>{' '}
            បង្ហាញ diff ពេញលេញ៖
          </p>
          <pre>
            <code>{`$ git stash show stash@{1}
 index.html | 1 +
 style.css  | 1 +
 2 files changed, 2 insertions(+)

$ git stash show -p stash@{1}
diff --git a/index.html b/index.html
index 3cae404..c270ec2 100644
--- a/index.html
+++ b/index.html
@@ -5,6 +5,7 @@
   <link rel="stylesheet" href="style.css">
 </head>
 <body>
+  <nav><a href="index.html">Home</a></nav>
   <h1>Hello, Git!</h1>
   <footer>Made while learning Git</footer>
 </body>
diff --git a/style.css b/style.css
index 04580f2..01fbd31 100644
--- a/style.css
+++ b/style.css
@@ -1,3 +1,4 @@
 body { font-family: sans-serif; }
 h1 { color: navy; }
 footer { color: gray; }
+nav a { margin-right: 1rem; }`}</code>
          </pre>
          <p>
            សម្រាប់ stash ដែលបង្កើតដោយ <code>-u</code> សូមបន្ថែម{' '}
            <code>--include-untracked</code> ទៅ <code>git stash show</code>{' '}
            ដើម្បីបង្ហាញ files ថ្មីផងដែរ។ មានវិធីពីរយ៉ាងដើម្បីស្ដារ entry មួយ៖
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command</th>
                  <th>ការផ្លាស់ប្ដូររបស់អ្នក</th>
                  <th>Stash entry ក្រោយមក</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git stash pop</code>
                  </td>
                  <td>ត្រូវបានស្ដារ</td>
                  <td>ត្រូវបានលុប បើវាដាក់ចូលវិញបានដោយគ្មាន conflict</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash apply</code>
                  </td>
                  <td>ត្រូវបានស្ដារ</td>
                  <td>ត្រូវបានរក្សាទុក អ្នក drop វាដោយខ្លួនឯងពេលធ្វើរួច</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ប្រើ <code>apply</code> នៅពេលអ្នកចង់រក្សា stash ទុកជា backup
            ឬចង់ដាក់ការផ្លាស់ប្ដូរដដែលទៅលើ branch ច្រើនជាងមួយ។ នៅទីនេះ យើងស្ដារ menu
            ធ្វើវាឱ្យរួច ហើយ commit វា៖
          </p>
          <pre>
            <code>{`$ git stash apply stash@{1}
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   index.html
        modified:   style.css

no changes added to commit (use "git add" and/or "git commit -a")

$ git commit -am "Add a navigation menu"
[main f931a85] Add a navigation menu
 2 files changed, 2 insertions(+)

$ git stash list
stash@{0}: On main: About page draft
stash@{1}: On main: Navigation menu, half done`}</code>
          </pre>
          <div className="doc__note">
            បើ <code>pop</code> ឬ <code>apply</code> ជួប conflict (បន្ទាត់ដដែលត្រូវបានកែ
            ក្រោយពេលអ្នក stash) Git នឹងសម្គាល់ file ដែលមាន conflict ហើយបង្ហាញសារ
            &ldquo;The stash entry is kept in case you need it again.&rdquo;
            (stash entry ត្រូវបានរក្សាទុក ក្រែងអ្នកត្រូវការវាម្ដងទៀត)។ សូមដោះស្រាយ conflict
            ដូចពេលក្រោយ merge (មើល <Link to="/docs/git-merge">Merge ក្នុង Git</Link>)
            រួច drop entry នោះដោយខ្លួនឯង។
          </div>

          <h2>5. លុប stash ដែលអ្នកលែងត្រូវការ</h2>
          <p>
            Menu ត្រូវបាន commit រួចហើយ ដូច្នេះ stash របស់វាគ្រាន់តែជារបស់រញ៉េរញ៉ៃ។{' '}
            <code>git stash drop</code> លុប entry មួយ (entry ថ្មីបំផុត
            បើអ្នកមិនបញ្ជាក់ឈ្មោះ) ហើយ <code>git stash clear</code> លុបទាំងអស់៖
          </p>
          <pre>
            <code>{`$ git stash drop stash@{1}
Dropped stash@{1} (f1fa62d11ecfad4bfb1127d1ca09f0e3eb5c77c5)

$ git stash list
stash@{0}: On main: About page draft

# delete every stash at once (careful!)
git stash clear`}</code>
          </pre>
          <div className="doc__note">
            <strong>ការព្រមាន៖</strong> <code>drop</code> និង <code>clear</code>{' '}
            លុបការងារដែលបាន stash ដោយមិនសួរបញ្ជាក់ ហើយគ្មាន command សម្រាប់ undo ទេ។
            សូមរត់ <code>git stash list</code> និង <code>git stash show -p</code>{' '}
            ជាមុនសិន ហើយ drop entries ម្ដងមួយៗ ជាជាង clear ទាំងអស់។ បើអ្នក drop
            ខុស entry បន្ទាត់ <code>Dropped</code> បង្ហាញ commit ID របស់វា ហើយ{' '}
            <code>git stash apply &lt;commit-id&gt;</code> ជាធម្មតាអាចយកវាមកវិញបាន
            ប្រសិនបើអ្នកធ្វើភ្លាមៗ (មើល{' '}
            <Link to="/docs/git-recovery">Git Recovery</Link>)។
          </div>

          <h2>6. បំប្លែង stash ទៅជា branch</h2>
          <p>
            ទំព័រ About ពិតជាការងារដាច់ដោយឡែកមួយ ដូច្នេះវាសមនឹងមាន branch ផ្ទាល់ខ្លួន។{' '}
            <code>git stash branch</code> បង្កើត branch ថ្មីនៅ commit ដែល stash
            ត្រូវបានបង្កើត ស្ដារ stash នៅទីនោះ ហើយ drop វាបើជោគជ័យ៖
          </p>
          <pre>
            <code>{`$ git stash branch feature/about-page
Switched to a new branch 'feature/about-page'
On branch feature/about-page
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   index.html

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        about.html

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (86c7fe9f29df5a6fc323cae87e6004613833164e)`}</code>
          </pre>
          <p>
            ដោយសារ branch ថ្មីចាប់ផ្ដើមពី commit ដែល stash ផ្អែកលើ
            ការផ្លាស់ប្ដូរតែងតែដាក់ចូលបានស្រួល ទោះបីជា <code>main</code>{' '}
            បានទៅមុខរួចហើយក៏ដោយ។ ហេតុនេះវាក៏ជាផ្លូវចេញងាយស្រួល នៅពេល stash
            មួយលែងដាក់ចូល branch បច្ចុប្បន្នរបស់អ្នកបាន។ Branch ត្រូវបានពន្យល់នៅក្នុង{' '}
            <Link to="/docs/git-branch">Branch ក្នុង Git</Link>។
          </p>

          <h2>សេចក្ដីសង្ខេប</h2>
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
                    <code>git stash</code>
                  </td>
                  <td>រក្សាទុកការផ្លាស់ប្ដូរក្នុង tracked files ហើយសម្អាត working tree</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash push -m "message"</code>
                  </td>
                  <td>ដូចគ្នា ប៉ុន្តែមានឈ្មោះដែលអ្នកនឹងស្គាល់នៅពេលក្រោយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash push -u</code>
                  </td>
                  <td>Stash files ដែល untracked (files ថ្មី) ផងដែរ</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash list</code>
                  </td>
                  <td>បង្ហាញបញ្ជី stash ដោយ entry ថ្មីបំផុតនៅខាងលើ</td>
                </tr>
                <tr>
                  <td>
                    <code>{'git stash show -p stash@{n}'}</code>
                  </td>
                  <td>បង្ហាញ diff ពេញលេញនៅក្នុង stash មួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash pop</code>
                  </td>
                  <td>ស្ដារ stash ថ្មីបំផុត ហើយលុបវាចោល</td>
                </tr>
                <tr>
                  <td>
                    <code>{'git stash apply stash@{n}'}</code>
                  </td>
                  <td>ស្ដារ stash មួយ ហើយរក្សាវាទុក</td>
                </tr>
                <tr>
                  <td>
                    <code>{'git stash drop stash@{n}'}</code>
                  </td>
                  <td>លុប stash មួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash clear</code>
                  </td>
                  <td>លុប stash ទាំងអស់</td>
                </tr>
                <tr>
                  <td>
                    <code>git stash branch &lt;name&gt;</code>
                  </td>
                  <td>បង្កើត branch ពី stash មួយ ហើយស្ដារវានៅទីនោះ</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-stash"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-stash
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-11',
    slug: 'git-history',
    title: { en: 'Git History', km: 'ប្រវត្តិ Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Every commit is a saved snapshot with an author, a date and a
            message, and Git keeps all of them. This lesson shows how to read
            that record: list commits, change the view, filter by author, date,
            message, code or file, look inside one commit, compare two commits
            and find out when a line last changed. These commands only read the
            repository, so they are always safe to run.
          </p>

          <h2>1. Read the log</h2>
          <p>
            <code>git log</code> lists commits from newest to oldest:
          </p>
          <pre>
            <code>{`$ git log
commit f1536d18c50171d02bfaae2fe6742a1f441c98da (HEAD -> main)
Author: Your Name <you@example.com>
Date:   Sun Oct 4 08:15:00 2026 +0700

    Fix README wording

commit bafcf82c48505474328eaecc26ba36aa696509c4
Author: Your Name <you@example.com>
Date:   Sat Oct 3 10:30:00 2026 +0700

    Add a footer to the home page
...`}</code>
          </pre>
          <ul>
            <li>
              The long hexadecimal number is the <strong>commit hash</strong>,
              the commit&rsquo;s unique ID. You rarely need all 40 characters;
              the first seven or so (<code>f1536d1</code>) are enough to name a
              commit. Your hashes will be different from the ones shown here.
            </li>
            <li>
              <code>(HEAD -&gt; main)</code> means the <code>main</code> branch
              points to this commit and it is the commit you have checked out.
            </li>
            <li>
              <code>Author</code> and <code>Date</code> say who made the commit
              and when; the indented line is the commit message.
            </li>
          </ul>
          <h3>Leaving the pager</h3>
          <p>
            When the output is longer than your screen, Git shows it in a pager
            (usually <code>less</code>). Press <code>Space</code> for the next
            page, <code>b</code> to go back, <code>/</code> followed by a word to
            search, and <code>q</code> to quit.
          </p>
          <div className="doc__note">
            If your terminal seems stuck with a <code>:</code> or{' '}
            <code>(END)</code> at the bottom, you are in the pager: press{' '}
            <code>q</code>. To print without the pager, run{' '}
            <code>git --no-pager log</code>; to show only the last three
            commits, run <code>git log -3</code>.
          </div>

          <h2>2. Change the view</h2>
          <p>
            <code>--oneline</code> prints one short line per commit, which is the
            easiest way to get an overview:
          </p>
          <pre>
            <code>{`$ git log --oneline
f1536d1 (HEAD -> main) Fix README wording
bafcf82 Add a footer to the home page
3767355 (tag: v1.0) Style the main heading
4c1cd24 Add README
17f617c Add stylesheet
61a63d1 Add home page`}</code>
          </pre>
          <p>
            <code>--graph</code> draws the lines between commits,{' '}
            <code>--all</code> includes every branch and tag instead of only the
            current branch, and <code>--decorate</code> labels commits with
            branch and tag names (already on by default in a terminal):
          </p>
          <pre>
            <code>{`$ git log --oneline --graph --all --decorate
* f1536d1 (HEAD -> main) Fix README wording
* bafcf82 Add a footer to the home page
* 3767355 (tag: v1.0) Style the main heading
* 4c1cd24 Add README
* 17f617c Add stylesheet
* 61a63d1 Add home page`}</code>
          </pre>
          <p>
            This history is still a straight line. Once you have branches, the
            graph shows where they split off and join again, as you will see in{' '}
            <Link to="/docs/git-branch">Git Branch</Link> and{' '}
            <Link to="/docs/git-merge">Git Merge</Link>. To see which files each
            commit touched, add <code>--stat</code>; to see the full changes,
            add <code>-p</code> (patch):
          </p>
          <pre>
            <code>{`$ git log --stat -2
commit f1536d18c50171d02bfaae2fe6742a1f441c98da (HEAD -> main)
Author: Your Name <you@example.com>
Date:   Sun Oct 4 08:15:00 2026 +0700

    Fix README wording

 README.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

commit bafcf82c48505474328eaecc26ba36aa696509c4
Author: Your Name <you@example.com>
Date:   Sat Oct 3 10:30:00 2026 +0700

    Add a footer to the home page

 index.html | 1 +
 style.css  | 1 +
 2 files changed, 2 insertions(+)

$ git log -p -1
commit f1536d18c50171d02bfaae2fe6742a1f441c98da (HEAD -> main)
Author: Your Name <you@example.com>
Date:   Sun Oct 4 08:15:00 2026 +0700

    Fix README wording

diff --git a/README.md b/README.md
index 2ac9a95..e48112f 100644
--- a/README.md
+++ b/README.md
@@ -1,3 +1,3 @@
 # hello-git

-A tiny website for learning Git.
+A tiny website for learning Git step by step.`}</code>
          </pre>
          <p>
            In a patch, lines starting with <code>-</code> were removed and
            lines starting with <code>+</code> were added.
          </p>

          <h2>3. Filter the history</h2>
          <p>
            In a real project the log can hold thousands of commits. These
            options narrow it down:
          </p>
          <pre>
            <code>{`# commits by one author (part of the name or email is enough)
git log --author="Your Name"

# commits in a time range
git log --since="2026-10-03"
git log --since="2 weeks ago" --until="yesterday"

# commits whose message contains a word (add -i to ignore case)
git log --grep="README"

# commits that added or removed a piece of text in the files
git log -S "navy"

# commits that changed a file or folder
git log -- style.css`}</code>
          </pre>
          <pre>
            <code>{`$ git log --oneline --grep="README"
f1536d1 Fix README wording
4c1cd24 Add README

$ git log --oneline -S "navy"
3767355 Style the main heading

$ git log --oneline -- style.css
bafcf82 Add a footer to the home page
3767355 Style the main heading
17f617c Add stylesheet`}</code>
          </pre>
          <p>
            <code>-S</code> searches the changes, not the messages, so it finds
            the commit where a color, a function name or a setting first
            appeared or was removed. The <code>--</code> tells Git that what
            follows is a file path, not a branch name. You can combine filters,
            and a commit must match all of them:
          </p>
          <pre>
            <code>{`$ git log --oneline --author="Your Name" --since="2026-10-03"
f1536d1 Fix README wording
bafcf82 Add a footer to the home page`}</code>
          </pre>

          <h2>4. Look inside one commit with git show</h2>
          <pre>
            <code>{`$ git show bafcf82
commit bafcf82c48505474328eaecc26ba36aa696509c4
Author: Your Name <you@example.com>
Date:   Sat Oct 3 10:30:00 2026 +0700

    Add a footer to the home page

diff --git a/index.html b/index.html
index 78306b3..3cae404 100644
--- a/index.html
+++ b/index.html
@@ -6,5 +6,6 @@
 </head>
 <body>
   <h1>Hello, Git!</h1>
+  <footer>Made while learning Git</footer>
 </body>
 </html>
diff --git a/style.css b/style.css
index 433e28e..04580f2 100644
--- a/style.css
+++ b/style.css
@@ -1,2 +1,3 @@
 body { font-family: sans-serif; }
 h1 { color: navy; }
+footer { color: gray; }`}</code>
          </pre>
          <p>
            <code>git show</code> accepts any name for a commit:{' '}
            <code>HEAD</code> (the commit you are on), <code>HEAD~1</code> (the
            one before it), <code>HEAD~2</code>, a tag such as{' '}
            <code>v1.0</code>, or a branch name. With no argument it shows{' '}
            <code>HEAD</code>. Add <code>:path</code> to print a file exactly as
            it was in that commit:
          </p>
          <pre>
            <code>{`$ git show HEAD~1:README.md
# hello-git

A tiny website for learning Git.`}</code>
          </pre>

          <h2>5. Compare two commits with git diff</h2>
          <p>
            <code>git diff A B</code> shows the changes needed to turn commit A
            into commit B. Swap the two and the plus and minus signs swap too:
          </p>
          <pre>
            <code>{`$ git diff HEAD~1 HEAD
diff --git a/README.md b/README.md
index 2ac9a95..e48112f 100644
--- a/README.md
+++ b/README.md
@@ -1,3 +1,3 @@
 # hello-git

-A tiny website for learning Git.
+A tiny website for learning Git step by step.

$ git diff v1.0 HEAD --stat
 README.md  | 2 +-
 index.html | 1 +
 style.css  | 1 +
 3 files changed, 3 insertions(+), 1 deletion(-)`}</code>
          </pre>
          <p>
            Add <code>-- &lt;path&gt;</code> to compare a single file, for example{' '}
            <code>git diff v1.0 HEAD -- style.css</code>. Remember the two forms
            without commits: <code>git diff</code> compares your working tree
            with the staging area, and <code>git diff --staged</code> compares
            the staging area with the last commit.
          </p>

          <h2>6. Find when a line changed with git blame</h2>
          <pre>
            <code>{`$ git blame index.html
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  1) <!DOCTYPE html>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  2) <html>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  3) <head>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  4)   <title>Hello Git</title>
17f617cf (Your Name 2026-10-01 09:20:00 +0700  5)   <link rel="stylesheet" href="style.css">
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  6) </head>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  7) <body>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  8)   <h1>Hello, Git!</h1>
bafcf82c (Your Name 2026-10-03 10:30:00 +0700  9)   <footer>Made while learning Git</footer>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700 10) </body>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700 11) </html>`}</code>
          </pre>
          <p>
            Each line shows the commit that last changed it, the author, the
            date, the line number and the content. A <code>^</code> in front of
            the hash marks lines that come from the very first commit. Use{' '}
            <code>git blame -L 8,9 index.html</code> to look at only some lines,
            then <code>git show</code> the commit to read why it was made.
          </p>
          <div className="doc__note">
            Despite its name, <code>blame</code> is for finding context: the
            commit, its message and the changes made with it. It is not a tool
            for blaming people.
          </div>

          <h2>Summary</h2>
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
                    <code>git log</code>
                  </td>
                  <td>List commits, newest first</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline</code>
                  </td>
                  <td>One short line per commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline --graph --all --decorate</code>
                  </td>
                  <td>Every branch and tag as a graph</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --stat</code> / <code>-p</code>
                  </td>
                  <td>Add the changed files / the full changes</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --author</code>, <code>--since</code>,{' '}
                    <code>--grep</code>
                  </td>
                  <td>Filter by author, date or message</td>
                </tr>
                <tr>
                  <td>
                    <code>git log -S "text"</code>
                  </td>
                  <td>Commits that added or removed some text</td>
                </tr>
                <tr>
                  <td>
                    <code>git log -- &lt;path&gt;</code>
                  </td>
                  <td>Commits that changed a file or folder</td>
                </tr>
                <tr>
                  <td>
                    <code>git show &lt;commit&gt;</code>
                  </td>
                  <td>Details and changes of one commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff &lt;a&gt; &lt;b&gt;</code>
                  </td>
                  <td>Compare two commits</td>
                </tr>
                <tr>
                  <td>
                    <code>git blame &lt;file&gt;</code>
                  </td>
                  <td>The last commit that changed each line</td>
                </tr>
                <tr>
                  <td>
                    <code>q</code>
                  </td>
                  <td>Leave the pager</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-log"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-log documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-show"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-show documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-diff"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-diff documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-blame"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-blame documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/gitrevisions"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  gitrevisions: ways to name commits
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Commit នីមួយៗគឺជា snapshot ដែលបានរក្សាទុក ដោយមានអ្នកនិពន្ធ កាលបរិច្ឆេទ
            និងសារ ហើយ Git រក្សាទុកពួកវាទាំងអស់។ មេរៀននេះបង្ហាញពីរបៀបអានកំណត់ត្រានោះ៖
            បង្ហាញបញ្ជី commits ប្ដូររបៀបបង្ហាញ ត្រងតាមអ្នកនិពន្ធ កាលបរិច្ឆេទ សារ កូដ
            ឬ file មើលខាងក្នុង commit មួយ ប្រៀបធៀប commits ពីរ
            និងរកមើលថាបន្ទាត់មួយត្រូវបានកែចុងក្រោយនៅពេលណា។ Commands ទាំងនេះគ្រាន់តែអាន
            repository ប៉ុណ្ណោះ ដូច្នេះវាមានសុវត្ថិភាពជានិច្ចក្នុងការរត់។
          </p>

          <h2>1. អាន log</h2>
          <p>
            <code>git log</code> បង្ហាញបញ្ជី commits ពីថ្មីបំផុតទៅចាស់បំផុត៖
          </p>
          <pre>
            <code>{`$ git log
commit f1536d18c50171d02bfaae2fe6742a1f441c98da (HEAD -> main)
Author: Your Name <you@example.com>
Date:   Sun Oct 4 08:15:00 2026 +0700

    Fix README wording

commit bafcf82c48505474328eaecc26ba36aa696509c4
Author: Your Name <you@example.com>
Date:   Sat Oct 3 10:30:00 2026 +0700

    Add a footer to the home page
...`}</code>
          </pre>
          <ul>
            <li>
              លេខ hexadecimal វែងនោះគឺជា <strong>commit hash</strong> ដែលជា ID
              តែមួយគត់របស់ commit។ អ្នកកម្រត្រូវការតួអក្សរទាំង 40 ណាស់
              តួអក្សរប្រហែលប្រាំពីរដំបូង (<code>f1536d1</code>)
              គឺគ្រប់គ្រាន់ដើម្បីសំដៅលើ commit មួយ។ Hashes របស់អ្នកនឹងខុសពីអ្វីដែលបង្ហាញនៅទីនេះ។
            </li>
            <li>
              <code>(HEAD -&gt; main)</code> មានន័យថា branch <code>main</code>{' '}
              ចង្អុលទៅ commit នេះ ហើយវាជា commit ដែលអ្នកកំពុង checkout។
            </li>
            <li>
              <code>Author</code> និង <code>Date</code> ប្រាប់ថានរណាបានធ្វើ commit
              និងនៅពេលណា ហើយបន្ទាត់ដែលចូលបន្ទាត់ (indent) គឺជា commit message។
            </li>
          </ul>
          <h3>ចាកចេញពី pager</h3>
          <p>
            នៅពេល output វែងជាងអេក្រង់ Git បង្ហាញវានៅក្នុង pager (ជាធម្មតាគឺ{' '}
            <code>less</code>)។ ចុច <code>Space</code> ដើម្បីទៅទំព័របន្ទាប់{' '}
            <code>b</code> ដើម្បីត្រឡប់ក្រោយ <code>/</code> អមដោយពាក្យមួយដើម្បីស្វែងរក
            និង <code>q</code> ដើម្បីចាកចេញ។
          </p>
          <div className="doc__note">
            បើ terminal របស់អ្នកហាក់ដូចជាជាប់គាំង ដោយមាន <code>:</code> ឬ{' '}
            <code>(END)</code> នៅខាងក្រោម នោះអ្នកកំពុងនៅក្នុង pager៖ សូមចុច{' '}
            <code>q</code>។ ដើម្បីបង្ហាញដោយគ្មាន pager សូមរត់{' '}
            <code>git --no-pager log</code> ហើយដើម្បីបង្ហាញតែ commits បីចុងក្រោយ
            សូមរត់ <code>git log -3</code>។
          </div>

          <h2>2. ប្ដូររបៀបបង្ហាញ</h2>
          <p>
            <code>--oneline</code> បង្ហាញបន្ទាត់ខ្លីមួយសម្រាប់ commit នីមួយៗ
            ដែលជាវិធីងាយស្រួលបំផុតដើម្បីមើលទិដ្ឋភាពទូទៅ៖
          </p>
          <pre>
            <code>{`$ git log --oneline
f1536d1 (HEAD -> main) Fix README wording
bafcf82 Add a footer to the home page
3767355 (tag: v1.0) Style the main heading
4c1cd24 Add README
17f617c Add stylesheet
61a63d1 Add home page`}</code>
          </pre>
          <p>
            <code>--graph</code> គូសបន្ទាត់ភ្ជាប់រវាង commits, <code>--all</code>{' '}
            រួមបញ្ចូលគ្រប់ branch និង tag ជំនួសឱ្យតែ branch បច្ចុប្បន្ន ហើយ{' '}
            <code>--decorate</code> ដាក់ស្លាកឈ្មោះ branch និង tag លើ commits
            (បើកស្រាប់តាមលំនាំដើមនៅក្នុង terminal)៖
          </p>
          <pre>
            <code>{`$ git log --oneline --graph --all --decorate
* f1536d1 (HEAD -> main) Fix README wording
* bafcf82 Add a footer to the home page
* 3767355 (tag: v1.0) Style the main heading
* 4c1cd24 Add README
* 17f617c Add stylesheet
* 61a63d1 Add home page`}</code>
          </pre>
          <p>
            History នេះនៅតែជាបន្ទាត់ត្រង់មួយ។ ពេលអ្នកមាន branches ក្រាហ្វនឹងបង្ហាញកន្លែងដែល
            branches បំបែកចេញ និងជួបគ្នាវិញ ដូចដែលអ្នកនឹងឃើញនៅក្នុង{' '}
            <Link to="/docs/git-branch">Branch ក្នុង Git</Link> និង{' '}
            <Link to="/docs/git-merge">Merge ក្នុង Git</Link>។ ដើម្បីមើលថា commit
            នីមួយៗបានប៉ះ files ណាខ្លះ សូមបន្ថែម <code>--stat</code>
            ហើយដើម្បីមើលការផ្លាស់ប្ដូរពេញលេញ សូមបន្ថែម <code>-p</code> (patch)៖
          </p>
          <pre>
            <code>{`$ git log --stat -2
commit f1536d18c50171d02bfaae2fe6742a1f441c98da (HEAD -> main)
Author: Your Name <you@example.com>
Date:   Sun Oct 4 08:15:00 2026 +0700

    Fix README wording

 README.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

commit bafcf82c48505474328eaecc26ba36aa696509c4
Author: Your Name <you@example.com>
Date:   Sat Oct 3 10:30:00 2026 +0700

    Add a footer to the home page

 index.html | 1 +
 style.css  | 1 +
 2 files changed, 2 insertions(+)

$ git log -p -1
commit f1536d18c50171d02bfaae2fe6742a1f441c98da (HEAD -> main)
Author: Your Name <you@example.com>
Date:   Sun Oct 4 08:15:00 2026 +0700

    Fix README wording

diff --git a/README.md b/README.md
index 2ac9a95..e48112f 100644
--- a/README.md
+++ b/README.md
@@ -1,3 +1,3 @@
 # hello-git

-A tiny website for learning Git.
+A tiny website for learning Git step by step.`}</code>
          </pre>
          <p>
            នៅក្នុង patch បន្ទាត់ដែលចាប់ផ្ដើមដោយ <code>-</code> ត្រូវបានលុបចេញ
            ហើយបន្ទាត់ដែលចាប់ផ្ដើមដោយ <code>+</code> ត្រូវបានបន្ថែម។
          </p>

          <h2>3. ត្រង history</h2>
          <p>
            នៅក្នុង project ពិតប្រាកដ log អាចមាន commits រាប់ពាន់។ Options
            ខាងក្រោមជួយបង្រួមវា៖
          </p>
          <pre>
            <code>{`# commits by one author (part of the name or email is enough)
git log --author="Your Name"

# commits in a time range
git log --since="2026-10-03"
git log --since="2 weeks ago" --until="yesterday"

# commits whose message contains a word (add -i to ignore case)
git log --grep="README"

# commits that added or removed a piece of text in the files
git log -S "navy"

# commits that changed a file or folder
git log -- style.css`}</code>
          </pre>
          <pre>
            <code>{`$ git log --oneline --grep="README"
f1536d1 Fix README wording
4c1cd24 Add README

$ git log --oneline -S "navy"
3767355 Style the main heading

$ git log --oneline -- style.css
bafcf82 Add a footer to the home page
3767355 Style the main heading
17f617c Add stylesheet`}</code>
          </pre>
          <p>
            <code>-S</code> ស្វែងរកក្នុងការផ្លាស់ប្ដូរ មិនមែនក្នុងសារទេ
            ដូច្នេះវារកឃើញ commit ដែលពណ៌មួយ ឈ្មោះ function មួយ ឬ setting មួយ
            បានលេចឡើងជាលើកដំបូង ឬត្រូវបានលុបចេញ។ សញ្ញា <code>--</code> ប្រាប់ Git
            ថាអ្វីដែលនៅបន្ទាប់គឺជា file path មិនមែនឈ្មោះ branch ទេ។
            អ្នកអាចផ្សំ filters ជាមួយគ្នាបាន ហើយ commit មួយត្រូវតែត្រូវនឹង filters ទាំងអស់៖
          </p>
          <pre>
            <code>{`$ git log --oneline --author="Your Name" --since="2026-10-03"
f1536d1 Fix README wording
bafcf82 Add a footer to the home page`}</code>
          </pre>

          <h2>4. មើលខាងក្នុង commit មួយដោយ git show</h2>
          <pre>
            <code>{`$ git show bafcf82
commit bafcf82c48505474328eaecc26ba36aa696509c4
Author: Your Name <you@example.com>
Date:   Sat Oct 3 10:30:00 2026 +0700

    Add a footer to the home page

diff --git a/index.html b/index.html
index 78306b3..3cae404 100644
--- a/index.html
+++ b/index.html
@@ -6,5 +6,6 @@
 </head>
 <body>
   <h1>Hello, Git!</h1>
+  <footer>Made while learning Git</footer>
 </body>
 </html>
diff --git a/style.css b/style.css
index 433e28e..04580f2 100644
--- a/style.css
+++ b/style.css
@@ -1,2 +1,3 @@
 body { font-family: sans-serif; }
 h1 { color: navy; }
+footer { color: gray; }`}</code>
          </pre>
          <p>
            <code>git show</code> ទទួលយកឈ្មោះណាមួយរបស់ commit៖ <code>HEAD</code>{' '}
            (commit ដែលអ្នកកំពុងនៅ) <code>HEAD~1</code> (commit មុនវាមួយ){' '}
            <code>HEAD~2</code> tag ដូចជា <code>v1.0</code> ឬឈ្មោះ branch។
            បើគ្មាន argument វាបង្ហាញ <code>HEAD</code>។ បន្ថែម <code>:path</code>{' '}
            ដើម្បីបង្ហាញ file មួយដូចដែលវាមាននៅក្នុង commit នោះបេះបិទ៖
          </p>
          <pre>
            <code>{`$ git show HEAD~1:README.md
# hello-git

A tiny website for learning Git.`}</code>
          </pre>

          <h2>5. ប្រៀបធៀប commits ពីរដោយ git diff</h2>
          <p>
            <code>git diff A B</code> បង្ហាញការផ្លាស់ប្ដូរដែលត្រូវការដើម្បីប្ដូរ commit A
            ទៅជា commit B។ បើប្ដូរលំដាប់ទាំងពីរ សញ្ញាបូក និងដកក៏ប្ដូរគ្នាដែរ៖
          </p>
          <pre>
            <code>{`$ git diff HEAD~1 HEAD
diff --git a/README.md b/README.md
index 2ac9a95..e48112f 100644
--- a/README.md
+++ b/README.md
@@ -1,3 +1,3 @@
 # hello-git

-A tiny website for learning Git.
+A tiny website for learning Git step by step.

$ git diff v1.0 HEAD --stat
 README.md  | 2 +-
 index.html | 1 +
 style.css  | 1 +
 3 files changed, 3 insertions(+), 1 deletion(-)`}</code>
          </pre>
          <p>
            បន្ថែម <code>-- &lt;path&gt;</code> ដើម្បីប្រៀបធៀបតែ file មួយ ឧទាហរណ៍{' '}
            <code>git diff v1.0 HEAD -- style.css</code>។ សូមចងចាំទម្រង់ពីរដែលគ្មាន
            commits៖ <code>git diff</code> ប្រៀបធៀប working tree ជាមួយ staging area
            ហើយ <code>git diff --staged</code> ប្រៀបធៀប staging area ជាមួយ commit
            ចុងក្រោយ។
          </p>

          <h2>6. រកមើលពេលដែលបន្ទាត់មួយត្រូវបានកែដោយ git blame</h2>
          <pre>
            <code>{`$ git blame index.html
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  1) <!DOCTYPE html>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  2) <html>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  3) <head>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  4)   <title>Hello Git</title>
17f617cf (Your Name 2026-10-01 09:20:00 +0700  5)   <link rel="stylesheet" href="style.css">
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  6) </head>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  7) <body>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700  8)   <h1>Hello, Git!</h1>
bafcf82c (Your Name 2026-10-03 10:30:00 +0700  9)   <footer>Made while learning Git</footer>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700 10) </body>
^61a63d1 (Your Name 2026-10-01 09:00:00 +0700 11) </html>`}</code>
          </pre>
          <p>
            បន្ទាត់នីមួយៗបង្ហាញ commit ដែលបានកែវាចុងក្រោយ អ្នកនិពន្ធ កាលបរិច្ឆេទ
            លេខបន្ទាត់ និងខ្លឹមសារ។ សញ្ញា <code>^</code> នៅមុខ hash
            សម្គាល់បន្ទាត់ដែលមកពី commit ដំបូងបង្អស់។ ប្រើ{' '}
            <code>git blame -L 8,9 index.html</code> ដើម្បីមើលតែបន្ទាត់មួយចំនួន
            រួចប្រើ <code>git show</code> លើ commit នោះ ដើម្បីអានមូលហេតុដែលវាត្រូវបានធ្វើ។
          </p>
          <div className="doc__note">
            ទោះបីឈ្មោះរបស់វាមានន័យថា &ldquo;បន្ទោស&rdquo; ក៏ដោយ <code>blame</code>{' '}
            គឺសម្រាប់ស្វែងរក context៖ commit សាររបស់វា និងការផ្លាស់ប្ដូរដែលធ្វើជាមួយវា។
            វាមិនមែនជាឧបករណ៍សម្រាប់បន្ទោសមនុស្សទេ។
          </div>

          <h2>សេចក្ដីសង្ខេប</h2>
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
                    <code>git log</code>
                  </td>
                  <td>បង្ហាញបញ្ជី commits ដោយ commit ថ្មីបំផុតនៅខាងលើ</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline</code>
                  </td>
                  <td>បន្ទាត់ខ្លីមួយសម្រាប់ commit នីមួយៗ</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --oneline --graph --all --decorate</code>
                  </td>
                  <td>គ្រប់ branch និង tag ជាក្រាហ្វ</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --stat</code> / <code>-p</code>
                  </td>
                  <td>បន្ថែម files ដែលបានផ្លាស់ប្ដូរ / ការផ្លាស់ប្ដូរពេញលេញ</td>
                </tr>
                <tr>
                  <td>
                    <code>git log --author</code>, <code>--since</code>,{' '}
                    <code>--grep</code>
                  </td>
                  <td>ត្រងតាមអ្នកនិពន្ធ កាលបរិច្ឆេទ ឬសារ</td>
                </tr>
                <tr>
                  <td>
                    <code>git log -S "text"</code>
                  </td>
                  <td>Commits ដែលបានបន្ថែម ឬលុបអត្ថបទមួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git log -- &lt;path&gt;</code>
                  </td>
                  <td>Commits ដែលបានផ្លាស់ប្ដូរ file ឬ folder មួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git show &lt;commit&gt;</code>
                  </td>
                  <td>ព័ត៌មានលម្អិត និងការផ្លាស់ប្ដូររបស់ commit មួយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git diff &lt;a&gt; &lt;b&gt;</code>
                  </td>
                  <td>ប្រៀបធៀប commits ពីរ</td>
                </tr>
                <tr>
                  <td>
                    <code>git blame &lt;file&gt;</code>
                  </td>
                  <td>Commit ចុងក្រោយដែលបានកែបន្ទាត់នីមួយៗ</td>
                </tr>
                <tr>
                  <td>
                    <code>q</code>
                  </td>
                  <td>ចាកចេញពី pager</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-log"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-log
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-show"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-show
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-diff"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-diff
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-blame"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-blame
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/gitrevisions"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  gitrevisions៖ វិធីដាក់ឈ្មោះ commits
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-12',
    slug: 'git-help',
    title: { en: 'Git Help', km: 'ជំនួយ Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Git has well over a hundred commands and thousands of options, and
            nobody remembers them all. What experienced users do remember is
            how to look things up. This lesson shows Git&rsquo;s built-in help,
            how to read the usage lines it prints, and where to find the same
            manual online.
          </p>

          <h2>1. Quick help in the terminal with -h</h2>
          <p>
            Add <code>-h</code> to any command to print a short summary of its
            usage and options, right in the terminal:
          </p>
          <pre>
            <code>{`$ git switch -h
usage: git switch [<options>] [<branch>]

    -c, --[no-]create <branch>
                          create and switch to a new branch
    -C, --[no-]force-create <branch>
                          create/reset and switch to a branch
    --[no-]guess          second guess 'git switch <no-such-branch>'
    --[no-]discard-changes
                          throw away local modifications
...`}</code>
          </pre>
          <p>
            This is the fastest way to check the exact name of an option.{' '}
            <code>-c</code> is the short form of <code>--create</code>, and{' '}
            <code>--[no-]create</code> means both <code>--create</code> and{' '}
            <code>--no-create</code> are accepted.
          </p>

          <h2>2. The full manual with --help and git help</h2>
          <p>
            <code>--help</code> opens the complete manual page for a command.
            These two lines do the same thing:
          </p>
          <pre>
            <code>{`git log --help
git help log`}</code>
          </pre>
          <p>
            On macOS and Linux the page opens in the terminal pager: press{' '}
            <code>Space</code> to scroll, <code>/</code> to search and{' '}
            <code>q</code> to quit. Git for Windows opens it as a web page in
            your browser instead. Every manual page has the same sections: NAME,
            SYNOPSIS (the usage lines), DESCRIPTION, OPTIONS and, for many
            commands, EXAMPLES near the end, which is often the best place to
            start reading.
          </p>
          <div className="doc__note">
            Mind the difference: <code>git log -h</code> prints a short summary
            in the terminal, while <code>git log --help</code> opens the full
            manual.
          </div>
          <p>
            <code>git help</code> on its own lists the most common commands,
            grouped by task (shortened here):
          </p>
          <pre>
            <code>{`$ git help
usage: git [-v | --version] [-h | --help] [-C <path>] [-c <name>=<value>]
           ...
           <command> [<args>]

These are common Git commands used in various situations:

start a working area (see also: git help tutorial)
   clone      Clone a repository into a new directory
   init       Create an empty Git repository or reinitialize an existing one

work on the current change (see also: git help everyday)
   add        Add file contents to the index
   mv         Move or rename a file, a directory, or a symlink
   restore    Restore working tree files
   rm         Remove files from the working tree and from the index
...`}</code>
          </pre>

          <h2>3. Find commands and guides</h2>
          <p>
            <code>git help -a</code> lists every command your Git provides,
            including low-level ones you will rarely need, with a one-line
            description each. <code>git help -g</code> lists the concept
            guides, which explain ideas rather than single commands:
          </p>
          <pre>
            <code>{`$ git help -g
The Git concept guides are:
   core-tutorial    A Git core tutorial for developers
   credentials      Providing usernames and passwords to Git
   cvs-migration    Git for CVS users
   diffcore         Tweaking diff output
   everyday         A useful minimum set of commands for Everyday Git
   faq              Frequently asked questions about using Git
   glossary         A Git Glossary
   namespaces       Git namespaces
   remote-helpers   Helper programs to interact with remote repositories
   submodules       Mounting one repository inside another
   tutorial         A tutorial introduction to Git
   tutorial-2       A tutorial introduction to Git: part two
   workflows        An overview of recommended workflows with Git
...`}</code>
          </pre>
          <p>
            A good first guide is <code>git help everyday</code>, titled
            &ldquo;Everyday Git With 20 Commands Or So&rdquo;. It groups the
            essential commands by role, such as an individual developer working
            alone or with others. Also worth knowing are{' '}
            <code>git help glossary</code> for Git&rsquo;s vocabulary,{' '}
            <code>git help revisions</code> for every way to name a commit, and{' '}
            <code>git help workflows</code>.
          </p>

          <h2>4. Read the synopsis notation</h2>
          <p>
            Usage lines, in <code>-h</code> output and in the SYNOPSIS of a
            manual page, use a small notation. Here are some lines from{' '}
            <code>git branch -h</code>:
          </p>
          <pre>
            <code>{`$ git branch -h
usage: git branch [<options>] [-r | -a] [--merged] [--no-merged]
   or: git branch [<options>] [-f] [--recurse-submodules] <branch-name> [<start-point>]
   or: git branch [<options>] [-l] [<pattern>...]
   or: git branch [<options>] [-r] (-d | -D) <branch-name>...
   or: git branch [<options>] (-m | -M) [<old-branch>] <new-branch>
...`}</code>
          </pre>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Notation</th>
                  <th>Meaning</th>
                  <th>Example</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>[ ]</code>
                  </td>
                  <td>Optional: you may leave it out</td>
                  <td>
                    <code>[&lt;start-point&gt;]</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>&lt; &gt;</code>
                  </td>
                  <td>
                    Placeholder: replace it with your own value, without the
                    angle brackets
                  </td>
                  <td>
                    <code>&lt;branch-name&gt;</code> becomes{' '}
                    <code>feature/contact-page</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>|</code>
                  </td>
                  <td>&ldquo;or&rdquo;: choose one of the alternatives</td>
                  <td>
                    <code>-r | -a</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>( )</code>
                  </td>
                  <td>Group: you must choose exactly one item inside</td>
                  <td>
                    <code>(-d | -D)</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>...</code>
                  </td>
                  <td>The item before it can be repeated</td>
                  <td>
                    <code>&lt;branch-name&gt;...</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            So <code>git branch [&lt;options&gt;] [-r] (-d | -D) &lt;branch-name&gt;...</code>{' '}
            reads: you must pick <code>-d</code> or <code>-D</code>, then give
            one or more branch names, for example{' '}
            <code>git branch -d fix/readme-typo</code>. The manual page for{' '}
            <code>git log</code> shows{' '}
            <code>git log [&lt;options&gt;] [&lt;revision-range&gt;] [[--] &lt;path&gt;...]</code>
            : options, an optional range of commits, then optional paths, which
            may be preceded by <code>--</code> to mark where the paths begin.
          </p>

          <h2>5. Read the manual online</h2>
          <p>
            The same manual pages are published at{' '}
            <a
              href="https://git-scm.com/docs"
              target="_blank"
              rel="noopener noreferrer"
            >
              git-scm.com/docs
            </a>
            , with a search box and links between pages. The site also hosts the
            free book{' '}
            <a
              href="https://git-scm.com/book"
              target="_blank"
              rel="noopener noreferrer"
            >
              Pro Git
            </a>
            , which explains Git topic by topic.
          </p>
          <div className="doc__note">
            The website describes the latest Git release (2.56.0 at the time of
            writing), so an option you read about there may be newer than the
            Git on your computer. Check with <code>git --version</code>. Your
            local <code>git help</code> always matches the version you have
            installed.
          </div>
          <p>
            Do not forget the help Git gives you without being asked: messages
            from <code>git status</code> and lines starting with{' '}
            <code>hint:</code> usually tell you the exact next command to run.
            For a guided tour of the official manual, see the{' '}
            <Link to="/docs/git-reference-manual">Git Reference Manual Guide</Link>{' '}
            on this site.
          </p>

          <h2>Summary</h2>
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
                    <code>git &lt;command&gt; -h</code>
                  </td>
                  <td>Short usage and options in the terminal</td>
                </tr>
                <tr>
                  <td>
                    <code>git &lt;command&gt; --help</code>
                  </td>
                  <td>Open the full manual page</td>
                </tr>
                <tr>
                  <td>
                    <code>git help &lt;command&gt;</code>
                  </td>
                  <td>Same as <code>--help</code></td>
                </tr>
                <tr>
                  <td>
                    <code>git help</code>
                  </td>
                  <td>The most common commands, grouped by task</td>
                </tr>
                <tr>
                  <td>
                    <code>git help -a</code>
                  </td>
                  <td>Every available command</td>
                </tr>
                <tr>
                  <td>
                    <code>git help -g</code>
                  </td>
                  <td>The concept guides</td>
                </tr>
                <tr>
                  <td>
                    <code>git help everyday</code>
                  </td>
                  <td>About 20 everyday commands, by role</td>
                </tr>
                <tr>
                  <td>
                    <code>git --version</code>
                  </td>
                  <td>The version of Git you have installed</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-help"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-help documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/giteveryday"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Everyday Git With 20 Commands Or So
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Git reference manual
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git book
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Git មាន commands ច្រើនជាងមួយរយ និង options រាប់ពាន់ ហើយគ្មាននរណាចាំវាទាំងអស់ទេ។
            អ្វីដែលអ្នកប្រើប្រាស់ដែលមានបទពិសោធន៍ពិតជាចងចាំ គឺរបៀបស្វែងរកវា។
            មេរៀននេះបង្ហាញពីជំនួយដែលមានស្រាប់ក្នុង Git របៀបអាន usage lines ដែលវាបង្ហាញ
            និងកន្លែងដែលអាចរក manual ដដែលនេះនៅលើអ៊ីនធឺណិត។
          </p>

          <h2>1. ជំនួយរហ័សក្នុង terminal ដោយ -h</h2>
          <p>
            បន្ថែម <code>-h</code> ទៅ command ណាមួយ ដើម្បីបង្ហាញសេចក្ដីសង្ខេបខ្លីនៃរបៀបប្រើ
            និង options របស់វា នៅក្នុង terminal ផ្ទាល់៖
          </p>
          <pre>
            <code>{`$ git switch -h
usage: git switch [<options>] [<branch>]

    -c, --[no-]create <branch>
                          create and switch to a new branch
    -C, --[no-]force-create <branch>
                          create/reset and switch to a branch
    --[no-]guess          second guess 'git switch <no-such-branch>'
    --[no-]discard-changes
                          throw away local modifications
...`}</code>
          </pre>
          <p>
            នេះជាវិធីលឿនបំផុតដើម្បីពិនិត្យឈ្មោះពិតប្រាកដរបស់ option មួយ។{' '}
            <code>-c</code> គឺជាទម្រង់ខ្លីរបស់ <code>--create</code> ហើយ{' '}
            <code>--[no-]create</code> មានន័យថាអាចប្រើបានទាំង <code>--create</code>{' '}
            និង <code>--no-create</code>។
          </p>

          <h2>2. Manual ពេញលេញដោយ --help និង git help</h2>
          <p>
            <code>--help</code> បើក manual page ពេញលេញរបស់ command មួយ។
            បន្ទាត់ទាំងពីរខាងក្រោមធ្វើការដូចគ្នា៖
          </p>
          <pre>
            <code>{`git log --help
git help log`}</code>
          </pre>
          <p>
            នៅលើ macOS និង Linux ទំព័រនេះបើកក្នុង pager របស់ terminal៖ ចុច{' '}
            <code>Space</code> ដើម្បីរំកិល <code>/</code> ដើម្បីស្វែងរក និង{' '}
            <code>q</code> ដើម្បីចាកចេញ។ Git for Windows បើកវាជាទំព័រ web
            នៅក្នុង browser របស់អ្នកជំនួសវិញ។ Manual page នីមួយៗមានផ្នែកដូចគ្នា៖ NAME,
            SYNOPSIS (usage lines), DESCRIPTION, OPTIONS ហើយសម្រាប់ commands ជាច្រើន
            មាន EXAMPLES នៅជិតចុងបញ្ចប់ ដែលជារឿយៗជាកន្លែងល្អបំផុតដើម្បីចាប់ផ្ដើមអាន។
          </p>
          <div className="doc__note">
            សូមចំណាំភាពខុសគ្នា៖ <code>git log -h</code> បង្ហាញសេចក្ដីសង្ខេបខ្លីនៅក្នុង
            terminal ចំណែក <code>git log --help</code> បើក manual ពេញលេញ។
          </div>
          <p>
            <code>git help</code> តែឯងបង្ហាញបញ្ជី commands ដែលប្រើញឹកញាប់បំផុត
            ដោយដាក់ជាក្រុមតាមកិច្ចការ (បានកាត់ឱ្យខ្លីនៅទីនេះ)៖
          </p>
          <pre>
            <code>{`$ git help
usage: git [-v | --version] [-h | --help] [-C <path>] [-c <name>=<value>]
           ...
           <command> [<args>]

These are common Git commands used in various situations:

start a working area (see also: git help tutorial)
   clone      Clone a repository into a new directory
   init       Create an empty Git repository or reinitialize an existing one

work on the current change (see also: git help everyday)
   add        Add file contents to the index
   mv         Move or rename a file, a directory, or a symlink
   restore    Restore working tree files
   rm         Remove files from the working tree and from the index
...`}</code>
          </pre>

          <h2>3. ស្វែងរក commands និងមគ្គុទ្ទេសក៍</h2>
          <p>
            <code>git help -a</code> បង្ហាញបញ្ជីគ្រប់ command ដែល Git របស់អ្នកមាន
            រួមទាំង commands កម្រិតទាបដែលអ្នកកម្រត្រូវការ ដោយមានការពិពណ៌នាមួយបន្ទាត់សម្រាប់នីមួយៗ។{' '}
            <code>git help -g</code> បង្ហាញបញ្ជី concept guides
            ដែលពន្យល់អំពីគំនិត ជាជាង command តែមួយ៖
          </p>
          <pre>
            <code>{`$ git help -g
The Git concept guides are:
   core-tutorial    A Git core tutorial for developers
   credentials      Providing usernames and passwords to Git
   cvs-migration    Git for CVS users
   diffcore         Tweaking diff output
   everyday         A useful minimum set of commands for Everyday Git
   faq              Frequently asked questions about using Git
   glossary         A Git Glossary
   namespaces       Git namespaces
   remote-helpers   Helper programs to interact with remote repositories
   submodules       Mounting one repository inside another
   tutorial         A tutorial introduction to Git
   tutorial-2       A tutorial introduction to Git: part two
   workflows        An overview of recommended workflows with Git
...`}</code>
          </pre>
          <p>
            មគ្គុទ្ទេសក៍ដំបូងដ៏ល្អមួយគឺ <code>git help everyday</code> ដែលមានចំណងជើងថា
            &ldquo;Everyday Git With 20 Commands Or So&rdquo;។ វាដាក់ commands
            សំខាន់ៗជាក្រុមតាមតួនាទី ដូចជាអ្នកអភិវឌ្ឍន៍ម្នាក់ដែលធ្វើការតែម្នាក់ឯង
            ឬធ្វើការជាមួយអ្នកដទៃ។ អ្វីដែលគួរស្គាល់ផងដែរគឺ <code>git help glossary</code>{' '}
            សម្រាប់វាក្យសព្ទរបស់ Git, <code>git help revisions</code>{' '}
            សម្រាប់គ្រប់វិធីដាក់ឈ្មោះ commit និង <code>git help workflows</code>។
          </p>

          <h2>4. អាននិមិត្តសញ្ញាក្នុង synopsis</h2>
          <p>
            Usage lines ទាំងក្នុង output របស់ <code>-h</code> និងក្នុង SYNOPSIS នៃ manual
            page ប្រើនិមិត្តសញ្ញាតូចៗមួយចំនួន។ នេះជាបន្ទាត់ខ្លះពី{' '}
            <code>git branch -h</code>៖
          </p>
          <pre>
            <code>{`$ git branch -h
usage: git branch [<options>] [-r | -a] [--merged] [--no-merged]
   or: git branch [<options>] [-f] [--recurse-submodules] <branch-name> [<start-point>]
   or: git branch [<options>] [-l] [<pattern>...]
   or: git branch [<options>] [-r] (-d | -D) <branch-name>...
   or: git branch [<options>] (-m | -M) [<old-branch>] <new-branch>
...`}</code>
          </pre>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>និមិត្តសញ្ញា</th>
                  <th>អត្ថន័យ</th>
                  <th>ឧទាហរណ៍</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>[ ]</code>
                  </td>
                  <td>ជាជម្រើស៖ អ្នកអាចមិនដាក់ក៏បាន</td>
                  <td>
                    <code>[&lt;start-point&gt;]</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>&lt; &gt;</code>
                  </td>
                  <td>កន្លែងដាក់តម្លៃ៖ ជំនួសវាដោយតម្លៃរបស់អ្នក ដោយមិនដាក់សញ្ញាមុំ</td>
                  <td>
                    <code>&lt;branch-name&gt;</code> ក្លាយជា{' '}
                    <code>feature/contact-page</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>|</code>
                  </td>
                  <td>&ldquo;ឬ&rdquo;៖ ជ្រើសរើសមួយក្នុងចំណោមជម្រើសទាំងនោះ</td>
                  <td>
                    <code>-r | -a</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>( )</code>
                  </td>
                  <td>ក្រុម៖ អ្នកត្រូវតែជ្រើសរើសធាតុមួយគត់នៅខាងក្នុង</td>
                  <td>
                    <code>(-d | -D)</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>...</code>
                  </td>
                  <td>ធាតុនៅមុខវាអាចដាក់ច្រើនដងបាន</td>
                  <td>
                    <code>&lt;branch-name&gt;...</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ដូច្នេះ <code>git branch [&lt;options&gt;] [-r] (-d | -D) &lt;branch-name&gt;...</code>{' '}
            អានថា៖ អ្នកត្រូវតែជ្រើស <code>-d</code> ឬ <code>-D</code>
            រួចដាក់ឈ្មោះ branch មួយ ឬច្រើន ឧទាហរណ៍{' '}
            <code>git branch -d fix/readme-typo</code>។ Manual page របស់{' '}
            <code>git log</code> បង្ហាញ{' '}
            <code>git log [&lt;options&gt;] [&lt;revision-range&gt;] [[--] &lt;path&gt;...]</code>
            ៖ options, ជួរ commits ដែលជាជម្រើស រួច paths ដែលជាជម្រើស
            ដែលអាចមាន <code>--</code> នៅពីមុខ ដើម្បីសម្គាល់កន្លែងដែល paths ចាប់ផ្ដើម។
          </p>

          <h2>5. អាន manual នៅលើអ៊ីនធឺណិត</h2>
          <p>
            Manual pages ដដែលនេះត្រូវបានផ្សព្វផ្សាយនៅ{' '}
            <a
              href="https://git-scm.com/docs"
              target="_blank"
              rel="noopener noreferrer"
            >
              git-scm.com/docs
            </a>{' '}
            ដោយមានប្រអប់ស្វែងរក និង links ភ្ជាប់រវាងទំព័រ។ គេហទំព័រនេះក៏មានសៀវភៅឥតគិតថ្លៃ{' '}
            <a
              href="https://git-scm.com/book"
              target="_blank"
              rel="noopener noreferrer"
            >
              Pro Git
            </a>{' '}
            ដែលពន្យល់ Git តាមប្រធានបទនីមួយៗ។
          </p>
          <div className="doc__note">
            គេហទំព័រនេះពិពណ៌នាអំពី Git release ចុងក្រោយបំផុត (2.56.0 នៅពេលសរសេរនេះ)
            ដូច្នេះ option ដែលអ្នកអាននៅទីនោះ អាចថ្មីជាង Git នៅលើកុំព្យូទ័ររបស់អ្នក។
            សូមពិនិត្យដោយ <code>git --version</code>។ <code>git help</code>{' '}
            នៅលើម៉ាស៊ីនរបស់អ្នកតែងតែត្រូវនឹង version ដែលអ្នកបានដំឡើង។
          </div>
          <p>
            កុំភ្លេចជំនួយដែល Git ផ្ដល់ឱ្យអ្នកដោយមិនចាំបាច់សួរ៖ សារពី{' '}
            <code>git status</code> និងបន្ទាត់ដែលចាប់ផ្ដើមដោយ <code>hint:</code>{' '}
            ជាធម្មតាប្រាប់អ្នកពី command បន្ទាប់ដែលត្រូវរត់យ៉ាងច្បាស់។
            សម្រាប់ការណែនាំអំពី manual ផ្លូវការ សូមមើល{' '}
            <Link to="/docs/git-reference-manual">មគ្គុទ្ទេសក៍ឯកសារយោង Git</Link>{' '}
            នៅលើគេហទំព័រនេះ។
          </p>

          <h2>សេចក្ដីសង្ខេប</h2>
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
                    <code>git &lt;command&gt; -h</code>
                  </td>
                  <td>របៀបប្រើ និង options ខ្លីៗនៅក្នុង terminal</td>
                </tr>
                <tr>
                  <td>
                    <code>git &lt;command&gt; --help</code>
                  </td>
                  <td>បើក manual page ពេញលេញ</td>
                </tr>
                <tr>
                  <td>
                    <code>git help &lt;command&gt;</code>
                  </td>
                  <td>ដូចគ្នានឹង <code>--help</code></td>
                </tr>
                <tr>
                  <td>
                    <code>git help</code>
                  </td>
                  <td>Commands ដែលប្រើញឹកញាប់បំផុត ដាក់ជាក្រុមតាមកិច្ចការ</td>
                </tr>
                <tr>
                  <td>
                    <code>git help -a</code>
                  </td>
                  <td>គ្រប់ command ដែលមាន</td>
                </tr>
                <tr>
                  <td>
                    <code>git help -g</code>
                  </td>
                  <td>Concept guides</td>
                </tr>
                <tr>
                  <td>
                    <code>git help everyday</code>
                  </td>
                  <td>Commands ប្រចាំថ្ងៃប្រហែល 20 តាមតួនាទី</td>
                </tr>
                <tr>
                  <td>
                    <code>git --version</code>
                  </td>
                  <td>Version របស់ Git ដែលអ្នកបានដំឡើង</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-help"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-help
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/giteveryday"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Everyday Git With 20 Commands Or So
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  សៀវភៅណែនាំយោង Git
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  សៀវភៅ Pro Git
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-13',
    slug: 'git-branch',
    title: { en: 'Git Branch', km: 'Branch ក្នុង Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A branch lets you work on a new feature or a fix in isolation,
            without touching the working version of your project on{' '}
            <code>main</code>. Branches in Git are cheap and instant to create,
            so the usual habit is one branch per task. This lesson explains what
            a branch really is, then creates one for a contact page, commits to
            it and switches back and forth.
          </p>

          <h2>1. What is a branch?</h2>
          <p>
            A branch is simply a <strong>name that points to a commit</strong>.
            It is a movable pointer: each time you commit on a branch, Git moves
            the name forward to the new commit. Creating a branch copies no
            files. Git only writes a commit ID into a tiny file inside{' '}
            <code>.git</code>, which is why it is instant even in huge projects.
          </p>
          <p>
            <code>HEAD</code> is one more pointer: it marks the branch you are on
            right now. New commits are added to the branch that{' '}
            <code>HEAD</code> points to, and <code>git switch</code> moves{' '}
            <code>HEAD</code> to another branch. Here is what happens in this
            lesson:
          </p>
          <pre>
            <code>{`# 1. Only main exists
... --- bafcf82 --- f1536d1
                       ^
                      main  <- HEAD

# 2. After "git switch -c feature/contact-page": two names, same commit
... --- bafcf82 --- f1536d1
                       ^
                      main, feature/contact-page  <- HEAD

# 3. After a commit on the new branch: only that name moves
... --- bafcf82 --- f1536d1 --- 8c320ce
                       ^           ^
                      main        feature/contact-page  <- HEAD`}</code>
          </pre>

          <h2>2. List and create branches</h2>
          <pre>
            <code>{`$ git branch
* main`}</code>
          </pre>
          <p>
            <code>git branch</code> lists your local branches; the{' '}
            <code>*</code> marks the current one. To create a branch and switch
            to it in one step, use <code>git switch -c</code> (c for create):
          </p>
          <pre>
            <code>{`$ git switch -c feature/contact-page
Switched to a new branch 'feature/contact-page'

$ git branch
* feature/contact-page
  main`}</code>
          </pre>
          <p>
            <code>git branch feature/contact-page</code> would create the branch
            without switching to it. Choose short, lowercase names without
            spaces, with a prefix that says what kind of work it is, such as{' '}
            <code>feature/contact-page</code> or <code>fix/readme-typo</code>.
          </p>

          <h2>3. Commit on the new branch</h2>
          <p>
            Create <code>contact.html</code>:
          </p>
          <pre>
            <code>{`<!DOCTYPE html>
<html>
<head>
  <title>Contact</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Contact</h1>
  <p>Email: you@example.com</p>
</body>
</html>`}</code>
          </pre>
          <p>
            and add a link to it in <code>index.html</code>, just below the
            heading: <code>{'<p><a href="contact.html">Contact</a></p>'}</code>.
            Then stage and commit as usual:
          </p>
          <pre>
            <code>{`$ git add contact.html index.html
$ git commit -m "Add contact page"
[feature/contact-page 8c320ce] Add contact page
 2 files changed, 12 insertions(+)
 create mode 100644 contact.html

$ git log --oneline -3
8c320ce (HEAD -> feature/contact-page) Add contact page
f1536d1 (main) Fix README wording
bafcf82 Add a footer to the home page`}</code>
          </pre>
          <p>
            The first line of the commit output names the branch the commit went
            to. The log shows the result: <code>feature/contact-page</code> has
            moved to the new commit, while <code>main</code> still points to{' '}
            <code>f1536d1</code>. (Your hashes will be different.)
          </p>

          <h2>4. Switch between branches</h2>
          <pre>
            <code>{`$ git switch main
Switched to branch 'main'

$ ls
README.md  index.html  style.css`}</code>
          </pre>
          <p>
            <code>contact.html</code> is gone, and the link has disappeared from{' '}
            <code>index.html</code>. Nothing is lost: when you switch, Git
            rewrites the files in your working tree to match the commit the
            branch points to. Switch back and the contact page returns:
          </p>
          <pre>
            <code>{`$ git switch feature/contact-page
Switched to branch 'feature/contact-page'

$ ls
README.md  contact.html  index.html  style.css`}</code>
          </pre>
          <p>
            <code>git branch -v</code> adds the latest commit of each branch,
            and the graph from <Link to="/docs/git-history">Git History</Link>{' '}
            shows that <code>main</code> is one commit behind:
          </p>
          <pre>
            <code>{`$ git branch -v
* feature/contact-page 8c320ce Add contact page
  main                 f1536d1 Fix README wording

$ git log --oneline --graph --all
* 8c320ce (HEAD -> feature/contact-page) Add contact page
* f1536d1 (main) Fix README wording
* bafcf82 Add a footer to the home page
...`}</code>
          </pre>
          <div className="doc__note">
            Uncommitted changes are not tied to a branch. If they do not clash
            with the other branch, Git simply carries them along when you
            switch. If they would be overwritten, Git refuses with &ldquo;Your
            local changes to the following files would be overwritten by
            checkout&rdquo;. Commit them first, or put them aside with{' '}
            <Link to="/docs/git-stash">git stash</Link>.
          </div>

          <h2>5. Rename and delete branches</h2>
          <p>
            Go back to <code>main</code> with <code>git switch main</code>, then
            try these on a spare branch, <code>fix/readme-typo</code>, created
            with <code>git branch fix/readme-typo</code>. To rename a branch,
            use <code>-m</code> (move):
          </p>
          <pre>
            <code>{`# rename any branch
git branch -m fix/readme-typo fix/readme-wording

# rename the branch you are on
git branch -m new-name`}</code>
          </pre>
          <p>
            To delete a branch, use <code>-d</code>:
          </p>
          <pre>
            <code>{`$ git branch -d fix/readme-wording
Deleted branch fix/readme-wording (was f1536d1).

$ git branch -d feature/contact-page
error: the branch 'feature/contact-page' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feature/contact-page'
hint: Disable this message with "git config set advice.forceDeleteBranch false"`}</code>
          </pre>
          <p>
            <code>-d</code> is the safe option. The first branch had no commits
            of its own, so deleting it lost nothing. The second holds the
            contact page, which is not merged into <code>main</code> yet, so Git
            refuses. That is exactly what we want: the next lesson merges it.
            You also cannot delete the branch you are on; switch away first.
          </p>
          <div className="doc__note">
            <strong>Warning:</strong> <code>git branch -D</code> deletes a branch
            even when its work is not merged anywhere. Use it only when you
            really want to throw that work away. If you delete a branch by
            mistake, the <code>(was 8c320ce)</code> part of the message tells you
            where it pointed, and <code>git branch feature/contact-page 8c320ce</code>{' '}
            brings it back. If that message is gone,{' '}
            <Link to="/docs/git-reflog">git reflog</Link> can still find the
            commit.
          </div>

          <h2>6. The older way: git checkout</h2>
          <p>
            Before Git 2.23 (2019), one command, <code>git checkout</code>, both
            switched branches and restored files. That confused many people, so
            Git split it into <code>git switch</code> and{' '}
            <code>git restore</code>. The old forms still work, and you will see
            them in older tutorials and answers:
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Modern command</th>
                  <th>Older equivalent</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git switch main</code>
                  </td>
                  <td>
                    <code>git checkout main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git switch -c feature/contact-page</code>
                  </td>
                  <td>
                    <code>git checkout -b feature/contact-page</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git restore index.html</code>
                  </td>
                  <td>
                    <code>git checkout -- index.html</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>Summary</h2>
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
                    <code>git branch</code>
                  </td>
                  <td>List local branches; <code>*</code> marks the current one</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -v</code>
                  </td>
                  <td>Also show each branch&rsquo;s latest commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git switch -c &lt;name&gt;</code>
                  </td>
                  <td>Create a branch and switch to it</td>
                </tr>
                <tr>
                  <td>
                    <code>git switch &lt;name&gt;</code>
                  </td>
                  <td>Switch to an existing branch</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -m &lt;old&gt; &lt;new&gt;</code>
                  </td>
                  <td>Rename a branch</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -d &lt;name&gt;</code>
                  </td>
                  <td>Delete a branch whose work is merged</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -D &lt;name&gt;</code>
                  </td>
                  <td>Force-delete a branch (can lose work)</td>
                </tr>
                <tr>
                  <td>
                    <code>git checkout -b &lt;name&gt;</code>
                  </td>
                  <td>Older form of <code>git switch -c</code></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-branch"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-branch documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-switch"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-switch documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-checkout"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-checkout documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Branch អនុញ្ញាតឱ្យអ្នកធ្វើការលើ feature ថ្មី ឬការជួសជុលមួយដាច់ដោយឡែក
            ដោយមិនប៉ះពាល់ដល់ version ដែលកំពុងដំណើរការរបស់ project អ្នកនៅលើ{' '}
            <code>main</code>។ Branch ក្នុង Git មិនចំណាយ ហើយបង្កើតបានភ្លាមៗ
            ដូច្នេះទម្លាប់ធម្មតាគឺ branch មួយសម្រាប់កិច្ចការមួយ។ មេរៀននេះពន្យល់ថា
            branch ពិតជាអ្វី រួចបង្កើត branch មួយសម្រាប់ទំព័រ contact, commit លើវា
            ហើយ switch ទៅមកៗ។
          </p>

          <h2>1. Branch ជាអ្វី?</h2>
          <p>
            Branch គឺគ្រាន់តែជា <strong>ឈ្មោះមួយដែលចង្អុលទៅ commit មួយ</strong>។
            វាជា pointer ដែលអាចផ្លាស់ទីបាន៖ រាល់ពេលអ្នក commit លើ branch មួយ Git
            រំកិលឈ្មោះនោះទៅមុខទៅ commit ថ្មីដោយស្វ័យប្រវត្តិ។ ការបង្កើត branch មិន copy
            files ណាមួយទេ។ Git គ្រាន់តែសរសេរ commit ID មួយទៅក្នុង file តូចមួយនៅខាងក្នុង{' '}
            <code>.git</code> ហេតុនេះហើយវាលឿនភ្លាមៗ សូម្បីតែក្នុង projects ធំៗក៏ដោយ។
          </p>
          <p>
            <code>HEAD</code> គឺជា pointer មួយទៀត៖ វាសម្គាល់ branch
            ដែលអ្នកកំពុងនៅឥឡូវនេះ។ Commits ថ្មីត្រូវបានបន្ថែមទៅ branch ដែល{' '}
            <code>HEAD</code> ចង្អុលទៅ ហើយ <code>git switch</code> រំកិល{' '}
            <code>HEAD</code> ទៅ branch ផ្សេង។ នេះជាអ្វីដែលកើតឡើងក្នុងមេរៀននេះ៖
          </p>
          <pre>
            <code>{`# 1. Only main exists
... --- bafcf82 --- f1536d1
                       ^
                      main  <- HEAD

# 2. After "git switch -c feature/contact-page": two names, same commit
... --- bafcf82 --- f1536d1
                       ^
                      main, feature/contact-page  <- HEAD

# 3. After a commit on the new branch: only that name moves
... --- bafcf82 --- f1536d1 --- 8c320ce
                       ^           ^
                      main        feature/contact-page  <- HEAD`}</code>
          </pre>

          <h2>2. បង្ហាញបញ្ជី និងបង្កើត branches</h2>
          <pre>
            <code>{`$ git branch
* main`}</code>
          </pre>
          <p>
            <code>git branch</code> បង្ហាញបញ្ជី local branches របស់អ្នក ហើយសញ្ញា{' '}
            <code>*</code> សម្គាល់ branch បច្ចុប្បន្ន។ ដើម្បីបង្កើត branch ហើយ switch
            ទៅវាក្នុងជំហានតែមួយ សូមប្រើ <code>git switch -c</code> (c មកពី create)៖
          </p>
          <pre>
            <code>{`$ git switch -c feature/contact-page
Switched to a new branch 'feature/contact-page'

$ git branch
* feature/contact-page
  main`}</code>
          </pre>
          <p>
            <code>git branch feature/contact-page</code> នឹងបង្កើត branch
            ដោយមិន switch ទៅវាទេ។ សូមជ្រើសឈ្មោះខ្លីៗ អក្សរតូច គ្មានដកឃ្លា
            ហើយមាន prefix ដែលប្រាប់ពីប្រភេទការងារ ដូចជា{' '}
            <code>feature/contact-page</code> ឬ <code>fix/readme-typo</code>។
          </p>

          <h2>3. Commit លើ branch ថ្មី</h2>
          <p>
            បង្កើត <code>contact.html</code>៖
          </p>
          <pre>
            <code>{`<!DOCTYPE html>
<html>
<head>
  <title>Contact</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Contact</h1>
  <p>Email: you@example.com</p>
</body>
</html>`}</code>
          </pre>
          <p>
            ហើយបន្ថែម link ទៅវានៅក្នុង <code>index.html</code> នៅខាងក្រោមចំណងជើង៖{' '}
            <code>{'<p><a href="contact.html">Contact</a></p>'}</code>។ បន្ទាប់មក
            stage និង commit ដូចធម្មតា៖
          </p>
          <pre>
            <code>{`$ git add contact.html index.html
$ git commit -m "Add contact page"
[feature/contact-page 8c320ce] Add contact page
 2 files changed, 12 insertions(+)
 create mode 100644 contact.html

$ git log --oneline -3
8c320ce (HEAD -> feature/contact-page) Add contact page
f1536d1 (main) Fix README wording
bafcf82 Add a footer to the home page`}</code>
          </pre>
          <p>
            បន្ទាត់ទីមួយនៃ output របស់ commit ប្រាប់ឈ្មោះ branch ដែល commit
            ត្រូវបានដាក់ចូល។ Log បង្ហាញលទ្ធផល៖ <code>feature/contact-page</code>{' '}
            បានរំកិលទៅ commit ថ្មី ចំណែក <code>main</code> នៅតែចង្អុលទៅ{' '}
            <code>f1536d1</code>។ (Hashes របស់អ្នកនឹងខុសគ្នា។)
          </p>

          <h2>4. Switch រវាង branches</h2>
          <pre>
            <code>{`$ git switch main
Switched to branch 'main'

$ ls
README.md  index.html  style.css`}</code>
          </pre>
          <p>
            <code>contact.html</code> បាត់ ហើយ link ក៏បាត់ពី <code>index.html</code>{' '}
            ដែរ។ គ្មានអ្វីបាត់បង់ទេ៖ ពេលអ្នក switch, Git សរសេរ files ក្នុង working tree
            របស់អ្នកឡើងវិញ ឱ្យត្រូវនឹង commit ដែល branch នោះចង្អុលទៅ។ Switch
            ត្រឡប់ទៅវិញ ទំព័រ contact ក៏មកវិញ៖
          </p>
          <pre>
            <code>{`$ git switch feature/contact-page
Switched to branch 'feature/contact-page'

$ ls
README.md  contact.html  index.html  style.css`}</code>
          </pre>
          <p>
            <code>git branch -v</code> បន្ថែម commit ចុងក្រោយរបស់ branch នីមួយៗ
            ហើយក្រាហ្វពី <Link to="/docs/git-history">ប្រវត្តិ Git</Link>{' '}
            បង្ហាញថា <code>main</code> នៅក្រោយមួយ commit៖
          </p>
          <pre>
            <code>{`$ git branch -v
* feature/contact-page 8c320ce Add contact page
  main                 f1536d1 Fix README wording

$ git log --oneline --graph --all
* 8c320ce (HEAD -> feature/contact-page) Add contact page
* f1536d1 (main) Fix README wording
* bafcf82 Add a footer to the home page
...`}</code>
          </pre>
          <div className="doc__note">
            ការផ្លាស់ប្ដូរដែលមិនទាន់ commit មិនជាប់នឹង branch ណាមួយទេ។
            បើវាមិនប៉ះទង្គិចជាមួយ branch ម្ខាងទៀត Git គ្រាន់តែយកវាទៅជាមួយពេលអ្នក
            switch។ បើវានឹងត្រូវសរសេរជាន់ Git បដិសេធដោយសារ &ldquo;Your local changes to
            the following files would be overwritten by checkout&rdquo;។ សូម commit
            វាជាមុន ឬដាក់វាទុកមួយឡែកដោយ <Link to="/docs/git-stash">git stash</Link>។
          </div>

          <h2>5. ប្ដូរឈ្មោះ និងលុប branches</h2>
          <p>
            ត្រឡប់ទៅ <code>main</code> វិញដោយ <code>git switch main</code>
            រួចសាកល្បង commands ទាំងនេះលើ branch បម្រុងមួយ <code>fix/readme-typo</code>{' '}
            ដែលបង្កើតដោយ <code>git branch fix/readme-typo</code>។ ដើម្បីប្ដូរឈ្មោះ branch
            សូមប្រើ <code>-m</code> (move)៖
          </p>
          <pre>
            <code>{`# rename any branch
git branch -m fix/readme-typo fix/readme-wording

# rename the branch you are on
git branch -m new-name`}</code>
          </pre>
          <p>
            ដើម្បីលុប branch សូមប្រើ <code>-d</code>៖
          </p>
          <pre>
            <code>{`$ git branch -d fix/readme-wording
Deleted branch fix/readme-wording (was f1536d1).

$ git branch -d feature/contact-page
error: the branch 'feature/contact-page' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feature/contact-page'
hint: Disable this message with "git config set advice.forceDeleteBranch false"`}</code>
          </pre>
          <p>
            <code>-d</code> គឺជាជម្រើសដែលមានសុវត្ថិភាព។ Branch ទីមួយគ្មាន commits
            ផ្ទាល់ខ្លួនទេ ដូច្នេះការលុបវាមិនបាត់បង់អ្វីឡើយ។ Branch ទីពីរផ្ទុកទំព័រ contact
            ដែលមិនទាន់ merge ចូល <code>main</code> ទេ ដូច្នេះ Git បដិសេធ។
            នោះពិតជាអ្វីដែលយើងចង់បាន៖ មេរៀនបន្ទាប់នឹង merge វា។ អ្នកក៏មិនអាចលុប branch
            ដែលអ្នកកំពុងនៅបានដែរ សូម switch ចេញជាមុនសិន។
          </p>
          <div className="doc__note">
            <strong>ការព្រមាន៖</strong> <code>git branch -D</code> លុប branch
            សូម្បីតែពេលការងាររបស់វាមិនទាន់បាន merge ទៅកន្លែងណាក៏ដោយ។
            ប្រើវាតែពេលអ្នកពិតជាចង់បោះចោលការងារនោះប៉ុណ្ណោះ។ បើអ្នកលុប branch ដោយច្រឡំ
            ផ្នែក <code>(was 8c320ce)</code> នៃសារប្រាប់អ្នកពីកន្លែងដែលវាធ្លាប់ចង្អុល ហើយ{' '}
            <code>git branch feature/contact-page 8c320ce</code> នាំវាមកវិញ។
            បើសារនោះបាត់ហើយ <Link to="/docs/git-reflog">git reflog</Link>{' '}
            នៅតែអាចរក commit នោះឃើញ។
          </div>

          <h2>6. វិធីចាស់៖ git checkout</h2>
          <p>
            មុន Git 2.23 (ឆ្នាំ 2019) command តែមួយគឺ <code>git checkout</code>{' '}
            ធ្វើទាំងការ switch branches និងការស្ដារ files។ នោះធ្វើឱ្យមនុស្សជាច្រើនច្រឡំ
            ដូច្នេះ Git បានបំបែកវាជា <code>git switch</code> និង{' '}
            <code>git restore</code>។ ទម្រង់ចាស់នៅតែដំណើរការ
            ហើយអ្នកនឹងឃើញវានៅក្នុង tutorials និងចម្លើយចាស់ៗ៖
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Command ទំនើប</th>
                  <th>ទម្រង់ចាស់ដែលស្មើគ្នា</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>git switch main</code>
                  </td>
                  <td>
                    <code>git checkout main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git switch -c feature/contact-page</code>
                  </td>
                  <td>
                    <code>git checkout -b feature/contact-page</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git restore index.html</code>
                  </td>
                  <td>
                    <code>git checkout -- index.html</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>សេចក្ដីសង្ខេប</h2>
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
                    <code>git branch</code>
                  </td>
                  <td>បង្ហាញ local branches ហើយ <code>*</code> សម្គាល់ branch បច្ចុប្បន្ន</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -v</code>
                  </td>
                  <td>បង្ហាញ commit ចុងក្រោយរបស់ branch នីមួយៗផងដែរ</td>
                </tr>
                <tr>
                  <td>
                    <code>git switch -c &lt;name&gt;</code>
                  </td>
                  <td>បង្កើត branch ហើយ switch ទៅវា</td>
                </tr>
                <tr>
                  <td>
                    <code>git switch &lt;name&gt;</code>
                  </td>
                  <td>Switch ទៅ branch ដែលមានស្រាប់</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -m &lt;old&gt; &lt;new&gt;</code>
                  </td>
                  <td>ប្ដូរឈ្មោះ branch</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -d &lt;name&gt;</code>
                  </td>
                  <td>លុប branch ដែលការងាររបស់វាបាន merge រួច</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -D &lt;name&gt;</code>
                  </td>
                  <td>បង្ខំលុប branch (អាចបាត់បង់ការងារ)</td>
                </tr>
                <tr>
                  <td>
                    <code>git checkout -b &lt;name&gt;</code>
                  </td>
                  <td>ទម្រង់ចាស់របស់ <code>git switch -c</code></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-branch"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-branch
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-switch"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-switch
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-checkout"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-checkout
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-14',
    slug: 'git-merge',
    title: { en: 'Git Merge', km: 'Merge ក្នុង Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Merging brings the work from one branch into another. In this lesson
            you merge the contact page into <code>main</code>, meet the two
            kinds of merge Git can make, and solve a first small conflict.
          </p>

          <h2>1. Before you merge</h2>
          <p>
            A merge always lands on the branch you are on. So first switch to
            the branch that should receive the work, usually <code>main</code>,
            and check that the working tree is clean:
          </p>
          <pre>
            <code>{`$ git switch main
Switched to branch 'main'

$ git status
On branch main
nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            <code>git merge &lt;branch&gt;</code> then means &ldquo;merge{' '}
            <em>branch</em> into the branch I am on&rdquo;. If you have
            uncommitted changes in files the merge needs to touch, Git stops
            before doing anything:
          </p>
          <pre>
            <code>{`error: Your local changes to the following files would be overwritten by merge:
        style.css
Please commit your changes or stash them before you merge.
Aborting`}</code>
          </pre>

          <h2>2. Fast-forward merge</h2>
          <p>
            Since we created <code>feature/contact-page</code> in{' '}
            <Link to="/docs/git-branch">Git Branch</Link>, <code>main</code> has
            not changed. Its commit is a direct ancestor of the branch&rsquo;s
            commit, so there is nothing to combine: Git just moves{' '}
            <code>main</code> forward to the same commit. This is called a{' '}
            <strong>fast-forward</strong>:
          </p>
          <pre>
            <code>{`$ git merge feature/contact-page
Updating f1536d1..8c320ce
Fast-forward
 contact.html | 11 +++++++++++
 index.html   |  1 +
 2 files changed, 12 insertions(+)
 create mode 100644 contact.html

$ git log --oneline --graph -3
* 8c320ce (HEAD -> main, feature/contact-page) Add contact page
* f1536d1 Fix README wording
* bafcf82 Add a footer to the home page`}</code>
          </pre>
          <p>
            No new commit was created. Both names now point to{' '}
            <code>8c320ce</code>, and the history is still a straight line.
          </p>

          <h2>3. Three-way merge and the merge commit</h2>
          <p>
            A fast-forward is only possible when the receiving branch has not
            moved. Often both sides have new work. Say you start an About page
            on <code>feature/about-page</code> and commit it, and meanwhile
            commit a README change on <code>main</code>:
          </p>
          <pre>
            <code>{`$ git log --oneline --graph --all -4
* 8205fe2 (HEAD -> main) List the pages in README
| * bfa4ab0 (feature/about-page) Add about page
|/
* 8c320ce Add contact page
* f1536d1 Fix README wording`}</code>
          </pre>
          <p>
            Now Git performs a <strong>three-way merge</strong>. It compares
            three snapshots: the common ancestor of both branches (
            <code>8c320ce</code>, called the merge base) and the two branch tips.
            It combines both sets of changes and records the result in a new{' '}
            <strong>merge commit</strong>, a commit with two parents:
          </p>
          <pre>
            <code>{`$ git merge feature/about-page
Merge made by the 'ort' strategy.
 about.html | 10 ++++++++++
 1 file changed, 10 insertions(+)
 create mode 100644 about.html`}</code>
          </pre>
          <p>
            Before this output appears, Git opens your editor with a ready-made
            message, <code>Merge branch 'feature/about-page'</code>. Save and
            close it to finish, or add <code>--no-edit</code> to accept the
            message without the editor. &ldquo;ort&rdquo; is simply the name of
            Git&rsquo;s default merge strategy. The graph now shows the two
            lines joining, and the <code>Merge:</code> line lists both parents:
          </p>
          <pre>
            <code>{`$ git log --oneline --graph -5
*   6d0c110 (HEAD -> main) Merge branch 'feature/about-page'
|\\
| * bfa4ab0 (feature/about-page) Add about page
* | 8205fe2 List the pages in README
|/
* 8c320ce Add contact page
* f1536d1 Fix README wording

$ git log -1
commit 6d0c11030cdfa7ecad756259a37fea67ca0af40a (HEAD -> main)
Merge: 8205fe2 bfa4ab0
Author: Your Name <you@example.com>
Date:   Tue Oct 6 09:30:00 2026 +0700

    Merge branch 'feature/about-page'`}</code>
          </pre>

          <h2>4. Always make a merge commit with --no-ff</h2>
          <p>
            A fast-forward leaves no trace that a branch ever existed. Many
            teams prefer every feature to arrive as a merge commit, so the
            history shows which commits belonged together and a whole feature
            can be undone in one step. <code>--no-ff</code> (no fast-forward)
            creates a merge commit even when a fast-forward would be possible.
            Here <code>fix/readme-pages</code> has one commit that adds the
            About page to the README, and <code>main</code> has not moved:
          </p>
          <pre>
            <code>{`$ git merge --no-ff fix/readme-pages
Merge made by the 'ort' strategy.
 README.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git log --oneline --graph -3
*   b1c4be4 (HEAD -> main) Merge branch 'fix/readme-pages'
|\\
| * eeec933 (fix/readme-pages) Add the about page to the README list
|/
*   6d0c110 Merge branch 'feature/about-page'
|\\`}</code>
          </pre>
          <p>
            Merging a pull request on GitHub creates a merge commit like this
            by default.
          </p>

          <h2>5. Delete the merged branches</h2>
          <p>
            Once a branch is merged, it has done its job. Deleting it removes
            only the name; its commits stay in the history of{' '}
            <code>main</code>. <code>git branch --merged</code> lists the
            branches whose work is already contained in the current branch,
            which are exactly the ones <code>-d</code> will delete without
            complaint:
          </p>
          <pre>
            <code>{`$ git branch --merged
  feature/about-page
  feature/contact-page
  fix/readme-pages
* main

$ git branch -d feature/contact-page feature/about-page fix/readme-pages
Deleted branch feature/contact-page (was 8c320ce).
Deleted branch feature/about-page (was bfa4ab0).
Deleted branch fix/readme-pages (was eeec933).`}</code>
          </pre>

          <h2>6. Your first merge conflict</h2>
          <p>
            Git combines changes automatically as long as they touch different
            lines. When both branches change the same line, Git cannot know
            which version you want, so it stops with a{' '}
            <strong>conflict</strong>. For example, on{' '}
            <code>feature/new-colors</code> the heading became{' '}
            <code>darkgreen</code>, while on <code>main</code> it became{' '}
            <code>crimson</code>:
          </p>
          <pre>
            <code>{`$ git merge feature/new-colors
Auto-merging style.css
CONFLICT (content): Merge conflict in style.css
Automatic merge failed; fix conflicts and then commit the result.

$ cat style.css
body { font-family: sans-serif; }
<<<<<<< HEAD
h1 { color: crimson; }
=======
h1 { color: darkgreen; }
>>>>>>> feature/new-colors
footer { color: gray; }`}</code>
          </pre>
          <p>
            Between <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> and{' '}
            <code>=======</code> is the version from your current branch; between{' '}
            <code>=======</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> is
            the version from the branch you are merging. You have two ways out:
          </p>
          <ul>
            <li>
              <strong>Back out:</strong> <code>git merge --abort</code> puts
              everything back exactly as it was before the merge.
            </li>
            <li>
              <strong>Resolve:</strong> edit the file into the final version you
              want, delete the three marker lines, then stage the file and
              commit. <code>git commit</code> opens the editor with the merge
              message already filled in.
            </li>
          </ul>
          <pre>
            <code>{`# keep the green heading and delete the marker lines, then:
$ git add style.css
$ git commit
[main cc007da] Merge branch 'feature/new-colors'`}</code>
          </pre>
          <div className="doc__note">
            While a merge is in progress, <code>git status</code> says so and
            lists the conflicted files as &ldquo;both modified&rdquo;. Conflicts
            across several files, merge tools and ways to avoid conflicts are
            covered in <Link to="/docs/git-merge-conflicts">Git Merge Conflicts</Link>.
          </div>

          <h2>Summary</h2>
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
                    <code>git merge &lt;branch&gt;</code>
                  </td>
                  <td>
                    Merge a branch into the current one (fast-forward when
                    possible)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --no-ff &lt;branch&gt;</code>
                  </td>
                  <td>Always create a merge commit</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --no-edit &lt;branch&gt;</code>
                  </td>
                  <td>Accept the default merge message</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --abort</code>
                  </td>
                  <td>Cancel a merge that stopped with conflicts</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch --merged</code>
                  </td>
                  <td>List branches already merged into the current one</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -d &lt;branch&gt;</code>
                  </td>
                  <td>Delete a merged branch</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-merge"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-merge documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git book (chapter 3: Git Branching)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Merge នាំការងារពី branch មួយចូលទៅក្នុង branch មួយទៀត។ នៅក្នុងមេរៀននេះ
            អ្នកនឹង merge ទំព័រ contact ចូល <code>main</code> ស្គាល់ merge
            ពីរប្រភេទដែល Git អាចធ្វើបាន ហើយដោះស្រាយ conflict តូចមួយជាលើកដំបូង។
          </p>

          <h2>1. មុនពេល merge</h2>
          <p>
            Merge តែងតែធ្លាក់លើ branch ដែលអ្នកកំពុងនៅ។ ដូច្នេះជាដំបូង សូម switch ទៅ
            branch ដែលត្រូវទទួលការងារ ជាធម្មតាគឺ <code>main</code>
            ហើយពិនិត្យថា working tree ស្អាត៖
          </p>
          <pre>
            <code>{`$ git switch main
Switched to branch 'main'

$ git status
On branch main
nothing to commit, working tree clean`}</code>
          </pre>
          <p>
            បន្ទាប់មក <code>git merge &lt;branch&gt;</code> មានន័យថា &ldquo;merge{' '}
            <em>branch</em> ចូលទៅក្នុង branch ដែលខ្ញុំកំពុងនៅ&rdquo;។
            បើអ្នកមានការផ្លាស់ប្ដូរដែលមិនទាន់ commit នៅក្នុង files ដែល merge
            ត្រូវប៉ះពាល់ Git នឹងឈប់មុនពេលធ្វើអ្វីទាំងអស់៖
          </p>
          <pre>
            <code>{`error: Your local changes to the following files would be overwritten by merge:
        style.css
Please commit your changes or stash them before you merge.
Aborting`}</code>
          </pre>

          <h2>2. Fast-forward merge</h2>
          <p>
            តាំងពីយើងបានបង្កើត <code>feature/contact-page</code> នៅក្នុង{' '}
            <Link to="/docs/git-branch">Branch ក្នុង Git</Link> មក <code>main</code>{' '}
            មិនបានផ្លាស់ប្ដូរទេ។ Commit របស់វាជាដូនតាផ្ទាល់របស់ commit នៃ branch
            ដូច្នេះគ្មានអ្វីត្រូវផ្សំទេ៖ Git គ្រាន់តែរំកិល <code>main</code>{' '}
            ទៅមុខទៅ commit ដដែល។ នេះហៅថា <strong>fast-forward</strong>៖
          </p>
          <pre>
            <code>{`$ git merge feature/contact-page
Updating f1536d1..8c320ce
Fast-forward
 contact.html | 11 +++++++++++
 index.html   |  1 +
 2 files changed, 12 insertions(+)
 create mode 100644 contact.html

$ git log --oneline --graph -3
* 8c320ce (HEAD -> main, feature/contact-page) Add contact page
* f1536d1 Fix README wording
* bafcf82 Add a footer to the home page`}</code>
          </pre>
          <p>
            គ្មាន commit ថ្មីត្រូវបានបង្កើតទេ។ ឈ្មោះទាំងពីរឥឡូវចង្អុលទៅ{' '}
            <code>8c320ce</code> ហើយ history នៅតែជាបន្ទាត់ត្រង់។
          </p>

          <h2>3. Three-way merge និង merge commit</h2>
          <p>
            Fast-forward អាចធ្វើបានតែពេល branch ដែលទទួលមិនបានផ្លាស់ទីប៉ុណ្ណោះ។
            ជារឿយៗ ភាគីទាំងពីរមានការងារថ្មី។ ឧបមាថាអ្នកចាប់ផ្ដើមទំព័រ About នៅលើ{' '}
            <code>feature/about-page</code> ហើយ commit វា ខណៈពេលជាមួយគ្នានោះ
            អ្នក commit ការកែ README មួយនៅលើ <code>main</code>៖
          </p>
          <pre>
            <code>{`$ git log --oneline --graph --all -4
* 8205fe2 (HEAD -> main) List the pages in README
| * bfa4ab0 (feature/about-page) Add about page
|/
* 8c320ce Add contact page
* f1536d1 Fix README wording`}</code>
          </pre>
          <p>
            ឥឡូវ Git ធ្វើ <strong>three-way merge</strong>។ វាប្រៀបធៀប snapshots
            បី៖ ដូនតារួមនៃ branches ទាំងពីរ (<code>8c320ce</code> ហៅថា merge base)
            និងចុងរបស់ branch ទាំងពីរ។ វាផ្សំការផ្លាស់ប្ដូរទាំងសងខាង
            ហើយកត់ត្រាលទ្ធផលនៅក្នុង <strong>merge commit</strong> ថ្មីមួយ ដែលជា
            commit មាន parents ពីរ៖
          </p>
          <pre>
            <code>{`$ git merge feature/about-page
Merge made by the 'ort' strategy.
 about.html | 10 ++++++++++
 1 file changed, 10 insertions(+)
 create mode 100644 about.html`}</code>
          </pre>
          <p>
            មុនពេល output នេះលេចឡើង Git បើក editor របស់អ្នកជាមួយសារដែលរៀបចំរួច{' '}
            <code>Merge branch 'feature/about-page'</code>។ Save ហើយបិទវាដើម្បីបញ្ចប់
            ឬបន្ថែម <code>--no-edit</code> ដើម្បីទទួលយកសារនោះដោយមិនបើក editor។
            &ldquo;ort&rdquo; គ្រាន់តែជាឈ្មោះរបស់ merge strategy លំនាំដើមរបស់ Git។
            ឥឡូវក្រាហ្វបង្ហាញបន្ទាត់ទាំងពីរជួបគ្នា ហើយបន្ទាត់ <code>Merge:</code>{' '}
            បង្ហាញ parents ទាំងពីរ៖
          </p>
          <pre>
            <code>{`$ git log --oneline --graph -5
*   6d0c110 (HEAD -> main) Merge branch 'feature/about-page'
|\\
| * bfa4ab0 (feature/about-page) Add about page
* | 8205fe2 List the pages in README
|/
* 8c320ce Add contact page
* f1536d1 Fix README wording

$ git log -1
commit 6d0c11030cdfa7ecad756259a37fea67ca0af40a (HEAD -> main)
Merge: 8205fe2 bfa4ab0
Author: Your Name <you@example.com>
Date:   Tue Oct 6 09:30:00 2026 +0700

    Merge branch 'feature/about-page'`}</code>
          </pre>

          <h2>4. បង្កើត merge commit ជានិច្ចដោយ --no-ff</h2>
          <p>
            Fast-forward មិនទុកដានណាមួយថា branch មួយធ្លាប់មានទេ។ ក្រុមជាច្រើនចូលចិត្តឱ្យ
            feature នីមួយៗចូលមកជា merge commit ដូច្នេះ history បង្ហាញថា commits
            ណាខ្លះជាក្រុមតែមួយ ហើយ feature ទាំងមូលអាចត្រូវបាន undo ក្នុងជំហានតែមួយ។{' '}
            <code>--no-ff</code> (no fast-forward) បង្កើត merge commit
            សូម្បីតែពេលដែល fast-forward អាចធ្វើបានក៏ដោយ។ នៅទីនេះ{' '}
            <code>fix/readme-pages</code> មាន commit មួយដែលបន្ថែមទំព័រ About ទៅក្នុង
            README ហើយ <code>main</code> មិនបានផ្លាស់ទីទេ៖
          </p>
          <pre>
            <code>{`$ git merge --no-ff fix/readme-pages
Merge made by the 'ort' strategy.
 README.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git log --oneline --graph -3
*   b1c4be4 (HEAD -> main) Merge branch 'fix/readme-pages'
|\\
| * eeec933 (fix/readme-pages) Add the about page to the README list
|/
*   6d0c110 Merge branch 'feature/about-page'
|\\`}</code>
          </pre>
          <p>
            ការ merge pull request នៅលើ GitHub បង្កើត merge commit ដូចនេះតាមលំនាំដើម។
          </p>

          <h2>5. លុប branches ដែលបាន merge រួច</h2>
          <p>
            នៅពេល branch មួយត្រូវបាន merge រួច វាបានបំពេញការងាររបស់វាហើយ។
            ការលុបវាគ្រាន់តែលុបឈ្មោះប៉ុណ្ណោះ commits របស់វានៅតែស្ថិតក្នុង history របស់{' '}
            <code>main</code>។ <code>git branch --merged</code> បង្ហាញ branches
            ដែលការងាររបស់វាមាននៅក្នុង branch បច្ចុប្បន្នរួចហើយ ដែលជា branches
            ដែល <code>-d</code> នឹងលុបដោយគ្មានការតវ៉ា៖
          </p>
          <pre>
            <code>{`$ git branch --merged
  feature/about-page
  feature/contact-page
  fix/readme-pages
* main

$ git branch -d feature/contact-page feature/about-page fix/readme-pages
Deleted branch feature/contact-page (was 8c320ce).
Deleted branch feature/about-page (was bfa4ab0).
Deleted branch fix/readme-pages (was eeec933).`}</code>
          </pre>

          <h2>6. Merge conflict ដំបូងរបស់អ្នក</h2>
          <p>
            Git ផ្សំការផ្លាស់ប្ដូរដោយស្វ័យប្រវត្តិ ដរាបណាវាប៉ះបន្ទាត់ខុសៗគ្នា។ ពេល
            branches ទាំងពីរកែបន្ទាត់ដដែល Git មិនអាចដឹងថាអ្នកចង់បាន version ណាទេ
            ដូច្នេះវាឈប់ដោយមាន <strong>conflict</strong>។ ឧទាហរណ៍ នៅលើ{' '}
            <code>feature/new-colors</code> ចំណងជើងត្រូវបានប្ដូរទៅ{' '}
            <code>darkgreen</code> ចំណែកនៅលើ <code>main</code> វាត្រូវបានប្ដូរទៅ{' '}
            <code>crimson</code>៖
          </p>
          <pre>
            <code>{`$ git merge feature/new-colors
Auto-merging style.css
CONFLICT (content): Merge conflict in style.css
Automatic merge failed; fix conflicts and then commit the result.

$ cat style.css
body { font-family: sans-serif; }
<<<<<<< HEAD
h1 { color: crimson; }
=======
h1 { color: darkgreen; }
>>>>>>> feature/new-colors
footer { color: gray; }`}</code>
          </pre>
          <p>
            ចន្លោះ <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> និង{' '}
            <code>=======</code> គឺជា version ពី branch បច្ចុប្បន្នរបស់អ្នក ហើយចន្លោះ{' '}
            <code>=======</code> និង <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>{' '}
            គឺជា version ពី branch ដែលអ្នកកំពុង merge។ អ្នកមានផ្លូវចេញពីរ៖
          </p>
          <ul>
            <li>
              <strong>ដកថយ៖</strong> <code>git merge --abort</code>{' '}
              ដាក់អ្វីៗទាំងអស់ត្រឡប់ទៅដូចមុនពេល merge វិញបេះបិទ។
            </li>
            <li>
              <strong>ដោះស្រាយ៖</strong> កែ file ឱ្យទៅជា version ចុងក្រោយដែលអ្នកចង់បាន
              លុបបន្ទាត់សញ្ញាសម្គាល់ទាំងបី រួច stage file នោះ ហើយ commit។{' '}
              <code>git commit</code> បើក editor ដោយមានសារ merge បំពេញរួចជាស្រេច។
            </li>
          </ul>
          <pre>
            <code>{`# keep the green heading and delete the marker lines, then:
$ git add style.css
$ git commit
[main cc007da] Merge branch 'feature/new-colors'`}</code>
          </pre>
          <div className="doc__note">
            ខណៈពេល merge កំពុងដំណើរការ <code>git status</code> ប្រាប់អ្នកពីរឿងនេះ
            ហើយបង្ហាញ files ដែលមាន conflict ថា &ldquo;both modified&rdquo;។ Conflicts
            នៅក្នុង files ច្រើន merge tools និងវិធីជៀសវាង conflicts ត្រូវបានពន្យល់នៅក្នុង{' '}
            <Link to="/docs/git-merge-conflicts">Git Merge Conflicts</Link>។
          </div>

          <h2>សេចក្ដីសង្ខេប</h2>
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
                    <code>git merge &lt;branch&gt;</code>
                  </td>
                  <td>Merge branch មួយចូល branch បច្ចុប្បន្ន (fast-forward បើអាចធ្វើបាន)</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --no-ff &lt;branch&gt;</code>
                  </td>
                  <td>បង្កើត merge commit ជានិច្ច</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --no-edit &lt;branch&gt;</code>
                  </td>
                  <td>ទទួលយកសារ merge លំនាំដើម</td>
                </tr>
                <tr>
                  <td>
                    <code>git merge --abort</code>
                  </td>
                  <td>បោះបង់ merge ដែលបានឈប់ដោយសារ conflicts</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch --merged</code>
                  </td>
                  <td>បង្ហាញ branches ដែលបាន merge ចូល branch បច្ចុប្បន្នរួចហើយ</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -d &lt;branch&gt;</code>
                  </td>
                  <td>លុប branch ដែលបាន merge រួច</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-merge"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-merge
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  សៀវភៅ Pro Git (ជំពូកទី 3៖ Git Branching)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-15',
    slug: 'git-workflow',
    title: { en: 'Git Workflow', km: 'Workflow របស់ Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Knowing the commands is half of Git; the other half is the routine
            you use them in. This lesson walks through the everyday loop most
            developers follow, explains when to commit, and compares the common
            team workflows so you can choose one that fits your project.
          </p>

          <h2>1. The everyday loop</h2>
          <p>
            Whatever workflow a team uses, a single task usually goes through
            the same steps. Here is the whole loop for adding a gallery page:
          </p>
          <pre>
            <code>{`# 1. Start from an up-to-date main
git switch main
git pull

# 2. Create a branch for the task
git switch -c feature/gallery-page

# 3. Edit files, then check what changed
git status
git diff

# 4. Stage the change and review it
git add gallery.html
git diff --staged

# 5. Commit
git commit -m "Add gallery page"

# 6. Push the branch to GitHub
git push -u origin feature/gallery-page

# 7. Open a pull request on GitHub, get it reviewed, merge it

# 8. Clean up
git switch main
git pull
git branch -d feature/gallery-page
git fetch --prune`}</code>
          </pre>
          <ol>
            <li>
              <strong>Pull first</strong> so you start from the latest code and
              meet fewer conflicts later.
            </li>
            <li>
              <strong>One branch per task</strong> keeps unfinished work away
              from <code>main</code> and makes the change easy to review (see{' '}
              <Link to="/docs/git-branch">Git Branch</Link>).
            </li>
            <li>
              <strong>Look before you stage:</strong> <code>git status</code> and{' '}
              <code>git diff</code> show exactly what you changed.
            </li>
            <li>
              <strong>Stage only what belongs to this change</strong>, then read{' '}
              <code>git diff --staged</code>: it is exactly what the commit will
              contain.
            </li>
            <li>
              <strong>Commit</strong> with a message that says what the change
              does.
            </li>
            <li>
              <strong>Push the branch</strong> to back it up and let others see
              it (see{' '}
              <Link to="/docs/git-push-branch-to-github">
                Push Branch to GitHub
              </Link>
              ).
            </li>
            <li>
              <strong>Open a pull request</strong>, so teammates can review it
              and automated checks can run before it is merged (see{' '}
              <Link to="/docs/github-send-pull-request">
                GitHub Send Pull Request
              </Link>
              ).
            </li>
            <li>
              <strong>Clean up:</strong> update your local <code>main</code>,
              delete the merged branch, and let <code>git fetch --prune</code>{' '}
              forget remote branches that were deleted on GitHub.
            </li>
          </ol>
          <p>
            Steps 3 to 6 repeat as often as you need while you work on the task.
          </p>
          <div className="doc__note">
            On <code>main</code>, <code>git pull --ff-only</code> is a safe
            habit: it updates only when it can fast-forward, and stops instead
            of creating a surprise merge commit if your local <code>main</code>{' '}
            has gone its own way.
          </div>

          <h2>2. When to commit</h2>
          <p>
            A commit should be one logical step that you can describe in one
            sentence. Good moments to commit are:
          </p>
          <ul>
            <li>
              You finished a small piece that works: a new page, a fixed bug, a
              renamed file.
            </li>
            <li>Before you switch to another task or another branch.</li>
            <li>
              Before you try something risky, so you have a safe point to return
              to.
            </li>
            <li>
              At the end of a work session, on your own branch, even if the
              feature is not finished yet.
            </li>
          </ul>
          <p>
            Avoid giant commits that mix unrelated changes (&ldquo;Update
            stuff&rdquo;), and never leave <code>main</code> broken. Commit
            locally as often as you like; you can still tidy up commits you have
            not pushed (see <Link to="/docs/git-amend">Git Amend</Link> and{' '}
            <Link to="/docs/git-rebase">Git Rebase</Link>). Push when you want a
            backup or want others to see the work.
          </p>

          <h2>3. Centralized and feature branch workflows</h2>
          <h3>Centralized workflow</h3>
          <p>
            Everyone commits directly on <code>main</code>, pulls before pushing
            and pushes when done. There are no branches to manage, which makes
            it the simplest possible workflow. It fits a solo project, a
            learning project, or two or three people working on different
            files. Its weak points show as the team grows: there is no review
            step, a broken commit reaches everyone at once, and pushes collide
            more often.
          </p>
          <h3>Feature branch workflow</h3>
          <p>
            All work happens on branches, and <code>main</code> receives only
            finished work, usually through a reviewed pull request. This is the
            loop from section 1. It suits almost every team and is the basis of
            the next two workflows.
          </p>

          <h2>4. GitHub Flow, Git Flow and trunk-based development</h2>
          <h3>GitHub Flow</h3>
          <p>
            A lightweight feature branch workflow with one rule at its heart:{' '}
            <code>main</code> is always deployable. You create a branch with a
            descriptive name, commit, open a pull request early, discuss and
            review, merge, and deploy. It fits websites, web services and
            open-source projects that ship often. It has its own lesson:{' '}
            <Link to="/docs/github-flow">GitHub Flow</Link>.
          </p>
          <h3>Git Flow</h3>
          <p>
            A more structured model published in 2010. It has two long-lived
            branches: <code>main</code> holds released versions (each one
            tagged), and <code>develop</code> collects finished features.
            Short-lived branches surround them: <code>feature/*</code> branches
            start from <code>develop</code>, <code>release/*</code> branches
            prepare a new version, and <code>hotfix/*</code> branches start from{' '}
            <code>main</code> for urgent fixes and are merged back into both. It
            fits software with planned, numbered releases, especially when
            several versions are supported at once, such as desktop apps,
            mobile apps and libraries. For a website that deploys many times a
            day it is heavy, and even its author now suggests a simpler
            workflow for that case.
          </p>
          <h3>Trunk-based development</h3>
          <p>
            Everyone integrates small changes into <code>main</code> (the
            &ldquo;trunk&rdquo;) at least once a day, either directly or through
            branches that live only hours or a day or two. Unfinished features
            are hidden behind feature flags instead of waiting on long-lived
            branches. This only works with a fast, reliable automated test
            suite that runs on every change (see{' '}
            <Link to="/docs/git-ci-cd">Git CI/CD</Link>). It fits experienced
            teams that deploy continuously.
          </p>

          <h2>5. Which workflow should you choose?</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Workflow</th>
                  <th>Long-lived branches</th>
                  <th>Best for</th>
                  <th>Watch out for</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Centralized</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>Solo and learning projects</td>
                  <td>No review; collisions as the team grows</td>
                </tr>
                <tr>
                  <td>Feature branch</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>Most teams</td>
                  <td>Branches that stay open too long</td>
                </tr>
                <tr>
                  <td>GitHub Flow</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>Web apps, frequent deploys, open source</td>
                  <td>
                    <code>main</code> must always stay deployable
                  </td>
                </tr>
                <tr>
                  <td>Git Flow</td>
                  <td>
                    <code>main</code>, <code>develop</code>
                  </td>
                  <td>Versioned releases, several supported versions</td>
                  <td>Many branches and merges; slower delivery</td>
                </tr>
                <tr>
                  <td>Trunk-based</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>Experienced teams with strong CI/CD</td>
                  <td>Needs good tests and feature flags</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            If you are not sure, start with GitHub Flow. It is simple, works on
            any Git host, and builds the right habits: a branch per task, a
            review before merging, and a <code>main</code> that always works.
            You can add structure later if your releases need it.
          </p>

          <h2>Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Step</th>
                  <th>Commands</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Start up to date</td>
                  <td>
                    <code>git switch main</code>, <code>git pull</code>
                  </td>
                </tr>
                <tr>
                  <td>Branch per task</td>
                  <td>
                    <code>git switch -c &lt;branch&gt;</code>
                  </td>
                </tr>
                <tr>
                  <td>See your changes</td>
                  <td>
                    <code>git status</code>, <code>git diff</code>
                  </td>
                </tr>
                <tr>
                  <td>Stage and review</td>
                  <td>
                    <code>git add</code>, <code>git diff --staged</code>
                  </td>
                </tr>
                <tr>
                  <td>Record</td>
                  <td>
                    <code>git commit -m "..."</code>
                  </td>
                </tr>
                <tr>
                  <td>Share</td>
                  <td>
                    <code>git push -u origin &lt;branch&gt;</code>, then a pull
                    request
                  </td>
                </tr>
                <tr>
                  <td>Clean up</td>
                  <td>
                    <code>git branch -d &lt;branch&gt;</code>,{' '}
                    <code>git fetch --prune</code>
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
                  href="https://git-scm.com/docs/gitworkflows"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  gitworkflows: an overview of recommended workflows
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/get-started/using-github/github-flow"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub flow
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git book (Branching Workflows, Distributed Workflows)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            ការស្គាល់ commands គឺជាពាក់កណ្ដាលនៃ Git ពាក់កណ្ដាលទៀតគឺទម្លាប់ដែលអ្នកប្រើវា។
            មេរៀននេះនាំអ្នកឆ្លងកាត់វដ្តប្រចាំថ្ងៃដែលអ្នកអភិវឌ្ឍន៍ភាគច្រើនអនុវត្ត ពន្យល់ថាពេលណាគួរ
            commit ហើយប្រៀបធៀប workflows ទូទៅរបស់ក្រុម ដើម្បីឱ្យអ្នកអាចជ្រើសយកមួយដែលសមនឹង
            project របស់អ្នក។
          </p>

          <h2>1. វដ្តការងារប្រចាំថ្ងៃ</h2>
          <p>
            មិនថាក្រុមមួយប្រើ workflow អ្វីក៏ដោយ កិច្ចការមួយជាធម្មតាឆ្លងកាត់ជំហានដដែលៗ។
            នេះជាវដ្តទាំងមូលសម្រាប់បន្ថែមទំព័រ gallery៖
          </p>
          <pre>
            <code>{`# 1. Start from an up-to-date main
git switch main
git pull

# 2. Create a branch for the task
git switch -c feature/gallery-page

# 3. Edit files, then check what changed
git status
git diff

# 4. Stage the change and review it
git add gallery.html
git diff --staged

# 5. Commit
git commit -m "Add gallery page"

# 6. Push the branch to GitHub
git push -u origin feature/gallery-page

# 7. Open a pull request on GitHub, get it reviewed, merge it

# 8. Clean up
git switch main
git pull
git branch -d feature/gallery-page
git fetch --prune`}</code>
          </pre>
          <ol>
            <li>
              <strong>Pull ជាមុនសិន</strong> ដើម្បីឱ្យអ្នកចាប់ផ្ដើមពីកូដថ្មីបំផុត
              ហើយជួប conflicts តិចជាងនៅពេលក្រោយ។
            </li>
            <li>
              <strong>Branch មួយសម្រាប់កិច្ចការមួយ</strong> រក្សាការងារដែលមិនទាន់រួចឱ្យនៅឆ្ងាយពី{' '}
              <code>main</code> ហើយធ្វើឱ្យការផ្លាស់ប្ដូរងាយស្រួល review (មើល{' '}
              <Link to="/docs/git-branch">Branch ក្នុង Git</Link>)។
            </li>
            <li>
              <strong>មើលមុនពេល stage៖</strong> <code>git status</code> និង{' '}
              <code>git diff</code> បង្ហាញយ៉ាងច្បាស់នូវអ្វីដែលអ្នកបានផ្លាស់ប្ដូរ។
            </li>
            <li>
              <strong>Stage តែអ្វីដែលជាផ្នែកនៃការផ្លាស់ប្ដូរនេះ</strong> រួចអាន{' '}
              <code>git diff --staged</code>៖ វាគឺជាអ្វីដែល commit នឹងផ្ទុកពិតប្រាកដ។
            </li>
            <li>
              <strong>Commit</strong> ជាមួយសារដែលប្រាប់ថាការផ្លាស់ប្ដូរនោះធ្វើអ្វី។
            </li>
            <li>
              <strong>Push branch</strong> ដើម្បី backup វា និងឱ្យអ្នកដទៃមើលឃើញ (មើល{' '}
              <Link to="/docs/git-push-branch-to-github">
                Push Branch to GitHub
              </Link>
              )។
            </li>
            <li>
              <strong>បើក pull request</strong> ដើម្បីឱ្យមិត្តរួមក្រុមអាច review វា
              ហើយការត្រួតពិនិត្យស្វ័យប្រវត្តិអាចដំណើរការ មុនពេលវាត្រូវបាន merge (មើល{' '}
              <Link to="/docs/github-send-pull-request">
                GitHub Send Pull Request
              </Link>
              )។
            </li>
            <li>
              <strong>សម្អាត៖</strong> update <code>main</code> នៅលើម៉ាស៊ីនរបស់អ្នក លុប
              branch ដែលបាន merge រួច ហើយឱ្យ <code>git fetch --prune</code>{' '}
              បំភ្លេច remote branches ដែលត្រូវបានលុបនៅលើ GitHub។
            </li>
          </ol>
          <p>
            ជំហានទី 3 ដល់ទី 6 ធ្វើម្ដងហើយម្ដងទៀតតាមតម្រូវការ ខណៈពេលអ្នកធ្វើកិច្ចការនោះ។
          </p>
          <div className="doc__note">
            នៅលើ <code>main</code>, <code>git pull --ff-only</code>{' '}
            គឺជាទម្លាប់ដែលមានសុវត្ថិភាព៖ វា update តែពេលវាអាច fast-forward បាន
            ហើយឈប់ជំនួសឱ្យការបង្កើត merge commit ដែលមិនបានរំពឹងទុក បើ <code>main</code>{' '}
            នៅលើម៉ាស៊ីនរបស់អ្នកបានដើរផ្លូវផ្សេង។
          </div>

          <h2>2. ពេលណាគួរ commit</h2>
          <p>
            Commit មួយគួរតែជាជំហានសមហេតុផលមួយ ដែលអ្នកអាចពិពណ៌នាបានក្នុងប្រយោគតែមួយ។
            ពេលវេលាល្អសម្រាប់ commit គឺ៖
          </p>
          <ul>
            <li>
              អ្នកបានបញ្ចប់ផ្នែកតូចមួយដែលដំណើរការ៖ ទំព័រថ្មីមួយ bug មួយដែលបានជួសជុល
              ឬ file មួយដែលបានប្ដូរឈ្មោះ។
            </li>
            <li>មុនពេលអ្នក switch ទៅកិច្ចការផ្សេង ឬ branch ផ្សេង។</li>
            <li>
              មុនពេលអ្នកសាកល្បងអ្វីដែលប្រថុយប្រថាន ដើម្បីឱ្យអ្នកមានចំណុចសុវត្ថិភាពមួយសម្រាប់ត្រឡប់មកវិញ។
            </li>
            <li>
              នៅចុងបញ្ចប់នៃវគ្គការងារមួយ នៅលើ branch ផ្ទាល់ខ្លួនរបស់អ្នក ទោះបីជា feature
              មិនទាន់រួចក៏ដោយ។
            </li>
          </ul>
          <p>
            ជៀសវាង commits ធំៗដែលលាយការផ្លាស់ប្ដូរដែលមិនទាក់ទងគ្នា (&ldquo;Update
            stuff&rdquo;) ហើយកុំទុក <code>main</code> ឱ្យខូចដាច់ខាត។ Commit
            នៅលើម៉ាស៊ីនរបស់អ្នកញឹកញាប់តាមចិត្ត អ្នកនៅតែអាចរៀបចំ commits ដែលមិនទាន់ push
            ឱ្យស្អាតបាន (មើល <Link to="/docs/git-amend">Git Amend</Link> និង{' '}
            <Link to="/docs/git-rebase">Git Rebase</Link>)។ Push នៅពេលអ្នកចង់បាន
            backup ឬចង់ឱ្យអ្នកដទៃមើលឃើញការងារ។
          </p>

          <h2>3. Centralized workflow និង feature branch workflow</h2>
          <h3>Centralized workflow</h3>
          <p>
            គ្រប់គ្នា commit ផ្ទាល់លើ <code>main</code> pull មុនពេល push ហើយ push
            ពេលធ្វើរួច។ គ្មាន branches ដែលត្រូវគ្រប់គ្រងទេ ដែលធ្វើឱ្យវាជា workflow
            សាមញ្ញបំផុត។ វាសមនឹង project ដែលធ្វើតែម្នាក់ឯង project សម្រាប់រៀន
            ឬមនុស្សពីរបីនាក់ដែលធ្វើការលើ files ខុសៗគ្នា។ ចំណុចខ្សោយរបស់វាលេចចេញនៅពេលក្រុមធំឡើង៖
            គ្មានជំហាន review ទេ commit ដែលខូចទៅដល់គ្រប់គ្នាក្នុងពេលតែមួយ ហើយ pushes
            ប៉ះទង្គិចគ្នាញឹកញាប់ជាងមុន។
          </p>
          <h3>Feature branch workflow</h3>
          <p>
            ការងារទាំងអស់កើតឡើងនៅលើ branches ហើយ <code>main</code>{' '}
            ទទួលតែការងារដែលបានបញ្ចប់ប៉ុណ្ណោះ ជាធម្មតាតាមរយៈ pull request ដែលបាន review។
            នេះគឺជាវដ្តពីផ្នែកទី 1។ វាសមនឹងក្រុមស្ទើរតែទាំងអស់ ហើយជាមូលដ្ឋាននៃ workflows
            ពីរបន្ទាប់។
          </p>

          <h2>4. GitHub Flow, Git Flow និង trunk-based development</h2>
          <h3>GitHub Flow</h3>
          <p>
            Feature branch workflow ស្រាលមួយ ដែលមានច្បាប់មួយជាស្នូល៖ <code>main</code>{' '}
            ត្រូវតែអាច deploy បានជានិច្ច។ អ្នកបង្កើត branch មួយដែលមានឈ្មោះពិពណ៌នាច្បាស់
            commit បើក pull request ឱ្យបានឆាប់ ពិភាក្សា និង review, merge ហើយ deploy។
            វាសមនឹងគេហទំព័រ web services និង open-source projects ដែលចេញផ្សាយញឹកញាប់។
            វាមានមេរៀនផ្ទាល់ខ្លួន៖ <Link to="/docs/github-flow">GitHub Flow</Link>។
          </p>
          <h3>Git Flow</h3>
          <p>
            គំរូដែលមានរចនាសម្ព័ន្ធច្រើនជាង ដែលត្រូវបានផ្សព្វផ្សាយក្នុងឆ្នាំ 2010។ វាមាន
            branches រស់យូរពីរ៖ <code>main</code> ផ្ទុក versions ដែលបានចេញផ្សាយ
            (នីមួយៗមាន tag) ហើយ <code>develop</code> ប្រមូល features ដែលបានបញ្ចប់។
            Branches រស់ខ្លីនៅជុំវិញពួកវា៖ branches <code>feature/*</code>{' '}
            ចាប់ផ្ដើមពី <code>develop</code> branches <code>release/*</code>{' '}
            រៀបចំ version ថ្មី ហើយ branches <code>hotfix/*</code> ចាប់ផ្ដើមពី{' '}
            <code>main</code> សម្រាប់ការជួសជុលបន្ទាន់ ហើយត្រូវបាន merge ត្រឡប់ចូលទាំងពីរ។
            វាសមនឹង software ដែលមាន releases មានគម្រោង និងមានលេខ
            ជាពិសេសពេល versions ច្រើនត្រូវបានគាំទ្រក្នុងពេលតែមួយ ដូចជា desktop apps,
            mobile apps និង libraries។ សម្រាប់គេហទំព័រដែល deploy ច្រើនដងក្នុងមួយថ្ងៃ
            វាធ្ងន់ពេក ហើយសូម្បីតែអ្នកបង្កើតវាផ្ទាល់ ឥឡូវក៏ណែនាំឱ្យប្រើ workflow
            សាមញ្ញជាងសម្រាប់ករណីនោះ។
          </p>
          <h3>Trunk-based development</h3>
          <p>
            គ្រប់គ្នាបញ្ចូលការផ្លាស់ប្ដូរតូចៗទៅក្នុង <code>main</code> (&ldquo;trunk&rdquo;)
            យ៉ាងហោចណាស់ម្ដងក្នុងមួយថ្ងៃ ដោយផ្ទាល់ ឬតាមរយៈ branches ដែលរស់បានតែប៉ុន្មានម៉ោង
            ឬមួយពីរថ្ងៃ។ Features ដែលមិនទាន់រួចត្រូវបានលាក់នៅពីក្រោយ feature flags
            ជំនួសឱ្យការរង់ចាំនៅលើ branches ដែលរស់យូរ។ វិធីនេះដំណើរការបានតែជាមួយ
            automated tests ដែលលឿន និងគួរឱ្យទុកចិត្ត ដែលដំណើរការលើគ្រប់ការផ្លាស់ប្ដូរ (មើល{' '}
            <Link to="/docs/git-ci-cd">Git CI/CD</Link>)។
            វាសមនឹងក្រុមដែលមានបទពិសោធន៍ ហើយ deploy ជាបន្តបន្ទាប់។
          </p>

          <h2>5. តើអ្នកគួរជ្រើស workflow មួយណា?</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Workflow</th>
                  <th>Branches រស់យូរ</th>
                  <th>ល្អបំផុតសម្រាប់</th>
                  <th>ត្រូវប្រយ័ត្ន</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Centralized</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>Projects ធ្វើតែម្នាក់ឯង និង projects សម្រាប់រៀន</td>
                  <td>គ្មាន review ហើយប៉ះទង្គិចគ្នានៅពេលក្រុមធំឡើង</td>
                </tr>
                <tr>
                  <td>Feature branch</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>ក្រុមភាគច្រើន</td>
                  <td>Branches ដែលបើកយូរពេក</td>
                </tr>
                <tr>
                  <td>GitHub Flow</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>Web apps, deploy ញឹកញាប់, open source</td>
                  <td>
                    <code>main</code> ត្រូវតែអាច deploy បានជានិច្ច
                  </td>
                </tr>
                <tr>
                  <td>Git Flow</td>
                  <td>
                    <code>main</code>, <code>develop</code>
                  </td>
                  <td>Releases មានលេខ version និង versions ច្រើនដែលត្រូវគាំទ្រ</td>
                  <td>Branches និង merges ច្រើន ហើយការចេញផ្សាយយឺតជាង</td>
                </tr>
                <tr>
                  <td>Trunk-based</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>ក្រុមមានបទពិសោធន៍ដែលមាន CI/CD រឹងមាំ</td>
                  <td>ត្រូវការ tests ល្អ និង feature flags</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            បើអ្នកមិនប្រាកដ សូមចាប់ផ្ដើមជាមួយ GitHub Flow។ វាសាមញ្ញ ដំណើរការលើ Git host
            ណាក៏បាន ហើយកសាងទម្លាប់ត្រឹមត្រូវ៖ branch មួយសម្រាប់កិច្ចការមួយ review មុនពេល
            merge និង <code>main</code> ដែលដំណើរការជានិច្ច។
            អ្នកអាចបន្ថែមរចនាសម្ព័ន្ធនៅពេលក្រោយ បើ releases របស់អ្នកត្រូវការវា។
          </p>

          <h2>សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ជំហាន</th>
                  <th>Commands</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>ចាប់ផ្ដើមពីកូដថ្មីបំផុត</td>
                  <td>
                    <code>git switch main</code>, <code>git pull</code>
                  </td>
                </tr>
                <tr>
                  <td>Branch មួយក្នុងមួយកិច្ចការ</td>
                  <td>
                    <code>git switch -c &lt;branch&gt;</code>
                  </td>
                </tr>
                <tr>
                  <td>មើលការផ្លាស់ប្ដូររបស់អ្នក</td>
                  <td>
                    <code>git status</code>, <code>git diff</code>
                  </td>
                </tr>
                <tr>
                  <td>Stage និង review</td>
                  <td>
                    <code>git add</code>, <code>git diff --staged</code>
                  </td>
                </tr>
                <tr>
                  <td>កត់ត្រា</td>
                  <td>
                    <code>git commit -m "..."</code>
                  </td>
                </tr>
                <tr>
                  <td>ចែករំលែក</td>
                  <td>
                    <code>git push -u origin &lt;branch&gt;</code> រួចបើក pull request
                  </td>
                </tr>
                <tr>
                  <td>សម្អាត</td>
                  <td>
                    <code>git branch -d &lt;branch&gt;</code>,{' '}
                    <code>git fetch --prune</code>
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
                  href="https://git-scm.com/docs/gitworkflows"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  gitworkflows៖ ទិដ្ឋភាពទូទៅនៃ workflows ដែលត្រូវបានណែនាំ
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/get-started/using-github/github-flow"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub flow
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  សៀវភៅ Pro Git (Branching Workflows, Distributed Workflows)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-16',
    slug: 'git-best-practices',
    title: { en: 'Git Best Practices', km: 'ការអនុវត្តល្អបំផុតក្នុង Git' },
    categoryId: 'git-tutorial',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Git lets you work in many ways, but a few habits make your history
            easier to read, your mistakes easier to undo and your teamwork
            smoother. This lesson collects the practices that matter most, each
            with the reason behind it.
          </p>

          <h2>1. Make small, focused commits</h2>
          <p>
            One commit should hold one logical change. If the message needs the
            word &ldquo;and&rdquo;, it is often two commits. Small commits are
            easier to review, easier to find later with{' '}
            <code>git log</code> and <code>git blame</code>, and easier to undo
            without losing unrelated work.
          </p>
          <p>
            If one file contains two separate changes, <code>git add -p</code>{' '}
            lets you stage them piece by piece: Git shows each changed block and
            asks whether to include it. Whatever you stage, look at it before
            you commit:
          </p>
          <pre>
            <code>{`$ git diff --staged
diff --git a/style.css b/style.css
index e22f0a5..e30b0e6 100644
--- a/style.css
+++ b/style.css
@@ -1,3 +1,4 @@
 body { font-family: sans-serif; }
 h1 { color: darkgreen; }
 footer { color: gray; }
+nav a { margin-right: 1rem; }`}</code>
          </pre>
          <p>
            This last look is where you catch leftover debug code, files you did
            not mean to add and, most importantly, secrets.
          </p>

          <h2>2. Write clear commit messages</h2>
          <p>
            Start with a short summary line, about 50 characters, written as a
            command (&ldquo;Add contact page&rdquo;, not &ldquo;Added&rdquo; or
            &ldquo;Adds&rdquo;) and without a full stop. If the reason for the
            change is not obvious, leave a blank line and explain why in a few
            lines of body text:
          </p>
          <pre>
            <code>{`Add contact page with an email link

Visitors had no way to reach us from the site. The new page
shows the email address and is linked from the home page.`}</code>
          </pre>
          <p>
            Run <code>git commit</code> without <code>-m</code> to write a
            message like this in your editor, or pass <code>-m</code> twice:{' '}
            <code>git commit -m "Summary" -m "Body"</code>. If your team uses a
            convention, such as <code>feat:</code> and <code>fix:</code>{' '}
            prefixes, follow it.
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Unclear</th>
                  <th>Clear</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>fix</code>
                  </td>
                  <td>
                    <code>Fix broken link to the contact page</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>update stuff</code>
                  </td>
                  <td>
                    <code>Add the gallery page to the menu</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>changes</code>
                  </td>
                  <td>
                    <code>Make the footer text gray</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>3. Keep a steady rhythm</h2>
          <ul>
            <li>
              <strong>Pull before you start.</strong> Run{' '}
              <code>git switch main</code> and <code>git pull</code> before
              creating a branch, so you build on the latest code and meet fewer
              conflicts.
            </li>
            <li>
              <strong>One branch per task.</strong> Name it after the task (
              <code>feature/contact-page</code>, <code>fix/readme-typo</code>)
              and do not mix two features in it. Branches that live for days
              rather than weeks merge much more easily.
            </li>
            <li>
              <strong>Commit often, push regularly.</strong> Commits are local
              checkpoints; pushing is your backup and the way others see your
              progress. If your laptop is lost, unpushed work is lost with it.
            </li>
          </ul>
          <p>
            The full routine is described in{' '}
            <Link to="/docs/git-workflow">Git Workflow</Link>.
          </p>

          <h2>4. Never commit secrets</h2>
          <p>
            Passwords, API keys, private keys and <code>.env</code> files with
            real credentials do not belong in a repository. Once a secret is
            pushed, treat it as public: everyone with access can read the whole
            history, and automated scanners search public repositories for
            leaked keys. Keep such files out with <code>.gitignore</code>:
          </p>
          <pre>
            <code>{`# .gitignore
.env
*.pem
node_modules/
.DS_Store`}</code>
          </pre>
          <p>
            You can check that a file is ignored, and by which rule. Commit an
            example file such as <code>.env.example</code> with placeholder
            values instead, so others know which settings they need:
          </p>
          <pre>
            <code>{`$ git check-ignore -v .env
.gitignore:1:.env       .env`}</code>
          </pre>
          <p>
            If you staged or committed a file by accident, stop tracking it
            while keeping your local copy, then add it to{' '}
            <code>.gitignore</code> and commit:
          </p>
          <pre>
            <code>{`$ git rm --cached .env
rm '.env'`}</code>
          </pre>
          <div className="doc__note">
            <strong>Warning:</strong> if a secret has already been pushed,
            deleting it in a new commit does not remove it from history.{' '}
            <strong>Revoke or rotate the key first</strong> at the service that
            issued it; only then clean the history, for example with a tool such
            as <code>git filter-repo</code>. See{' '}
            <Link to="/docs/git-gitignore">Git .gitignore</Link> for more
            patterns.
          </div>

          <h2>5. Protect shared history and the main branch</h2>
          <p>
            Once commits are pushed to a shared branch, other people build on
            them. Rewriting those commits with <code>commit --amend</code>,{' '}
            <code>rebase</code> or <code>reset</code> followed by a force push
            gives them new IDs, so your teammates&rsquo; copies no longer match
            and work can be lost.
          </p>
          <ul>
            <li>
              To undo a pushed commit, use{' '}
              <Link to="/docs/git-revert">git revert</Link>: it adds a new commit
              that reverses the old one and rewrites nothing.
            </li>
            <li>
              Rewrite only commits you have not pushed, or a branch that only
              you use.
            </li>
            <li>
              If you must force-push your own branch, use{' '}
              <code>git push --force-with-lease</code>. It refuses to overwrite
              commits on the remote that you have not seen yet.
            </li>
          </ul>
          <div className="doc__note">
            <strong>Warning:</strong> never force-push to <code>main</code> or
            to any branch other people use. A plain <code>git push --force</code>{' '}
            silently replaces whatever is on the remote.
          </div>
          <p>
            On GitHub, add a branch protection rule or ruleset for{' '}
            <code>main</code> in the repository settings. Typical choices:
            require a pull request before merging, require at least one approval,
            require status checks (such as tests) to pass, and block force pushes
            and deletion. Then nobody, including you on a bad day, can break{' '}
            <code>main</code> by accident.
          </p>

          <h2>6. Tag your releases</h2>
          <p>
            When a version goes live, mark the commit with an annotated tag.
            Many projects use semantic versioning, <code>MAJOR.MINOR.PATCH</code>
            , such as <code>v1.1.0</code>:
          </p>
          <pre>
            <code>{`git tag -a v1.1.0 -m "Add contact, about and gallery pages"
git push origin v1.1.0`}</code>
          </pre>
          <p>
            A tag gives a release a permanent name you can compare against (
            <code>git diff v1.0 v1.1.0</code>), go back to, and build a GitHub
            release from. Tags are covered in{' '}
            <Link to="/docs/git-tagging">Git Tagging</Link>.
          </p>

          <h2>Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Practice</th>
                  <th>Why it helps</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Small, focused commits</td>
                  <td>Easy to review, search and undo</td>
                </tr>
                <tr>
                  <td>Clear messages</td>
                  <td>History explains itself months later</td>
                </tr>
                <tr>
                  <td>
                    Review <code>git diff --staged</code>
                  </td>
                  <td>Catches mistakes and secrets before they are recorded</td>
                </tr>
                <tr>
                  <td>Pull before you start</td>
                  <td>Fewer and smaller conflicts</td>
                </tr>
                <tr>
                  <td>One branch per task</td>
                  <td>Unfinished work stays out of <code>main</code></td>
                </tr>
                <tr>
                  <td>Commit often, push regularly</td>
                  <td>Checkpoints locally, backup remotely</td>
                </tr>
                <tr>
                  <td>
                    No secrets; use <code>.gitignore</code>
                  </td>
                  <td>Keys cannot leak through history</td>
                </tr>
                <tr>
                  <td>Never rewrite shared history</td>
                  <td>Teammates&rsquo; copies stay valid</td>
                </tr>
                <tr>
                  <td>Tag releases</td>
                  <td>Every version has a permanent name</td>
                </tr>
                <tr>
                  <td>
                    Protect <code>main</code>
                  </td>
                  <td>Changes arrive reviewed and tested</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/gitignore"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  gitignore documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-commit"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-commit documentation (see &ldquo;Discussion&rdquo; on
                  messages)
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: About protected branches
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Removing sensitive data from a repository
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Git អនុញ្ញាតឱ្យអ្នកធ្វើការតាមវិធីជាច្រើន ប៉ុន្តែទម្លាប់មួយចំនួនធ្វើឱ្យ history
            របស់អ្នកងាយអានជាងមុន កំហុសរបស់អ្នកងាយ undo ជាងមុន
            និងការងារជាក្រុមរលូនជាងមុន។ មេរៀននេះប្រមូលការអនុវត្តដែលសំខាន់បំផុត
            ដោយមានហេតុផលនៅពីក្រោយការអនុវត្តនីមួយៗ។
          </p>

          <h2>1. ធ្វើ commits តូចៗ និងផ្តោតលើរឿងតែមួយ</h2>
          <p>
            Commit មួយគួរផ្ទុកការផ្លាស់ប្ដូរសមហេតុផលតែមួយ។ បើសារត្រូវការពាក្យ
            &ldquo;and&rdquo; (និង) ជារឿយៗវាគួរតែជា commits ពីរ។ Commits តូចៗងាយ review
            ជាងមុន ងាយរកឃើញនៅពេលក្រោយដោយ <code>git log</code> និង{' '}
            <code>git blame</code> ហើយងាយ undo ដោយមិនបាត់បង់ការងារផ្សេងទៀត។
          </p>
          <p>
            បើ file មួយមានការផ្លាស់ប្ដូរពីរដាច់ពីគ្នា <code>git add -p</code>{' '}
            អនុញ្ញាតឱ្យអ្នក stage វាម្ដងមួយផ្នែក៖ Git បង្ហាញប្លុកនីមួយៗដែលបានផ្លាស់ប្ដូរ
            ហើយសួរថាតើត្រូវដាក់បញ្ចូលវាឬទេ។ មិនថាអ្នក stage អ្វីក៏ដោយ សូមមើលវាមុនពេល
            commit៖
          </p>
          <pre>
            <code>{`$ git diff --staged
diff --git a/style.css b/style.css
index e22f0a5..e30b0e6 100644
--- a/style.css
+++ b/style.css
@@ -1,3 +1,4 @@
 body { font-family: sans-serif; }
 h1 { color: darkgreen; }
 footer { color: gray; }
+nav a { margin-right: 1rem; }`}</code>
          </pre>
          <p>
            ការមើលចុងក្រោយនេះជាកន្លែងដែលអ្នកចាប់បានកូដ debug ដែលនៅសល់ files
            ដែលអ្នកមិនចង់បន្ថែម ហើយសំខាន់បំផុតគឺ secrets។
          </p>

          <h2>2. សរសេរ commit messages ឱ្យច្បាស់</h2>
          <p>
            ចាប់ផ្ដើមដោយបន្ទាត់សង្ខេបខ្លីមួយ ប្រហែល 50 តួអក្សរ សរសេរជាទម្រង់បញ្ជា
            (&ldquo;Add contact page&rdquo; មិនមែន &ldquo;Added&rdquo; ឬ
            &ldquo;Adds&rdquo; ទេ) ហើយគ្មានសញ្ញាចុចនៅចុង។
            បើហេតុផលនៃការផ្លាស់ប្ដូរមិនច្បាស់ សូមទុកបន្ទាត់ទទេមួយ
            ហើយពន្យល់មូលហេតុក្នុង body ពីរបីបន្ទាត់៖
          </p>
          <pre>
            <code>{`Add contact page with an email link

Visitors had no way to reach us from the site. The new page
shows the email address and is linked from the home page.`}</code>
          </pre>
          <p>
            រត់ <code>git commit</code> ដោយគ្មាន <code>-m</code>{' '}
            ដើម្បីសរសេរសារបែបនេះនៅក្នុង editor របស់អ្នក ឬដាក់ <code>-m</code>{' '}
            ពីរដង៖ <code>git commit -m "Summary" -m "Body"</code>។ បើក្រុមរបស់អ្នកប្រើ
            convention ណាមួយ ដូចជា prefixes <code>feat:</code> និង <code>fix:</code>{' '}
            សូមធ្វើតាមវា។
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>មិនច្បាស់</th>
                  <th>ច្បាស់</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>fix</code>
                  </td>
                  <td>
                    <code>Fix broken link to the contact page</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>update stuff</code>
                  </td>
                  <td>
                    <code>Add the gallery page to the menu</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>changes</code>
                  </td>
                  <td>
                    <code>Make the footer text gray</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>3. រក្សាចង្វាក់ការងារឱ្យទៀងទាត់</h2>
          <ul>
            <li>
              <strong>Pull មុនពេលចាប់ផ្ដើម។</strong> រត់ <code>git switch main</code>{' '}
              និង <code>git pull</code> មុនពេលបង្កើត branch
              ដើម្បីឱ្យអ្នកសាងសង់លើកូដថ្មីបំផុត ហើយជួប conflicts តិចជាង។
            </li>
            <li>
              <strong>Branch មួយសម្រាប់កិច្ចការមួយ។</strong> ដាក់ឈ្មោះវាតាមកិច្ចការ (
              <code>feature/contact-page</code>, <code>fix/readme-typo</code>)
              ហើយកុំលាយ features ពីរនៅក្នុងវា។ Branches ដែលរស់ប៉ុន្មានថ្ងៃ
              ជាជាងប៉ុន្មានសប្ដាហ៍ merge បានងាយស្រួលជាងច្រើន។
            </li>
            <li>
              <strong>Commit ញឹកញាប់ push ទៀងទាត់។</strong> Commits គឺជា checkpoints
              នៅលើម៉ាស៊ីនរបស់អ្នក ចំណែកការ push គឺជា backup
              និងជាវិធីដែលអ្នកដទៃមើលឃើញវឌ្ឍនភាពរបស់អ្នក។ បើ laptop របស់អ្នកបាត់
              ការងារដែលមិនទាន់ push ក៏បាត់ជាមួយវាដែរ។
            </li>
          </ul>
          <p>
            ទម្លាប់ការងារពេញលេញត្រូវបានពិពណ៌នានៅក្នុង{' '}
            <Link to="/docs/git-workflow">Workflow របស់ Git</Link>។
          </p>

          <h2>4. កុំ commit secrets ដាច់ខាត</h2>
          <p>
            Passwords, API keys, private keys និង files <code>.env</code>{' '}
            ដែលមាន credentials ពិតប្រាកដ មិនត្រូវនៅក្នុង repository ទេ។ នៅពេល secret
            មួយត្រូវបាន push សូមចាត់ទុកវាថាជាសាធារណៈ៖ អ្នកដែលមានសិទ្ធិចូលប្រើអាចអាន
            history ទាំងមូល ហើយកម្មវិធីស្កេនស្វ័យប្រវត្តិស្វែងរក keys ដែលលេចធ្លាយនៅក្នុង
            public repositories។ សូមទុក files ទាំងនោះនៅខាងក្រៅដោយ{' '}
            <code>.gitignore</code>៖
          </p>
          <pre>
            <code>{`# .gitignore
.env
*.pem
node_modules/
.DS_Store`}</code>
          </pre>
          <p>
            អ្នកអាចពិនិត្យថា file មួយត្រូវបាន ignore និងដោយច្បាប់មួយណា។ ជំនួសវិញ សូម
            commit file គំរូមួយ ដូចជា <code>.env.example</code> ដែលមានតម្លៃជំនួស
            ដើម្បីឱ្យអ្នកដទៃដឹងថាពួកគេត្រូវការ settings អ្វីខ្លះ៖
          </p>
          <pre>
            <code>{`$ git check-ignore -v .env
.gitignore:1:.env       .env`}</code>
          </pre>
          <p>
            បើអ្នកបាន stage ឬ commit file មួយដោយច្រឡំ សូមឈប់ track វា
            ដោយរក្សាច្បាប់ចម្លងនៅលើម៉ាស៊ីនរបស់អ្នក រួចបន្ថែមវាទៅ{' '}
            <code>.gitignore</code> ហើយ commit៖
          </p>
          <pre>
            <code>{`$ git rm --cached .env
rm '.env'`}</code>
          </pre>
          <div className="doc__note">
            <strong>ការព្រមាន៖</strong> បើ secret មួយត្រូវបាន push រួចហើយ
            ការលុបវានៅក្នុង commit ថ្មីមិនដកវាចេញពី history ទេ។{' '}
            <strong>សូម revoke ឬ rotate key នោះជាមុនសិន</strong> នៅ service
            ដែលបានចេញវា ក្រោយមកទើបសម្អាត history ឧទាហរណ៍ដោយឧបករណ៍ដូចជា{' '}
            <code>git filter-repo</code>។ មើល{' '}
            <Link to="/docs/git-gitignore">Git .gitignore</Link> សម្រាប់ patterns
            បន្ថែម។
          </div>

          <h2>5. ការពារ history ដែលចែករំលែក និង branch main</h2>
          <p>
            នៅពេល commits ត្រូវបាន push ទៅ shared branch មួយ អ្នកដទៃនឹងសាងសង់លើវា។
            ការសរសេរ commits ទាំងនោះឡើងវិញដោយ <code>commit --amend</code>,{' '}
            <code>rebase</code> ឬ <code>reset</code> អមដោយ force push
            ផ្ដល់ឱ្យវានូវ IDs ថ្មី ដូច្នេះច្បាប់ចម្លងរបស់មិត្តរួមក្រុមលែងត្រូវគ្នា
            ហើយការងារអាចបាត់បង់។
          </p>
          <ul>
            <li>
              ដើម្បី undo commit ដែលបាន push សូមប្រើ{' '}
              <Link to="/docs/git-revert">git revert</Link>៖ វាបន្ថែម commit
              ថ្មីដែលបញ្ច្រាស commit ចាស់ ហើយមិនសរសេរអ្វីឡើងវិញទេ។
            </li>
            <li>
              សរសេរឡើងវិញតែ commits ដែលអ្នកមិនទាន់ push ឬ branch ដែលមានតែអ្នកប្រើប៉ុណ្ណោះ។
            </li>
            <li>
              បើអ្នកចាំបាច់ត្រូវ force-push branch ផ្ទាល់ខ្លួន សូមប្រើ{' '}
              <code>git push --force-with-lease</code>។ វាបដិសេធមិនសរសេរជាន់ commits
              នៅលើ remote ដែលអ្នកមិនទាន់បានឃើញ។
            </li>
          </ul>
          <div className="doc__note">
            <strong>ការព្រមាន៖</strong> កុំ force-push ទៅ <code>main</code>{' '}
            ឬទៅ branch ណាដែលអ្នកដទៃប្រើដាច់ខាត។ <code>git push --force</code>{' '}
            ធម្មតាជំនួសអ្វីដែលនៅលើ remote ដោយស្ងាត់ៗ។
          </div>
          <p>
            នៅលើ GitHub សូមបន្ថែម branch protection rule ឬ ruleset សម្រាប់{' '}
            <code>main</code> នៅក្នុង settings របស់ repository។ ជម្រើសធម្មតា៖
            តម្រូវឱ្យមាន pull request មុនពេល merge តម្រូវឱ្យមានការយល់ព្រមយ៉ាងហោចណាស់មួយ
            តម្រូវឱ្យ status checks (ដូចជា tests) ឆ្លងកាត់ ហើយហាម force pushes
            និងការលុប។ ពេលនោះគ្មាននរណាម្នាក់ សូម្បីតែអ្នកនៅថ្ងៃដែលមិនល្អ
            អាចធ្វើឱ្យ <code>main</code> ខូចដោយចៃដន្យបានទេ។
          </p>

          <h2>6. ដាក់ tag លើ releases របស់អ្នក</h2>
          <p>
            នៅពេល version មួយចេញផ្សាយ សូមសម្គាល់ commit នោះដោយ annotated tag។
            Projects ជាច្រើនប្រើ semantic versioning <code>MAJOR.MINOR.PATCH</code>{' '}
            ដូចជា <code>v1.1.0</code>៖
          </p>
          <pre>
            <code>{`git tag -a v1.1.0 -m "Add contact, about and gallery pages"
git push origin v1.1.0`}</code>
          </pre>
          <p>
            Tag ផ្ដល់ឱ្យ release មួយនូវឈ្មោះអចិន្ត្រៃយ៍ ដែលអ្នកអាចប្រៀបធៀបជាមួយ (
            <code>git diff v1.0 v1.1.0</code>) ត្រឡប់ទៅវិញ និងបង្កើត GitHub release
            ពីវាបាន។ Tags ត្រូវបានពន្យល់នៅក្នុង{' '}
            <Link to="/docs/git-tagging">Git Tagging</Link>។
          </p>

          <h2>សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ការអនុវត្ត</th>
                  <th>ហេតុអ្វីវាជួយ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Commits តូចៗ និងផ្តោតលើរឿងតែមួយ</td>
                  <td>ងាយ review ងាយស្វែងរក និងងាយ undo</td>
                </tr>
                <tr>
                  <td>សារច្បាស់លាស់</td>
                  <td>History ពន្យល់ខ្លួនឯងបាន សូម្បីតែប៉ុន្មានខែក្រោយ</td>
                </tr>
                <tr>
                  <td>
                    ពិនិត្យ <code>git diff --staged</code>
                  </td>
                  <td>ចាប់កំហុស និង secrets មុនពេលវាត្រូវបានកត់ត្រា</td>
                </tr>
                <tr>
                  <td>Pull មុនពេលចាប់ផ្ដើម</td>
                  <td>Conflicts តិចជាង និងតូចជាង</td>
                </tr>
                <tr>
                  <td>Branch មួយសម្រាប់កិច្ចការមួយ</td>
                  <td>ការងារដែលមិនទាន់រួចនៅក្រៅ <code>main</code></td>
                </tr>
                <tr>
                  <td>Commit ញឹកញាប់ push ទៀងទាត់</td>
                  <td>Checkpoints នៅលើម៉ាស៊ីន និង backup នៅលើ remote</td>
                </tr>
                <tr>
                  <td>
                    គ្មាន secrets ប្រើ <code>.gitignore</code>
                  </td>
                  <td>Keys មិនអាចលេចធ្លាយតាម history</td>
                </tr>
                <tr>
                  <td>កុំសរសេរ shared history ឡើងវិញ</td>
                  <td>ច្បាប់ចម្លងរបស់មិត្តរួមក្រុមនៅតែត្រឹមត្រូវ</td>
                </tr>
                <tr>
                  <td>ដាក់ tag លើ releases</td>
                  <td>Version នីមួយៗមានឈ្មោះអចិន្ត្រៃយ៍</td>
                </tr>
                <tr>
                  <td>
                    ការពារ <code>main</code>
                  </td>
                  <td>ការផ្លាស់ប្ដូរមកដល់ដោយបាន review និង test រួច</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/gitignore"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ gitignore
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-commit"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ git-commit (មើលផ្នែក &ldquo;Discussion&rdquo; អំពីសារ)
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: About protected branches
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Removing sensitive data from a repository
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
]
