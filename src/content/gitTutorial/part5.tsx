import { Link } from 'react-router-dom'
import type { Doc } from '../types'

/*
 * Git tutorial, part 5: undoing work (revert, reset, amend, rebase, reflog,
 * recovery) and repository settings files (.gitignore, .gitattributes, LFS).
 * Code blocks are shared by the English and Khmer bodies, so they stay
 * identical in both languages.
 */

/* ------------------------------------------------------------------ */
/* Lesson 34: Git Revert                                               */
/* ------------------------------------------------------------------ */

const revertCode = {
  diagram: `Before:  A---B---C---D        main
After:   A---B---C---D---D'   main

D  = Change heading color to red
D' = Revert "Change heading color to red"`,
  latest: `$ git log --oneline
168f3e4 (HEAD -> main) Change heading color to red
5045606 Add README
f08ad13 Add stylesheet
34c8d62 Add homepage

$ git revert HEAD`,
  message: `Revert "Change heading color to red"

This reverts commit 168f3e4a61c603574a67ac92ca0dccdfae7f5e7a.`,
  latestResult: `[main 65a4a1b] Revert "Change heading color to red"
 Date: Tue Nov 3 10:00:00 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git log --oneline -3
65a4a1b (HEAD -> main) Revert "Change heading color to red"
168f3e4 Change heading color to red
5045606 Add README`,
  specific: `$ git log --oneline
2ae0403 (HEAD -> main) Add about page
98468b2 Change heading color to red
e266f71 Add contact page
5045606 Add README
f08ad13 Add stylesheet
34c8d62 Add homepage

$ git revert --no-edit e266f71
[main 7f06453] Revert "Add contact page"
 Date: Tue Nov 3 10:00:00 2026 +0700
 1 file changed, 7 deletions(-)
 delete mode 100644 contact.html`,
  range: `$ git revert --no-edit HEAD~2..HEAD
[main 8d365dd] Revert "Add about page"
 Date: Tue Nov 3 10:00:00 2026 +0700
 1 file changed, 1 deletion(-)
 delete mode 100644 about.html
[main 598f7e9] Revert "Change heading color to red"
 Date: Tue Nov 3 10:00:00 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)`,
  noCommit: `$ git revert --no-commit HEAD~3..HEAD
$ git status --short
D  about.html
D  contact.html
M  style.css

$ git commit -m "Remove contact page, red headings and about page"`,
  merge: `$ git log --oneline --graph -4
*   3bb4223 (HEAD -> main) Merge branch 'feature/contact-form'
|\\
| * 420f393 (feature/contact-form) Add contact form
* | fce38d4 Style footer
|/
* 2ae0403 Add about page

$ git revert --no-edit 3bb4223
error: commit 3bb4223cf1e9f57e055a241afd01c290b4082eea is a merge but no -m option was given.
fatal: revert failed

$ git revert -m 1 --no-edit 3bb4223
[main a411783] Revert "Merge branch 'feature/contact-form'"
 Date: Tue Nov 3 10:00:00 2026 +0700
 1 file changed, 3 deletions(-)
 delete mode 100644 form.html`,
  conflict: `$ git log --oneline -2
3a22240 (HEAD -> main) Change heading color to green
168f3e4 Change heading color to red

$ git revert --no-edit HEAD~1
Auto-merging style.css
CONFLICT (content): Merge conflict in style.css
error: could not revert 168f3e4... Change heading color to red
hint: After resolving the conflicts, mark them with
hint: "git add/rm <pathspec>", then run
hint: "git revert --continue".
hint: You can instead skip this commit with "git revert --skip".
hint: To abort and get back to the state before "git revert",
hint: run "git revert --abort".`,
  markers: `body { font-family: sans-serif; }
<<<<<<< HEAD
h1 { color: green; }
=======
h1 { color: navy; }
>>>>>>> parent of 168f3e4 (Change heading color to red)`,
  resolve: `# Edit style.css so it contains what you want, then:
git add style.css
git revert --continue

# Or give up and return to where you started:
git revert --abort`,
}

