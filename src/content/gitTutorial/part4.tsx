import { Link } from 'react-router-dom'
import type { Doc } from '../types'

export const gitTutorialPart4: Doc[] = [
  {
    id: 'git-tut-25',
    slug: 'github-branch',
    title: { en: 'GitHub Branch', km: 'Branch នៅលើ GitHub' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Branches are not only a local thing. On GitHub you can create a
            branch, commit to it, compare it with <code>main</code> and delete
            it, all from the browser. This lesson tours those screens, explains
            the default branch, and shows how protection rules keep important
            branches safe.
          </p>

          <h2>1. Create a branch on GitHub</h2>
          <p>
            Open your repository page,{' '}
            <code>https://github.com/your-username/hello-git</code>. Above the
            list of files is the <strong>branch selector</strong>, a button that
            shows the current branch, <code>main</code>.
          </p>
          <ol>
            <li>Click the branch selector.</li>
            <li>
              Type the new name, for example <code>fix/readme-typo</code>.
            </li>
            <li>
              Click <strong>Create branch fix/readme-typo from main</strong>{' '}
              (the exact wording may change, but it always names the branch you
              start from).
            </li>
          </ol>
          <p>
            GitHub switches the page to the new branch. A new branch is only a
            new name that points at the same commit as the branch you started
            from, so it is created instantly and contains exactly the same
            files. To start from a different branch, select that branch first
            and then create the new one.
          </p>
          <div className="doc__note">
            For now the new branch exists only on GitHub. Your local clone does
            not know about it until you fetch it, which the next lesson,{' '}
            <Link to="/docs/git-pull-branch-from-github">
              Pull Branch from GitHub
            </Link>
            , explains.
          </div>

          <h2>2. Edit a file on the branch</h2>
          <p>
            With <code>fix/readme-typo</code> shown in the branch selector:
          </p>
          <ol>
            <li>
              Open <code>README.md</code> and click the pencil icon (
              <strong>Edit this file</strong>).
            </li>
            <li>
              Make your change in the editor. The <strong>Preview</strong> tab
              shows how the Markdown will look.
            </li>
            <li>
              Click <strong>Commit changes…</strong>. In the dialog, write a
              short commit message such as <code>Fix wording in README</code>{' '}
              and keep{' '}
              <strong>Commit directly to the fix/readme-typo branch</strong>{' '}
              selected.
            </li>
            <li>
              Click <strong>Commit changes</strong> again to confirm.
            </li>
          </ol>
          <p>
            That is a real commit, just like one made with{' '}
            <code>git commit</code> on your computer, except that GitHub records
            it with your GitHub account as the author. Check that the selector
            shows the right branch before you edit: the commit lands on
            whichever branch is selected.
          </p>
          <p>
            If you start editing while <code>main</code> is selected, the commit
            dialog also offers{' '}
            <strong>
              Create a new branch for this commit and start a pull request
            </strong>
            . GitHub then creates the branch for you. On a protected{' '}
            <code>main</code> (section 4) that may be the only option.
          </p>

          <h2>3. See all branches</h2>
          <p>
            Click the <strong>Branches</strong> link next to the branch selector
            (or <strong>View all branches</strong> at the bottom of the
            selector) to open{' '}
            <code>https://github.com/your-username/hello-git/branches</code>.
            The page groups branches into tabs such as{' '}
            <strong>Overview</strong>, <strong>Yours</strong>,{' '}
            <strong>Active</strong>, <strong>Stale</strong> and{' '}
            <strong>All</strong>. Each row shows:
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>What it tells you</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Branch and Updated</td>
                  <td>The branch name, who pushed to it last and when</td>
                </tr>
                <tr>
                  <td>Behind</td>
                  <td>
                    Commits the default branch has that this branch does not
                  </td>
                </tr>
                <tr>
                  <td>Ahead</td>
                  <td>
                    Commits this branch has that the default branch does not:
                    the work a pull request would bring in
                  </td>
                </tr>
                <tr>
                  <td>Pull request</td>
                  <td>
                    The number and state of a pull request opened from the
                    branch, if there is one
                  </td>
                </tr>
                <tr>
                  <td>Actions</td>
                  <td>
                    Buttons or a menu to open a pull request, rename or delete
                    the branch
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Stale branches have had no commits for a long time. They are often
            leftovers that you can delete once you have checked that their work
            was merged.
          </p>

          <h2>4. The default branch and protection rules</h2>
          <h3>The default branch</h3>
          <p>
            Every repository has one default branch, normally{' '}
            <code>main</code>. It is the branch visitors see first, the branch{' '}
            <code>git clone</code> checks out, and the base GitHub suggests for
            new pull requests. You change it under{' '}
            <strong>Settings &rarr; General &rarr; Default branch</strong>: the
            switch button picks another existing branch, and the pencil button
            renames the current one.
          </p>
          <p>
            When a default branch is renamed, for example from{' '}
            <code>master</code> to <code>main</code>, GitHub updates open pull
            requests and its own settings, but every existing clone still has
            the old name. GitHub shows people the commands to update their
            clone, which look like this:
          </p>
          <pre>
            <code>{`git branch -m master main
git fetch origin
git branch -u origin/main main
git remote set-head origin -a`}</code>
          </pre>
          <p>
            The first line renames the local branch, the third connects it to{' '}
            <code>origin/main</code>, and the last updates{' '}
            <code>origin/HEAD</code>, the pointer that records which branch is
            the remote's default.
          </p>

          <h3>Branch protection and rulesets</h3>
          <p>
            Protection rules prevent accidents on the branches that matter,
            usually <code>main</code>. Classic branch protection rules live under{' '}
            <strong>Settings &rarr; Branches</strong>. The newer{' '}
            <strong>rulesets</strong>, under{' '}
            <strong>Settings &rarr; Rules &rarr; Rulesets</strong>, can target
            several branches or tags by a name pattern and can be switched off
            and on without deleting them. Typical rules are:
          </p>
          <ul>
            <li>
              Require a pull request before merging, optionally with one or
              more approving reviews.
            </li>
            <li>
              Require status checks (automated tests) to pass before merging.
            </li>
            <li>
              Block force pushes, so nobody can rewrite the branch's history.
            </li>
            <li>Restrict deletions, so the branch cannot be removed.</li>
          </ul>
          <p>
            With rules like these on <code>main</code>, GitHub rejects a direct{' '}
            <code>git push</code> to <code>main</code>; you push a branch and
            open a pull request instead. Which protection features are
            available for private repositories depends on your account's plan.
          </p>

          <h2>5. Delete a branch on GitHub</h2>
          <p>
            Once a branch's work is merged, delete the branch so the list stays
            short and easy to read:
          </p>
          <ul>
            <li>
              On the branches page, click the trash-can icon (
              <strong>Delete branch</strong>) in the branch's row.
            </li>
            <li>
              On a merged pull request, click the <strong>Delete branch</strong>{' '}
              button that GitHub shows at the end of the conversation.
            </li>
            <li>
              Or turn on <strong>Automatically delete head branches</strong>{' '}
              under <strong>Settings &rarr; General</strong>, and GitHub deletes
              the branch every time one of its pull requests is merged.
            </li>
          </ul>
          <div className="doc__note">
            Deleting a branch whose work was never merged makes those commits
            hard to find. If you delete the wrong branch, look for a{' '}
            <strong>Restore</strong> button: GitHub shows one on the branch's
            pull request page and, right after deleting, on the branches page.
            GitHub never lets you delete the default branch, and rules can block
            deleting protected branches.
          </div>
          <p>
            Deleting a branch on GitHub does not touch your computer. Your local
            branch and the remote-tracking branch{' '}
            <code>origin/fix/readme-typo</code> stay until you clean them up with{' '}
            <code>git fetch --prune</code> and <code>git branch -d</code>, as the
            next lesson shows.
          </p>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Where on GitHub</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Create a branch</td>
                  <td>
                    Branch selector &rarr; type a name &rarr;{' '}
                    <strong>Create branch</strong>
                  </td>
                </tr>
                <tr>
                  <td>Commit to a branch</td>
                  <td>
                    Select the branch &rarr; open a file &rarr; pencil icon
                    &rarr; <strong>Commit changes</strong>
                  </td>
                </tr>
                <tr>
                  <td>See all branches</td>
                  <td>
                    <strong>Branches</strong> link &rarr; the{' '}
                    <code>/branches</code> page
                  </td>
                </tr>
                <tr>
                  <td>Change or rename the default branch</td>
                  <td>
                    <strong>Settings &rarr; General &rarr; Default branch</strong>
                  </td>
                </tr>
                <tr>
                  <td>Protect a branch</td>
                  <td>
                    <strong>Settings &rarr; Branches</strong> or{' '}
                    <strong>Settings &rarr; Rules &rarr; Rulesets</strong>
                  </td>
                </tr>
                <tr>
                  <td>Delete a branch</td>
                  <td>
                    Trash-can icon on the branches page, or{' '}
                    <strong>Delete branch</strong> on a merged pull request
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
                  href="https://docs.github.com/en/repositories"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Repositories
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/pull-requests"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Pull requests
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-branch"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-branch documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Branch មិនមែនមានតែនៅលើកុំព្យូទ័ររបស់អ្នកប៉ុណ្ណោះទេ។ នៅលើ GitHub
            អ្នកអាចបង្កើត branch, commit ទៅវា, ប្រៀបធៀបវាជាមួយ <code>main</code>{' '}
            និងលុបវា ដោយប្រើតែ browser ប៉ុណ្ណោះ។ មេរៀននេះនាំអ្នកមើលអេក្រង់ទាំងនោះ
            ពន្យល់ពី default branch និងបង្ហាញពីរបៀបដែល protection rules ការពារ
            branch សំខាន់ៗ។
          </p>

          <h2>1. បង្កើត branch នៅលើ GitHub</h2>
          <p>
            បើកទំព័រ repository របស់អ្នក{' '}
            <code>https://github.com/your-username/hello-git</code>។
            នៅខាងលើបញ្ជី files មាន <strong>branch selector</strong>
            ដែលជាប៊ូតុងបង្ហាញ branch បច្ចុប្បន្ន គឺ <code>main</code>។
          </p>
          <ol>
            <li>ចុចលើ branch selector។</li>
            <li>
              វាយឈ្មោះ branch ថ្មី ឧទាហរណ៍ <code>fix/readme-typo</code>។
            </li>
            <li>
              ចុច <strong>Create branch fix/readme-typo from main</strong>{' '}
              (ពាក្យពិតប្រាកដអាចប្រែប្រួល ប៉ុន្តែវាតែងតែបង្ហាញឈ្មោះ branch
              ដែលអ្នកចាប់ផ្ដើមពី)។
            </li>
          </ol>
          <p>
            GitHub ប្ដូរទំព័រទៅ branch ថ្មីភ្លាម។ Branch ថ្មីគ្រាន់តែជាឈ្មោះថ្មីមួយ
            ដែលចង្អុលទៅ commit ដដែលនឹង branch ដែលអ្នកចាប់ផ្ដើមពី ដូច្នេះវាត្រូវបាន
            បង្កើតភ្លាមៗ ហើយមាន files ដូចគ្នាបេះបិទ។ បើចង់ចាប់ផ្ដើមពី branch ផ្សេង
            សូមជ្រើស branch នោះជាមុនសិន រួចទើបបង្កើត branch ថ្មី។
          </p>
          <div className="doc__note">
            ពេលនេះ branch ថ្មីមានតែនៅលើ GitHub ប៉ុណ្ណោះ។ Local clone របស់អ្នក
            មិនទាន់ដឹងពីវាទេ រហូតដល់អ្នក fetch វា ដែលមេរៀនបន្ទាប់{' '}
            <Link to="/docs/git-pull-branch-from-github">
              Pull Branch ពី GitHub
            </Link>{' '}
            នឹងពន្យល់។
          </div>

          <h2>2. កែ file នៅលើ branch</h2>
          <p>
            ពេល branch selector កំពុងបង្ហាញ <code>fix/readme-typo</code>៖
          </p>
          <ol>
            <li>
              បើក <code>README.md</code> ហើយចុចរូបខ្មៅដៃ (
              <strong>Edit this file</strong>)។
            </li>
            <li>
              កែនៅក្នុង editor។ Tab <strong>Preview</strong> បង្ហាញថា Markdown
              នឹងមើលទៅដូចម្ដេច។
            </li>
            <li>
              ចុច <strong>Commit changes…</strong>។ ក្នុងប្រអប់ដែលលេចឡើង
              សរសេរ commit message ខ្លីមួយ ដូចជា{' '}
              <code>Fix wording in README</code> ហើយទុកជម្រើស{' '}
              <strong>Commit directly to the fix/readme-typo branch</strong>{' '}
              ដដែល។
            </li>
            <li>
              ចុច <strong>Commit changes</strong> ម្ដងទៀតដើម្បីបញ្ជាក់។
            </li>
          </ol>
          <p>
            នេះជា commit ពិតប្រាកដ ដូចគ្នានឹង commit ដែលធ្វើដោយ{' '}
            <code>git commit</code> លើកុំព្យូទ័ររបស់អ្នក គ្រាន់តែ GitHub
            កត់ត្រាវាដោយយក GitHub account របស់អ្នកជា author។ សូមពិនិត្យថា
            selector បង្ហាញ branch ត្រឹមត្រូវមុនពេលកែ ព្រោះ commit
            នឹងចូលទៅ branch ណាដែលកំពុងត្រូវបានជ្រើស។
          </p>
          <p>
            បើអ្នកចាប់ផ្ដើមកែពេល <code>main</code> កំពុងត្រូវបានជ្រើស ប្រអប់ commit
            ក៏ផ្ដល់ជម្រើស{' '}
            <strong>
              Create a new branch for this commit and start a pull request
            </strong>{' '}
            ដែរ។ ពេលនោះ GitHub បង្កើត branch ឱ្យអ្នក។ នៅលើ <code>main</code>{' '}
            ដែលត្រូវបានការពារ (ផ្នែកទី 4) នេះប្រហែលជាជម្រើសតែមួយគត់។
          </p>

          <h2>3. មើល branch ទាំងអស់</h2>
          <p>
            ចុចតំណ <strong>Branches</strong> នៅជាប់ branch selector (ឬ{' '}
            <strong>View all branches</strong> នៅខាងក្រោមនៃ selector)
            ដើម្បីបើក{' '}
            <code>https://github.com/your-username/hello-git/branches</code>។
            ទំព័រនេះចែក branch ជា tab ដូចជា <strong>Overview</strong>,{' '}
            <strong>Yours</strong>, <strong>Active</strong>,{' '}
            <strong>Stale</strong> និង <strong>All</strong>។ ជួរនីមួយៗបង្ហាញ៖
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ជួរឈរ</th>
                  <th>អ្វីដែលវាប្រាប់អ្នក</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Branch និង Updated</td>
                  <td>ឈ្មោះ branch អ្នកដែល push ចុងក្រោយ និងពេលវេលា</td>
                </tr>
                <tr>
                  <td>Behind</td>
                  <td>
                    ចំនួន commits ដែល default branch មាន ប៉ុន្តែ branch នេះមិនមាន
                  </td>
                </tr>
                <tr>
                  <td>Ahead</td>
                  <td>
                    ចំនួន commits ដែល branch នេះមាន ប៉ុន្តែ default branch
                    មិនមាន៖ គឺជាការងារដែល pull request នឹងនាំចូល
                  </td>
                </tr>
                <tr>
                  <td>Pull request</td>
                  <td>
                    លេខ និងស្ថានភាពនៃ pull request ដែលបើកពី branch នេះ បើមាន
                  </td>
                </tr>
                <tr>
                  <td>Actions</td>
                  <td>
                    ប៊ូតុង ឬម៉ឺនុយសម្រាប់បើក pull request, ប្ដូរឈ្មោះ ឬលុប
                    branch
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Stale branches គឺជា branch ដែលគ្មាន commit ថ្មីយូរហើយ។
            ជាញឹកញាប់វាជារបស់ដែលនៅសល់ ដែលអ្នកអាចលុបបាន
            បន្ទាប់ពីពិនិត្យឃើញថាការងាររបស់វាត្រូវបាន merge រួចហើយ។
          </p>

          <h2>4. Default branch និង protection rules</h2>
          <h3>Default branch</h3>
          <p>
            Repository នីមួយៗមាន default branch មួយ ជាធម្មតាគឺ{' '}
            <code>main</code>។ វាជា branch ដែលអ្នកទស្សនាឃើញមុនគេ ជា branch
            ដែល <code>git clone</code> checkout ឱ្យ និងជា base ដែល GitHub
            ស្នើសម្រាប់ pull request ថ្មី។ អ្នកប្ដូរវាបាននៅ{' '}
            <strong>Settings &rarr; General &rarr; Default branch</strong>៖
            ប៊ូតុងប្ដូរ (switch) ជ្រើស branch ផ្សេងដែលមានស្រាប់ ហើយប៊ូតុងខ្មៅដៃ
            ប្ដូរឈ្មោះ branch បច្ចុប្បន្ន។
          </p>
          <p>
            ពេល default branch ត្រូវបានប្ដូរឈ្មោះ ឧទាហរណ៍ពី <code>master</code>{' '}
            ទៅ <code>main</code> GitHub នឹង update pull requests ដែលកំពុងបើក
            និងការកំណត់របស់វាផ្ទាល់ ប៉ុន្តែ clone នីមួយៗដែលមានស្រាប់នៅតែមានឈ្មោះចាស់។
            GitHub បង្ហាញ commands សម្រាប់ update clone ដល់អ្នកប្រើ ដែលមើលទៅដូចនេះ៖
          </p>
          <pre>
            <code>{`git branch -m master main
git fetch origin
git branch -u origin/main main
git remote set-head origin -a`}</code>
          </pre>
          <p>
            បន្ទាត់ទីមួយប្ដូរឈ្មោះ local branch បន្ទាត់ទីបីភ្ជាប់វាទៅ{' '}
            <code>origin/main</code> ហើយបន្ទាត់ចុងក្រោយ update{' '}
            <code>origin/HEAD</code> ដែលជា pointer កត់ត្រាថា branch ណាជា default
            របស់ remote។
          </p>

          <h3>Branch protection និង rulesets</h3>
          <p>
            Protection rules ការពារកំហុសដោយអចេតនានៅលើ branch ដែលសំខាន់
            ជាធម្មតាគឺ <code>main</code>។ Branch protection rules បែបចាស់
            ស្ថិតនៅ <strong>Settings &rarr; Branches</strong>។{' '}
            <strong>Rulesets</strong> ដែលថ្មីជាង ស្ថិតនៅ{' '}
            <strong>Settings &rarr; Rules &rarr; Rulesets</strong>{' '}
            អាចអនុវត្តលើ branch ឬ tag ច្រើនតាមលំនាំឈ្មោះ (name pattern)
            ហើយអាចបិទ និងបើកវិញបានដោយមិនចាំបាច់លុប។ Rules ដែលគេប្រើញឹកញាប់៖
          </p>
          <ul>
            <li>
              តម្រូវឱ្យមាន pull request មុន merge ហើយអាចតម្រូវឱ្យមាន review
              អនុម័ត (approve) មួយ ឬច្រើន។
            </li>
            <li>
              តម្រូវឱ្យ status checks (ការតេស្តស្វ័យប្រវត្តិ) ជាប់ មុនពេល merge។
            </li>
            <li>
              ហាមឃាត់ force push ដើម្បីកុំឱ្យនរណាម្នាក់សរសេរ history របស់ branch
              ឡើងវិញ។
            </li>
            <li>ដាក់កម្រិតលើការលុប ដើម្បីកុំឱ្យ branch ត្រូវបានលុបចោល។</li>
          </ul>
          <p>
            ពេលមាន rules បែបនេះលើ <code>main</code> GitHub បដិសេធ{' '}
            <code>git push</code> ដោយផ្ទាល់ទៅ <code>main</code>។ អ្នកត្រូវ push
            branch មួយ ហើយបើក pull request ជំនួសវិញ។ មុខងារការពារណាខ្លះ
            ដែលអាចប្រើបានសម្រាប់ private repository គឺអាស្រ័យលើគម្រោង (plan)
            នៃ account របស់អ្នក។
          </p>

          <h2>5. លុប branch នៅលើ GitHub</h2>
          <p>
            នៅពេលការងាររបស់ branch មួយត្រូវបាន merge រួចហើយ សូមលុប branch នោះ
            ដើម្បីឱ្យបញ្ជីនៅខ្លី និងងាយអាន៖
          </p>
          <ul>
            <li>
              នៅលើទំព័រ branches ចុចរូបធុងសំរាម (<strong>Delete branch</strong>)
              ក្នុងជួររបស់ branch នោះ។
            </li>
            <li>
              នៅលើ pull request ដែលបាន merge ចុចប៊ូតុង{' '}
              <strong>Delete branch</strong> ដែល GitHub បង្ហាញនៅចុងបញ្ចប់នៃ
              conversation។
            </li>
            <li>
              ឬបើក <strong>Automatically delete head branches</strong> នៅ{' '}
              <strong>Settings &rarr; General</strong> ពេលនោះ GitHub នឹងលុប
              branch រាល់ពេលដែល pull request របស់វាត្រូវបាន merge។
            </li>
          </ul>
          <div className="doc__note">
            ការលុប branch ដែលការងាររបស់វាមិនទាន់ត្រូវបាន merge ធ្វើឱ្យ commits
            ទាំងនោះពិបាករក។ បើអ្នកលុប branch ខុស សូមរកប៊ូតុង{' '}
            <strong>Restore</strong>៖ GitHub បង្ហាញវានៅលើទំព័រ pull request
            របស់ branch នោះ ហើយនៅលើទំព័រ branches ភ្លាមៗក្រោយពេលលុប។ GitHub
            មិនដែលអនុញ្ញាតឱ្យលុប default branch ទេ ហើយ rules អាចរារាំងការលុប
            branch ដែលត្រូវបានការពារ។
          </div>
          <p>
            ការលុប branch នៅលើ GitHub មិនប៉ះពាល់កុំព្យូទ័ររបស់អ្នកទេ។ Local
            branch និង remote-tracking branch <code>origin/fix/readme-typo</code>{' '}
            នៅតែមាន រហូតដល់អ្នកសម្អាតវាដោយ <code>git fetch --prune</code> និង{' '}
            <code>git branch -d</code> ដូចដែលមេរៀនបន្ទាប់បង្ហាញ។
          </p>

          <h2>6. សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>កិច្ចការ</th>
                  <th>កន្លែងនៅលើ GitHub</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>បង្កើត branch</td>
                  <td>
                    Branch selector &rarr; វាយឈ្មោះ &rarr;{' '}
                    <strong>Create branch</strong>
                  </td>
                </tr>
                <tr>
                  <td>Commit ទៅ branch</td>
                  <td>
                    ជ្រើស branch &rarr; បើក file &rarr; រូបខ្មៅដៃ &rarr;{' '}
                    <strong>Commit changes</strong>
                  </td>
                </tr>
                <tr>
                  <td>មើល branch ទាំងអស់</td>
                  <td>
                    តំណ <strong>Branches</strong> &rarr; ទំព័រ{' '}
                    <code>/branches</code>
                  </td>
                </tr>
                <tr>
                  <td>ប្ដូរ ឬប្ដូរឈ្មោះ default branch</td>
                  <td>
                    <strong>Settings &rarr; General &rarr; Default branch</strong>
                  </td>
                </tr>
                <tr>
                  <td>ការពារ branch</td>
                  <td>
                    <strong>Settings &rarr; Branches</strong> ឬ{' '}
                    <strong>Settings &rarr; Rules &rarr; Rulesets</strong>
                  </td>
                </tr>
                <tr>
                  <td>លុប branch</td>
                  <td>
                    រូបធុងសំរាមនៅលើទំព័រ branches ឬ{' '}
                    <strong>Delete branch</strong> នៅលើ pull request ដែលបាន merge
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
                  href="https://docs.github.com/en/repositories"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Repositories
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/pull-requests"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Pull requests
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-branch"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-branch documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-26',
    slug: 'git-pull-branch-from-github',
    title: { en: 'Pull Branch from GitHub', km: 'Pull Branch ពី GitHub' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A branch that was created on GitHub, or pushed by a teammate, does
            not appear in your local repository by itself. This lesson downloads
            the <code>fix/readme-typo</code> branch from the previous lesson,
            turns it into a local branch you can work on, keeps it up to date,
            and cleans up after it is deleted on GitHub.
          </p>

          <h2>1. Fetch the new branch</h2>
          <p>
            <code>git fetch</code> downloads new commits and branches from{' '}
            <code>origin</code> without changing your files or your current
            branch:
          </p>
          <pre>
            <code>{`$ git fetch
From github.com:your-username/hello-git
 * [new branch]      fix/readme-typo -> origin/fix/readme-typo`}</code>
          </pre>
          <p>
            The arrow line means Git stored GitHub's branch as a{' '}
            <strong>remote-tracking branch</strong> called{' '}
            <code>origin/fix/readme-typo</code>. A remote-tracking branch is a
            read-only bookmark: it remembers where the branch was on GitHub the
            last time you fetched. You never commit to it directly.
          </p>
          <p>
            Plain <code>git branch</code> lists only local branches. Add{' '}
            <code>-r</code> for remote-tracking branches, or <code>-a</code> for
            both:
          </p>
          <pre>
            <code>{`$ git branch -r
  origin/HEAD -> origin/main
  origin/fix/readme-typo
  origin/main

$ git branch -a
* main
  remotes/origin/HEAD -> origin/main
  remotes/origin/fix/readme-typo
  remotes/origin/main`}</code>
          </pre>
          <p>
            <code>origin/HEAD</code> points to GitHub's default branch. Your
            only local branch is still <code>main</code>.
          </p>

          <h2>2. Switch to the branch</h2>
          <p>
            To work on <code>fix/readme-typo</code>, switch to it by name:
          </p>
          <pre>
            <code>{`$ git switch fix/readme-typo
Switched to a new branch 'fix/readme-typo'
branch 'fix/readme-typo' set up to track 'origin/fix/readme-typo'.`}</code>
          </pre>
          <p>
            There was no local branch with that name, so Git looked for a
            remote-tracking branch called <code>fix/readme-typo</code>, found
            exactly one (<code>origin/fix/readme-typo</code>), and created a
            local branch from it. It also made that remote branch the{' '}
            <strong>upstream</strong>, so <code>git status</code>,{' '}
            <code>git pull</code> and <code>git push</code> know what to compare
            with. <code>git branch -vv</code> shows the upstream in brackets:
          </p>
          <pre>
            <code>{`$ git branch -vv
* fix/readme-typo ccaf8fc [origin/fix/readme-typo] Fix wording in README
  main            3e5271f [origin/main] Add first version of the site`}</code>
          </pre>
          <p>
            The older command <code>git checkout fix/readme-typo</code> does the
            same thing. Commit hashes in the sample output will be different on
            your computer.
          </p>
          <div className="doc__note">
            The automatic guess works only when exactly one remote has a branch
            with that name. If, for example, both <code>origin</code> and{' '}
            <code>upstream</code> have <code>feature/shared</code>, Git stops
            with <code>fatal: 'feature/shared' matched multiple (2) remote
            tracking branches</code> and suggests the explicit form from the
            next section.
          </div>

          <h2>3. Choose the local name and upstream yourself</h2>
          <p>
            To be explicit, or to give the local branch a different name, use{' '}
            <code>-c</code> together with <code>--track</code>:
          </p>
          <pre>
            <code>{`$ git switch -c readme-work --track origin/fix/readme-typo
Switched to a new branch 'readme-work'
branch 'readme-work' set up to track 'origin/fix/readme-typo'.`}</code>
          </pre>
          <p>
            <code>-c readme-work</code> is the new local name, and{' '}
            <code>--track origin/fix/readme-typo</code> is both the starting
            point and the upstream. Without <code>-c</code>,{' '}
            <code>git switch --track origin/fix/readme-typo</code> creates a
            local branch with the same name as the remote one. The older form is{' '}
            <code>git checkout -b readme-work --track origin/fix/readme-typo</code>
            . If you already have a local branch without an upstream, switch to
            it and connect it with{' '}
            <code>git branch -u origin/fix/readme-typo</code>.
          </p>

          <h2>4. Get new commits with git pull</h2>
          <p>
            <code>git status</code> compares your branch with{' '}
            <code>origin/fix/readme-typo</code> as it was at the last fetch,
            not with GitHub right now. So after a teammate pushes a new commit,
            status still says everything is up to date:
          </p>
          <pre>
            <code>{`$ git status
On branch fix/readme-typo
Your branch is up to date with 'origin/fix/readme-typo'.`}</code>
          </pre>
          <p>
            <code>git pull</code> fetches first and then brings the new commits
            into your current branch:
          </p>
          <pre>
            <code>{`$ git pull
From github.com:your-username/hello-git
   ccaf8fc..fffb383  fix/readme-typo -> origin/fix/readme-typo
Updating ccaf8fc..fffb383
Fast-forward
 README.md | 2 ++
 1 file changed, 2 insertions(+)`}</code>
          </pre>
          <p>
            You had no new local commits, so Git simply moved your branch
            forward to GitHub's commit (a <strong>fast-forward</strong>). When
            both sides have new commits, <code>git pull</code> has to merge or
            rebase them; <Link to="/docs/git-pull-from-github">Pull from GitHub</Link>{' '}
            explains those options.
          </p>

          <h2>5. Clean up branches deleted on GitHub</h2>
          <p>
            After <code>fix/readme-typo</code> is merged and deleted on GitHub,
            a normal <code>git fetch</code> or <code>git pull</code> still keeps{' '}
            <code>origin/fix/readme-typo</code>. Add <code>--prune</code> to
            remove remote-tracking branches whose GitHub branch is gone:
          </p>
          <pre>
            <code>{`$ git fetch --prune
From github.com:your-username/hello-git
 - [deleted]         (none)     -> origin/fix/readme-typo
   3e5271f..dfbd90a  main       -> origin/main

$ git branch -vv
* fix/readme-typo fffb383 [origin/fix/readme-typo: gone] Explain how to open the site
  main            3e5271f [origin/main: behind 3] Add first version of the site`}</code>
          </pre>
          <p>
            <code>gone</code> means the upstream no longer exists; your local
            branch is untouched. Update <code>main</code> so it contains the
            merged work, then delete the local branch:
          </p>
          <pre>
            <code>{`$ git switch main
$ git pull
$ git branch -d fix/readme-typo
Deleted branch fix/readme-typo (was fffb383).`}</code>
          </pre>
          <p>
            To prune automatically on every fetch and pull, set it once:{' '}
            <code>git config --global fetch.prune true</code>.
          </p>
          <div className="doc__note">
            <code>git branch -d</code> refuses to delete a branch whose commits
            are not merged into your current branch or its upstream, which
            protects unfinished work. <code>git branch -D</code> deletes it
            anyway and can lose commits, so use it only after you have checked
            on GitHub that the work was merged. If you deleted too much, the
            branch's last commit is still listed in <code>git reflog</code>.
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
                    <code>git fetch</code>
                  </td>
                  <td>
                    Download new commits and branches as{' '}
                    <code>origin/&lt;name&gt;</code>; your files do not change
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -r</code> / <code>git branch -a</code>
                  </td>
                  <td>List remote-tracking branches / all branches</td>
                </tr>
                <tr>
                  <td>
                    <code>git switch &lt;name&gt;</code>
                  </td>
                  <td>
                    Create a local branch from <code>origin/&lt;name&gt;</code>{' '}
                    and track it
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>
                      git switch -c &lt;local&gt; --track origin/&lt;name&gt;
                    </code>
                  </td>
                  <td>Same, with an explicit local name and upstream</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -vv</code>
                  </td>
                  <td>Show each branch's upstream and ahead/behind counts</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull</code>
                  </td>
                  <td>Fetch, then bring new commits into the current branch</td>
                </tr>
                <tr>
                  <td>
                    <code>git fetch --prune</code>
                  </td>
                  <td>Remove remote-tracking branches deleted on GitHub</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-fetch"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-fetch documentation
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
                  href="https://git-scm.com/docs/git-pull"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-pull documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Branch ដែលត្រូវបានបង្កើតនៅលើ GitHub ឬដែលមិត្តរួមក្រុម push ឡើង
            មិនលេចឡើងក្នុង local repository របស់អ្នកដោយខ្លួនឯងទេ។ មេរៀននេះទាញយក
            branch <code>fix/readme-typo</code> ពីមេរៀនមុន ប្ដូរវាទៅជា local
            branch ដែលអ្នកអាចធ្វើការលើបាន រក្សាវាឱ្យទាន់សម័យ
            ហើយសម្អាតវាបន្ទាប់ពីវាត្រូវបានលុបនៅលើ GitHub។
          </p>

          <h2>1. Fetch branch ថ្មី</h2>
          <p>
            <code>git fetch</code> ទាញយក commits និង branches ថ្មីពី{' '}
            <code>origin</code> ដោយមិនប្ដូរ files ឬ branch បច្ចុប្បន្នរបស់អ្នកឡើយ៖
          </p>
          <pre>
            <code>{`$ git fetch
From github.com:your-username/hello-git
 * [new branch]      fix/readme-typo -> origin/fix/readme-typo`}</code>
          </pre>
          <p>
            បន្ទាត់ដែលមានសញ្ញាព្រួញ មានន័យថា Git បានរក្សាទុក branch របស់ GitHub
            ជា <strong>remote-tracking branch</strong> ឈ្មោះ{' '}
            <code>origin/fix/readme-typo</code>។ Remote-tracking branch
            គឺជាចំណាំសម្រាប់អានតែប៉ុណ្ណោះ៖ វាចងចាំថា branch នោះនៅត្រង់ណាលើ
            GitHub នៅពេលដែលអ្នក fetch ចុងក្រោយ។ អ្នកមិនដែល commit ទៅវាដោយផ្ទាល់ទេ។
          </p>
          <p>
            <code>git branch</code> ធម្មតាបង្ហាញតែ local branches ប៉ុណ្ណោះ។ បន្ថែម{' '}
            <code>-r</code> សម្រាប់ remote-tracking branches ឬ <code>-a</code>{' '}
            សម្រាប់ទាំងពីរ៖
          </p>
          <pre>
            <code>{`$ git branch -r
  origin/HEAD -> origin/main
  origin/fix/readme-typo
  origin/main

$ git branch -a
* main
  remotes/origin/HEAD -> origin/main
  remotes/origin/fix/readme-typo
  remotes/origin/main`}</code>
          </pre>
          <p>
            <code>origin/HEAD</code> ចង្អុលទៅ default branch របស់ GitHub។ Local
            branch តែមួយគត់របស់អ្នកនៅតែជា <code>main</code>។
          </p>

          <h2>2. Switch ទៅ branch នោះ</h2>
          <p>
            ដើម្បីធ្វើការលើ <code>fix/readme-typo</code> សូម switch
            ទៅវាតាមឈ្មោះ៖
          </p>
          <pre>
            <code>{`$ git switch fix/readme-typo
Switched to a new branch 'fix/readme-typo'
branch 'fix/readme-typo' set up to track 'origin/fix/readme-typo'.`}</code>
          </pre>
          <p>
            មិនទាន់មាន local branch ដែលមានឈ្មោះនោះទេ ដូច្នេះ Git
            រក remote-tracking branch ឈ្មោះ <code>fix/readme-typo</code>{' '}
            ហើយរកឃើញតែមួយគត់ (<code>origin/fix/readme-typo</code>)
            រួចបង្កើត local branch ពីវា។ វាក៏កំណត់ remote branch នោះជា{' '}
            <strong>upstream</strong> ផងដែរ ដូច្នេះ <code>git status</code>,{' '}
            <code>git pull</code> និង <code>git push</code> ដឹងថាត្រូវប្រៀបធៀបជាមួយ
            អ្វី។ <code>git branch -vv</code> បង្ហាញ upstream ក្នុងវង់ក្រចក៖
          </p>
          <pre>
            <code>{`$ git branch -vv
* fix/readme-typo ccaf8fc [origin/fix/readme-typo] Fix wording in README
  main            3e5271f [origin/main] Add first version of the site`}</code>
          </pre>
          <p>
            Command ចាស់ <code>git checkout fix/readme-typo</code>{' '}
            ធ្វើដូចគ្នាដែរ។ Commit hashes ក្នុងលទ្ធផលគំរូនឹងខុសគ្នានៅលើកុំព្យូទ័រ
            របស់អ្នក។
          </p>
          <div className="doc__note">
            ការទាយស្វ័យប្រវត្តិនេះដំណើរការតែពេលដែលមាន remote តែមួយប៉ុណ្ណោះ
            ដែលមាន branch ឈ្មោះនោះ។ ឧទាហរណ៍ បើទាំង <code>origin</code> និង{' '}
            <code>upstream</code> សុទ្ធតែមាន <code>feature/shared</code> Git
            នឹងឈប់ដោយសារ <code>fatal: 'feature/shared' matched multiple (2)
            remote tracking branches</code> ហើយណែនាំឱ្យប្រើទម្រង់ច្បាស់លាស់
            ក្នុងផ្នែកបន្ទាប់។
          </div>

          <h2>3. ជ្រើសឈ្មោះ local និង upstream ដោយខ្លួនឯង</h2>
          <p>
            ដើម្បីសរសេរឱ្យច្បាស់ ឬដើម្បីដាក់ឈ្មោះ local branch ខុសពី remote
            សូមប្រើ <code>-c</code> រួមជាមួយ <code>--track</code>៖
          </p>
          <pre>
            <code>{`$ git switch -c readme-work --track origin/fix/readme-typo
Switched to a new branch 'readme-work'
branch 'readme-work' set up to track 'origin/fix/readme-typo'.`}</code>
          </pre>
          <p>
            <code>-c readme-work</code> គឺជាឈ្មោះ local ថ្មី ហើយ{' '}
            <code>--track origin/fix/readme-typo</code> គឺជាទាំងចំណុចចាប់ផ្ដើម
            និង upstream។ បើគ្មាន <code>-c</code>{' '}
            <code>git switch --track origin/fix/readme-typo</code> បង្កើត local
            branch ដែលមានឈ្មោះដូច remote branch។ ទម្រង់ចាស់គឺ{' '}
            <code>git checkout -b readme-work --track origin/fix/readme-typo</code>
            ។ បើអ្នកមាន local branch រួចហើយ ប៉ុន្តែគ្មាន upstream សូម switch
            ទៅវា ហើយភ្ជាប់វាដោយ{' '}
            <code>git branch -u origin/fix/readme-typo</code>។
          </p>

          <h2>4. ទាញ commits ថ្មីដោយ git pull</h2>
          <p>
            <code>git status</code> ប្រៀបធៀប branch របស់អ្នកជាមួយ{' '}
            <code>origin/fix/readme-typo</code> តាមស្ថានភាពនៅពេល fetch ចុងក្រោយ
            មិនមែនជាមួយ GitHub នាពេលបច្ចុប្បន្នទេ។ ដូច្នេះ បន្ទាប់ពីមិត្តរួមក្រុម
            push commit ថ្មី status នៅតែនិយាយថាអ្វីៗទាន់សម័យ៖
          </p>
          <pre>
            <code>{`$ git status
On branch fix/readme-typo
Your branch is up to date with 'origin/fix/readme-typo'.`}</code>
          </pre>
          <p>
            <code>git pull</code> fetch ជាមុនសិន រួចនាំ commits ថ្មីចូល branch
            បច្ចុប្បន្នរបស់អ្នក៖
          </p>
          <pre>
            <code>{`$ git pull
From github.com:your-username/hello-git
   ccaf8fc..fffb383  fix/readme-typo -> origin/fix/readme-typo
Updating ccaf8fc..fffb383
Fast-forward
 README.md | 2 ++
 1 file changed, 2 insertions(+)`}</code>
          </pre>
          <p>
            អ្នកគ្មាន local commits ថ្មីទេ ដូច្នេះ Git គ្រាន់តែរំកិល branch
            របស់អ្នកទៅមុខដល់ commit របស់ GitHub (ហៅថា{' '}
            <strong>fast-forward</strong>)។ ពេលដែលភាគីទាំងពីរមាន commits ថ្មី{' '}
            <code>git pull</code> ត្រូវ merge ឬ rebase វា ហើយមេរៀន{' '}
            <Link to="/docs/git-pull-from-github">Pull from GitHub</Link>{' '}
            ពន្យល់ពីជម្រើសទាំងនោះ។
          </p>

          <h2>5. សម្អាត branches ដែលត្រូវបានលុបនៅលើ GitHub</h2>
          <p>
            បន្ទាប់ពី <code>fix/readme-typo</code> ត្រូវបាន merge ហើយលុបនៅលើ
            GitHub <code>git fetch</code> ឬ <code>git pull</code> ធម្មតានៅតែរក្សា{' '}
            <code>origin/fix/readme-typo</code> ទុក។ បន្ថែម <code>--prune</code>{' '}
            ដើម្បីលុប remote-tracking branches ដែល branch លើ GitHub
            របស់វាលែងមានហើយ៖
          </p>
          <pre>
            <code>{`$ git fetch --prune
From github.com:your-username/hello-git
 - [deleted]         (none)     -> origin/fix/readme-typo
   3e5271f..dfbd90a  main       -> origin/main

$ git branch -vv
* fix/readme-typo fffb383 [origin/fix/readme-typo: gone] Explain how to open the site
  main            3e5271f [origin/main: behind 3] Add first version of the site`}</code>
          </pre>
          <p>
            <code>gone</code> មានន័យថា upstream លែងមានទៀតហើយ ប៉ុន្តែ local
            branch របស់អ្នកមិនត្រូវបានប៉ះពាល់ទេ។ Update <code>main</code>{' '}
            ដើម្បីឱ្យវាមានការងារដែលបាន merge រួចលុប local branch៖
          </p>
          <pre>
            <code>{`$ git switch main
$ git pull
$ git branch -d fix/readme-typo
Deleted branch fix/readme-typo (was fffb383).`}</code>
          </pre>
          <p>
            ដើម្បី prune ដោយស្វ័យប្រវត្តិរាល់ពេល fetch និង pull សូមកំណត់វាម្ដង៖{' '}
            <code>git config --global fetch.prune true</code>។
          </p>
          <div className="doc__note">
            <code>git branch -d</code> បដិសេធមិនលុប branch ដែល commits
            របស់វាមិនទាន់ត្រូវបាន merge ចូល branch បច្ចុប្បន្ន ឬ upstream របស់វា
            ដែលជួយការពារការងារដែលមិនទាន់ចប់។ <code>git branch -D</code>{' '}
            លុបវាដោយបង្ខំ ហើយអាចធ្វើឱ្យបាត់ commits ដូច្នេះប្រើវាតែបន្ទាប់ពីអ្នក
            ពិនិត្យលើ GitHub ឃើញថាការងារត្រូវបាន merge ហើយប៉ុណ្ណោះ។ បើអ្នកលុបច្រើនពេក
            commit ចុងក្រោយរបស់ branch នោះនៅតែមានក្នុង <code>git reflog</code>។
          </div>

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
                    <code>git fetch</code>
                  </td>
                  <td>
                    ទាញយក commits និង branches ថ្មីជា{' '}
                    <code>origin/&lt;name&gt;</code>; files របស់អ្នកមិនប្ដូរទេ
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -r</code> / <code>git branch -a</code>
                  </td>
                  <td>បង្ហាញ remote-tracking branches / branches ទាំងអស់</td>
                </tr>
                <tr>
                  <td>
                    <code>git switch &lt;name&gt;</code>
                  </td>
                  <td>
                    បង្កើត local branch ពី <code>origin/&lt;name&gt;</code>{' '}
                    ហើយ track វា
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>
                      git switch -c &lt;local&gt; --track origin/&lt;name&gt;
                    </code>
                  </td>
                  <td>ដូចគ្នា ប៉ុន្តែកំណត់ឈ្មោះ local និង upstream ឱ្យច្បាស់</td>
                </tr>
                <tr>
                  <td>
                    <code>git branch -vv</code>
                  </td>
                  <td>បង្ហាញ upstream និងចំនួន ahead/behind នៃ branch នីមួយៗ</td>
                </tr>
                <tr>
                  <td>
                    <code>git pull</code>
                  </td>
                  <td>Fetch រួចនាំ commits ថ្មីចូល branch បច្ចុប្បន្ន</td>
                </tr>
                <tr>
                  <td>
                    <code>git fetch --prune</code>
                  </td>
                  <td>លុប remote-tracking branches ដែលត្រូវបានលុបនៅលើ GitHub</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-fetch"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-fetch documentation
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
                  href="https://git-scm.com/docs/git-pull"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-pull documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-27',
    slug: 'git-push-branch-to-github',
    title: { en: 'Push Branch to GitHub', km: 'Push Branch ទៅ GitHub' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A branch you create on your computer stays private until you push
            it. This lesson publishes <code>feature/contact-page</code> to
            GitHub, connects it to its remote branch so later pushes are one
            short command, and shows how to delete a branch on GitHub from the
            terminal.
          </p>

          <h2>1. Create a branch and commit</h2>
          <pre>
            <code>{`git switch main
git pull
git switch -c feature/contact-page`}</code>
          </pre>
          <p>
            Starting from an up-to-date <code>main</code> means the branch
            begins with everyone's latest work. Now add a contact page,{' '}
            <code>contact.html</code>:
          </p>
          <pre>
            <code>{`<!DOCTYPE html>
<html>
<head>
  <title>Contact</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Contact us</h1>
  <p>Email: you@example.com</p>
</body>
</html>`}</code>
          </pre>
          <p>Stage and commit it as usual:</p>
          <pre>
            <code>{`$ git add contact.html
$ git commit -m "Add contact page"
[feature/contact-page 625a353] Add contact page
 1 file changed, 11 insertions(+)
 create mode 100644 contact.html`}</code>
          </pre>
          <p>
            The commit exists only in your local repository. GitHub does not
            know the branch exists yet. (Hashes in the sample output will be
            different for you.)
          </p>

          <h2>2. Push the branch with -u</h2>
          <p>
            Push the branch to <code>origin</code> under the same name. The{' '}
            <code>-u</code> option (long form <code>--set-upstream</code>) also
            records <code>origin/feature/contact-page</code> as the branch's
            upstream:
          </p>
          <pre>
            <code>{`$ git push -u origin feature/contact-page
Enumerating objects: 4, done.
Counting objects: 100% (4/4), done.
Compressing objects: 100% (3/3), done.
Writing objects: 100% (3/3), 474 bytes | 474.00 KiB/s, done.
Total 3 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
To github.com:your-username/hello-git.git
 * [new branch]      feature/contact-page -> feature/contact-page
branch 'feature/contact-page' set up to track 'origin/feature/contact-page'.`}</code>
          </pre>
          <ul>
            <li>
              The first lines are progress: Git packs the new commit and its
              files and sends them.
            </li>
            <li>
              <code>To github.com:your-username/hello-git.git</code> is the
              remote you pushed to.
            </li>
            <li>
              <code>* [new branch]</code> means the push created a new branch on
              GitHub; the names on either side of the arrow are the local branch
              and the branch on GitHub.
            </li>
            <li>The last line confirms that the upstream is now set.</li>
          </ul>
          <p>
            When the remote is GitHub you also see a few lines that start with{' '}
            <code>remote:</code>. GitHub sends them, not Git, so they do not
            appear with other servers. For a new branch they include{' '}
            <em>
              Create a pull request for 'feature/contact-page' on GitHub by
              visiting:
            </em>{' '}
            followed by a link such as{' '}
            <code>
              https://github.com/your-username/hello-git/pull/new/feature/contact-page
            </code>
            . Open that link to start a pull request for the branch. The
            repository page on GitHub also shows a{' '}
            <strong>Compare &amp; pull request</strong> banner for recently
            pushed branches.
          </p>

          <h3>Without -u</h3>
          <p>
            A new branch has no upstream yet, so a plain <code>git push</code>{' '}
            does not know where to send it. Git stops and tells you what to run:
          </p>
          <pre>
            <code>{`$ git push
fatal: The current branch feature/contact-page has no upstream branch.
To push the current branch and set the remote as upstream, use

    git push --set-upstream origin feature/contact-page

To have this happen automatically for branches without a tracking
upstream, see 'push.autoSetupRemote' in 'git help config'.`}</code>
          </pre>
          <p>
            You only need <code>-u</code> once per branch.
          </p>

          <h2>3. Push more commits</h2>
          <p>
            Keep working on the branch. After another commit,{' '}
            <code>git status</code> tells you GitHub is one commit behind, and
            a plain <code>git push</code> is enough because the upstream is set:
          </p>
          <pre>
            <code>{`# edit contact.html, then:
git commit -am "Add reply time to contact page"`}</code>
          </pre>
          <pre>
            <code>{`$ git status
On branch feature/contact-page
Your branch is ahead of 'origin/feature/contact-page' by 1 commit.
  (use "git push" to publish your local commits)

$ git push
To github.com:your-username/hello-git.git
   625a353..af9192b  feature/contact-page -> feature/contact-page`}</code>
          </pre>
          <p>
            <code>625a353..af9192b</code> shows that the branch on GitHub moved
            from the old commit to the new one. If a pull request is already
            open for the branch, it updates automatically with the new commit.
          </p>

          <h2>4. Set up the upstream automatically</h2>
          <p>
            If you often forget <code>-u</code>, Git 2.37 and newer can do it
            for you. Turn it on once:
          </p>
          <pre>
            <code>{`git config --global push.autoSetupRemote true`}</code>
          </pre>
          <p>
            From then on, a plain <code>git push</code> on a branch without an
            upstream pushes it to a branch with the same name on{' '}
            <code>origin</code> and sets the upstream:
          </p>
          <pre>
            <code>{`git switch main
git switch -c fix/readme-typo
# edit README.md, then:
git commit -am "Mention GitHub in README"`}</code>
          </pre>
          <pre>
            <code>{`$ git push
To github.com:your-username/hello-git.git
 * [new branch]      fix/readme-typo -> fix/readme-typo
branch 'fix/readme-typo' set up to track 'origin/fix/readme-typo'.`}</code>
          </pre>
          <p>
            This works with Git's default <code>push.default</code> setting (
            <code>simple</code>). Check your version with{' '}
            <code>git --version</code>; older versions ignore the setting and
            still ask for <code>-u</code>.
          </p>

          <h2>5. Delete a branch on GitHub from the terminal</h2>
          <p>
            When a branch is no longer needed on GitHub, for example after its
            pull request is merged, delete it from the terminal:
          </p>
          <pre>
            <code>{`$ git push origin --delete fix/readme-typo
To github.com:your-username/hello-git.git
 - [deleted]         fix/readme-typo`}</code>
          </pre>
          <p>
            This removes the branch on GitHub only. Your local branch stays,
            and <code>git branch -vv</code> now shows its upstream as{' '}
            <code>gone</code>:
          </p>
          <pre>
            <code>{`$ git branch -vv
  feature/contact-page af9192b [origin/feature/contact-page] Add reply time to contact page
* fix/readme-typo      b03cb50 [origin/fix/readme-typo: gone] Mention GitHub in README
  main                 3e5271f [origin/main] Add first version of the site`}</code>
          </pre>
          <p>
            Delete the local branch with <code>git branch -d</code> once you
            are done with it. You may also see the older syntax{' '}
            <code>git push origin :fix/readme-typo</code> (push "nothing" to the
            branch), which does the same thing.
          </p>
          <div className="doc__note">
            Deleting a remote branch affects everyone: GitHub closes any open
            pull request from that branch, and teammates who track it lose
            their upstream. Make sure the work is merged or no longer needed
            first. If you deleted it by mistake and still have the local branch,{' '}
            <code>git push -u origin fix/readme-typo</code> puts it back. GitHub
            refuses to delete the default branch.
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
                    <code>git switch -c feature/contact-page</code>
                  </td>
                  <td>Create a local branch and switch to it</td>
                </tr>
                <tr>
                  <td>
                    <code>git push -u origin feature/contact-page</code>
                  </td>
                  <td>Publish the branch on GitHub and set its upstream</td>
                </tr>
                <tr>
                  <td>
                    <code>git push</code>
                  </td>
                  <td>Send new commits to the branch's upstream</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global push.autoSetupRemote true</code>
                  </td>
                  <td>
                    Let plain <code>git push</code> create the remote branch and
                    upstream (Git 2.37+)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin --delete &lt;branch&gt;</code>
                  </td>
                  <td>Delete a branch on GitHub (the local branch stays)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-push"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-push documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-config"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-config documentation (push.autoSetupRemote)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Branch ដែលអ្នកបង្កើតនៅលើកុំព្យូទ័រ នៅតែជារបស់ឯកជន រហូតដល់អ្នក push
            វា។ មេរៀននេះបង្ហោះ <code>feature/contact-page</code> ទៅ GitHub
            ភ្ជាប់វាជាមួយ remote branch របស់វា ដើម្បីឱ្យការ push លើកក្រោយៗ
            នៅសល់តែ command ខ្លីមួយ ហើយបង្ហាញពីរបៀបលុប branch នៅលើ GitHub
            ពី terminal។
          </p>

          <h2>1. បង្កើត branch ហើយ commit</h2>
          <pre>
            <code>{`git switch main
git pull
git switch -c feature/contact-page`}</code>
          </pre>
          <p>
            ការចាប់ផ្ដើមពី <code>main</code> ដែលទាន់សម័យ មានន័យថា branch
            ចាប់ផ្ដើមជាមួយការងារថ្មីបំផុតរបស់អ្នករាល់គ្នា។ ឥឡូវបន្ថែមទំព័រទំនាក់ទំនង{' '}
            <code>contact.html</code>៖
          </p>
          <pre>
            <code>{`<!DOCTYPE html>
<html>
<head>
  <title>Contact</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Contact us</h1>
  <p>Email: you@example.com</p>
</body>
</html>`}</code>
          </pre>
          <p>Stage ហើយ commit វាដូចធម្មតា៖</p>
          <pre>
            <code>{`$ git add contact.html
$ git commit -m "Add contact page"
[feature/contact-page 625a353] Add contact page
 1 file changed, 11 insertions(+)
 create mode 100644 contact.html`}</code>
          </pre>
          <p>
            Commit នេះមានតែនៅក្នុង local repository របស់អ្នកប៉ុណ្ណោះ។ GitHub
            មិនទាន់ដឹងថា branch នេះមានទេ។ (Hashes ក្នុងលទ្ធផលគំរូនឹងខុសពីរបស់អ្នក។)
          </p>

          <h2>2. Push branch ជាមួយ -u</h2>
          <p>
            Push branch ទៅ <code>origin</code> ក្រោមឈ្មោះដដែល។ Option{' '}
            <code>-u</code> (ទម្រង់វែង <code>--set-upstream</code>)
            ក៏កត់ត្រា <code>origin/feature/contact-page</code> ជា upstream
            របស់ branch ផងដែរ៖
          </p>
          <pre>
            <code>{`$ git push -u origin feature/contact-page
Enumerating objects: 4, done.
Counting objects: 100% (4/4), done.
Compressing objects: 100% (3/3), done.
Writing objects: 100% (3/3), 474 bytes | 474.00 KiB/s, done.
Total 3 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
To github.com:your-username/hello-git.git
 * [new branch]      feature/contact-page -> feature/contact-page
branch 'feature/contact-page' set up to track 'origin/feature/contact-page'.`}</code>
          </pre>
          <ul>
            <li>
              បន្ទាត់ដំបូងៗជាដំណើរការ (progress)៖ Git វេចខ្ចប់ commit ថ្មី
              និង files របស់វា រួចផ្ញើទៅ។
            </li>
            <li>
              <code>To github.com:your-username/hello-git.git</code> គឺជា remote
              ដែលអ្នកបាន push ទៅ។
            </li>
            <li>
              <code>* [new branch]</code> មានន័យថាការ push បានបង្កើត branch
              ថ្មីនៅលើ GitHub។ ឈ្មោះនៅសងខាងសញ្ញាព្រួញ គឺ local branch និង branch
              នៅលើ GitHub។
            </li>
            <li>បន្ទាត់ចុងក្រោយបញ្ជាក់ថា upstream ត្រូវបានកំណត់ហើយ។</li>
          </ul>
          <p>
            ពេល remote ជា GitHub អ្នកក៏ឃើញបន្ទាត់ខ្លះដែលចាប់ផ្ដើមដោយ{' '}
            <code>remote:</code> ដែរ។ GitHub ជាអ្នកផ្ញើវា មិនមែន Git ទេ ដូច្នេះវា
            មិនលេចឡើងជាមួយ server ផ្សេងទេ។ សម្រាប់ branch ថ្មី វារួមមានឃ្លា{' '}
            <em>
              Create a pull request for 'feature/contact-page' on GitHub by
              visiting:
            </em>{' '}
            បន្តដោយតំណមួយ ដូចជា{' '}
            <code>
              https://github.com/your-username/hello-git/pull/new/feature/contact-page
            </code>
            ។ បើកតំណនោះដើម្បីចាប់ផ្ដើម pull request សម្រាប់ branch នេះ។
            ទំព័រ repository នៅលើ GitHub ក៏បង្ហាញផ្ទាំង{' '}
            <strong>Compare &amp; pull request</strong> សម្រាប់ branches
            ដែលទើបនឹង push ដែរ។
          </p>

          <h3>បើគ្មាន -u</h3>
          <p>
            Branch ថ្មីមិនទាន់មាន upstream ទេ ដូច្នេះ <code>git push</code>{' '}
            ធម្មតាមិនដឹងថាត្រូវផ្ញើទៅណា។ Git ឈប់ ហើយប្រាប់អ្នកថាត្រូវរត់អ្វី៖
          </p>
          <pre>
            <code>{`$ git push
fatal: The current branch feature/contact-page has no upstream branch.
To push the current branch and set the remote as upstream, use

    git push --set-upstream origin feature/contact-page

To have this happen automatically for branches without a tracking
upstream, see 'push.autoSetupRemote' in 'git help config'.`}</code>
          </pre>
          <p>
            អ្នកត្រូវការ <code>-u</code> តែម្ដងប៉ុណ្ណោះសម្រាប់ branch នីមួយៗ។
          </p>

          <h2>3. Push commits បន្ថែម</h2>
          <p>
            បន្តធ្វើការលើ branch។ បន្ទាប់ពី commit មួយទៀត{' '}
            <code>git status</code> ប្រាប់ថា GitHub នៅក្រោយមួយ commit ហើយ{' '}
            <code>git push</code> ធម្មតាគឺគ្រប់គ្រាន់ ព្រោះ upstream ត្រូវបានកំណត់រួច៖
          </p>
          <pre>
            <code>{`# edit contact.html, then:
git commit -am "Add reply time to contact page"`}</code>
          </pre>
          <pre>
            <code>{`$ git status
On branch feature/contact-page
Your branch is ahead of 'origin/feature/contact-page' by 1 commit.
  (use "git push" to publish your local commits)

$ git push
To github.com:your-username/hello-git.git
   625a353..af9192b  feature/contact-page -> feature/contact-page`}</code>
          </pre>
          <p>
            <code>625a353..af9192b</code> បង្ហាញថា branch នៅលើ GitHub
            បានរំកិលពី commit ចាស់ទៅ commit ថ្មី។ បើមាន pull request
            បើករួចសម្រាប់ branch នេះ វានឹង update ដោយស្វ័យប្រវត្តិជាមួយ commit ថ្មី។
          </p>

          <h2>4. កំណត់ upstream ដោយស្វ័យប្រវត្តិ</h2>
          <p>
            បើអ្នកតែងតែភ្លេច <code>-u</code> Git 2.37 និងថ្មីជាងនេះអាចធ្វើវាជំនួស
            អ្នកបាន។ បើកវាម្ដង៖
          </p>
          <pre>
            <code>{`git config --global push.autoSetupRemote true`}</code>
          </pre>
          <p>
            ចាប់ពីពេលនោះ <code>git push</code> ធម្មតាលើ branch ដែលគ្មាន upstream
            នឹង push វាទៅ branch ដែលមានឈ្មោះដូចគ្នានៅលើ <code>origin</code>{' '}
            ហើយកំណត់ upstream ឱ្យ៖
          </p>
          <pre>
            <code>{`git switch main
git switch -c fix/readme-typo
# edit README.md, then:
git commit -am "Mention GitHub in README"`}</code>
          </pre>
          <pre>
            <code>{`$ git push
To github.com:your-username/hello-git.git
 * [new branch]      fix/readme-typo -> fix/readme-typo
branch 'fix/readme-typo' set up to track 'origin/fix/readme-typo'.`}</code>
          </pre>
          <p>
            វាដំណើរការជាមួយការកំណត់ <code>push.default</code> លំនាំដើមរបស់ Git (
            <code>simple</code>)។ ពិនិត្យកំណែរបស់អ្នកដោយ{' '}
            <code>git --version</code>។ កំណែចាស់ៗមិនអើពើនឹងការកំណត់នេះទេ
            ហើយនៅតែសុំ <code>-u</code>។
          </p>

          <h2>5. លុប branch នៅលើ GitHub ពី terminal</h2>
          <p>
            ពេល branch មួយលែងត្រូវការនៅលើ GitHub ទៀត ឧទាហរណ៍បន្ទាប់ពី pull request
            របស់វាត្រូវបាន merge សូមលុបវាពី terminal៖
          </p>
          <pre>
            <code>{`$ git push origin --delete fix/readme-typo
To github.com:your-username/hello-git.git
 - [deleted]         fix/readme-typo`}</code>
          </pre>
          <p>
            វាលុប branch តែនៅលើ GitHub ប៉ុណ្ណោះ។ Local branch របស់អ្នកនៅដដែល
            ហើយ <code>git branch -vv</code> ឥឡូវបង្ហាញ upstream របស់វាថា{' '}
            <code>gone</code>៖
          </p>
          <pre>
            <code>{`$ git branch -vv
  feature/contact-page af9192b [origin/feature/contact-page] Add reply time to contact page
* fix/readme-typo      b03cb50 [origin/fix/readme-typo: gone] Mention GitHub in README
  main                 3e5271f [origin/main] Add first version of the site`}</code>
          </pre>
          <p>
            លុប local branch ដោយ <code>git branch -d</code>{' '}
            នៅពេលអ្នកលែងត្រូវការវា។ អ្នកប្រហែលជាឃើញទម្រង់ចាស់{' '}
            <code>git push origin :fix/readme-typo</code> (push &ldquo;គ្មានអ្វី&rdquo;
            ទៅ branch នោះ) ដែលធ្វើដូចគ្នាដែរ។
          </p>
          <div className="doc__note">
            ការលុប remote branch ប៉ះពាល់ដល់អ្នករាល់គ្នា៖ GitHub បិទ pull request
            ណាដែលកំពុងបើកពី branch នោះ ហើយមិត្តរួមក្រុមដែល track វានឹងបាត់
            upstream។ សូមប្រាកដជាមុនថាការងារត្រូវបាន merge ឬលែងត្រូវការហើយ។
            បើអ្នកលុបដោយច្រឡំ ហើយនៅមាន local branch{' '}
            <code>git push -u origin fix/readme-typo</code> នឹងដាក់វាត្រឡប់មកវិញ។
            GitHub បដិសេធមិនឱ្យលុប default branch ទេ។
          </div>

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
                    <code>git switch -c feature/contact-page</code>
                  </td>
                  <td>បង្កើត local branch ហើយ switch ទៅវា</td>
                </tr>
                <tr>
                  <td>
                    <code>git push -u origin feature/contact-page</code>
                  </td>
                  <td>បង្ហោះ branch ទៅ GitHub ហើយកំណត់ upstream របស់វា</td>
                </tr>
                <tr>
                  <td>
                    <code>git push</code>
                  </td>
                  <td>ផ្ញើ commits ថ្មីទៅ upstream របស់ branch</td>
                </tr>
                <tr>
                  <td>
                    <code>git config --global push.autoSetupRemote true</code>
                  </td>
                  <td>
                    ឱ្យ <code>git push</code> ធម្មតាបង្កើត remote branch និង
                    upstream ដោយខ្លួនឯង (Git 2.37+)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git push origin --delete &lt;branch&gt;</code>
                  </td>
                  <td>លុប branch នៅលើ GitHub (local branch នៅដដែល)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/docs/git-push"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-push documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-config"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-config documentation (push.autoSetupRemote)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-28',
    slug: 'github-flow',
    title: { en: 'GitHub Flow', km: 'GitHub Flow' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            GitHub Flow is a simple, branch-based way for a team to ship
            changes: every change goes through a short-lived branch and a pull
            request, and <code>main</code> stays ready to deploy at all times.
            This lesson explains the steps, compares GitHub Flow with Git Flow,
            and walks through one complete change to <code>hello-git</code>.
          </p>

          <h2>1. One rule: main is always deployable</h2>
          <p>
            GitHub Flow has only one long-lived branch, <code>main</code>.
            Whatever is on <code>main</code> has been reviewed and tested and
            could go live right now. Nobody commits unfinished work directly to{' '}
            <code>main</code>; all work happens on branches that live for hours
            or days, not months.
          </p>
          <p>
            Because <code>main</code> is always in a good state, anyone can
            start a new branch from it with confidence, and a release is simply
            &ldquo;deploy what is on <code>main</code>&rdquo;. If{' '}
            <code>main</code> ever breaks, fixing it comes before any new work.
          </p>
          <div className="doc__note">
            Do not rely on memory to keep the rule. Protect <code>main</code>{' '}
            with a rule that requires a pull request and passing status checks,
            as described in{' '}
            <Link to="/docs/github-branch">GitHub Branch</Link>.
          </div>

          <h2>2. The steps</h2>
          <ol>
            <li>
              <strong>Create a branch from main.</strong> Give it a descriptive
              name such as <code>feature/about-page</code> or{' '}
              <code>fix/readme-typo</code>, so everyone can see what is in
              progress.
            </li>
            <li>
              <strong>Make commits.</strong> Commit small, logical steps with
              clear messages, and push the branch regularly. Pushing backs up
              your work and lets others see it.
            </li>
            <li>
              <strong>Open a pull request.</strong> A pull request asks to merge
              your branch into <code>main</code>. Describe what changed and why.
              You can open it early, even as a draft, to get feedback sooner.
            </li>
            <li>
              <strong>Review and discuss.</strong> Teammates comment on lines,
              ask questions, and approve or request changes. You answer by
              pushing more commits to the same branch; the pull request updates
              by itself.
            </li>
            <li>
              <strong>Let the checks pass.</strong> Automated checks such as
              tests, linters and builds run on every push to the pull request.
              Merge only when they are green.
            </li>
            <li>
              <strong>Merge.</strong> Click the merge button on GitHub.{' '}
              <code>main</code> now contains your change and can be deployed;
              many teams deploy automatically on every merge.
            </li>
            <li>
              <strong>Delete the branch.</strong> Its work lives on in{' '}
              <code>main</code>, and deleting the branch keeps the branch list
              clean.
            </li>
          </ol>

          <h2>3. GitHub Flow vs Git Flow</h2>
          <p>
            Git Flow is an older, more formal model built around planned
            releases. The main differences:
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Aspect</th>
                  <th>GitHub Flow</th>
                  <th>Git Flow</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Long-lived branches</td>
                  <td>
                    <code>main</code> only
                  </td>
                  <td>
                    <code>main</code> (released code) and <code>develop</code>{' '}
                    (work being integrated)
                  </td>
                </tr>
                <tr>
                  <td>Short-lived branches</td>
                  <td>
                    One per feature or fix, created from <code>main</code>
                  </td>
                  <td>
                    <code>feature/*</code> from <code>develop</code>, plus{' '}
                    <code>release/*</code> and <code>hotfix/*</code> branches
                  </td>
                </tr>
                <tr>
                  <td>Releases</td>
                  <td>
                    Deploy from <code>main</code>, often many times a day
                  </td>
                  <td>
                    Prepared on a release branch, then merged into{' '}
                    <code>main</code> and tagged
                  </td>
                </tr>
                <tr>
                  <td>Best for</td>
                  <td>Websites and apps that are deployed continuously</td>
                  <td>
                    Software with numbered versions, or several versions that
                    must be supported at once
                  </td>
                </tr>
                <tr>
                  <td>Complexity</td>
                  <td>Low: one rule and a few steps</td>
                  <td>Higher: more branch types and more merges</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            For a website like <code>hello-git</code>, and for most teams that
            deploy often, GitHub Flow is enough. Git Flow can make sense when
            you maintain several released versions at the same time. See{' '}
            <Link to="/docs/git-workflow">Git Workflow</Link> for more ways to
            organise branches.
          </p>

          <h2>4. A complete example</h2>
          <p>
            Here is one change, adding an about page, from start to finish.
            Comment lines marked <code>On GitHub</code> are steps you do in the
            browser.
          </p>
          <pre>
            <code>{`# 1. Start from an up-to-date main
git switch main
git pull

# 2. Create a branch
git switch -c feature/about-page

# 3. Commit (after creating about.html)
git add about.html
git commit -m "Add about page"

# 4. Push the branch
git push -u origin feature/about-page

# 5. On GitHub: open a pull request from feature/about-page into main
# 6. On GitHub: teammates review; push more commits if they ask for changes
# 7. On GitHub: when the checks pass, click "Merge pull request"
# 8. On GitHub: click "Delete branch"

# 9. Back on your computer: update main and clean up
git switch main
git pull
git branch -d feature/about-page
git fetch --prune`}</code>
          </pre>
          <p>The commands in step 9 print output like this:</p>
          <pre>
            <code>{`$ git switch main
Switched to branch 'main'
Your branch is up to date with 'origin/main'.

$ git pull
From github.com:your-username/hello-git
   3e5271f..8479e9f  main       -> origin/main
Updating 3e5271f..8479e9f
Fast-forward
 about.html | 10 ++++++++++
 1 file changed, 10 insertions(+)
 create mode 100644 about.html

$ git branch -d feature/about-page
Deleted branch feature/about-page (was 5a3a652).

$ git fetch --prune
From github.com:your-username/hello-git
 - [deleted]         (none)     -> origin/feature/about-page`}</code>
          </pre>
          <p>
            <code>git switch main</code> says &ldquo;up to date&rdquo; even
            though GitHub already has the merge, because Git only knows what the
            last fetch saw. <code>git pull</code> then downloads the merge. The
            history now looks like this:
          </p>
          <pre>
            <code>{`$ git log --oneline --graph
*   8479e9f (HEAD -> main, origin/main, origin/HEAD) Merge pull request #2 from your-username/feature/about-page
|\\
| * 5a3a652 Add about page
|/
* 3e5271f Add first version of the site`}</code>
          </pre>
          <p>
            GitHub created the merge commit when you clicked the button. If the
            repository uses squash or rebase merging instead, the history looks
            different and <code>git branch -d</code> may refuse to delete the
            branch; <Link to="/docs/github-send-pull-request">
              GitHub Send Pull Request
            </Link>{' '}
            explains why.
          </p>

          <h2>5. Tips for a smooth flow</h2>
          <ul>
            <li>
              <strong>Keep branches small.</strong> A pull request that changes
              one thing is reviewed faster and causes fewer conflicts.
            </li>
            <li>
              <strong>Bring in new work from main.</strong> If{' '}
              <code>main</code> moves while you work, run{' '}
              <code>git fetch</code> and then <code>git merge origin/main</code>{' '}
              on your branch (or rebase, if your team prefers; see{' '}
              <Link to="/docs/git-rebase">Git Rebase</Link>).
            </li>
            <li>
              <strong>Write for the reviewer.</strong> Say what changed, why,
              and how to test it.
            </li>
            <li>
              <strong>Automate the checks.</strong> Let tests and deployments
              run on every push, so &ldquo;main is deployable&rdquo; is checked
              by machines (see <Link to="/docs/git-ci-cd">Git CI/CD</Link>).
            </li>
            <li>
              <strong>Undo safely.</strong> If a merge breaks{' '}
              <code>main</code>, revert it with a new commit (
              <Link to="/docs/git-revert">Git Revert</Link>) instead of
              rewriting shared history.
            </li>
          </ul>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Step</th>
                  <th>On your computer</th>
                  <th>On GitHub</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Branch</td>
                  <td>
                    <code>git switch main</code>, <code>git pull</code>,{' '}
                    <code>git switch -c feature/about-page</code>
                  </td>
                  <td>(or create it with the branch selector)</td>
                </tr>
                <tr>
                  <td>Commit and push</td>
                  <td>
                    <code>git commit</code>,{' '}
                    <code>git push -u origin feature/about-page</code>
                  </td>
                  <td>The branch appears on GitHub</td>
                </tr>
                <tr>
                  <td>Pull request, review, checks</td>
                  <td>Push more commits to answer review comments</td>
                  <td>Open the pull request, discuss, wait for green checks</td>
                </tr>
                <tr>
                  <td>Merge and delete</td>
                  <td>
                    <code>git switch main</code>, <code>git pull</code>,{' '}
                    <code>git branch -d</code>, <code>git fetch --prune</code>
                  </td>
                  <td>
                    <strong>Merge pull request</strong>, then{' '}
                    <strong>Delete branch</strong>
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
                  href="https://docs.github.com/en/get-started"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Get started (includes GitHub flow)
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/pull-requests"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Pull requests
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git book (Branching workflows)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            GitHub Flow គឺជាវិធីសាមញ្ញដែលផ្អែកលើ branch សម្រាប់ឱ្យក្រុមបញ្ចេញ
            ការផ្លាស់ប្ដូរ៖ ការផ្លាស់ប្ដូរនីមួយៗឆ្លងកាត់ branch រយៈពេលខ្លីមួយ និង pull
            request មួយ ហើយ <code>main</code> តែងតែរួចរាល់សម្រាប់ deploy
            គ្រប់ពេល។ មេរៀននេះពន្យល់ពីជំហាននានា ប្រៀបធៀប GitHub Flow ជាមួយ Git
            Flow ហើយនាំអ្នកធ្វើការផ្លាស់ប្ដូរពេញលេញមួយលើ <code>hello-git</code>។
          </p>

          <h2>1. ច្បាប់តែមួយ៖ main តែងតែអាច deploy បាន</h2>
          <p>
            GitHub Flow មាន branch រយៈពេលវែងតែមួយគត់ គឺ <code>main</code>។
            អ្វីៗដែលនៅលើ <code>main</code> ត្រូវបាន review និងតេស្តរួចហើយ
            ហើយអាចដាក់ឱ្យដំណើរការបានភ្លាមៗ។ គ្មាននរណា commit ការងារដែលមិនទាន់ចប់
            ដោយផ្ទាល់ទៅ <code>main</code> ទេ។ ការងារទាំងអស់ធ្វើនៅលើ branches
            ដែលមានអាយុប៉ុន្មានម៉ោង ឬប៉ុន្មានថ្ងៃ មិនមែនប៉ុន្មានខែទេ។
          </p>
          <p>
            ដោយសារ <code>main</code> តែងតែស្ថិតក្នុងស្ថានភាពល្អ អ្នកណាក៏អាចចាប់ផ្ដើម
            branch ថ្មីពីវាដោយទំនុកចិត្តបាន ហើយការ release គ្រាន់តែជា
            &ldquo;deploy អ្វីដែលនៅលើ <code>main</code>&rdquo;។ បើ{' '}
            <code>main</code> ខូចនៅពេលណាមួយ ការជួសជុលវាត្រូវមកមុនការងារថ្មីទាំងអស់។
          </p>
          <div className="doc__note">
            កុំពឹងលើការចងចាំដើម្បីរក្សាច្បាប់នេះ។ សូមការពារ <code>main</code>{' '}
            ដោយ rule ដែលតម្រូវឱ្យមាន pull request និង status checks ជាប់
            ដូចបានពន្យល់ក្នុង <Link to="/docs/github-branch">GitHub Branch</Link>។
          </div>

          <h2>2. ជំហាននានា</h2>
          <ol>
            <li>
              <strong>បង្កើត branch ពី main។</strong> ដាក់ឈ្មោះដែលពិពណ៌នាច្បាស់
              ដូចជា <code>feature/about-page</code> ឬ <code>fix/readme-typo</code>{' '}
              ដើម្បីឱ្យអ្នករាល់គ្នាឃើញថាអ្វីកំពុងធ្វើ។
            </li>
            <li>
              <strong>ធ្វើ commits។</strong> Commit ជាជំហានតូចៗដែលសមហេតុផល
              ជាមួយ message ច្បាស់លាស់ ហើយ push branch ជាទៀងទាត់។ ការ push
              ជួយ backup ការងាររបស់អ្នក និងឱ្យអ្នកដទៃមើលឃើញវា។
            </li>
            <li>
              <strong>បើក pull request។</strong> Pull request ស្នើសុំ merge branch
              របស់អ្នកចូល <code>main</code>។ ពិពណ៌នាថាអ្វីបានផ្លាស់ប្ដូរ និងហេតុអ្វី។
              អ្នកអាចបើកវាតាំងពីដំបូង សូម្បីតែជា draft ដើម្បីទទួលមតិឆាប់ជាងមុន។
            </li>
            <li>
              <strong>Review និងពិភាក្សា។</strong> មិត្តរួមក្រុម comment
              លើបន្ទាត់កូដ សួរសំណួរ ហើយ approve ឬ request changes។
              អ្នកឆ្លើយតបដោយ push commits បន្ថែមទៅ branch ដដែល ហើយ pull request
              នឹង update ដោយខ្លួនឯង។
            </li>
            <li>
              <strong>រង់ចាំ checks ជាប់។</strong> Checks ស្វ័យប្រវត្តិ ដូចជា tests,
              linters និង builds ដំណើរការរាល់ពេល push ទៅ pull request។ Merge
              តែពេលវាទាំងអស់មានពណ៌បៃតងប៉ុណ្ណោះ។
            </li>
            <li>
              <strong>Merge។</strong> ចុចប៊ូតុង merge នៅលើ GitHub។ ឥឡូវ{' '}
              <code>main</code> មានការផ្លាស់ប្ដូររបស់អ្នក ហើយអាច deploy បាន។
              ក្រុមជាច្រើន deploy ដោយស្វ័យប្រវត្តិរាល់ពេល merge។
            </li>
            <li>
              <strong>លុប branch។</strong> ការងាររបស់វានៅតែមានក្នុង{' '}
              <code>main</code> ហើយការលុប branch ធ្វើឱ្យបញ្ជី branches ស្អាត។
            </li>
          </ol>

          <h2>3. GitHub Flow ធៀបនឹង Git Flow</h2>
          <p>
            Git Flow គឺជាគំរូចាស់ជាង និងមានទម្រង់ផ្លូវការជាង ដែលរៀបចំឡើងជុំវិញ
            releases ដែលបានគ្រោងទុក។ ភាពខុសគ្នាសំខាន់ៗ៖
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ទិដ្ឋភាព</th>
                  <th>GitHub Flow</th>
                  <th>Git Flow</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Branches រយៈពេលវែង</td>
                  <td>
                    មានតែ <code>main</code>
                  </td>
                  <td>
                    <code>main</code> (កូដដែលបាន release) និង <code>develop</code>{' '}
                    (ការងារដែលកំពុងបញ្ចូលគ្នា)
                  </td>
                </tr>
                <tr>
                  <td>Branches រយៈពេលខ្លី</td>
                  <td>
                    មួយសម្រាប់ feature ឬ fix នីមួយៗ បង្កើតពី <code>main</code>
                  </td>
                  <td>
                    <code>feature/*</code> ពី <code>develop</code> បូកនឹង
                    branches <code>release/*</code> និង <code>hotfix/*</code>
                  </td>
                </tr>
                <tr>
                  <td>Releases</td>
                  <td>
                    Deploy ពី <code>main</code> ជាញឹកញាប់ច្រើនដងក្នុងមួយថ្ងៃ
                  </td>
                  <td>
                    រៀបចំនៅលើ release branch រួច merge ចូល <code>main</code>{' '}
                    ហើយដាក់ tag
                  </td>
                </tr>
                <tr>
                  <td>សមស្របសម្រាប់</td>
                  <td>គេហទំព័រ និងកម្មវិធីដែល deploy ជាបន្តបន្ទាប់</td>
                  <td>
                    Software ដែលមានលេខកំណែ ឬមានកំណែច្រើនដែលត្រូវគាំទ្រក្នុងពេលតែមួយ
                  </td>
                </tr>
                <tr>
                  <td>ភាពស្មុគស្មាញ</td>
                  <td>ទាប៖ ច្បាប់មួយ និងជំហានពីរបី</td>
                  <td>ខ្ពស់ជាង៖ ប្រភេទ branch ច្រើនជាង និង merges ច្រើនជាង</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            សម្រាប់គេហទំព័រដូច <code>hello-git</code> និងសម្រាប់ក្រុមភាគច្រើន
            ដែល deploy ញឹកញាប់ GitHub Flow គឺគ្រប់គ្រាន់ហើយ។ Git Flow
            អាចសមហេតុផលពេលអ្នកថែទាំកំណែដែលបាន release ច្រើនក្នុងពេលតែមួយ។
            មើល <Link to="/docs/git-workflow">Git Workflow</Link>{' '}
            សម្រាប់វិធីផ្សេងទៀតក្នុងការរៀបចំ branches។
          </p>

          <h2>4. ឧទាហរណ៍ពេញលេញ</h2>
          <p>
            នេះគឺជាការផ្លាស់ប្ដូរមួយ គឺការបន្ថែមទំព័រ about តាំងពីដើមដល់ចប់។
            បន្ទាត់ comment ដែលសរសេរថា <code>On GitHub</code>{' '}
            គឺជាជំហានដែលអ្នកធ្វើនៅក្នុង browser។
          </p>
          <pre>
            <code>{`# 1. Start from an up-to-date main
git switch main
git pull

# 2. Create a branch
git switch -c feature/about-page

# 3. Commit (after creating about.html)
git add about.html
git commit -m "Add about page"

# 4. Push the branch
git push -u origin feature/about-page

# 5. On GitHub: open a pull request from feature/about-page into main
# 6. On GitHub: teammates review; push more commits if they ask for changes
# 7. On GitHub: when the checks pass, click "Merge pull request"
# 8. On GitHub: click "Delete branch"

# 9. Back on your computer: update main and clean up
git switch main
git pull
git branch -d feature/about-page
git fetch --prune`}</code>
          </pre>
          <p>Commands ក្នុងជំហានទី 9 បង្ហាញលទ្ធផលប្រហែលនេះ៖</p>
          <pre>
            <code>{`$ git switch main
Switched to branch 'main'
Your branch is up to date with 'origin/main'.

$ git pull
From github.com:your-username/hello-git
   3e5271f..8479e9f  main       -> origin/main
Updating 3e5271f..8479e9f
Fast-forward
 about.html | 10 ++++++++++
 1 file changed, 10 insertions(+)
 create mode 100644 about.html

$ git branch -d feature/about-page
Deleted branch feature/about-page (was 5a3a652).

$ git fetch --prune
From github.com:your-username/hello-git
 - [deleted]         (none)     -> origin/feature/about-page`}</code>
          </pre>
          <p>
            <code>git switch main</code> និយាយថា &ldquo;up to date&rdquo;
            ទោះបីជា GitHub មាន merge រួចហើយក៏ដោយ ព្រោះ Git ដឹងតែអ្វីដែល fetch
            ចុងក្រោយបានឃើញប៉ុណ្ណោះ។ បន្ទាប់មក <code>git pull</code> ទាញយក merge
            នោះ។ ឥឡូវ history មើលទៅដូចនេះ៖
          </p>
          <pre>
            <code>{`$ git log --oneline --graph
*   8479e9f (HEAD -> main, origin/main, origin/HEAD) Merge pull request #2 from your-username/feature/about-page
|\\
| * 5a3a652 Add about page
|/
* 3e5271f Add first version of the site`}</code>
          </pre>
          <p>
            GitHub បានបង្កើត merge commit នៅពេលអ្នកចុចប៊ូតុង។ បើ repository
            ប្រើ squash ឬ rebase merging ជំនួសវិញ history នឹងមើលទៅខុសពីនេះ
            ហើយ <code>git branch -d</code> អាចបដិសេធមិនលុប branch។ មេរៀន{' '}
            <Link to="/docs/github-send-pull-request">
              ផ្ញើ Pull Request នៅលើ GitHub
            </Link>{' '}
            ពន្យល់ពីមូលហេតុ។
          </p>

          <h2>5. គន្លឹះសម្រាប់ flow ដែលរលូន</h2>
          <ul>
            <li>
              <strong>រក្សា branches ឱ្យតូច។</strong> Pull request ដែលប្ដូរតែរឿងមួយ
              ត្រូវបាន review លឿនជាង ហើយបង្កើត conflicts តិចជាង។
            </li>
            <li>
              <strong>នាំការងារថ្មីពី main ចូល។</strong> បើ <code>main</code>{' '}
              ផ្លាស់ប្ដូរពេលអ្នកកំពុងធ្វើការ សូមរត់ <code>git fetch</code> រួច{' '}
              <code>git merge origin/main</code> នៅលើ branch របស់អ្នក (ឬ rebase
              បើក្រុមរបស់អ្នកចូលចិត្ត មើល{' '}
              <Link to="/docs/git-rebase">Git Rebase</Link>)។
            </li>
            <li>
              <strong>សរសេរសម្រាប់អ្នក review។</strong> ប្រាប់ថាអ្វីបានផ្លាស់ប្ដូរ
              ហេតុអ្វី និងរបៀបតេស្តវា។
            </li>
            <li>
              <strong>ធ្វើ checks ឱ្យស្វ័យប្រវត្តិ។</strong> ឱ្យ tests និង deployments
              ដំណើរការរាល់ពេល push ដើម្បីឱ្យ &ldquo;main អាច deploy បាន&rdquo;
              ត្រូវបានពិនិត្យដោយម៉ាស៊ីន (មើល{' '}
              <Link to="/docs/git-ci-cd">Git CI/CD</Link>)។
            </li>
            <li>
              <strong>ត្រឡប់ការផ្លាស់ប្ដូរដោយសុវត្ថិភាព។</strong> បើ merge មួយធ្វើឱ្យ{' '}
              <code>main</code> ខូច សូម revert វាដោយ commit ថ្មី (
              <Link to="/docs/git-revert">Git Revert</Link>)
              ជំនួសឱ្យការសរសេរ shared history ឡើងវិញ។
            </li>
          </ul>

          <h2>6. សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ជំហាន</th>
                  <th>នៅលើកុំព្យូទ័ររបស់អ្នក</th>
                  <th>នៅលើ GitHub</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Branch</td>
                  <td>
                    <code>git switch main</code>, <code>git pull</code>,{' '}
                    <code>git switch -c feature/about-page</code>
                  </td>
                  <td>(ឬបង្កើតវាដោយ branch selector)</td>
                </tr>
                <tr>
                  <td>Commit និង push</td>
                  <td>
                    <code>git commit</code>,{' '}
                    <code>git push -u origin feature/about-page</code>
                  </td>
                  <td>Branch លេចឡើងនៅលើ GitHub</td>
                </tr>
                <tr>
                  <td>Pull request, review, checks</td>
                  <td>Push commits បន្ថែមដើម្បីឆ្លើយតប review comments</td>
                  <td>បើក pull request ពិភាក្សា ហើយរង់ចាំ checks បៃតង</td>
                </tr>
                <tr>
                  <td>Merge និងលុប</td>
                  <td>
                    <code>git switch main</code>, <code>git pull</code>,{' '}
                    <code>git branch -d</code>, <code>git fetch --prune</code>
                  </td>
                  <td>
                    <strong>Merge pull request</strong> រួច{' '}
                    <strong>Delete branch</strong>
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
                  href="https://docs.github.com/en/get-started"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Get started (includes GitHub flow)
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/pull-requests"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Pull requests
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/book"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pro Git book (Branching workflows)
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-29',
    slug: 'github-pages',
    title: { en: 'GitHub Pages', km: 'GitHub Pages' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            GitHub Pages turns a repository into a website anyone can visit,
            with no server to set up. Because <code>hello-git</code> is plain
            HTML and CSS, it can go live straight from the <code>main</code>{' '}
            branch. This lesson publishes it, explains the special user-site
            repository, and introduces custom domains, HTTPS and sites that need
            a build step.
          </p>

          <h2>1. What GitHub Pages hosts</h2>
          <p>
            Pages serves <strong>static files</strong>: HTML, CSS, JavaScript,
            images and fonts. It does not run server-side code such as PHP,
            Python or a database; everything has to work in the browser. There
            are two kinds of site:
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Site type</th>
                  <th>Repository</th>
                  <th>Address</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Project site</td>
                  <td>
                    Any repository, for example{' '}
                    <code>your-username/hello-git</code>
                  </td>
                  <td>
                    <code>https://your-username.github.io/hello-git/</code>
                  </td>
                </tr>
                <tr>
                  <td>User site</td>
                  <td>
                    A repository named exactly{' '}
                    <code>your-username.github.io</code>
                  </td>
                  <td>
                    <code>https://your-username.github.io/</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            You can publish from a public repository. Whether you can publish
            from a private repository depends on your account's plan.
          </p>
          <div className="doc__note">
            Treat a published site as public: anyone with the address can read
            every published file. Never put passwords, API keys or private data
            in the branch or folder you publish.
          </div>

          <h2>2. Publish hello-git from a branch</h2>
          <p>
            <code>hello-git</code> already has <code>index.html</code> at the
            top of the repository, which is all Pages needs. On GitHub:
          </p>
          <ol>
            <li>
              Open the repository and go to{' '}
              <strong>Settings &rarr; Pages</strong>.
            </li>
            <li>
              Under <strong>Build and deployment</strong>, set{' '}
              <strong>Source</strong> to <strong>Deploy from a branch</strong>.
            </li>
            <li>
              Under <strong>Branch</strong>, choose <code>main</code> and the
              folder <code>/ (root)</code>, then click <strong>Save</strong>.
            </li>
          </ol>
          <p>
            GitHub starts a deployment, which you can follow in the{' '}
            <strong>Actions</strong> tab as a run named{' '}
            <em>pages build and deployment</em>. After a minute or two the
            Pages settings show the address of your site:{' '}
            <code>https://your-username.github.io/hello-git/</code>. Pages
            looks for <code>index.html</code> (or <code>index.md</code> or{' '}
            <code>README.md</code>) at the top of the folder you chose. The other
            folder option, <code>/docs</code>, is handy when the site lives in a{' '}
            <code>docs</code> folder next to other code.
          </p>
          <p>From now on, every push to <code>main</code> republishes the site:</p>
          <pre>
            <code>{`# edit index.html, then:
git commit -am "Update home page text"
git push`}</code>
          </pre>
          <div className="doc__note">
            Use relative links in a project site. The site lives under{' '}
            <code>/hello-git/</code>, so <code>href="style.css"</code> works,
            but <code>href="/style.css"</code> points to{' '}
            <code>https://your-username.github.io/style.css</code> and breaks.
          </div>

          <h3>Turning off Jekyll</h3>
          <p>
            For branch deployments, Pages passes your files through Jekyll, a
            static-site generator. Plain HTML comes out unchanged, but Jekyll
            skips files and folders whose names start with an underscore, such
            as <code>_assets</code>. To publish every file exactly as it is, add
            an empty <code>.nojekyll</code> file at the top of the publishing
            folder:
          </p>
          <pre>
            <code>{`$ touch .nojekyll
$ git add .nojekyll
$ git commit -m "Turn off Jekyll processing for GitHub Pages"
[main ab1feb2] Turn off Jekyll processing for GitHub Pages
 1 file changed, 0 insertions(+), 0 deletions(-)
 create mode 100644 .nojekyll

$ git push
To github.com:your-username/hello-git.git
   3e5271f..ab1feb2  main -> main`}</code>
          </pre>

          <h2>3. Your user site</h2>
          <p>
            Create a new, empty repository on GitHub named exactly{' '}
            <code>your-username.github.io</code> (with your real username). Its
            site is served at the root of your <code>github.io</code> address,
            so it suits a personal home page or portfolio:
          </p>
          <pre>
            <code>{`mkdir your-username.github.io
cd your-username.github.io
git init -b main
# create index.html, then:
git add index.html
git commit -m "Add personal home page"`}</code>
          </pre>
          <pre>
            <code>{`$ git remote add origin git@github.com:your-username/your-username.github.io.git
$ git push -u origin main
To github.com:your-username/your-username.github.io.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.`}</code>
          </pre>
          <p>
            Then open the repository's <strong>Settings &rarr; Pages</strong>.
            If it is not publishing yet, choose{' '}
            <strong>Deploy from a branch</strong>, <code>main</code>,{' '}
            <code>/ (root)</code> as before. The user site at{' '}
            <code>https://your-username.github.io/</code> and the project site
            at <code>https://your-username.github.io/hello-git/</code> live side
            by side, so the home page can link to the project with{' '}
            <code>href="/hello-git/"</code>.
          </p>

          <h2>4. Custom domains and HTTPS</h2>
          <p>
            Instead of the <code>github.io</code> address you can use a domain
            you own, such as <code>www.example.com</code>:
          </p>
          <ol>
            <li>
              In <strong>Settings &rarr; Pages &rarr; Custom domain</strong>,
              enter the domain and save. For branch deployments GitHub commits a
              file named <code>CNAME</code> containing the domain to your
              branch, so run <code>git pull</code> before your next push.
            </li>
            <li>
              At your DNS provider, add the records that GitHub's Pages
              documentation lists. A subdomain such as <code>www</code> uses a{' '}
              <code>CNAME</code> record pointing to{' '}
              <code>your-username.github.io</code>; an apex domain such as{' '}
              <code>example.com</code> uses <code>A</code> (and optionally{' '}
              <code>AAAA</code>) records with GitHub's addresses, or an{' '}
              <code>ALIAS</code>/<code>ANAME</code> record if your provider
              offers one.
            </li>
            <li>
              When DNS is correct, tick <strong>Enforce HTTPS</strong>. GitHub
              obtains the certificate for you; it can take some time before the
              option becomes available.
            </li>
          </ol>
          <p>
            Addresses on <code>github.io</code> already use HTTPS, so there is
            nothing to set up for them.
          </p>
          <div className="doc__note">
            Verify your domain in your GitHub account settings (the Pages
            section) and avoid wildcard DNS records such as{' '}
            <code>*.example.com</code>. Both steps help stop someone else from
            taking over your domain if your Pages site is ever removed.
          </div>

          <h2>5. Sites that need a build step</h2>
          <p>
            Branch deployment publishes files as they are. A site made with a
            build tool such as Vite has to be built first:{' '}
            <code>npm run build</code> turns the source into plain files in a
            folder such as <code>dist</code>. For that, set{' '}
            <strong>Source</strong> to <strong>GitHub Actions</strong> in{' '}
            <strong>Settings &rarr; Pages</strong>. GitHub then suggests
            starter workflows. A typical workflow runs on every push to{' '}
            <code>main</code>, installs dependencies, builds the site, uploads
            the build folder with <code>actions/upload-pages-artifact</code>{' '}
            and publishes it with <code>actions/deploy-pages</code>. Vite's own
            documentation includes a ready-made workflow for this.
          </p>
          <p>
            For a project site, tell Vite that the site lives under{' '}
            <code>/hello-git/</code> so that its asset links are correct:
          </p>
          <pre>
            <code>{`// vite.config.js
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/hello-git/',
})`}</code>
          </pre>
          <p>
            Do not commit the <code>dist</code> folder; the workflow builds it
            fresh each time. <Link to="/docs/git-ci-cd">Git CI/CD</Link>{' '}
            explains how workflows work.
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
                  <td>Publish a plain HTML site</td>
                  <td>
                    <strong>Settings &rarr; Pages</strong> &rarr;{' '}
                    <strong>Deploy from a branch</strong> &rarr;{' '}
                    <code>main</code>, <code>/ (root)</code>
                  </td>
                </tr>
                <tr>
                  <td>Update the site</td>
                  <td>
                    Commit and <code>git push</code> to the published branch
                  </td>
                </tr>
                <tr>
                  <td>Publish files exactly as they are</td>
                  <td>
                    Add an empty <code>.nojekyll</code> file
                  </td>
                </tr>
                <tr>
                  <td>Personal home page</td>
                  <td>
                    Repository named <code>your-username.github.io</code>
                  </td>
                </tr>
                <tr>
                  <td>Own domain</td>
                  <td>
                    <strong>Custom domain</strong> field, DNS records, then{' '}
                    <strong>Enforce HTTPS</strong>
                  </td>
                </tr>
                <tr>
                  <td>Site with a build step</td>
                  <td>
                    Source <strong>GitHub Actions</strong> and a build-and-deploy
                    workflow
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
                  href="https://docs.github.com/en/pages"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub Pages
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/actions"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub Actions
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            GitHub Pages ប្ដូរ repository ទៅជាគេហទំព័រដែលអ្នកណាក៏អាចចូលមើលបាន
            ដោយមិនចាំបាច់រៀបចំ server ឡើយ។ ដោយសារ <code>hello-git</code> ជា HTML
            និង CSS សុទ្ធ វាអាចដាក់ឱ្យដំណើរការផ្ទាល់ពី branch <code>main</code>។
            មេរៀននេះបង្ហោះវា ពន្យល់ពី repository ពិសេសសម្រាប់ user site
            ហើយណែនាំពី custom domain, HTTPS និងគេហទំព័រដែលត្រូវការជំហាន build។
          </p>

          <h2>1. អ្វីដែល GitHub Pages អាច host បាន</h2>
          <p>
            Pages បម្រើ <strong>static files</strong>៖ HTML, CSS, JavaScript,
            រូបភាព និង fonts។ វាមិនដំណើរការកូដខាង server ដូចជា PHP, Python ឬ
            database ទេ។ អ្វីៗទាំងអស់ត្រូវតែដំណើរការនៅក្នុង browser។ គេហទំព័រមានពីរប្រភេទ៖
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ប្រភេទគេហទំព័រ</th>
                  <th>Repository</th>
                  <th>អាសយដ្ឋាន</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Project site</td>
                  <td>
                    Repository ណាមួយក៏បាន ឧទាហរណ៍{' '}
                    <code>your-username/hello-git</code>
                  </td>
                  <td>
                    <code>https://your-username.github.io/hello-git/</code>
                  </td>
                </tr>
                <tr>
                  <td>User site</td>
                  <td>
                    Repository ដែលមានឈ្មោះត្រឹមត្រូវថា{' '}
                    <code>your-username.github.io</code>
                  </td>
                  <td>
                    <code>https://your-username.github.io/</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            អ្នកអាចបង្ហោះពី public repository បាន។ ចំណែកការបង្ហោះពី private
            repository អាចធ្វើបានឬអត់ គឺអាស្រ័យលើគម្រោង (plan) នៃ account
            របស់អ្នក។
          </p>
          <div className="doc__note">
            ចាត់ទុកគេហទំព័រដែលបានបង្ហោះថាជាសាធារណៈ៖ អ្នកណាដែលមានអាសយដ្ឋាន
            អាចអាន file ដែលបានបង្ហោះទាំងអស់។ កុំដាក់ password, API key ឬទិន្នន័យ
            ឯកជនក្នុង branch ឬ folder ដែលអ្នកបង្ហោះ។
          </div>

          <h2>2. បង្ហោះ hello-git ពី branch</h2>
          <p>
            <code>hello-git</code> មាន <code>index.html</code> នៅថ្នាក់ខាងលើនៃ
            repository រួចហើយ ដែលជាអ្វីតែមួយគត់ដែល Pages ត្រូវការ។ នៅលើ GitHub៖
          </p>
          <ol>
            <li>
              បើក repository ហើយចូលទៅ <strong>Settings &rarr; Pages</strong>។
            </li>
            <li>
              នៅក្រោម <strong>Build and deployment</strong> កំណត់{' '}
              <strong>Source</strong> ជា <strong>Deploy from a branch</strong>។
            </li>
            <li>
              នៅក្រោម <strong>Branch</strong> ជ្រើស <code>main</code> និង folder{' '}
              <code>/ (root)</code> រួចចុច <strong>Save</strong>។
            </li>
          </ol>
          <p>
            GitHub ចាប់ផ្ដើម deployment ដែលអ្នកអាចតាមដាននៅក្នុង tab{' '}
            <strong>Actions</strong> ជា run ឈ្មោះ{' '}
            <em>pages build and deployment</em>។ ក្រោយមួយ ឬពីរនាទី ការកំណត់ Pages
            បង្ហាញអាសយដ្ឋានគេហទំព័ររបស់អ្នក៖{' '}
            <code>https://your-username.github.io/hello-git/</code>។ Pages រក{' '}
            <code>index.html</code> (ឬ <code>index.md</code> ឬ{' '}
            <code>README.md</code>) នៅថ្នាក់ខាងលើនៃ folder ដែលអ្នកបានជ្រើស។
            ជម្រើស folder មួយទៀត <code>/docs</code> មានប្រយោជន៍ពេលគេហទំព័រស្ថិតក្នុង
            folder <code>docs</code> ក្បែរកូដផ្សេងទៀត។
          </p>
          <p>
            ចាប់ពីពេលនេះ រាល់ការ push ទៅ <code>main</code> នឹងបង្ហោះគេហទំព័រឡើងវិញ៖
          </p>
          <pre>
            <code>{`# edit index.html, then:
git commit -am "Update home page text"
git push`}</code>
          </pre>
          <div className="doc__note">
            ប្រើតំណដែលទាក់ទង (relative links) ក្នុង project site។ គេហទំព័រស្ថិតនៅក្រោម{' '}
            <code>/hello-git/</code> ដូច្នេះ <code>href="style.css"</code>{' '}
            ដំណើរការ ប៉ុន្តែ <code>href="/style.css"</code> ចង្អុលទៅ{' '}
            <code>https://your-username.github.io/style.css</code> ហើយខូច។
          </div>

          <h3>បិទ Jekyll</h3>
          <p>
            សម្រាប់ការ deploy ពី branch, Pages បញ្ជូន files របស់អ្នកឆ្លងកាត់ Jekyll
            ដែលជា static-site generator មួយ។ HTML សុទ្ធចេញមកដដែលមិនប្រែប្រួល
            ប៉ុន្តែ Jekyll រំលង files និង folders ដែលឈ្មោះចាប់ផ្ដើមដោយសញ្ញា
            underscore ដូចជា <code>_assets</code>។ ដើម្បីបង្ហោះ file
            នីមួយៗដូចដើមបេះបិទ សូមបន្ថែម file ទទេ <code>.nojekyll</code>{' '}
            នៅថ្នាក់ខាងលើនៃ folder ដែលបង្ហោះ៖
          </p>
          <pre>
            <code>{`$ touch .nojekyll
$ git add .nojekyll
$ git commit -m "Turn off Jekyll processing for GitHub Pages"
[main ab1feb2] Turn off Jekyll processing for GitHub Pages
 1 file changed, 0 insertions(+), 0 deletions(-)
 create mode 100644 .nojekyll

$ git push
To github.com:your-username/hello-git.git
   3e5271f..ab1feb2  main -> main`}</code>
          </pre>

          <h2>3. User site របស់អ្នក</h2>
          <p>
            បង្កើត repository ថ្មីទទេមួយនៅលើ GitHub ដែលមានឈ្មោះត្រឹមត្រូវថា{' '}
            <code>your-username.github.io</code> (ដោយប្រើ username ពិតរបស់អ្នក)។
            គេហទំព័ររបស់វាត្រូវបានបម្រើនៅ root នៃអាសយដ្ឋាន <code>github.io</code>{' '}
            របស់អ្នក ដូច្នេះវាសមសម្រាប់ទំព័រដើមផ្ទាល់ខ្លួន ឬ portfolio៖
          </p>
          <pre>
            <code>{`mkdir your-username.github.io
cd your-username.github.io
git init -b main
# create index.html, then:
git add index.html
git commit -m "Add personal home page"`}</code>
          </pre>
          <pre>
            <code>{`$ git remote add origin git@github.com:your-username/your-username.github.io.git
$ git push -u origin main
To github.com:your-username/your-username.github.io.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.`}</code>
          </pre>
          <p>
            បន្ទាប់មកបើក <strong>Settings &rarr; Pages</strong> របស់ repository។
            បើវាមិនទាន់បង្ហោះទេ សូមជ្រើស <strong>Deploy from a branch</strong>,{' '}
            <code>main</code>, <code>/ (root)</code> ដូចមុន។ User site នៅ{' '}
            <code>https://your-username.github.io/</code> និង project site នៅ{' '}
            <code>https://your-username.github.io/hello-git/</code>{' '}
            រស់នៅជាមួយគ្នាបាន ដូច្នេះទំព័រដើមអាចភ្ជាប់ទៅ project ដោយ{' '}
            <code>href="/hello-git/"</code>។
          </p>

          <h2>4. Custom domain និង HTTPS</h2>
          <p>
            ជំនួសឱ្យអាសយដ្ឋាន <code>github.io</code> អ្នកអាចប្រើ domain
            ដែលអ្នកជាម្ចាស់ ដូចជា <code>www.example.com</code>៖
          </p>
          <ol>
            <li>
              នៅ <strong>Settings &rarr; Pages &rarr; Custom domain</strong>{' '}
              បញ្ចូល domain ហើយ save។ សម្រាប់ការ deploy ពី branch, GitHub
              commit file មួយឈ្មោះ <code>CNAME</code> ដែលមាន domain នោះទៅ branch
              របស់អ្នក ដូច្នេះសូមរត់ <code>git pull</code> មុនការ push លើកក្រោយ។
            </li>
            <li>
              នៅអ្នកផ្ដល់សេវា DNS របស់អ្នក បន្ថែម records ដែលឯកសារ Pages របស់
              GitHub បានរាយ។ Subdomain ដូចជា <code>www</code> ប្រើ record{' '}
              <code>CNAME</code> ដែលចង្អុលទៅ <code>your-username.github.io</code>។
              Apex domain ដូចជា <code>example.com</code> ប្រើ records{' '}
              <code>A</code> (និង <code>AAAA</code> បើចង់) ជាមួយអាសយដ្ឋានរបស់
              GitHub ឬ record <code>ALIAS</code>/<code>ANAME</code>{' '}
              បើអ្នកផ្ដល់សេវារបស់អ្នកមាន។
            </li>
            <li>
              ពេល DNS ត្រឹមត្រូវហើយ សូមធីក <strong>Enforce HTTPS</strong>។ GitHub
              ស្នើសុំ certificate ឱ្យអ្នក ហើយវាអាចចំណាយពេលខ្លះ
              មុនពេលជម្រើសនេះអាចប្រើបាន។
            </li>
          </ol>
          <p>
            អាសយដ្ឋាននៅលើ <code>github.io</code> ប្រើ HTTPS រួចជាស្រេច
            ដូច្នេះមិនចាំបាច់រៀបចំអ្វីសម្រាប់វាទេ។
          </p>
          <div className="doc__note">
            Verify domain របស់អ្នកនៅក្នុងការកំណត់ GitHub account (ផ្នែក Pages)
            ហើយជៀសវាង wildcard DNS records ដូចជា <code>*.example.com</code>។
            ជំហានទាំងពីរនេះជួយការពារកុំឱ្យអ្នកផ្សេងដណ្ដើមយក domain របស់អ្នក
            បើគេហទំព័រ Pages របស់អ្នកត្រូវបានដកចេញនៅថ្ងៃណាមួយ។
          </div>

          <h2>5. គេហទំព័រដែលត្រូវការជំហាន build</h2>
          <p>
            ការ deploy ពី branch បង្ហោះ files ដូចដែលវាមាន។ គេហទំព័រដែលធ្វើដោយ
            build tool ដូចជា Vite ត្រូវតែ build ជាមុនសិន៖ <code>npm run build</code>{' '}
            បម្លែង source ទៅជា files សុទ្ធនៅក្នុង folder ដូចជា <code>dist</code>។
            សម្រាប់ករណីនេះ សូមកំណត់ <strong>Source</strong> ជា{' '}
            <strong>GitHub Actions</strong> នៅ{' '}
            <strong>Settings &rarr; Pages</strong>។ បន្ទាប់មក GitHub ស្នើ
            starter workflows។ Workflow ធម្មតាដំណើរការរាល់ពេល push ទៅ{' '}
            <code>main</code> ដំឡើង dependencies, build គេហទំព័រ, upload folder
            build ដោយ <code>actions/upload-pages-artifact</code> ហើយបង្ហោះវាដោយ{' '}
            <code>actions/deploy-pages</code>។ ឯកសាររបស់ Vite ផ្ទាល់មាន workflow
            ដែលរៀបចំរួចសម្រាប់ការងារនេះ។
          </p>
          <p>
            សម្រាប់ project site សូមប្រាប់ Vite ថាគេហទំព័រស្ថិតនៅក្រោម{' '}
            <code>/hello-git/</code> ដើម្បីឱ្យតំណទៅ assets ត្រឹមត្រូវ៖
          </p>
          <pre>
            <code>{`// vite.config.js
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/hello-git/',
})`}</code>
          </pre>
          <p>
            កុំ commit folder <code>dist</code> ឡើយ។ Workflow build វាថ្មីរាល់ពេល។{' '}
            <Link to="/docs/git-ci-cd">Git CI/CD</Link> ពន្យល់ពីរបៀបដែល workflows
            ដំណើរការ។
          </p>

          <h2>6. សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>កិច្ចការ</th>
                  <th>របៀប</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>បង្ហោះគេហទំព័រ HTML សុទ្ធ</td>
                  <td>
                    <strong>Settings &rarr; Pages</strong> &rarr;{' '}
                    <strong>Deploy from a branch</strong> &rarr;{' '}
                    <code>main</code>, <code>/ (root)</code>
                  </td>
                </tr>
                <tr>
                  <td>Update គេហទំព័រ</td>
                  <td>
                    Commit ហើយ <code>git push</code> ទៅ branch ដែលបង្ហោះ
                  </td>
                </tr>
                <tr>
                  <td>បង្ហោះ files ដូចដើមបេះបិទ</td>
                  <td>
                    បន្ថែម file ទទេ <code>.nojekyll</code>
                  </td>
                </tr>
                <tr>
                  <td>ទំព័រដើមផ្ទាល់ខ្លួន</td>
                  <td>
                    Repository ឈ្មោះ <code>your-username.github.io</code>
                  </td>
                </tr>
                <tr>
                  <td>Domain ផ្ទាល់ខ្លួន</td>
                  <td>
                    ប្រអប់ <strong>Custom domain</strong>, DNS records រួច{' '}
                    <strong>Enforce HTTPS</strong>
                  </td>
                </tr>
                <tr>
                  <td>គេហទំព័រដែលត្រូវការ build</td>
                  <td>
                    Source <strong>GitHub Actions</strong> និង workflow សម្រាប់
                    build និង deploy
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
                  href="https://docs.github.com/en/pages"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub Pages
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/actions"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub Actions
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-30',
    slug: 'git-gui-clients',
    title: { en: 'Git GUI Clients', km: 'កម្មវិធី Git GUI' },
    categoryId: 'git-github',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A graphical Git client draws your history as a picture, lets you
            stage single lines with a click and makes conflicts easier to read.
            This lesson explains when a GUI helps, why the command line still
            matters, and compares common clients, from the small tools that come
            with Git to full desktop apps.
          </p>

          <h2>1. Why use a GUI, and why the command line still matters</h2>
          <p>A GUI is especially good at:</p>
          <ul>
            <li>
              <strong>Showing the shape of history:</strong> branches and merges
              drawn as a graph you can scroll and click.
            </li>
            <li>
              <strong>Reviewing changes:</strong> side-by-side diffs, and
              staging individual files, hunks or lines with a click.
            </li>
            <li>
              <strong>Resolving conflicts:</strong> a merge view that puts your
              version, their version and the result next to each other.
            </li>
            <li>
              <strong>Discovery:</strong> menus and buttons show what is
              possible.
            </li>
          </ul>
          <p>The command line still matters, because:</p>
          <ul>
            <li>
              Every GUI runs Git underneath. Error messages, documentation and
              most answers online are written in terms of commands.
            </li>
            <li>
              The terminal is the same on every machine, including servers and
              CI systems where no GUI exists.
            </li>
            <li>
              Some features, such as the reflog, <code>git bisect</code> or
              rewriting history, are missing or hidden in many GUIs.
            </li>
            <li>
              Knowing the commands tells you what a button really does. For
              example, <strong>Sync Changes</strong> in VS Code runs a pull and
              then a push.
            </li>
          </ul>
          <p>
            Many developers use both: a GUI to read history and review diffs, the
            terminal for everything else. They can work on the same repository
            at the same time, because a commit made in one is simply a commit
            the other sees.
          </p>

          <h2>2. Built in: gitk and git gui</h2>
          <p>
            Git ships two small graphical tools. <code>gitk</code> is a history
            browser. <code>git gui</code> is for making commits (staging,
            writing the message, amending) and for blame.
          </p>
          <pre>
            <code>{`# Browse the history of all branches
gitk --all

# Only the commits that changed one file
gitk index.html

# Stage changes and commit in a window
git gui

# See who last changed each line of a file
git gui blame index.html`}</code>
          </pre>
          <p>
            The graph that <code>gitk --all</code> draws is the same history the
            terminal shows with:
          </p>
          <pre>
            <code>{`$ git log --oneline --graph --all
* 14c7871 (HEAD -> feature/contact-page) Add contact page
*   8479e9f (main) Merge pull request #2 from your-username/feature/about-page
|\\
| * 5a3a652 (origin/feature/about-page, feature/about-page) Add about page
|/
* 3e5271f (origin/main) Add first version of the site`}</code>
          </pre>
          <div className="doc__note">
            Git for Windows includes both tools. On Linux they are often
            separate packages, usually named <code>gitk</code> and{' '}
            <code>git-gui</code>. The Git that Apple ships with the Xcode
            Command Line Tools does not include them; Homebrew's{' '}
            <code>git-gui</code> package provides both.
          </div>

          <h2>3. Popular Git clients</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Platforms</th>
                  <th>Licence</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>gitk / git gui</td>
                  <td>Windows, macOS, Linux</td>
                  <td>Free (part of Git)</td>
                  <td>Basic, but available wherever Git is</td>
                </tr>
                <tr>
                  <td>GitHub Desktop</td>
                  <td>Windows, macOS</td>
                  <td>Free, open source</td>
                  <td>
                    Simple app made by GitHub; clone, commit, push and open pull
                    requests
                  </td>
                </tr>
                <tr>
                  <td>VS Code (Source Control view)</td>
                  <td>Windows, macOS, Linux</td>
                  <td>Free</td>
                  <td>
                    Git built into the editor, with a merge-conflict editor
                  </td>
                </tr>
                <tr>
                  <td>
                    JetBrains IDEs (IntelliJ IDEA, WebStorm, PyCharm and others)
                  </td>
                  <td>Windows, macOS, Linux</td>
                  <td>Commercial; check current licensing</td>
                  <td>Strong log, diff and three-way merge tools in the IDE</td>
                </tr>
                <tr>
                  <td>Sourcetree</td>
                  <td>Windows, macOS</td>
                  <td>Free</td>
                  <td>By Atlassian; detailed graph and many advanced options</td>
                </tr>
                <tr>
                  <td>GitKraken</td>
                  <td>Windows, macOS, Linux</td>
                  <td>Commercial; check current licensing</td>
                  <td>
                    Colourful graph and integrations with GitHub and other hosts
                  </td>
                </tr>
                <tr>
                  <td>Fork</td>
                  <td>Windows, macOS</td>
                  <td>Commercial; check current licensing</td>
                  <td>Fast, clean interface with good interactive rebase</td>
                </tr>
                <tr>
                  <td>Tower</td>
                  <td>Windows, macOS</td>
                  <td>Commercial; check current licensing</td>
                  <td>Polished app aimed at professional teams</td>
                </tr>
                <tr>
                  <td>lazygit</td>
                  <td>Windows, macOS, Linux (terminal)</td>
                  <td>Free, open source</td>
                  <td>
                    Keyboard-driven UI inside the terminal; also works over SSH
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Run <code>lazygit</code> inside a repository to open it. For a longer
            list, see the GUI clients page on git-scm.com (linked below).
          </p>

          <h2>4. Git in your editor</h2>
          <h3>VS Code</h3>
          <p>
            Open the project folder (from the terminal, <code>code .</code> if
            the <code>code</code> command is installed) and click the{' '}
            <strong>Source Control</strong> icon in the side bar:
          </p>
          <ul>
            <li>
              Changed files are listed; click <strong>+</strong> next to a file
              to stage it, or stage selected lines from the diff view.
            </li>
            <li>
              Type a message in the box and click <strong>Commit</strong>.
            </li>
            <li>
              The branch name in the status bar lets you switch to or create a
              branch.
            </li>
            <li>
              <strong>Sync Changes</strong> pulls and then pushes the current
              branch.
            </li>
            <li>
              Files with conflicts open with <strong>Accept Current</strong> /{' '}
              <strong>Accept Incoming</strong> actions and a three-way merge
              editor.
            </li>
          </ul>
          <p>
            You can also make VS Code the editor Git opens for commit messages:
          </p>
          <pre>
            <code>{`git config --global core.editor "code --wait"`}</code>
          </pre>
          <h3>JetBrains IDEs</h3>
          <p>
            IntelliJ IDEA, WebStorm, PyCharm and the other JetBrains IDEs share
            the same Git support: a commit tool window with checkboxes to choose
            files or even single changes, a Git log with a branch graph and
            filters by branch, author and path, and a three-pane dialog for
            resolving merge conflicts. Most actions are under the{' '}
            <strong>Git</strong> menu.
          </p>

          <h2>5. Choosing a client and using it safely</h2>
          <ul>
            <li>
              Start with the Git support built into your editor; add a desktop
              app if you want a better history view.
            </li>
            <li>
              GUIs use the same Git and the same configuration as the terminal,
              so the name and email you set in{' '}
              <Link to="/docs/git-config">Git Config</Link> apply everywhere.
            </li>
            <li>
              Find out what each button runs. Many clients show the commands
              they use; in VS Code, open the <strong>Output</strong> panel and
              choose <strong>Git</strong>.
            </li>
            <li>
              If a client offers a force push, prefer its &ldquo;with
              lease&rdquo; option, the same as{' '}
              <code>git push --force-with-lease</code>.
            </li>
          </ul>
          <div className="doc__note">
            Buttons such as <strong>Discard Changes</strong>,{' '}
            <strong>Reset</strong> or <strong>Delete branch</strong> do the same
            as <code>git restore</code>, <code>git reset --hard</code> or{' '}
            <code>git branch -D</code>. Uncommitted changes you discard cannot
            be recovered with Git. Read the confirmation dialog, and commit or
            stash anything you want to keep first.
          </div>

          <h2>6. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>If you want…</th>
                  <th>Try</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>A quick look at history with no install</td>
                  <td>
                    <code>gitk --all</code> or{' '}
                    <code>git log --oneline --graph --all</code>
                  </td>
                </tr>
                <tr>
                  <td>A simple app for GitHub repositories</td>
                  <td>GitHub Desktop</td>
                </tr>
                <tr>
                  <td>Git where you already write code</td>
                  <td>VS Code Source Control or a JetBrains IDE</td>
                </tr>
                <tr>
                  <td>A full-featured desktop client</td>
                  <td>Sourcetree, GitKraken, Fork or Tower</td>
                </tr>
                <tr>
                  <td>A visual tool inside the terminal</td>
                  <td>lazygit</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>Official references</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/downloads/guis"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-scm.com: GUI clients
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/gitk"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  gitk documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-gui"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-gui documentation
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/desktop"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub Desktop
                </a>
              </li>
              <li>
                <a
                  href="https://code.visualstudio.com/docs/sourcecontrol/overview"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  VS Code: Source Control
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            កម្មវិធី Git បែបក្រាហ្វិក (GUI) គូរ history របស់អ្នកជារូបភាព
            ឱ្យអ្នក stage បន្ទាត់នីមួយៗដោយចុចតែម្ដង ហើយធ្វើឱ្យ conflicts
            ងាយអានជាងមុន។ មេរៀននេះពន្យល់ថាពេលណា GUI មានប្រយោជន៍ ហេតុអ្វី command
            line នៅតែសំខាន់ ហើយប្រៀបធៀបកម្មវិធីដែលគេប្រើញឹកញាប់
            ចាប់ពីឧបករណ៍តូចៗដែលមកជាមួយ Git រហូតដល់កម្មវិធី desktop ពេញលេញ។
          </p>

          <h2>1. ហេតុអ្វីប្រើ GUI ហើយហេតុអ្វី command line នៅតែសំខាន់</h2>
          <p>GUI ពូកែជាពិសេសក្នុងការ៖</p>
          <ul>
            <li>
              <strong>បង្ហាញរូបរាងនៃ history៖</strong> branches និង merges
              ត្រូវបានគូរជា graph ដែលអ្នកអាច scroll និងចុចបាន។
            </li>
            <li>
              <strong>ពិនិត្យការផ្លាស់ប្ដូរ៖</strong> diffs ទន្ទឹមគ្នា
              និងការ stage files, hunks ឬបន្ទាត់នីមួយៗដោយចុចតែម្ដង។
            </li>
            <li>
              <strong>ដោះស្រាយ conflicts៖</strong> ទិដ្ឋភាព merge
              ដែលដាក់កំណែរបស់អ្នក កំណែរបស់គេ និងលទ្ធផល នៅជាប់គ្នា។
            </li>
            <li>
              <strong>ការស្វែងយល់៖</strong> ម៉ឺនុយ និងប៊ូតុងបង្ហាញថាអ្វីខ្លះអាចធ្វើបាន។
            </li>
          </ul>
          <p>Command line នៅតែសំខាន់ ព្រោះ៖</p>
          <ul>
            <li>
              GUI នីមួយៗដំណើរការ Git នៅពីក្រោយ។ សារ error, ឯកសារ
              និងចម្លើយភាគច្រើននៅលើអ៊ីនធឺណិត សរសេរជាភាសា commands។
            </li>
            <li>
              Terminal ដូចគ្នានៅលើគ្រប់ម៉ាស៊ីន រួមទាំង servers និងប្រព័ន្ធ CI
              ដែលគ្មាន GUI។
            </li>
            <li>
              មុខងារខ្លះ ដូចជា reflog, <code>git bisect</code> ឬការសរសេរ history
              ឡើងវិញ មិនមាន ឬលាក់នៅក្នុង GUI ជាច្រើន។
            </li>
            <li>
              ការស្គាល់ commands ប្រាប់អ្នកថាប៊ូតុងមួយពិតជាធ្វើអ្វី។ ឧទាហរណ៍{' '}
              <strong>Sync Changes</strong> ក្នុង VS Code ធ្វើ pull រួចធ្វើ push។
            </li>
          </ul>
          <p>
            អ្នកអភិវឌ្ឍន៍ជាច្រើនប្រើទាំងពីរ៖ GUI សម្រាប់អាន history និងពិនិត្យ diffs
            ហើយ terminal សម្រាប់អ្វីៗផ្សេងទៀត។ វាអាចធ្វើការលើ repository
            តែមួយក្នុងពេលតែមួយបាន ព្រោះ commit ដែលធ្វើក្នុងមួយ គឺគ្រាន់តែជា commit
            ដែលមួយទៀតមើលឃើញ។
          </p>

          <h2>2. មានស្រាប់៖ gitk និង git gui</h2>
          <p>
            Git មកជាមួយឧបករណ៍ក្រាហ្វិកតូចៗពីរ។ <code>gitk</code> ជាកម្មវិធីរុករក
            history។ <code>git gui</code> សម្រាប់ធ្វើ commits (stage, សរសេរ message,
            amend) និងសម្រាប់ blame។
          </p>
          <pre>
            <code>{`# Browse the history of all branches
gitk --all

# Only the commits that changed one file
gitk index.html

# Stage changes and commit in a window
git gui

# See who last changed each line of a file
git gui blame index.html`}</code>
          </pre>
          <p>
            Graph ដែល <code>gitk --all</code> គូរ គឺជា history ដដែលដែល terminal
            បង្ហាញដោយ៖
          </p>
          <pre>
            <code>{`$ git log --oneline --graph --all
* 14c7871 (HEAD -> feature/contact-page) Add contact page
*   8479e9f (main) Merge pull request #2 from your-username/feature/about-page
|\\
| * 5a3a652 (origin/feature/about-page, feature/about-page) Add about page
|/
* 3e5271f (origin/main) Add first version of the site`}</code>
          </pre>
          <div className="doc__note">
            Git for Windows មានឧបករណ៍ទាំងពីរ។ នៅលើ Linux វាច្រើនតែជា packages
            ដាច់ដោយឡែក ដែលជាធម្មតាមានឈ្មោះ <code>gitk</code> និង{' '}
            <code>git-gui</code>។ Git ដែល Apple ផ្ដល់ជាមួយ Xcode Command Line Tools
            មិនមានវាទេ។ Package <code>git-gui</code> របស់ Homebrew ផ្ដល់ទាំងពីរ។
          </div>

          <h2>3. កម្មវិធី Git ដែលពេញនិយម</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>កម្មវិធី</th>
                  <th>Platforms</th>
                  <th>អាជ្ញាប័ណ្ណ</th>
                  <th>កំណត់សម្គាល់</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>gitk / git gui</td>
                  <td>Windows, macOS, Linux</td>
                  <td>ឥតគិតថ្លៃ (ជាផ្នែកនៃ Git)</td>
                  <td>សាមញ្ញ ប៉ុន្តែមាននៅគ្រប់កន្លែងដែលមាន Git</td>
                </tr>
                <tr>
                  <td>GitHub Desktop</td>
                  <td>Windows, macOS</td>
                  <td>ឥតគិតថ្លៃ, open source</td>
                  <td>
                    កម្មវិធីសាមញ្ញធ្វើដោយ GitHub៖ clone, commit, push និងបើក pull
                    requests
                  </td>
                </tr>
                <tr>
                  <td>VS Code (ផ្ទាំង Source Control)</td>
                  <td>Windows, macOS, Linux</td>
                  <td>ឥតគិតថ្លៃ</td>
                  <td>Git ដែលមានស្រាប់ក្នុង editor ជាមួយ editor សម្រាប់ merge conflicts</td>
                </tr>
                <tr>
                  <td>
                    JetBrains IDEs (IntelliJ IDEA, WebStorm, PyCharm និងផ្សេងៗ)
                  </td>
                  <td>Windows, macOS, Linux</td>
                  <td>Commercial; សូមពិនិត្យអាជ្ញាប័ណ្ណបច្ចុប្បន្ន</td>
                  <td>ឧបករណ៍ log, diff និង three-way merge ខ្លាំងៗក្នុង IDE</td>
                </tr>
                <tr>
                  <td>Sourcetree</td>
                  <td>Windows, macOS</td>
                  <td>ឥតគិតថ្លៃ</td>
                  <td>ធ្វើដោយ Atlassian៖ graph លម្អិត និងជម្រើសកម្រិតខ្ពស់ច្រើន</td>
                </tr>
                <tr>
                  <td>GitKraken</td>
                  <td>Windows, macOS, Linux</td>
                  <td>Commercial; សូមពិនិត្យអាជ្ញាប័ណ្ណបច្ចុប្បន្ន</td>
                  <td>Graph ចម្រុះពណ៌ និងការភ្ជាប់ជាមួយ GitHub និង hosts ផ្សេងទៀត</td>
                </tr>
                <tr>
                  <td>Fork</td>
                  <td>Windows, macOS</td>
                  <td>Commercial; សូមពិនិត្យអាជ្ញាប័ណ្ណបច្ចុប្បន្ន</td>
                  <td>Interface លឿន ស្អាត ជាមួយ interactive rebase ល្អ</td>
                </tr>
                <tr>
                  <td>Tower</td>
                  <td>Windows, macOS</td>
                  <td>Commercial; សូមពិនិត្យអាជ្ញាប័ណ្ណបច្ចុប្បន្ន</td>
                  <td>កម្មវិធីល្អិតល្អន់ សម្រាប់ក្រុមអាជីព</td>
                </tr>
                <tr>
                  <td>lazygit</td>
                  <td>Windows, macOS, Linux (terminal)</td>
                  <td>ឥតគិតថ្លៃ, open source</td>
                  <td>
                    UI ប្រើ keyboard នៅក្នុង terminal ហើយដំណើរការតាម SSH ក៏បាន
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            រត់ <code>lazygit</code> នៅក្នុង repository ដើម្បីបើកវា។
            សម្រាប់បញ្ជីវែងជាងនេះ សូមមើលទំព័រ GUI clients នៅលើ git-scm.com
            (មានតំណខាងក្រោម)។
          </p>

          <h2>4. Git នៅក្នុង editor របស់អ្នក</h2>
          <h3>VS Code</h3>
          <p>
            បើក folder របស់ project (ពី terminal ប្រើ <code>code .</code>{' '}
            បើ command <code>code</code> ត្រូវបានដំឡើង) ហើយចុចរូប{' '}
            <strong>Source Control</strong> នៅលើ side bar៖
          </p>
          <ul>
            <li>
              Files ដែលបានប្ដូរត្រូវបានរាយបង្ហាញ។ ចុច <strong>+</strong> ក្បែរ
              file ដើម្បី stage វា ឬ stage បន្ទាត់ដែលបានជ្រើសពីទិដ្ឋភាព diff។
            </li>
            <li>
              វាយ message ក្នុងប្រអប់ ហើយចុច <strong>Commit</strong>។
            </li>
            <li>
              ឈ្មោះ branch នៅលើ status bar អនុញ្ញាតឱ្យអ្នក switch ទៅ ឬបង្កើត
              branch។
            </li>
            <li>
              <strong>Sync Changes</strong> ធ្វើ pull រួច push branch បច្ចុប្បន្ន។
            </li>
            <li>
              Files ដែលមាន conflicts បើកជាមួយសកម្មភាព{' '}
              <strong>Accept Current</strong> / <strong>Accept Incoming</strong>{' '}
              និង three-way merge editor។
            </li>
          </ul>
          <p>
            អ្នកក៏អាចកំណត់ VS Code ជា editor ដែល Git បើកសម្រាប់ commit messages
            បានដែរ៖
          </p>
          <pre>
            <code>{`git config --global core.editor "code --wait"`}</code>
          </pre>
          <h3>JetBrains IDEs</h3>
          <p>
            IntelliJ IDEA, WebStorm, PyCharm និង JetBrains IDEs ផ្សេងទៀត
            មានការគាំទ្រ Git ដូចគ្នា៖ commit tool window ដែលមាន checkbox
            សម្រាប់ជ្រើស files ឬសូម្បីតែការផ្លាស់ប្ដូរនីមួយៗ, Git log ដែលមាន graph
            របស់ branches និង filters តាម branch, author និង path ព្រមទាំងប្រអប់បី
            ផ្ទាំងសម្រាប់ដោះស្រាយ merge conflicts។ សកម្មភាពភាគច្រើននៅក្រោមម៉ឺនុយ{' '}
            <strong>Git</strong>។
          </p>

          <h2>5. ជ្រើសកម្មវិធី និងប្រើវាដោយសុវត្ថិភាព</h2>
          <ul>
            <li>
              ចាប់ផ្ដើមជាមួយការគាំទ្រ Git ដែលមានស្រាប់ក្នុង editor របស់អ្នក
              ហើយបន្ថែមកម្មវិធី desktop បើអ្នកចង់បានទិដ្ឋភាព history ល្អជាងនេះ។
            </li>
            <li>
              GUI ប្រើ Git ដដែល និង configuration ដដែលនឹង terminal ដូច្នេះឈ្មោះ
              និង email ដែលអ្នកបានកំណត់ក្នុង{' '}
              <Link to="/docs/git-config">Git Config</Link>{' '}
              ត្រូវបានប្រើនៅគ្រប់កន្លែង។
            </li>
            <li>
              ស្វែងយល់ថាប៊ូតុងនីមួយៗរត់អ្វី។ កម្មវិធីជាច្រើនបង្ហាញ commands
              ដែលវាប្រើ។ ក្នុង VS Code បើកផ្ទាំង <strong>Output</strong>{' '}
              ហើយជ្រើស <strong>Git</strong>។
            </li>
            <li>
              បើកម្មវិធីមួយផ្ដល់ force push សូមជ្រើសជម្រើស &ldquo;with
              lease&rdquo; របស់វា ដែលដូចគ្នានឹង{' '}
              <code>git push --force-with-lease</code>។
            </li>
          </ul>
          <div className="doc__note">
            ប៊ូតុងដូចជា <strong>Discard Changes</strong>, <strong>Reset</strong>{' '}
            ឬ <strong>Delete branch</strong> ធ្វើដូចគ្នានឹង{' '}
            <code>git restore</code>, <code>git reset --hard</code> ឬ{' '}
            <code>git branch -D</code>។ ការផ្លាស់ប្ដូរដែលមិនទាន់ commit
            ហើយអ្នកបាន discard មិនអាចយកមកវិញដោយ Git បានទេ។
            សូមអានប្រអប់បញ្ជាក់ ហើយ commit ឬ stash អ្វីដែលអ្នកចង់រក្សាទុកជាមុនសិន។
          </div>

          <h2>6. សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>បើអ្នកចង់បាន…</th>
                  <th>សាកល្បង</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>មើល history រហ័សដោយមិនចាំបាច់ដំឡើងអ្វី</td>
                  <td>
                    <code>gitk --all</code> ឬ{' '}
                    <code>git log --oneline --graph --all</code>
                  </td>
                </tr>
                <tr>
                  <td>កម្មវិធីសាមញ្ញសម្រាប់ GitHub repositories</td>
                  <td>GitHub Desktop</td>
                </tr>
                <tr>
                  <td>Git នៅកន្លែងដែលអ្នកសរសេរកូដរួចហើយ</td>
                  <td>VS Code Source Control ឬ JetBrains IDE</td>
                </tr>
                <tr>
                  <td>កម្មវិធី desktop ដែលមានមុខងារពេញលេញ</td>
                  <td>Sourcetree, GitKraken, Fork ឬ Tower</td>
                </tr>
                <tr>
                  <td>ឧបករណ៍មើលឃើញនៅក្នុង terminal</td>
                  <td>lazygit</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="doc__refs">
            <h2>ឯកសារយោងផ្លូវការ</h2>
            <ul>
              <li>
                <a
                  href="https://git-scm.com/downloads/guis"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-scm.com: GUI clients
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/gitk"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  gitk documentation
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-gui"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-gui documentation
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/desktop"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: GitHub Desktop
                </a>
              </li>
              <li>
                <a
                  href="https://code.visualstudio.com/docs/sourcecontrol/overview"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  VS Code: Source Control
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-31',
    slug: 'github-fork',
    title: { en: 'GitHub Fork', km: 'Fork នៅលើ GitHub' },
    categoryId: 'git-contribute',
    body: {
      en: (
        <>
          <p className="doc__lede">
            To change a project you cannot push to, such as an open-source
            project, you first make your own copy of it on GitHub, called a{' '}
            <strong>fork</strong>. This lesson explains when you need a fork,
            how to create one, how it differs from a clone and a branch, and how
            to keep it up to date.
          </p>

          <h2>1. What a fork is and when you need one</h2>
          <p>
            A fork is a copy of someone else's repository, stored under your own
            GitHub account, with its files, commits and branches. GitHub
            remembers where it came from, so you can later propose your changes
            back to the original with a pull request.
          </p>
          <p>
            You need a fork when you do not have write access to the original.
            Take <code>example-org/web-guide</code>, an open-source guide for
            beginners: you can read and clone it, but GitHub refuses your pushes.
            With a fork, you push to <code>your-username/web-guide</code>, which
            you own, and then ask the maintainers to pull your work in. The
            original repository is usually called the <strong>upstream</strong>.
          </p>
          <p>
            If you are a collaborator with write access, as your teammates are on{' '}
            <code>hello-git</code>, you do not need a fork: create a branch in
            the repository itself, as in{' '}
            <Link to="/docs/github-flow">GitHub Flow</Link>.
          </p>

          <h2>2. Create a fork</h2>
          <ol>
            <li>
              Open <code>https://github.com/example-org/web-guide</code> and
              click <strong>Fork</strong> near the top right of the page.
            </li>
            <li>
              On the <strong>Create a new fork</strong> page, check the{' '}
              <strong>Owner</strong> (your account) and the{' '}
              <strong>Repository name</strong> (it keeps <code>web-guide</code>{' '}
              unless you change it). The option{' '}
              <strong>Copy the main branch only</strong> is usually ticked; leave
              it unless you need the project's other branches.
            </li>
            <li>
              Click <strong>Create fork</strong>.
            </li>
          </ol>
          <p>
            A few seconds later you are on{' '}
            <code>https://github.com/your-username/web-guide</code>. Under the
            name, GitHub shows <em>forked from example-org/web-guide</em>. The
            fork is a full repository: you can push to it, create branches and
            change its settings, and nothing you do there changes the original.
          </p>
          <p>With GitHub CLI you can fork and clone in one step:</p>
          <pre>
            <code>{`gh repo fork example-org/web-guide --clone`}</code>
          </pre>
          <p>
            The clone gets <code>origin</code> pointing to your fork and{' '}
            <code>upstream</code> pointing to the original.
          </p>

          <h2>3. Fork vs clone vs branch</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Fork</th>
                  <th>Clone</th>
                  <th>Branch</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Where it lives</td>
                  <td>On GitHub, under your account</td>
                  <td>On your computer</td>
                  <td>Inside a repository, local or on GitHub</td>
                </tr>
                <tr>
                  <td>What it copies</td>
                  <td>The whole repository</td>
                  <td>The whole repository, with its history</td>
                  <td>Nothing: it is a new name for a commit</td>
                </tr>
                <tr>
                  <td>Made with</td>
                  <td>
                    <strong>Fork</strong> button or <code>gh repo fork</code>
                  </td>
                  <td>
                    <code>git clone</code>
                  </td>
                  <td>
                    <code>git switch -c</code> or the branch selector
                  </td>
                </tr>
                <tr>
                  <td>Use it to</td>
                  <td>Contribute without write access</td>
                  <td>Work on a repository on your computer</td>
                  <td>Develop one change in isolation</td>
                </tr>
                <tr>
                  <td>Link to the original</td>
                  <td>GitHub knows the parent; pull requests go to it</td>
                  <td>
                    The <code>origin</code> remote
                  </td>
                  <td>Part of the same repository</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            In practice you use all three together: fork the project on GitHub,
            clone your fork to your computer (
            <Link to="/docs/git-clone-from-github">Git Clone from GitHub</Link>),
            and create a branch for each change (
            <Link to="/docs/github-send-pull-request">
              GitHub Send Pull Request
            </Link>
            ).
          </p>

          <h2>4. Keep your fork in sync</h2>
          <p>
            A fork is a snapshot. New commits in{' '}
            <code>example-org/web-guide</code> do not appear in your fork by
            themselves. When your fork falls behind, its page on GitHub shows a
            message such as{' '}
            <em>This branch is 1 commit behind example-org/web-guide:main</em>.
          </p>
          <h3>On GitHub: Sync fork</h3>
          <p>
            On your fork's page, click <strong>Sync fork</strong> and then{' '}
            <strong>Update branch</strong>. GitHub brings your fork's{' '}
            <code>main</code> up to date with the original. Run{' '}
            <code>git pull</code> on your computer afterwards to get the new
            commits locally. From the terminal, <code>gh repo sync</code> does
            the same.
          </p>
          <h3>On your computer: an upstream remote</h3>
          <p>
            In your clone of the fork, add the original as a second remote
            called <code>upstream</code>, then fetch from it and merge:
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
 * [new branch]      main       -> upstream/main

$ git switch main
Already on 'main'
Your branch is up to date with 'origin/main'.

$ git merge upstream/main
Updating 54ee407..9034784
Fast-forward
 css-basics.md | 3 +++
 1 file changed, 3 insertions(+)
 create mode 100644 css-basics.md

$ git push origin main
To github.com:your-username/web-guide.git
   54ee407..9034784  main -> main`}</code>
          </pre>
          <p>
            <code>origin</code> is your fork, where you push.{' '}
            <code>upstream</code> is the original, which you only fetch from.
            The merge was a fast-forward, so your <code>main</code> now matches
            the original exactly. See{' '}
            <Link to="/docs/git-remote-advanced">Git Remote Advanced</Link> for
            more about working with several remotes.
          </p>
          <div className="doc__note">
            Syncing stays simple only if you never commit to your fork's{' '}
            <code>main</code>. Keep your own work on branches; then{' '}
            <code>main</code> can always fast-forward to match the original.
          </div>

          <h2>5. Good to know</h2>
          <ul>
            <li>
              A fork of a public repository is public too. Do not push anything
              to it that you would not publish.
            </li>
            <li>
              GitHub Actions workflows copied into a fork do not run until you
              enable them in the fork's <strong>Actions</strong> tab.
            </li>
            <li>
              Deleting your fork does not affect the original repository or the
              work that was already merged into it.
            </li>
          </ul>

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
                  <td>Create a fork</td>
                  <td>
                    <strong>Fork</strong> &rarr; <strong>Create fork</strong>, or{' '}
                    <code>gh repo fork example-org/web-guide --clone</code>
                  </td>
                </tr>
                <tr>
                  <td>Sync on GitHub</td>
                  <td>
                    <strong>Sync fork</strong> &rarr;{' '}
                    <strong>Update branch</strong>, or <code>gh repo sync</code>
                  </td>
                </tr>
                <tr>
                  <td>Add the original as a remote</td>
                  <td>
                    <code>
                      git remote add upstream
                      https://github.com/example-org/web-guide.git
                    </code>
                  </td>
                </tr>
                <tr>
                  <td>Sync on your computer</td>
                  <td>
                    <code>git fetch upstream</code>,{' '}
                    <code>git merge upstream/main</code>,{' '}
                    <code>git push origin main</code>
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
                  href="https://docs.github.com/en/pull-requests"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Pull requests (includes working with forks)
                </a>
              </li>
              <li>
                <a
                  href="https://cli.github.com/manual/gh_repo_fork"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub CLI: gh repo fork
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-remote"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-remote documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            ដើម្បីកែ project ដែលអ្នកមិនអាច push ទៅបាន ដូចជា open-source project
            អ្នកត្រូវបង្កើតច្បាប់ចម្លងផ្ទាល់ខ្លួនរបស់វានៅលើ GitHub ជាមុនសិន ដែលហៅថា{' '}
            <strong>fork</strong>។ មេរៀននេះពន្យល់ថាពេលណាអ្នកត្រូវការ fork របៀបបង្កើតវា
            វាខុសពី clone និង branch យ៉ាងដូចម្ដេច និងរបៀបរក្សាវាឱ្យទាន់សម័យ។
          </p>

          <h2>1. Fork ជាអ្វី ហើយពេលណាត្រូវការវា</h2>
          <p>
            Fork គឺជាច្បាប់ចម្លងនៃ repository របស់អ្នកដទៃ ដែលរក្សាទុកក្រោម GitHub
            account របស់អ្នកផ្ទាល់ រួមទាំង files, commits និង branches របស់វា។
            GitHub ចងចាំថាវាមកពីណា ដូច្នេះនៅពេលក្រោយ អ្នកអាចស្នើការផ្លាស់ប្ដូរ
            របស់អ្នកត្រឡប់ទៅ repository ដើមវិញដោយ pull request។
          </p>
          <p>
            អ្នកត្រូវការ fork នៅពេលអ្នកគ្មានសិទ្ធិសរសេរ (write access) លើ repository
            ដើម។ យកឧទាហរណ៍ <code>example-org/web-guide</code> ដែលជាមគ្គុទ្ទេសក៍
            open-source សម្រាប់អ្នកចាប់ផ្ដើម៖ អ្នកអាចអាន និង clone វាបាន ប៉ុន្តែ
            GitHub បដិសេធការ push របស់អ្នក។ ជាមួយ fork អ្នក push ទៅ{' '}
            <code>your-username/web-guide</code> ដែលអ្នកជាម្ចាស់
            រួចស្នើឱ្យអ្នកថែទាំ (maintainers) ទាញការងាររបស់អ្នកចូល។ Repository ដើម
            ជាធម្មតាត្រូវបានហៅថា <strong>upstream</strong>។
          </p>
          <p>
            បើអ្នកជា collaborator ដែលមាន write access ដូចមិត្តរួមក្រុមរបស់អ្នកនៅលើ{' '}
            <code>hello-git</code> អ្នកមិនត្រូវការ fork ទេ៖ គ្រាន់តែបង្កើត branch
            នៅក្នុង repository នោះផ្ទាល់ ដូចក្នុង{' '}
            <Link to="/docs/github-flow">GitHub Flow</Link>។
          </p>

          <h2>2. បង្កើត fork</h2>
          <ol>
            <li>
              បើក <code>https://github.com/example-org/web-guide</code> ហើយចុច{' '}
              <strong>Fork</strong> នៅជិតជ្រុងខាងលើស្ដាំនៃទំព័រ។
            </li>
            <li>
              នៅលើទំព័រ <strong>Create a new fork</strong> ពិនិត្យ{' '}
              <strong>Owner</strong> (account របស់អ្នក) និង{' '}
              <strong>Repository name</strong> (វារក្សាឈ្មោះ{' '}
              <code>web-guide</code> លុះត្រាតែអ្នកប្ដូរ)។ ជម្រើស{' '}
              <strong>Copy the main branch only</strong> ជាធម្មតាត្រូវបានធីករួច។
              ទុកវាដដែល លើកលែងតែអ្នកត្រូវការ branches ផ្សេងទៀតរបស់ project។
            </li>
            <li>
              ចុច <strong>Create fork</strong>។
            </li>
          </ol>
          <p>
            ប៉ុន្មានវិនាទីក្រោយមក អ្នកនឹងនៅលើ{' '}
            <code>https://github.com/your-username/web-guide</code>។ នៅក្រោមឈ្មោះ
            GitHub បង្ហាញ <em>forked from example-org/web-guide</em>។ Fork
            គឺជា repository ពេញលេញ៖ អ្នកអាច push ទៅវា បង្កើត branches
            និងប្ដូរការកំណត់របស់វាបាន ហើយអ្វីដែលអ្នកធ្វើនៅទីនោះមិនប្ដូរ repository
            ដើមឡើយ។
          </p>
          <p>ជាមួយ GitHub CLI អ្នកអាច fork និង clone ក្នុងជំហានតែមួយ៖</p>
          <pre>
            <code>{`gh repo fork example-org/web-guide --clone`}</code>
          </pre>
          <p>
            Clone នោះទទួលបាន <code>origin</code> ដែលចង្អុលទៅ fork របស់អ្នក និង{' '}
            <code>upstream</code> ដែលចង្អុលទៅ repository ដើម។
          </p>

          <h2>3. Fork ធៀបនឹង clone និង branch</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Fork</th>
                  <th>Clone</th>
                  <th>Branch</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>ទីតាំង</td>
                  <td>នៅលើ GitHub ក្រោម account របស់អ្នក</td>
                  <td>នៅលើកុំព្យូទ័ររបស់អ្នក</td>
                  <td>នៅក្នុង repository មួយ ទាំង local ឬនៅលើ GitHub</td>
                </tr>
                <tr>
                  <td>អ្វីដែលវាចម្លង</td>
                  <td>Repository ទាំងមូល</td>
                  <td>Repository ទាំងមូល រួមទាំង history</td>
                  <td>គ្មានអ្វីទេ៖ វាជាឈ្មោះថ្មីសម្រាប់ commit មួយ</td>
                </tr>
                <tr>
                  <td>បង្កើតដោយ</td>
                  <td>
                    ប៊ូតុង <strong>Fork</strong> ឬ <code>gh repo fork</code>
                  </td>
                  <td>
                    <code>git clone</code>
                  </td>
                  <td>
                    <code>git switch -c</code> ឬ branch selector
                  </td>
                </tr>
                <tr>
                  <td>ប្រើវាដើម្បី</td>
                  <td>រួមចំណែកដោយគ្មាន write access</td>
                  <td>ធ្វើការលើ repository នៅលើកុំព្យូទ័ររបស់អ្នក</td>
                  <td>អភិវឌ្ឍការផ្លាស់ប្ដូរមួយដាច់ដោយឡែក</td>
                </tr>
                <tr>
                  <td>ទំនាក់ទំនងជាមួយ repository ដើម</td>
                  <td>GitHub ស្គាល់ parent ហើយ pull requests ទៅកាន់វា</td>
                  <td>
                    តាម remote <code>origin</code>
                  </td>
                  <td>ជាផ្នែកនៃ repository តែមួយ</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ក្នុងការអនុវត្តជាក់ស្ដែង អ្នកប្រើទាំងបីរួមគ្នា៖ fork project នៅលើ GitHub,
            clone fork របស់អ្នកមកកុំព្យូទ័រ (
            <Link to="/docs/git-clone-from-github">Clone ពី GitHub</Link>)
            ហើយបង្កើត branch សម្រាប់ការផ្លាស់ប្ដូរនីមួយៗ (
            <Link to="/docs/github-send-pull-request">
              ផ្ញើ Pull Request នៅលើ GitHub
            </Link>
            )។
          </p>

          <h2>4. រក្សា fork របស់អ្នកឱ្យទាន់សម័យ</h2>
          <p>
            Fork គឺជារូបថត (snapshot) មួយ។ Commits ថ្មីនៅក្នុង{' '}
            <code>example-org/web-guide</code> មិនលេចឡើងក្នុង fork របស់អ្នកដោយខ្លួនឯង
            ទេ។ ពេល fork របស់អ្នកនៅពីក្រោយ ទំព័ររបស់វានៅលើ GitHub បង្ហាញសារដូចជា{' '}
            <em>This branch is 1 commit behind example-org/web-guide:main</em>។
          </p>
          <h3>នៅលើ GitHub៖ Sync fork</h3>
          <p>
            នៅលើទំព័រ fork របស់អ្នក ចុច <strong>Sync fork</strong> រួចចុច{' '}
            <strong>Update branch</strong>។ GitHub ធ្វើឱ្យ <code>main</code>{' '}
            នៃ fork របស់អ្នកទាន់សម័យជាមួយ repository ដើម។ បន្ទាប់មករត់{' '}
            <code>git pull</code> នៅលើកុំព្យូទ័ររបស់អ្នក ដើម្បីទទួលបាន commits ថ្មី
            នៅ local។ ពី terminal <code>gh repo sync</code> ធ្វើដូចគ្នានេះ។
          </p>
          <h3>នៅលើកុំព្យូទ័ររបស់អ្នក៖ upstream remote</h3>
          <p>
            នៅក្នុង clone នៃ fork របស់អ្នក បន្ថែម repository ដើមជា remote ទីពីរ
            ឈ្មោះ <code>upstream</code> រួច fetch ពីវា ហើយ merge៖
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
 * [new branch]      main       -> upstream/main

$ git switch main
Already on 'main'
Your branch is up to date with 'origin/main'.

$ git merge upstream/main
Updating 54ee407..9034784
Fast-forward
 css-basics.md | 3 +++
 1 file changed, 3 insertions(+)
 create mode 100644 css-basics.md

$ git push origin main
To github.com:your-username/web-guide.git
   54ee407..9034784  main -> main`}</code>
          </pre>
          <p>
            <code>origin</code> គឺជា fork របស់អ្នក ដែលអ្នក push ទៅ។{' '}
            <code>upstream</code> គឺជា repository ដើម ដែលអ្នកគ្រាន់តែ fetch ពីវា។
            Merge នេះជា fast-forward ដូច្នេះ <code>main</code> របស់អ្នកឥឡូវ
            ដូចគ្នាបេះបិទនឹង repository ដើម។ មើល{' '}
            <Link to="/docs/git-remote-advanced">Git Remote Advanced</Link>{' '}
            សម្រាប់ព័ត៌មានបន្ថែមអំពីការធ្វើការជាមួយ remotes ច្រើន។
          </p>
          <div className="doc__note">
            ការ sync នៅតែសាមញ្ញ លុះត្រាតែអ្នកមិនដែល commit ទៅ <code>main</code>{' '}
            នៃ fork របស់អ្នក។ រក្សាការងាររបស់អ្នកនៅលើ branches ពេលនោះ{' '}
            <code>main</code> អាច fast-forward ឱ្យដូច repository ដើមបានជានិច្ច។
          </div>

          <h2>5. គួរដឹង</h2>
          <ul>
            <li>
              Fork នៃ public repository ក៏ជា public ដែរ។ កុំ push
              អ្វីដែលអ្នកមិនចង់ផ្សព្វផ្សាយជាសាធារណៈទៅវា។
            </li>
            <li>
              GitHub Actions workflows ដែលត្រូវបានចម្លងចូល fork មិនដំណើរការទេ
              រហូតដល់អ្នកបើកវានៅក្នុង tab <strong>Actions</strong> នៃ fork។
            </li>
            <li>
              ការលុប fork របស់អ្នក មិនប៉ះពាល់ repository ដើម ឬការងារដែលបាន merge
              ចូលវារួចហើយទេ។
            </li>
          </ul>

          <h2>6. សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>កិច្ចការ</th>
                  <th>របៀប</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>បង្កើត fork</td>
                  <td>
                    <strong>Fork</strong> &rarr; <strong>Create fork</strong> ឬ{' '}
                    <code>gh repo fork example-org/web-guide --clone</code>
                  </td>
                </tr>
                <tr>
                  <td>Sync នៅលើ GitHub</td>
                  <td>
                    <strong>Sync fork</strong> &rarr;{' '}
                    <strong>Update branch</strong> ឬ <code>gh repo sync</code>
                  </td>
                </tr>
                <tr>
                  <td>បន្ថែម repository ដើមជា remote</td>
                  <td>
                    <code>
                      git remote add upstream
                      https://github.com/example-org/web-guide.git
                    </code>
                  </td>
                </tr>
                <tr>
                  <td>Sync នៅលើកុំព្យូទ័ររបស់អ្នក</td>
                  <td>
                    <code>git fetch upstream</code>,{' '}
                    <code>git merge upstream/main</code>,{' '}
                    <code>git push origin main</code>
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
                  href="https://docs.github.com/en/pull-requests"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Pull requests (includes working with forks)
                </a>
              </li>
              <li>
                <a
                  href="https://cli.github.com/manual/gh_repo_fork"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub CLI: gh repo fork
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-remote"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-remote documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-32',
    slug: 'git-clone-from-github',
    title: { en: 'Git Clone from GitHub', km: 'Clone ពី GitHub' },
    categoryId: 'git-contribute',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Cloning downloads a complete copy of a GitHub repository, with its
            whole history, and sets it up so you can pull and push straight
            away. This lesson clones <code>hello-git</code> over HTTPS and SSH,
            looks at what <code>git clone</code> configures for you, clones a
            fork, and covers shallow clones and GitHub CLI.
          </p>

          <h2>1. Clone with HTTPS or SSH</h2>
          <p>
            On the repository page, click the green <strong>Code</strong>{' '}
            button. The <strong>Local</strong> tab offers an HTTPS address, an
            SSH address and a GitHub CLI command. Copy one and give it to{' '}
            <code>git clone</code>:
          </p>
          <pre>
            <code>{`# HTTPS
git clone https://github.com/your-username/hello-git.git

# SSH
git clone git@github.com:your-username/hello-git.git`}</code>
          </pre>
          <p>
            Git creates a folder named after the repository,{' '}
            <code>hello-git</code>, downloads everything into it and prints{' '}
            <code>Cloning into 'hello-git'...</code>, followed by progress lines
            while the data arrives. Both addresses give the same result; they
            differ in how you sign in:
          </p>
          <ul>
            <li>
              <strong>HTTPS</strong> works almost everywhere, even behind strict
              firewalls. Public repositories clone without signing in. To push,
              or to clone a private repository, you authenticate with a personal
              access token, Git Credential Manager or <code>gh auth login</code>
              ; GitHub does not accept your account password for Git.
            </li>
            <li>
              <strong>SSH</strong> uses the key you added in{' '}
              <Link to="/docs/github-add-ssh">GitHub Add SSH</Link>, so there
              are no token prompts. See{' '}
              <Link to="/docs/git-what-is-ssh">Git What is SSH?</Link> for how
              it works.
            </li>
          </ul>

          <h2>2. Choose the folder name and branch</h2>
          <pre>
            <code>{`# Clone into a folder called my-site instead of hello-git
$ git clone git@github.com:your-username/hello-git.git my-site
Cloning into 'my-site'...

# Clone into the current folder (it must be empty)
$ git clone https://github.com/your-username/hello-git.git .
Cloning into '.'...`}</code>
          </pre>
          <p>
            The folder name only matters on your computer: the repository on
            GitHub and the <code>origin</code> address stay the same, and you
            can rename the folder later. To start on a branch other than the
            default one, add <code>--branch</code>:
          </p>
          <pre>
            <code>{`git clone --branch feature/contact-page https://github.com/your-username/hello-git.git`}</code>
          </pre>

          <h2>3. What clone sets up for you</h2>
          <p>Move into the new folder and look around:</p>
          <pre>
            <code>{`$ cd hello-git
$ git remote -v
origin	https://github.com/your-username/hello-git.git (fetch)
origin	https://github.com/your-username/hello-git.git (push)

$ git branch -vv
* main 7dc9e76 [origin/main] Add contact page

$ git branch -a
* main
  remotes/origin/HEAD -> origin/main
  remotes/origin/main`}</code>
          </pre>
          <ul>
            <li>
              A remote named <code>origin</code> that points to the address you
              cloned from.
            </li>
            <li>
              A remote-tracking branch <code>origin/&lt;name&gt;</code> for every
              branch on GitHub, plus <code>origin/HEAD</code>, which marks the
              default branch.
            </li>
            <li>
              One local branch, the default branch <code>main</code>, checked
              out and already tracking <code>origin/main</code>. That is why{' '}
              <code>git pull</code> and <code>git push</code> work right after
              cloning, without <code>-u</code>.
            </li>
            <li>
              The full history: <code>git log</code> shows every commit ever
              made.
            </li>
          </ul>
          <p>
            These settings are stored in the repository's{' '}
            <code>.git/config</code> file:
          </p>
          <pre>
            <code>{`$ git config --get-regexp "^(remote|branch)\\."
remote.origin.url https://github.com/your-username/hello-git.git
remote.origin.fetch +refs/heads/*:refs/remotes/origin/*
branch.main.remote origin
branch.main.merge refs/heads/main`}</code>
          </pre>
          <p>
            Other branches exist only as <code>origin/&lt;name&gt;</code> until
            you switch to them with <code>git switch &lt;name&gt;</code> (see{' '}
            <Link to="/docs/git-pull-branch-from-github">
              Pull Branch from GitHub
            </Link>
            ).
          </p>

          <h2>4. Clone your fork and add upstream</h2>
          <p>
            When you contribute to a project you forked (
            <Link to="/docs/github-fork">GitHub Fork</Link>), clone your fork,
            not the original, because your fork is where you can push. Then add
            the original as <code>upstream</code>:
          </p>
          <pre>
            <code>{`$ git clone git@github.com:your-username/web-guide.git
Cloning into 'web-guide'...
$ cd web-guide
$ git remote add upstream https://github.com/example-org/web-guide.git
$ git remote -v
origin	git@github.com:your-username/web-guide.git (fetch)
origin	git@github.com:your-username/web-guide.git (push)
upstream	https://github.com/example-org/web-guide.git (fetch)
upstream	https://github.com/example-org/web-guide.git (push)`}</code>
          </pre>
          <p>
            <code>origin</code> is your fork, which you read and write.{' '}
            <code>upstream</code> is the original, which you only read. Bring
            its new commits into your <code>main</code> with{' '}
            <code>git fetch upstream</code> and{' '}
            <code>git merge upstream/main</code>.
          </p>

          <h2>5. Shallow clones and GitHub CLI</h2>
          <h3>Shallow clone</h3>
          <p>
            For a very large repository when you only need the latest files,
            for example in an automated build, <code>--depth 1</code> downloads
            just the most recent commit:
          </p>
          <pre>
            <code>{`$ git clone --depth 1 https://github.com/your-username/hello-git.git
Cloning into 'hello-git'...
$ cd hello-git
$ git log --oneline
7dc9e76 (grafted, HEAD -> main, origin/main, origin/HEAD) Add contact page`}</code>
          </pre>
          <p>
            <code>grafted</code> marks the point where history was cut off. A
            shallow clone also fetches only the default branch. If you later
            need the full history, run <code>git fetch --unshallow</code>. For
            everyday development a normal, full clone is the better choice.
          </p>
          <h3>GitHub CLI</h3>
          <pre>
            <code>{`gh repo clone your-username/hello-git

# A folder name works here too
gh repo clone your-username/hello-git my-site`}</code>
          </pre>
          <p>
            <code>gh</code> uses the protocol you chose during{' '}
            <code>gh auth login</code> (HTTPS or SSH). When the repository is a
            fork, <code>gh repo clone</code> also adds the original as a remote
            named <code>upstream</code> for you.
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
                    <code>git clone &lt;url&gt;</code>
                  </td>
                  <td>
                    Copy a repository into a new folder named after it, with{' '}
                    <code>origin</code> and a tracking <code>main</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git clone &lt;url&gt; my-site</code>
                  </td>
                  <td>Clone into a folder with another name</td>
                </tr>
                <tr>
                  <td>
                    <code>git clone --branch &lt;name&gt; &lt;url&gt;</code>
                  </td>
                  <td>Check out a different branch after cloning</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote add upstream &lt;url&gt;</code>
                  </td>
                  <td>Connect a clone of your fork to the original</td>
                </tr>
                <tr>
                  <td>
                    <code>git clone --depth 1 &lt;url&gt;</code>
                  </td>
                  <td>
                    Shallow clone with only the latest commit (
                    <code>git fetch --unshallow</code> to get the rest)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>gh repo clone owner/repo</code>
                  </td>
                  <td>
                    Clone with GitHub CLI; adds <code>upstream</code> for forks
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
                  href="https://git-scm.com/docs/git-clone"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-clone documentation
                </a>
              </li>
              <li>
                <a
                  href="https://cli.github.com/manual/gh_repo_clone"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub CLI: gh repo clone
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/repositories"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Repositories
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            ការ clone ទាញយកច្បាប់ចម្លងពេញលេញនៃ GitHub repository មួយ
            រួមទាំង history ទាំងមូលរបស់វា ហើយរៀបចំវាឱ្យអ្នកអាច pull និង push
            បានភ្លាមៗ។ មេរៀននេះ clone <code>hello-git</code> តាម HTTPS និង SSH
            ពិនិត្យមើលអ្វីដែល <code>git clone</code> កំណត់ឱ្យអ្នក clone fork មួយ
            ហើយនិយាយពី shallow clone និង GitHub CLI។
          </p>

          <h2>1. Clone តាម HTTPS ឬ SSH</h2>
          <p>
            នៅលើទំព័រ repository ចុចប៊ូតុងពណ៌បៃតង <strong>Code</strong>។ Tab{' '}
            <strong>Local</strong> ផ្ដល់អាសយដ្ឋាន HTTPS, អាសយដ្ឋាន SSH និង
            command GitHub CLI។ ចម្លងមួយ ហើយផ្ដល់វាឱ្យ <code>git clone</code>៖
          </p>
          <pre>
            <code>{`# HTTPS
git clone https://github.com/your-username/hello-git.git

# SSH
git clone git@github.com:your-username/hello-git.git`}</code>
          </pre>
          <p>
            Git បង្កើត folder ដែលមានឈ្មោះតាម repository គឺ <code>hello-git</code>{' '}
            ទាញយកអ្វីៗទាំងអស់ចូលក្នុងវា ហើយបង្ហាញ{' '}
            <code>Cloning into 'hello-git'...</code> បន្តដោយបន្ទាត់ progress
            ពេលទិន្នន័យកំពុងមកដល់។ អាសយដ្ឋានទាំងពីរផ្ដល់លទ្ធផលដូចគ្នា
            វាខុសគ្នាត្រង់របៀប sign in៖
          </p>
          <ul>
            <li>
              <strong>HTTPS</strong> ដំណើរការស្ទើរតែគ្រប់កន្លែង សូម្បីតែនៅពីក្រោយ
              firewall តឹងរ៉ឹង។ Public repositories អាច clone បានដោយមិនចាំបាច់ sign
              in។ ដើម្បី push ឬ clone private repository អ្នកត្រូវផ្ទៀងផ្ទាត់ខ្លួនដោយ
              personal access token, Git Credential Manager ឬ{' '}
              <code>gh auth login</code>។ GitHub មិនទទួល password account
              របស់អ្នកសម្រាប់ Git ទេ។
            </li>
            <li>
              <strong>SSH</strong> ប្រើ key ដែលអ្នកបានបន្ថែមក្នុង{' '}
              <Link to="/docs/github-add-ssh">GitHub Add SSH</Link>{' '}
              ដូច្នេះគ្មានការសួរ token ទេ។ មើល{' '}
              <Link to="/docs/git-what-is-ssh">Git What is SSH?</Link>{' '}
              ដើម្បីយល់ពីរបៀបដែលវាដំណើរការ។
            </li>
          </ul>

          <h2>2. ជ្រើសឈ្មោះ folder និង branch</h2>
          <pre>
            <code>{`# Clone into a folder called my-site instead of hello-git
$ git clone git@github.com:your-username/hello-git.git my-site
Cloning into 'my-site'...

# Clone into the current folder (it must be empty)
$ git clone https://github.com/your-username/hello-git.git .
Cloning into '.'...`}</code>
          </pre>
          <p>
            ឈ្មោះ folder សំខាន់តែនៅលើកុំព្យូទ័ររបស់អ្នកប៉ុណ្ណោះ៖ repository
            នៅលើ GitHub និងអាសយដ្ឋាន <code>origin</code> នៅដដែល
            ហើយអ្នកអាចប្ដូរឈ្មោះ folder នៅពេលក្រោយបាន។ ដើម្បីចាប់ផ្ដើមលើ branch
            ផ្សេងពី default branch សូមបន្ថែម <code>--branch</code>៖
          </p>
          <pre>
            <code>{`git clone --branch feature/contact-page https://github.com/your-username/hello-git.git`}</code>
          </pre>

          <h2>3. អ្វីដែល clone រៀបចំឱ្យអ្នក</h2>
          <p>ចូលទៅក្នុង folder ថ្មី ហើយមើលជុំវិញ៖</p>
          <pre>
            <code>{`$ cd hello-git
$ git remote -v
origin	https://github.com/your-username/hello-git.git (fetch)
origin	https://github.com/your-username/hello-git.git (push)

$ git branch -vv
* main 7dc9e76 [origin/main] Add contact page

$ git branch -a
* main
  remotes/origin/HEAD -> origin/main
  remotes/origin/main`}</code>
          </pre>
          <ul>
            <li>
              Remote មួយឈ្មោះ <code>origin</code> ដែលចង្អុលទៅអាសយដ្ឋានដែលអ្នក
              clone ពី។
            </li>
            <li>
              Remote-tracking branch <code>origin/&lt;name&gt;</code> សម្រាប់
              branch នីមួយៗនៅលើ GitHub បូកនឹង <code>origin/HEAD</code>{' '}
              ដែលសម្គាល់ default branch។
            </li>
            <li>
              Local branch មួយ គឺ default branch <code>main</code> ដែលត្រូវបាន
              checkout ហើយ track <code>origin/main</code> រួចជាស្រេច។ នេះហើយជាមូលហេតុ
              ដែល <code>git pull</code> និង <code>git push</code> ដំណើរការភ្លាម
              ក្រោយពេល clone ដោយមិនចាំបាច់ <code>-u</code>។
            </li>
            <li>
              History ពេញលេញ៖ <code>git log</code> បង្ហាញគ្រប់ commit
              ដែលធ្លាប់បានធ្វើ។
            </li>
          </ul>
          <p>
            ការកំណត់ទាំងនេះត្រូវបានរក្សាទុកក្នុង file <code>.git/config</code>{' '}
            របស់ repository៖
          </p>
          <pre>
            <code>{`$ git config --get-regexp "^(remote|branch)\\."
remote.origin.url https://github.com/your-username/hello-git.git
remote.origin.fetch +refs/heads/*:refs/remotes/origin/*
branch.main.remote origin
branch.main.merge refs/heads/main`}</code>
          </pre>
          <p>
            Branches ផ្សេងទៀតមានត្រឹមជា <code>origin/&lt;name&gt;</code>{' '}
            រហូតដល់អ្នក switch ទៅវាដោយ <code>git switch &lt;name&gt;</code> (មើល{' '}
            <Link to="/docs/git-pull-branch-from-github">
              Pull Branch ពី GitHub
            </Link>
            )។
          </p>

          <h2>4. Clone fork របស់អ្នក ហើយបន្ថែម upstream</h2>
          <p>
            ពេលអ្នករួមចំណែកលើ project ដែលអ្នកបាន fork (
            <Link to="/docs/github-fork">GitHub Fork</Link>) សូម clone fork
            របស់អ្នក មិនមែន repository ដើមទេ ព្រោះ fork របស់អ្នកជាកន្លែងដែលអ្នកអាច
            push បាន។ បន្ទាប់មកបន្ថែម repository ដើមជា <code>upstream</code>៖
          </p>
          <pre>
            <code>{`$ git clone git@github.com:your-username/web-guide.git
Cloning into 'web-guide'...
$ cd web-guide
$ git remote add upstream https://github.com/example-org/web-guide.git
$ git remote -v
origin	git@github.com:your-username/web-guide.git (fetch)
origin	git@github.com:your-username/web-guide.git (push)
upstream	https://github.com/example-org/web-guide.git (fetch)
upstream	https://github.com/example-org/web-guide.git (push)`}</code>
          </pre>
          <p>
            <code>origin</code> គឺជា fork របស់អ្នក ដែលអ្នកអាន និងសរសេរបាន។{' '}
            <code>upstream</code> គឺជា repository ដើម ដែលអ្នកគ្រាន់តែអានប៉ុណ្ណោះ។
            នាំ commits ថ្មីរបស់វាចូល <code>main</code> របស់អ្នកដោយ{' '}
            <code>git fetch upstream</code> និង <code>git merge upstream/main</code>។
          </p>

          <h2>5. Shallow clone និង GitHub CLI</h2>
          <h3>Shallow clone</h3>
          <p>
            សម្រាប់ repository ធំខ្លាំង ពេលអ្នកត្រូវការតែ files ចុងក្រោយ ឧទាហរណ៍
            ក្នុង build ស្វ័យប្រវត្តិ <code>--depth 1</code> ទាញយកតែ commit
            ចុងក្រោយបំផុតប៉ុណ្ណោះ៖
          </p>
          <pre>
            <code>{`$ git clone --depth 1 https://github.com/your-username/hello-git.git
Cloning into 'hello-git'...
$ cd hello-git
$ git log --oneline
7dc9e76 (grafted, HEAD -> main, origin/main, origin/HEAD) Add contact page`}</code>
          </pre>
          <p>
            <code>grafted</code> សម្គាល់ចំណុចដែល history ត្រូវបានកាត់ចោល។ Shallow
            clone ក៏ fetch តែ default branch ប៉ុណ្ណោះ។ បើក្រោយមកអ្នកត្រូវការ history
            ពេញលេញ សូមរត់ <code>git fetch --unshallow</code>។
            សម្រាប់ការអភិវឌ្ឍប្រចាំថ្ងៃ clone ធម្មតាពេញលេញគឺជាជម្រើសល្អជាង។
          </p>
          <h3>GitHub CLI</h3>
          <pre>
            <code>{`gh repo clone your-username/hello-git

# A folder name works here too
gh repo clone your-username/hello-git my-site`}</code>
          </pre>
          <p>
            <code>gh</code> ប្រើ protocol ដែលអ្នកបានជ្រើសនៅពេល{' '}
            <code>gh auth login</code> (HTTPS ឬ SSH)។ ពេល repository ជា fork{' '}
            <code>gh repo clone</code> ក៏បន្ថែម repository ដើមជា remote ឈ្មោះ{' '}
            <code>upstream</code> ឱ្យអ្នកដែរ។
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
                    <code>git clone &lt;url&gt;</code>
                  </td>
                  <td>
                    ចម្លង repository ចូល folder ថ្មីដែលមានឈ្មោះតាមវា ជាមួយ{' '}
                    <code>origin</code> និង <code>main</code> ដែល track រួច
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>git clone &lt;url&gt; my-site</code>
                  </td>
                  <td>Clone ចូល folder ដែលមានឈ្មោះផ្សេង</td>
                </tr>
                <tr>
                  <td>
                    <code>git clone --branch &lt;name&gt; &lt;url&gt;</code>
                  </td>
                  <td>Checkout branch ផ្សេងក្រោយពេល clone</td>
                </tr>
                <tr>
                  <td>
                    <code>git remote add upstream &lt;url&gt;</code>
                  </td>
                  <td>ភ្ជាប់ clone នៃ fork របស់អ្នកទៅ repository ដើម</td>
                </tr>
                <tr>
                  <td>
                    <code>git clone --depth 1 &lt;url&gt;</code>
                  </td>
                  <td>
                    Shallow clone ដែលមានតែ commit ចុងក្រោយ (
                    <code>git fetch --unshallow</code> ដើម្បីយកផ្នែកដែលនៅសល់)
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>gh repo clone owner/repo</code>
                  </td>
                  <td>
                    Clone ដោយ GitHub CLI ហើយបន្ថែម <code>upstream</code>{' '}
                    សម្រាប់ forks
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
                  href="https://git-scm.com/docs/git-clone"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-clone documentation
                </a>
              </li>
              <li>
                <a
                  href="https://cli.github.com/manual/gh_repo_clone"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub CLI: gh repo clone
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/en/repositories"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Repositories
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'git-tut-33',
    slug: 'github-send-pull-request',
    title: {
      en: 'GitHub Send Pull Request',
      km: 'ផ្ញើ Pull Request នៅលើ GitHub',
    },
    categoryId: 'git-contribute',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A pull request is how you offer your changes to a project you do not
            control. This lesson walks through the whole contribution flow for{' '}
            <code>example-org/web-guide</code>: fork, clone, branch, commit, push
            to your fork, open the pull request, answer the review, and clean up
            after the merge.
          </p>

          <h2>1. The contribution flow at a glance</h2>
          <ol>
            <li>
              Fork <code>example-org/web-guide</code> to{' '}
              <code>your-username/web-guide</code> (
              <Link to="/docs/github-fork">GitHub Fork</Link>).
            </li>
            <li>
              Clone your fork and add <code>upstream</code> (
              <Link to="/docs/git-clone-from-github">Git Clone from GitHub</Link>
              ).
            </li>
            <li>Create a branch for your change.</li>
            <li>Commit, and push the branch to your fork.</li>
            <li>
              Open a pull request from your fork's branch to the original's{' '}
              <code>main</code>.
            </li>
            <li>
              Answer the review and push more commits until it is approved and
              the checks pass.
            </li>
            <li>
              A maintainer merges; you sync your fork and delete the branch.
            </li>
          </ol>
          <p>
            Before you start, read the project's <code>CONTRIBUTING.md</code>{' '}
            file if it has one: it may ask you to open an issue first, follow a
            branch-naming style or run tests. For anything bigger than a typo,
            check that an issue exists, or open one and ask whether the change
            is welcome. Steps 1 and 2 look like this:
          </p>
          <pre>
            <code>{`# After clicking Fork on GitHub:
git clone git@github.com:your-username/web-guide.git
cd web-guide
git remote add upstream https://github.com/example-org/web-guide.git
git fetch upstream`}</code>
          </pre>

          <h2>2. Branch, commit and push to your fork</h2>
          <p>
            Always work on a new branch, never on <code>main</code>. It keeps{' '}
            <code>main</code> easy to sync and lets you have several pull
            requests open at once. Here the change fixes a typo in{' '}
            <code>html-basics.md</code>:
          </p>
          <pre>
            <code>{`$ git switch -c fix/html-basics-typo
Switched to a new branch 'fix/html-basics-typo'

# fix the typo, then check the change:
$ git diff
diff --git a/html-basics.md b/html-basics.md
index b6fce6e..08c9c8d 100644
--- a/html-basics.md
+++ b/html-basics.md
@@ -1,4 +1,4 @@
 # HTML basics
 
 HTML describes the structure of a web page.
-The main heading is writen with the h1 element.
+The main heading is written with the h1 element.`}</code>
          </pre>
          <pre>
            <code>{`$ git add html-basics.md
$ git commit -m "Fix typo in HTML basics chapter"
[fix/html-basics-typo 28fcce4] Fix typo in HTML basics chapter
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git push -u origin fix/html-basics-typo
To github.com:your-username/web-guide.git
 * [new branch]      fix/html-basics-typo -> fix/html-basics-typo
branch 'fix/html-basics-typo' set up to track 'origin/fix/html-basics-typo'.`}</code>
          </pre>
          <p>
            You push to <code>origin</code>, your fork, because you cannot push
            to <code>upstream</code>. GitHub's reply to the push includes a link
            for creating a pull request (see{' '}
            <Link to="/docs/git-push-branch-to-github">Push Branch to GitHub</Link>
            ). If your fork's <code>main</code> is out of date, sync it before
            you create the branch, so your change starts from the latest work.
          </p>

          <h2>3. Open the pull request</h2>
          <p>
            Open either repository on GitHub. You will usually see a{' '}
            <strong>Compare &amp; pull request</strong> banner for the branch
            you just pushed; click it. Otherwise, on your fork click{' '}
            <strong>Contribute &rarr; Open pull request</strong>, or on the
            original's <strong>Pull requests</strong> tab click{' '}
            <strong>New pull request</strong> and then{' '}
            <strong>compare across forks</strong>.
          </p>
          <p>The bar at the top of the page decides what is merged where:</p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Value</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>base repository</td>
                  <td>
                    <code>example-org/web-guide</code>
                  </td>
                  <td>The repository that receives the change</td>
                </tr>
                <tr>
                  <td>base</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>The branch your change is merged into</td>
                </tr>
                <tr>
                  <td>head repository</td>
                  <td>
                    <code>your-username/web-guide</code>
                  </td>
                  <td>Where your commits are</td>
                </tr>
                <tr>
                  <td>compare</td>
                  <td>
                    <code>fix/html-basics-typo</code>
                  </td>
                  <td>The branch that holds your commits</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The arrow between them points from head to base. Below the bar,
            check the list of commits and changed files: it should contain your
            change and nothing else. Then write a clear title and description:
          </p>
          <pre>
            <code>{`Title: Fix typo in HTML basics chapter

## What
Corrects "writen" to "written" in html-basics.md.

## Why
Typos make the guide harder to read for beginners.

## How to check
Read the second paragraph of html-basics.md.

Closes #7`}</code>
          </pre>
          <p>
            <code>Closes #7</code> links the pull request to issue 7 of the
            project and closes that issue when the pull request is merged. Keep
            the option that allows edits by maintainers ticked, so they can push
            small fixes to your branch. Then click{' '}
            <strong>Create pull request</strong>.
          </p>
          <h3>Draft pull requests</h3>
          <p>
            If the work is not ready yet, open the menu on the arrow next to the
            button and choose <strong>Create draft pull request</strong>. A
            draft cannot be merged, and reviewers can see that it is still in
            progress. When you are done, click{' '}
            <strong>Ready for review</strong>.
          </p>

          <h2>4. Reviews, requested changes and checks</h2>
          <p>
            Maintainers review your change in the{' '}
            <strong>Files changed</strong> tab and submit a review that is a{' '}
            <strong>Comment</strong>, an <strong>Approve</strong> or a{' '}
            <strong>Request changes</strong>. Answer comments in the
            conversation, and make fixes by pushing more commits to the same
            branch. Do not open a new pull request:
          </p>
          <pre>
            <code>{`# edit html-basics.md as the reviewer asked, then:
$ git add html-basics.md
$ git commit -m "Format h1 as inline code"
[fix/html-basics-typo d2badc7] Format h1 as inline code
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git push
To github.com:your-username/web-guide.git
   28fcce4..d2badc7  fix/html-basics-typo -> fix/html-basics-typo`}</code>
          </pre>
          <p>
            The new commit appears in the pull request straight away. Resolve
            the conversations you have dealt with, and use the re-request review
            button next to the reviewer's name to ask for another look.
          </p>
          <p>
            Many projects also run <strong>status checks</strong>, such as tests
            in GitHub Actions, on every push to a pull request. Near the merge
            button GitHub lists each check with a green tick, a red cross, or a
            yellow dot while it is running. Click <strong>Details</strong> to
            read the log of a failed check, fix the problem locally, then commit
            and push again. For first-time contributors, a maintainer may have
            to approve the workflow run before the checks start.
          </p>
          <div className="doc__note">
            If the maintainers ask you to rebase or squash your commits, you
            rewrite the branch and have to force-push it. Use{' '}
            <code>git push --force-with-lease</code>, which refuses to overwrite
            commits on GitHub that you have not seen, and never force-push a
            branch that other people work on. See{' '}
            <Link to="/docs/git-rebase">Git Rebase</Link>.
          </div>

          <h2>5. Merge, then sync and clean up</h2>
          <p>
            A maintainer merges the pull request. The repository's settings
            decide which merge methods are allowed:
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Method</th>
                  <th>What lands on main</th>
                  <th>Good for</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Create a merge commit</td>
                  <td>
                    All your commits, plus a merge commit that joins the branch
                  </td>
                  <td>Keeping the complete history of the branch</td>
                </tr>
                <tr>
                  <td>Squash and merge</td>
                  <td>One new commit that contains all your changes</td>
                  <td>Small changes; a tidy one-commit-per-pull-request history</td>
                </tr>
                <tr>
                  <td>Rebase and merge</td>
                  <td>
                    Your commits copied onto the tip of <code>main</code>, with
                    no merge commit
                  </td>
                  <td>A straight-line history that keeps every commit</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            After the merge, GitHub offers a <strong>Delete branch</strong>{' '}
            button; click it to remove the branch from your fork. Then update
            your computer and your fork:
          </p>
          <pre>
            <code>{`$ git switch main
Switched to branch 'main'
Your branch is up to date with 'origin/main'.

$ git pull upstream main
From https://github.com/example-org/web-guide
 * branch            main       -> FETCH_HEAD
   d9f5706..ad20ebb  main       -> upstream/main
Updating d9f5706..ad20ebb
Fast-forward
 html-basics.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git push origin main
To github.com:your-username/web-guide.git
   d9f5706..ad20ebb  main -> main

$ git branch -d fix/html-basics-typo
Deleted branch fix/html-basics-typo (was d2badc7).

$ git fetch --prune origin
From github.com:your-username/web-guide
 - [deleted]         (none)     -> origin/fix/html-basics-typo`}</code>
          </pre>
          <p>
            <code>git pull upstream main</code> brings the merged change from
            the original, and <code>git push origin main</code> brings your fork
            up to date (the <strong>Sync fork</strong> button does the same on
            GitHub). This example used a merge commit, so{' '}
            <code>git branch -d</code> could see that your commits were merged.
          </p>
          <div className="doc__note">
            With squash or rebase merging, <code>main</code> receives new
            commits with different IDs from yours, so Git may not recognise your
            branch as merged and <code>git branch -d</code> refuses:
            <pre>
              <code>{`error: the branch 'fix/html-basics-typo' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D fix/html-basics-typo'
hint: Disable this message with "git config set advice.forceDeleteBranch false"`}</code>
            </pre>
            Check on GitHub that the pull request shows <strong>Merged</strong>,
            then delete it with{' '}
            <code>git branch -D fix/html-basics-typo</code>. <code>-D</code>{' '}
            deletes without checking, so use it only when you are sure.
          </div>

          <h2>6. Use GitHub CLI instead</h2>
          <p>
            After <code>gh auth login</code>, you can open and follow the pull
            request from the terminal:
          </p>
          <pre>
            <code>{`gh pr create --repo example-org/web-guide --base main \\
  --head your-username:fix/html-basics-typo \\
  --title "Fix typo in HTML basics chapter" \\
  --body "Corrects a typo in html-basics.md. Closes #7"

gh pr status
gh pr checks
gh pr view --web`}</code>
          </pre>
          <p>
            <code>--repo</code> selects the base repository, <code>--base</code>{' '}
            the base branch, and <code>--head</code> the branch with your
            commits, written as <code>user:branch</code>. Add{' '}
            <code>--draft</code> to open a draft pull request, or use{' '}
            <code>--web</code> to finish the form in the browser.{' '}
            <code>gh pr status</code> shows your pull requests,{' '}
            <code>gh pr checks</code> their checks, and{' '}
            <code>gh pr view --web</code> opens the current one on GitHub.
          </p>

          <h2>7. Summary</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>Step</th>
                  <th>How</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Fork and clone</td>
                  <td>
                    <strong>Fork</strong> button, <code>git clone</code> your
                    fork, <code>git remote add upstream &lt;url&gt;</code>
                  </td>
                </tr>
                <tr>
                  <td>Branch, commit, push</td>
                  <td>
                    <code>git switch -c fix/…</code>, <code>git commit</code>,{' '}
                    <code>git push -u origin fix/…</code>
                  </td>
                </tr>
                <tr>
                  <td>Open the pull request</td>
                  <td>
                    <strong>Compare &amp; pull request</strong>; base{' '}
                    <code>example-org/web-guide:main</code> &larr; head{' '}
                    <code>your-username/web-guide:fix/…</code>
                  </td>
                </tr>
                <tr>
                  <td>Answer the review</td>
                  <td>Push more commits to the same branch</td>
                </tr>
                <tr>
                  <td>After the merge</td>
                  <td>
                    <strong>Delete branch</strong>,{' '}
                    <code>git pull upstream main</code>,{' '}
                    <code>git push origin main</code>,{' '}
                    <code>git branch -d</code>
                  </td>
                </tr>
                <tr>
                  <td>From the terminal</td>
                  <td>
                    <code>gh pr create</code>, <code>gh pr status</code>,{' '}
                    <code>gh pr checks</code>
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
                  href="https://docs.github.com/en/pull-requests"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Pull requests
                </a>
              </li>
              <li>
                <a
                  href="https://cli.github.com/manual/gh_pr_create"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub CLI: gh pr create
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-push"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-push documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Pull request គឺជាវិធីដែលអ្នកផ្ដល់ការផ្លាស់ប្ដូររបស់អ្នកទៅ project
            ដែលអ្នកមិនបានគ្រប់គ្រង។ មេរៀននេះនាំអ្នកឆ្លងកាត់ដំណើរការរួមចំណែកទាំងមូល
            សម្រាប់ <code>example-org/web-guide</code>៖ fork, clone, branch, commit,
            push ទៅ fork របស់អ្នក, បើក pull request, ឆ្លើយតប review
            និងសម្អាតក្រោយពេល merge។
          </p>

          <h2>1. ទិដ្ឋភាពទូទៅនៃដំណើរការរួមចំណែក</h2>
          <ol>
            <li>
              Fork <code>example-org/web-guide</code> ទៅជា{' '}
              <code>your-username/web-guide</code> (
              <Link to="/docs/github-fork">GitHub Fork</Link>)។
            </li>
            <li>
              Clone fork របស់អ្នក ហើយបន្ថែម <code>upstream</code> (
              <Link to="/docs/git-clone-from-github">Clone ពី GitHub</Link>)។
            </li>
            <li>បង្កើត branch សម្រាប់ការផ្លាស់ប្ដូររបស់អ្នក។</li>
            <li>Commit ហើយ push branch ទៅ fork របស់អ្នក។</li>
            <li>
              បើក pull request ពី branch នៃ fork របស់អ្នក ទៅ <code>main</code>{' '}
              នៃ repository ដើម។
            </li>
            <li>
              ឆ្លើយតប review ហើយ push commits បន្ថែម រហូតដល់វាត្រូវបាន approve
              ហើយ checks ជាប់។
            </li>
            <li>
              អ្នកថែទាំម្នាក់ merge បន្ទាប់មកអ្នក sync fork របស់អ្នក ហើយលុប branch។
            </li>
          </ol>
          <p>
            មុនពេលចាប់ផ្ដើម សូមអាន file <code>CONTRIBUTING.md</code> របស់ project
            បើមាន៖ វាអាចស្នើឱ្យអ្នកបើក issue ជាមុន ធ្វើតាមរបៀបដាក់ឈ្មោះ branch
            ឬរត់ tests។ សម្រាប់អ្វីដែលធំជាងការកែអក្ខរាវិរុទ្ធ សូមពិនិត្យថាមាន issue
            រួចហើយ ឬបើក issue មួយ ហើយសួរថាការផ្លាស់ប្ដូរនោះត្រូវបានស្វាគមន៍ឬទេ។
            ជំហានទី 1 និងទី 2 មើលទៅដូចនេះ៖
          </p>
          <pre>
            <code>{`# After clicking Fork on GitHub:
git clone git@github.com:your-username/web-guide.git
cd web-guide
git remote add upstream https://github.com/example-org/web-guide.git
git fetch upstream`}</code>
          </pre>

          <h2>2. Branch, commit ហើយ push ទៅ fork របស់អ្នក</h2>
          <p>
            ត្រូវធ្វើការលើ branch ថ្មីជានិច្ច កុំធ្វើលើ <code>main</code>។
            វាធ្វើឱ្យ <code>main</code> ងាយ sync ហើយអនុញ្ញាតឱ្យអ្នកមាន pull
            requests ច្រើនបើកក្នុងពេលតែមួយ។ នៅទីនេះ ការផ្លាស់ប្ដូរគឺកែអក្ខរាវិរុទ្ធក្នុង{' '}
            <code>html-basics.md</code>៖
          </p>
          <pre>
            <code>{`$ git switch -c fix/html-basics-typo
Switched to a new branch 'fix/html-basics-typo'

# fix the typo, then check the change:
$ git diff
diff --git a/html-basics.md b/html-basics.md
index b6fce6e..08c9c8d 100644
--- a/html-basics.md
+++ b/html-basics.md
@@ -1,4 +1,4 @@
 # HTML basics
 
 HTML describes the structure of a web page.
-The main heading is writen with the h1 element.
+The main heading is written with the h1 element.`}</code>
          </pre>
          <pre>
            <code>{`$ git add html-basics.md
$ git commit -m "Fix typo in HTML basics chapter"
[fix/html-basics-typo 28fcce4] Fix typo in HTML basics chapter
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git push -u origin fix/html-basics-typo
To github.com:your-username/web-guide.git
 * [new branch]      fix/html-basics-typo -> fix/html-basics-typo
branch 'fix/html-basics-typo' set up to track 'origin/fix/html-basics-typo'.`}</code>
          </pre>
          <p>
            អ្នក push ទៅ <code>origin</code> ដែលជា fork របស់អ្នក ព្រោះអ្នកមិនអាច
            push ទៅ <code>upstream</code> បានទេ។ ការឆ្លើយតបរបស់ GitHub ចំពោះការ
            push មានតំណសម្រាប់បង្កើត pull request (មើល{' '}
            <Link to="/docs/git-push-branch-to-github">Push Branch ទៅ GitHub</Link>
            )។ បើ <code>main</code> នៃ fork របស់អ្នកហួសសម័យ សូម sync វាមុនពេល
            បង្កើត branch ដើម្បីឱ្យការផ្លាស់ប្ដូររបស់អ្នកចាប់ផ្ដើមពីការងារថ្មីបំផុត។
          </p>

          <h2>3. បើក pull request</h2>
          <p>
            បើក repository ណាមួយក្នុងចំណោមទាំងពីរនៅលើ GitHub។ ជាធម្មតាអ្នកនឹងឃើញ
            ផ្ទាំង <strong>Compare &amp; pull request</strong> សម្រាប់ branch
            ដែលអ្នកទើបនឹង push សូមចុចវា។ បើមិនឃើញទេ នៅលើ fork របស់អ្នកចុច{' '}
            <strong>Contribute &rarr; Open pull request</strong> ឬនៅលើ tab{' '}
            <strong>Pull requests</strong> នៃ repository ដើម ចុច{' '}
            <strong>New pull request</strong> រួចចុច{' '}
            <strong>compare across forks</strong>។
          </p>
          <p>របារនៅខាងលើទំព័រកំណត់ថាអ្វីត្រូវ merge ទៅណា៖</p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ប្រអប់</th>
                  <th>តម្លៃ</th>
                  <th>អត្ថន័យ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>base repository</td>
                  <td>
                    <code>example-org/web-guide</code>
                  </td>
                  <td>Repository ដែលទទួលការផ្លាស់ប្ដូរ</td>
                </tr>
                <tr>
                  <td>base</td>
                  <td>
                    <code>main</code>
                  </td>
                  <td>Branch ដែលការផ្លាស់ប្ដូររបស់អ្នកត្រូវបាន merge ចូល</td>
                </tr>
                <tr>
                  <td>head repository</td>
                  <td>
                    <code>your-username/web-guide</code>
                  </td>
                  <td>កន្លែងដែល commits របស់អ្នកស្ថិតនៅ</td>
                </tr>
                <tr>
                  <td>compare</td>
                  <td>
                    <code>fix/html-basics-typo</code>
                  </td>
                  <td>Branch ដែលផ្ទុក commits របស់អ្នក</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            សញ្ញាព្រួញនៅចន្លោះពួកវាចង្អុលពី head ទៅ base។ នៅខាងក្រោមរបារ
            សូមពិនិត្យបញ្ជី commits និង files ដែលបានផ្លាស់ប្ដូរ៖
            វាគួរមានតែការផ្លាស់ប្ដូររបស់អ្នក គ្មានអ្វីផ្សេងទៀតទេ។ បន្ទាប់មកសរសេរ
            title និង description ឱ្យច្បាស់៖
          </p>
          <pre>
            <code>{`Title: Fix typo in HTML basics chapter

## What
Corrects "writen" to "written" in html-basics.md.

## Why
Typos make the guide harder to read for beginners.

## How to check
Read the second paragraph of html-basics.md.

Closes #7`}</code>
          </pre>
          <p>
            <code>Closes #7</code> ភ្ជាប់ pull request ទៅ issue លេខ 7 នៃ project
            ហើយបិទ issue នោះនៅពេល pull request ត្រូវបាន merge។ ទុកជម្រើស
            ដែលអនុញ្ញាតឱ្យអ្នកថែទាំកែ (allow edits by maintainers) ឱ្យនៅធីក
            ដើម្បីឱ្យពួកគេអាច push ការកែតូចៗទៅ branch របស់អ្នកបាន។ បន្ទាប់មកចុច{' '}
            <strong>Create pull request</strong>។
          </p>
          <h3>Draft pull requests</h3>
          <p>
            បើការងារមិនទាន់រួចរាល់ សូមបើកម៉ឺនុយនៅលើសញ្ញាព្រួញក្បែរប៊ូតុង
            ហើយជ្រើស <strong>Create draft pull request</strong>។ Draft មិនអាច
            merge បានទេ ហើយអ្នក review អាចដឹងថាវានៅតែកំពុងធ្វើ។ ពេលអ្នកធ្វើរួច
            សូមចុច <strong>Ready for review</strong>។
          </p>

          <h2>4. Reviews, requested changes និង checks</h2>
          <p>
            អ្នកថែទាំ review ការផ្លាស់ប្ដូររបស់អ្នកនៅក្នុង tab{' '}
            <strong>Files changed</strong> ហើយដាក់ review ដែលជា{' '}
            <strong>Comment</strong>, <strong>Approve</strong> ឬ{' '}
            <strong>Request changes</strong>។ ឆ្លើយ comments នៅក្នុង conversation
            ហើយកែដោយ push commits បន្ថែមទៅ branch ដដែល។ កុំបើក pull request ថ្មី៖
          </p>
          <pre>
            <code>{`# edit html-basics.md as the reviewer asked, then:
$ git add html-basics.md
$ git commit -m "Format h1 as inline code"
[fix/html-basics-typo d2badc7] Format h1 as inline code
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git push
To github.com:your-username/web-guide.git
   28fcce4..d2badc7  fix/html-basics-typo -> fix/html-basics-typo`}</code>
          </pre>
          <p>
            Commit ថ្មីលេចឡើងក្នុង pull request ភ្លាមៗ។ Resolve conversations
            ដែលអ្នកបានដោះស្រាយរួច ហើយប្រើប៊ូតុង re-request review
            ក្បែរឈ្មោះអ្នក review ដើម្បីស្នើឱ្យគេមើលម្ដងទៀត។
          </p>
          <p>
            Projects ជាច្រើនក៏ដំណើរការ <strong>status checks</strong> ដូចជា tests
            ក្នុង GitHub Actions រាល់ពេល push ទៅ pull request ដែរ។ នៅជិតប៊ូតុង
            merge, GitHub រាយ check នីមួយៗជាមួយសញ្ញាធីកពណ៌បៃតង ខ្វែងពណ៌ក្រហម
            ឬចំណុចពណ៌លឿងពេលវាកំពុងដំណើរការ។ ចុច <strong>Details</strong>{' '}
            ដើម្បីអាន log នៃ check ដែលបរាជ័យ កែបញ្ហានៅ local រួច commit និង push
            ម្ដងទៀត។ សម្រាប់អ្នករួមចំណែកលើកដំបូង អ្នកថែទាំប្រហែលជាត្រូវ approve
            ការដំណើរការ workflow មុនពេល checks ចាប់ផ្ដើម។
          </p>
          <div className="doc__note">
            បើអ្នកថែទាំស្នើឱ្យអ្នក rebase ឬ squash commits របស់អ្នក
            អ្នកនឹងសរសេរ branch ឡើងវិញ ហើយត្រូវ force-push វា។ សូមប្រើ{' '}
            <code>git push --force-with-lease</code> ដែលបដិសេធមិន overwrite
            commits នៅលើ GitHub ដែលអ្នកមិនទាន់បានឃើញ ហើយកុំ force-push branch
            ដែលអ្នកដទៃកំពុងធ្វើការលើវាជាដាច់ខាត។ មើល{' '}
            <Link to="/docs/git-rebase">Git Rebase</Link>។
          </div>

          <h2>5. Merge រួច sync និងសម្អាត</h2>
          <p>
            អ្នកថែទាំម្នាក់ merge pull request។ ការកំណត់របស់ repository
            កំណត់ថាវិធី merge ណាខ្លះត្រូវបានអនុញ្ញាត៖
          </p>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>វិធី</th>
                  <th>អ្វីដែលចូលដល់ main</th>
                  <th>សមស្របសម្រាប់</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Create a merge commit</td>
                  <td>Commits ទាំងអស់របស់អ្នក បូកនឹង merge commit ដែលភ្ជាប់ branch</td>
                  <td>រក្សា history ពេញលេញនៃ branch</td>
                </tr>
                <tr>
                  <td>Squash and merge</td>
                  <td>Commit ថ្មីមួយដែលមានការផ្លាស់ប្ដូរទាំងអស់របស់អ្នក</td>
                  <td>
                    ការផ្លាស់ប្ដូរតូចៗ៖ history ស្អាតដែលមាន commit មួយក្នុងមួយ pull
                    request
                  </td>
                </tr>
                <tr>
                  <td>Rebase and merge</td>
                  <td>
                    Commits របស់អ្នកត្រូវបានចម្លងទៅលើចុងនៃ <code>main</code>{' '}
                    ដោយគ្មាន merge commit
                  </td>
                  <td>History ជាបន្ទាត់ត្រង់ ដែលរក្សា commit នីមួយៗ</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            ក្រោយពេល merge, GitHub ផ្ដល់ប៊ូតុង <strong>Delete branch</strong>{' '}
            សូមចុចវាដើម្បីលុប branch ពី fork របស់អ្នក។ បន្ទាប់មក update
            កុំព្យូទ័រ និង fork របស់អ្នក៖
          </p>
          <pre>
            <code>{`$ git switch main
Switched to branch 'main'
Your branch is up to date with 'origin/main'.

$ git pull upstream main
From https://github.com/example-org/web-guide
 * branch            main       -> FETCH_HEAD
   d9f5706..ad20ebb  main       -> upstream/main
Updating d9f5706..ad20ebb
Fast-forward
 html-basics.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git push origin main
To github.com:your-username/web-guide.git
   d9f5706..ad20ebb  main -> main

$ git branch -d fix/html-basics-typo
Deleted branch fix/html-basics-typo (was d2badc7).

$ git fetch --prune origin
From github.com:your-username/web-guide
 - [deleted]         (none)     -> origin/fix/html-basics-typo`}</code>
          </pre>
          <p>
            <code>git pull upstream main</code> នាំការផ្លាស់ប្ដូរដែលបាន merge
            ពី repository ដើម ហើយ <code>git push origin main</code> ធ្វើឱ្យ fork
            របស់អ្នកទាន់សម័យ (ប៊ូតុង <strong>Sync fork</strong> ធ្វើដូចគ្នានៅលើ
            GitHub)។ ឧទាហរណ៍នេះប្រើ merge commit ដូច្នេះ{' '}
            <code>git branch -d</code> អាចមើលឃើញថា commits របស់អ្នកត្រូវបាន
            merge ហើយ។
          </p>
          <div className="doc__note">
            ជាមួយ squash ឬ rebase merging, <code>main</code> ទទួល commits
            ថ្មីដែលមាន IDs ខុសពីរបស់អ្នក ដូច្នេះ Git ប្រហែលជាមិនស្គាល់ថា branch
            របស់អ្នកត្រូវបាន merge ហើយ <code>git branch -d</code> បដិសេធ៖
            <pre>
              <code>{`error: the branch 'fix/html-basics-typo' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D fix/html-basics-typo'
hint: Disable this message with "git config set advice.forceDeleteBranch false"`}</code>
            </pre>
            ពិនិត្យនៅលើ GitHub ថា pull request បង្ហាញ <strong>Merged</strong>{' '}
            រួចលុបវាដោយ <code>git branch -D fix/html-basics-typo</code>។{' '}
            <code>-D</code> លុបដោយមិនពិនិត្យ ដូច្នេះប្រើវាតែពេលអ្នកប្រាកដប៉ុណ្ណោះ។
          </div>

          <h2>6. ប្រើ GitHub CLI ជំនួសវិញ</h2>
          <p>
            បន្ទាប់ពី <code>gh auth login</code> អ្នកអាចបើក និងតាមដាន pull request
            ពី terminal បាន៖
          </p>
          <pre>
            <code>{`gh pr create --repo example-org/web-guide --base main \\
  --head your-username:fix/html-basics-typo \\
  --title "Fix typo in HTML basics chapter" \\
  --body "Corrects a typo in html-basics.md. Closes #7"

gh pr status
gh pr checks
gh pr view --web`}</code>
          </pre>
          <p>
            <code>--repo</code> ជ្រើស base repository, <code>--base</code> ជ្រើស
            base branch ហើយ <code>--head</code> ជ្រើស branch ដែលមាន commits
            របស់អ្នក ដោយសរសេរជា <code>user:branch</code>។ បន្ថែម{' '}
            <code>--draft</code> ដើម្បីបើក draft pull request ឬប្រើ{' '}
            <code>--web</code> ដើម្បីបំពេញ form នៅក្នុង browser។{' '}
            <code>gh pr status</code> បង្ហាញ pull requests របស់អ្នក,{' '}
            <code>gh pr checks</code> បង្ហាញ checks របស់វា ហើយ{' '}
            <code>gh pr view --web</code> បើក pull request បច្ចុប្បន្ននៅលើ GitHub។
          </p>

          <h2>7. សេចក្ដីសង្ខេប</h2>
          <div className="doc__table">
            <table>
              <thead>
                <tr>
                  <th>ជំហាន</th>
                  <th>របៀប</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Fork និង clone</td>
                  <td>
                    ប៊ូតុង <strong>Fork</strong>, <code>git clone</code> fork
                    របស់អ្នក, <code>git remote add upstream &lt;url&gt;</code>
                  </td>
                </tr>
                <tr>
                  <td>Branch, commit, push</td>
                  <td>
                    <code>git switch -c fix/…</code>, <code>git commit</code>,{' '}
                    <code>git push -u origin fix/…</code>
                  </td>
                </tr>
                <tr>
                  <td>បើក pull request</td>
                  <td>
                    <strong>Compare &amp; pull request</strong>; base{' '}
                    <code>example-org/web-guide:main</code> &larr; head{' '}
                    <code>your-username/web-guide:fix/…</code>
                  </td>
                </tr>
                <tr>
                  <td>ឆ្លើយតប review</td>
                  <td>Push commits បន្ថែមទៅ branch ដដែល</td>
                </tr>
                <tr>
                  <td>ក្រោយពេល merge</td>
                  <td>
                    <strong>Delete branch</strong>,{' '}
                    <code>git pull upstream main</code>,{' '}
                    <code>git push origin main</code>,{' '}
                    <code>git branch -d</code>
                  </td>
                </tr>
                <tr>
                  <td>ពី terminal</td>
                  <td>
                    <code>gh pr create</code>, <code>gh pr status</code>,{' '}
                    <code>gh pr checks</code>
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
                  href="https://docs.github.com/en/pull-requests"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Docs: Pull requests
                </a>
              </li>
              <li>
                <a
                  href="https://cli.github.com/manual/gh_pr_create"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub CLI: gh pr create
                </a>
              </li>
              <li>
                <a
                  href="https://git-scm.com/docs/git-push"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  git-push documentation
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
]