const revertLesson: Doc = {
  id: 'git-tut-34',
  slug: 'git-revert',
  title: { en: 'Git Revert', km: 'Revert ក្នុង Git' },
  categoryId: 'git-undo',
  body: {
    en: (
      <>
        <p className="doc__lede">
          <code>git revert</code> undoes an earlier commit by adding a new
          commit that makes the opposite change. Nothing is removed from
          history, so it is the safe way to take back work that has already
          been pushed and shared with other people.
        </p>

        <h2>1. How revert works</h2>
        <p>
          Suppose the latest commit in <code>hello-git</code> turned the
          headings red, and the team wants navy back. A revert does not delete
          that commit. Git works out what the commit changed, applies the exact
          opposite change, and records it as a new commit on top of the branch:
        </p>
        <pre>
          <code>{revertCode.diagram}</code>
        </pre>
        <p>
          Commit D stays in the log, so anyone can see what was tried and when
          it was undone. Because no existing commit changes, people who already
          pulled <code>main</code> simply pull one more commit. That is why
          revert is the right tool for shared branches.{' '}
          <Link to="/docs/git-reset">Git Reset</Link>, by contrast, moves the
          branch back so that commits disappear from it, which causes trouble
          once other people have those commits.
        </p>

        <h2>2. Revert the latest commit</h2>
        <p>
          Check the history, then revert <code>HEAD</code>, the commit you are
          on:
        </p>
        <pre>
          <code>{revertCode.latest}</code>
        </pre>
        <p>
          Git opens your editor with a message it has written for you. Save and
          close the editor to finish the revert:
        </p>
        <pre>
          <code>{revertCode.message}</code>
        </pre>
        <pre>
          <code>{revertCode.latestResult}</code>
        </pre>
        <p>
          <code>style.css</code> is navy again, and both commits are in the
          log. The hashes in these examples will be different on your computer.
        </p>
        <div className="doc__note">
          It is worth editing the message to say why you reverted, for example
          &ldquo;Red headings failed the contrast check&rdquo;. Keep the line{' '}
          <code>This reverts commit …</code>: it makes the original commit easy
          to find later.
        </div>

        <h2>3. Revert a specific commit</h2>
        <p>
          You can revert any commit, not only the latest one. Copy its hash
          from the log. Add <code>--no-edit</code> to accept Git&rsquo;s message
          without opening the editor:
        </p>
        <pre>
          <code>{revertCode.specific}</code>
        </pre>
        <p>
          Only the changes from <code>e266f71</code> are undone:{' '}
          <code>contact.html</code> is deleted, while the about page and the red
          headings, which came later, stay. You can also name a commit relative
          to HEAD: <code>git revert HEAD~2</code> means &ldquo;the commit two
          steps before HEAD&rdquo;.
        </p>

        <h2>4. Revert several commits or a merge</h2>
        <p>
          A range <code>A..B</code> means &ldquo;the commits after A, up to and
          including B&rdquo;. This command reverts the two newest commits,
          newest first, with one revert commit for each:
        </p>
        <pre>
          <code>{revertCode.range}</code>
        </pre>
        <p>
          To undo several commits in a single commit, add{' '}
          <code>--no-commit</code> (short: <code>-n</code>). Git applies the
          opposite changes to the staging area and working tree, then waits for
          you to commit:
        </p>
        <pre>
          <code>{revertCode.noCommit}</code>
        </pre>
        <h3>Reverting a merge commit</h3>
        <p>
          A merge commit has two parents, so Git cannot guess which side you
          want to undo. You have to tell it with <code>-m</code>:
        </p>
        <pre>
          <code>{revertCode.merge}</code>
        </pre>
        <p>
          <code>-m 1</code> says that parent 1, the branch you merged into
          (here <code>main</code>), is the mainline to keep. Everything the
          merged branch brought in is undone.
        </p>
        <div className="doc__note">
          After you revert a merge, Git still considers that branch merged.
          Merging <code>feature/contact-form</code> again will not bring its old
          commits back. To restore them, revert the revert commit; Git titles
          that commit <code>Reapply "…"</code>.
        </div>

        <h2>5. When a revert conflicts</h2>
        <p>
          If later commits changed the same lines, Git cannot apply the
          opposite change on its own. Here the headings were made red and then
          green, so reverting the red commit conflicts:
        </p>
        <pre>
          <code>{revertCode.conflict}</code>
        </pre>
        <p>
          <code>style.css</code> now contains conflict markers. The part under{' '}
          <code>HEAD</code> is the current content; the other part is what the
          revert wants:
        </p>
        <pre>
          <code>{revertCode.markers}</code>
        </pre>
        <p>
          Edit the file to the content you want, delete the marker lines, stage
          the file and continue. Git opens the editor so you can confirm the
          message:
        </p>
        <pre>
          <code>{revertCode.resolve}</code>
        </pre>
        <p>
          Conflicts are covered in depth in{' '}
          <Link to="/docs/git-merge-conflicts">Git Merge Conflicts</Link>.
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
                  <code>git revert HEAD</code>
                </td>
                <td>Undo the latest commit with a new commit</td>
              </tr>
              <tr>
                <td>
                  <code>git revert &lt;hash&gt;</code>
                </td>
                <td>Undo one specific commit</td>
              </tr>
              <tr>
                <td>
                  <code>git revert --no-edit &lt;hash&gt;</code>
                </td>
                <td>Use Git&rsquo;s message and skip the editor</td>
              </tr>
              <tr>
                <td>
                  <code>git revert HEAD~2..HEAD</code>
                </td>
                <td>Undo a range, one revert commit per commit</td>
              </tr>
              <tr>
                <td>
                  <code>git revert --no-commit &lt;range&gt;</code>
                </td>
                <td>Undo a range, then commit once yourself</td>
              </tr>
              <tr>
                <td>
                  <code>git revert -m 1 &lt;merge&gt;</code>
                </td>
                <td>Undo a merge, keeping parent 1 as the mainline</td>
              </tr>
              <tr>
                <td>
                  <code>git revert --continue</code> /{' '}
                  <code>git revert --abort</code>
                </td>
                <td>Finish or cancel a revert after a conflict</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          After reverting, push as usual with <code>git push</code>. No force
          push is needed, because no existing commit was changed.
        </p>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-revert" target="_blank" rel="noopener noreferrer">
                git-revert documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things" target="_blank" rel="noopener noreferrer">
                Pro Git: Undoing Things
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          <code>git revert</code> ដកការផ្លាស់ប្តូររបស់ commit ចាស់មួយចេញវិញ
          ដោយបន្ថែម commit ថ្មីមួយដែលធ្វើការផ្លាស់ប្តូរផ្ទុយពីវា។
          គ្មានអ្វីត្រូវបានលុបចេញពីប្រវត្តិ (history) ឡើយ ដូច្នេះវាជាវិធីដែលមានសុវត្ថិភាព
          សម្រាប់ដកការងារដែលបាន push និងចែករំលែកជាមួយអ្នកដទៃរួចហើយ។
        </p>

        <h2>1. Revert ដំណើរការយ៉ាងដូចម្តេច</h2>
        <p>
          ឧបមាថា commit ចុងក្រោយបង្អស់នៅក្នុង <code>hello-git</code>
          បានប្តូរពណ៌ចំណងជើងទៅជាពណ៌ក្រហម ហើយក្រុមចង់បានពណ៌ navy វិញ។ Revert
          មិនលុប commit នោះចោលទេ។ Git ពិនិត្យមើលថា commit នោះបានផ្លាស់ប្តូរអ្វីខ្លះ
          រួចធ្វើការផ្លាស់ប្តូរផ្ទុយពីនោះទាំងស្រុង ហើយកត់ត្រាវាជា commit ថ្មីមួយនៅពីលើ
          branch៖
        </p>
        <pre>
          <code>{revertCode.diagram}</code>
        </pre>
        <p>
          Commit D នៅតែមាននៅក្នុង log ដូច្នេះអ្នកណាក៏អាចមើលឃើញថា
          អ្វីត្រូវបានសាកល្បង និងត្រូវបានដកវិញនៅពេលណា។ ដោយសារគ្មាន commit
          ដែលមានស្រាប់ណាមួយត្រូវបានកែប្រែ អ្នកដែលបាន pull <code>main</code> រួចហើយ
          គ្រាន់តែ pull commit មួយបន្ថែមទៀតប៉ុណ្ណោះ។ នេះហើយជាមូលហេតុដែល revert
          ជាឧបករណ៍ត្រឹមត្រូវសម្រាប់ branch ដែលប្រើរួមគ្នា។ ផ្ទុយទៅវិញ{' '}
          <Link to="/docs/git-reset">Git Reset</Link> ផ្លាស់ branch ថយក្រោយ
          ធ្វើឱ្យ commits បាត់ពី branch នោះ ដែលបង្កបញ្ហានៅពេលអ្នកដទៃមាន commits
          ទាំងនោះរួចហើយ។
        </p>

        <h2>2. Revert commit ចុងក្រោយ</h2>
        <p>
          ពិនិត្យប្រវត្តិ រួច revert <code>HEAD</code> ដែលជា commit
          ដែលអ្នកកំពុងនៅ៖
        </p>
        <pre>
          <code>{revertCode.latest}</code>
        </pre>
        <p>
          Git បើក editor របស់អ្នកជាមួយសារ (message) ដែលវាសរសេររួចជាស្រេចសម្រាប់អ្នក។
          រក្សាទុក (save) ហើយបិទ editor ដើម្បីបញ្ចប់ការ revert៖
        </p>
        <pre>
          <code>{revertCode.message}</code>
        </pre>
        <pre>
          <code>{revertCode.latestResult}</code>
        </pre>
        <p>
          <code>style.css</code> ត្រឡប់ទៅពណ៌ navy វិញ ហើយ commits ទាំងពីរមាននៅក្នុង
          log។ Hash នៅក្នុងឧទាហរណ៍ទាំងនេះនឹងខុសពី hash នៅលើកុំព្យូទ័ររបស់អ្នក។
        </p>
        <div className="doc__note">
          គួរកែសារនោះ ដើម្បីប្រាប់ពីមូលហេតុដែលអ្នក revert ឧទាហរណ៍ &ldquo;Red
          headings failed the contrast check&rdquo;។ សូមរក្សាបន្ទាត់{' '}
          <code>This reverts commit …</code> ទុក ព្រោះវាជួយឱ្យរក commit
          ដើមបានយ៉ាងងាយនៅពេលក្រោយ។
        </div>

        <h2>3. Revert commit ជាក់លាក់មួយ</h2>
        <p>
          អ្នកអាច revert commit ណាមួយក៏បាន មិនមែនតែ commit ចុងក្រោយប៉ុណ្ណោះទេ។
          ចម្លង hash របស់វាពី log។ បន្ថែម <code>--no-edit</code>
          ដើម្បីទទួលយកសាររបស់ Git ដោយមិនបើក editor៖
        </p>
        <pre>
          <code>{revertCode.specific}</code>
        </pre>
        <p>
          មានតែការផ្លាស់ប្តូររបស់ <code>e266f71</code> ប៉ុណ្ណោះដែលត្រូវបានដកវិញ៖{' '}
          <code>contact.html</code> ត្រូវបានលុប ចំណែកទំព័រ about
          និងចំណងជើងពណ៌ក្រហម ដែលមកក្រោយ នៅដដែល។ អ្នកក៏អាចហៅ commit
          ដោយធៀបនឹង HEAD បានដែរ៖ <code>git revert HEAD~2</code> មានន័យថា
          &ldquo;commit ដែលនៅមុន HEAD ពីរជំហាន&rdquo;។
        </p>

        <h2>4. Revert commits ច្រើន ឬ merge</h2>
        <p>
          Range <code>A..B</code> មានន័យថា &ldquo;commits ដែលនៅក្រោយ A រហូតដល់ B
          រួមទាំង B ផង&rdquo;។ Command នេះ revert commits ពីរចុងក្រោយ
          ដោយចាប់ពី commit ថ្មីបំផុតមុន ហើយបង្កើត revert commit
          មួយសម្រាប់នីមួយៗ៖
        </p>
        <pre>
          <code>{revertCode.range}</code>
        </pre>
        <p>
          ដើម្បីដក commits ច្រើនក្នុង commit តែមួយ សូមបន្ថែម{' '}
          <code>--no-commit</code> (សរសេរខ្លី៖ <code>-n</code>)។
          Git អនុវត្តការផ្លាស់ប្តូរផ្ទុយទៅក្នុង staging area និង working tree
          រួចរង់ចាំឱ្យអ្នក commit ដោយខ្លួនឯង៖
        </p>
        <pre>
          <code>{revertCode.noCommit}</code>
        </pre>
        <h3>Revert merge commit</h3>
        <p>
          Merge commit មាន parent ពីរ ដូច្នេះ Git មិនអាចទាយបានថា
          អ្នកចង់ដកផ្នែកខាងណាទេ។ អ្នកត្រូវប្រាប់វាដោយប្រើ <code>-m</code>៖
        </p>
        <pre>
          <code>{revertCode.merge}</code>
        </pre>
        <p>
          <code>-m 1</code> ប្រាប់ថា parent ទី 1 ដែលជា branch ដែលអ្នកបាន merge ចូល
          (ក្នុងករណីនេះគឺ <code>main</code>) ជា mainline ដែលត្រូវរក្សាទុក។
          អ្វីៗទាំងអស់ដែល branch ដែលត្រូវបាន merge នាំចូលមក ត្រូវបានដកវិញ។
        </p>
        <div className="doc__note">
          ក្រោយពេលអ្នក revert merge មួយ Git នៅតែចាត់ទុកថា branch នោះបាន merge
          រួចហើយ។ ការ merge <code>feature/contact-form</code> ម្តងទៀត
          នឹងមិននាំ commits ចាស់ៗរបស់វាត្រឡប់មកវិញទេ។ ដើម្បីយកវាមកវិញ សូម revert
          revert commit នោះ ហើយ Git ដាក់ចំណងជើង commit នោះថា{' '}
          <code>Reapply "…"</code>។
        </div>

        <h2>5. ពេល revert មាន conflict</h2>
        <p>
          ប្រសិនបើ commits ក្រោយៗបានកែបន្ទាត់ដដែល Git
          មិនអាចអនុវត្តការផ្លាស់ប្តូរផ្ទុយដោយខ្លួនឯងបានទេ។ នៅទីនេះ
          ចំណងជើងត្រូវបានប្តូរជាពណ៌ក្រហម រួចជាពណ៌បៃតង ដូច្នេះការ revert commit
          ពណ៌ក្រហមបង្កើត conflict៖
        </p>
        <pre>
          <code>{revertCode.conflict}</code>
        </pre>
        <p>
          ឥឡូវ <code>style.css</code> មាន conflict markers។ ផ្នែកនៅក្រោម{' '}
          <code>HEAD</code> គឺជា content បច្ចុប្បន្ន ហើយផ្នែកមួយទៀតគឺជាអ្វីដែល revert
          ចង់បាន៖
        </p>
        <pre>
          <code>{revertCode.markers}</code>
        </pre>
        <p>
          កែ file ឱ្យមាន content ដែលអ្នកចង់បាន លុបបន្ទាត់ markers ចេញ stage file
          នោះ ហើយបន្ត។ Git បើក editor ដើម្បីឱ្យអ្នកបញ្ជាក់សារ៖
        </p>
        <pre>
          <code>{revertCode.resolve}</code>
        </pre>
        <p>
          Conflict ត្រូវបានពន្យល់លម្អិតនៅក្នុង{' '}
          <Link to="/docs/git-merge-conflicts">Git Merge Conflicts</Link>។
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
                  <code>git revert HEAD</code>
                </td>
                <td>ដក commit ចុងក្រោយវិញដោយ commit ថ្មីមួយ</td>
              </tr>
              <tr>
                <td>
                  <code>git revert &lt;hash&gt;</code>
                </td>
                <td>ដក commit ជាក់លាក់មួយវិញ</td>
              </tr>
              <tr>
                <td>
                  <code>git revert --no-edit &lt;hash&gt;</code>
                </td>
                <td>ប្រើសាររបស់ Git ហើយមិនបើក editor</td>
              </tr>
              <tr>
                <td>
                  <code>git revert HEAD~2..HEAD</code>
                </td>
                <td>ដក range មួយវិញ ដោយបង្កើត revert commit មួយក្នុងមួយ commit</td>
              </tr>
              <tr>
                <td>
                  <code>git revert --no-commit &lt;range&gt;</code>
                </td>
                <td>ដក range មួយវិញ រួច commit តែម្តងដោយខ្លួនឯង</td>
              </tr>
              <tr>
                <td>
                  <code>git revert -m 1 &lt;merge&gt;</code>
                </td>
                <td>ដក merge វិញ ដោយរក្សា parent ទី 1 ជា mainline</td>
              </tr>
              <tr>
                <td>
                  <code>git revert --continue</code> /{' '}
                  <code>git revert --abort</code>
                </td>
                <td>បញ្ចប់ ឬបោះបង់ revert ក្រោយពេលមាន conflict</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ក្រោយ revert សូម push ដូចធម្មតាដោយ <code>git push</code>។ មិនចាំបាច់
          force push ទេ ព្រោះគ្មាន commit ដែលមានស្រាប់ណាមួយត្រូវបានផ្លាស់ប្តូរឡើយ។
        </p>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-revert" target="_blank" rel="noopener noreferrer">
                git-revert documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things" target="_blank" rel="noopener noreferrer">
                Pro Git: Undoing Things
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}

/* ------------------------------------------------------------------ */
/* Lesson 35: Git Reset                                                */
/* ------------------------------------------------------------------ */

const resetCode = {
  diagram: `Before:  A---B---C---D   main (HEAD) points to D
After:   A---B---C       main (HEAD) points to C

git reset HEAD~1 moved the branch one commit back.
D is no longer part of main.`,
  start: `$ git log --oneline
c54a014 (HEAD -> main) Add contact page
5045606 Add README
f08ad13 Add stylesheet
34c8d62 Add homepage`,
  soft: `$ git reset --soft HEAD~1

$ git log --oneline -1
5045606 (HEAD -> main) Add README

$ git status --short
A  contact.html
M  index.html`,
  mixed: `$ git reset HEAD~1
Unstaged changes after reset:
M	index.html

$ git status --short
 M index.html
?? contact.html`,
  hard: `$ git reset --hard HEAD~1
HEAD is now at 5045606 Add README

$ git status --short
# (no output: nothing to commit, working tree clean)

$ ls
README.md  index.html  style.css`,
  unstage: `$ git add .
$ git status --short
M  README.md
M  style.css

$ git reset style.css
Unstaged changes after reset:
M	style.css

$ git restore --staged README.md
$ git status --short
 M README.md
 M style.css`,
  backup: `git status
git stash push -u -m "before reset"   # keep uncommitted work safe
git branch backup/main                # keep the current commits safe
git reset --hard HEAD~1`,
  reflog: `$ git reflog -2
5045606 (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1
c54a014 HEAD@{1}: commit: Add contact page

$ git reset --hard HEAD@{1}
HEAD is now at c54a014 Add contact page`,
}

const resetLesson: Doc = {
  id: 'git-tut-35',
  slug: 'git-reset',
  title: { en: 'Git Reset', km: 'Reset ក្នុង Git' },
  categoryId: 'git-undo',
  body: {
    en: (
      <>
        <p className="doc__lede">
          <code>git reset</code> moves your current branch to a different
          commit and can also reset the staging area and your files to match
          it. It is the tool for reshaping or throwing away commits that exist
          only on your computer, and the command most likely to destroy work
          when it is used carelessly.
        </p>

        <h2>1. What reset moves</h2>
        <p>
          A branch is only a pointer to a commit. <code>git reset HEAD~1</code>{' '}
          moves the current branch, and HEAD with it, one commit back. The
          commit you left behind is no longer part of the branch:
        </p>
        <pre>
          <code>{resetCode.diagram}</code>
        </pre>
        <p>
          What happens to the changes in D depends on the mode. Git keeps your
          project in three places: the commits, the staging area (also called
          the index), and the working tree, which is the files you edit. The
          mode decides which of these are reset to match the target commit.
        </p>

        <h2>2. --soft, --mixed and --hard</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Mode</th>
                <th>Branch</th>
                <th>Staging area</th>
                <th>Working tree</th>
                <th>Typical use</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>--soft</code>
                </td>
                <td>Moved</td>
                <td>Kept: the changes stay staged</td>
                <td>Kept</td>
                <td>Redo the commit, or combine the last few commits into one</td>
              </tr>
              <tr>
                <td>
                  <code>--mixed</code> (default)
                </td>
                <td>Moved</td>
                <td>Reset: the changes become unstaged</td>
                <td>Kept</td>
                <td>Choose again what goes into each commit</td>
              </tr>
              <tr>
                <td>
                  <code>--hard</code>
                </td>
                <td>Moved</td>
                <td>Reset</td>
                <td>Reset: the changes are discarded</td>
                <td>Throw away commits and local edits completely</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>HEAD~1</code> means &ldquo;one commit before HEAD&rdquo;. You can
          also reset to a hash, a tag or another branch, for example{' '}
          <code>git reset --hard origin/main</code>.
        </p>

        <h2>3. git reset HEAD~1 in each mode</h2>
        <p>
          Each example below starts from the same history, where the last
          commit added <code>contact.html</code> and a link to it in{' '}
          <code>index.html</code>:
        </p>
        <pre>
          <code>{resetCode.start}</code>
        </pre>
        <h3>--soft: undo the commit, keep the changes staged</h3>
        <pre>
          <code>{resetCode.soft}</code>
        </pre>
        <p>
          The commit is gone from the branch, but its changes are staged and
          ready to commit again, for example with a better message or together
          with more work.
        </p>
        <h3>--mixed: undo the commit and unstage the changes</h3>
        <pre>
          <code>{resetCode.mixed}</code>
        </pre>
        <p>
          This is the same as <code>git reset --mixed HEAD~1</code>. The
          changes are still in your files but no longer staged, and{' '}
          <code>contact.html</code> is untracked again. Stage the parts you
          want and commit them in smaller, clearer commits.
        </p>
        <h3>--hard: undo the commit and discard the changes</h3>
        <pre>
          <code>{resetCode.hard}</code>
        </pre>
        <p>
          The commit, the staged changes and any edits to tracked files are all
          gone. <code>contact.html</code> was deleted from disk because it
          existed only in the dropped commit. Untracked files that were never
          added are left alone.
        </p>

        <h2>4. Unstage a file</h2>
        <p>
          When you give <code>git reset</code> a file path, it does not move
          the branch. It copies that file from HEAD into the staging area,
          which unstages it, and your edits stay in the file. The newer{' '}
          <code>git restore --staged</code> does the same job with a clearer
          name:
        </p>
        <pre>
          <code>{resetCode.unstage}</code>
        </pre>
        <p>
          Older tutorials write <code>git reset HEAD &lt;file&gt;</code>; it
          means the same thing. Paths cannot be combined with{' '}
          <code>--soft</code> or <code>--hard</code>: Git answers{' '}
          <code>fatal: Cannot do hard reset with paths.</code>
        </p>

        <h2>5. Use reset safely</h2>
        <div className="doc__note">
          <strong>Warning:</strong> <code>git reset --hard</code> permanently
          deletes uncommitted changes in tracked files. Git never stored a copy
          of edits you did not commit, so no command can bring them back. Run{' '}
          <code>git status</code> first, and if anything might matter, stash it
          or commit it on a backup branch before you reset.
        </div>
        <pre>
          <code>{resetCode.backup}</code>
        </pre>
        <div className="doc__note">
          Never reset commits that you have already pushed to a shared branch
          such as <code>main</code>. Your teammates still have those commits;
          after you force-push, their history no longer matches yours, and the
          next pull either brings the commits back or creates confusing
          duplicates. To undo shared work, use{' '}
          <Link to="/docs/git-revert">git revert</Link>. Keep reset for local
          commits that nobody else has.
        </div>
        <h3>Undo a reset with the reflog</h3>
        <p>
          Reset does not delete commits at once. Git&rsquo;s reflog remembers
          where HEAD has been, so you can jump back to the commit you left:
        </p>
        <pre>
          <code>{resetCode.reflog}</code>
        </pre>
        <p>
          This brings back commits, but not uncommitted edits that{' '}
          <code>--hard</code> discarded. Learn more in{' '}
          <Link to="/docs/git-reflog">Git Reflog</Link>.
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
                  <code>git reset --soft HEAD~1</code>
                </td>
                <td>Undo the last commit, keep its changes staged</td>
              </tr>
              <tr>
                <td>
                  <code>git reset HEAD~1</code>
                </td>
                <td>Undo the last commit, keep its changes unstaged (--mixed)</td>
              </tr>
              <tr>
                <td>
                  <code>git reset --hard HEAD~1</code>
                </td>
                <td>Undo the last commit and discard its changes</td>
              </tr>
              <tr>
                <td>
                  <code>git restore --staged &lt;file&gt;</code>
                </td>
                <td>Unstage a file (same as <code>git reset &lt;file&gt;</code>)</td>
              </tr>
              <tr>
                <td>
                  <code>git reset --hard {'HEAD@{1}'}</code>
                </td>
                <td>Go back to where HEAD was before the last move</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-reset" target="_blank" rel="noopener noreferrer">
                git-reset documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified" target="_blank" rel="noopener noreferrer">
                Pro Git: Reset Demystified
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          <code>git reset</code> ផ្លាស់ branch បច្ចុប្បន្នរបស់អ្នកទៅ commit ផ្សេងមួយ
          ហើយក៏អាច reset staging area និង files របស់អ្នកឱ្យដូច commit នោះដែរ។
          វាជាឧបករណ៍សម្រាប់រៀបចំឡើងវិញ ឬបោះចោល commits ដែលមាននៅលើកុំព្យូទ័ររបស់អ្នកតែប៉ុណ្ណោះ
          ហើយក៏ជា command ដែលងាយបំផ្លាញការងារបំផុតនៅពេលប្រើដោយមិនប្រុងប្រយ័ត្ន។
        </p>

        <h2>1. Reset ផ្លាស់ទីអ្វីខ្លះ</h2>
        <p>
          Branch គ្រាន់តែជា pointer ទៅកាន់ commit មួយប៉ុណ្ណោះ។{' '}
          <code>git reset HEAD~1</code> ផ្លាស់ branch បច្ចុប្បន្ន រួមទាំង HEAD
          ថយក្រោយមួយ commit។ Commit ដែលអ្នកបានចាកចេញ លែងជាផ្នែកមួយនៃ branch
          នោះទៀតហើយ៖
        </p>
        <pre>
          <code>{resetCode.diagram}</code>
        </pre>
        <p>
          អ្វីដែលកើតឡើងចំពោះការផ្លាស់ប្តូរនៅក្នុង D អាស្រ័យលើ mode ដែលអ្នកប្រើ។ Git
          រក្សា project របស់អ្នកនៅបីកន្លែង៖ commits, staging area (ហៅម្យ៉ាងទៀតថា
          index) និង working tree ដែលជា files ដែលអ្នកកែ។ Mode
          កំណត់ថាកន្លែងណាខ្លះត្រូវ reset ឱ្យដូច commit គោលដៅ។
        </p>

        <h2>2. --soft, --mixed និង --hard</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Mode</th>
                <th>Branch</th>
                <th>Staging area</th>
                <th>Working tree</th>
                <th>ការប្រើជាទូទៅ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>--soft</code>
                </td>
                <td>ផ្លាស់ទី</td>
                <td>រក្សាទុក៖ ការផ្លាស់ប្តូរនៅតែ staged</td>
                <td>រក្សាទុក</td>
                <td>ធ្វើ commit ឡើងវិញ ឬបញ្ចូល commits ចុងក្រោយពីរបីទៅជាមួយ</td>
              </tr>
              <tr>
                <td>
                  <code>--mixed</code> (លំនាំដើម)
                </td>
                <td>ផ្លាស់ទី</td>
                <td>Reset៖ ការផ្លាស់ប្តូរក្លាយជា unstaged</td>
                <td>រក្សាទុក</td>
                <td>ជ្រើសរើសម្តងទៀតថាអ្វីខ្លះត្រូវចូលក្នុង commit នីមួយៗ</td>
              </tr>
              <tr>
                <td>
                  <code>--hard</code>
                </td>
                <td>ផ្លាស់ទី</td>
                <td>Reset</td>
                <td>Reset៖ ការផ្លាស់ប្តូរត្រូវបានបោះចោល</td>
                <td>បោះចោល commits និងការកែនៅ local ទាំងស្រុង</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>HEAD~1</code> មានន័យថា &ldquo;commit មួយនៅមុន HEAD&rdquo;។
          អ្នកក៏អាច reset ទៅ hash, tag ឬ branch ផ្សេងបានដែរ ឧទាហរណ៍{' '}
          <code>git reset --hard origin/main</code>។
        </p>

        <h2>3. git reset HEAD~1 ក្នុង mode នីមួយៗ</h2>
        <p>
          ឧទាហរណ៍នីមួយៗខាងក្រោមចាប់ផ្តើមពីប្រវត្តិដដែល ដែល commit ចុងក្រោយបានបន្ថែម{' '}
          <code>contact.html</code> និង link ទៅកាន់វានៅក្នុង{' '}
          <code>index.html</code>៖
        </p>
        <pre>
          <code>{resetCode.start}</code>
        </pre>
        <h3>--soft៖ ដក commit ចេញ ប៉ុន្តែរក្សាការផ្លាស់ប្តូរជា staged</h3>
        <pre>
          <code>{resetCode.soft}</code>
        </pre>
        <p>
          Commit បាត់ពី branch ប៉ុន្តែការផ្លាស់ប្តូររបស់វានៅតែ staged
          ហើយរួចរាល់សម្រាប់ commit ម្តងទៀត ឧទាហរណ៍ជាមួយសារដែលល្អជាងមុន
          ឬរួមជាមួយការងារបន្ថែម។
        </p>
        <h3>--mixed៖ ដក commit ចេញ ហើយ unstage ការផ្លាស់ប្តូរ</h3>
        <pre>
          <code>{resetCode.mixed}</code>
        </pre>
        <p>
          នេះដូចគ្នានឹង <code>git reset --mixed HEAD~1</code>។
          ការផ្លាស់ប្តូរនៅតែមាននៅក្នុង files របស់អ្នក ប៉ុន្តែលែង staged ហើយ{' '}
          <code>contact.html</code> ត្រឡប់ជា untracked វិញ។ Stage
          ផ្នែកដែលអ្នកចង់បាន ហើយ commit វាជា commits តូចៗ និងច្បាស់លាស់ជាងមុន។
        </p>
        <h3>--hard៖ ដក commit ចេញ ហើយបោះចោលការផ្លាស់ប្តូរ</h3>
        <pre>
          <code>{resetCode.hard}</code>
        </pre>
        <p>
          Commit, ការផ្លាស់ប្តូរដែល staged និងការកែទាំងឡាយលើ tracked files
          បាត់ទាំងអស់។ <code>contact.html</code> ត្រូវបានលុបពី disk
          ព្រោះវាមាននៅក្នុងតែ commit ដែលត្រូវបានបោះចោលប៉ុណ្ណោះ។ Untracked files
          ដែលមិនដែលត្រូវបាន add នៅដដែល។
        </p>

        <h2>4. Unstage file មួយ</h2>
        <p>
          នៅពេលអ្នកផ្តល់ file path ឱ្យ <code>git reset</code> វាមិនផ្លាស់ branch
          ទេ។ វាចម្លង file នោះពី HEAD ទៅក្នុង staging area ដែលធ្វើឱ្យវា unstaged
          ហើយការកែរបស់អ្នកនៅតែមាននៅក្នុង file។ Command ថ្មីជាង{' '}
          <code>git restore --staged</code> ធ្វើការងារដដែល ដោយមានឈ្មោះច្បាស់ជាង៖
        </p>
        <pre>
          <code>{resetCode.unstage}</code>
        </pre>
        <p>
          Tutorial ចាស់ៗសរសេរ <code>git reset HEAD &lt;file&gt;</code>
          ដែលមានន័យដូចគ្នា។ Path មិនអាចប្រើជាមួយ <code>--soft</code> ឬ{' '}
          <code>--hard</code> បានទេ៖ Git ឆ្លើយតបថា{' '}
          <code>fatal: Cannot do hard reset with paths.</code>។
        </p>

        <h2>5. ប្រើ reset ដោយសុវត្ថិភាព</h2>
        <div className="doc__note">
          <strong>ប្រយ័ត្ន៖</strong> <code>git reset --hard</code>
          លុបការផ្លាស់ប្តូរដែលមិនទាន់ commit នៅក្នុង tracked files ជាអចិន្ត្រៃយ៍។ Git
          មិនដែលរក្សាទុកច្បាប់ចម្លងនៃការកែដែលអ្នកមិនបាន commit ទេ ដូច្នេះគ្មាន
          command ណាអាចយកវាមកវិញបានឡើយ។ សូមរត់ <code>git status</code> ជាមុនសិន
          ហើយប្រសិនបើមានអ្វីដែលអាចសំខាន់ សូម stash វា ឬ commit វានៅលើ backup branch
          មុនពេល reset។
        </div>
        <pre>
          <code>{resetCode.backup}</code>
        </pre>
        <div className="doc__note">
          កុំ reset commits ដែលអ្នកបាន push ទៅ branch ដែលប្រើរួមគ្នា ដូចជា{' '}
          <code>main</code> រួចហើយ។ មិត្តរួមក្រុមរបស់អ្នកនៅតែមាន commits ទាំងនោះ។
          ក្រោយពេលអ្នក force-push ប្រវត្តិរបស់ពួកគេលែងត្រូវគ្នានឹងរបស់អ្នក ហើយការ
          pull លើកក្រោយ នឹងនាំ commits ទាំងនោះត្រឡប់មកវិញ
          ឬបង្កើតច្បាប់ស្ទួនដែលធ្វើឱ្យច្របូកច្របល់។ ដើម្បីដកការងារដែលបានចែករំលែក
          សូមប្រើ <Link to="/docs/git-revert">git revert</Link>។ ទុក reset
          សម្រាប់តែ local commits ដែលគ្មានអ្នកផ្សេងមាន។
        </div>
        <h3>ដក reset វិញដោយប្រើ reflog</h3>
        <p>
          Reset មិនលុប commits ភ្លាមៗទេ។ Reflog របស់ Git ចងចាំថា HEAD
          ធ្លាប់នៅទីណាខ្លះ ដូច្នេះអ្នកអាចលោតត្រឡប់ទៅ commit ដែលអ្នកបានចាកចេញវិញបាន៖
        </p>
        <pre>
          <code>{resetCode.reflog}</code>
        </pre>
        <p>
          វិធីនេះយក commits មកវិញ ប៉ុន្តែមិនយកការកែដែលមិនទាន់ commit ដែល{' '}
          <code>--hard</code> បានបោះចោលមកវិញទេ។ សូមស្វែងយល់បន្ថែមនៅក្នុង{' '}
          <Link to="/docs/git-reflog">Git Reflog</Link>។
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
                  <code>git reset --soft HEAD~1</code>
                </td>
                <td>ដក commit ចុងក្រោយ ហើយរក្សាការផ្លាស់ប្តូររបស់វាជា staged</td>
              </tr>
              <tr>
                <td>
                  <code>git reset HEAD~1</code>
                </td>
                <td>ដក commit ចុងក្រោយ ហើយរក្សាការផ្លាស់ប្តូររបស់វាជា unstaged (--mixed)</td>
              </tr>
              <tr>
                <td>
                  <code>git reset --hard HEAD~1</code>
                </td>
                <td>ដក commit ចុងក្រោយ ហើយបោះចោលការផ្លាស់ប្តូររបស់វា</td>
              </tr>
              <tr>
                <td>
                  <code>git restore --staged &lt;file&gt;</code>
                </td>
                <td>Unstage file មួយ (ដូចគ្នានឹង <code>git reset &lt;file&gt;</code>)</td>
              </tr>
              <tr>
                <td>
                  <code>git reset --hard {'HEAD@{1}'}</code>
                </td>
                <td>ត្រឡប់ទៅកន្លែងដែល HEAD ធ្លាប់នៅ មុនការផ្លាស់ទីចុងក្រោយ</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-reset" target="_blank" rel="noopener noreferrer">
                git-reset documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified" target="_blank" rel="noopener noreferrer">
                Pro Git: Reset Demystified
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}

/* ------------------------------------------------------------------ */
/* Lesson 36: Git Amend                                                */
/* ------------------------------------------------------------------ */

const amendCode = {
  message: `$ git log --oneline -2
7b887d6 (HEAD -> main) Add contcat page
5045606 Add README

$ git commit --amend -m "Add contact page"
[main c1d64ec] Add contact page
 Date: Tue Nov 3 10:00:00 2026 +0700
 1 file changed, 1 insertion(+)
 create mode 100644 contact.html`,
  forgot: `$ echo '.contact { padding: 1rem; }' >> style.css
$ git add style.css
$ git commit --amend --no-edit
[main 1a569a4] Add contact page
 Date: Tue Nov 3 10:00:00 2026 +0700
 2 files changed, 2 insertions(+)
 create mode 100644 contact.html`,
  author: `$ git log -1 --format='%an <%ae>'
Your Name <you@work.example>

$ git config user.email "you@example.com"
$ git commit --amend --reset-author --no-edit
[main 2ea42c6] Add contact page
 2 files changed, 2 insertions(+)
 create mode 100644 contact.html

$ git log -1 --format='%an <%ae>'
Your Name <you@example.com>`,
  authorFlag: `git commit --amend --no-edit --author="Your Name <you@example.com>"`,
  diagram: `Before:  A---B---C    main

After:   A---B---C'   main
              \\
               C      old commit, now only in the reflog`,
  reflog: `$ git reflog -5
2ea42c6 (HEAD -> main) HEAD@{0}: commit (amend): Add contact page
f92dbcb HEAD@{1}: commit (amend): Add contact page
1a569a4 HEAD@{2}: commit (amend): Add contact page
c1d64ec HEAD@{3}: commit (amend): Add contact page
7b887d6 HEAD@{4}: commit: Add contcat page`,
  rejected: `$ git commit --amend -m "Add phone number"
$ git push
To github.com:your-username/hello-git.git
 ! [rejected]        feature/contact-page -> feature/contact-page (non-fast-forward)
error: failed to push some refs to 'github.com:your-username/hello-git.git'
hint: Updates were rejected because the tip of your current branch is behind
hint: its remote counterpart. If you want to integrate the remote changes,
hint: use 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.`,
  lease: `$ git push --force-with-lease
To github.com:your-username/hello-git.git
 + 24521e8...1084cd9 feature/contact-page -> feature/contact-page (forced update)`,
  stale: `$ git push --force-with-lease
To github.com:your-username/hello-git.git
 ! [rejected]        feature/contact-page -> feature/contact-page (stale info)
error: failed to push some refs to 'github.com:your-username/hello-git.git'`,
}

const amendLesson: Doc = {
  id: 'git-tut-36',
  slug: 'git-amend',
  title: { en: 'Git Amend', km: 'Amend ក្នុង Git' },
  categoryId: 'git-undo',
  body: {
    en: (
      <>
        <p className="doc__lede">
          <code>git commit --amend</code> replaces your most recent commit with
          a corrected one. Use it to fix a typo in the message, add a file you
          forgot, or correct the author, as long as nobody else has the commit
          yet.
        </p>

        <h2>1. Fix the last commit message</h2>
        <p>
          You committed the contact page and only then noticed the typo in the
          message. Amend it with a new <code>-m</code>:
        </p>
        <pre>
          <code>{amendCode.message}</code>
        </pre>
        <p>
          Without <code>-m</code>, Git opens your editor with the old message so
          you can change it there. Amend keeps the original author date, which
          is why Git prints it on the <code>Date:</code> line.
        </p>
        <div className="doc__note">
          Amend uses whatever is staged right now. Run <code>git status</code>{' '}
          first, so that half-finished changes do not slip into the commit by
          accident.
        </div>

        <h2>2. Add a forgotten file</h2>
        <p>
          The contact page needs a style rule that you forgot to include. Stage
          it and amend with <code>--no-edit</code>, which keeps the message as
          it is:
        </p>
        <pre>
          <code>{amendCode.forgot}</code>
        </pre>
        <p>
          The commit now contains both <code>contact.html</code> and{' '}
          <code>style.css</code>, as if you had got it right the first time.
          The same works for removing a file: <code>git rm --cached</code> it,
          then amend.
        </p>

        <h2>3. Correct the author</h2>
        <p>
          If the commit was made with the wrong email, for example a work
          address on a personal project, fix your configuration and amend with{' '}
          <code>--reset-author</code>. It takes the name and email from your
          current config and also sets the author date to now:
        </p>
        <pre>
          <code>{amendCode.author}</code>
        </pre>
        <p>
          To set an author directly for this one commit, without changing the
          config, use <code>--author</code>:
        </p>
        <pre>
          <code>{amendCode.authorFlag}</code>
        </pre>

        <h2>4. Amend makes a new commit</h2>
        <p>
          Look at the hashes in the examples: <code>7b887d6</code> became{' '}
          <code>c1d64ec</code>, then <code>1a569a4</code>, then{' '}
          <code>2ea42c6</code>. A commit can never change, because its hash is
          calculated from its content, message, author, dates and parent.
          Amend builds a new commit with the same parent and moves the branch
          to it:
        </p>
        <pre>
          <code>{amendCode.diagram}</code>
        </pre>
        <p>
          The old commit is no longer on any branch, but the reflog still
          remembers it for a while, so an amend that went wrong can be undone
          (see <Link to="/docs/git-reflog">Git Reflog</Link>):
        </p>
        <pre>
          <code>{amendCode.reflog}</code>
        </pre>

        <h2>5. Amend and pushed commits</h2>
        <p>
          If you already pushed the commit, the remote still has the old
          version. Your amended commit replaces it locally, so the branches
          have diverged and a normal push is rejected:
        </p>
        <pre>
          <code>{amendCode.rejected}</code>
        </pre>
        <div className="doc__note">
          <strong>Do not amend commits on a shared branch such as{' '}
          <code>main</code>.</strong> Teammates who pulled the old commit now
          have a history that no longer matches yours. Make a new commit with
          the fix instead, or use <Link to="/docs/git-revert">git revert</Link>.
        </div>
        <p>
          On your own feature branch that nobody else works on, you may replace
          the remote branch with <code>--force-with-lease</code>:
        </p>
        <pre>
          <code>{amendCode.lease}</code>
        </pre>
        <p>
          Avoid plain <code>--force</code>. <code>--force-with-lease</code>{' '}
          refuses to push when the remote branch has moved since you last
          fetched it, for example because a teammate pushed a commit you have
          not seen. Instead of silently deleting their work, Git stops:
        </p>
        <pre>
          <code>{amendCode.stale}</code>
        </pre>
        <p>
          In that case run <code>git fetch</code>, look at the new commits, and
          decide how to combine them with yours before pushing again.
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
                  <code>git commit --amend -m "…"</code>
                </td>
                <td>Replace the last commit with a new message</td>
              </tr>
              <tr>
                <td>
                  <code>git commit --amend</code>
                </td>
                <td>Edit the last message in your editor</td>
              </tr>
              <tr>
                <td>
                  <code>git commit --amend --no-edit</code>
                </td>
                <td>Add the staged changes to the last commit, keep the message</td>
              </tr>
              <tr>
                <td>
                  <code>git commit --amend --reset-author --no-edit</code>
                </td>
                <td>Take the author from your current config</td>
              </tr>
              <tr>
                <td>
                  <code>git push --force-with-lease</code>
                </td>
                <td>Update your own pushed branch after amending, safely</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          To change a commit further back than the last one, use an
          interactive rebase, covered in{' '}
          <Link to="/docs/git-rebase">Git Rebase</Link>.
        </p>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-commit" target="_blank" rel="noopener noreferrer">
                git-commit documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-push" target="_blank" rel="noopener noreferrer">
                git-push documentation (--force-with-lease)
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things" target="_blank" rel="noopener noreferrer">
                Pro Git: Undoing Things
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          <code>git commit --amend</code> ជំនួស commit ថ្មីបំផុតរបស់អ្នកដោយ commit
          មួយដែលបានកែតម្រូវ។ ប្រើវាដើម្បីកែកំហុសអក្ខរាវិរុទ្ធនៅក្នុងសារ បន្ថែម file
          ដែលអ្នកភ្លេច ឬកែ author ឱ្យត្រូវ ដរាបណាមិនទាន់មានអ្នកផ្សេងមាន commit
          នោះនៅឡើយ។
        </p>

        <h2>1. កែសាររបស់ commit ចុងក្រោយ</h2>
        <p>
          អ្នកបាន commit ទំព័រ contact ហើយទើបតែកត់សម្គាល់ឃើញកំហុសនៅក្នុងសារ។
          សូម amend វាដោយប្រើ <code>-m</code> ថ្មី៖
        </p>
        <pre>
          <code>{amendCode.message}</code>
        </pre>
        <p>
          បើគ្មាន <code>-m</code> ទេ Git បើក editor របស់អ្នកជាមួយសារចាស់
          ដើម្បីឱ្យអ្នកកែវានៅទីនោះ។ Amend រក្សាកាលបរិច្ឆេទ author ដើម
          ហេតុនេះហើយបានជា Git បង្ហាញវានៅលើបន្ទាត់ <code>Date:</code>។
        </p>
        <div className="doc__note">
          Amend ប្រើអ្វីៗដែលកំពុង staged នៅពេលនេះ។ សូមរត់ <code>git status</code>{' '}
          ជាមុនសិន ដើម្បីកុំឱ្យការផ្លាស់ប្តូរដែលធ្វើមិនទាន់ចប់ ចូលទៅក្នុង commit
          ដោយចៃដន្យ។
        </div>

        <h2>2. បន្ថែម file ដែលភ្លេច</h2>
        <p>
          ទំព័រ contact ត្រូវការ style rule មួយដែលអ្នកភ្លេចដាក់បញ្ចូល។ Stage វា
          ហើយ amend ដោយប្រើ <code>--no-edit</code> ដែលរក្សាសារដដែល៖
        </p>
        <pre>
          <code>{amendCode.forgot}</code>
        </pre>
        <p>
          ឥឡូវ commit មានទាំង <code>contact.html</code> និង{' '}
          <code>style.css</code> ដូចជាអ្នកបានធ្វើត្រឹមត្រូវតាំងពីលើកដំបូង។
          វិធីដដែលនេះក៏ប្រើបានសម្រាប់ដក file ចេញដែរ៖ រត់{' '}
          <code>git rm --cached</code> លើ file នោះ រួច amend។
        </p>

        <h2>3. កែ author ឱ្យត្រូវ</h2>
        <p>
          ប្រសិនបើ commit ត្រូវបានធ្វើជាមួយ email ខុស ឧទាហរណ៍ email
          ការងារនៅលើ project ផ្ទាល់ខ្លួន សូមកែ configuration របស់អ្នក ហើយ amend
          ដោយប្រើ <code>--reset-author</code>។ វាយកឈ្មោះ និង email ពី config
          បច្ចុប្បន្នរបស់អ្នក ហើយក៏កំណត់កាលបរិច្ឆេទ author ទៅពេលបច្ចុប្បន្នដែរ៖
        </p>
        <pre>
          <code>{amendCode.author}</code>
        </pre>
        <p>
          ដើម្បីកំណត់ author ដោយផ្ទាល់សម្រាប់តែ commit នេះ ដោយមិនប្តូរ config
          សូមប្រើ <code>--author</code>៖
        </p>
        <pre>
          <code>{amendCode.authorFlag}</code>
        </pre>

        <h2>4. Amend បង្កើត commit ថ្មី</h2>
        <p>
          សូមមើល hash នៅក្នុងឧទាហរណ៍៖ <code>7b887d6</code> បានក្លាយជា{' '}
          <code>c1d64ec</code> បន្ទាប់មក <code>1a569a4</code> រួច{' '}
          <code>2ea42c6</code>។ Commit មិនអាចផ្លាស់ប្តូរបានឡើយ ព្រោះ hash របស់វា
          ត្រូវបានគណនាពី content, សារ, author, កាលបរិច្ឆេទ និង parent របស់វា។
          Amend បង្កើត commit ថ្មីមួយដែលមាន parent ដដែល ហើយផ្លាស់ branch
          ទៅកាន់វា៖
        </p>
        <pre>
          <code>{amendCode.diagram}</code>
        </pre>
        <p>
          Commit ចាស់លែងនៅលើ branch ណាមួយទៀតហើយ ប៉ុន្តែ reflog
          នៅតែចងចាំវាមួយរយៈ ដូច្នេះ amend ដែលធ្វើខុសអាចដកវិញបាន (មើល{' '}
          <Link to="/docs/git-reflog">Git Reflog</Link>)៖
        </p>
        <pre>
          <code>{amendCode.reflog}</code>
        </pre>

        <h2>5. Amend និង commits ដែលបាន push រួច</h2>
        <p>
          ប្រសិនបើអ្នកបាន push commit នោះរួចហើយ remote នៅតែមានកំណែចាស់។ Commit
          ដែលបាន amend ជំនួសវានៅ local ដូច្នេះ branches ទាំងពីរបានបែកផ្លូវគ្នា
          ហើយការ push ធម្មតាត្រូវបានបដិសេធ៖
        </p>
        <pre>
          <code>{amendCode.rejected}</code>
        </pre>
        <div className="doc__note">
          <strong>កុំ amend commits នៅលើ branch ដែលប្រើរួមគ្នា ដូចជា{' '}
          <code>main</code>។</strong> មិត្តរួមក្រុមដែលបាន pull commit ចាស់
          ឥឡូវមានប្រវត្តិដែលលែងត្រូវគ្នានឹងរបស់អ្នក។ សូមបង្កើត commit
          ថ្មីដែលមានការកែនោះជំនួសវិញ ឬប្រើ{' '}
          <Link to="/docs/git-revert">git revert</Link>។
        </div>
        <p>
          នៅលើ feature branch ផ្ទាល់ខ្លួនរបស់អ្នក ដែលគ្មានអ្នកផ្សេងធ្វើការលើវា
          អ្នកអាចជំនួស remote branch ដោយប្រើ <code>--force-with-lease</code>៖
        </p>
        <pre>
          <code>{amendCode.lease}</code>
        </pre>
        <p>
          ចៀសវាង <code>--force</code> ធម្មតា។ <code>--force-with-lease</code>{' '}
          បដិសេធមិន push នៅពេល remote branch បានផ្លាស់ទីតាំងពីពេលដែលអ្នក fetch
          វាចុងក្រោយ ឧទាហរណ៍ដោយសារមិត្តរួមក្រុមបាន push commit
          ដែលអ្នកមិនទាន់បានឃើញ។ ជំនួសឱ្យការលុបការងាររបស់ពួកគេដោយស្ងាត់ៗ Git
          ឈប់៖
        </p>
        <pre>
          <code>{amendCode.stale}</code>
        </pre>
        <p>
          ក្នុងករណីនោះ សូមរត់ <code>git fetch</code> មើល commits ថ្មីៗ
          ហើយសម្រេចចិត្តថាត្រូវបញ្ចូលវាជាមួយ commits របស់អ្នកយ៉ាងដូចម្តេច
          មុននឹង push ម្តងទៀត។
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
                  <code>git commit --amend -m "…"</code>
                </td>
                <td>ជំនួស commit ចុងក្រោយដោយសារថ្មី</td>
              </tr>
              <tr>
                <td>
                  <code>git commit --amend</code>
                </td>
                <td>កែសារចុងក្រោយនៅក្នុង editor របស់អ្នក</td>
              </tr>
              <tr>
                <td>
                  <code>git commit --amend --no-edit</code>
                </td>
                <td>បន្ថែមការផ្លាស់ប្តូរដែល staged ទៅក្នុង commit ចុងក្រោយ ដោយរក្សាសារដដែល</td>
              </tr>
              <tr>
                <td>
                  <code>git commit --amend --reset-author --no-edit</code>
                </td>
                <td>យក author ពី config បច្ចុប្បន្នរបស់អ្នក</td>
              </tr>
              <tr>
                <td>
                  <code>git push --force-with-lease</code>
                </td>
                <td>Update branch ផ្ទាល់ខ្លួនដែលបាន push រួច ក្រោយពេល amend ដោយសុវត្ថិភាព</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ដើម្បីកែ commit ដែលនៅឆ្ងាយជាង commit ចុងក្រោយ សូមប្រើ interactive rebase
          ដែលត្រូវបានពន្យល់នៅក្នុង <Link to="/docs/git-rebase">Git Rebase</Link>។
        </p>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-commit" target="_blank" rel="noopener noreferrer">
                git-commit documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-push" target="_blank" rel="noopener noreferrer">
                git-push documentation (--force-with-lease)
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things" target="_blank" rel="noopener noreferrer">
                Pro Git: Undoing Things
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}

/* ------------------------------------------------------------------ */
/* Lesson 37: Git Rebase                                               */
/* ------------------------------------------------------------------ */

const rebaseCode = {
  diagram: `Starting point: main gained commit E after you branched

          C---D          feature/contact-page
         /
    A---B---E            main

Merge: a new merge commit M joins the two lines

          C---D---M      feature/contact-page
         /       /
    A---B-------E        main

Rebase: C and D are replayed on top of E as new commits C' and D'

    A---B---E---C'---D'  feature/contact-page
            |
           main`,
  before: `$ git log --oneline --graph --all
* b0db016 (feature/contact-page) Link contact page from homepage
* c1d64ec Add contact page
| * 708ec14 (HEAD -> main) Explain how to open the site
|/
* 5045606 Add README
* f08ad13 Add stylesheet
* 34c8d62 Add homepage`,
  rebase: `$ git switch feature/contact-page
$ git rebase main
Successfully rebased and updated refs/heads/feature/contact-page.

$ git log --oneline --graph --all
* 7ee0d47 (HEAD -> feature/contact-page) Link contact page from homepage
* 727d824 Add contact page
* 708ec14 (main) Explain how to open the site
* 5045606 Add README
* f08ad13 Add stylesheet
* 34c8d62 Add homepage`,
  remote: `git fetch origin
git rebase origin/main`,
  conflict: `$ git rebase main
Auto-merging style.css
CONFLICT (content): Merge conflict in style.css
error: could not apply 220bb76... Use teal headings
hint: Resolve all conflicts manually, mark them as resolved with
hint: "git add/rm <conflicted_files>", then run "git rebase --continue".
hint: You can instead skip this commit: run "git rebase --skip".
hint: To abort and get back to the state before "git rebase", run "git rebase --abort".

$ git status
interactive rebase in progress; onto 2258ecc
Last commands done (2 commands done):
   pick c1d64ec # Add contact page
   pick 220bb76 # Use teal headings
No commands remaining.
You are currently rebasing branch 'feature/contact-page' on '2258ecc'.
  (fix conflicts and then run "git rebase --continue")
  (use "git rebase --skip" to skip this patch)
  (use "git rebase --abort" to check out the original branch)

Unmerged paths:
  (use "git restore --staged <file>..." to unstage)
  (use "git add <file>..." to mark resolution)
	both modified:   style.css`,
  resolve: `# Fix style.css, mark it as resolved and go on:
git add style.css
git rebase --continue

# Leave this commit out (for example, main already has the same change):
git rebase --skip

# Stop and put the branch back exactly as it was before the rebase:
git rebase --abort`,
  todo: `$ git rebase -i HEAD~3

pick 7c6433b # Add contact page
pick f916eeb # Add emial address
pick 968152e # Fix email typo

# Rebase 5045606..968152e onto 5045606 (3 commands)
#
# Commands:
# p, pick <commit> = use commit
# r, reword <commit> = use commit, but edit the commit message
# e, edit <commit> = use commit, but stop for amending
# s, squash <commit> = use commit, but meld into previous commit
# f, fixup [-C | -c] <commit> = like "squash" but keep only the previous
#                    commit's log message, unless -C is used, in which case
#                    keep only this commit's message; -c is same as -C but
#                    opens the editor
# x, exec <command> = run command (the rest of the line) using shell
# b, break = stop here (continue rebase later with 'git rebase --continue')
# d, drop <commit> = remove commit
# ...
# These lines can be re-ordered; they are executed from top to bottom.
#
# If you remove a line here THAT COMMIT WILL BE LOST.`,
  edited: `pick 7c6433b # Add contact page
reword f916eeb # Add emial address
fixup 968152e # Fix email typo`,
  editedResult: `Successfully rebased and updated refs/heads/feature/contact-page.

$ git log --oneline main..
bcb1be7 (HEAD -> feature/contact-page) Add email address
7c6433b Add contact page`,
  fixup: `$ git log --oneline main..
34c4411 (HEAD -> feature/contact-page) Add phone number
77efa33 Add email address
5f182fc Add contact page

# The "Add contact page" commit misspelled .contact in style.css
$ git add style.css
$ git commit --fixup 5f182fc
[feature/contact-page e8f1b6b] fixup! Add contact page
 1 file changed, 1 insertion(+), 1 deletion(-)

$ git rebase -i --autosquash main`,
  fixupTodo: `pick 5f182fc # Add contact page
fixup e8f1b6b # fixup! Add contact page
pick 77efa33 # Add email address
pick 34c4411 # Add phone number`,
  fixupResult: `$ git log --oneline main..
88457dd (HEAD -> feature/contact-page) Add phone number
bcb1be7 Add email address
7c6433b Add contact page`,
  autosquashConfig: `git config --global rebase.autoSquash true`,
  push: `$ git branch backup/contact-page      # optional safety net before a big rebase
$ git rebase main

$ git status
On branch feature/contact-page
Your branch and 'origin/feature/contact-page' have diverged,
and have 3 and 2 different commits each, respectively.

$ git push --force-with-lease
To github.com:your-username/hello-git.git
 + b0db016...7ee0d47 feature/contact-page -> feature/contact-page (forced update)`,
}

const rebaseLesson: Doc = {
  id: 'git-tut-37',
  slug: 'git-rebase',
  title: { en: 'Git Rebase', km: 'Rebase ក្នុង Git' },
  categoryId: 'git-undo',
  body: {
    en: (
      <>
        <p className="doc__lede">
          <code>git rebase</code> moves a series of commits so that they start
          from a new base, replaying them one by one. It gives you a clean,
          straight history and, in interactive mode, lets you reword, combine,
          reorder or drop commits before you share them.
        </p>

        <h2>1. Rebase or merge?</h2>
        <p>
          You created <code>feature/contact-page</code> from <code>main</code>,
          and since then <code>main</code> has gained commit E. There are two
          ways to bring E into your branch:
        </p>
        <pre>
          <code>{rebaseCode.diagram}</code>
        </pre>
        <p>
          <Link to="/docs/git-merge">Merge</Link> keeps history exactly as it
          happened and adds a merge commit. Rebase rewrites your commits: C&prime;
          and D&prime; contain the same changes as C and D, but they are new
          commits with new hashes, so the history reads as if you had started
          the work today. Neither is wrong. Many teams rebase their own feature
          branches to keep them current and then merge them into{' '}
          <code>main</code>.
        </p>

        <h2>2. Rebase a feature branch onto main</h2>
        <p>Here is the situation from the diagram in a real repository:</p>
        <pre>
          <code>{rebaseCode.before}</code>
        </pre>
        <p>Switch to the feature branch and rebase it onto <code>main</code>:</p>
        <pre>
          <code>{rebaseCode.rebase}</code>
        </pre>
        <p>
          The two feature commits now sit on top of{' '}
          <code>708ec14</code>, with new hashes. Merging the branch into{' '}
          <code>main</code> later is a simple fast-forward, with no merge
          commit. To rebase onto the latest version on GitHub rather than your
          local <code>main</code>, fetch first:
        </p>
        <pre>
          <code>{rebaseCode.remote}</code>
        </pre>

        <h2>3. Conflicts during a rebase</h2>
        <p>
          Git replays your commits one at a time, so a conflict can stop the
          rebase at any of them. Here both branches changed the heading color:
        </p>
        <pre>
          <code>{rebaseCode.conflict}</code>
        </pre>
        <p>
          In the conflict markers, the <code>HEAD</code> side is the new base
          (<code>main</code> plus the commits replayed so far) and the other
          side is the commit being replayed. You then have three choices:
        </p>
        <pre>
          <code>{rebaseCode.resolve}</code>
        </pre>
        <p>
          If more commits follow, the same thing can happen again; repeat until
          Git prints <code>Successfully rebased</code>.
        </p>

        <h2>4. Interactive rebase</h2>
        <p>
          <code>git rebase -i HEAD~3</code> opens a todo list of the last three
          commits in your editor, oldest first. Change the word at the start of
          a line to tell Git what to do with that commit, then save and close
          the file:
        </p>
        <pre>
          <code>{rebaseCode.todo}</code>
        </pre>
        <p>
          Older Git versions show the same lines without the <code>#</code>{' '}
          before each message. The commands you will use most:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Command</th>
                <th>What happens to the commit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>pick</code>
                </td>
                <td>Keep it as it is</td>
              </tr>
              <tr>
                <td>
                  <code>reword</code>
                </td>
                <td>Keep it, but open the editor to change its message</td>
              </tr>
              <tr>
                <td>
                  <code>edit</code>
                </td>
                <td>
                  Stop after it, so you can change files and run{' '}
                  <code>git commit --amend</code>, then{' '}
                  <code>git rebase --continue</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>squash</code>
                </td>
                <td>Combine it into the commit above and edit the joined message</td>
              </tr>
              <tr>
                <td>
                  <code>fixup</code>
                </td>
                <td>Combine it into the commit above and throw its message away</td>
              </tr>
              <tr>
                <td>
                  <code>drop</code>
                </td>
                <td>Remove the commit (deleting the line does the same)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          To fix the misspelled message and fold the typo fix into the commit it
          belongs to, edit the list like this:
        </p>
        <pre>
          <code>{rebaseCode.edited}</code>
        </pre>
        <p>
          Git stops once to let you type the new message for the{' '}
          <code>reword</code> line, then finishes:
        </p>
        <pre>
          <code>{rebaseCode.editedResult}</code>
        </pre>
        <h3>Fixup commits and --autosquash</h3>
        <p>
          If you already know which commit a fix belongs to, let Git write the
          todo list for you. <code>git commit --fixup &lt;hash&gt;</code> makes a
          commit titled <code>fixup! …</code>, and <code>--autosquash</code>{' '}
          moves it under its target and marks it <code>fixup</code>:
        </p>
        <pre>
          <code>{rebaseCode.fixup}</code>
        </pre>
        <pre>
          <code>{rebaseCode.fixupTodo}</code>
        </pre>
        <pre>
          <code>{rebaseCode.fixupResult}</code>
        </pre>
        <p>
          To make <code>--autosquash</code> the default for interactive
          rebases, set:
        </p>
        <pre>
          <code>{rebaseCode.autosquashConfig}</code>
        </pre>
        <p>
          Since Git 2.44, <code>--autosquash</code> also works without{' '}
          <code>-i</code>.
        </p>

        <h2>5. The golden rule and --force-with-lease</h2>
        <div className="doc__note">
          <strong>Never rebase commits that other people already have</strong>,
          such as <code>main</code> or a branch your team shares. Rebasing
          replaces those commits with new ones, so everyone who built on the
          old commits ends up with duplicates and conflicts. Rebase only your
          own, unshared work.
        </div>
        <p>
          Rebasing your own feature branch after you pushed it is fine, but
          the remote still has the old commits. Replace them with{' '}
          <code>--force-with-lease</code>, never with plain{' '}
          <code>--force</code>:
        </p>
        <pre>
          <code>{rebaseCode.push}</code>
        </pre>
        <p>
          <code>--force-with-lease</code> refuses to overwrite the remote
          branch if someone else pushed to it since your last fetch (see{' '}
          <Link to="/docs/git-amend">Git Amend</Link>). If a rebase went wrong
          after it finished, the old commits are still in the{' '}
          <Link to="/docs/git-reflog">reflog</Link>, or simply reset to the
          backup branch.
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
                  <code>git rebase main</code>
                </td>
                <td>Replay the current branch on top of main</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase --continue</code>
                </td>
                <td>Go on after resolving a conflict</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase --skip</code>
                </td>
                <td>Leave out the commit that stopped the rebase</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase --abort</code>
                </td>
                <td>Cancel and return to the state before the rebase</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase -i HEAD~3</code>
                </td>
                <td>Reword, edit, squash, fix up or drop the last three commits</td>
              </tr>
              <tr>
                <td>
                  <code>git commit --fixup &lt;hash&gt;</code>
                </td>
                <td>Record a fix meant for an earlier commit</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase -i --autosquash main</code>
                </td>
                <td>Fold fixup commits into their targets</td>
              </tr>
              <tr>
                <td>
                  <code>git push --force-with-lease</code>
                </td>
                <td>Update your own rebased branch on the remote safely</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-rebase" target="_blank" rel="noopener noreferrer">
                git-rebase documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Branching-Rebasing" target="_blank" rel="noopener noreferrer">
                Pro Git: Rebasing
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Tools-Rewriting-History" target="_blank" rel="noopener noreferrer">
                Pro Git: Rewriting History
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          <code>git rebase</code> ផ្លាស់ commits មួយស៊េរី ឱ្យចាប់ផ្តើមពី base ថ្មីមួយ
          ដោយលេង (replay) វាឡើងវិញម្តងមួយៗ។ វាផ្តល់ឱ្យអ្នកនូវប្រវត្តិស្អាត
          និងត្រង់ ហើយនៅក្នុង interactive mode វាអនុញ្ញាតឱ្យអ្នកកែសារ បញ្ចូលគ្នា
          រៀបលំដាប់ឡើងវិញ ឬដក commits ចេញ មុនពេលអ្នកចែករំលែកវា។
        </p>

        <h2>1. Rebase ឬ merge?</h2>
        <p>
          អ្នកបានបង្កើត <code>feature/contact-page</code> ពី <code>main</code>
          ហើយចាប់ពីពេលនោះមក <code>main</code> បានទទួល commit E បន្ថែម។
          មានវិធីពីរយ៉ាងដើម្បីនាំ E ចូលក្នុង branch របស់អ្នក៖
        </p>
        <pre>
          <code>{rebaseCode.diagram}</code>
        </pre>
        <p>
          <Link to="/docs/git-merge">Merge</Link> រក្សាប្រវត្តិដូចដែលវាបានកើតឡើងពិតៗ
          ហើយបន្ថែម merge commit មួយ។ Rebase សរសេរ commits របស់អ្នកឡើងវិញ៖
          C&prime; និង D&prime; មានការផ្លាស់ប្តូរដូច C និង D ដែរ ប៉ុន្តែវាជា commits
          ថ្មីដែលមាន hash ថ្មី ដូច្នេះប្រវត្តិមើលទៅដូចជាអ្នកទើបតែចាប់ផ្តើមការងារនៅថ្ងៃនេះ។
          គ្មានវិធីណាមួយខុសទេ។ ក្រុមជាច្រើន rebase feature branches
          ផ្ទាល់ខ្លួនដើម្បីឱ្យវាទាន់សម័យ រួច merge វាចូល <code>main</code>។
        </p>

        <h2>2. Rebase feature branch មួយទៅលើ main</h2>
        <p>នេះជាស្ថានភាពក្នុងដ្យាក្រាមខាងលើ នៅក្នុង repository ពិតប្រាកដ៖</p>
        <pre>
          <code>{rebaseCode.before}</code>
        </pre>
        <p>ប្តូរទៅ feature branch ហើយ rebase វាទៅលើ <code>main</code>៖</p>
        <pre>
          <code>{rebaseCode.rebase}</code>
        </pre>
        <p>
          ឥឡូវ feature commits ទាំងពីរស្ថិតនៅពីលើ <code>708ec14</code> ដោយមាន
          hash ថ្មី។ ការ merge branch នេះចូល <code>main</code> នៅពេលក្រោយ
          គ្រាន់តែជា fast-forward ធម្មតា ដោយគ្មាន merge commit ទេ។ ដើម្បី rebase
          ទៅលើកំណែចុងក្រោយនៅលើ GitHub ជំនួសឱ្យ <code>main</code> នៅ local
          សូម fetch ជាមុនសិន៖
        </p>
        <pre>
          <code>{rebaseCode.remote}</code>
        </pre>

        <h2>3. Conflict ពេល rebase</h2>
        <p>
          Git លេង commits របស់អ្នកឡើងវិញម្តងមួយៗ ដូច្នេះ conflict អាចបញ្ឈប់ rebase
          នៅ commit ណាមួយក៏បាន។ នៅទីនេះ branches ទាំងពីរបានប្តូរពណ៌ចំណងជើង៖
        </p>
        <pre>
          <code>{rebaseCode.conflict}</code>
        </pre>
        <p>
          នៅក្នុង conflict markers ផ្នែក <code>HEAD</code> គឺជា base ថ្មី
          (<code>main</code> បូកនឹង commits ដែលបានលេងឡើងវិញរួចហើយ)
          ហើយផ្នែកម្ខាងទៀតគឺជា commit ដែលកំពុងត្រូវបានលេងឡើងវិញ។
          បន្ទាប់មកអ្នកមានជម្រើសបី៖
        </p>
        <pre>
          <code>{rebaseCode.resolve}</code>
        </pre>
        <p>
          ប្រសិនបើនៅមាន commits បន្ទាប់ទៀត រឿងដដែលអាចកើតឡើងម្តងទៀត៖
          ធ្វើដដែលៗរហូតដល់ Git បង្ហាញ <code>Successfully rebased</code>។
        </p>

        <h2>4. Interactive rebase</h2>
        <p>
          <code>git rebase -i HEAD~3</code> បើកបញ្ជីការងារ (todo list) នៃ commits
          បីចុងក្រោយនៅក្នុង editor របស់អ្នក ដោយចាប់ពីចាស់ជាងគេមុន។
          ប្តូរពាក្យនៅដើមបន្ទាត់ ដើម្បីប្រាប់ Git ថាត្រូវធ្វើអ្វីជាមួយ commit នោះ
          រួចរក្សាទុក ហើយបិទ file៖
        </p>
        <pre>
          <code>{rebaseCode.todo}</code>
        </pre>
        <p>
          កំណែ Git ចាស់ៗបង្ហាញបន្ទាត់ដដែល ប៉ុន្តែគ្មាន <code>#</code>{' '}
          នៅមុខសារនីមួយៗទេ។ នេះជា commands ដែលអ្នកនឹងប្រើញឹកញាប់បំផុត៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Command</th>
                <th>អ្វីដែលកើតឡើងចំពោះ commit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>pick</code>
                </td>
                <td>រក្សាវាទុកដដែល</td>
              </tr>
              <tr>
                <td>
                  <code>reword</code>
                </td>
                <td>រក្សាវាទុក ប៉ុន្តែបើក editor ដើម្បីប្តូរសាររបស់វា</td>
              </tr>
              <tr>
                <td>
                  <code>edit</code>
                </td>
                <td>
                  ឈប់នៅក្រោយវា ដើម្បីឱ្យអ្នកកែ files ហើយរត់{' '}
                  <code>git commit --amend</code> រួច{' '}
                  <code>git rebase --continue</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>squash</code>
                </td>
                <td>បញ្ចូលវាទៅក្នុង commit ខាងលើ ហើយកែសាររួមគ្នា</td>
              </tr>
              <tr>
                <td>
                  <code>fixup</code>
                </td>
                <td>បញ្ចូលវាទៅក្នុង commit ខាងលើ ហើយបោះចោលសាររបស់វា</td>
              </tr>
              <tr>
                <td>
                  <code>drop</code>
                </td>
                <td>ដក commit ចេញ (ការលុបបន្ទាត់នោះក៏ធ្វើដូចគ្នាដែរ)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ដើម្បីកែសារដែលសរសេរខុស ហើយបញ្ចូលការកែកំហុសទៅក្នុង commit
          ដែលវាជាកម្មសិទ្ធិ សូមកែបញ្ជីដូចនេះ៖
        </p>
        <pre>
          <code>{rebaseCode.edited}</code>
        </pre>
        <p>
          Git ឈប់ម្តង ដើម្បីឱ្យអ្នកវាយសារថ្មីសម្រាប់បន្ទាត់ <code>reword</code>{' '}
          រួចបញ្ចប់៖
        </p>
        <pre>
          <code>{rebaseCode.editedResult}</code>
        </pre>
        <h3>Fixup commits និង --autosquash</h3>
        <p>
          ប្រសិនបើអ្នកដឹងរួចហើយថាការកែមួយជាកម្មសិទ្ធិរបស់ commit ណា
          ទុកឱ្យ Git សរសេរ todo list ជំនួសអ្នក។{' '}
          <code>git commit --fixup &lt;hash&gt;</code> បង្កើត commit
          ដែលមានចំណងជើង <code>fixup! …</code> ហើយ <code>--autosquash</code>{' '}
          ផ្លាស់វាទៅនៅក្រោម commit គោលដៅរបស់វា ហើយសម្គាល់វាជា <code>fixup</code>៖
        </p>
        <pre>
          <code>{rebaseCode.fixup}</code>
        </pre>
        <pre>
          <code>{rebaseCode.fixupTodo}</code>
        </pre>
        <pre>
          <code>{rebaseCode.fixupResult}</code>
        </pre>
        <p>
          ដើម្បីឱ្យ <code>--autosquash</code> ក្លាយជាលំនាំដើមសម្រាប់ interactive
          rebases សូមកំណត់៖
        </p>
        <pre>
          <code>{rebaseCode.autosquashConfig}</code>
        </pre>
        <p>
          ចាប់ពី Git 2.44 មក <code>--autosquash</code> ក៏ដំណើរការដោយគ្មាន{' '}
          <code>-i</code> ដែរ។
        </p>

        <h2>5. ច្បាប់មាស និង --force-with-lease</h2>
        <div className="doc__note">
          <strong>កុំ rebase commits ដែលអ្នកដទៃមានរួចហើយ</strong> ដូចជា{' '}
          <code>main</code> ឬ branch ដែលក្រុមរបស់អ្នកប្រើរួមគ្នា។ Rebase ជំនួស commits
          ទាំងនោះដោយ commits ថ្មី ដូច្នេះអ្នកទាំងឡាយណាដែលបានធ្វើការបន្តលើ commits
          ចាស់ នឹងជួបនឹង commits ស្ទួន និង conflicts។ សូម rebase
          តែការងារផ្ទាល់ខ្លួនដែលមិនទាន់ចែករំលែកប៉ុណ្ណោះ។
        </div>
        <p>
          ការ rebase feature branch ផ្ទាល់ខ្លួនរបស់អ្នក ក្រោយពេល push វារួច
          គឺមិនអីទេ ប៉ុន្តែ remote នៅតែមាន commits ចាស់។ សូមជំនួសវាដោយ{' '}
          <code>--force-with-lease</code> កុំប្រើ <code>--force</code> ធម្មតា៖
        </p>
        <pre>
          <code>{rebaseCode.push}</code>
        </pre>
        <p>
          <code>--force-with-lease</code> បដិសេធមិនសរសេរជាន់ remote branch
          ប្រសិនបើមានអ្នកផ្សេងបាន push ទៅវា ចាប់តាំងពីការ fetch ចុងក្រោយរបស់អ្នក (មើល{' '}
          <Link to="/docs/git-amend">Git Amend</Link>)។ ប្រសិនបើ rebase មួយខុស
          ក្រោយពេលវាបញ្ចប់ commits ចាស់នៅតែមាននៅក្នុង{' '}
          <Link to="/docs/git-reflog">reflog</Link> ឬគ្រាន់តែ reset ទៅ backup
          branch វិញ។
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
                  <code>git rebase main</code>
                </td>
                <td>លេង branch បច្ចុប្បន្នឡើងវិញនៅពីលើ main</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase --continue</code>
                </td>
                <td>បន្តក្រោយពេលដោះស្រាយ conflict</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase --skip</code>
                </td>
                <td>រំលង commit ដែលបានបញ្ឈប់ rebase</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase --abort</code>
                </td>
                <td>បោះបង់ ហើយត្រឡប់ទៅស្ថានភាពមុន rebase</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase -i HEAD~3</code>
                </td>
                <td>Reword, edit, squash, fixup ឬ drop commits បីចុងក្រោយ</td>
              </tr>
              <tr>
                <td>
                  <code>git commit --fixup &lt;hash&gt;</code>
                </td>
                <td>កត់ត្រាការកែដែលសម្រាប់ commit មុនៗ</td>
              </tr>
              <tr>
                <td>
                  <code>git rebase -i --autosquash main</code>
                </td>
                <td>បញ្ចូល fixup commits ទៅក្នុង commits គោលដៅរបស់វា</td>
              </tr>
              <tr>
                <td>
                  <code>git push --force-with-lease</code>
                </td>
                <td>Update branch ផ្ទាល់ខ្លួនដែលបាន rebase នៅលើ remote ដោយសុវត្ថិភាព</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-rebase" target="_blank" rel="noopener noreferrer">
                git-rebase documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Branching-Rebasing" target="_blank" rel="noopener noreferrer">
                Pro Git: Rebasing
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Tools-Rewriting-History" target="_blank" rel="noopener noreferrer">
                Pro Git: Rewriting History
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}

/* ------------------------------------------------------------------ */
/* Lesson 38: Git Reflog                                               */
/* ------------------------------------------------------------------ */

const reflogCode = {
  reflog: `$ git reflog
708ec14 (HEAD -> main) HEAD@{0}: commit: Explain how to open the site
5045606 HEAD@{1}: checkout: moving from feature/contact-page to main
c1d64ec (feature/contact-page) HEAD@{2}: commit: Add contact page
5045606 HEAD@{3}: checkout: moving from main to feature/contact-page
5045606 HEAD@{4}: commit: Add README
f08ad13 HEAD@{5}: commit: Add stylesheet
34c8d62 HEAD@{6}: commit (initial): Add homepage`,
  names: `$ git show -s --oneline HEAD@{2}
c1d64ec (feature/contact-page) Add contact page

$ git reflog --date=iso -1
708ec14 (HEAD -> main) HEAD@{2026-11-03 10:00:00 +0700}: commit: Explain how to open the site`,
  branch: `$ git reflog show main
708ec14 (HEAD -> main) main@{0}: commit: Explain how to open the site
5045606 main@{1}: commit: Add README
f08ad13 main@{2}: commit: Add stylesheet
34c8d62 main@{3}: commit (initial): Add homepage

$ git reflog show feature/contact-page
c1d64ec (feature/contact-page) feature/contact-page@{0}: commit: Add contact page
5045606 feature/contact-page@{1}: branch: Created from HEAD`,
  badReset: `$ git reset --hard HEAD~2
HEAD is now at f08ad13 Add stylesheet

$ git reflog -3
f08ad13 (HEAD -> main) HEAD@{0}: reset: moving to HEAD~2
708ec14 HEAD@{1}: commit: Explain how to open the site
5045606 HEAD@{2}: checkout: moving from feature/contact-page to main

$ git reset --hard HEAD@{1}
HEAD is now at 708ec14 Explain how to open the site`,
  badRebase: `$ git reflog -4
727d824 (HEAD -> feature/contact-page) HEAD@{0}: rebase (finish): returning to refs/heads/feature/contact-page
727d824 (HEAD -> feature/contact-page) HEAD@{1}: rebase (pick): Add contact page
708ec14 (main) HEAD@{2}: rebase (start): checkout main
c1d64ec HEAD@{3}: checkout: moving from main to feature/contact-page

$ git reflog show feature/contact-page
727d824 (HEAD -> feature/contact-page) feature/contact-page@{0}: rebase (finish): refs/heads/feature/contact-page onto 708ec14afffd4377c9987d3f56eb935fd60064b4
c1d64ec feature/contact-page@{1}: commit: Add contact page
5045606 feature/contact-page@{2}: branch: Created from HEAD`,
  undoRebase: `# Option 1: look first, on a separate rescue branch
$ git branch rescue/contact-page c1d64ec
$ git log --oneline -1 rescue/contact-page
c1d64ec (rescue/contact-page) Add contact page

# Option 2: move the branch straight back
$ git reset --hard feature/contact-page@{1}
HEAD is now at c1d64ec Add contact page`,
}

const reflogLesson: Doc = {
  id: 'git-tut-38',
  slug: 'git-reflog',
  title: { en: 'Git Reflog', km: 'Reflog ក្នុង Git' },
  categoryId: 'git-undo',
  body: {
    en: (
      <>
        <p className="doc__lede">
          The reflog is Git&rsquo;s private diary of where HEAD and each branch
          have pointed. Every commit, amend, reset, rebase and branch switch
          adds a line, so commits that no branch shows any more can usually
          still be found and brought back.
        </p>

        <h2>1. What the reflog records</h2>
        <p>
          Whenever HEAD or a branch moves in your repository, Git writes the old
          and new commit, the time and the reason into a log inside{' '}
          <code>.git/logs</code>. Commits, amends, resets, rebases, merges,
          pulls and switching branches are all recorded.
        </p>
        <p>
          That makes the reflog different from the history.{' '}
          <code>git log</code> shows how commits are connected to each other;{' '}
          <code>git reflog</code> shows what <em>you</em> did in this
          repository, in order, newest first. A commit you reset away
          disappears from <code>git log</code> but stays in the reflog.
        </p>

        <h2>2. Read git reflog</h2>
        <p>
          After committing on <code>main</code>, creating the contact page on a
          feature branch and switching back, the reflog looks like this (your
          hashes will differ):
        </p>
        <pre>
          <code>{reflogCode.reflog}</code>
        </pre>
        <p>
          Each line shows the commit HEAD pointed to, a name for that position,
          and what moved it there. <code>{'HEAD@{0}'}</code> is where HEAD is
          now, <code>{'HEAD@{1}'}</code> is where it was before the last move,{' '}
          <code>{'HEAD@{2}'}</code> the move before that, and so on.{' '}
          <code>git switch</code> is recorded with its older name, as{' '}
          <code>checkout: moving from … to …</code>.
        </p>
        <p>
          You can use these names anywhere Git expects a commit. Add{' '}
          <code>--date=iso</code> to see when each move happened:
        </p>
        <pre>
          <code>{reflogCode.names}</code>
        </pre>
        <p>
          Time-based names work too, for example{' '}
          <code>{'main@{yesterday}'}</code> or{' '}
          <code>{'HEAD@{2.hours.ago}'}</code>; see the gitrevisions reference
          below.
        </p>

        <h2>3. A branch&rsquo;s own reflog</h2>
        <p>
          Every branch has its own reflog that records only the moves of that
          branch. It is shorter than HEAD&rsquo;s and answers the question
          &ldquo;where was this branch before?&rdquo;:
        </p>
        <pre>
          <code>{reflogCode.branch}</code>
        </pre>
        <p>
          <code>{'main@{1}'}</code> is where <code>main</code> pointed before its
          most recent change. Plain <code>git reflog</code> is short for{' '}
          <code>git reflog show HEAD</code>.
        </p>

        <h2>4. Undo a bad reset or rebase</h2>
        <h3>After a reset</h3>
        <p>
          You meant to drop one commit but reset two. The reflog shows where
          you were just before:
        </p>
        <pre>
          <code>{reflogCode.badReset}</code>
        </pre>
        <h3>After a rebase</h3>
        <p>
          A rebase adds several lines to HEAD&rsquo;s reflog, one for each
          replayed commit, which makes it harder to read. The branch reflog
          has a single line for the whole rebase, so{' '}
          <code>{'feature/contact-page@{1}'}</code> is the branch exactly as
          it was before:
        </p>
        <pre>
          <code>{reflogCode.badRebase}</code>
        </pre>
        <p>
          Either put a new branch on the old commit to inspect it in peace, or
          move the branch straight back:
        </p>
        <pre>
          <code>{reflogCode.undoRebase}</code>
        </pre>
        <p>
          Right after a reset, rebase or merge, Git also stores the previous
          position in <code>ORIG_HEAD</code>, so{' '}
          <code>git reset --hard ORIG_HEAD</code> works too, until the next such
          command overwrites it.
        </p>
        <div className="doc__note">
          <code>git reset --hard</code> throws away uncommitted changes. Before
          using it to jump back, run <code>git status</code> and commit or
          stash anything you want to keep. Creating a rescue branch is always
          safe.
        </div>

        <h2>5. Limits: expiry and local only</h2>
        <ul>
          <li>
            <strong>Entries expire.</strong> <code>git reflog expire</code>,
            which <code>git gc</code> runs automatically from time to time,
            removes entries older than 90 days by default (
            <code>gc.reflogExpire</code>), and entries for commits that are no
            longer on any branch after 30 days (
            <code>gc.reflogExpireUnreachable</code>). After that, Git may
            delete those commits for good.
          </li>
          <li>
            <strong>It is local only.</strong> The reflog is never pushed or
            cloned. A fresh clone starts with a single{' '}
            <code>clone: from …</code> entry, and GitHub cannot show you your
            reflog. Deleting the repository folder deletes it too.
          </li>
          <li>
            <strong>It only knows commits.</strong> Changes you never committed
            are not in the reflog. For staged-but-uncommitted work, see{' '}
            <Link to="/docs/git-recovery">Git Recovery</Link>.
          </li>
          <li>
            <strong>Deleting a branch deletes its reflog</strong>, but
            HEAD&rsquo;s reflog still lists the commits you made on it.
          </li>
        </ul>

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
                  <code>git reflog</code>
                </td>
                <td>List recent positions of HEAD, newest first</td>
              </tr>
              <tr>
                <td>
                  <code>git reflog show main</code>
                </td>
                <td>List recent positions of one branch</td>
              </tr>
              <tr>
                <td>
                  <code>git reflog --date=iso</code>
                </td>
                <td>Show when each move happened</td>
              </tr>
              <tr>
                <td>
                  <code>git reset --hard {'HEAD@{1}'}</code>
                </td>
                <td>Move back to where HEAD was before the last move</td>
              </tr>
              <tr>
                <td>
                  <code>git branch rescue &lt;hash&gt;</code>
                </td>
                <td>Keep a lost commit safe on a new branch</td>
              </tr>
              <tr>
                <td>
                  <code>git reset --hard ORIG_HEAD</code>
                </td>
                <td>Undo the last reset, rebase or merge</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-reflog" target="_blank" rel="noopener noreferrer">
                git-reflog documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/gitrevisions" target="_blank" rel="noopener noreferrer">
                gitrevisions: naming commits, including @{'{n}'}
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-config" target="_blank" rel="noopener noreferrer">
                git-config documentation (gc.reflogExpire)
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          Reflog គឺជាកំណត់ហេតុឯកជនរបស់ Git ដែលកត់ត្រាថា HEAD និង branch
          នីមួយៗធ្លាប់ចង្អុលទៅកន្លែងណាខ្លះ។ រាល់ commit, amend, reset, rebase
          និងការប្តូរ branch បន្ថែមបន្ទាត់មួយ ដូច្នេះ commits
          ដែលលែងមាន branch ណាបង្ហាញ ជាធម្មតានៅតែអាចរកឃើញ និងយកមកវិញបាន។
        </p>

        <h2>1. អ្វីដែល reflog កត់ត្រា</h2>
        <p>
          រាល់ពេលដែល HEAD ឬ branch មួយផ្លាស់ទីនៅក្នុង repository របស់អ្នក Git
          សរសេរ commit ចាស់ និង commit ថ្មី ពេលវេលា និងមូលហេតុ ទៅក្នុង log
          មួយនៅក្នុង <code>.git/logs</code>។ Commits, amends, resets, rebases,
          merges, pulls និងការប្តូរ branch ត្រូវបានកត់ត្រាទាំងអស់។
        </p>
        <p>
          ហេតុនេះ reflog ខុសពីប្រវត្តិ (history)។ <code>git log</code>{' '}
          បង្ហាញពីរបៀបដែល commits ភ្ជាប់គ្នា ចំណែក <code>git reflog</code>{' '}
          បង្ហាញអ្វីដែល<em>អ្នក</em>បានធ្វើនៅក្នុង repository នេះ តាមលំដាប់លំដោយ
          ដោយចាប់ពីថ្មីបំផុតមុន។ Commit ដែលអ្នក reset ចោល បាត់ពី{' '}
          <code>git log</code> ប៉ុន្តែនៅតែមាននៅក្នុង reflog។
        </p>

        <h2>2. អាន git reflog</h2>
        <p>
          ក្រោយពេល commit នៅលើ <code>main</code> បង្កើតទំព័រ contact នៅលើ feature
          branch មួយ ហើយប្តូរត្រឡប់មកវិញ reflog មើលទៅដូចនេះ (hash
          របស់អ្នកនឹងខុសពីនេះ)៖
        </p>
        <pre>
          <code>{reflogCode.reflog}</code>
        </pre>
        <p>
          បន្ទាត់នីមួយៗបង្ហាញ commit ដែល HEAD បានចង្អុលទៅ ឈ្មោះសម្រាប់ទីតាំងនោះ
          និងអ្វីដែលបានផ្លាស់វាទៅទីនោះ។ <code>{'HEAD@{0}'}</code> គឺជាកន្លែងដែល HEAD
          នៅពេលនេះ <code>{'HEAD@{1}'}</code> គឺជាកន្លែងដែលវាធ្លាប់នៅ
          មុនការផ្លាស់ទីចុងក្រោយ <code>{'HEAD@{2}'}</code> គឺការផ្លាស់ទីមុននោះទៀត
          ហើយបន្តបន្ទាប់។ <code>git switch</code> ត្រូវបានកត់ត្រាដោយឈ្មោះចាស់របស់វា
          ជា <code>checkout: moving from … to …</code>។
        </p>
        <p>
          អ្នកអាចប្រើឈ្មោះទាំងនេះនៅគ្រប់កន្លែងដែល Git ត្រូវការ commit។ បន្ថែម{' '}
          <code>--date=iso</code> ដើម្បីមើលថាការផ្លាស់ទីនីមួយៗបានកើតឡើងនៅពេលណា៖
        </p>
        <pre>
          <code>{reflogCode.names}</code>
        </pre>
        <p>
          ឈ្មោះផ្អែកលើពេលវេលាក៏ប្រើបានដែរ ឧទាហរណ៍{' '}
          <code>{'main@{yesterday}'}</code> ឬ <code>{'HEAD@{2.hours.ago}'}</code>
          ។ សូមមើលឯកសារយោង gitrevisions ខាងក្រោម។
        </p>

        <h2>3. Reflog ផ្ទាល់ខ្លួនរបស់ branch</h2>
        <p>
          Branch នីមួយៗមាន reflog ផ្ទាល់ខ្លួន ដែលកត់ត្រាតែការផ្លាស់ទីរបស់ branch
          នោះប៉ុណ្ណោះ។ វាខ្លីជាង reflog របស់ HEAD ហើយឆ្លើយសំណួរ &ldquo;តើ branch
          នេះធ្លាប់នៅទីណាពីមុន?&rdquo;៖
        </p>
        <pre>
          <code>{reflogCode.branch}</code>
        </pre>
        <p>
          <code>{'main@{1}'}</code> គឺជាកន្លែងដែល <code>main</code> ធ្លាប់ចង្អុល
          មុនការផ្លាស់ប្តូរចុងក្រោយបំផុតរបស់វា។ <code>git reflog</code> ធម្មតា
          គឺជាទម្រង់ខ្លីនៃ <code>git reflog show HEAD</code>។
        </p>

        <h2>4. ដក reset ឬ rebase ដែលខុសវិញ</h2>
        <h3>ក្រោយពេល reset</h3>
        <p>
          អ្នកចង់ដក commit មួយ ប៉ុន្តែបាន reset ពីរ។ Reflog
          បង្ហាញកន្លែងដែលអ្នកនៅមុននោះបន្តិច៖
        </p>
        <pre>
          <code>{reflogCode.badReset}</code>
        </pre>
        <h3>ក្រោយពេល rebase</h3>
        <p>
          Rebase បន្ថែមបន្ទាត់ជាច្រើនទៅក្នុង reflog របស់ HEAD
          មួយបន្ទាត់សម្រាប់ commit នីមួយៗដែលត្រូវបានលេងឡើងវិញ
          ដែលធ្វើឱ្យវាពិបាកអាន។ Reflog របស់ branch មានតែមួយបន្ទាត់សម្រាប់ rebase
          ទាំងមូល ដូច្នេះ <code>{'feature/contact-page@{1}'}</code> គឺជា branch
          ដូចដែលវាធ្លាប់នៅពីមុនបេះបិទ៖
        </p>
        <pre>
          <code>{reflogCode.badRebase}</code>
        </pre>
        <p>
          អ្នកអាចដាក់ branch ថ្មីមួយនៅលើ commit ចាស់ ដើម្បីពិនិត្យវាដោយស្ងប់ស្ងាត់
          ឬផ្លាស់ branch ត្រឡប់ទៅវិញភ្លាមៗ៖
        </p>
        <pre>
          <code>{reflogCode.undoRebase}</code>
        </pre>
        <p>
          ភ្លាមៗក្រោយ reset, rebase ឬ merge Git ក៏រក្សាទីតាំងមុននៅក្នុង{' '}
          <code>ORIG_HEAD</code> ដែរ ដូច្នេះ <code>git reset --hard ORIG_HEAD</code>{' '}
          ក៏ប្រើបានដែរ រហូតដល់ command ប្រភេទនេះលើកក្រោយសរសេរជាន់វា។
        </p>
        <div className="doc__note">
          <code>git reset --hard</code> បោះចោលការផ្លាស់ប្តូរដែលមិនទាន់ commit។
          មុនពេលប្រើវាដើម្បីលោតត្រឡប់ក្រោយ សូមរត់ <code>git status</code> ហើយ
          commit ឬ stash អ្វីៗដែលអ្នកចង់រក្សាទុក។ ការបង្កើត rescue branch
          តែងតែមានសុវត្ថិភាព។
        </div>

        <h2>5. ដែនកំណត់៖ ការផុតកំណត់ និងនៅតែ local</h2>
        <ul>
          <li>
            <strong>Entries ផុតកំណត់។</strong> <code>git reflog expire</code>{' '}
            ដែល <code>git gc</code> រត់ដោយស្វ័យប្រវត្តិម្តងម្កាល លុប entries
            ដែលចាស់ជាង 90 ថ្ងៃតាមលំនាំដើម (<code>gc.reflogExpire</code>) និង entries
            សម្រាប់ commits ដែលលែងនៅលើ branch ណាមួយ ក្រោយ 30 ថ្ងៃ (
            <code>gc.reflogExpireUnreachable</code>)។ បន្ទាប់ពីនោះ Git
            អាចលុប commits ទាំងនោះចោលជារៀងរហូត។
          </li>
          <li>
            <strong>វានៅតែ local ប៉ុណ្ណោះ។</strong> Reflog មិនដែលត្រូវបាន push ឬ
            clone ឡើយ។ Clone ថ្មីចាប់ផ្តើមដោយមាន entry តែមួយគឺ{' '}
            <code>clone: from …</code> ហើយ GitHub មិនអាចបង្ហាញ reflog
            របស់អ្នកបានទេ។ ការលុប folder របស់ repository ក៏លុបវាដែរ។
          </li>
          <li>
            <strong>វាស្គាល់តែ commits ប៉ុណ្ណោះ។</strong> ការផ្លាស់ប្តូរដែលអ្នកមិនដែល
            commit មិនមាននៅក្នុង reflog ទេ។ សម្រាប់ការងារដែល staged
            ប៉ុន្តែមិនទាន់ commit សូមមើល{' '}
            <Link to="/docs/git-recovery">Git Recovery</Link>។
          </li>
          <li>
            <strong>ការលុប branch ក៏លុប reflog របស់វាដែរ</strong> ប៉ុន្តែ reflog
            របស់ HEAD នៅតែរាយ commits ដែលអ្នកបានធ្វើនៅលើវា។
          </li>
        </ul>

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
                  <code>git reflog</code>
                </td>
                <td>បង្ហាញទីតាំងថ្មីៗរបស់ HEAD ដោយចាប់ពីថ្មីបំផុតមុន</td>
              </tr>
              <tr>
                <td>
                  <code>git reflog show main</code>
                </td>
                <td>បង្ហាញទីតាំងថ្មីៗរបស់ branch មួយ</td>
              </tr>
              <tr>
                <td>
                  <code>git reflog --date=iso</code>
                </td>
                <td>បង្ហាញថាការផ្លាស់ទីនីមួយៗកើតឡើងនៅពេលណា</td>
              </tr>
              <tr>
                <td>
                  <code>git reset --hard {'HEAD@{1}'}</code>
                </td>
                <td>ត្រឡប់ទៅកន្លែងដែល HEAD ធ្លាប់នៅ មុនការផ្លាស់ទីចុងក្រោយ</td>
              </tr>
              <tr>
                <td>
                  <code>git branch rescue &lt;hash&gt;</code>
                </td>
                <td>រក្សា commit ដែលបាត់ឱ្យមានសុវត្ថិភាពនៅលើ branch ថ្មី</td>
              </tr>
              <tr>
                <td>
                  <code>git reset --hard ORIG_HEAD</code>
                </td>
                <td>ដក reset, rebase ឬ merge ចុងក្រោយវិញ</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-reflog" target="_blank" rel="noopener noreferrer">
                git-reflog documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/gitrevisions" target="_blank" rel="noopener noreferrer">
                gitrevisions: naming commits, including @{'{n}'}
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-config" target="_blank" rel="noopener noreferrer">
                git-config documentation (gc.reflogExpire)
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}

/* ------------------------------------------------------------------ */
/* Lesson 39: Git Recovery                                             */
/* ------------------------------------------------------------------ */

const recoveryCode = {
  look: `git status
git log --oneline --graph --all
git reflog -10

# Before a risky operation (rebase, reset --hard, a big merge):
git branch backup/before-rebase`,
  deleted: `$ git branch -d feature/contact-page
error: the branch 'feature/contact-page' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feature/contact-page'

$ git branch -D feature/contact-page
Deleted branch feature/contact-page (was c1d64ec).

# Put the branch back on the commit from that message:
$ git branch feature/contact-page c1d64ec`,
  deletedReflog: `$ git reflog -3
5045606 (HEAD -> main) HEAD@{0}: checkout: moving from feature/contact-page to main
c1d64ec HEAD@{1}: commit: Add contact page
5045606 (HEAD -> main) HEAD@{2}: checkout: moving from main to feature/contact-page`,
  afterReset: `$ git reflog -2
5045606 (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1
cdf5259 HEAD@{1}: commit: Update README

$ git branch rescue/readme HEAD@{1}
$ git log --oneline -1 rescue/readme
cdf5259 (rescue/readme) Update README`,
  changedFile: `# Bring back style.css as it was two commits ago
$ git restore --source=HEAD~2 style.css
$ git status --short
 M style.css

# Older equivalent, which also stages the file:
$ git checkout HEAD~2 -- style.css`,
  deletedFile: `$ git log --oneline --diff-filter=D -- README.md
47dff29 (HEAD -> main) Remove README

# Restore it from the parent of that commit (~1), then commit it again
$ git restore --source=47dff29~1 README.md
$ git status --short
?? README.md

$ git add README.md
$ git commit -m "Restore README"`,
  staged: `$ git add about.html
$ git reset --hard
HEAD is now at 5045606 Add README

$ git fsck --lost-found
dangling blob 59dcc87e59d2f9c5e2b5868191187903f0e9cc34

$ grep -l "About hello-git" .git/lost-found/other/*
.git/lost-found/other/59dcc87e59d2f9c5e2b5868191187903f0e9cc34

$ cp .git/lost-found/other/59dcc87e59d2f9c5e2b5868191187903f0e9cc34 about.html`,
  stashHash: `$ git stash drop
Dropped refs/stash@{0} (70a5c5b8ba874e579a0266715b404cdadc38444e)

$ git stash apply 70a5c5b`,
  stashFsck: `$ git fsck --no-reflogs
dangling commit 70a5c5b8ba874e579a0266715b404cdadc38444e

# With many results, list only stash-like commits (stashes are merge commits):
$ git fsck --no-reflogs | awk '/dangling commit/ {print $3}' | xargs git log --merges --no-walk --oneline
70a5c5b On main: WIP footer style

$ git stash apply 70a5c5b`,
  abort: `$ git merge fix/heading-color
Auto-merging style.css
CONFLICT (content): Merge conflict in style.css
Automatic merge failed; fix conflicts and then commit the result.

$ git status
On branch main
You have unmerged paths.
  (fix conflicts and run "git commit")
  (use "git merge --abort" to abort the merge)
...

$ git merge --abort
$ git status
On branch main
nothing to commit, working tree clean`,
  cleanDryRun: `git clean -n     # list what would be deleted, delete nothing`,
}

const recoveryLesson: Doc = {
  id: 'git-tut-39',
  slug: 'git-recovery',
  title: { en: 'Git Recovery', km: 'ការស្តារការងារក្នុង Git' },
  categoryId: 'git-undo',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Most mistakes in Git can be repaired, because Git rarely deletes
          anything straight away. This lesson is a cookbook: find your
          situation, follow the steps, and learn which losses really are
          permanent.
        </p>

        <h2>1. Before you start</h2>
        <p>
          Stop and look before you type anything else. A second hurried command
          is how a small problem becomes a big one. These commands only read
          the repository:
        </p>
        <pre>
          <code>{recoveryCode.look}</code>
        </pre>
        <p>
          A backup branch costs nothing and makes any experiment reversible:
          if the operation goes wrong, <code>git reset --hard backup/before-rebase</code>{' '}
          takes you back. Do not run <code>git gc --prune=now</code> or{' '}
          <code>git reflog expire</code> while you are recovering; they delete
          exactly the objects you are looking for.
        </p>

        <h2>2. Lost commits and branches</h2>
        <h3>A deleted branch</h3>
        <p>
          <code>git branch -d</code> refuses to delete a branch that is not
          fully merged; <code>-D</code> forces it. Either way, Git
          prints the commit the branch pointed to, which is all you need to
          bring it back:
        </p>
        <pre>
          <code>{recoveryCode.deleted}</code>
        </pre>
        <p>
          If that message has scrolled away, look in HEAD&rsquo;s reflog. The
          entry just below <code>checkout: moving from feature/contact-page</code>{' '}
          is the last commit you had on that branch:
        </p>
        <pre>
          <code>{recoveryCode.deletedReflog}</code>
        </pre>
        <div className="doc__note">
          Prefer <code>git branch -d</code>. Use <code>-D</code> only after
          checking with <code>git log main..feature/contact-page</code> that
          the commits are really not needed, or that they exist on the remote.
        </div>
        <h3>Commits lost after a reset</h3>
        <p>
          A reset moves the branch, but the commits stay in the reflog. Save
          them on a new branch first, then decide what to do with them:
        </p>
        <pre>
          <code>{recoveryCode.afterReset}</code>
        </pre>
        <p>
          The same works after a bad rebase or amend. See{' '}
          <Link to="/docs/git-reflog">Git Reflog</Link> for more examples.
        </p>

        <h2>3. Lost files and staged changes</h2>
        <h3>Restore a changed or deleted file from a commit</h3>
        <p>
          <code>git restore --source=&lt;commit&gt; &lt;path&gt;</code> copies a
          file from any commit into your working tree, without moving any
          branch:
        </p>
        <pre>
          <code>{recoveryCode.changedFile}</code>
        </pre>
        <p>
          Add <code>--staged --worktree</code> to update the staging area too.
          For a file that was deleted in a commit, first find that commit, then
          restore the file from the commit before it:
        </p>
        <pre>
          <code>{recoveryCode.deletedFile}</code>
        </pre>
        <h3>Changes that were staged but never committed</h3>
        <p>
          <code>git add</code> already stores a copy of the file inside{' '}
          <code>.git</code> as a <em>blob</em>. If a <code>reset --hard</code>{' '}
          then wipes the file, that blob is still there, just not connected to
          any commit. <code>git fsck --lost-found</code> finds such dangling
          objects and writes each blob&rsquo;s content into{' '}
          <code>.git/lost-found/other/</code>:
        </p>
        <pre>
          <code>{recoveryCode.staged}</code>
        </pre>
        <p>
          Blobs have no file names, so search them by content with{' '}
          <code>grep</code>. A busy repository can have many dangling blobs;
          open the likely ones and copy back what you need. Every version you
          staged is there, but not edits you made after the last{' '}
          <code>git add</code>.
        </p>

        <h2>4. A dropped stash</h2>
        <p>
          A stash is stored as a commit. <code>git stash drop</code> prints its
          hash, and as long as you still have that line you can apply it again
          (more in <Link to="/docs/git-stash">Git Stash</Link>):
        </p>
        <pre>
          <code>{recoveryCode.stashHash}</code>
        </pre>
        <p>
          If the hash is gone, ask <code>git fsck</code> for commits that
          nothing points to. <code>--no-reflogs</code> also includes commits
          that only the reflog still remembers:
        </p>
        <pre>
          <code>{recoveryCode.stashFsck}</code>
        </pre>
        <div className="doc__note">
          <code>git stash drop</code> and <code>git stash clear</code> do not ask
          for confirmation. Run <code>git stash list</code> and{' '}
          <code>git stash show -p</code> first, and prefer{' '}
          <code>git stash pop</code>, which keeps the stash if applying it
          causes a conflict.
        </div>

        <h2>5. A half-finished merge or rebase</h2>
        <p>
          A conflict leaves the repository in the middle of an operation.{' '}
          <code>git status</code> always tells you which one, and every one of
          them has an <code>--abort</code> that returns you to where you
          started:
        </p>
        <pre>
          <code>{recoveryCode.abort}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>git status says</th>
                <th>Get out with</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>You have unmerged paths (a merge)</td>
                <td>
                  <code>git merge --abort</code>
                </td>
              </tr>
              <tr>
                <td>interactive rebase in progress</td>
                <td>
                  <code>git rebase --abort</code>
                </td>
              </tr>
              <tr>
                <td>You are currently cherry-picking</td>
                <td>
                  <code>git cherry-pick --abort</code>
                </td>
              </tr>
              <tr>
                <td>You are currently reverting</td>
                <td>
                  <code>git revert --abort</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>6. What cannot be recovered</h2>
        <p>Git can only give back what it once stored. These are gone for good:</p>
        <ul>
          <li>
            Edits that were <strong>never staged or committed</strong> and were
            then discarded with <code>git restore &lt;file&gt;</code>,{' '}
            <code>git checkout -- &lt;file&gt;</code> or{' '}
            <code>git reset --hard</code>.
          </li>
          <li>
            Untracked files deleted with <code>git clean -f</code> or your file
            manager. Always preview first:
          </li>
        </ul>
        <pre>
          <code>{recoveryCode.cleanDryRun}</code>
        </pre>
        <ul>
          <li>
            Unreachable commits and blobs after their reflog entries have
            expired and <code>git gc</code> has pruned them.
          </li>
          <li>
            Anything that existed only in a repository folder you deleted.
          </li>
        </ul>
        <p>
          For those, look outside Git: your editor&rsquo;s local history, your
          operating system&rsquo;s backups, or, for commits you pushed, the copy
          on GitHub and in your teammates&rsquo; clones. The best protection is
          a habit: commit small and often, and push your branches.
        </p>

        <h2>7. Summary</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Situation</th>
                <th>Recovery</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Deleted branch</td>
                <td>
                  <code>git branch &lt;name&gt; &lt;hash&gt;</code> (hash from the
                  delete message or <code>git reflog</code>)
                </td>
              </tr>
              <tr>
                <td>Commits lost after reset, rebase or amend</td>
                <td>
                  <code>git branch rescue {'HEAD@{1}'}</code> or{' '}
                  <code>git reset --hard {'HEAD@{1}'}</code>
                </td>
              </tr>
              <tr>
                <td>Changed or deleted file</td>
                <td>
                  <code>git restore --source=&lt;commit&gt; &lt;path&gt;</code>
                </td>
              </tr>
              <tr>
                <td>Staged, never committed</td>
                <td>
                  <code>git fsck --lost-found</code>, then search{' '}
                  <code>.git/lost-found/other/</code>
                </td>
              </tr>
              <tr>
                <td>Dropped stash</td>
                <td>
                  <code>git stash apply &lt;hash&gt;</code>, hash from the drop
                  message or <code>git fsck --no-reflogs</code>
                </td>
              </tr>
              <tr>
                <td>Half-finished merge or rebase</td>
                <td>
                  <code>git merge --abort</code> / <code>git rebase --abort</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-fsck" target="_blank" rel="noopener noreferrer">
                git-fsck documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-restore" target="_blank" rel="noopener noreferrer">
                git-restore documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-stash" target="_blank" rel="noopener noreferrer">
                git-stash documentation (recovering dropped stashes)
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Internals-Maintenance-and-Data-Recovery" target="_blank" rel="noopener noreferrer">
                Pro Git: Maintenance and Data Recovery
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          កំហុសភាគច្រើននៅក្នុង Git អាចជួសជុលបាន ព្រោះ Git កម្រលុបអ្វីមួយភ្លាមៗណាស់។
          មេរៀននេះជាសៀវភៅរូបមន្ត៖ ស្វែងរកស្ថានភាពរបស់អ្នក អនុវត្តតាមជំហាន
          ហើយស្វែងយល់ថាការបាត់បង់ប្រភេទណាខ្លះដែលពិតជាបាត់ជារៀងរហូត។
        </p>

        <h2>1. មុនពេលចាប់ផ្តើម</h2>
        <p>
          ឈប់ ហើយពិនិត្យមើលសិន មុនពេលវាយអ្វីផ្សេងទៀត។ Command
          ទីពីរដែលវាយដោយប្រញាប់ គឺជាហេតុដែលបញ្ហាតូចមួយក្លាយជាបញ្ហាធំ។ Commands
          ទាំងនេះគ្រាន់តែអាន repository ប៉ុណ្ណោះ៖
        </p>
        <pre>
          <code>{recoveryCode.look}</code>
        </pre>
        <p>
          Backup branch មិនចំណាយអ្វីទេ ហើយធ្វើឱ្យការសាកល្បងណាមួយអាចត្រឡប់វិញបាន៖
          ប្រសិនបើប្រតិបត្តិការណាមួយខុស{' '}
          <code>git reset --hard backup/before-rebase</code>{' '}
          នាំអ្នកត្រឡប់មកវិញ។ កុំរត់ <code>git gc --prune=now</code> ឬ{' '}
          <code>git reflog expire</code> នៅពេលអ្នកកំពុងស្តារការងារ
          ព្រោះវាលុបចោលនូវ objects ដែលអ្នកកំពុងស្វែងរកនោះតែម្តង។
        </p>

        <h2>2. Commits និង branches ដែលបាត់</h2>
        <h3>Branch ដែលត្រូវបានលុប</h3>
        <p>
          <code>git branch -d</code> បដិសេធមិនលុប branch ដែលមិនទាន់ merge
          ទាំងស្រុង ចំណែក <code>-D</code> បង្ខំឱ្យលុប។ មិនថាវិធីណាក៏ដោយ Git
          បង្ហាញ commit ដែល branch នោះធ្លាប់ចង្អុលទៅ
          ដែលជាអ្វីតែមួយគត់ដែលអ្នកត្រូវការដើម្បីយកវាមកវិញ៖
        </p>
        <pre>
          <code>{recoveryCode.deleted}</code>
        </pre>
        <p>
          ប្រសិនបើសារនោះបានរំកិលបាត់ទៅហើយ សូមមើលនៅក្នុង reflog របស់ HEAD។ Entry
          ដែលនៅខាងក្រោម <code>checkout: moving from feature/contact-page</code>{' '}
          ភ្លាម គឺជា commit ចុងក្រោយដែលអ្នកមាននៅលើ branch នោះ៖
        </p>
        <pre>
          <code>{recoveryCode.deletedReflog}</code>
        </pre>
        <div className="doc__note">
          គួរប្រើ <code>git branch -d</code>។ ប្រើ <code>-D</code>{' '}
          តែក្រោយពេលពិនិត្យដោយ <code>git log main..feature/contact-page</code>{' '}
          ថា commits ទាំងនោះពិតជាមិនត្រូវការ ឬមាននៅលើ remote រួចហើយ។
        </div>
        <h3>Commits ដែលបាត់ក្រោយ reset</h3>
        <p>
          Reset ផ្លាស់ branch ប៉ុន្តែ commits នៅតែមាននៅក្នុង reflog។ សូមរក្សាវាទុកនៅលើ
          branch ថ្មីមួយជាមុនសិន រួចសម្រេចចិត្តថាត្រូវធ្វើអ្វីជាមួយវា៖
        </p>
        <pre>
          <code>{recoveryCode.afterReset}</code>
        </pre>
        <p>
          វិធីដដែលនេះក៏ប្រើបានក្រោយ rebase ឬ amend ដែលខុសដែរ។ សូមមើល{' '}
          <Link to="/docs/git-reflog">Git Reflog</Link> សម្រាប់ឧទាហរណ៍បន្ថែម។
        </p>

        <h2>3. Files និងការផ្លាស់ប្តូរដែល staged ដែលបាត់</h2>
        <h3>ស្តារ file ដែលបានកែ ឬបានលុប ពី commit មួយ</h3>
        <p>
          <code>git restore --source=&lt;commit&gt; &lt;path&gt;</code> ចម្លង file
          មួយពី commit ណាក៏បាន ទៅក្នុង working tree របស់អ្នក ដោយមិនផ្លាស់ branch
          ណាមួយឡើយ៖
        </p>
        <pre>
          <code>{recoveryCode.changedFile}</code>
        </pre>
        <p>
          បន្ថែម <code>--staged --worktree</code> ដើម្បី update staging area ផងដែរ។
          សម្រាប់ file ដែលត្រូវបានលុបនៅក្នុង commit មួយ ដំបូងត្រូវរក commit នោះ
          រួចស្តារ file ពី commit ដែលនៅមុនវា៖
        </p>
        <pre>
          <code>{recoveryCode.deletedFile}</code>
        </pre>
        <h3>ការផ្លាស់ប្តូរដែលបាន staged ប៉ុន្តែមិនដែល commit</h3>
        <p>
          <code>git add</code> រក្សាទុកច្បាប់ចម្លងនៃ file នៅក្នុង <code>.git</code>{' '}
          រួចជាស្រេចជា <em>blob</em> មួយ។ ប្រសិនបើ <code>reset --hard</code>{' '}
          លុប file នោះចោលនៅពេលក្រោយ blob នោះនៅតែមាន គ្រាន់តែមិនភ្ជាប់ជាមួយ commit
          ណាមួយទេ។ <code>git fsck --lost-found</code> ស្វែងរក dangling objects
          បែបនេះ ហើយសរសេរ content របស់ blob នីមួយៗទៅក្នុង{' '}
          <code>.git/lost-found/other/</code>៖
        </p>
        <pre>
          <code>{recoveryCode.staged}</code>
        </pre>
        <p>
          Blobs គ្មានឈ្មោះ file ទេ ដូច្នេះសូមស្វែងរកវាតាម content ដោយប្រើ{' '}
          <code>grep</code>។ Repository ដែលប្រើញឹកញាប់អាចមាន dangling blobs ច្រើន
          ដូច្នេះសូមបើកមើលអ្វីដែលទំនងជាត្រូវ ហើយចម្លងអ្វីដែលអ្នកត្រូវការមកវិញ។
          គ្រប់កំណែដែលអ្នកបាន stage មាននៅទីនោះ ប៉ុន្តែការកែដែលអ្នកធ្វើក្រោយ{' '}
          <code>git add</code> ចុងក្រោយ មិនមាននៅទីនោះទេ។
        </p>

        <h2>4. Stash ដែលត្រូវបាន drop</h2>
        <p>
          Stash ត្រូវបានរក្សាទុកជា commit មួយ។ <code>git stash drop</code> បង្ហាញ
          hash របស់វា ហើយដរាបណាអ្នកនៅមានបន្ទាត់នោះ អ្នកអាច apply វាម្តងទៀតបាន
          (មើលបន្ថែមនៅក្នុង <Link to="/docs/git-stash">Git Stash</Link>)៖
        </p>
        <pre>
          <code>{recoveryCode.stashHash}</code>
        </pre>
        <p>
          ប្រសិនបើ hash បាត់ សូមសួរ <code>git fsck</code> រក commits
          ដែលគ្មានអ្វីចង្អុលទៅ។ <code>--no-reflogs</code> រាប់បញ្ចូលទាំង commits
          ដែលមានតែ reflog ប៉ុណ្ណោះនៅចងចាំ៖
        </p>
        <pre>
          <code>{recoveryCode.stashFsck}</code>
        </pre>
        <div className="doc__note">
          <code>git stash drop</code> និង <code>git stash clear</code>{' '}
          មិនសួរបញ្ជាក់ទេ។ សូមរត់ <code>git stash list</code> និង{' '}
          <code>git stash show -p</code> ជាមុនសិន ហើយគួរប្រើ{' '}
          <code>git stash pop</code> ដែលរក្សា stash ទុក ប្រសិនបើការ apply
          វាបង្កើត conflict។
        </div>

        <h2>5. Merge ឬ rebase ដែលធ្វើមិនទាន់ចប់</h2>
        <p>
          Conflict ធ្វើឱ្យ repository ស្ថិតនៅពាក់កណ្តាលប្រតិបត្តិការមួយ។{' '}
          <code>git status</code> តែងតែប្រាប់អ្នកថាជាប្រតិបត្តិការណា
          ហើយប្រតិបត្តិការនីមួយៗមាន <code>--abort</code>{' '}
          ដែលនាំអ្នកត្រឡប់ទៅកន្លែងដែលអ្នកបានចាប់ផ្តើម៖
        </p>
        <pre>
          <code>{recoveryCode.abort}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>git status ប្រាប់ថា</th>
                <th>ចេញដោយប្រើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>You have unmerged paths (merge)</td>
                <td>
                  <code>git merge --abort</code>
                </td>
              </tr>
              <tr>
                <td>interactive rebase in progress</td>
                <td>
                  <code>git rebase --abort</code>
                </td>
              </tr>
              <tr>
                <td>You are currently cherry-picking</td>
                <td>
                  <code>git cherry-pick --abort</code>
                </td>
              </tr>
              <tr>
                <td>You are currently reverting</td>
                <td>
                  <code>git revert --abort</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>6. អ្វីដែលមិនអាចស្តារបាន</h2>
        <p>Git អាចប្រគល់មកវិញបានតែអ្វីដែលវាធ្លាប់រក្សាទុកប៉ុណ្ណោះ។ របស់ទាំងនេះបាត់ជារៀងរហូត៖</p>
        <ul>
          <li>
            ការកែដែល<strong>មិនដែល staged ឬ commit</strong> ហើយក្រោយមកត្រូវបានបោះចោលដោយ{' '}
            <code>git restore &lt;file&gt;</code>,{' '}
            <code>git checkout -- &lt;file&gt;</code> ឬ <code>git reset --hard</code>។
          </li>
          <li>
            Untracked files ដែលត្រូវបានលុបដោយ <code>git clean -f</code> ឬដោយ file
            manager របស់អ្នក។ សូមមើលជាមុនជានិច្ច៖
          </li>
        </ul>
        <pre>
          <code>{recoveryCode.cleanDryRun}</code>
        </pre>
        <ul>
          <li>
            Commits និង blobs ដែលគ្មានអ្វីភ្ជាប់ ក្រោយពេល reflog entries
            របស់វាផុតកំណត់ ហើយ <code>git gc</code> បានលុបវាចោល។
          </li>
          <li>អ្វីៗដែលមាននៅក្នុងតែ folder របស់ repository ដែលអ្នកបានលុបចោល។</li>
        </ul>
        <p>
          សម្រាប់ករណីទាំងនោះ សូមរកមើលនៅខាងក្រៅ Git៖ local history របស់ editor
          របស់អ្នក ការ backup របស់ប្រព័ន្ធប្រតិបត្តិការ ឬសម្រាប់ commits ដែលអ្នកបាន
          push គឺច្បាប់ចម្លងនៅលើ GitHub និងនៅក្នុង clones របស់មិត្តរួមក្រុម។
          ការការពារដ៏ល្អបំផុតគឺទម្លាប់មួយ៖ commit តូចៗ និងញឹកញាប់ ហើយ push branches
          របស់អ្នក។
        </p>

        <h2>7. សេចក្តីសង្ខេប</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ស្ថានភាព</th>
                <th>វិធីស្តារ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Branch ដែលត្រូវបានលុប</td>
                <td>
                  <code>git branch &lt;name&gt; &lt;hash&gt;</code> (hash
                  ពីសារលុប ឬពី <code>git reflog</code>)
                </td>
              </tr>
              <tr>
                <td>Commits ដែលបាត់ក្រោយ reset, rebase ឬ amend</td>
                <td>
                  <code>git branch rescue {'HEAD@{1}'}</code> ឬ{' '}
                  <code>git reset --hard {'HEAD@{1}'}</code>
                </td>
              </tr>
              <tr>
                <td>File ដែលបានកែ ឬបានលុប</td>
                <td>
                  <code>git restore --source=&lt;commit&gt; &lt;path&gt;</code>
                </td>
              </tr>
              <tr>
                <td>បាន staged ប៉ុន្តែមិនដែល commit</td>
                <td>
                  <code>git fsck --lost-found</code> រួចស្វែងរកក្នុង{' '}
                  <code>.git/lost-found/other/</code>
                </td>
              </tr>
              <tr>
                <td>Stash ដែលត្រូវបាន drop</td>
                <td>
                  <code>git stash apply &lt;hash&gt;</code> ដោយយក hash ពីសារ drop
                  ឬពី <code>git fsck --no-reflogs</code>
                </td>
              </tr>
              <tr>
                <td>Merge ឬ rebase ដែលធ្វើមិនទាន់ចប់</td>
                <td>
                  <code>git merge --abort</code> / <code>git rebase --abort</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/git-fsck" target="_blank" rel="noopener noreferrer">
                git-fsck documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-restore" target="_blank" rel="noopener noreferrer">
                git-restore documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-stash" target="_blank" rel="noopener noreferrer">
                git-stash documentation (recovering dropped stashes)
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Git-Internals-Maintenance-and-Data-Recovery" target="_blank" rel="noopener noreferrer">
                Pro Git: Maintenance and Data Recovery
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}

/* ------------------------------------------------------------------ */
/* Lesson 40: Git .gitignore                                           */
/* ------------------------------------------------------------------ */

const gitignoreCode = {
  sample: `# Dependencies and build output
node_modules/
dist/

# Secrets: keep real values out of Git, commit an example file instead
.env
.env.*
!.env.example

# Logs
*.log

# Operating system files
.DS_Store
Thumbs.db

# Editor folders and swap files
.vscode/*
!.vscode/extensions.json
.idea/
*.swp`,
  status: `$ git status --short
?? .env.example
?? .gitignore
?? .vscode/

$ git status --short --ignored
?? .env.example
?? .gitignore
?? .vscode/
!! .DS_Store
!! .env
!! .env.local
!! .vscode/settings.json
!! debug.log
!! dist/
!! node_modules/
!! src/`,
  negation: `# Does NOT work: the folder itself is ignored, so Git never looks inside
secret/
!secret/keep.txt

# Works: ignore the folder's contents, then re-include one file
images/raw/*
!images/raw/keep.png`,
  global: `# Your personal ignore file, used automatically when it exists
mkdir -p ~/.config/git
printf '.DS_Store\\n*.swp\\n.idea/\\n' >> ~/.config/git/ignore

# Or keep it somewhere else and tell Git where
git config --global core.excludesFile ~/.gitignore_global

# Only for this repository, never committed or shared
echo "my-notes.txt" >> .git/info/exclude`,
  tracked: `$ git ls-files .env          # Git still tracks it
.env

$ git rm --cached .env
rm '.env'

$ echo ".env" >> .gitignore
$ git add .gitignore
$ git status --short
D  .env
M  .gitignore

$ git commit -m "Stop tracking .env"

# A whole folder:
$ git rm -r --cached node_modules`,
  check: `$ git check-ignore -v .env .env.local src/debug.log node_modules/lodash/index.js
.gitignore:6:.env	.env
.gitignore:7:.env.*	.env.local
.gitignore:11:*.log	src/debug.log
.gitignore:2:node_modules/	node_modules/lodash/index.js

$ git check-ignore -v .env.example
.gitignore:8:!.env.example	.env.example`,
}

const gitignoreLesson: Doc = {
  id: 'git-tut-40',
  slug: 'git-gitignore',
  title: { en: 'Git .gitignore', km: 'Git .gitignore' },
  categoryId: 'git-advanced',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A <code>.gitignore</code> file lists files that Git should leave
          alone: dependencies you can reinstall, build output, logs, secrets,
          and the clutter your editor and operating system create. It keeps{' '}
          <code>git status</code> readable and stops those files from being
          committed by accident.
        </p>

        <h2>1. How .gitignore works</h2>
        <p>
          <code>.gitignore</code> is a plain text file with one pattern per
          line. Put it in the root of the repository and commit it, so that
          everyone on the team uses the same rules. You can add more{' '}
          <code>.gitignore</code> files in subfolders; their patterns are
          relative to the folder they are in.
        </p>
        <p>
          Ignoring only affects <strong>untracked</strong> files. A file that is
          already committed stays tracked even if a pattern matches it (see
          section 5). Git also never tracks empty folders, so you do not need
          to ignore those.
        </p>

        <h2>2. Pattern rules</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Pattern</th>
                <th>What it matches</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code># comment</code>
                </td>
                <td>A comment. Blank lines are ignored too.</td>
              </tr>
              <tr>
                <td>
                  <code>*.log</code>
                </td>
                <td>
                  <code>*</code> matches anything except <code>/</code>: every{' '}
                  <code>.log</code> file, in any folder
                </td>
              </tr>
              <tr>
                <td>
                  <code>/TODO</code>
                </td>
                <td>
                  A leading <code>/</code> anchors the pattern: only{' '}
                  <code>TODO</code> next to the <code>.gitignore</code>, not{' '}
                  <code>src/TODO</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>build/</code>
                </td>
                <td>
                  A trailing <code>/</code> matches folders only: any folder
                  named <code>build</code>, at any depth, but not a file called{' '}
                  <code>build</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>doc/*.txt</code>
                </td>
                <td>
                  A <code>/</code> in the middle also anchors:{' '}
                  <code>doc/a.txt</code>, but not <code>doc/sub/b.txt</code> or{' '}
                  <code>src/doc/c.txt</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>**/logs</code>
                </td>
                <td>
                  <code>logs</code> at any depth
                </td>
              </tr>
              <tr>
                <td>
                  <code>logs/**</code>
                </td>
                <td>
                  Everything inside the top-level <code>logs</code> folder
                </td>
              </tr>
              <tr>
                <td>
                  <code>a/**/b</code>
                </td>
                <td>
                  <code>a/b</code>, <code>a/x/b</code>, <code>a/x/y/b</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>!.env.example</code>
                </td>
                <td>
                  A leading <code>!</code> negates: re-include a file that an
                  earlier pattern ignored
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          When several lines match, the last one wins, so negations go after
          the pattern they override. One catch: Git cannot re-include a file
          whose parent folder is ignored, because it never looks inside that
          folder:
        </p>
        <pre>
          <code>{gitignoreCode.negation}</code>
        </pre>

        <h2>3. A .gitignore for hello-git</h2>
        <p>
          Suppose <code>hello-git</code> now uses an npm build tool and a{' '}
          <code>.env</code> file for settings. A sensible starting point:
        </p>
        <pre>
          <code>{gitignoreCode.sample}</code>
        </pre>
        <p>
          <code>git status</code> now shows only the files worth committing.
          Add <code>--ignored</code> to see what is being hidden (marked{' '}
          <code>!!</code>):
        </p>
        <pre>
          <code>{gitignoreCode.status}</code>
        </pre>
        <p>
          <code>.env.example</code> holds the setting names with dummy values,
          so new contributors know what to fill in, while the real{' '}
          <code>.env</code> never leaves your computer. The operating system and
          editor entries could also live in your global ignore file (next
          section) instead of every project.
        </p>

        <h2>4. A global ignore file and .git/info/exclude</h2>
        <p>
          Some files belong to you, not to the project: your editor&rsquo;s
          settings, macOS <code>.DS_Store</code> files, personal notes. Git
          reads ignore patterns from three places:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>File</th>
                <th>Applies to</th>
                <th>Shared with the team?</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>.gitignore</code>
                </td>
                <td>This repository</td>
                <td>Yes, it is committed</td>
              </tr>
              <tr>
                <td>
                  <code>.git/info/exclude</code>
                </td>
                <td>This repository, on your computer</td>
                <td>No</td>
              </tr>
              <tr>
                <td>
                  <code>~/.config/git/ignore</code> or the file in{' '}
                  <code>core.excludesFile</code>
                </td>
                <td>Every repository on your computer</td>
                <td>No</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{gitignoreCode.global}</code>
        </pre>
        <p>
          If <code>$XDG_CONFIG_HOME</code> is set, the default global file is{' '}
          <code>$XDG_CONFIG_HOME/git/ignore</code>. Setting{' '}
          <code>core.excludesFile</code> replaces the default location; Git
          then reads only the file you named.
        </p>

        <h2>5. Stop tracking a file that is already committed</h2>
        <p>
          Adding a pattern does not untrack a file Git already knows. Remove it
          from the index with <code>git rm --cached</code>; the file stays on
          your disk:
        </p>
        <pre>
          <code>{gitignoreCode.tracked}</code>
        </pre>
        <div className="doc__note">
          <strong>Two warnings.</strong> When teammates pull this commit, Git
          deletes the file from <em>their</em> working tree, so tell them to
          back it up first. And untracking a secret does not remove it from
          history: if a password or API key was ever pushed, treat it as leaked
          and replace it (rotate the key) right away.
        </div>

        <h2>6. Debug patterns and use templates</h2>
        <p>
          When a file is ignored and you do not know why, or is not ignored and
          should be, ask Git. <code>git check-ignore -v</code> prints the file,
          line number and pattern that decided:
        </p>
        <pre>
          <code>{gitignoreCode.check}</code>
        </pre>
        <p>
          A pattern starting with <code>!</code> in the output means the file
          was re-included, so it is <em>not</em> ignored. No output at all
          means no pattern matches. Files that are already tracked are not
          reported unless you add <code>--no-index</code>.
        </p>
        <p>
          You do not have to write these files from scratch. The{' '}
          <a href="https://github.com/github/gitignore" target="_blank" rel="noopener noreferrer">
            github/gitignore
          </a>{' '}
          repository has maintained templates for most languages, frameworks
          and editors, and GitHub offers to add one when you create a new
          repository.
        </p>

        <h2>7. Summary</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Command or file</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>.gitignore</code>
                </td>
                <td>Shared ignore rules, committed with the project</td>
              </tr>
              <tr>
                <td>
                  <code>.git/info/exclude</code>
                </td>
                <td>Private rules for one repository</td>
              </tr>
              <tr>
                <td>
                  <code>git config --global core.excludesFile &lt;file&gt;</code>
                </td>
                <td>Private rules for every repository</td>
              </tr>
              <tr>
                <td>
                  <code>git rm --cached &lt;file&gt;</code>
                </td>
                <td>Stop tracking a file but keep it on disk</td>
              </tr>
              <tr>
                <td>
                  <code>git check-ignore -v &lt;path&gt;</code>
                </td>
                <td>Show which pattern ignores a path</td>
              </tr>
              <tr>
                <td>
                  <code>git status --ignored</code>
                </td>
                <td>List ignored files too</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/gitignore" target="_blank" rel="noopener noreferrer">
                gitignore documentation (pattern format)
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-check-ignore" target="_blank" rel="noopener noreferrer">
                git-check-ignore documentation
              </a>
            </li>
            <li>
              <a href="https://github.com/github/gitignore" target="_blank" rel="noopener noreferrer">
                github/gitignore templates
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          File <code>.gitignore</code> រាយឈ្មោះ files ដែល Git មិនគួរប៉ះពាល់៖
          dependencies ដែលអ្នកអាចដំឡើងឡើងវិញបាន លទ្ធផលនៃការ build, logs,
          ព័ត៌មានសម្ងាត់ និងរបស់រញ៉េរញ៉ៃដែល editor និងប្រព័ន្ធប្រតិបត្តិការរបស់អ្នកបង្កើត។
          វាធ្វើឱ្យ <code>git status</code> ងាយអាន ហើយការពារកុំឱ្យ files ទាំងនោះត្រូវបាន
          commit ដោយចៃដន្យ។
        </p>

        <h2>1. .gitignore ដំណើរការយ៉ាងដូចម្តេច</h2>
        <p>
          <code>.gitignore</code> គឺជា text file ធម្មតាដែលមាន pattern មួយក្នុងមួយបន្ទាត់។
          ដាក់វានៅ root របស់ repository ហើយ commit វា ដើម្បីឱ្យអ្នកទាំងអស់គ្នាក្នុងក្រុម
          ប្រើច្បាប់ដូចគ្នា។ អ្នកអាចបន្ថែម <code>.gitignore</code> ទៀតនៅក្នុង
          subfolders បាន ហើយ patterns របស់វាធៀបនឹង folder ដែលវាស្ថិតនៅ។
        </p>
        <p>
          ការ ignore មានឥទ្ធិពលតែលើ files ដែល<strong>មិនទាន់ tracked</strong>{' '}
          ប៉ុណ្ណោះ។ File ដែលបាន commit រួចហើយនៅតែ tracked ទោះបីមាន pattern
          ត្រូវនឹងវាក៏ដោយ (មើលផ្នែកទី 5)។ Git ក៏មិនដែល track folders ទទេដែរ
          ដូច្នេះអ្នកមិនចាំបាច់ ignore វាទេ។
        </p>

        <h2>2. ច្បាប់នៃ patterns</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Pattern</th>
                <th>អ្វីដែលវាត្រូវនឹង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code># comment</code>
                </td>
                <td>Comment មួយ។ បន្ទាត់ទទេក៏ត្រូវបានរំលងដែរ។</td>
              </tr>
              <tr>
                <td>
                  <code>*.log</code>
                </td>
                <td>
                  <code>*</code> ត្រូវនឹងអ្វីៗទាំងអស់លើកលែងតែ <code>/</code>៖ គ្រប់
                  file <code>.log</code> នៅក្នុង folder ណាក៏ដោយ
                </td>
              </tr>
              <tr>
                <td>
                  <code>/TODO</code>
                </td>
                <td>
                  <code>/</code> នៅខាងដើមចងភ្ជាប់ pattern៖ មានតែ <code>TODO</code>{' '}
                  ដែលនៅជាប់នឹង <code>.gitignore</code> ប៉ុណ្ណោះ មិនមែន{' '}
                  <code>src/TODO</code> ទេ
                </td>
              </tr>
              <tr>
                <td>
                  <code>build/</code>
                </td>
                <td>
                  <code>/</code> នៅខាងចុងត្រូវនឹងតែ folders៖ គ្រប់ folder ដែលមានឈ្មោះ{' '}
                  <code>build</code> នៅជម្រៅណាក៏ដោយ ប៉ុន្តែមិនមែន file ដែលមានឈ្មោះ{' '}
                  <code>build</code> ទេ
                </td>
              </tr>
              <tr>
                <td>
                  <code>doc/*.txt</code>
                </td>
                <td>
                  <code>/</code> នៅកណ្តាលក៏ចងភ្ជាប់ដែរ៖ <code>doc/a.txt</code>{' '}
                  ប៉ុន្តែមិនមែន <code>doc/sub/b.txt</code> ឬ <code>src/doc/c.txt</code>{' '}
                  ទេ
                </td>
              </tr>
              <tr>
                <td>
                  <code>**/logs</code>
                </td>
                <td>
                  <code>logs</code> នៅជម្រៅណាក៏ដោយ
                </td>
              </tr>
              <tr>
                <td>
                  <code>logs/**</code>
                </td>
                <td>
                  អ្វីៗទាំងអស់នៅក្នុង folder <code>logs</code> កម្រិតខាងលើ
                </td>
              </tr>
              <tr>
                <td>
                  <code>a/**/b</code>
                </td>
                <td>
                  <code>a/b</code>, <code>a/x/b</code>, <code>a/x/y/b</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>!.env.example</code>
                </td>
                <td>
                  <code>!</code> នៅខាងដើមធ្វើឱ្យផ្ទុយ៖ បញ្ចូល file ដែល pattern
                  មុនបាន ignore ឱ្យត្រឡប់មកវិញ
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          នៅពេលមានបន្ទាត់ច្រើនត្រូវគ្នា បន្ទាត់ចុងក្រោយជាអ្នកឈ្នះ ដូច្នេះ negations
          ត្រូវនៅក្រោយ pattern ដែលវាបដិសេធ។ មានចំណុចមួយគួរប្រយ័ត្ន៖ Git
          មិនអាចបញ្ចូល file ដែល parent folder របស់វាត្រូវបាន ignore មកវិញបានទេ
          ព្រោះវាមិនដែលមើលចូលក្នុង folder នោះឡើយ៖
        </p>
        <pre>
          <code>{gitignoreCode.negation}</code>
        </pre>

        <h2>3. .gitignore សម្រាប់ hello-git</h2>
        <p>
          ឧបមាថា <code>hello-git</code> ឥឡូវប្រើឧបករណ៍ build តាម npm និង file{' '}
          <code>.env</code> សម្រាប់ការកំណត់។ ចំណុចចាប់ផ្តើមដ៏សមរម្យមួយ៖
        </p>
        <pre>
          <code>{gitignoreCode.sample}</code>
        </pre>
        <p>
          ឥឡូវ <code>git status</code> បង្ហាញតែ files ដែលគួរ commit ប៉ុណ្ណោះ។ បន្ថែម{' '}
          <code>--ignored</code> ដើម្បីមើលអ្វីដែលកំពុងត្រូវបានលាក់ (សម្គាល់ដោយ{' '}
          <code>!!</code>)៖
        </p>
        <pre>
          <code>{gitignoreCode.status}</code>
        </pre>
        <p>
          <code>.env.example</code> មានឈ្មោះការកំណត់ជាមួយតម្លៃគំរូ
          ដើម្បីឱ្យអ្នករួមចំណែកថ្មីដឹងថាត្រូវបំពេញអ្វីខ្លះ ចំណែក <code>.env</code>{' '}
          ពិតប្រាកដមិនដែលចាកចេញពីកុំព្យូទ័ររបស់អ្នកឡើយ។ Entries
          សម្រាប់ប្រព័ន្ធប្រតិបត្តិការ និង editor ក៏អាចដាក់នៅក្នុង global ignore file
          របស់អ្នក (ផ្នែកបន្ទាប់) ជំនួសឱ្យការដាក់ក្នុងគ្រប់ project ដែរ។
        </p>

        <h2>4. Global ignore file និង .git/info/exclude</h2>
        <p>
          Files ខ្លះជារបស់អ្នក មិនមែនរបស់ project ទេ៖ ការកំណត់ editor របស់អ្នក files{' '}
          <code>.DS_Store</code> របស់ macOS និងកំណត់ត្រាផ្ទាល់ខ្លួន។ Git អាន ignore
          patterns ពីកន្លែងបី៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>File</th>
                <th>អនុវត្តលើ</th>
                <th>ចែករំលែកជាមួយក្រុម?</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>.gitignore</code>
                </td>
                <td>Repository នេះ</td>
                <td>បាទ/ចាស វាត្រូវបាន commit</td>
              </tr>
              <tr>
                <td>
                  <code>.git/info/exclude</code>
                </td>
                <td>Repository នេះ នៅលើកុំព្យូទ័ររបស់អ្នក</td>
                <td>ទេ</td>
              </tr>
              <tr>
                <td>
                  <code>~/.config/git/ignore</code> ឬ file ដែលកំណត់ក្នុង{' '}
                  <code>core.excludesFile</code>
                </td>
                <td>គ្រប់ repositories នៅលើកុំព្យូទ័ររបស់អ្នក</td>
                <td>ទេ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{gitignoreCode.global}</code>
        </pre>
        <p>
          ប្រសិនបើ <code>$XDG_CONFIG_HOME</code> ត្រូវបានកំណត់ global file
          លំនាំដើមគឺ <code>$XDG_CONFIG_HOME/git/ignore</code>។ ការកំណត់{' '}
          <code>core.excludesFile</code> ជំនួសទីតាំងលំនាំដើម ហើយបន្ទាប់មក Git
          អានតែ file ដែលអ្នកបានកំណត់ប៉ុណ្ណោះ។
        </p>

        <h2>5. ឈប់ track file ដែលបាន commit រួចហើយ</h2>
        <p>
          ការបន្ថែម pattern មិនធ្វើឱ្យ file ដែល Git ស្គាល់រួចហើយក្លាយជា untracked
          ទេ។ សូមដកវាចេញពី index ដោយប្រើ <code>git rm --cached</code> ហើយ file
          នៅតែមាននៅលើ disk របស់អ្នក៖
        </p>
        <pre>
          <code>{gitignoreCode.tracked}</code>
        </pre>
        <div className="doc__note">
          <strong>ការព្រមានពីរ។</strong> នៅពេលមិត្តរួមក្រុម pull commit នេះ Git
          លុប file នោះចេញពី working tree <em>របស់ពួកគេ</em> ដូច្នេះសូមប្រាប់ពួកគេឱ្យ
          backup វាជាមុនសិន។ ហើយការឈប់ track ព័ត៌មានសម្ងាត់ មិនលុបវាចេញពីប្រវត្តិទេ៖
          ប្រសិនបើ password ឬ API key ធ្លាប់ត្រូវបាន push សូមចាត់ទុកថាវាលេចធ្លាយហើយ
          ហើយប្តូរវាថ្មី (rotate key) ភ្លាមៗ។
        </div>

        <h2>6. ស្វែងរកបញ្ហា patterns និងប្រើគំរូ</h2>
        <p>
          នៅពេល file មួយត្រូវបាន ignore ហើយអ្នកមិនដឹងមូលហេតុ ឬមិនត្រូវបាន ignore
          ទាំងដែលគួរតែ ignore សូមសួរ Git។ <code>git check-ignore -v</code> បង្ហាញ
          file, លេខបន្ទាត់ និង pattern ដែលបានសម្រេច៖
        </p>
        <pre>
          <code>{gitignoreCode.check}</code>
        </pre>
        <p>
          Pattern ដែលចាប់ផ្តើមដោយ <code>!</code> នៅក្នុងលទ្ធផល មានន័យថា file
          នោះត្រូវបានបញ្ចូលមកវិញ ដូច្នេះវា<em>មិន</em>ត្រូវបាន ignore ទេ។
          គ្មានលទ្ធផលសោះ មានន័យថាគ្មាន pattern ណាត្រូវគ្នាទេ។ Files ដែល tracked
          រួចហើយមិនត្រូវបានរាយការណ៍ទេ លុះត្រាតែអ្នកបន្ថែម <code>--no-index</code>។
        </p>
        <p>
          អ្នកមិនចាំបាច់សរសេរ files ទាំងនេះពីសូន្យទេ។ Repository{' '}
          <a href="https://github.com/github/gitignore" target="_blank" rel="noopener noreferrer">
            github/gitignore
          </a>{' '}
          មានគំរូដែលត្រូវបានថែទាំសម្រាប់ភាសា frameworks និង editors ភាគច្រើន
          ហើយ GitHub ផ្តល់ជម្រើសបន្ថែមគំរូមួយនៅពេលអ្នកបង្កើត repository ថ្មី។
        </p>

        <h2>7. សេចក្តីសង្ខេប</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Command ឬ file</th>
                <th>គោលបំណង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>.gitignore</code>
                </td>
                <td>ច្បាប់ ignore រួម ដែលត្រូវបាន commit ជាមួយ project</td>
              </tr>
              <tr>
                <td>
                  <code>.git/info/exclude</code>
                </td>
                <td>ច្បាប់ឯកជនសម្រាប់ repository មួយ</td>
              </tr>
              <tr>
                <td>
                  <code>git config --global core.excludesFile &lt;file&gt;</code>
                </td>
                <td>ច្បាប់ឯកជនសម្រាប់គ្រប់ repositories</td>
              </tr>
              <tr>
                <td>
                  <code>git rm --cached &lt;file&gt;</code>
                </td>
                <td>ឈប់ track file ប៉ុន្តែរក្សាវាទុកនៅលើ disk</td>
              </tr>
              <tr>
                <td>
                  <code>git check-ignore -v &lt;path&gt;</code>
                </td>
                <td>បង្ហាញថា pattern ណាដែល ignore path មួយ</td>
              </tr>
              <tr>
                <td>
                  <code>git status --ignored</code>
                </td>
                <td>បង្ហាញ files ដែលត្រូវបាន ignore ផងដែរ</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/gitignore" target="_blank" rel="noopener noreferrer">
                gitignore documentation (pattern format)
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-check-ignore" target="_blank" rel="noopener noreferrer">
                git-check-ignore documentation
              </a>
            </li>
            <li>
              <a href="https://github.com/github/gitignore" target="_blank" rel="noopener noreferrer">
                github/gitignore templates
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}

/* ------------------------------------------------------------------ */
/* Lesson 41: Git .gitattributes                                       */
/* ------------------------------------------------------------------ */

const gitattributesCode = {
  format: `# Each line: a pattern, then its attributes.
# Comments must be on their own line.

# "text" has the value "auto"
*      text=auto

# "text" is set, "eol" has the value "lf"
*.sh   text eol=lf

# "text" is unset
*.png  -text`,
  lineEndings: `# Let Git detect text files and store them with LF line endings
* text=auto

# Shell scripts must keep LF, Windows batch files need CRLF
*.sh  text eol=lf
*.bat text eol=crlf

# Binary files: no line-ending conversion, no text diff or merge
*.png binary
*.jpg binary`,
  before: `$ git ls-files --eol
i/lf    w/lf    attr/                 	README.md
i/crlf  w/crlf  attr/                 	build.bat
i/crlf  w/crlf  attr/                 	deploy.sh
i/-text w/-text attr/                 	images/logo.png
i/lf    w/lf    attr/                 	index.html
i/lf    w/lf    attr/                 	style.css`,
  renormalize: `$ git add .gitattributes
$ git add --renormalize .
$ git status --short
A  .gitattributes
M  build.bat
M  deploy.sh

$ git commit -m "Normalize line endings"

$ git ls-files --eol deploy.sh build.bat images/logo.png index.html
i/lf    w/crlf  attr/text eol=crlf    	build.bat
i/lf    w/crlf  attr/text eol=lf      	deploy.sh
i/-text w/-text attr/-text            	images/logo.png
i/lf    w/lf    attr/text=auto        	index.html`,
  diff: `$ git diff style.css | grep @@
@@ -9,5 +9,5 @@ body {

# Add to .gitattributes:
*.css  diff=css
*.html diff=html

$ git diff style.css | grep @@
@@ -9,5 +9,5 @@ .contact {`,
  exportIgnore: `# Leave these out of "git archive" downloads
.gitattributes export-ignore
.github/       export-ignore
notes/         export-ignore`,
  archive: `$ git archive --format=zip -o hello-git.zip HEAD
$ unzip -Z1 hello-git.zip
README.md
build.bat
deploy.sh
dist/
dist/app.min.js
images/
images/logo.png
index.html
style.css
vendor/
vendor/lib.js`,
  linguist: `# GitHub only: language statistics and diff display
dist/**   linguist-generated
vendor/** linguist-vendored`,
  lfs: `*.psd filter=lfs diff=lfs merge=lfs -text`,
  checkAttr: `$ git check-attr -a deploy.sh images/logo.png dist/app.min.js
deploy.sh: text: set
deploy.sh: eol: lf
images/logo.png: binary: set
images/logo.png: diff: unset
images/logo.png: merge: unset
images/logo.png: text: unset
dist/app.min.js: text: auto
dist/app.min.js: linguist-generated: set

$ git check-attr eol -- deploy.sh build.bat
deploy.sh: eol: lf
build.bat: eol: crlf`,
}

const gitattributesLesson: Doc = {
  id: 'git-tut-41',
  slug: 'git-gitattributes',
  title: { en: 'Git .gitattributes', km: 'Git .gitattributes' },
  categoryId: 'git-advanced',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A <code>.gitattributes</code> file tells Git how to treat particular
          paths: which files are text and which line endings they get, which
          are binary, how to diff them, what to leave out of archives and which
          files Git LFS manages. Like <code>.gitignore</code>, it is committed,
          so every clone behaves the same way.
        </p>

        <h2>1. What .gitattributes is</h2>
        <p>
          Each line is a pattern followed by one or more attributes. An
          attribute can be <em>set</em> (<code>text</code>), <em>unset</em>{' '}
          (<code>-text</code>) or given a value (<code>text=auto</code>):
        </p>
        <pre>
          <code>{gitattributesCode.format}</code>
        </pre>
        <p>
          Patterns work like those in{' '}
          <Link to="/docs/git-gitignore">.gitignore</Link>, except that{' '}
          <code>!</code> negation is not allowed. When several lines match a
          path, the later line wins. Besides the committed{' '}
          <code>.gitattributes</code> files, Git also reads{' '}
          <code>.git/info/attributes</code> (private to one repository, highest
          priority) and a global file set by <code>core.attributesFile</code>,
          which defaults to <code>~/.config/git/attributes</code>.
        </p>

        <h2>2. Line endings</h2>
        <p>
          Windows tools usually end lines with CRLF, macOS and Linux with LF.
          When a team mixes them, files show as completely changed although
          only the endings differ, and a shell script saved with CRLF stops
          working. Settle it for the whole project:
        </p>
        <pre>
          <code>{gitattributesCode.lineEndings}</code>
        </pre>
        <ul>
          <li>
            <code>* text=auto</code>: Git decides which files are text and
            stores them with LF in the repository. Your working tree still
            follows your own <code>core.autocrlf</code> or{' '}
            <code>core.eol</code> setting, so Windows users can get CRLF.
          </li>
          <li>
            <code>eol=lf</code> / <code>eol=crlf</code>: always check these
            files out with exactly these endings, on every computer.
          </li>
          <li>
            <code>binary</code>: never convert, never show a text diff.
          </li>
        </ul>
        <p>
          In an existing repository, files committed before the rules existed
          may still be stored with CRLF. <code>git ls-files --eol</code> shows
          the endings in the index (<code>i/</code>) and in the working tree (
          <code>w/</code>), plus the attributes that apply:
        </p>
        <pre>
          <code>{gitattributesCode.before}</code>
        </pre>
        <p>
          After adding the file, <code>git add --renormalize .</code> stages
          every tracked file again under the new rules:
        </p>
        <pre>
          <code>{gitattributesCode.renormalize}</code>
        </pre>
        <p>
          The repository now stores LF everywhere. Your own working copy keeps
          its old endings until those files are checked out again, for example
          in a fresh clone, or after you delete a file and run{' '}
          <code>git restore</code> on it.
        </p>

        <h2>3. Binary files and diff drivers</h2>
        <p>
          Git usually detects binary files on its own, but marking them is
          safer. <code>binary</code> is shorthand for{' '}
          <code>-text -diff -merge</code>: no line-ending conversion, diffs only
          say that the files differ, and Git does not try to merge them line by
          line.
        </p>
        <p>
          The <code>diff</code> attribute chooses how text files are compared.
          Git has built-in drivers for formats such as <code>html</code>,{' '}
          <code>css</code>, <code>markdown</code>, <code>python</code> and{' '}
          <code>java</code>. They mainly improve the hunk header, the context
          after <code>@@</code>, so you can see which rule or function a change
          is in:
        </p>
        <pre>
          <code>{gitattributesCode.diff}</code>
        </pre>
        <p>
          You can also define your own driver with a{' '}
          <code>diff.&lt;name&gt;.textconv</code> program that turns a binary
          file into text for diffing; see the gitattributes reference.
        </p>

        <h2>4. Leave files out of archives</h2>
        <p>
          <code>git archive</code> packs a commit into a zip or tar file, for
          example to hand a release of the website to someone who does not use
          Git. Paths marked <code>export-ignore</code> are left out:
        </p>
        <pre>
          <code>{gitattributesCode.exportIgnore}</code>
        </pre>
        <pre>
          <code>{gitattributesCode.archive}</code>
        </pre>
        <p>
          The CI workflows, the private notes and the{' '}
          <code>.gitattributes</code> file itself are not in the zip, although
          they are still in the repository.
        </p>

        <h2>5. GitHub Linguist overrides</h2>
        <p>
          GitHub uses a library called Linguist to draw the language bar of a
          repository and to decide how files are shown. Git itself ignores
          these attributes; they only affect GitHub:
        </p>
        <pre>
          <code>{gitattributesCode.linguist}</code>
        </pre>
        <ul>
          <li>
            <code>linguist-generated</code>: build output. It is left out of
            the language statistics and collapsed in pull request diffs.
          </li>
          <li>
            <code>linguist-vendored</code>: third-party code copied into the
            repository. It is left out of the language statistics.
          </li>
        </ul>

        <h2>6. Git LFS and git check-attr</h2>
        <p>
          <Link to="/docs/git-lfs">Git LFS</Link> also works through this file.
          When you tell it to manage Photoshop files, it adds a line like this
          to <code>.gitattributes</code>:
        </p>
        <pre>
          <code>{gitattributesCode.lfs}</code>
        </pre>
        <p>
          To find out which attributes apply to a path, and whether your
          patterns match what you think they match, ask{' '}
          <code>git check-attr</code>. Use <code>-a</code> for all attributes,
          or name the ones you want followed by <code>--</code> and the paths:
        </p>
        <pre>
          <code>{gitattributesCode.checkAttr}</code>
        </pre>

        <h2>7. Summary</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Line or command</th>
                <th>Effect</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>* text=auto</code>
                </td>
                <td>Detect text files, store them with LF</td>
              </tr>
              <tr>
                <td>
                  <code>*.sh text eol=lf</code>
                </td>
                <td>Always LF in the working tree</td>
              </tr>
              <tr>
                <td>
                  <code>*.bat text eol=crlf</code>
                </td>
                <td>Always CRLF in the working tree</td>
              </tr>
              <tr>
                <td>
                  <code>*.png binary</code>
                </td>
                <td>No conversion, no text diff, no line merge</td>
              </tr>
              <tr>
                <td>
                  <code>*.css diff=css</code>
                </td>
                <td>Use the built-in CSS diff driver</td>
              </tr>
              <tr>
                <td>
                  <code>notes/ export-ignore</code>
                </td>
                <td>
                  Leave the path out of <code>git archive</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>dist/** linguist-generated</code>
                </td>
                <td>GitHub only: treat as generated code</td>
              </tr>
              <tr>
                <td>
                  <code>git add --renormalize .</code>
                </td>
                <td>Re-apply line-ending rules to tracked files</td>
              </tr>
              <tr>
                <td>
                  <code>git ls-files --eol</code>
                </td>
                <td>Show line endings and attributes per file</td>
              </tr>
              <tr>
                <td>
                  <code>git check-attr -a &lt;path&gt;</code>
                </td>
                <td>Show the attributes that apply to a path</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/gitattributes" target="_blank" rel="noopener noreferrer">
                gitattributes documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-check-attr" target="_blank" rel="noopener noreferrer">
                git-check-attr documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-archive" target="_blank" rel="noopener noreferrer">
                git-archive documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Customizing-Git-Git-Attributes" target="_blank" rel="noopener noreferrer">
                Pro Git: Git Attributes
              </a>
            </li>
            <li>
              <a href="https://github.com/github-linguist/linguist" target="_blank" rel="noopener noreferrer">
                GitHub Linguist
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          File <code>.gitattributes</code> ប្រាប់ Git ពីរបៀបចាត់ចែង paths ជាក់លាក់៖
          files ណាខ្លះជា text ហើយត្រូវមាន line endings ប្រភេទណា files ណាជា binary
          ត្រូវ diff វាយ៉ាងដូចម្តេច អ្វីខ្លះត្រូវទុកចោលពី archives និង files ណាខ្លះដែល
          Git LFS គ្រប់គ្រង។ ដូច <code>.gitignore</code> ដែរ វាត្រូវបាន commit
          ដូច្នេះគ្រប់ clone ទាំងអស់ដំណើរការដូចគ្នា។
        </p>

        <h2>1. .gitattributes ជាអ្វី</h2>
        <p>
          បន្ទាត់នីមួយៗគឺជា pattern មួយ ដែលតាមពីក្រោយដោយ attribute មួយ ឬច្រើន។
          Attribute អាចត្រូវបាន <em>set</em> (<code>text</code>), <em>unset</em>{' '}
          (<code>-text</code>) ឬផ្តល់តម្លៃ (<code>text=auto</code>)៖
        </p>
        <pre>
          <code>{gitattributesCode.format}</code>
        </pre>
        <p>
          Patterns ដំណើរការដូចនៅក្នុង{' '}
          <Link to="/docs/git-gitignore">.gitignore</Link>{' '}
          លើកលែងតែមិនអនុញ្ញាតឱ្យប្រើ negation <code>!</code> ទេ។
          នៅពេលបន្ទាត់ច្រើនត្រូវនឹង path មួយ បន្ទាត់ដែលនៅក្រោយជាអ្នកឈ្នះ។ ក្រៅពី
          files <code>.gitattributes</code> ដែលបាន commit Git ក៏អាន{' '}
          <code>.git/info/attributes</code> (ឯកជនសម្រាប់ repository មួយ
          និងមានអាទិភាពខ្ពស់បំផុត) និង global file ដែលកំណត់ដោយ{' '}
          <code>core.attributesFile</code> ដែលលំនាំដើមគឺ{' '}
          <code>~/.config/git/attributes</code>។
        </p>

        <h2>2. Line endings</h2>
        <p>
          ឧបករណ៍នៅលើ Windows ជាធម្មតាបញ្ចប់បន្ទាត់ដោយ CRLF ចំណែក macOS និង Linux
          ប្រើ LF។ នៅពេលក្រុមមួយប្រើលាយគ្នា files
          បង្ហាញថាត្រូវបានផ្លាស់ប្តូរទាំងស្រុង ទាំងដែលមានតែ line endings
          ប៉ុណ្ណោះដែលខុសគ្នា ហើយ shell script ដែលរក្សាទុកជាមួយ CRLF ឈប់ដំណើរការ។
          សូមកំណត់វាសម្រាប់ project ទាំងមូល៖
        </p>
        <pre>
          <code>{gitattributesCode.lineEndings}</code>
        </pre>
        <ul>
          <li>
            <code>* text=auto</code>៖ Git សម្រេចថា files ណាជា text
            ហើយរក្សាទុកវាជាមួយ LF នៅក្នុង repository។ Working tree របស់អ្នក
            នៅតែធ្វើតាមការកំណត់ <code>core.autocrlf</code> ឬ{' '}
            <code>core.eol</code> ផ្ទាល់ខ្លួនរបស់អ្នក ដូច្នេះអ្នកប្រើ Windows
            អាចទទួលបាន CRLF។
          </li>
          <li>
            <code>eol=lf</code> / <code>eol=crlf</code>៖ checkout files ទាំងនេះ
            ជាមួយ endings ទាំងនេះជានិច្ច នៅលើគ្រប់កុំព្យូទ័រ។
          </li>
          <li>
            <code>binary</code>៖ មិនដែលបម្លែង ហើយមិនដែលបង្ហាញ text diff។
          </li>
        </ul>
        <p>
          នៅក្នុង repository ដែលមានស្រាប់ files ដែលបាន commit
          មុនពេលមានច្បាប់ទាំងនេះ អាចនៅតែត្រូវបានរក្សាទុកជាមួយ CRLF។{' '}
          <code>git ls-files --eol</code> បង្ហាញ endings នៅក្នុង index (
          <code>i/</code>) និងនៅក្នុង working tree (<code>w/</code>) ព្រមទាំង
          attributes ដែលអនុវត្ត៖
        </p>
        <pre>
          <code>{gitattributesCode.before}</code>
        </pre>
        <p>
          ក្រោយពេលបន្ថែម file នោះ <code>git add --renormalize .</code> stage
          គ្រប់ tracked file ម្តងទៀតតាមច្បាប់ថ្មី៖
        </p>
        <pre>
          <code>{gitattributesCode.renormalize}</code>
        </pre>
        <p>
          ឥឡូវ repository រក្សាទុក LF នៅគ្រប់កន្លែង។ Working copy
          ផ្ទាល់ខ្លួនរបស់អ្នករក្សា endings ចាស់ រហូតដល់ files ទាំងនោះត្រូវបាន
          checkout ម្តងទៀត ឧទាហរណ៍នៅក្នុង clone ថ្មី ឬក្រោយពេលអ្នកលុប file មួយ
          ហើយរត់ <code>git restore</code> លើវា។
        </p>

        <h2>3. Binary files និង diff drivers</h2>
        <p>
          ជាធម្មតា Git រកឃើញ binary files ដោយខ្លួនឯង
          ប៉ុន្តែការសម្គាល់វាមានសុវត្ថិភាពជាង។ <code>binary</code>{' '}
          គឺជាទម្រង់ខ្លីនៃ <code>-text -diff -merge</code>៖ គ្មានការបម្លែង line
          endings ទេ diffs គ្រាន់តែប្រាប់ថា files ខុសគ្នា ហើយ Git មិនព្យាយាម merge
          វាម្តងមួយបន្ទាត់ទេ។
        </p>
        <p>
          Attribute <code>diff</code> ជ្រើសរើសរបៀបប្រៀបធៀប text files។ Git មាន
          drivers ស្រាប់សម្រាប់ទម្រង់ដូចជា <code>html</code>, <code>css</code>,{' '}
          <code>markdown</code>, <code>python</code> និង <code>java</code>។
          វាធ្វើឱ្យ hunk header (បរិបទនៅក្រោយ <code>@@</code>) ប្រសើរឡើងជាចម្បង
          ដូច្នេះអ្នកអាចមើលឃើញថាការផ្លាស់ប្តូរស្ថិតនៅក្នុង rule ឬ function ណា៖
        </p>
        <pre>
          <code>{gitattributesCode.diff}</code>
        </pre>
        <p>
          អ្នកក៏អាចកំណត់ driver ផ្ទាល់ខ្លួនជាមួយកម្មវិធី{' '}
          <code>diff.&lt;name&gt;.textconv</code> ដែលបម្លែង binary file ទៅជា
          text សម្រាប់ diff បានដែរ។ សូមមើលឯកសារយោង gitattributes។
        </p>

        <h2>4. ទុក files ចោលពី archives</h2>
        <p>
          <code>git archive</code> វេចខ្ចប់ commit មួយទៅជា file zip ឬ tar
          ឧទាហរណ៍ដើម្បីប្រគល់ release នៃគេហទំព័រទៅអ្នកដែលមិនប្រើ Git។ Paths
          ដែលសម្គាល់ដោយ <code>export-ignore</code> ត្រូវបានទុកចោល៖
        </p>
        <pre>
          <code>{gitattributesCode.exportIgnore}</code>
        </pre>
        <pre>
          <code>{gitattributesCode.archive}</code>
        </pre>
        <p>
          CI workflows, កំណត់ត្រាឯកជន និង file <code>.gitattributes</code>{' '}
          ខ្លួនឯង មិនមាននៅក្នុង zip ទេ ទោះបីវានៅតែមាននៅក្នុង repository
          ក៏ដោយ។
        </p>

        <h2>5. ការកំណត់ជំនួសសម្រាប់ GitHub Linguist</h2>
        <p>
          GitHub ប្រើ library មួយឈ្មោះ Linguist ដើម្បីគូររបារភាសា (language bar)
          របស់ repository និងដើម្បីសម្រេចពីរបៀបបង្ហាញ files។ Git
          ខ្លួនឯងមិនខ្វល់ពី attributes ទាំងនេះទេ ពួកវាមានឥទ្ធិពលតែលើ GitHub
          ប៉ុណ្ណោះ៖
        </p>
        <pre>
          <code>{gitattributesCode.linguist}</code>
        </pre>
        <ul>
          <li>
            <code>linguist-generated</code>៖ លទ្ធផលនៃការ build។
            វាត្រូវបានដកចេញពីស្ថិតិភាសា ហើយត្រូវបានបង្រួមនៅក្នុង pull request
            diffs។
          </li>
          <li>
            <code>linguist-vendored</code>៖ code របស់ភាគីទីបីដែលបានចម្លងចូលក្នុង
            repository។ វាត្រូវបានដកចេញពីស្ថិតិភាសា។
          </li>
        </ul>

        <h2>6. Git LFS និង git check-attr</h2>
        <p>
          <Link to="/docs/git-lfs">Git LFS</Link> ក៏ដំណើរការតាមរយៈ file នេះដែរ។
          នៅពេលអ្នកប្រាប់វាឱ្យគ្រប់គ្រង files Photoshop
          វាបន្ថែមបន្ទាត់មួយដូចនេះទៅក្នុង <code>.gitattributes</code>៖
        </p>
        <pre>
          <code>{gitattributesCode.lfs}</code>
        </pre>
        <p>
          ដើម្បីដឹងថា attributes ណាខ្លះអនុវត្តលើ path មួយ ហើយថាតើ patterns
          របស់អ្នកត្រូវនឹងអ្វីដែលអ្នកគិតឬអត់ សូមសួរ <code>git check-attr</code>។
          ប្រើ <code>-a</code> សម្រាប់ attributes ទាំងអស់ ឬដាក់ឈ្មោះ attributes
          ដែលអ្នកចង់បាន ហើយតាមពីក្រោយដោយ <code>--</code> និង paths៖
        </p>
        <pre>
          <code>{gitattributesCode.checkAttr}</code>
        </pre>

        <h2>7. សេចក្តីសង្ខេប</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>បន្ទាត់ ឬ command</th>
                <th>ឥទ្ធិពល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>* text=auto</code>
                </td>
                <td>រកឃើញ text files ហើយរក្សាទុកវាជាមួយ LF</td>
              </tr>
              <tr>
                <td>
                  <code>*.sh text eol=lf</code>
                </td>
                <td>LF ជានិច្ចនៅក្នុង working tree</td>
              </tr>
              <tr>
                <td>
                  <code>*.bat text eol=crlf</code>
                </td>
                <td>CRLF ជានិច្ចនៅក្នុង working tree</td>
              </tr>
              <tr>
                <td>
                  <code>*.png binary</code>
                </td>
                <td>គ្មានការបម្លែង គ្មាន text diff គ្មានការ merge តាមបន្ទាត់</td>
              </tr>
              <tr>
                <td>
                  <code>*.css diff=css</code>
                </td>
                <td>ប្រើ CSS diff driver ដែលមានស្រាប់</td>
              </tr>
              <tr>
                <td>
                  <code>notes/ export-ignore</code>
                </td>
                <td>
                  ទុក path នោះចោលពី <code>git archive</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>dist/** linguist-generated</code>
                </td>
                <td>សម្រាប់តែ GitHub៖ ចាត់ទុកជា code ដែលបង្កើតដោយស្វ័យប្រវត្តិ</td>
              </tr>
              <tr>
                <td>
                  <code>git add --renormalize .</code>
                </td>
                <td>អនុវត្តច្បាប់ line endings ឡើងវិញលើ tracked files</td>
              </tr>
              <tr>
                <td>
                  <code>git ls-files --eol</code>
                </td>
                <td>បង្ហាញ line endings និង attributes របស់ file នីមួយៗ</td>
              </tr>
              <tr>
                <td>
                  <code>git check-attr -a &lt;path&gt;</code>
                </td>
                <td>បង្ហាញ attributes ដែលអនុវត្តលើ path មួយ</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a href="https://git-scm.com/docs/gitattributes" target="_blank" rel="noopener noreferrer">
                gitattributes documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-check-attr" target="_blank" rel="noopener noreferrer">
                git-check-attr documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/git-archive" target="_blank" rel="noopener noreferrer">
                git-archive documentation
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/book/en/v2/Customizing-Git-Git-Attributes" target="_blank" rel="noopener noreferrer">
                Pro Git: Git Attributes
              </a>
            </li>
            <li>
              <a href="https://github.com/github-linguist/linguist" target="_blank" rel="noopener noreferrer">
                GitHub Linguist
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}

/* ------------------------------------------------------------------ */
/* Lesson 42: Git Large File Storage (LFS)                             */
/* ------------------------------------------------------------------ */

const lfsCode = {
  pointer: `version https://git-lfs.github.com/spec/v1
oid sha256:30e14955ebf1352266dc2ff8067e68104607e750abb9d3b36582b8af909fcb58
size 1048576`,
  flow: `git add design/logo.psd
  -> LFS stores the real file in .git/lfs/objects
  -> Git stores only the small pointer file in the commit

git push
  -> Git pushes commits (with pointers) to the repository
  -> LFS uploads the real file to the LFS server

git clone / git pull / git switch
  -> Git checks out the pointer
  -> LFS downloads the real file and puts it in your working tree`,
  install: `# macOS (Homebrew)
brew install git-lfs

# Debian / Ubuntu
sudo apt install git-lfs

# Fedora
sudo dnf install git-lfs

# Windows: Git LFS is included with Git for Windows

# Then, once per user account:
git lfs install

# Check that it works:
git lfs version`,
  missing: `$ git lfs version
git: 'lfs' is not a git command. See 'git --help'.`,
  track: `$ git lfs track "*.psd"
Tracking "*.psd"

$ cat .gitattributes
*.psd filter=lfs diff=lfs merge=lfs -text

$ git add .gitattributes
$ git commit -m "Track Photoshop files with Git LFS"

$ git add design/logo.psd
$ git commit -m "Add logo source file"

$ git lfs ls-files
30e14955eb * design/logo.psd

$ git push`,
  clone: `# Normal clone: LFS files are downloaded automatically
git clone git@github.com:your-username/hello-git.git

# Files show pointer text instead of content? Install LFS, then:
git lfs install
git lfs pull

# Skip LFS downloads (for example on a build server), fetch some later
GIT_LFS_SKIP_SMUDGE=1 git clone git@github.com:your-username/hello-git.git
git lfs pull --include="design/*"`,
  migrate: `git branch backup/before-lfs        # safety net

# Which file types take the most space?
git lfs migrate info --everything

# Rewrite every branch so that *.psd files become LFS pointers
git lfs migrate import --include="*.psd" --everything

# Replace the branches on GitHub (coordinate with your team first)
git push --force-with-lease --all origin`,
}

const lfsLesson: Doc = {
  id: 'git-tut-42',
  slug: 'git-lfs',
  title: { en: 'Git Large File Storage (LFS)', km: 'Git LFS (ផ្ទុកឯកសារធំ)' },
  categoryId: 'git-advanced',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Git Large File Storage (LFS) is an extension that keeps big binary
          files, such as design sources, videos and audio, out of your normal
          Git history. Git stores a tiny pointer file instead, and the real
          content lives on an LFS server next to your repository.
        </p>

        <h2>1. Why large binaries bloat a repository</h2>
        <p>
          Git keeps every version of every file forever, and every clone
          downloads the whole history. That is perfect for text, which
          compresses well and changes a few lines at a time. Binary files
          behave differently: a 50 MB Photoshop file saved twenty times can add
          about a gigabyte, because each version is stored almost in full.
        </p>
        <ul>
          <li>Cloning, fetching and even <code>git status</code> become slow.</li>
          <li>
            Deleting the file later does not help. Old versions stay in the
            history until it is rewritten.
          </li>
          <li>
            Hosting services limit how large a single file pushed with plain
            Git may be.
          </li>
        </ul>
        <p>
          With LFS, clones download only the versions of the big files they
          actually check out.
        </p>

        <h2>2. How LFS works: pointer files</h2>
        <p>
          When a file is tracked by LFS, the commit does not contain the file
          itself but a small text <em>pointer</em> that names its content by
          SHA-256 hash and size:
        </p>
        <pre>
          <code>{lfsCode.pointer}</code>
        </pre>
        <p>
          LFS plugs into Git through the <code>filter=lfs</code> attribute in{' '}
          <Link to="/docs/git-gitattributes">.gitattributes</Link>. You keep
          using normal Git commands; LFS swaps files and pointers behind the
          scenes:
        </p>
        <pre>
          <code>{lfsCode.flow}</code>
        </pre>
        <p>
          GitHub and most other hosts run an LFS server for each repository, so
          there is nothing extra to set up on the server side.
        </p>

        <h2>3. Install Git LFS</h2>
        <p>
          Git LFS is a separate program. Install it once per computer, then run{' '}
          <code>git lfs install</code> once per user account. That command adds
          the LFS filters to your global Git configuration, and when you run it
          inside a repository it also installs the LFS hooks there:
        </p>
        <pre>
          <code>{lfsCode.install}</code>
        </pre>
        <p>If Git LFS is missing, Git tells you:</p>
        <pre>
          <code>{lfsCode.missing}</code>
        </pre>

        <h2>4. Track files and commit</h2>
        <p>
          Tell LFS which files to manage <strong>before</strong> you add them.
          Quote the pattern so that your shell does not expand it:
        </p>
        <pre>
          <code>{lfsCode.track}</code>
        </pre>
        <ul>
          <li>
            Commit <code>.gitattributes</code>. It is what makes LFS work for
            everyone who clones the repository.
          </li>
          <li>
            <code>git lfs ls-files</code> lists the files LFS manages. The{' '}
            <code>*</code> means the real content is on your computer; a{' '}
            <code>-</code> would mean only the pointer is.
          </li>
          <li>
            <code>git lfs track</code> without arguments lists the tracked
            patterns, and <code>git lfs untrack "*.psd"</code> removes one.
          </li>
        </ul>
        <p>
          On <code>git push</code>, Git LFS uploads the large files first, then
          Git pushes the commits.
        </p>

        <h2>5. Clone and pull</h2>
        <p>
          If Git LFS is installed, <code>git clone</code>, <code>git pull</code>{' '}
          and <code>git switch</code> download the LFS files they need
          automatically. A teammate who cloned before installing LFS sees
          pointer text in place of the design file; installing LFS and running{' '}
          <code>git lfs pull</code> fixes that:
        </p>
        <pre>
          <code>{lfsCode.clone}</code>
        </pre>

        <h2>6. Move existing files into LFS</h2>
        <p>
          <code>git lfs track</code> only affects files you add from now on.
          Files that are already in the history stay there. To convert them,{' '}
          <code>git lfs migrate import</code> rewrites the history so that
          every matching file in every commit becomes an LFS pointer, and it
          adds the pattern to <code>.gitattributes</code>:
        </p>
        <pre>
          <code>{lfsCode.migrate}</code>
        </pre>
        <div className="doc__note">
          <strong>Warning: this rewrites history.</strong> Every commit that
          contains a matching file, and every commit after it, gets a new hash,
          just like with a rebase. Agree on a moment with your team, make a
          backup branch, force-push with <code>--force-with-lease</code>, and
          ask everyone to clone the repository again afterwards. Without{' '}
          <code>--everything</code>, only the current branch is rewritten.
        </div>
        <p>
          LFS storage and download bandwidth are metered by hosting services,
          and the free allowance differs from host to host and plan to plan.
          Check your host&rsquo;s current documentation before moving a lot of
          data into LFS.
        </p>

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
                  <code>git lfs install</code>
                </td>
                <td>Set up LFS for your user account (once)</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs version</code>
                </td>
                <td>Check that Git LFS is installed</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs track "*.psd"</code>
                </td>
                <td>Manage matching files with LFS (writes .gitattributes)</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs ls-files</code>
                </td>
                <td>List files stored in LFS</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs pull</code>
                </td>
                <td>Download LFS content for the current checkout</td>
              </tr>
              <tr>
                <td>
                  <code>GIT_LFS_SKIP_SMUDGE=1 git clone …</code>
                </td>
                <td>Clone without downloading LFS content</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs migrate import --include="…" --everything</code>
                </td>
                <td>Move existing files into LFS (rewrites history)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            <li>
              <a href="https://git-lfs.com" target="_blank" rel="noopener noreferrer">
                Git LFS website
              </a>
            </li>
            <li>
              <a href="https://github.com/git-lfs/git-lfs" target="_blank" rel="noopener noreferrer">
                git-lfs project and manual pages
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/gitattributes" target="_blank" rel="noopener noreferrer">
                gitattributes documentation (filters)
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          Git Large File Storage (LFS) គឺជា extension មួយដែលរក្សា binary files ធំៗ
          ដូចជា files ប្រភពនៃការរចនា វីដេអូ និងសំឡេង ឱ្យនៅក្រៅប្រវត្តិ Git ធម្មតា
          របស់អ្នក។ Git រក្សាទុក pointer file តូចមួយជំនួសវិញ ហើយ content ពិតប្រាកដ
          ស្ថិតនៅលើ LFS server មួយនៅជាប់នឹង repository របស់អ្នក។
        </p>

        <h2>1. ហេតុអ្វី binary files ធំៗធ្វើឱ្យ repository ហើម</h2>
        <p>
          Git រក្សាទុកគ្រប់កំណែនៃគ្រប់ file ជារៀងរហូត ហើយគ្រប់ clone ទាញយកប្រវត្តិ
          ទាំងមូល។ នេះល្អឥតខ្ចោះសម្រាប់ text ដែលបង្ហាប់បានល្អ
          ហើយផ្លាស់ប្តូរតែពីរបីបន្ទាត់ម្តងៗ។ Binary files មានលក្ខណៈខុសពីនេះ៖ file
          Photoshop ទំហំ 50 MB ដែលរក្សាទុកម្ភៃដង អាចបន្ថែមប្រហែលមួយ gigabyte
          ព្រោះកំណែនីមួយៗត្រូវបានរក្សាទុកស្ទើរតែពេញលេញ។
        </p>
        <ul>
          <li>ការ clone, fetch និងសូម្បីតែ <code>git status</code> ក្លាយជាយឺត។</li>
          <li>
            ការលុប file នោះនៅពេលក្រោយមិនជួយអ្វីទេ។ កំណែចាស់ៗនៅតែមាននៅក្នុងប្រវត្តិ
            រហូតដល់ប្រវត្តិនោះត្រូវបានសរសេរឡើងវិញ។
          </li>
          <li>
            សេវា hosting កំណត់ទំហំអតិបរមារបស់ file តែមួយ ដែលអាច push ដោយ Git
            ធម្មតាបាន។
          </li>
        </ul>
        <p>
          ជាមួយ LFS ការ clone ទាញយកតែកំណែនៃ files ធំៗ ដែលវាពិតជា checkout
          ប៉ុណ្ណោះ។
        </p>

        <h2>2. LFS ដំណើរការយ៉ាងដូចម្តេច៖ pointer files</h2>
        <p>
          នៅពេល file មួយត្រូវបាន track ដោយ LFS commit មិនមាន file នោះផ្ទាល់ទេ
          ប៉ុន្តែមាន <em>pointer</em> ជា text តូចមួយ ដែលហៅ content របស់វាតាម hash
          SHA-256 និងទំហំ៖
        </p>
        <pre>
          <code>{lfsCode.pointer}</code>
        </pre>
        <p>
          LFS ភ្ជាប់ខ្លួនទៅ Git តាមរយៈ attribute <code>filter=lfs</code> នៅក្នុង{' '}
          <Link to="/docs/git-gitattributes">.gitattributes</Link>។
          អ្នកបន្តប្រើ commands Git ធម្មតា ហើយ LFS ប្តូរ files និង pointers
          នៅពីក្រោយឆាក៖
        </p>
        <pre>
          <code>{lfsCode.flow}</code>
        </pre>
        <p>
          GitHub និង hosts ផ្សេងទៀតភាគច្រើនដំណើរការ LFS server សម្រាប់ repository
          នីមួយៗ ដូច្នេះមិនចាំបាច់រៀបចំអ្វីបន្ថែមនៅខាង server ទេ។
        </p>

        <h2>3. ដំឡើង Git LFS</h2>
        <p>
          Git LFS គឺជាកម្មវិធីដាច់ដោយឡែកមួយ។ ដំឡើងវាម្តងក្នុងមួយកុំព្យូទ័រ
          រួចរត់ <code>git lfs install</code> ម្តងក្នុងមួយ user account។ Command
          នោះបន្ថែម LFS filters ទៅក្នុង global Git configuration របស់អ្នក
          ហើយនៅពេលអ្នករត់វានៅក្នុង repository មួយ វាក៏ដំឡើង LFS hooks
          នៅទីនោះដែរ៖
        </p>
        <pre>
          <code>{lfsCode.install}</code>
        </pre>
        <p>ប្រសិនបើគ្មាន Git LFS ទេ Git នឹងប្រាប់អ្នក៖</p>
        <pre>
          <code>{lfsCode.missing}</code>
        </pre>

        <h2>4. Track files ហើយ commit</h2>
        <p>
          ប្រាប់ LFS ថាត្រូវគ្រប់គ្រង files ណាខ្លះ <strong>មុនពេល</strong>អ្នក add
          វា។ ដាក់ pattern ក្នុងសញ្ញាសម្រង់ ដើម្បីកុំឱ្យ shell របស់អ្នកពង្រីកវា៖
        </p>
        <pre>
          <code>{lfsCode.track}</code>
        </pre>
        <ul>
          <li>
            Commit <code>.gitattributes</code>។
            វាជាអ្វីដែលធ្វើឱ្យ LFS ដំណើរការសម្រាប់អ្នកទាំងអស់ដែល clone repository
            នេះ។
          </li>
          <li>
            <code>git lfs ls-files</code> រាយ files ដែល LFS គ្រប់គ្រង។ សញ្ញា{' '}
            <code>*</code> មានន័យថា content ពិតប្រាកដមាននៅលើកុំព្យូទ័ររបស់អ្នក
            ចំណែកសញ្ញា <code>-</code> មានន័យថាមានតែ pointer ប៉ុណ្ណោះ។
          </li>
          <li>
            <code>git lfs track</code> ដោយគ្មាន arguments រាយ patterns ដែលកំពុង
            track ហើយ <code>git lfs untrack "*.psd"</code> ដក pattern មួយចេញ។
          </li>
        </ul>
        <p>
          នៅពេល <code>git push</code> Git LFS upload files ធំៗជាមុនសិន
          បន្ទាប់មក Git ទើប push commits។
        </p>

        <h2>5. Clone និង pull</h2>
        <p>
          ប្រសិនបើ Git LFS ត្រូវបានដំឡើង <code>git clone</code>,{' '}
          <code>git pull</code> និង <code>git switch</code> ទាញយក LFS files
          ដែលវាត្រូវការដោយស្វ័យប្រវត្តិ។ មិត្តរួមក្រុមដែលបាន clone
          មុនពេលដំឡើង LFS នឹងឃើញ text របស់ pointer ជំនួសឱ្យ file រចនា
          ហើយការដំឡើង LFS រួចរត់ <code>git lfs pull</code> ដោះស្រាយបញ្ហានោះ៖
        </p>
        <pre>
          <code>{lfsCode.clone}</code>
        </pre>

        <h2>6. ផ្លាស់ files ដែលមានស្រាប់ទៅក្នុង LFS</h2>
        <p>
          <code>git lfs track</code> មានឥទ្ធិពលតែលើ files ដែលអ្នក add
          ចាប់ពីពេលនេះតទៅប៉ុណ្ណោះ។ Files ដែលមាននៅក្នុងប្រវត្តិរួចហើយ នៅតែនៅទីនោះ។
          ដើម្បីបម្លែងវា <code>git lfs migrate import</code> សរសេរប្រវត្តិឡើងវិញ
          ដើម្បីឱ្យគ្រប់ file ដែលត្រូវគ្នានៅក្នុងគ្រប់ commit ក្លាយជា LFS pointer
          ហើយវាបន្ថែម pattern ទៅក្នុង <code>.gitattributes</code>៖
        </p>
        <pre>
          <code>{lfsCode.migrate}</code>
        </pre>
        <div className="doc__note">
          <strong>ប្រយ័ត្ន៖ នេះសរសេរប្រវត្តិឡើងវិញ។</strong> គ្រប់ commit
          ដែលមាន file ត្រូវគ្នា និងគ្រប់ commit ដែលនៅក្រោយវា ទទួលបាន hash ថ្មី
          ដូចជាការ rebase ដែរ។ សូមព្រមព្រៀងពេលវេលាមួយជាមួយក្រុមរបស់អ្នក
          បង្កើត backup branch, force-push ដោយប្រើ <code>--force-with-lease</code>{' '}
          ហើយស្នើឱ្យអ្នកទាំងអស់គ្នា clone repository ម្តងទៀតបន្ទាប់ពីនោះ។ បើគ្មាន{' '}
          <code>--everything</code> ទេ មានតែ branch បច្ចុប្បន្នប៉ុណ្ណោះដែលត្រូវបាន
          សរសេរឡើងវិញ។
        </div>
        <p>
          សេវា hosting វាស់ទំហំផ្ទុក LFS និង bandwidth សម្រាប់ទាញយក
          ហើយកម្រិតឥតគិតថ្លៃខុសគ្នាពី host មួយទៅ host មួយ និងពីគម្រោងមួយទៅគម្រោងមួយ។
          សូមពិនិត្យឯកសារបច្ចុប្បន្នរបស់ host អ្នក មុនពេលផ្លាស់ទិន្នន័យច្រើនទៅក្នុង
          LFS។
        </p>

        <h2>7. សេចក្តីសង្ខេប</h2>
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
                  <code>git lfs install</code>
                </td>
                <td>រៀបចំ LFS សម្រាប់ user account របស់អ្នក (ម្តង)</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs version</code>
                </td>
                <td>ពិនិត្យថា Git LFS ត្រូវបានដំឡើង</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs track "*.psd"</code>
                </td>
                <td>គ្រប់គ្រង files ដែលត្រូវគ្នាដោយ LFS (សរសេរ .gitattributes)</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs ls-files</code>
                </td>
                <td>រាយ files ដែលរក្សាទុកនៅក្នុង LFS</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs pull</code>
                </td>
                <td>ទាញយក LFS content សម្រាប់ checkout បច្ចុប្បន្ន</td>
              </tr>
              <tr>
                <td>
                  <code>GIT_LFS_SKIP_SMUDGE=1 git clone …</code>
                </td>
                <td>Clone ដោយមិនទាញយក LFS content</td>
              </tr>
              <tr>
                <td>
                  <code>git lfs migrate import --include="…" --everything</code>
                </td>
                <td>ផ្លាស់ files ដែលមានស្រាប់ទៅក្នុង LFS (សរសេរប្រវត្តិឡើងវិញ)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            <li>
              <a href="https://git-lfs.com" target="_blank" rel="noopener noreferrer">
                Git LFS website
              </a>
            </li>
            <li>
              <a href="https://github.com/git-lfs/git-lfs" target="_blank" rel="noopener noreferrer">
                git-lfs project and manual pages
              </a>
            </li>
            <li>
              <a href="https://git-scm.com/docs/gitattributes" target="_blank" rel="noopener noreferrer">
                gitattributes documentation (filters)
              </a>
            </li>
          </ul>
        </div>
      </>
    ),
  },
}

export const gitTutorialPart5: Doc[] = [
  revertLesson,
  resetLesson,
  amendLesson,
  rebaseLesson,
  reflogLesson,
  recoveryLesson,
  gitignoreLesson,
  gitattributesLesson,
  lfsLesson,
]
