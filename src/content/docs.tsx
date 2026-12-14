import type { Doc } from './types'
import { githubCommandsDoc } from './githubCommands'
import { gitTutorialDocs } from './gitTutorial'
import { springBootDocs } from './springBoot'
import { nodejsDocs } from './nodejs'
import { ddosDocs } from './ddos'
import { securityDocs } from './security'
import { securityAdvancedDocs } from './securityAdvanced'
import { securityFoundationsDocs } from './securityFoundations'
import { networkSecurityDocs } from './networkSecurity'
import { securityOperationsDocs } from './securityOperations'
import { securityEveryoneDocs } from './securityEveryone'

function StaticDoc({ html }: { html: string }) {
  return <div dangerouslySetInnerHTML={{ __html: html }} />
}

/**
 * Documents sourced from the GenDocs reference document and linked project
 * documentation.
 * Bodies are real React content (JSX), provided per language, so they render
 * rich markup without a Markdown pipeline. Code, URLs and library names are
 * kept in their original form in both languages.
 */
export const docs: Doc[] = [
  {
    id: 'doc-1',
    slug: 'iconly-flutter',
    title: {
      en: 'Iconly Animated Icons in Flutter',
      km: 'រូបតំណាងចលនា Iconly នៅក្នុង Flutter',
    },
    categoryId: 'icons',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Iconly provides animated icons that can be used in Flutter
            applications. The recommended format is Lottie JSON, which can be
            rendered using the Flutter <code>lottie</code> package.
          </p>

          <h2>1. Install the Lottie package</h2>
          <p>
            Add the dependency to your <code>pubspec.yaml</code>:
          </p>
          <pre>
            <code>{`dependencies:
  flutter:
    sdk: flutter
  lottie: ^3.3.3`}</code>
          </pre>
          <p>Then run:</p>
          <pre>
            <code>flutter pub get</code>
          </pre>

          <h2>2. Download icons</h2>
          <p>
            Visit{' '}
            <a
              href="https://web.iconly.pro/animations"
              target="_blank"
              rel="noopener noreferrer"
            >
              web.iconly.pro/animations
            </a>
            , download the icon in Lottie (<code>.json</code>) format, and place
            the file inside your project:
          </p>
          <pre>
            <code>{`assets/
└── icons/
    ├── home.json
    ├── search.json
    └── profile.json`}</code>
          </pre>

          <h2>3. Register assets</h2>
          <p>
            In <code>pubspec.yaml</code>:
          </p>
          <pre>
            <code>{`flutter:
  assets:
    - assets/icons/`}</code>
          </pre>
          <p>
            Run <code>flutter pub get</code> again.
          </p>

          <h2>4. Display an animated icon</h2>
          <pre>
            <code>{`import 'package:lottie/lottie.dart';

Lottie.asset(
  'assets/icons/home.json',
  width: 40,
  height: 40,
);`}</code>
          </pre>

          <h2>5. Control the animation</h2>
          <pre>
            <code>{`Lottie.asset(
  'assets/icons/home.json',
  repeat: false,
  animate: true,
);

// Advanced control:
late final AnimationController _controller;

Lottie.asset(
  'assets/icons/home.json',
  controller: _controller,
  onLoaded: (composition) {
    _controller
      ..duration = composition.duration
      ..forward();
  },
);`}</code>
          </pre>

          <h2>Notes</h2>
          <ul>
            <li>Export icons as Lottie JSON for Flutter.</li>
            <li>
              Use the <code>lottie</code> package to render animations.
            </li>
            <li>
              JSON files work on Android, iOS, Web, Windows, macOS, and Linux.
            </li>
            <li>
              Keep animated icons in the <code>assets/icons/</code> directory for
              organization.
            </li>
          </ul>

          <div className="doc__refs">
            <h2>References</h2>
            <ul>
              <li>
                <a
                  href="https://web.iconly.pro/animations"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Iconly Animations
                </a>
              </li>
              <li>
                <a
                  href="https://pub.dev/packages/lottie"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Flutter Lottie Package
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Iconly ផ្តល់នូវរូបតំណាងចលនាដែលអាចប្រើប្រាស់នៅក្នុងកម្មវិធី Flutter។
            ទ្រង់ទ្រាយដែលណែនាំគឺ Lottie JSON ដែលអាចបង្ហាញបានដោយប្រើ package{' '}
            <code>lottie</code> របស់ Flutter។
          </p>

          <h2>១. ដំឡើង package Lottie</h2>
          <p>
            បន្ថែម dependency ទៅក្នុង <code>pubspec.yaml</code> របស់អ្នក៖
          </p>
          <pre>
            <code>{`dependencies:
  flutter:
    sdk: flutter
  lottie: ^3.3.3`}</code>
          </pre>
          <p>បន្ទាប់មករត់៖</p>
          <pre>
            <code>flutter pub get</code>
          </pre>

          <h2>២. ទាញយករូបតំណាង</h2>
          <p>
            សូមចូលទៅកាន់{' '}
            <a
              href="https://web.iconly.pro/animations"
              target="_blank"
              rel="noopener noreferrer"
            >
              web.iconly.pro/animations
            </a>{' '}
            ទាញយករូបតំណាងក្នុងទ្រង់ទ្រាយ Lottie (<code>.json</code>) ហើយដាក់ឯកសារ
            នៅក្នុងគម្រោងរបស់អ្នក៖
          </p>
          <pre>
            <code>{`assets/
└── icons/
    ├── home.json
    ├── search.json
    └── profile.json`}</code>
          </pre>

          <h2>៣. ចុះបញ្ជី assets</h2>
          <p>
            នៅក្នុង <code>pubspec.yaml</code>៖
          </p>
          <pre>
            <code>{`flutter:
  assets:
    - assets/icons/`}</code>
          </pre>
          <p>
            រត់ <code>flutter pub get</code> ម្តងទៀត។
          </p>

          <h2>៤. បង្ហាញរូបតំណាងចលនា</h2>
          <pre>
            <code>{`import 'package:lottie/lottie.dart';

Lottie.asset(
  'assets/icons/home.json',
  width: 40,
  height: 40,
);`}</code>
          </pre>

          <h2>៥. គ្រប់គ្រងចលនា</h2>
          <pre>
            <code>{`Lottie.asset(
  'assets/icons/home.json',
  repeat: false,
  animate: true,
);

// Advanced control:
late final AnimationController _controller;

Lottie.asset(
  'assets/icons/home.json',
  controller: _controller,
  onLoaded: (composition) {
    _controller
      ..duration = composition.duration
      ..forward();
  },
);`}</code>
          </pre>

          <h2>ចំណាំ</h2>
          <ul>
            <li>នាំចេញរូបតំណាងជា Lottie JSON សម្រាប់ Flutter។</li>
            <li>
              ប្រើ package <code>lottie</code> ដើម្បីបង្ហាញចលនា។
            </li>
            <li>
              ឯកសារ JSON ដំណើរការលើ Android, iOS, Web, Windows, macOS និង Linux។
            </li>
            <li>
              រក្សាទុករូបតំណាងចលនានៅក្នុងថត <code>assets/icons/</code>{' '}
              ដើម្បីភាពមានរបៀបរៀបរយ។
            </li>
          </ul>

          <div className="doc__refs">
            <h2>ឯកសារយោង</h2>
            <ul>
              <li>
                <a
                  href="https://web.iconly.pro/animations"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Iconly Animations
                </a>
              </li>
              <li>
                <a
                  href="https://pub.dev/packages/lottie"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Flutter Lottie Package
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-2',
    slug: 'iconly-flutter-guide',
    title: {
      en: 'Iconly in Flutter - Detailed Guide',
      km: 'Iconly នៅក្នុង Flutter - មគ្គុទេសក៍លម្អិត',
    },
    categoryId: 'icons',
    body: {
      en: (
        <>
          <p className="doc__lede">
            A step-by-step guide to integrating Iconly animated icons into
            Flutter applications. Animations are exported as Lottie JSON files,
            supported by the Flutter <code>lottie</code> package.
          </p>

          <h2>Prerequisites</h2>
          <ul>
            <li>Flutter SDK installed</li>
            <li>An Iconly account (if required)</li>
            <li>
              Access to the{' '}
              <a
                href="https://web.iconly.pro/animations"
                target="_blank"
                rel="noopener noreferrer"
              >
                Iconly Animations
              </a>{' '}
              website
            </li>
          </ul>

          <h2>Step 1: Install the Lottie package</h2>
          <pre>
            <code>{`dependencies:
  flutter:
    sdk: flutter
  lottie: ^3.3.3`}</code>
          </pre>
          <p>
            Install the dependency with <code>flutter pub get</code>.
          </p>

          <h2>Step 2: Download animated icons</h2>
          <ol>
            <li>Open the Iconly Animations website.</li>
            <li>Choose the desired animated icon.</li>
            <li>
              Export or download the icon as a Lottie (<code>.json</code>) file.
            </li>
            <li>Save it in your project's assets directory.</li>
          </ol>
          <pre>
            <code>{`assets/
└── icons/
    ├── home.json
    ├── search.json
    └── profile.json`}</code>
          </pre>

          <h2>Step 3: Register the assets</h2>
          <pre>
            <code>{`flutter:
  assets:
    - assets/icons/`}</code>
          </pre>
          <p>
            Then run <code>flutter pub get</code>.
          </p>

          <h2>Step 4: Display an animated icon</h2>
          <pre>
            <code>{`import 'package:lottie/lottie.dart';

Lottie.asset(
  'assets/icons/home.json',
  width: 40,
  height: 40,
)`}</code>
          </pre>

          <h2>Step 5: Optional animation controls</h2>
          <pre>
            <code>{`// Disable looping:
Lottie.asset(
  'assets/icons/home.json',
  repeat: false,
  animate: true,
)

// Use an AnimationController for advanced control:
late final AnimationController _controller;

Lottie.asset(
  'assets/icons/home.json',
  controller: _controller,
  onLoaded: (composition) {
    _controller
      ..duration = composition.duration
      ..forward();
  },
);`}</code>
          </pre>

          <h2>Best practices</h2>
          <ul>
            <li>
              Store all animated icons in a dedicated <code>assets/icons/</code>{' '}
              directory.
            </li>
            <li>Optimize JSON files before adding them to the project.</li>
            <li>Reuse animations instead of duplicating files.</li>
            <li>Keep icon sizes consistent across the application.</li>
          </ul>

          <div className="doc__refs">
            <h2>References</h2>
            <ul>
              <li>
                <a
                  href="https://web.iconly.pro/animations"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Iconly Animations
                </a>
              </li>
              <li>
                <a
                  href="https://pub.dev/packages/lottie"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Flutter Lottie Package
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            មគ្គុទេសក៍មួយជំហានម្តងៗ សម្រាប់ការបញ្ចូលរូបតំណាងចលនា Iconly ទៅក្នុង
            កម្មវិធី Flutter។ ចលនាត្រូវបាននាំចេញជាឯកសារ Lottie JSON ដែលគាំទ្រ
            ដោយ package <code>lottie</code> របស់ Flutter។
          </p>

          <h2>តម្រូវការជាមុន</h2>
          <ul>
            <li>បានដំឡើង Flutter SDK</li>
            <li>គណនី Iconly (ប្រសិនបើត្រូវការ)</li>
            <li>
              សិទ្ធិចូលប្រើគេហទំព័រ{' '}
              <a
                href="https://web.iconly.pro/animations"
                target="_blank"
                rel="noopener noreferrer"
              >
                Iconly Animations
              </a>
            </li>
          </ul>

          <h2>ជំហានទី ១៖ ដំឡើង package Lottie</h2>
          <pre>
            <code>{`dependencies:
  flutter:
    sdk: flutter
  lottie: ^3.3.3`}</code>
          </pre>
          <p>
            ដំឡើង dependency ដោយប្រើ <code>flutter pub get</code>។
          </p>

          <h2>ជំហានទី ២៖ ទាញយករូបតំណាងចលនា</h2>
          <ol>
            <li>បើកគេហទំព័រ Iconly Animations។</li>
            <li>ជ្រើសរើសរូបតំណាងចលនាដែលចង់បាន។</li>
            <li>
              នាំចេញ ឬទាញយករូបតំណាងជាឯកសារ Lottie (<code>.json</code>)។
            </li>
            <li>រក្សាទុកវានៅក្នុងថត assets នៃគម្រោងរបស់អ្នក។</li>
          </ol>
          <pre>
            <code>{`assets/
└── icons/
    ├── home.json
    ├── search.json
    └── profile.json`}</code>
          </pre>

          <h2>ជំហានទី ៣៖ ចុះបញ្ជី assets</h2>
          <pre>
            <code>{`flutter:
  assets:
    - assets/icons/`}</code>
          </pre>
          <p>
            បន្ទាប់មករត់ <code>flutter pub get</code>។
          </p>

          <h2>ជំហានទី ៤៖ បង្ហាញរូបតំណាងចលនា</h2>
          <pre>
            <code>{`import 'package:lottie/lottie.dart';

Lottie.asset(
  'assets/icons/home.json',
  width: 40,
  height: 40,
)`}</code>
          </pre>

          <h2>ជំហានទី ៥៖ ការគ្រប់គ្រងចលនាបន្ថែម (ស្រេចចិត្ត)</h2>
          <pre>
            <code>{`// Disable looping:
Lottie.asset(
  'assets/icons/home.json',
  repeat: false,
  animate: true,
)

// Use an AnimationController for advanced control:
late final AnimationController _controller;

Lottie.asset(
  'assets/icons/home.json',
  controller: _controller,
  onLoaded: (composition) {
    _controller
      ..duration = composition.duration
      ..forward();
  },
);`}</code>
          </pre>

          <h2>ការអនុវត្តល្អ</h2>
          <ul>
            <li>
              រក្សាទុករូបតំណាងចលនាទាំងអស់នៅក្នុងថត <code>assets/icons/</code>{' '}
              ដោយឡែក។
            </li>
            <li>បង្កើនប្រសិទ្ធភាពឯកសារ JSON មុននឹងបញ្ចូលទៅក្នុងគម្រោង។</li>
            <li>ប្រើឡើងវិញនូវចលនា ជំនួសឱ្យការចម្លងឯកសារស្ទួន។</li>
            <li>រក្សាទំហំរូបតំណាងឱ្យស្មើគ្នាទូទាំងកម្មវិធី។</li>
          </ul>

          <div className="doc__refs">
            <h2>ឯកសារយោង</h2>
            <ul>
              <li>
                <a
                  href="https://web.iconly.pro/animations"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Iconly Animations
                </a>
              </li>
              <li>
                <a
                  href="https://pub.dev/packages/lottie"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Flutter Lottie Package
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-3',
    slug: 'taste-skill',
    title: {
      en: 'Taste Skill - Complete Usage Guide',
      km: 'Taste Skill - មគ្គុទេសក៍ប្រើប្រាស់ពេញលេញ',
    },
    categoryId: 'design-guidance',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Improve AI-generated frontend designs using Taste Skill, an
            open-source collection of <code>SKILL.md</code> files that helps AI
            coding assistants create higher-quality UI and frontend designs.
          </p>

          <h2>What is Taste Skill?</h2>
          <p>
            Instead of relying only on prompts, Taste Skill provides design
            rules, best practices, and workflows that AI agents automatically
            follow. Supported agents include Cursor, Claude Code, OpenAI Codex,
            Gemini CLI, GitHub Copilot, Windsurf, OpenCode, Lovable, and v0.
          </p>

          <h2>Installation</h2>
          <p>Install every skill in the Taste Skill repository:</p>
          <pre>
            <code>npx skills add Leonxlnx/taste-skill</code>
          </pre>
          <p>To install the complete bundle specifically for Codex:</p>
          <pre>
            <code>npx skills add Leonxlnx/taste-skill -a codex</code>
          </pre>
          <p>Or install only the default frontend design skill:</p>
          <pre>
            <code>npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"</code>
          </pre>
          <div className="doc__note">
            The default <code>design-taste-frontend</code> install currently
            uses the experimental v2 rules. Install{' '}
            <code>design-taste-frontend-v1</code> only when an existing workflow
            requires the original behavior.
          </div>

          <h2>Verify installation</h2>
          <p>
            The installer reports the destination and selected skill. Depending
            on the agent and install scope, the <code>SKILL.md</code> file can
            live inside the project or the agent&apos;s skills directory. In
            Codex, open the skills list and confirm that{' '}
            <code>design-taste-frontend</code> is available.
          </p>

          <h2>Basic usage</h2>
          <p>
            Simply ask your AI assistant what you want to build. Taste Skill
            automatically applies its design guidelines.
          </p>
          <pre>
            <code>{`Create a modern SaaS landing page.

Requirements:
- Dark theme
- Premium design
- Responsive layout
- Smooth animations
- Modern typography`}</code>
          </pre>

          <h2>Learn with a four-step workflow</h2>
          <ol>
            <li>
              <strong>Write the brief:</strong> name the page type, product,
              audience, mood, references, and patterns to avoid.
            </li>
            <li>
              <strong>Choose one primary skill:</strong> start with{' '}
              <code>design-taste-frontend</code> for a new landing page or
              portfolio, or <code>redesign-existing-projects</code> for an
              existing interface.
            </li>
            <li>
              <strong>Ask for a complete build:</strong> include responsive
              behavior, real content, interaction states, and accessibility in
              the request.
            </li>
            <li>
              <strong>Review the result:</strong> check hierarchy, typography,
              contrast, small-screen layout, keyboard use, and loading states.
            </li>
          </ol>

          <h2>Best practices</h2>
          <ul>
            <li>Give clear project requirements.</li>
            <li>Mention your target audience.</li>
            <li>Specify your preferred style.</li>
            <li>Let Taste Skill handle layout decisions.</li>
            <li>Use real content whenever possible.</li>
          </ul>

          <h2>Available skills</h2>
          <ul>
            <li>
              <code>design-taste-frontend</code> - general frontend design
            </li>
            <li>
              <code>design-taste-frontend-v1</code> - original stable behavior
            </li>
            <li>
              <code>redesign-existing-projects</code> - improve existing
              websites
            </li>
            <li>
              <code>image-to-code</code> - convert UI images into code
            </li>
            <li>
              <code>minimalist-ui</code> - minimal editorial interfaces
            </li>
            <li>
              <code>industrial-brutalist-ui</code> - brutalist web design
            </li>
            <li>
              <code>gpt-taste</code> - stricter direction for GPT and Codex
            </li>
          </ul>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a
                  href="https://www.tasteskill.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official Website
                </a>
              </li>
              <li>
                <a
                  href="https://www.tasteskill.dev/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Documentation
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Leonxlnx/taste-skill"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            កែលម្អការរចនា frontend ដែលបង្កើតដោយ AI ដោយប្រើ Taste Skill ដែលជា
            បណ្តុំឯកសារ <code>SKILL.md</code> ប្រភពបើកចំហ ជួយឱ្យ AI coding
            assistant បង្កើត UI និងការរចនា frontend ដែលមានគុណភាពខ្ពស់។
          </p>

          <h2>តើ Taste Skill ជាអ្វី?</h2>
          <p>
            ជំនួសឱ្យការពឹងផ្អែកតែលើ prompt Taste Skill ផ្តល់នូវច្បាប់រចនា
            ការអនុវត្តល្អ និង workflow ដែល AI agent អនុវត្តតាមដោយស្វ័យប្រវត្តិ។
            Agent ដែលគាំទ្ររួមមាន Cursor, Claude Code, OpenAI Codex, Gemini CLI,
            GitHub Copilot, Windsurf, OpenCode, Lovable និង v0។
          </p>

          <h2>ការដំឡើង</h2>
          <p>ដំឡើង skills ទាំងអស់ពី Taste Skill repository៖</p>
          <pre>
            <code>npx skills add Leonxlnx/taste-skill</code>
          </pre>
          <p>ដំឡើង full bundle សម្រាប់ Codex ជាពិសេស៖</p>
          <pre>
            <code>npx skills add Leonxlnx/taste-skill -a codex</code>
          </pre>
          <p>ឬដំឡើងតែ frontend design skill លំនាំដើម៖</p>
          <pre>
            <code>npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"</code>
          </pre>
          <div className="doc__note">
            ការដំឡើង <code>design-taste-frontend</code> លំនាំដើមបច្ចុប្បន្នប្រើ
            rules របស់ v2 experimental។ ដំឡើង{' '}
            <code>design-taste-frontend-v1</code> តែពេល workflow ចាស់ត្រូវការ
            behavior ដើមប៉ុណ្ណោះ។
          </div>

          <h2>ផ្ទៀងផ្ទាត់ការដំឡើង</h2>
          <p>
            Installer នឹងប្រាប់ destination និង skill ដែលបានជ្រើស។ តាម agent
            និង install scope ឯកសារ <code>SKILL.md</code> អាចនៅក្នុង project ឬ
            agent skills directory។ ក្នុង Codex សូមបើក skills list ហើយបញ្ជាក់ថា{' '}
            <code>design-taste-frontend</code> អាចប្រើបាន។
          </p>

          <h2>ការប្រើប្រាស់ជាមូលដ្ឋាន</h2>
          <p>
            គ្រាន់តែប្រាប់ AI assistant របស់អ្នកនូវអ្វីដែលអ្នកចង់បង្កើត។ Taste
            Skill នឹងអនុវត្តគោលការណ៍ណែនាំរចនារបស់វាដោយស្វ័យប្រវត្តិ។
          </p>
          <pre>
            <code>{`Create a modern SaaS landing page.

Requirements:
- Dark theme
- Premium design
- Responsive layout
- Smooth animations
- Modern typography`}</code>
          </pre>

          <h2>រៀនតាម workflow បួនជំហាន</h2>
          <ol>
            <li>
              <strong>សរសេរ brief៖</strong> បញ្ជាក់ page type, product,
              audience, mood, references និង patterns ដែលមិនចង់បាន។
            </li>
            <li>
              <strong>ជ្រើស primary skill មួយ៖</strong> ប្រើ{' '}
              <code>design-taste-frontend</code> សម្រាប់ landing page ឬ
              portfolio ថ្មី និង <code>redesign-existing-projects</code> សម្រាប់
              interface ដែលមានស្រាប់។
            </li>
            <li>
              <strong>ស្នើសុំ complete build៖</strong> បញ្ចូល responsive
              behavior, real content, interaction states និង accessibility។
            </li>
            <li>
              <strong>Review លទ្ធផល៖</strong> ពិនិត្យ hierarchy, typography,
              contrast, small-screen layout, keyboard use និង loading states។
            </li>
          </ol>

          <h2>ការអនុវត្តល្អ</h2>
          <ul>
            <li>ផ្តល់តម្រូវការគម្រោងឱ្យច្បាស់លាស់។</li>
            <li>បញ្ជាក់ពីអ្នកទស្សនាគោលដៅរបស់អ្នក។</li>
            <li>កំណត់រចនាប័ទ្មដែលអ្នកពេញចិត្ត។</li>
            <li>ទុកឱ្យ Taste Skill សម្រេចចិត្តលើប្លង់។</li>
            <li>ប្រើមាតិកាពិតប្រាកដនៅពេលដែលអាចធ្វើបាន។</li>
          </ul>

          <h2>Skill ដែលមាន</h2>
          <ul>
            <li>
              <code>design-taste-frontend</code> - ការរចនា frontend ទូទៅ
            </li>
            <li>
              <code>design-taste-frontend-v1</code> - original behavior
            </li>
            <li>
              <code>redesign-existing-projects</code> - កែលម្អគេហទំព័រដែលមានស្រាប់
            </li>
            <li>
              <code>image-to-code</code> - បំប្លែងរូបភាព UI ទៅជាកូដ
            </li>
            <li>
              <code>minimalist-ui</code> - minimal editorial interfaces
            </li>
            <li>
              <code>industrial-brutalist-ui</code> - brutalist web design
            </li>
            <li>
              <code>gpt-taste</code> - direction តឹងរ៉ឹងសម្រាប់ GPT និង Codex
            </li>
          </ul>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a
                  href="https://www.tasteskill.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  គេហទំព័រផ្លូវការ
                </a>
              </li>
              <li>
                <a
                  href="https://www.tasteskill.dev/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ឯកសារ
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Leonxlnx/taste-skill"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-4',
    slug: 'its-hover',
    title: {
      en: 'Its Hover - Animated React Icons',
      km: 'Its Hover - រូបតំណាងចលនា React',
    },
    categoryId: 'icons',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Its Hover is an open-source library of animated React icons built
            with Motion for React. Every icon is designed with purposeful
            animation and is fully editable. It integrates with Next.js, React,
            Tailwind CSS, and shadcn/ui.
          </p>

          <h2>Requirements</h2>
          <ul>
            <li>React 18+</li>
            <li>Next.js (recommended)</li>
            <li>Tailwind CSS</li>
            <li>Motion for React</li>
          </ul>
          <p>Install Motion:</p>
          <pre>
            <code>npm install motion</code>
          </pre>

          <h2>Install icons</h2>
          <p>Using the shadcn CLI (recommended):</p>
          <pre>
            <code>npx shadcn@latest add https://itshover.com/r/github-icon.json</code>
          </pre>
          <p>
            Replace <code>github-icon</code> with any icon name, or browse the{' '}
            <a
              href="https://www.itshover.com/icons"
              target="_blank"
              rel="noopener noreferrer"
            >
              icon library
            </a>{' '}
            and copy a component manually.
          </p>

          <h2>Import an icon</h2>
          <pre>
            <code>{`import GithubIcon from "@/icons/github-icon";

export default function Example() {
  return (
    <GithubIcon className="size-6" />
  );
}`}</code>
          </pre>

          <h2>Use in a button</h2>
          <pre>
            <code>{`<button className="flex items-center gap-2 rounded-lg border px-4 py-2">
  <GithubIcon className="size-5" />
  Continue with GitHub
</button>`}</code>
          </pre>

          <h2>Animation</h2>
          <p>
            Icons animate automatically when hovered. No additional animation
            code is required because the motion is built into the components.
            Since the source code is included in your project, every icon can be
            edited: SVG paths, stroke width, colors, animation timing, and hover
            behavior.
          </p>

          <h2>Best practices</h2>
          <ul>
            <li>Keep icon sizes consistent.</li>
            <li>Use hover animations sparingly.</li>
            <li>Match icon colors with your brand.</li>
            <li>Use Tailwind utilities for sizing and spacing.</li>
            <li>Edit icons directly when custom behavior is needed.</li>
          </ul>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a
                  href="https://www.itshover.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Website
                </a>
              </li>
              <li>
                <a
                  href="https://www.itshover.com/icons"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Browse Icons
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/itshover/itshover"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Its Hover គឺជាបណ្ណាល័យប្រភពបើកចំហនៃរូបតំណាងចលនា React ដែលបង្កើតដោយ
            Motion for React។ រូបតំណាងនីមួយៗត្រូវបានរចនាឡើងជាមួយចលនាមានគោលបំណង
            និងអាចកែសម្រួលបានពេញលេញ។ វារួមបញ្ចូលជាមួយ Next.js, React, Tailwind CSS
            និង shadcn/ui។
          </p>

          <h2>តម្រូវការ</h2>
          <ul>
            <li>React 18+</li>
            <li>Next.js (ណែនាំ)</li>
            <li>Tailwind CSS</li>
            <li>Motion for React</li>
          </ul>
          <p>ដំឡើង Motion៖</p>
          <pre>
            <code>npm install motion</code>
          </pre>

          <h2>ដំឡើងរូបតំណាង</h2>
          <p>ដោយប្រើ shadcn CLI (ណែនាំ)៖</p>
          <pre>
            <code>npx shadcn@latest add https://itshover.com/r/github-icon.json</code>
          </pre>
          <p>
            ជំនួស <code>github-icon</code> ដោយឈ្មោះរូបតំណាងណាមួយ ឬរកមើលក្នុង{' '}
            <a
              href="https://www.itshover.com/icons"
              target="_blank"
              rel="noopener noreferrer"
            >
              icon library
            </a>{' '}
            ហើយចម្លង component ដោយផ្ទាល់។
          </p>

          <h2>នាំចូលរូបតំណាង</h2>
          <pre>
            <code>{`import GithubIcon from "@/icons/github-icon";

export default function Example() {
  return (
    <GithubIcon className="size-6" />
  );
}`}</code>
          </pre>

          <h2>ប្រើនៅក្នុងប៊ូតុង</h2>
          <pre>
            <code>{`<button className="flex items-center gap-2 rounded-lg border px-4 py-2">
  <GithubIcon className="size-5" />
  Continue with GitHub
</button>`}</code>
          </pre>

          <h2>ចលនា</h2>
          <p>
            រូបតំណាងមានចលនាដោយស្វ័យប្រវត្តិនៅពេលដាក់ cursor ពីលើ។
            មិនត្រូវការកូដចលនាបន្ថែមទេ ព្រោះចលនាត្រូវបានបង្កើតនៅក្នុង component
            រួចហើយ។ ដោយសារកូដប្រភពរួមបញ្ចូលក្នុងគម្រោងរបស់អ្នក រូបតំណាងនីមួយៗ
            អាចកែសម្រួលបាន៖ SVG paths, stroke width, ពណ៌, ពេលវេលាចលនា និងឥរិយាបថ
            hover។
          </p>

          <h2>ការអនុវត្តល្អ</h2>
          <ul>
            <li>រក្សាទំហំរូបតំណាងឱ្យស្មើគ្នា។</li>
            <li>ប្រើចលនា hover ដោយសមរម្យ។</li>
            <li>ផ្គូផ្គងពណ៌រូបតំណាងជាមួយម៉ាករបស់អ្នក។</li>
            <li>ប្រើ utility របស់ Tailwind សម្រាប់ទំហំ និងគម្លាត។</li>
            <li>កែសម្រួលរូបតំណាងដោយផ្ទាល់ នៅពេលត្រូវការឥរិយាបថផ្ទាល់ខ្លួន។</li>
          </ul>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a
                  href="https://www.itshover.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  គេហទំព័រ
                </a>
              </li>
              <li>
                <a
                  href="https://www.itshover.com/icons"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  រកមើលរូបតំណាង
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/itshover/itshover"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-5',
    slug: 'amicro-react-transitions',
    title: {
      en: 'Amicro - React Micro-interactions',
      km: 'Amicro - Micro-interactions សម្រាប់ React',
    },
    categoryId: 'animation',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Amicro is an open-source gallery of copy-ready micro-interactions
            for React. It provides live previews for animated buttons and UI
            states, with source code built around Tailwind CSS, Motion, and
            Lucide React icons.
          </p>

          <h2>1. Browse and preview an interaction</h2>
          <ol>
            <li>
              Open the{' '}
              <a
                href="https://amicro.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Amicro component gallery
              </a>
              .
            </li>
            <li>
              Browse the available interactions, such as morph, rotate, pulse,
              shake, ring, sparkle, and color morph.
            </li>
            <li>
              Hover over or press a preview to see how it responds before you
              add it to your project.
            </li>
            <li>Use the component's copy action to copy its React source.</li>
          </ol>

          <h2>2. Prepare your React project</h2>
          <p>
            The generated components use Motion for animation, Lucide React for
            icons, and Tailwind CSS utility classes for styling. Install the
            runtime dependencies:
          </p>
          <pre>
            <code>npm install motion lucide-react</code>
          </pre>
          <p>
            Make sure Tailwind CSS is already configured in your React, Vite, or
            Next.js project. Without Tailwind, the component will render but its
            generated utility classes will not be styled.
          </p>

          <h2>3. Add the copied component</h2>
          <p>
            Create a component file such as{' '}
            <code>src/components/PreviewButton.tsx</code>, paste the copied
            source, and then import it into your page:
          </p>
          <pre>
            <code>{`import PreviewButton from './components/PreviewButton'

export default function App() {
  return <PreviewButton />
}`}</code>
          </pre>
          <p>
            If you use Next.js App Router and the component contains{' '}
            <code>useState</code> or event handlers, add{' '}
            <code>&quot;use client&quot;</code> at the top of the component file.
          </p>

          <h2>4. Check the Motion import</h2>
          <p>
            Current Motion projects use <code>motion/react</code>. If copied
            code imports from <code>framer-motion</code>, update the import:
          </p>
          <pre>
            <code>{`// Replace this:
import { motion, AnimatePresence } from 'framer-motion'

// With this:
import { motion, AnimatePresence } from 'motion/react'`}</code>
          </pre>

          <h2>5. Customize the component</h2>
          <ul>
            <li>Change the button label and Lucide icon imports.</li>
            <li>
              Adjust Tailwind classes for color, spacing, size, borders, and
              light or dark themes.
            </li>
            <li>
              Tune Motion values such as <code>scale</code>,{' '}
              <code>rotate</code>, spring stiffness, or transition duration.
            </li>
            <li>
              Replace demo state with your real action, such as submit, copy,
              download, or theme switching.
            </li>
          </ul>

          <h2>Accessibility</h2>
          <ul>
            <li>Keep clickable controls as semantic <code>button</code> elements.</li>
            <li>
              Add an <code>aria-label</code> when a control shows only an icon.
            </li>
            <li>
              Preserve visible keyboard focus styles and do not make important
              feedback available only on hover.
            </li>
            <li>
              Respect reduced-motion preferences when adding larger or repeated
              animations.
            </li>
          </ul>

          <h2>Troubleshooting</h2>
          <ul>
            <li>
              <strong>Module not found:</strong> install <code>motion</code> and{' '}
              <code>lucide-react</code>, then restart the development server.
            </li>
            <li>
              <strong>No styling:</strong> confirm Tailwind scans the folder
              containing the copied component.
            </li>
            <li>
              <strong>No animation in Next.js:</strong> mark the component as a
              client component with <code>&quot;use client&quot;</code>.
            </li>
            <li>
              <strong>Wrong colors:</strong> replace Amicro's dark-theme utility
              classes with classes from your own design system.
            </li>
          </ul>

          <h2>Run the Amicro gallery locally</h2>
          <pre>
            <code>{`git clone https://github.com/Subhan-code/Amicro--Micro-transitions-.git
cd Amicro--Micro-transitions-
npm install
npm run dev`}</code>
          </pre>
          <p>To create a production build, run <code>npm run build</code>.</p>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a
                  href="https://amicro.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Amicro Component Gallery
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Subhan-code/Amicro--Micro-transitions-"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Amicro on GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://motion.dev/docs/react-quick-start"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Motion for React Quick Start
                </a>
              </li>
              <li>
                <a
                  href="https://lucide.dev/guide/packages/lucide-react"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lucide React Guide
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Amicro គឺជាបណ្ណាល័យប្រភពបើកចំហដែលប្រមូលផ្តុំ micro-interactions
            សម្រាប់ React ដែលអាចចម្លងយកទៅប្រើបាន។ វាផ្តល់ live preview
            សម្រាប់ប៊ូតុងចលនា និង UI states ដោយកូដប្រភពប្រើ Tailwind CSS,
            Motion និងរូបតំណាង Lucide React។
          </p>

          <h2>១. រកមើល និងសាកល្បង interaction</h2>
          <ol>
            <li>
              បើក{' '}
              <a
                href="https://amicro.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Amicro component gallery
              </a>
              ។
            </li>
            <li>
              រកមើល interactions ដូចជា morph, rotate, pulse, shake, ring,
              sparkle និង color morph។
            </li>
            <li>
              ដាក់ cursor ពីលើ ឬចុចលើ preview ដើម្បីមើលឥរិយាបថរបស់វា
              មុនពេលបន្ថែមទៅក្នុងគម្រោង។
            </li>
            <li>ប្រើ copy action របស់ component ដើម្បីចម្លងកូដ React។</li>
          </ol>

          <h2>២. រៀបចំគម្រោង React</h2>
          <p>
            Components ដែលបានបង្កើតប្រើ Motion សម្រាប់ចលនា, Lucide React
            សម្រាប់រូបតំណាង និង Tailwind CSS utility classes សម្រាប់រចនាប័ទ្ម។
            ដំឡើង runtime dependencies៖
          </p>
          <pre>
            <code>npm install motion lucide-react</code>
          </pre>
          <p>
            ត្រូវប្រាកដថាបានរៀបចំ Tailwind CSS រួចហើយនៅក្នុងគម្រោង React,
            Vite ឬ Next.js។ បើគ្មាន Tailwind component អាចបង្ហាញបាន
            ប៉ុន្តែ utility classes ដែលបានចម្លងនឹងមិនមានរចនាប័ទ្មទេ។
          </p>

          <h2>៣. បន្ថែម component ដែលបានចម្លង</h2>
          <p>
            បង្កើតឯកសារ component ដូចជា{' '}
            <code>src/components/PreviewButton.tsx</code> បិទភ្ជាប់កូដដែលបានចម្លង
            ហើយនាំចូលវាទៅក្នុង page របស់អ្នក៖
          </p>
          <pre>
            <code>{`import PreviewButton from './components/PreviewButton'

export default function App() {
  return <PreviewButton />
}`}</code>
          </pre>
          <p>
            បើអ្នកប្រើ Next.js App Router ហើយ component មាន{' '}
            <code>useState</code> ឬ event handlers សូមបន្ថែម{' '}
            <code>&quot;use client&quot;</code> នៅផ្នែកខាងលើនៃឯកសារ component។
          </p>

          <h2>៤. ពិនិត្យ Motion import</h2>
          <p>
            គម្រោង Motion បច្ចុប្បន្នប្រើ <code>motion/react</code>។ បើកូដដែលបាន
            ចម្លង import ពី <code>framer-motion</code> សូមកែ import៖
          </p>
          <pre>
            <code>{`// ជំនួសកូដនេះ៖
import { motion, AnimatePresence } from 'framer-motion'

// ដោយកូដនេះ៖
import { motion, AnimatePresence } from 'motion/react'`}</code>
          </pre>

          <h2>៥. កែសម្រួល component</h2>
          <ul>
            <li>ប្តូរអត្ថបទប៊ូតុង និង Lucide icon imports។</li>
            <li>
              កែ Tailwind classes សម្រាប់ពណ៌ គម្លាត ទំហំ border និង light ឬ
              dark theme។
            </li>
            <li>
              កែតម្លៃ Motion ដូចជា <code>scale</code>, <code>rotate</code>,
              spring stiffness ឬ transition duration។
            </li>
            <li>
              ជំនួស demo state ដោយ action ពិតប្រាកដ ដូចជា submit, copy,
              download ឬប្តូរ theme។
            </li>
          </ul>

          <h2>Accessibility</h2>
          <ul>
            <li>
              រក្សា clickable controls ជា <code>button</code> elements ត្រឹមត្រូវ។
            </li>
            <li>
              បន្ថែម <code>aria-label</code> នៅពេល control បង្ហាញតែរូបតំណាង។
            </li>
            <li>
              រក្សា keyboard focus styles ឱ្យមើលឃើញ និងកុំដាក់ feedback
              សំខាន់ៗឱ្យបង្ហាញតែពេល hover។
            </li>
            <li>
              គោរព reduced-motion preferences នៅពេលបន្ថែមចលនាធំ ឬចលនាដដែលៗ។
            </li>
          </ul>

          <h2>ដោះស្រាយបញ្ហា</h2>
          <ul>
            <li>
              <strong>Module not found៖</strong> ដំឡើង <code>motion</code> និង{' '}
              <code>lucide-react</code> រួចចាប់ផ្តើម development server ឡើងវិញ។
            </li>
            <li>
              <strong>គ្មានរចនាប័ទ្ម៖</strong> ពិនិត្យថា Tailwind scan folder
              ដែលមាន component ដែលបានចម្លង។
            </li>
            <li>
              <strong>គ្មានចលនាក្នុង Next.js៖</strong> កំណត់ component ជា
              client component ដោយប្រើ <code>&quot;use client&quot;</code>។
            </li>
            <li>
              <strong>ពណ៌មិនត្រឹមត្រូវ៖</strong> ជំនួស dark-theme utility classes
              របស់ Amicro ដោយ classes ពី design system របស់អ្នក។
            </li>
          </ul>

          <h2>ដំណើរការ Amicro gallery នៅលើម៉ាស៊ីន</h2>
          <pre>
            <code>{`git clone https://github.com/Subhan-code/Amicro--Micro-transitions-.git
cd Amicro--Micro-transitions-
npm install
npm run dev`}</code>
          </pre>
          <p>
            ដើម្បីបង្កើត production build សូមរត់ <code>npm run build</code>។
          </p>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a
                  href="https://amicro.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Amicro Component Gallery
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Subhan-code/Amicro--Micro-transitions-"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Amicro នៅលើ GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://motion.dev/docs/react-quick-start"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Motion for React Quick Start
                </a>
              </li>
              <li>
                <a
                  href="https://lucide.dev/guide/packages/lucide-react"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lucide React Guide
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-6',
    slug: 'mole-windows',
    title: {
      en: 'Mole for Windows - Safe Usage Guide',
      km: 'Mole សម្រាប់ Windows - មគ្គុទេសក៍ប្រើប្រាស់ដោយសុវត្ថិភាព',
    },
    categoryId: 'system-utilities',
    body: {
      en: (
        <>
          <p className="doc__lede">
            The experimental Windows branch of Mole is a PowerShell toolkit for
            Windows 10 and 11. It can clean temporary files and caches,
            uninstall applications and their leftovers, optimize system
            services, analyze disk usage, monitor system health, and remove old
            project build artifacts.
          </p>

          <div className="doc__note">
            <strong>Important safety warning:</strong> The maintainers state
            that the Windows version is not mature and should not be used on a
            critical computer or one containing important data. File deletion
            is permanent. Back up important files and preview every cleanup
            before confirming it.
          </div>

          <h2>Requirements</h2>
          <ul>
            <li>Windows 10 or Windows 11.</li>
            <li>PowerShell 5.1 or later.</li>
            <li>
              Git, which is required for installation from the Windows source
              channel and for <code>mo update</code>.
            </li>
            <li>
              Go 1.24 or later is optional. It is needed only when the{' '}
              <code>analyze</code> and <code>status</code> tools must be built
              locally.
            </li>
          </ul>

          <h2>Quick installation</h2>
          <p>
            Open PowerShell and run the official one-line installer. It clones
            the <code>windows</code> branch into{' '}
            <code>$env:LOCALAPPDATA\Mole</code> and adds Mole to your user PATH:
          </p>
          <pre>
            <code>iwr -useb https://raw.githubusercontent.com/tw93/Mole/windows/quick-install.ps1 | iex</code>
          </pre>
          <p>
            This command downloads and immediately executes a remote script. If
            you want to inspect the source before running it, use the manual
            installation below.
          </p>

          <h2>Manual review-first installation</h2>
          <pre>
            <code>{`$installDir = "$env:LOCALAPPDATA\\Mole"
git clone --branch windows https://github.com/tw93/Mole.git $installDir
cd $installDir

powershell -ExecutionPolicy Bypass -File .\\install.ps1 -InstallDir $installDir -AddToPath`}</code>
          </pre>
          <p>To also create a Start Menu shortcut, run:</p>
          <pre>
            <code>powershell -ExecutionPolicy Bypass -File .\install.ps1 -InstallDir $installDir -AddToPath -CreateShortcut</code>
          </pre>

          <h2>Verify the installation</h2>
          <pre>
            <code>{`mo --version
mo --help`}</code>
          </pre>
          <p>
            If PowerShell cannot find <code>mo</code>, open a new PowerShell
            window so it reloads the updated user PATH. You can also use the
            longer <code>mole</code> command.
          </p>

          <h2>Start with safe previews</h2>
          <p>
            Do not begin with a real cleanup. Preview the planned actions and
            inspect the paths and risk levels first:
          </p>
          <pre>
            <code>{`mo clean --dry-run
mo clean --dry-run --debug
mo optimize --dry-run`}</code>
          </pre>
          <p>
            Run <code>mo clean</code> or <code>mo optimize</code> only after the
            preview contains no files, folders, or settings that you need.
          </p>

          <h2>Main commands</h2>
          <ul>
            <li>
              <code>mo</code> opens the interactive menu.
            </li>
            <li>
              <code>mo clean</code> removes temporary files, application caches,
              browser caches, logs, and other detected leftovers.
            </li>
            <li>
              <code>mo uninstall</code> removes selected applications and
              related AppData, preferences, logs, registry entries, extensions,
              and plugins.
            </li>
            <li>
              <code>mo optimize</code> refreshes Windows caches and selected
              services.
            </li>
            <li>
              <code>mo analyze</code> opens the interactive disk usage explorer.
            </li>
            <li>
              <code>mo status</code> opens the live CPU, memory, disk, network,
              and process dashboard.
            </li>
            <li>
              <code>mo purge</code> finds removable project artifacts such as{' '}
              <code>node_modules</code>, <code>target</code>, <code>build</code>,
              and <code>dist</code> folders.
            </li>
            <li>
              <code>mo update</code> pulls the latest code from the{' '}
              <code>windows</code> branch.
            </li>
          </ul>

          <h2>Protect paths and configure project scanning</h2>
          <pre>
            <code>{`mo clean --whitelist
mo purge --paths`}</code>
          </pre>
          <p>Mole stores its Windows configuration under:</p>
          <pre>
            <code>{`~\\.config\\mole\\
~\\.config\\mole\\whitelist.txt
~\\.config\\mole\\purge_paths.txt
~\\.cache\\mole\\`}</code>
          </pre>

          <h2>Update or remove Mole</h2>
          <pre>
            <code>{`mo update
mo remove`}</code>
          </pre>
          <p>
            If the <code>mo</code> command is unavailable, uninstall from the
            cloned folder with:
          </p>
          <pre>
            <code>powershell -ExecutionPolicy Bypass -File .\install.ps1 -Uninstall</code>
          </pre>

          <h2>Current Windows limitations</h2>
          <ul>
            <li>The Windows branch uses a Git source channel, not Homebrew.</li>
            <li>
              PowerShell command completion and a dedicated installer-file
              cleanup command are not implemented yet.
            </li>
            <li>
              <code>mo update --nightly</code> and{' '}
              <code>mo optimize --whitelist</code> are not available on Windows.
            </li>
            <li>
              The Windows <code>status</code> and <code>analyze</code> interfaces
              currently provide fewer device-specific details than the macOS
              version.
            </li>
          </ul>

          <h2>Troubleshooting</h2>
          <ul>
            <li>
              <strong>Git is missing:</strong> install Git for Windows, reopen
              PowerShell, and run the installer again.
            </li>
            <li>
              <strong>Analyze or status is unavailable:</strong> Mole first
              tries a matching Windows prerelease binary. Install Go 1.24 or
              later if it must build these tools locally.
            </li>
            <li>
              <strong>Unexpected cleanup targets:</strong> cancel the operation,
              add protected paths with <code>mo clean --whitelist</code>, then
              repeat the dry run.
            </li>
          </ul>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a
                  href="https://github.com/tw93/Mole/tree/windows"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mole Windows Branch
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/tw93/Mole/blob/windows/quick-install.ps1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Quick Installer Source
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/tw93/Mole/blob/windows/install.ps1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Manual Installer Source
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            សាខា Windows សាកល្បងរបស់ Mole គឺជាឧបករណ៍ PowerShell សម្រាប់ Windows
            10 និង 11។ វាអាចសម្អាតឯកសារបណ្តោះអាសន្ន និង cache, លុបកម្មវិធី
            និងឯកសារដែលនៅសល់, កែលម្អសេវាប្រព័ន្ធ, វិភាគការប្រើប្រាស់ disk,
            ត្រួតពិនិត្យសុខភាពប្រព័ន្ធ និងលុប project build artifacts ចាស់ៗ។
          </p>

          <div className="doc__note">
            <strong>ការព្រមានសុវត្ថិភាពសំខាន់៖</strong> អ្នកថែទាំបានបញ្ជាក់ថា
            កំណែ Windows មិនទាន់ពេញលេញ ហើយមិនគួរប្រើលើកុំព្យូទ័រសំខាន់
            ឬកុំព្យូទ័រដែលមានទិន្នន័យសំខាន់ទេ។ ការលុបឯកសារគឺអចិន្ត្រៃយ៍។
            សូម backup ឯកសារសំខាន់ៗ និងមើល preview រាល់ការសម្អាតមុនពេលបញ្ជាក់។
          </div>

          <h2>តម្រូវការ</h2>
          <ul>
            <li>Windows 10 ឬ Windows 11។</li>
            <li>PowerShell 5.1 ឬថ្មីជាងនេះ។</li>
            <li>
              Git ដែលត្រូវការសម្រាប់ដំឡើងពី Windows source channel និងសម្រាប់{' '}
              <code>mo update</code>។
            </li>
            <li>
              Go 1.24 ឬថ្មីជាងនេះគឺជាជម្រើស។ វាត្រូវការតែនៅពេលត្រូវ build{' '}
              <code>analyze</code> និង <code>status</code> នៅលើម៉ាស៊ីនប៉ុណ្ណោះ។
            </li>
          </ul>

          <h2>ដំឡើងរហ័ស</h2>
          <p>
            បើក PowerShell ហើយរត់ installer ផ្លូវការមួយបន្ទាត់។ វា clone សាខា{' '}
            <code>windows</code> ទៅក្នុង <code>$env:LOCALAPPDATA\Mole</code>{' '}
            ហើយបន្ថែម Mole ទៅ user PATH៖
          </p>
          <pre>
            <code>iwr -useb https://raw.githubusercontent.com/tw93/Mole/windows/quick-install.ps1 | iex</code>
          </pre>
          <p>
            ពាក្យបញ្ជានេះទាញយក និងរត់ remote script ភ្លាមៗ។ បើអ្នកចង់ពិនិត្យ
            source មុនពេលរត់ សូមប្រើការដំឡើងដោយដៃខាងក្រោម។
          </p>

          <h2>ដំឡើងដោយដៃបន្ទាប់ពីពិនិត្យ source</h2>
          <pre>
            <code>{`$installDir = "$env:LOCALAPPDATA\\Mole"
git clone --branch windows https://github.com/tw93/Mole.git $installDir
cd $installDir

powershell -ExecutionPolicy Bypass -File .\\install.ps1 -InstallDir $installDir -AddToPath`}</code>
          </pre>
          <p>ដើម្បីបង្កើត Start Menu shortcut ផងដែរ សូមរត់៖</p>
          <pre>
            <code>powershell -ExecutionPolicy Bypass -File .\install.ps1 -InstallDir $installDir -AddToPath -CreateShortcut</code>
          </pre>

          <h2>ផ្ទៀងផ្ទាត់ការដំឡើង</h2>
          <pre>
            <code>{`mo --version
mo --help`}</code>
          </pre>
          <p>
            បើ PowerShell រកមិនឃើញ <code>mo</code> សូមបើក PowerShell window ថ្មី
            ដើម្បីឱ្យវាផ្ទុក user PATH ដែលបានកែប្រែ។ អ្នកក៏អាចប្រើពាក្យបញ្ជា{' '}
            <code>mole</code> បានដែរ។
          </p>

          <h2>ចាប់ផ្តើមដោយ preview សុវត្ថិភាព</h2>
          <p>
            កុំចាប់ផ្តើមដោយការសម្អាតពិតប្រាកដ។ សូមមើលសកម្មភាពដែលបានគ្រោងទុក
            និងពិនិត្យ paths និងកម្រិតហានិភ័យជាមុន៖
          </p>
          <pre>
            <code>{`mo clean --dry-run
mo clean --dry-run --debug
mo optimize --dry-run`}</code>
          </pre>
          <p>
            រត់ <code>mo clean</code> ឬ <code>mo optimize</code> តែបន្ទាប់ពី preview
            មិនមានឯកសារ folder ឬ settings ដែលអ្នកត្រូវការទេ។
          </p>

          <h2>ពាក្យបញ្ជាសំខាន់ៗ</h2>
          <ul>
            <li>
              <code>mo</code> បើក interactive menu។
            </li>
            <li>
              <code>mo clean</code> លុបឯកសារបណ្តោះអាសន្ន application caches,
              browser caches, logs និងឯកសារដែលនៅសល់ផ្សេងទៀត។
            </li>
            <li>
              <code>mo uninstall</code> លុបកម្មវិធីដែលបានជ្រើសរើស និង AppData,
              preferences, logs, registry entries, extensions និង plugins
              ដែលពាក់ព័ន្ធ។
            </li>
            <li>
              <code>mo optimize</code> refresh Windows caches និងសេវាប្រព័ន្ធ
              ដែលបានជ្រើសរើស។
            </li>
            <li>
              <code>mo analyze</code> បើក disk usage explorer។
            </li>
            <li>
              <code>mo status</code> បើក dashboard ផ្ទាល់សម្រាប់ CPU, memory,
              disk, network និង processes។
            </li>
            <li>
              <code>mo purge</code> ស្វែងរក project artifacts ដែលអាចលុបបាន ដូចជា{' '}
              <code>node_modules</code>, <code>target</code>, <code>build</code> និង{' '}
              <code>dist</code> folders។
            </li>
            <li>
              <code>mo update</code> ទាញកូដថ្មីបំផុតពីសាខា <code>windows</code>។
            </li>
          </ul>

          <h2>ការពារ paths និងកំណត់ project scanning</h2>
          <pre>
            <code>{`mo clean --whitelist
mo purge --paths`}</code>
          </pre>
          <p>Mole រក្សា Windows configuration នៅក្នុង៖</p>
          <pre>
            <code>{`~\\.config\\mole\\
~\\.config\\mole\\whitelist.txt
~\\.config\\mole\\purge_paths.txt
~\\.cache\\mole\\`}</code>
          </pre>

          <h2>Update ឬលុប Mole</h2>
          <pre>
            <code>{`mo update
mo remove`}</code>
          </pre>
          <p>
            បើពាក្យបញ្ជា <code>mo</code> មិនដំណើរការ សូម uninstall ពី cloned
            folder ដោយប្រើ៖
          </p>
          <pre>
            <code>powershell -ExecutionPolicy Bypass -File .\install.ps1 -Uninstall</code>
          </pre>

          <h2>ដែនកំណត់ Windows បច្ចុប្បន្ន</h2>
          <ul>
            <li>សាខា Windows ប្រើ Git source channel មិនមែន Homebrew ទេ។</li>
            <li>
              PowerShell command completion និងពាក្យបញ្ជាសម្អាត installer files
              ដាច់ដោយឡែកមិនទាន់មានទេ។
            </li>
            <li>
              <code>mo update --nightly</code> និង{' '}
              <code>mo optimize --whitelist</code> មិនទាន់មាននៅលើ Windows ទេ។
            </li>
            <li>
              <code>status</code> និង <code>analyze</code> លើ Windows បច្ចុប្បន្ន
              បង្ហាញព័ត៌មានជាក់លាក់អំពីឧបករណ៍តិចជាងកំណែ macOS។
            </li>
          </ul>

          <h2>ដោះស្រាយបញ្ហា</h2>
          <ul>
            <li>
              <strong>មិនមាន Git៖</strong> ដំឡើង Git for Windows បើក PowerShell
              ឡើងវិញ ហើយរត់ installer ម្តងទៀត។
            </li>
            <li>
              <strong>Analyze ឬ status មិនដំណើរការ៖</strong> Mole នឹងព្យាយាម
              ប្រើ Windows prerelease binary ដែលត្រូវគ្នាជាមុន។ ដំឡើង Go 1.24
              ឬថ្មីជាងនេះ បើវាត្រូវ build tools ទាំងនេះនៅលើម៉ាស៊ីន។
            </li>
            <li>
              <strong>មាន cleanup targets មិនរំពឹងទុក៖</strong> បោះបង់សកម្មភាព
              បន្ថែម protected paths ដោយប្រើ <code>mo clean --whitelist</code>{' '}
              ហើយរត់ dry run ម្តងទៀត។
            </li>
          </ul>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a
                  href="https://github.com/tw93/Mole/tree/windows"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mole Windows Branch
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/tw93/Mole/blob/windows/quick-install.ps1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Quick Installer Source
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/tw93/Mole/blob/windows/install.ps1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Manual Installer Source
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-7',
    slug: 'openspec-sdd-guide',
    title: {
      en: 'OpenSpec - Spec-Driven Development Guide',
      km: 'OpenSpec - មគ្គុទេសក៍ Spec-Driven Development',
    },
    categoryId: 'development-tools',
    body: {
      en: (
        <>
          <p className="doc__lede">
            OpenSpec adds a lightweight specification workflow to AI-assisted
            development. You and your coding assistant agree on requirements,
            scenarios, technical design, and tasks before implementation. It
            works with new and existing projects and supports many coding
            assistants, including Codex.
          </p>

          <h2>Requirements</h2>
          <ul>
            <li>Node.js 20.19.0 or later.</li>
            <li>An existing or new project directory.</li>
            <li>A supported AI coding assistant.</li>
          </ul>

          <h2>Install and initialize</h2>
          <p>Install the latest OpenSpec CLI globally:</p>
          <pre>
            <code>npm install -g @fission-ai/openspec@latest</code>
          </pre>
          <p>Then initialize OpenSpec from your project root:</p>
          <pre>
            <code>{`cd your-project
openspec init`}</code>
          </pre>
          <p>
            The initializer lets you select your AI tools and workflow profile.
            For a non-interactive Codex setup using the default core profile:
          </p>
          <pre>
            <code>openspec init --tools codex --profile core</code>
          </pre>

          <div className="doc__note">
            <strong>Commands run in two different places:</strong>{' '}
            <code>openspec ...</code> commands run in your terminal.{' '}
            <code>/opsx:...</code> commands run inside a supported AI
            assistant's chat. They are not terminal commands.
          </div>

          <h2>Codex uses generated skills</h2>
          <p>
            Codex is a skills-only OpenSpec integration. Initialization creates{' '}
            <code>.codex/skills/openspec-*/SKILL.md</code> files instead of
            custom command files. Invoke the generated OpenSpec skill by name
            in Codex, for example:
          </p>
          <pre>
            <code>{`$openspec-explore
$openspec-propose
$openspec-apply-change
$openspec-sync-specs
$openspec-archive-change`}</code>
          </pre>
          <p>
            Other assistants with command adapters normally expose the same
            workflow as <code>/opsx:explore</code>,{' '}
            <code>/opsx:propose</code>, <code>/opsx:apply</code>,{' '}
            <code>/opsx:sync</code>, and <code>/opsx:archive</code>.
          </p>

          <h2>Core workflow</h2>
          <ol>
            <li>
              <strong>Explore:</strong> use <code>/opsx:explore</code> when the
              idea is still unclear. The assistant reads the project and helps
              shape the approach without creating implementation artifacts.
            </li>
            <li>
              <strong>Propose:</strong> use{' '}
              <code>/opsx:propose add-dark-mode</code> or describe the change in
              plain language. OpenSpec creates the proposal, delta specs,
              design, and task list.
            </li>
            <li>
              <strong>Review:</strong> inspect every generated artifact. Correct
              the scope, requirements, scenarios, technical decisions, and task
              order before writing code.
            </li>
            <li>
              <strong>Apply:</strong> use <code>/opsx:apply</code> to implement
              the approved tasks and update their checkboxes.
            </li>
            <li>
              <strong>Sync:</strong> <code>/opsx:sync</code> merges a change's
              spec updates into the main specs. This is usually handled
              automatically.
            </li>
            <li>
              <strong>Archive:</strong> use <code>/opsx:archive</code> after the
              implementation and verification are complete. OpenSpec updates
              the main specs and moves the change into the archive.
            </li>
          </ol>

          <h2>What OpenSpec creates</h2>
          <pre>
            <code>{`openspec/
├── specs/
│   └── <domain>/
│       └── spec.md
├── changes/
│   └── <change-name>/
│       ├── proposal.md
│       ├── design.md
│       ├── tasks.md
│       └── specs/
│           └── <domain>/
│               └── spec.md
└── config.yaml`}</code>
          </pre>
          <ul>
            <li>
              <code>specs/</code> describes the system's current behavior and is
              the source of truth.
            </li>
            <li>
              <code>changes/</code> contains active proposals and their delta
              specifications.
            </li>
            <li>
              <code>proposal.md</code> records the reason, scope, and approach.
            </li>
            <li>
              <code>design.md</code> records the technical solution and
              architecture decisions.
            </li>
            <li>
              <code>tasks.md</code> is the implementation checklist.
            </li>
            <li>
              Change-specific <code>specs/</code> describe added, modified, or
              removed requirements and concrete scenarios.
            </li>
          </ul>

          <h2>Review changes from the terminal</h2>
          <pre>
            <code>{`openspec list
openspec show add-dark-mode
openspec validate add-dark-mode
openspec view`}</code>
          </pre>
          <ul>
            <li>
              <code>list</code> shows active changes.
            </li>
            <li>
              <code>show</code> displays one change and its artifacts.
            </li>
            <li>
              <code>validate</code> checks the change and spec formatting.
            </li>
            <li>
              <code>view</code> opens the interactive OpenSpec dashboard.
            </li>
          </ul>

          <h2>Enable the expanded workflow</h2>
          <p>
            The default <code>core</code> profile includes explore, propose,
            apply, sync, and archive. To enable finer-grained commands such as
            new, continue, fast-forward, verify, bulk archive, and onboarding:
          </p>
          <pre>
            <code>{`openspec config profile
openspec update`}</code>
          </pre>
          <p>
            The expanded workflow can expose <code>/opsx:new</code>,{' '}
            <code>/opsx:continue</code>, <code>/opsx:ff</code>,{' '}
            <code>/opsx:verify</code>, <code>/opsx:bulk-archive</code>, and{' '}
            <code>/opsx:onboard</code>, depending on the selected profile.
          </p>

          <h2>Update OpenSpec</h2>
          <pre>
            <code>{`npm install -g @fission-ai/openspec@latest
cd your-project
openspec update`}</code>
          </pre>
          <p>
            Updating the global package changes the CLI. Running{' '}
            <code>openspec update</code> inside each project regenerates the AI
            guidance, skills, and supported commands for that project.
          </p>

          <h2>Troubleshooting</h2>
          <ul>
            <li>
              <strong>AI commands are missing:</strong> run{' '}
              <code>openspec update</code> in the project root and restart the AI
              assistant so it reloads generated skills or commands.
            </li>
            <li>
              <strong>A slash command fails in the terminal:</strong> enter{' '}
              <code>/opsx:...</code> in the AI chat, not the shell.
            </li>
            <li>
              <strong>Codex does not show slash commands:</strong> confirm that{' '}
              <code>.codex/skills/</code> contains the generated{' '}
              <code>openspec-*</code> skills, then invoke the appropriate skill
              by name.
            </li>
            <li>
              <strong>The plan changed during implementation:</strong> edit the
              proposal, design, specs, or tasks and continue. OpenSpec artifacts
              are designed to be revised as you learn.
            </li>
          </ul>

          <h2>Good working habits</h2>
          <ul>
            <li>Keep one focused change per folder.</li>
            <li>Review requirements and scenarios before applying code.</li>
            <li>Commit the <code>openspec/</code> directory to version control.</li>
            <li>Validate the change before implementation and before archiving.</li>
            <li>Archive only after tests and required verification pass.</li>
          </ul>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a
                  href="https://github.com/Fission-AI/OpenSpec"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  OpenSpec on GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Fission-AI/OpenSpec/blob/main/docs/getting-started.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Getting Started
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Fission-AI/OpenSpec/blob/main/docs/how-commands-work.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  How Commands Work
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Fission-AI/OpenSpec/blob/main/docs/supported-tools.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Supported Tools
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            OpenSpec បន្ថែម specification workflow ស្រាលមួយទៅក្នុងការអភិវឌ្ឍ
            ដែលជួយដោយ AI។ អ្នក និង coding assistant ឯកភាពលើតម្រូវការ scenarios,
            technical design និង tasks មុនពេល implementation។ វាអាចប្រើជាមួយ
            គម្រោងថ្មី និងគម្រោងដែលមានស្រាប់ ហើយគាំទ្រ coding assistants ជាច្រើន
            រួមទាំង Codex។
          </p>

          <h2>តម្រូវការ</h2>
          <ul>
            <li>Node.js 20.19.0 ឬថ្មីជាងនេះ។</li>
            <li>Project directory ថ្មី ឬដែលមានស្រាប់។</li>
            <li>AI coding assistant ដែល OpenSpec គាំទ្រ។</li>
          </ul>

          <h2>ដំឡើង និង initialize</h2>
          <p>ដំឡើង OpenSpec CLI ថ្មីបំផុតជា global៖</p>
          <pre>
            <code>npm install -g @fission-ai/openspec@latest</code>
          </pre>
          <p>បន្ទាប់មក initialize OpenSpec ពី project root៖</p>
          <pre>
            <code>{`cd your-project
openspec init`}</code>
          </pre>
          <p>
            Initializer អនុញ្ញាតឱ្យអ្នកជ្រើស AI tools និង workflow profile។
            សម្រាប់ Codex setup មិនត្រូវការ interactive ដោយប្រើ core profile៖
          </p>
          <pre>
            <code>openspec init --tools codex --profile core</code>
          </pre>

          <div className="doc__note">
            <strong>ពាក្យបញ្ជារត់នៅពីរកន្លែងខុសគ្នា៖</strong>{' '}
            <code>openspec ...</code> រត់នៅក្នុង terminal។{' '}
            <code>/opsx:...</code> រត់នៅក្នុង chat របស់ AI assistant ដែលគាំទ្រ។
            វាមិនមែនជា terminal commands ទេ។
          </div>

          <h2>Codex ប្រើ generated skills</h2>
          <p>
            Codex គឺជា skills-only integration របស់ OpenSpec។ Initialization
            បង្កើតឯកសារ <code>.codex/skills/openspec-*/SKILL.md</code> ជំនួសឱ្យ
            custom command files។ Invoke OpenSpec skill ដែលបានបង្កើតតាមឈ្មោះ
            នៅក្នុង Codex ឧទាហរណ៍៖
          </p>
          <pre>
            <code>{`$openspec-explore
$openspec-propose
$openspec-apply-change
$openspec-sync-specs
$openspec-archive-change`}</code>
          </pre>
          <p>
            Assistants ផ្សេងទៀតដែលមាន command adapters ជាទូទៅបង្ហាញ workflow
            ដូចគ្នាជា <code>/opsx:explore</code>, <code>/opsx:propose</code>,{' '}
            <code>/opsx:apply</code>, <code>/opsx:sync</code> និង{' '}
            <code>/opsx:archive</code>។
          </p>

          <h2>Core workflow</h2>
          <ol>
            <li>
              <strong>Explore៖</strong> ប្រើ <code>/opsx:explore</code> នៅពេល idea
              មិនទាន់ច្បាស់។ Assistant អាន project និងជួយរៀបចំ approach ដោយមិន
              បង្កើត implementation artifacts។
            </li>
            <li>
              <strong>Propose៖</strong> ប្រើ{' '}
              <code>/opsx:propose add-dark-mode</code> ឬពណ៌នាការផ្លាស់ប្តូរជា
              ភាសាធម្មតា។ OpenSpec បង្កើត proposal, delta specs, design និង task
              list។
            </li>
            <li>
              <strong>Review៖</strong> ពិនិត្យ generated artifact ទាំងអស់។ កែ
              scope, requirements, scenarios, technical decisions និងលំដាប់ tasks
              មុនពេលសរសេរកូដ។
            </li>
            <li>
              <strong>Apply៖</strong> ប្រើ <code>/opsx:apply</code> ដើម្បី implement
              tasks ដែលបានអនុម័ត និង update checkboxes។
            </li>
            <li>
              <strong>Sync៖</strong> <code>/opsx:sync</code> merge spec updates
              របស់ change ទៅ main specs។ ជាទូទៅវាត្រូវបានធ្វើដោយស្វ័យប្រវត្តិ។
            </li>
            <li>
              <strong>Archive៖</strong> ប្រើ <code>/opsx:archive</code> បន្ទាប់ពី
              implementation និង verification រួចរាល់។ OpenSpec update main specs
              ហើយផ្លាស់ទី change ទៅ archive។
            </li>
          </ol>

          <h2>អ្វីដែល OpenSpec បង្កើត</h2>
          <pre>
            <code>{`openspec/
├── specs/
│   └── <domain>/
│       └── spec.md
├── changes/
│   └── <change-name>/
│       ├── proposal.md
│       ├── design.md
│       ├── tasks.md
│       └── specs/
│           └── <domain>/
│               └── spec.md
└── config.yaml`}</code>
          </pre>
          <ul>
            <li>
              <code>specs/</code> ពណ៌នាឥរិយាបថបច្ចុប្បន្នរបស់ប្រព័ន្ធ និងជា
              source of truth។
            </li>
            <li>
              <code>changes/</code> មាន proposals កំពុងដំណើរការ និង delta
              specifications របស់វា។
            </li>
            <li>
              <code>proposal.md</code> កត់ត្រាមូលហេតុ scope និង approach។
            </li>
            <li>
              <code>design.md</code> កត់ត្រា technical solution និង architecture
              decisions។
            </li>
            <li>
              <code>tasks.md</code> គឺជា implementation checklist។
            </li>
            <li>
              <code>specs/</code> របស់ change ពណ៌នា requirements ដែលបានបន្ថែម
              កែប្រែ ឬលុប និង scenarios ជាក់លាក់។
            </li>
          </ul>

          <h2>ពិនិត្យ changes ពី terminal</h2>
          <pre>
            <code>{`openspec list
openspec show add-dark-mode
openspec validate add-dark-mode
openspec view`}</code>
          </pre>
          <ul>
            <li>
              <code>list</code> បង្ហាញ active changes។
            </li>
            <li>
              <code>show</code> បង្ហាញ change មួយ និង artifacts របស់វា។
            </li>
            <li>
              <code>validate</code> ពិនិត្យ change និង spec formatting។
            </li>
            <li>
              <code>view</code> បើក interactive OpenSpec dashboard។
            </li>
          </ul>

          <h2>បើក expanded workflow</h2>
          <p>
            <code>core</code> profile ដើមមាន explore, propose, apply, sync និង
            archive។ ដើម្បីបើក commands លម្អិតជាងនេះ ដូចជា new, continue,
            fast-forward, verify, bulk archive និង onboarding៖
          </p>
          <pre>
            <code>{`openspec config profile
openspec update`}</code>
          </pre>
          <p>
            Expanded workflow អាចបង្ហាញ <code>/opsx:new</code>,{' '}
            <code>/opsx:continue</code>, <code>/opsx:ff</code>,{' '}
            <code>/opsx:verify</code>, <code>/opsx:bulk-archive</code> និង{' '}
            <code>/opsx:onboard</code> អាស្រ័យលើ profile ដែលបានជ្រើស។
          </p>

          <h2>Update OpenSpec</h2>
          <pre>
            <code>{`npm install -g @fission-ai/openspec@latest
cd your-project
openspec update`}</code>
          </pre>
          <p>
            ការ update global package ផ្លាស់ប្តូរ CLI។ ការរត់{' '}
            <code>openspec update</code> ក្នុង project នីមួយៗ បង្កើត AI guidance,
            skills និង commands ដែលគាំទ្រឡើងវិញសម្រាប់ project នោះ។
          </p>

          <h2>ដោះស្រាយបញ្ហា</h2>
          <ul>
            <li>
              <strong>មិនមាន AI commands៖</strong> រត់{' '}
              <code>openspec update</code> នៅ project root ហើយ restart AI
              assistant ដើម្បីឱ្យវាផ្ទុក skills ឬ commands ដែលបានបង្កើតឡើងវិញ។
            </li>
            <li>
              <strong>Slash command មិនដំណើរការនៅ terminal៖</strong> វាយ{' '}
              <code>/opsx:...</code> នៅក្នុង AI chat មិនមែន shell ទេ។
            </li>
            <li>
              <strong>Codex មិនបង្ហាញ slash commands៖</strong> ពិនិត្យថា{' '}
              <code>.codex/skills/</code> មាន <code>openspec-*</code> skills
              ហើយ invoke skill ត្រឹមត្រូវតាមឈ្មោះ។
            </li>
            <li>
              <strong>Plan ផ្លាស់ប្តូរពេល implementation៖</strong> កែ proposal,
              design, specs ឬ tasks ហើយបន្ត។ OpenSpec artifacts ត្រូវបានរចនា
              ឱ្យអាចកែប្រែពេលអ្នករៀនព័ត៌មានថ្មី។
            </li>
          </ul>

          <h2>ទម្លាប់ការងារល្អ</h2>
          <ul>
            <li>រក្សា change មួយដែលមានគោលបំណងច្បាស់ក្នុង folder នីមួយៗ។</li>
            <li>ពិនិត្យ requirements និង scenarios មុនពេល apply code។</li>
            <li>Commit directory <code>openspec/</code> ទៅ version control។</li>
            <li>Validate change មុន implementation និងមុន archive។</li>
            <li>Archive តែបន្ទាប់ពី tests និង verification ចាំបាច់បានជោគជ័យ។</li>
          </ul>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a
                  href="https://github.com/Fission-AI/OpenSpec"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  OpenSpec នៅលើ GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Fission-AI/OpenSpec/blob/main/docs/getting-started.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Getting Started
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Fission-AI/OpenSpec/blob/main/docs/how-commands-work.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  How Commands Work
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Fission-AI/OpenSpec/blob/main/docs/supported-tools.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Supported Tools
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-8',
    slug: 'emil-kowalski-design-skills',
    title: {
      en: 'Emil Kowalski Skills - UI & Animation Guide',
      km: 'Emil Kowalski Skills - មគ្គុទេសក៍ UI និង Animation',
    },
    categoryId: 'design-guidance',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Emil Kowalski's skill collection gives AI coding agents practical
            design-engineering judgment for polished interfaces, purposeful
            motion, animation reviews, and Apple-inspired interactions. The
            skills help an agent decide what should animate, how it should feel,
            and when motion should be removed entirely.
          </p>

          <h2>Install the collection</h2>
          <p>Run the official installer from your project directory:</p>
          <pre>
            <code>{`cd your-project
npx skills@latest add emilkowalski/skills`}</code>
          </pre>
          <p>
            Follow the installer prompts to select the target coding agent and
            installation scope. Start a new agent session after installation if
            the newly added skills are not detected immediately.
          </p>

          <div className="doc__note">
            <strong>This installs agent instructions, not a UI library:</strong>{' '}
            it does not add React components or a runtime dependency to your
            application. The selected AI agent reads the installed{' '}
            <code>SKILL.md</code> files while working on your code.
          </div>

          <h2>Skills included</h2>
          <ul>
            <li>
              <strong><code>emil-design-eng</code>:</strong> the main skill for
              UI polish, component decisions, interaction details, and animation
              craft.
            </li>
            <li>
              <strong><code>review-animations</code>:</strong> strictly reviews
              existing animation and motion code, especially a focused change
              or diff. It reports findings and a verdict rather than building
              unrelated features.
            </li>
            <li>
              <strong><code>improve-animations</code>:</strong> surveys the whole
              codebase, prioritizes motion problems, and writes self-contained
              plans. Its audit phase is read-only for source code.
            </li>
            <li>
              <strong><code>find-animation-opportunities</code>:</strong> finds a
              small number of places where motion would genuinely improve
              feedback, continuity, or understanding. It deliberately rejects
              unnecessary animation and does not implement suggestions.
            </li>
            <li>
              <strong><code>animation-vocabulary</code>:</strong> translates a
              vague visual description into the correct motion term, such as
              stagger, rubber-banding, morph, or origin-aware animation.
            </li>
            <li>
              <strong><code>apple-design</code>:</strong> applies Apple's design
              principles to web interfaces, including direct manipulation,
              springs, momentum, interruptibility, typography, depth, and
              reduced motion.
            </li>
          </ul>

          <h2>Use the skills in Codex</h2>
          <p>
            Invoke a skill explicitly with <code>$skill-name</code>, followed by
            a concrete request and the part of the project to inspect. Examples:
          </p>
          <pre>
            <code>{`$emil-design-eng Review the interaction design of this modal.

$review-animations Review the animation changes in the current diff.

$improve-animations quick

$find-animation-opportunities Inspect the dashboard for useful motion.

$animation-vocabulary What is the effect called when a card resists and snaps back?

$apple-design Review this draggable sheet and improve its physical feel.`}</code>
          </pre>
          <p>
            Natural-language requests can also activate a matching skill in
            agents that support automatic skill discovery. Naming the skill
            explicitly is useful when you need predictable behavior.
          </p>

          <h2>Audit and improve a full project</h2>
          <p>
            Use <code>improve-animations</code> when you want a roadmap rather
            than an immediate rewrite:
          </p>
          <pre>
            <code>{`$improve-animations
$improve-animations quick
$improve-animations deep
$improve-animations performance
$improve-animations accessibility`}</code>
          </pre>
          <ul>
            <li>
              The bare invocation audits all motion categories using the normal
              effort level.
            </li>
            <li>
              <code>quick</code> focuses on high-traffic, high-severity problems.
            </li>
            <li>
              <code>deep</code> includes broader polish work and marketing pages.
            </li>
            <li>
              A focus such as <code>performance</code>,{' '}
              <code>accessibility</code>, or <code>easing</code> limits the audit
              to that category.
            </li>
          </ul>
          <p>
            The skill presents verified findings first. After you choose which
            findings matter, it writes detailed files under <code>plans/</code>{' '}
            or <code>animation-plans/</code>. It does not edit application source
            during this planning stage.
          </p>

          <h2>Create or execute a focused plan</h2>
          <pre>
            <code>{`$improve-animations plan add press feedback to all buttons
$improve-animations execute plans/001-fix-dropdown-easing.md
$improve-animations reconcile`}</code>
          </pre>
          <ul>
            <li>
              <code>plan &lt;request&gt;</code> skips the full audit and writes one
              implementation plan.
            </li>
            <li>
              <code>execute &lt;plan-file&gt;</code> implements an existing plan and
              reviews the resulting animation changes.
            </li>
            <li>
              <code>reconcile</code> checks existing plans against the current
              source and refreshes their status.
            </li>
          </ul>

          <h2>Review an existing change</h2>
          <p>
            Use <code>review-animations</code> for a specific implementation or
            diff instead of a whole-project planning exercise:
          </p>
          <pre>
            <code>{`$review-animations Review the dropdown and popover motion in this diff.

Check easing, duration, transform origin, interruptibility,
GPU-safe properties, reduced-motion support, and touch hover behavior.`}</code>
          </pre>
          <p>
            The result should include a Before/After/Why findings table,
            file-and-line evidence, and an explicit approval or blocking
            verdict.
          </p>

          <h2>Recommended workflow</h2>
          <ol>
            <li>
              Use <code>animation-vocabulary</code> if you cannot name the motion
              you want.
            </li>
            <li>
              Use <code>find-animation-opportunities</code> to identify a few
              worthwhile additions without over-animating the product.
            </li>
            <li>
              Use <code>improve-animations</code> to audit the current motion and
              create precise implementation plans.
            </li>
            <li>Review and select the plans with the highest product value.</li>
            <li>
              Execute one plan at a time, then run{' '}
              <code>review-animations</code> on the resulting diff.
            </li>
            <li>
              Test the final motion with reduced-motion enabled and on a real
              touch device when gestures are involved.
            </li>
          </ol>

          <h2>Good prompts produce better results</h2>
          <ul>
            <li>
              Name the surface: modal, drawer, onboarding flow, dashboard, or
              marketing section.
            </li>
            <li>
              Explain how often users trigger it and whether it is controlled by
              keyboard, mouse, or touch.
            </li>
            <li>
              State the product personality: crisp, calm, playful, physical, or
              restrained.
            </li>
            <li>
              Ask for exact file references, easing curves, durations, and
              verification steps.
            </li>
            <li>
              Do not request animation everywhere. Motion should support
              feedback, spatial continuity, state, explanation, or a rare moment
              of delight.
            </li>
          </ul>

          <h2>Update or remove</h2>
          <p>Run the installer again to obtain the latest repository version:</p>
          <pre>
            <code>npx skills@latest add emilkowalski/skills</code>
          </pre>
          <p>
            Before replacing or deleting an installed skill, check the path and
            scope selected during installation. Skill locations vary between
            coding agents and between project-level and personal installations.
          </p>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a
                  href="https://github.com/emilkowalski/skills"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Skills for Design Engineers on GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Main Design Engineering Skill
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/emilkowalski/skills/tree/main/skills/improve-animations"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Improve Animations Skill
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/emilkowalski/skills/tree/main/skills/review-animations"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Review Animations Skill
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Skill collection របស់ Emil Kowalski ផ្តល់ឱ្យ AI coding agents នូវ
            design-engineering judgment សម្រាប់ interface ដែលមានគុណភាពខ្ពស់,
            motion ដែលមានគោលបំណង, animation review និង interaction បែប Apple។
            Skills ទាំងនេះជួយ agent សម្រេចថាអ្វីគួរមាន animation, វាគួរមាន
            អារម្មណ៍បែបណា និងពេលណាគួរដក motion ចេញទាំងស្រុង។
          </p>

          <h2>ដំឡើង skill collection</h2>
          <p>រត់ official installer ពី project directory របស់អ្នក៖</p>
          <pre>
            <code>{`cd your-project
npx skills@latest add emilkowalski/skills`}</code>
          </pre>
          <p>
            អនុវត្តតាម installer prompts ដើម្បីជ្រើស coding agent និង installation
            scope។ ចាប់ផ្តើម agent session ថ្មីបន្ទាប់ពីដំឡើង ប្រសិនបើ skills
            ថ្មីមិនត្រូវបានរកឃើញភ្លាមៗ។
          </p>

          <div className="doc__note">
            <strong>វាដំឡើង agent instructions មិនមែន UI library ទេ៖</strong>{' '}
            វាមិនបន្ថែម React components ឬ runtime dependency ទៅ application
            របស់អ្នកទេ។ AI agent ដែលបានជ្រើស អានឯកសារ <code>SKILL.md</code>{' '}
            ដែលបានដំឡើងពេលវាធ្វើការលើកូដ។
          </div>

          <h2>Skills ដែលមាន</h2>
          <ul>
            <li>
              <strong><code>emil-design-eng</code>៖</strong> main skill សម្រាប់ UI
              polish, component decisions, interaction details និង animation
              craft។
            </li>
            <li>
              <strong><code>review-animations</code>៖</strong> review animation និង
              motion code ដែលមានស្រាប់យ៉ាងតឹងរឹង ជាពិសេស change ឬ diff មួយ។ វា
              report findings និង verdict ដោយមិនបង្កើត features ដែលមិនពាក់ព័ន្ធ។
            </li>
            <li>
              <strong><code>improve-animations</code>៖</strong> survey codebase
              ទាំងមូល, prioritize motion problems និងសរសេរ self-contained plans។
              Audit phase របស់វា read-only ចំពោះ source code។
            </li>
            <li>
              <strong><code>find-animation-opportunities</code>៖</strong> ស្វែងរក
              កន្លែងមួយចំនួនតូចដែល motion ពិតជាអាចកែលម្អ feedback, continuity ឬ
              understanding។ វាបដិសេធ animation ដែលមិនចាំបាច់ និងមិន implement
              suggestions ទេ។
            </li>
            <li>
              <strong><code>animation-vocabulary</code>៖</strong> បម្លែងការពណ៌នា
              visual មិនច្បាស់ទៅជា motion term ត្រឹមត្រូវ ដូចជា stagger,
              rubber-banding, morph ឬ origin-aware animation។
            </li>
            <li>
              <strong><code>apple-design</code>៖</strong> ប្រើ design principles
              របស់ Apple លើ web interfaces រួមមាន direct manipulation, springs,
              momentum, interruptibility, typography, depth និង reduced motion។
            </li>
          </ul>

          <h2>ប្រើ skills នៅក្នុង Codex</h2>
          <p>
            Invoke skill ដោយផ្ទាល់ជាមួយ <code>$skill-name</code> រួចបន្ថែម request
            ច្បាស់លាស់ និងផ្នែក project ដែលត្រូវពិនិត្យ។ ឧទាហរណ៍៖
          </p>
          <pre>
            <code>{`$emil-design-eng Review the interaction design of this modal.

$review-animations Review the animation changes in the current diff.

$improve-animations quick

$find-animation-opportunities Inspect the dashboard for useful motion.

$animation-vocabulary What is the effect called when a card resists and snaps back?

$apple-design Review this draggable sheet and improve its physical feel.`}</code>
          </pre>
          <p>
            Natural-language requests ក៏អាច activate skill ដែលសមស្របក្នុង agent
            ដែលគាំទ្រ automatic skill discovery។ ការបញ្ជាក់ឈ្មោះ skill ដោយផ្ទាល់
            មានប្រយោជន៍នៅពេលអ្នកចង់បាន behavior ដែលអាចទស្សន៍ទាយបាន។
          </p>

          <h2>Audit និងកែលម្អ project ទាំងមូល</h2>
          <p>
            ប្រើ <code>improve-animations</code> នៅពេលអ្នកចង់បាន roadmap ជំនួសឱ្យ
            immediate rewrite៖
          </p>
          <pre>
            <code>{`$improve-animations
$improve-animations quick
$improve-animations deep
$improve-animations performance
$improve-animations accessibility`}</code>
          </pre>
          <ul>
            <li>Bare invocation audit motion categories ទាំងអស់ដោយ normal effort។</li>
            <li>
              <code>quick</code> ផ្តោតលើ high-traffic និង high-severity problems។
            </li>
            <li>
              <code>deep</code> រួមបញ្ចូល polish work ទូលំទូលាយ និង marketing pages។
            </li>
            <li>
              Focus ដូចជា <code>performance</code>, <code>accessibility</code> ឬ{' '}
              <code>easing</code> កំណត់ audit ត្រឹម category នោះ។
            </li>
          </ul>
          <p>
            Skill បង្ហាញ verified findings ជាមុន។ បន្ទាប់ពីអ្នកជ្រើស findings
            ដែលសំខាន់ វាសរសេរ detailed files នៅក្នុង <code>plans/</code> ឬ{' '}
            <code>animation-plans/</code>។ វាមិនកែ application source ក្នុង
            planning stage នេះទេ។
          </p>

          <h2>បង្កើត ឬ execute focused plan</h2>
          <pre>
            <code>{`$improve-animations plan add press feedback to all buttons
$improve-animations execute plans/001-fix-dropdown-easing.md
$improve-animations reconcile`}</code>
          </pre>
          <ul>
            <li>
              <code>plan &lt;request&gt;</code> រំលង full audit ហើយសរសេរ implementation
              plan មួយ។
            </li>
            <li>
              <code>execute &lt;plan-file&gt;</code> implement plan ដែលមានស្រាប់ ហើយ
              review animation changes ដែលទទួលបាន។
            </li>
            <li>
              <code>reconcile</code> ពិនិត្យ plans ដែលមានស្រាប់ជាមួយ current source
              និង refresh status របស់វា។
            </li>
          </ul>

          <h2>Review change ដែលមានស្រាប់</h2>
          <p>
            ប្រើ <code>review-animations</code> សម្រាប់ implementation ឬ diff
            ជាក់លាក់ ជំនួសឱ្យ whole-project planning៖
          </p>
          <pre>
            <code>{`$review-animations Review the dropdown and popover motion in this diff.

Check easing, duration, transform origin, interruptibility,
GPU-safe properties, reduced-motion support, and touch hover behavior.`}</code>
          </pre>
          <p>
            លទ្ធផលគួរមាន Before/After/Why findings table, file-and-line evidence
            និង approval ឬ blocking verdict ច្បាស់លាស់។
          </p>

          <h2>Workflow ដែលបានណែនាំ</h2>
          <ol>
            <li>
              ប្រើ <code>animation-vocabulary</code> ប្រសិនបើអ្នកមិនស្គាល់ឈ្មោះ
              motion ដែលអ្នកចង់បាន។
            </li>
            <li>
              ប្រើ <code>find-animation-opportunities</code> ដើម្បីរក additions
              មានប្រយោជន៍មួយចំនួនតូច ដោយមិន over-animate product។
            </li>
            <li>
              ប្រើ <code>improve-animations</code> ដើម្បី audit motion បច្ចុប្បន្ន
              និងបង្កើត implementation plans ច្បាស់លាស់។
            </li>
            <li>Review ហើយជ្រើស plans ដែលមាន product value ខ្ពស់បំផុត។</li>
            <li>
              Execute plan ម្តងមួយ បន្ទាប់មករត់{' '}
              <code>review-animations</code> លើ diff ដែលទទួលបាន។
            </li>
            <li>
              Test motion ចុងក្រោយដោយបើក reduced-motion និងលើ touch device ពិត
              ប្រសិនបើមាន gestures។
            </li>
          </ol>

          <h2>Prompt ល្អផ្តល់លទ្ធផលកាន់តែប្រសើរ</h2>
          <ul>
            <li>
              បញ្ជាក់ surface៖ modal, drawer, onboarding flow, dashboard ឬ
              marketing section។
            </li>
            <li>
              ពន្យល់ថាអ្នកប្រើ trigger វាញឹកញាប់ប៉ុណ្ណា និងវាគ្រប់គ្រងដោយ keyboard,
              mouse ឬ touch។
            </li>
            <li>
              បញ្ជាក់ product personality៖ crisp, calm, playful, physical ឬ
              restrained។
            </li>
            <li>
              ស្នើសុំ exact file references, easing curves, durations និង
              verification steps។
            </li>
            <li>
              កុំស្នើ animation គ្រប់កន្លែង។ Motion គួរគាំទ្រ feedback, spatial
              continuity, state, explanation ឬ rare moment of delight។
            </li>
          </ul>

          <h2>Update ឬ remove</h2>
          <p>រត់ installer ម្តងទៀតដើម្បីទទួល repository version ថ្មីបំផុត៖</p>
          <pre>
            <code>npx skills@latest add emilkowalski/skills</code>
          </pre>
          <p>
            មុន replace ឬ delete installed skill សូមពិនិត្យ path និង scope ដែលបាន
            ជ្រើសពេល installation។ Skill locations ខុសគ្នាតាម coding agents និង
            project-level ឬ personal installation។
          </p>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a
                  href="https://github.com/emilkowalski/skills"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Skills for Design Engineers នៅលើ GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Main Design Engineering Skill
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/emilkowalski/skills/tree/main/skills/improve-animations"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Improve Animations Skill
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/emilkowalski/skills/tree/main/skills/review-animations"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Review Animations Skill
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-9',
    slug: 'reicon-icon-library-guide',
    title: {
      en: 'Reicon - SVG Icon Library Guide',
      km: 'Reicon - មគ្គុទេសក៍ SVG Icon Library',
    },
    categoryId: 'icons',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Reicon is a free, open-source SVG icon library with more than 2,700
            icons built on a 24×24 grid. Every icon is available in Outline and
            Filled weights, with dedicated packages for React, React Native,
            Vue, Svelte, Flutter, vanilla JavaScript, and AI agents through an
            MCP server.
          </p>

          <div className="doc__note">
            <strong>Do not confuse the products:</strong> Reicon from{' '}
            <code>reicon.dev</code> is an SVG icon library. It is unrelated to
            the Windows desktop icon restoration utility named ReIcon.
          </div>

          <h2>Browse and choose an icon</h2>
          <ol>
            <li>
              Open the <a href="https://reicon.dev/icons" target="_blank" rel="noopener noreferrer">Reicon icon browser</a>.
            </li>
            <li>Search by action, object, category, or related keyword.</li>
            <li>Choose Outline for normal UI or Filled for an active state.</li>
            <li>Copy the name or framework-specific snippet.</li>
          </ol>
          <p>
            Website and CDN names use kebab-case, while framework components use
            PascalCase:
          </p>
          <pre>
            <code>{`arrow-up-right  →  ArrowUpRight
shield-check   →  ShieldCheck
shopping-cart  →  ShoppingCart`}</code>
          </pre>

          <h2>React installation</h2>
          <pre>
            <code>npm install reicon-react</code>
          </pre>
          <p>Import only the icons used by the component:</p>
          <pre>
            <code>{`import { Heart, Home, ShieldCheck } from 'reicon-react';

export function Example() {
  return (
    <div>
      <Home size={24} color="currentColor" />
      <Heart size={28} weight="Filled" color="#e11d48" />
      <ShieldCheck size={32} strokeWidth={1.75} />
    </div>
  );
}`}</code>
          </pre>
          <p>
            React icons accept <code>size</code>, <code>color</code>,{' '}
            <code>secondaryColor</code>, <code>weight</code>,{' '}
            <code>strokeWidth</code>, and <code>className</code>. Additional SVG
            and ARIA attributes are forwarded to the rendered icon.
          </p>

          <h2>Direct imports</h2>
          <p>
            Named imports are tree-shakeable with modern bundlers. A direct
            import is also available when you want the most explicit module
            boundary:
          </p>
          <pre>
            <code>{`import Home from 'reicon-react/icons/Home';
import ShieldCheck from 'reicon-react/icons/ShieldCheck';`}</code>
          </pre>

          <h2>Outline and Filled states</h2>
          <pre>
            <code>{`function NavigationIcon({ active }: { active: boolean }) {
  return (
    <Home
      size={24}
      weight={active ? 'Filled' : 'Outline'}
      color="currentColor"
      aria-hidden="true"
    />
  );
}`}</code>
          </pre>
          <p>
            Outline is the default and uses a 1.5px stroke. Filled uses solid
            paths and is useful for selected navigation items, favorites, and
            emphasized states. Keep icon shape, size, and alignment consistent
            when switching weights.
          </p>

          <h2>Accessible icon buttons</h2>
          <p>
            Decorative icons should be hidden from assistive technology. When a
            button contains only an icon, give the button an accessible name:
          </p>
          <pre>
            <code>{`<button type="button" aria-label="Add to favorites">
  <Heart size={20} aria-hidden="true" focusable="false" />
</button>`}</code>
          </pre>
          <ul>
            <li>Put the action label on the button, link, or control.</li>
            <li>Use <code>aria-hidden="true"</code> for decorative icons.</li>
            <li>Do not communicate state using color or weight alone.</li>
            <li>Keep touch targets larger than the visible SVG.</li>
          </ul>

          <h2>Vue 3</h2>
          <pre>
            <code>npm install reicon-vue</code>
          </pre>
          <pre>
            <code>{`<script setup>
import { Heart, Home } from 'reicon-vue';
</script>

<template>
  <Home :size="24" weight="Outline" color="currentColor" />
  <Heart :size="24" weight="Filled" color="#e11d48" />
</template>`}</code>
          </pre>

          <h2>Svelte</h2>
          <pre>
            <code>npm install reicon-svelte</code>
          </pre>
          <pre>
            <code>{`<script>
  import { Heart, Home } from 'reicon-svelte';
</script>

<Home size={24} weight="Outline" color="currentColor" />
<Heart size={24} weight="Filled" color="#e11d48" />`}</code>
          </pre>

          <h2>React Native</h2>
          <pre>
            <code>npm install reicon-react-native react-native-svg</code>
          </pre>
          <pre>
            <code>{`import { Heart, ShieldCheck } from 'reicon-react-native';

<Heart size={24} weight="Filled" color="#e11d48" />
<ShieldCheck size={28} color="#16a34a" />`}</code>
          </pre>
          <p>
            React Native requires <code>react-native-svg</code>. The package also
            supports direct imports such as{' '}
            <code>reicon-react-native/icons/Heart</code>.
          </p>

          <h2>Flutter</h2>
          <pre>
            <code>flutter pub add reicon_flutter flutter_svg</code>
          </pre>
          <pre>
            <code>{`import 'package:reicon_flutter/reicon_flutter.dart';
import 'package:flutter_svg/flutter_svg.dart';

SvgPicture.string(
  reiconSvg(Reicon.outline.heart, size: 24),
)`}</code>
          </pre>

          <h2>Vanilla JavaScript</h2>
          <pre>
            <code>npm install reicon</code>
          </pre>
          <pre>
            <code>{`import { Home } from 'reicon';

const icon = Home({
  size: 24,
  color: 'currentColor',
  weight: 'Outline',
});

document.querySelector('#app')?.appendChild(icon);

// Server-side rendering or string output
const svgMarkup = Home.toSvg({ size: 32, color: '#d97757' });`}</code>
          </pre>

          <h2>HTML and CDN web component</h2>
          <p>No package manager or build step is required:</p>
          <pre>
            <code>{`<script src="https://unpkg.com/reicon/cdn/reicon.js"></script>

<re-icon
  icon="heart"
  weight="filled"
  size="24"
  color="#e11d48"
  decorative
></re-icon>`}</code>
          </pre>
          <p>
            The web component also supports attributes such as{' '}
            <code>secondary-color</code>, <code>stroke-width</code>,{' '}
            <code>rotate</code>, <code>flip</code>, <code>spin</code>,{' '}
            <code>loading="lazy"</code>, <code>label</code>, and gradients. Use
            lowercase <code>outline</code> or <code>filled</code> in HTML.
          </p>

          <h2>Connect Reicon to an AI agent</h2>
          <p>
            Reicon's MCP server lets a compatible AI agent search the bundled
            icon index, inspect SVG markup, list categories, and generate
            framework-specific snippets. Add this server to the agent's MCP
            configuration:
          </p>
          <pre>
            <code>{`{
  "mcpServers": {
    "reicon": {
      "command": "npx",
      "args": ["reicon-mcp"]
    }
  }
}`}</code>
          </pre>
          <p>It can also be used directly from a terminal:</p>
          <pre>
            <code>{`npx reicon-mcp search "shopping cart"
npx reicon-mcp view heart --weight Filled
npx reicon-mcp apply heart --framework react --size 32 --color "#ef4444"
npx reicon-mcp categories`}</code>
          </pre>

          <h2>Prompt an AI agent without MCP</h2>
          <p>
            Reicon publishes agent-friendly reference files. Give the assistant
            the framework, icon purpose, desired weight, size, and accessibility
            requirement:
          </p>
          <pre>
            <code>{`Read https://reicon.dev/llms.txt and use Reicon.
This project uses React. Find a suitable security icon,
install the correct package, import only that icon,
and add it to the button with an accessible label.`}</code>
          </pre>

          <h2>Common mistakes</h2>
          <ul>
            <li>
              <strong>Wrong package:</strong> use <code>reicon-react</code> for
              React, not the vanilla <code>reicon</code> package.
            </li>
            <li>
              <strong>Wrong capitalization:</strong> framework components use{' '}
              <code>ShieldCheck</code> and <code>weight="Filled"</code>; HTML uses{' '}
              <code>shield-check</code> and <code>weight="filled"</code>.
            </li>
            <li>
              <strong>Missing peer package:</strong> React Native needs{' '}
              <code>react-native-svg</code>.
            </li>
            <li>
              <strong>Inaccessible icon-only controls:</strong> add an accessible
              name to the surrounding control.
            </li>
            <li>
              <strong>Inconsistent visual language:</strong> use one icon family,
              a small size scale, and consistent weight rules throughout a
              product area.
            </li>
          </ul>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a href="https://reicon.dev/" target="_blank" rel="noopener noreferrer">
                  Reicon Website
                </a>
              </li>
              <li>
                <a href="https://reicon.dev/icons" target="_blank" rel="noopener noreferrer">
                  Browse Reicon Icons
                </a>
              </li>
              <li>
                <a href="https://reicon.dev/docs" target="_blank" rel="noopener noreferrer">
                  Reicon Documentation
                </a>
              </li>
              <li>
                <a href="https://reicon.dev/llms.txt" target="_blank" rel="noopener noreferrer">
                  AI Quick Reference
                </a>
              </li>
              <li>
                <a href="https://github.com/dqev/reicon" target="_blank" rel="noopener noreferrer">
                  Reicon on GitHub
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Reicon គឺជា SVG icon library ឥតគិតថ្លៃ និង open-source ដែលមាន icons
            ច្រើនជាង 2,700 បង្កើតលើ grid 24×24។ Icon នីមួយៗមាន Outline និង Filled
            weights ព្រមទាំង packages សម្រាប់ React, React Native, Vue, Svelte,
            Flutter, vanilla JavaScript និង AI agents តាម MCP server។
          </p>

          <div className="doc__note">
            <strong>កុំច្រឡំ products៖</strong> Reicon ពី{' '}
            <code>reicon.dev</code> គឺជា SVG icon library។ វាមិនទាក់ទងនឹង Windows
            desktop icon restoration utility ដែលមានឈ្មោះ ReIcon ទេ។
          </div>

          <h2>Browse និងជ្រើស icon</h2>
          <ol>
            <li>
              បើក <a href="https://reicon.dev/icons" target="_blank" rel="noopener noreferrer">Reicon icon browser</a>។
            </li>
            <li>Search តាម action, object, category ឬ related keyword។</li>
            <li>ជ្រើស Outline សម្រាប់ UI ធម្មតា ឬ Filled សម្រាប់ active state។</li>
            <li>Copy ឈ្មោះ ឬ framework-specific snippet។</li>
          </ol>
          <p>
            Website និង CDN names ប្រើ kebab-case ខណៈ framework components ប្រើ
            PascalCase៖
          </p>
          <pre>
            <code>{`arrow-up-right  →  ArrowUpRight
shield-check   →  ShieldCheck
shopping-cart  →  ShoppingCart`}</code>
          </pre>

          <h2>ដំឡើងសម្រាប់ React</h2>
          <pre>
            <code>npm install reicon-react</code>
          </pre>
          <p>Import តែ icons ដែល component ប្រើ៖</p>
          <pre>
            <code>{`import { Heart, Home, ShieldCheck } from 'reicon-react';

export function Example() {
  return (
    <div>
      <Home size={24} color="currentColor" />
      <Heart size={28} weight="Filled" color="#e11d48" />
      <ShieldCheck size={32} strokeWidth={1.75} />
    </div>
  );
}`}</code>
          </pre>
          <p>
            React icons ទទួល <code>size</code>, <code>color</code>,{' '}
            <code>secondaryColor</code>, <code>weight</code>,{' '}
            <code>strokeWidth</code> និង <code>className</code>។ SVG និង ARIA
            attributes បន្ថែមត្រូវបាន forward ទៅ icon ដែល render។
          </p>

          <h2>Direct imports</h2>
          <p>
            Named imports មាន tree-shaking ជាមួយ modern bundlers។ Direct import
            ក៏មានផងដែរ នៅពេលអ្នកចង់កំណត់ module boundary ឱ្យច្បាស់បំផុត៖
          </p>
          <pre>
            <code>{`import Home from 'reicon-react/icons/Home';
import ShieldCheck from 'reicon-react/icons/ShieldCheck';`}</code>
          </pre>

          <h2>Outline និង Filled states</h2>
          <pre>
            <code>{`function NavigationIcon({ active }: { active: boolean }) {
  return (
    <Home
      size={24}
      weight={active ? 'Filled' : 'Outline'}
      color="currentColor"
      aria-hidden="true"
    />
  );
}`}</code>
          </pre>
          <p>
            Outline គឺជា default និងប្រើ stroke 1.5px។ Filled ប្រើ solid paths
            ហើយសមស្របសម្រាប់ selected navigation, favorites និង emphasized
            states។ រក្សា icon shape, size និង alignment ឱ្យដូចគ្នាពេលប្តូរ weight។
          </p>

          <h2>Accessible icon buttons</h2>
          <p>
            Decorative icons គួរលាក់ពី assistive technology។ នៅពេល button មានតែ
            icon សូមផ្តល់ accessible name ទៅ button៖
          </p>
          <pre>
            <code>{`<button type="button" aria-label="Add to favorites">
  <Heart size={20} aria-hidden="true" focusable="false" />
</button>`}</code>
          </pre>
          <ul>
            <li>ដាក់ action label លើ button, link ឬ control។</li>
            <li>ប្រើ <code>aria-hidden="true"</code> សម្រាប់ decorative icons។</li>
            <li>កុំបង្ហាញ state ដោយ color ឬ weight តែមួយមុខ។</li>
            <li>រក្សា touch target ឱ្យធំជាង SVG ដែលមើលឃើញ។</li>
          </ul>

          <h2>Vue 3</h2>
          <pre>
            <code>npm install reicon-vue</code>
          </pre>
          <pre>
            <code>{`<script setup>
import { Heart, Home } from 'reicon-vue';
</script>

<template>
  <Home :size="24" weight="Outline" color="currentColor" />
  <Heart :size="24" weight="Filled" color="#e11d48" />
</template>`}</code>
          </pre>

          <h2>Svelte</h2>
          <pre>
            <code>npm install reicon-svelte</code>
          </pre>
          <pre>
            <code>{`<script>
  import { Heart, Home } from 'reicon-svelte';
</script>

<Home size={24} weight="Outline" color="currentColor" />
<Heart size={24} weight="Filled" color="#e11d48" />`}</code>
          </pre>

          <h2>React Native</h2>
          <pre>
            <code>npm install reicon-react-native react-native-svg</code>
          </pre>
          <pre>
            <code>{`import { Heart, ShieldCheck } from 'reicon-react-native';

<Heart size={24} weight="Filled" color="#e11d48" />
<ShieldCheck size={28} color="#16a34a" />`}</code>
          </pre>
          <p>
            React Native ត្រូវការ <code>react-native-svg</code>។ Package ក៏គាំទ្រ
            direct import ដូចជា <code>reicon-react-native/icons/Heart</code>។
          </p>

          <h2>Flutter</h2>
          <pre>
            <code>flutter pub add reicon_flutter flutter_svg</code>
          </pre>
          <pre>
            <code>{`import 'package:reicon_flutter/reicon_flutter.dart';
import 'package:flutter_svg/flutter_svg.dart';

SvgPicture.string(
  reiconSvg(Reicon.outline.heart, size: 24),
)`}</code>
          </pre>

          <h2>Vanilla JavaScript</h2>
          <pre>
            <code>npm install reicon</code>
          </pre>
          <pre>
            <code>{`import { Home } from 'reicon';

const icon = Home({
  size: 24,
  color: 'currentColor',
  weight: 'Outline',
});

document.querySelector('#app')?.appendChild(icon);

// Server-side rendering ឬ string output
const svgMarkup = Home.toSvg({ size: 32, color: '#d97757' });`}</code>
          </pre>

          <h2>HTML និង CDN web component</h2>
          <p>មិនត្រូវការ package manager ឬ build step ទេ៖</p>
          <pre>
            <code>{`<script src="https://unpkg.com/reicon/cdn/reicon.js"></script>

<re-icon
  icon="heart"
  weight="filled"
  size="24"
  color="#e11d48"
  decorative
></re-icon>`}</code>
          </pre>
          <p>
            Web component ក៏គាំទ្រ attributes ដូចជា{' '}
            <code>secondary-color</code>, <code>stroke-width</code>,{' '}
            <code>rotate</code>, <code>flip</code>, <code>spin</code>,{' '}
            <code>loading="lazy"</code>, <code>label</code> និង gradients។ ប្រើ
            lowercase <code>outline</code> ឬ <code>filled</code> ក្នុង HTML។
          </p>

          <h2>ភ្ជាប់ Reicon ទៅ AI agent</h2>
          <p>
            MCP server របស់ Reicon អនុញ្ញាតឱ្យ AI agent ដែលគាំទ្រ search bundled
            icon index, inspect SVG markup, list categories និងបង្កើត
            framework-specific snippets។ បន្ថែម server នេះទៅ MCP configuration
            របស់ agent៖
          </p>
          <pre>
            <code>{`{
  "mcpServers": {
    "reicon": {
      "command": "npx",
      "args": ["reicon-mcp"]
    }
  }
}`}</code>
          </pre>
          <p>វាក៏អាចប្រើដោយផ្ទាល់ពី terminal៖</p>
          <pre>
            <code>{`npx reicon-mcp search "shopping cart"
npx reicon-mcp view heart --weight Filled
npx reicon-mcp apply heart --framework react --size 32 --color "#ef4444"
npx reicon-mcp categories`}</code>
          </pre>

          <h2>Prompt AI agent ដោយមិនប្រើ MCP</h2>
          <p>
            Reicon ផ្តល់ agent-friendly reference files។ ប្រាប់ assistant អំពី
            framework, icon purpose, weight, size និង accessibility requirement៖
          </p>
          <pre>
            <code>{`Read https://reicon.dev/llms.txt and use Reicon.
This project uses React. Find a suitable security icon,
install the correct package, import only that icon,
and add it to the button with an accessible label.`}</code>
          </pre>

          <h2>កំហុសទូទៅ</h2>
          <ul>
            <li>
              <strong>Package ខុស៖</strong> ប្រើ <code>reicon-react</code> សម្រាប់
              React មិនមែន vanilla <code>reicon</code> package ទេ។
            </li>
            <li>
              <strong>Capitalization ខុស៖</strong> framework components ប្រើ{' '}
              <code>ShieldCheck</code> និង <code>weight="Filled"</code>; HTML ប្រើ{' '}
              <code>shield-check</code> និង <code>weight="filled"</code>។
            </li>
            <li>
              <strong>ខ្វះ peer package៖</strong> React Native ត្រូវការ{' '}
              <code>react-native-svg</code>។
            </li>
            <li>
              <strong>Icon-only controls មិន accessible៖</strong> បន្ថែម accessible
              name ទៅ control ខាងក្រៅ។
            </li>
            <li>
              <strong>Visual language មិន consistent៖</strong> ប្រើ icon family
              មួយ, size scale តូច និង weight rules ដូចគ្នាក្នុង product area។
            </li>
          </ul>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a href="https://reicon.dev/" target="_blank" rel="noopener noreferrer">
                  Reicon Website
                </a>
              </li>
              <li>
                <a href="https://reicon.dev/icons" target="_blank" rel="noopener noreferrer">
                  Browse Reicon Icons
                </a>
              </li>
              <li>
                <a href="https://reicon.dev/docs" target="_blank" rel="noopener noreferrer">
                  Reicon Documentation
                </a>
              </li>
              <li>
                <a href="https://reicon.dev/llms.txt" target="_blank" rel="noopener noreferrer">
                  AI Quick Reference
                </a>
              </li>
              <li>
                <a href="https://github.com/dqev/reicon" target="_blank" rel="noopener noreferrer">
                  Reicon នៅលើ GitHub
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-10',
    slug: 'riverpod-providers-guide',
    title: {
      en: 'Riverpod 3 - Providers Guide',
      km: 'Riverpod 3 - មគ្គុទេសក៍ Providers',
    },
    categoryId: 'flutter-development',
    body: {
      en: (
        <>
          <p className="doc__lede">
            Providers are Riverpod's central feature. A provider behaves like a
            memoized function: it creates a value when first used, caches that
            value for consumers with the same parameters, tracks dependencies,
            and can automatically rebuild or dispose its state when needed.
          </p>

          <h2>Install Riverpod</h2>
          <p>For a Flutter application without code generation:</p>
          <pre>
            <code>flutter pub add flutter_riverpod</code>
          </pre>
          <p>
            Wrap the application in <code>ProviderScope</code>. This creates the
            container that stores provider state:
          </p>
          <pre>
            <code>{`import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

void main() {
  runApp(
    const ProviderScope(
      child: MyApp(),
    ),
  );
}`}</code>
          </pre>

          <h2>Think about the returned value</h2>
          <p>
            Riverpod has six main provider variants. Choose based on what the
            provider returns and whether the UI needs public methods that modify
            its state:
          </p>
          <ul>
            <li>
              <strong><code>Provider</code>:</strong> synchronous, externally
              unmodifiable value.
            </li>
            <li>
              <strong><code>FutureProvider</code>:</strong> asynchronous,
              externally unmodifiable value.
            </li>
            <li>
              <strong><code>StreamProvider</code>:</strong> stream of externally
              unmodifiable values.
            </li>
            <li>
              <strong><code>NotifierProvider</code>:</strong> synchronous state
              with public mutation methods.
            </li>
            <li>
              <strong><code>AsyncNotifierProvider</code>:</strong> asynchronous
              state with public mutation methods.
            </li>
            <li>
              <strong><code>StreamNotifierProvider</code>:</strong> stream state
              with public mutation methods.
            </li>
          </ul>
          <div className="doc__note">
            <strong>Practical rule:</strong> start with the value you need to
            return - plain value, Future, or Stream. Use a Notifier variant only
            when consumers need methods that change the provider's state.
          </div>

          <h2>Create a simple provider</h2>
          <p>Providers are immutable, top-level declarations:</p>
          <pre>
            <code>{`final appNameProvider = Provider<String>((ref) {
  return 'Riverpod Store';
});`}</code>
          </pre>
          <p>
            Declaring a provider globally is safe. The declaration is a
            description of state, similar to declaring a function; the actual
            state belongs to a <code>ProviderContainer</code> created by{' '}
            <code>ProviderScope</code>.
          </p>

          <h2>Watch a provider in the UI</h2>
          <p>
            Use <code>ConsumerWidget</code> to obtain a{' '}
            <code>WidgetRef</code>. <code>ref.watch</code> subscribes to the
            provider and rebuilds the widget when its value changes:
          </p>
          <pre>
            <code>{`class HomePage extends ConsumerWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final appName = ref.watch(appNameProvider);

    return Scaffold(
      appBar: AppBar(title: Text(appName)),
      body: const Center(child: Text('Welcome')),
    );
  }
}`}</code>
          </pre>
          <p>
            If only a small subtree needs provider access, keep the surrounding
            widget unchanged and wrap that subtree in <code>Consumer</code>.
            Use <code>ConsumerStatefulWidget</code> when local Flutter lifecycle
            state is also required.
          </p>

          <h2>Create modifiable state with Notifier</h2>
          <pre>
            <code>{`final counterProvider = NotifierProvider<Counter, int>(Counter.new);

class Counter extends Notifier<int> {
  @override
  int build() => 0;

  void increment() => state++;
  void decrement() => state--;
  void reset() => state = 0;
}`}</code>
          </pre>
          <p>Watch the value and call mutation methods through the notifier:</p>
          <pre>
            <code>{`class CounterPage extends ConsumerWidget {
  const CounterPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final count = ref.watch(counterProvider);

    return Scaffold(
      body: Center(child: Text('Count: $count')),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          ref.read(counterProvider.notifier).increment();
        },
        child: const Icon(Icons.add),
      ),
    );
  }
}`}</code>
          </pre>
          <div className="doc__note">
            Put initialization in <code>build()</code>, not in a Notifier
            constructor. The notifier's <code>ref</code> and related properties
            are not ready inside its constructor.
          </div>

          <h2>Load asynchronous data</h2>
          <p>
            A <code>FutureProvider</code> exposes an <code>AsyncValue</code>, which
            represents loading, data, and error states:
          </p>
          <pre>
            <code>{`final userNameProvider = FutureProvider<String>((ref) async {
  await Future<void>.delayed(const Duration(milliseconds: 500));
  return 'Ada Lovelace';
});

class ProfileName extends ConsumerWidget {
  const ProfileName({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final userName = ref.watch(userNameProvider);

    return userName.when(
      loading: () => const CircularProgressIndicator(),
      error: (error, stackTrace) => Text(error.toString()),
      data: (name) => Text(name),
    );
  }
}`}</code>
          </pre>
          <p>
            Riverpod caches the Future, shares it between consumers, converts
            thrown errors into <code>AsyncError</code>, and removes the need for
            a separate <code>FutureBuilder</code>.
          </p>

          <h2>Compose providers with ref.watch</h2>
          <p>
            Providers can watch other providers. Riverpod records the dependency
            and recomputes only the affected values:
          </p>
          <pre>
            <code>{`final doubledCounterProvider = Provider<int>((ref) {
  final count = ref.watch(counterProvider);
  return count * 2;
});`}</code>
          </pre>

          <h2>watch, read, listen, invalidate, and refresh</h2>
          <ul>
            <li>
              <strong><code>ref.watch(provider)</code>:</strong> declaratively
              subscribes and rebuilds when the value changes. This is the
              default choice inside build methods and providers.
            </li>
            <li>
              <strong><code>ref.read(provider)</code>:</strong> obtains the current
              value once. Use it inside callbacks such as button presses and for
              calling Notifier methods.
            </li>
            <li>
              <strong><code>ref.listen(provider, callback)</code>:</strong> performs
              a side effect when state changes, such as navigation, logging, or
              showing a SnackBar.
            </li>
            <li>
              <strong><code>ref.invalidate(provider)</code>:</strong> discards the
              current state so it is recreated when next read.
            </li>
            <li>
              <strong><code>ref.refresh(provider)</code>:</strong> invalidates and
              immediately reads the new state.
            </li>
          </ul>
          <pre>
            <code>{`ref.listen<int>(counterProvider, (previous, next) {
  if (next == 10) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('You reached ten')),
    );
  }
});

// In user interaction callbacks:
ref.invalidate(userNameProvider);
final newValue = ref.refresh(userNameProvider);`}</code>
          </pre>
          <p>
            Do not replace <code>watch</code> with <code>read</code> merely to
            avoid rebuilds. If a widget needs only part of a value, use{' '}
            <code>select</code>:
          </p>
          <pre>
            <code>{`final isEven = ref.watch(
  counterProvider.select((count) => count.isEven),
);`}</code>
          </pre>

          <h2>Pass parameters with family</h2>
          <p>
            A family creates one cached provider state per parameter
            combination. Automatic disposal is recommended so unused parameter
            combinations do not remain cached:
          </p>
          <pre>
            <code>{`final greetingProvider =
    Provider.autoDispose.family<String, String>((ref, name) {
  return 'Hello, $name';
});

final greeting = ref.watch(greetingProvider('Sokha'));`}</code>
          </pre>
          <p>
            Family parameters act as cache keys and therefore need stable{' '}
            <code>==</code> and <code>hashCode</code> implementations. Primitive
            values, immutable records, and immutable value classes work well.
          </p>

          <h2>Automatic disposal and cleanup</h2>
          <p>
            Automatic disposal releases a provider's resources after it has no
            listeners. Register cleanup with <code>ref.onDispose</code>:
          </p>
          <pre>
            <code>{`final clockProvider = StreamProvider.autoDispose<DateTime>((ref) {
  final controller = StreamController<DateTime>();
  final timer = Timer.periodic(
    const Duration(seconds: 1),
    (_) => controller.add(DateTime.now()),
  );

  ref.onDispose(() {
    timer.cancel();
    controller.close();
  });

  return controller.stream;
});`}</code>
          </pre>
          <p>
            Clean up timers, stream controllers, sockets, and request
            cancellation tokens. Recomputed provider state is always disposed,
            independently of the automatic-disposal setting.
          </p>

          <h2>Optional code generation</h2>
          <p>
            Code generation is optional. It reduces provider-type and family
            boilerplate, but adds a build step:
          </p>
          <pre>
            <code>{`flutter pub add flutter_riverpod
flutter pub add riverpod_annotation
flutter pub add dev:riverpod_generator
flutter pub add dev:build_runner

dart run build_runner watch -d`}</code>
          </pre>
          <pre>
            <code>{`import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'providers.g.dart';

@riverpod
String appName(Ref ref) => 'Riverpod Store';

@riverpod
Future<String> greeting(Ref ref, String name) async {
  return 'Hello, $name';
}

@riverpod
class GeneratedCounter extends _$GeneratedCounter {
  @override
  int build() => 0;

  void increment() => state++;
}`}</code>
          </pre>
          <p>
            The generated names are <code>appNameProvider</code>,{' '}
            <code>greetingProvider</code>, and{' '}
            <code>generatedCounterProvider</code>. Generated providers use
            automatic disposal by default. Add{' '}
            <code>@Riverpod(keepAlive: true)</code> when a generated provider
            must remain alive without listeners.
          </p>

          <h2>Testing and overrides</h2>
          <p>
            Provider declarations are immutable, but each container can override
            them. This makes tests and environment-specific implementations
            straightforward:
          </p>
          <pre>
            <code>{`await tester.pumpWidget(
  ProviderScope(
    overrides: [
      userNameProvider.overrideWith((ref) async => 'Test User'),
    ],
    child: const MyApp(),
  ),
);`}</code>
          </pre>

          <h2>Common mistakes</h2>
          <ul>
            <li>Forgetting <code>ProviderScope</code> above the application.</li>
            <li>Declaring providers inside widgets, classes, or functions.</li>
            <li>
              Calling a Notifier method through the value instead of{' '}
              <code>provider.notifier</code>.
            </li>
            <li>Putting Notifier initialization in its constructor.</li>
            <li>Using <code>ref.read</code> to suppress required UI updates.</li>
            <li>
              Keeping parameterized provider states alive indefinitely without a
              clear reason.
            </li>
            <li>Using mutable family parameters with unstable equality.</li>
            <li>
              Ignoring loading and error branches from an{' '}
              <code>AsyncValue</code>.
            </li>
          </ul>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/providers" target="_blank" rel="noopener noreferrer">
                  Official Providers Concept
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/introduction/getting_started" target="_blank" rel="noopener noreferrer">
                  Riverpod Getting Started
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/consumers" target="_blank" rel="noopener noreferrer">
                  Consumers
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/refs" target="_blank" rel="noopener noreferrer">
                  Refs
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/auto_dispose" target="_blank" rel="noopener noreferrer">
                  Automatic Disposal
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/family" target="_blank" rel="noopener noreferrer">
                  Families
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Providers គឺជា feature ស្នូលរបស់ Riverpod។ Provider មាន behavior
            ដូច memoized function៖ វាបង្កើត value ពេលប្រើលើកដំបូង, cache value
            នោះសម្រាប់ consumers ដែលមាន parameters ដូចគ្នា, track dependencies
            និងអាច rebuild ឬ dispose state ដោយស្វ័យប្រវត្តិពេលចាំបាច់។
          </p>

          <h2>ដំឡើង Riverpod</h2>
          <p>សម្រាប់ Flutter application ដោយមិនប្រើ code generation៖</p>
          <pre>
            <code>flutter pub add flutter_riverpod</code>
          </pre>
          <p>
            Wrap application ជាមួយ <code>ProviderScope</code>។ វាបង្កើត container
            ដែលរក្សាទុក provider state៖
          </p>
          <pre>
            <code>{`import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

void main() {
  runApp(
    const ProviderScope(
      child: MyApp(),
    ),
  );
}`}</code>
          </pre>

          <h2>គិតអំពី value ដែលត្រូវ return</h2>
          <p>
            Riverpod មាន provider variants សំខាន់ 6។ ជ្រើសតាមអ្វីដែល provider
            return និងថាតើ UI ត្រូវការ public methods ដើម្បីកែ state ឬអត់៖
          </p>
          <ul>
            <li>
              <strong><code>Provider</code>៖</strong> synchronous value ដែល
              externally unmodifiable។
            </li>
            <li>
              <strong><code>FutureProvider</code>៖</strong> asynchronous value
              ដែល externally unmodifiable។
            </li>
            <li>
              <strong><code>StreamProvider</code>៖</strong> stream នៃ values ដែល
              externally unmodifiable។
            </li>
            <li>
              <strong><code>NotifierProvider</code>៖</strong> synchronous state
              ជាមួយ public mutation methods។
            </li>
            <li>
              <strong><code>AsyncNotifierProvider</code>៖</strong> asynchronous
              state ជាមួយ public mutation methods។
            </li>
            <li>
              <strong><code>StreamNotifierProvider</code>៖</strong> stream state
              ជាមួយ public mutation methods។
            </li>
          </ul>
          <div className="doc__note">
            <strong>ច្បាប់អនុវត្ត៖</strong> ចាប់ផ្តើមពី value ដែលអ្នកត្រូវ return -
            plain value, Future ឬ Stream។ ប្រើ Notifier variant តែនៅពេល consumers
            ត្រូវការ methods ដើម្បីកែ provider state។
          </div>

          <h2>បង្កើត provider សាមញ្ញ</h2>
          <p>Providers គឺជា immutable, top-level declarations៖</p>
          <pre>
            <code>{`final appNameProvider = Provider<String>((ref) {
  return 'Riverpod Store';
});`}</code>
          </pre>
          <p>
            ការប្រកាស provider ជា global គឺមានសុវត្ថិភាព។ Declaration គឺជា
            description របស់ state ដូចការប្រកាស function; actual state ស្ថិតនៅ
            ក្នុង <code>ProviderContainer</code> ដែលបង្កើតដោយ{' '}
            <code>ProviderScope</code>។
          </p>

          <h2>Watch provider ក្នុង UI</h2>
          <p>
            ប្រើ <code>ConsumerWidget</code> ដើម្បីទទួល <code>WidgetRef</code>។{' '}
            <code>ref.watch</code> subscribe provider ហើយ rebuild widget នៅពេល
            value ផ្លាស់ប្តូរ៖
          </p>
          <pre>
            <code>{`class HomePage extends ConsumerWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final appName = ref.watch(appNameProvider);

    return Scaffold(
      appBar: AppBar(title: Text(appName)),
      body: const Center(child: Text('Welcome')),
    );
  }
}`}</code>
          </pre>
          <p>
            ប្រសិនបើ subtree តូចមួយប៉ុណ្ណោះត្រូវការ provider access សូមរក្សា
            widget ខាងក្រៅដដែល ហើយ wrap subtree នោះក្នុង <code>Consumer</code>។
            ប្រើ <code>ConsumerStatefulWidget</code> ពេលត្រូវការ local Flutter
            lifecycle state ផងដែរ។
          </p>

          <h2>បង្កើត modifiable state ជាមួយ Notifier</h2>
          <pre>
            <code>{`final counterProvider = NotifierProvider<Counter, int>(Counter.new);

class Counter extends Notifier<int> {
  @override
  int build() => 0;

  void increment() => state++;
  void decrement() => state--;
  void reset() => state = 0;
}`}</code>
          </pre>
          <p>Watch value ហើយហៅ mutation methods តាម notifier៖</p>
          <pre>
            <code>{`class CounterPage extends ConsumerWidget {
  const CounterPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final count = ref.watch(counterProvider);

    return Scaffold(
      body: Center(child: Text('Count: $count')),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          ref.read(counterProvider.notifier).increment();
        },
        child: const Icon(Icons.add),
      ),
    );
  }
}`}</code>
          </pre>
          <div className="doc__note">
            ដាក់ initialization ក្នុង <code>build()</code> មិនមែនក្នុង Notifier
            constructor ទេ។ <code>ref</code> និង properties ពាក់ព័ន្ធរបស់ notifier
            មិនទាន់ ready ក្នុង constructor។
          </div>

          <h2>Load asynchronous data</h2>
          <p>
            <code>FutureProvider</code> expose <code>AsyncValue</code> ដែលតំណាងឱ្យ
            loading, data និង error states៖
          </p>
          <pre>
            <code>{`final userNameProvider = FutureProvider<String>((ref) async {
  await Future<void>.delayed(const Duration(milliseconds: 500));
  return 'Ada Lovelace';
});

class ProfileName extends ConsumerWidget {
  const ProfileName({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final userName = ref.watch(userNameProvider);

    return userName.when(
      loading: () => const CircularProgressIndicator(),
      error: (error, stackTrace) => Text(error.toString()),
      data: (name) => Text(name),
    );
  }
}`}</code>
          </pre>
          <p>
            Riverpod cache Future, share វារវាង consumers, បម្លែង thrown errors
            ទៅជា <code>AsyncError</code> និងលុបតម្រូវការប្រើ{' '}
            <code>FutureBuilder</code> ដាច់ដោយឡែក។
          </p>

          <h2>Compose providers ជាមួយ ref.watch</h2>
          <p>
            Providers អាច watch providers ផ្សេងទៀត។ Riverpod កត់ត្រា dependency
            ហើយ recompute តែ values ដែលរងផលប៉ះពាល់៖
          </p>
          <pre>
            <code>{`final doubledCounterProvider = Provider<int>((ref) {
  final count = ref.watch(counterProvider);
  return count * 2;
});`}</code>
          </pre>

          <h2>watch, read, listen, invalidate និង refresh</h2>
          <ul>
            <li>
              <strong><code>ref.watch(provider)</code>៖</strong> declaratively
              subscribe ហើយ rebuild ពេល value ផ្លាស់ប្តូរ។ នេះជាជម្រើស default
              ក្នុង build methods និង providers។
            </li>
            <li>
              <strong><code>ref.read(provider)</code>៖</strong> ទទួល current value
              ម្តង។ ប្រើវាក្នុង callbacks ដូចជា button presses និងសម្រាប់ហៅ
              Notifier methods។
            </li>
            <li>
              <strong><code>ref.listen(provider, callback)</code>៖</strong> ធ្វើ side
              effect ពេល state ផ្លាស់ប្តូរ ដូចជា navigation, logging ឬបង្ហាញ
              SnackBar។
            </li>
            <li>
              <strong><code>ref.invalidate(provider)</code>៖</strong> discard
              current state ដើម្បីឱ្យវាបង្កើតឡើងវិញពេលអានលើកក្រោយ។
            </li>
            <li>
              <strong><code>ref.refresh(provider)</code>៖</strong> invalidate ហើយ
              read new state ភ្លាមៗ។
            </li>
          </ul>
          <pre>
            <code>{`ref.listen<int>(counterProvider, (previous, next) {
  if (next == 10) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('You reached ten')),
    );
  }
});

// ក្នុង user interaction callbacks:
ref.invalidate(userNameProvider);
final newValue = ref.refresh(userNameProvider);`}</code>
          </pre>
          <p>
            កុំជំនួស <code>watch</code> ដោយ <code>read</code> គ្រាន់តែដើម្បីជៀសវាង
            rebuilds។ ប្រសិនបើ widget ត្រូវការតែផ្នែកមួយនៃ value សូមប្រើ{' '}
            <code>select</code>៖
          </p>
          <pre>
            <code>{`final isEven = ref.watch(
  counterProvider.select((count) => count.isEven),
);`}</code>
          </pre>

          <h2>បញ្ជូន parameters ជាមួយ family</h2>
          <p>
            Family បង្កើត cached provider state មួយសម្រាប់ parameter combination
            នីមួយៗ។ Automatic disposal ត្រូវបានណែនាំ ដើម្បីកុំឱ្យ unused parameter
            combinations នៅតែ cached៖
          </p>
          <pre>
            <code>{`final greetingProvider =
    Provider.autoDispose.family<String, String>((ref, name) {
  return 'Hello, $name';
});

final greeting = ref.watch(greetingProvider('Sokha'));`}</code>
          </pre>
          <p>
            Family parameters ធ្វើជា cache keys ដូច្នេះវាត្រូវការ{' '}
            <code>==</code> និង <code>hashCode</code> ដែល stable។ Primitive values,
            immutable records និង immutable value classes គឺសមស្រប។
          </p>

          <h2>Automatic disposal និង cleanup</h2>
          <p>
            Automatic disposal release resources របស់ provider បន្ទាប់ពីវាគ្មាន
            listeners។ Register cleanup ជាមួយ <code>ref.onDispose</code>៖
          </p>
          <pre>
            <code>{`final clockProvider = StreamProvider.autoDispose<DateTime>((ref) {
  final controller = StreamController<DateTime>();
  final timer = Timer.periodic(
    const Duration(seconds: 1),
    (_) => controller.add(DateTime.now()),
  );

  ref.onDispose(() {
    timer.cancel();
    controller.close();
  });

  return controller.stream;
});`}</code>
          </pre>
          <p>
            Clean up timers, stream controllers, sockets និង request cancellation
            tokens។ Recomputed provider state តែងតែត្រូវបាន dispose ដោយមិនអាស្រ័យ
            លើ automatic-disposal setting។
          </p>

          <h2>Optional code generation</h2>
          <p>
            Code generation គឺ optional។ វាកាត់បន្ថយ provider-type និង family
            boilerplate ប៉ុន្តែបន្ថែម build step៖
          </p>
          <pre>
            <code>{`flutter pub add flutter_riverpod
flutter pub add riverpod_annotation
flutter pub add dev:riverpod_generator
flutter pub add dev:build_runner

dart run build_runner watch -d`}</code>
          </pre>
          <pre>
            <code>{`import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'providers.g.dart';

@riverpod
String appName(Ref ref) => 'Riverpod Store';

@riverpod
Future<String> greeting(Ref ref, String name) async {
  return 'Hello, $name';
}

@riverpod
class GeneratedCounter extends _$GeneratedCounter {
  @override
  int build() => 0;

  void increment() => state++;
}`}</code>
          </pre>
          <p>
            Generated names គឺ <code>appNameProvider</code>,{' '}
            <code>greetingProvider</code> និង{' '}
            <code>generatedCounterProvider</code>។ Generated providers ប្រើ
            automatic disposal ជា default។ បន្ថែម{' '}
            <code>@Riverpod(keepAlive: true)</code> នៅពេល generated provider ត្រូវ
            remain alive ដោយគ្មាន listeners។
          </p>

          <h2>Testing និង overrides</h2>
          <p>
            Provider declarations គឺ immutable ប៉ុន្តែ container នីមួយៗអាច
            override វា។ វាធ្វើឱ្យ tests និង environment-specific implementations
            ងាយស្រួល៖
          </p>
          <pre>
            <code>{`await tester.pumpWidget(
  ProviderScope(
    overrides: [
      userNameProvider.overrideWith((ref) async => 'Test User'),
    ],
    child: const MyApp(),
  ),
);`}</code>
          </pre>

          <h2>កំហុសទូទៅ</h2>
          <ul>
            <li>ភ្លេចដាក់ <code>ProviderScope</code> ខាងលើ application។</li>
            <li>ប្រកាស providers ក្នុង widgets, classes ឬ functions។</li>
            <li>
              ហៅ Notifier method តាម value ជំនួសឱ្យ{' '}
              <code>provider.notifier</code>។
            </li>
            <li>ដាក់ Notifier initialization ក្នុង constructor។</li>
            <li>ប្រើ <code>ref.read</code> ដើម្បីបិទ UI updates ដែលត្រូវការ។</li>
            <li>
              រក្សា parameterized provider states ឱ្យ alive ជារៀងរហូតដោយគ្មាន
              មូលហេតុច្បាស់លាស់។
            </li>
            <li>ប្រើ mutable family parameters ជាមួយ equality មិន stable។</li>
            <li>
              មិន handle loading និង error branches របស់{' '}
              <code>AsyncValue</code>។
            </li>
          </ul>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/providers" target="_blank" rel="noopener noreferrer">
                  Official Providers Concept
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/introduction/getting_started" target="_blank" rel="noopener noreferrer">
                  Riverpod Getting Started
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/consumers" target="_blank" rel="noopener noreferrer">
                  Consumers
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/refs" target="_blank" rel="noopener noreferrer">
                  Refs
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/auto_dispose" target="_blank" rel="noopener noreferrer">
                  Automatic Disposal
                </a>
              </li>
              <li>
                <a href="https://riverpod.dev/docs/concepts2/family" target="_blank" rel="noopener noreferrer">
                  Families
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-11',
    slug: 'flutter-provider-guide',
    title: {
      en: 'Flutter Provider - State Management Guide',
      km: 'Flutter Provider - មគ្គុទេសក៍ State Management',
    },
    categoryId: 'flutter-development',
    body: {
      en: (
        <>
          <p className="doc__lede">
            The <code>provider</code> package is a reusable wrapper around
            Flutter's <code>InheritedWidget</code>. It places objects in the
            widget tree, manages their creation and disposal, and lets descendant
            widgets listen to only the state they need. The most common pattern
            combines <code>ChangeNotifier</code> with{' '}
            <code>ChangeNotifierProvider</code>.
          </p>

          <div className="doc__note">
            <strong>Provider and Riverpod are different packages:</strong>{' '}
            Provider uses <code>BuildContext</code> and widget-tree scope.
            Riverpod uses <code>ProviderScope</code>, provider declarations, and{' '}
            <code>ref</code>. Do not mix their APIs in the same example.
          </div>

          <h2>Install Provider</h2>
          <pre>
            <code>flutter pub add provider</code>
          </pre>
          <p>Import it where providers or consumers are declared:</p>
          <pre>
            <code>import 'package:provider/provider.dart';</code>
          </pre>
          <p>
            The current pub.dev release is <code>6.1.5+1</code>. Using{' '}
            <code>flutter pub add provider</code> allows Pub to select a compatible
            version for the project.
          </p>

          <h2>Create a ChangeNotifier model</h2>
          <p>
            Keep mutable state private, expose read-only getters, and call{' '}
            <code>notifyListeners()</code> after a meaningful state change:
          </p>
          <pre>
            <code>{`import 'package:flutter/foundation.dart';

class CounterModel extends ChangeNotifier {
  int _count = 0;

  int get count => _count;

  void increment() {
    _count++;
    notifyListeners();
  }

  void reset() {
    if (_count == 0) return;
    _count = 0;
    notifyListeners();
  }
}`}</code>
          </pre>

          <h2>Provide the model</h2>
          <p>
            Create the model with <code>ChangeNotifierProvider</code> above every
            widget that needs access. Provider creates the object lazily by
            default and disposes it when the provider leaves the tree:
          </p>
          <pre>
            <code>{`void main() {
  runApp(
    ChangeNotifierProvider(
      create: (_) => CounterModel(),
      child: const MyApp(),
    ),
  );
}`}</code>
          </pre>
          <p>
            Set <code>lazy: false</code> only when the object must be created
            before its first read. Lazy creation is normally preferable.
          </p>

          <h2>Watch state and call actions</h2>
          <pre>
            <code>{`class CounterPage extends StatelessWidget {
  const CounterPage({super.key});

  @override
  Widget build(BuildContext context) {
    final count = context.watch<CounterModel>().count;

    return Scaffold(
      body: Center(child: Text('Count: $count')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => context.read<CounterModel>().increment(),
        child: const Icon(Icons.add),
      ),
    );
  }
}`}</code>
          </pre>
          <ul>
            <li>
              <strong><code>context.watch&lt;T&gt;()</code>:</strong> returns the nearest
              provided <code>T</code> and rebuilds when it notifies listeners.
            </li>
            <li>
              <strong><code>context.read&lt;T&gt;()</code>:</strong> reads once without
              subscribing. Use it in event callbacks such as{' '}
              <code>onPressed</code>.
            </li>
            <li>
              <strong><code>context.select&lt;T, R&gt;(...)</code>:</strong> listens only
              to a selected part of <code>T</code> and rebuilds when that result
              changes.
            </li>
          </ul>

          <h2>Reduce rebuilds with select</h2>
          <p>
            Watching an entire model rebuilds the widget after every
            notification. Select only the property the widget renders:
          </p>
          <pre>
            <code>{`final count = context.select<CounterModel, int>(
  (model) => model.count,
);`}</code>
          </pre>
          <p>
            Do not optimize blindly. Start with <code>watch</code>, measure real
            rebuild problems, then use <code>select</code>, <code>Selector</code>,
            or a smaller widget boundary where it improves clarity.
          </p>

          <h2>Use Consumer for a focused subtree</h2>
          <pre>
            <code>{`Consumer<CounterModel>(
  builder: (context, counter, child) {
    return Row(
      children: [
        Text('Count: ' + counter.count.toString()),
        if (child != null) child,
      ],
    );
  },
  child: const Icon(Icons.numbers),
)`}</code>
          </pre>
          <p>
            The optional <code>child</code> is built outside the consumer and is
            reused when the model changes. This is useful for a static, expensive
            subtree.
          </p>

          <h2>Provide several dependencies</h2>
          <p>
            <code>MultiProvider</code> removes deeply nested provider markup. It
            does not change behavior or state ownership:
          </p>
          <pre>
            <code>{`void main() {
  runApp(
    MultiProvider(
      providers: [
        Provider(create: (_) => ApiClient()),
        ChangeNotifierProvider(create: (_) => CounterModel()),
        ChangeNotifierProvider(create: (_) => CartModel()),
      ],
      child: const MyApp(),
    ),
  );
}`}</code>
          </pre>

          <h2>Create derived dependencies with ProxyProvider</h2>
          <p>
            Use <code>ProxyProvider</code> when one provided object depends on
            another and must update when that dependency changes:
          </p>
          <pre>
            <code>{`MultiProvider(
  providers: [
    Provider(create: (_) => ApiClient()),
    ProxyProvider<ApiClient, UserRepository>(
      update: (_, apiClient, previous) {
        return UserRepository(apiClient);
      },
    ),
  ],
  child: const MyApp(),
)`}</code>
          </pre>
          <p>
            Variants such as <code>ProxyProvider2</code> depend on multiple
            providers. <code>ChangeNotifierProxyProvider</code> is available when
            the derived object is itself a <code>ChangeNotifier</code>.
          </p>

          <h2>New object versus existing object</h2>
          <p>
            Provider ownership determines which constructor to use. This rule
            prevents accidental disposal and lifecycle bugs:
          </p>
          <pre>
            <code>{`// New instance: Provider owns and disposes it.
ChangeNotifierProvider(
  create: (_) => CounterModel(),
  child: const CounterPage(),
)

// Existing instance: expose it with .value.
final existingCounter = CounterModel();

ChangeNotifierProvider.value(
  value: existingCounter,
  child: const CounterPage(),
)`}</code>
          </pre>
          <ul>
            <li>Do not create a new object inside a <code>.value</code> provider.</li>
            <li>
              Do not reuse an existing object through the default{' '}
              <code>create</code> constructor.
            </li>
            <li>
              In scrolling lists, <code>.value</code> is normally appropriate for
              existing item models.
            </li>
          </ul>

          <h2>FutureProvider and StreamProvider</h2>
          <p>
            Provider can expose the latest result from a Future or Stream.
            Current APIs require an initial value:
          </p>
          <pre>
            <code>{`FutureProvider<String?>(
  initialValue: null,
  create: (_) async {
    return loadUserName();
  },
  child: const ProfilePage(),
)

// In a descendant widget:
final userName = context.watch<String?>();

if (userName == null) {
  return const CircularProgressIndicator();
}

return Text(userName);`}</code>
          </pre>
          <p>
            Use a separate state type when the UI must distinguish initial,
            loading, success, empty, and error states precisely. A nullable value
            alone is often insufficient for production networking flows.
          </p>

          <h2>Provider scope and types</h2>
          <p>
            Reads start from the current <code>BuildContext</code> and return the
            nearest matching type above that widget. The lookup itself is
            constant time.
          </p>
          <ul>
            <li>A provider is invisible to ancestors and sibling branches.</li>
            <li>
              Reading below the wrong <code>BuildContext</code> can cause{' '}
              <code>ProviderNotFoundException</code>.
            </li>
            <li>
              Two providers with the same type cannot both be selected by type
              from one location; the nearest one wins.
            </li>
          </ul>
          <pre>
            <code>{`class Country {
  const Country(this.name);
  final String name;
}

class City {
  const City(this.name);
  final String name;
}

MultiProvider(
  providers: [
    Provider(create: (_) => const Country('Cambodia')),
    Provider(create: (_) => const City('Phnom Penh')),
  ],
  child: const LocationView(),
)`}</code>
          </pre>

          <h2>Avoid synchronous mutation during build</h2>
          <p>
            Do not synchronously modify a <code>ChangeNotifier</code> from one of
            its descendants while the widget tree is building. Some widgets
            could see old state while others see new state.
          </p>
          <pre>
            <code>{`class ProductsModel extends ChangeNotifier {
  ProductsModel() {
    _loadProducts();
  }

  Future<void> _loadProducts() async {
    // Fetch, update fields, then call notifyListeners().
  }
}`}</code>
          </pre>
          <p>
            If initialization needs a widget parameter, schedule it after the
            current synchronous work and read without listening:
          </p>
          <pre>
            <code>{`@override
void initState() {
  super.initState();
  Future.microtask(() {
    if (!mounted) return;
    context.read<ProductsModel>().loadCategory(widget.categoryId);
  });
}`}</code>
          </pre>

          <h2>Provider or Riverpod?</h2>
          <ul>
            <li>
              Choose Provider when the application already uses{' '}
              <code>ChangeNotifier</code>, widget-tree dependency injection, and
              a simple <code>BuildContext</code>-based architecture.
            </li>
            <li>
              Consider Riverpod when you want state independent of{' '}
              <code>BuildContext</code>, first-class provider composition,
              parameterized providers, automatic disposal, and easier container
              overrides.
            </li>
            <li>
              Both can build maintainable applications. Consistent ownership,
              clear state boundaries, and focused rebuilds matter more than
              choosing by popularity.
            </li>
          </ul>

          <h2>Common mistakes</h2>
          <ul>
            <li>Forgetting to call <code>notifyListeners()</code>.</li>
            <li>Calling <code>context.watch</code> inside an event callback.</li>
            <li>
              Calling <code>context.read</code> in <code>build</code> for a value
              the UI must keep synchronized with.
            </li>
            <li>Using the wrong constructor for new or existing objects.</li>
            <li>Reading from a context above the provider.</li>
            <li>Exposing multiple unrelated values with the same Dart type.</li>
            <li>Notifying listeners when no observable value changed.</li>
            <li>Putting networking, persistence, and UI logic in one model.</li>
          </ul>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a href="https://pub.dev/packages/provider" target="_blank" rel="noopener noreferrer">
                  Provider on pub.dev
                </a>
              </li>
              <li>
                <a href="https://pub.dev/packages/provider/example" target="_blank" rel="noopener noreferrer">
                  Official Provider Example
                </a>
              </li>
              <li>
                <a href="https://pub.dev/documentation/provider/latest/" target="_blank" rel="noopener noreferrer">
                  Provider API Reference
                </a>
              </li>
              <li>
                <a href="https://docs.flutter.dev/data-and-backend/state-mgmt/simple" target="_blank" rel="noopener noreferrer">
                  Flutter Simple State Management Guide
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            Package <code>provider</code> គឺជា reusable wrapper ជុំវិញ Flutter{' '}
            <code>InheritedWidget</code>។ វាដាក់ objects ក្នុង widget tree, manage
            creation និង disposal របស់វា ហើយអនុញ្ញាតឱ្យ descendant widgets listen
            តែ state ដែលពួកវាត្រូវការ។ Pattern ដែលប្រើញឹកញាប់បំផុតគឺ{' '}
            <code>ChangeNotifier</code> ជាមួយ <code>ChangeNotifierProvider</code>។
          </p>

          <div className="doc__note">
            <strong>Provider និង Riverpod គឺជា packages ខុសគ្នា៖</strong>{' '}
            Provider ប្រើ <code>BuildContext</code> និង widget-tree scope។ Riverpod
            ប្រើ <code>ProviderScope</code>, provider declarations និង{' '}
            <code>ref</code>។ កុំលាយ APIs របស់វាក្នុង example តែមួយ។
          </div>

          <h2>ដំឡើង Provider</h2>
          <pre>
            <code>flutter pub add provider</code>
          </pre>
          <p>Import វានៅកន្លែងប្រកាស providers ឬ consumers៖</p>
          <pre>
            <code>import 'package:provider/provider.dart';</code>
          </pre>
          <p>
            Current pub.dev release គឺ <code>6.1.5+1</code>។ ការប្រើ{' '}
            <code>flutter pub add provider</code> អនុញ្ញាតឱ្យ Pub ជ្រើស compatible
            version សម្រាប់ project។
          </p>

          <h2>បង្កើត ChangeNotifier model</h2>
          <p>
            រក្សា mutable state ជា private, expose read-only getters ហើយហៅ{' '}
            <code>notifyListeners()</code> បន្ទាប់ពី state change ដែលមានន័យ៖
          </p>
          <pre>
            <code>{`import 'package:flutter/foundation.dart';

class CounterModel extends ChangeNotifier {
  int _count = 0;

  int get count => _count;

  void increment() {
    _count++;
    notifyListeners();
  }

  void reset() {
    if (_count == 0) return;
    _count = 0;
    notifyListeners();
  }
}`}</code>
          </pre>

          <h2>Provide model</h2>
          <p>
            បង្កើត model ជាមួយ <code>ChangeNotifierProvider</code> ខាងលើ widgets
            ទាំងអស់ដែលត្រូវការ access។ Provider បង្កើត object ជា lazy ដោយ default
            ហើយ dispose វាពេល provider ចេញពី tree៖
          </p>
          <pre>
            <code>{`void main() {
  runApp(
    ChangeNotifierProvider(
      create: (_) => CounterModel(),
      child: const MyApp(),
    ),
  );
}`}</code>
          </pre>
          <p>
            កំណត់ <code>lazy: false</code> តែនៅពេល object ត្រូវបង្កើតមុន first
            read។ Lazy creation ជាទូទៅល្អជាង។
          </p>

          <h2>Watch state និងហៅ actions</h2>
          <pre>
            <code>{`class CounterPage extends StatelessWidget {
  const CounterPage({super.key});

  @override
  Widget build(BuildContext context) {
    final count = context.watch<CounterModel>().count;

    return Scaffold(
      body: Center(child: Text('Count: $count')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => context.read<CounterModel>().increment(),
        child: const Icon(Icons.add),
      ),
    );
  }
}`}</code>
          </pre>
          <ul>
            <li>
              <strong><code>context.watch&lt;T&gt;()</code>៖</strong> return nearest
              provided <code>T</code> ហើយ rebuild ពេលវា notify listeners។
            </li>
            <li>
              <strong><code>context.read&lt;T&gt;()</code>៖</strong> read ម្តងដោយមិន
              subscribe។ ប្រើវាក្នុង event callbacks ដូចជា{' '}
              <code>onPressed</code>។
            </li>
            <li>
              <strong><code>context.select&lt;T, R&gt;(...)</code>៖</strong> listen តែ
              selected part របស់ <code>T</code> ហើយ rebuild ពេល result នោះ
              ផ្លាស់ប្តូរ។
            </li>
          </ul>

          <h2>កាត់បន្ថយ rebuilds ជាមួយ select</h2>
          <p>
            ការ watch model ទាំងមូល rebuild widget បន្ទាប់ពី notification
            នីមួយៗ។ Select តែ property ដែល widget render៖
          </p>
          <pre>
            <code>{`final count = context.select<CounterModel, int>(
  (model) => model.count,
);`}</code>
          </pre>
          <p>
            កុំ optimize ដោយគ្មានមូលហេតុ។ ចាប់ផ្តើមជាមួយ <code>watch</code>, វាស់
            rebuild problems ពិតប្រាកដ បន្ទាប់មកប្រើ <code>select</code>,{' '}
            <code>Selector</code> ឬ smaller widget boundary នៅកន្លែងដែលវាធ្វើឱ្យ
            code ច្បាស់ជាង។
          </p>

          <h2>ប្រើ Consumer សម្រាប់ focused subtree</h2>
          <pre>
            <code>{`Consumer<CounterModel>(
  builder: (context, counter, child) {
    return Row(
      children: [
        Text('Count: ' + counter.count.toString()),
        if (child != null) child,
      ],
    );
  },
  child: const Icon(Icons.numbers),
)`}</code>
          </pre>
          <p>
            Optional <code>child</code> ត្រូវ build ខាងក្រៅ consumer ហើយ reuse
            ពេល model ផ្លាស់ប្តូរ។ វាមានប្រយោជន៍សម្រាប់ static, expensive subtree។
          </p>

          <h2>Provide dependencies ច្រើន</h2>
          <p>
            <code>MultiProvider</code> លុប deeply nested provider markup។ វាមិន
            ផ្លាស់ប្តូរ behavior ឬ state ownership ទេ៖
          </p>
          <pre>
            <code>{`void main() {
  runApp(
    MultiProvider(
      providers: [
        Provider(create: (_) => ApiClient()),
        ChangeNotifierProvider(create: (_) => CounterModel()),
        ChangeNotifierProvider(create: (_) => CartModel()),
      ],
      child: const MyApp(),
    ),
  );
}`}</code>
          </pre>

          <h2>បង្កើត derived dependencies ជាមួយ ProxyProvider</h2>
          <p>
            ប្រើ <code>ProxyProvider</code> ពេល provided object មួយ depend លើ
            object ផ្សេង ហើយត្រូវ update ពេល dependency នោះផ្លាស់ប្តូរ៖
          </p>
          <pre>
            <code>{`MultiProvider(
  providers: [
    Provider(create: (_) => ApiClient()),
    ProxyProvider<ApiClient, UserRepository>(
      update: (_, apiClient, previous) {
        return UserRepository(apiClient);
      },
    ),
  ],
  child: const MyApp(),
)`}</code>
          </pre>
          <p>
            Variants ដូចជា <code>ProxyProvider2</code> depend លើ providers ច្រើន។{' '}
            <code>ChangeNotifierProxyProvider</code> មានសម្រាប់ derived object ដែល
            ជា <code>ChangeNotifier</code> ផងដែរ។
          </p>

          <h2>New object និង existing object</h2>
          <p>
            Provider ownership កំណត់ថាត្រូវប្រើ constructor មួយណា។ ច្បាប់នេះ
            ជៀសវាង accidental disposal និង lifecycle bugs៖
          </p>
          <pre>
            <code>{`// New instance: Provider owns and disposes it.
ChangeNotifierProvider(
  create: (_) => CounterModel(),
  child: const CounterPage(),
)

// Existing instance: expose it with .value.
final existingCounter = CounterModel();

ChangeNotifierProvider.value(
  value: existingCounter,
  child: const CounterPage(),
)`}</code>
          </pre>
          <ul>
            <li>កុំបង្កើត new object ក្នុង <code>.value</code> provider។</li>
            <li>
              កុំ reuse existing object តាម default <code>create</code> constructor។
            </li>
            <li>
              ក្នុង scrolling lists, <code>.value</code> ជាទូទៅសមស្របសម្រាប់
              existing item models។
            </li>
          </ul>

          <h2>FutureProvider និង StreamProvider</h2>
          <p>
            Provider អាច expose latest result ពី Future ឬ Stream។ Current APIs
            ត្រូវការ initial value៖
          </p>
          <pre>
            <code>{`FutureProvider<String?>(
  initialValue: null,
  create: (_) async {
    return loadUserName();
  },
  child: const ProfilePage(),
)

// ក្នុង descendant widget:
final userName = context.watch<String?>();

if (userName == null) {
  return const CircularProgressIndicator();
}

return Text(userName);`}</code>
          </pre>
          <p>
            ប្រើ separate state type នៅពេល UI ត្រូវ distinguish initial, loading,
            success, empty និង error states ឱ្យច្បាស់។ Nullable value តែមួយជាញឹកញាប់
            មិនគ្រប់គ្រាន់សម្រាប់ production networking flows។
          </p>

          <h2>Provider scope និង types</h2>
          <p>
            Reads ចាប់ផ្តើមពី current <code>BuildContext</code> ហើយ return nearest
            matching type ខាងលើ widget នោះ។ Lookup ខ្លួនវាគឺ constant time។
          </p>
          <ul>
            <li>Provider មិនអាចមើលឃើញដោយ ancestors និង sibling branches។</li>
            <li>
              ការ read ខាងក្រោម <code>BuildContext</code> ខុសអាចបង្ក{' '}
              <code>ProviderNotFoundException</code>។
            </li>
            <li>
              Providers ពីរដែលមាន type ដូចគ្នា មិនអាច select ទាំងពីរតាម type ពី
              location មួយទេ; nearest one wins។
            </li>
          </ul>
          <pre>
            <code>{`class Country {
  const Country(this.name);
  final String name;
}

class City {
  const City(this.name);
  final String name;
}

MultiProvider(
  providers: [
    Provider(create: (_) => const Country('Cambodia')),
    Provider(create: (_) => const City('Phnom Penh')),
  ],
  child: const LocationView(),
)`}</code>
          </pre>

          <h2>ជៀសវាង synchronous mutation ពេល build</h2>
          <p>
            កុំ synchronously modify <code>ChangeNotifier</code> ពី descendant
            របស់វា ខណៈ widget tree កំពុង build។ Widgets ខ្លះអាចឃើញ old state
            ខណៈ widgets ផ្សេងឃើញ new state។
          </p>
          <pre>
            <code>{`class ProductsModel extends ChangeNotifier {
  ProductsModel() {
    _loadProducts();
  }

  Future<void> _loadProducts() async {
    // Fetch, update fields, then call notifyListeners().
  }
}`}</code>
          </pre>
          <p>
            ប្រសិនបើ initialization ត្រូវការ widget parameter សូម schedule វា
            បន្ទាប់ពី current synchronous work ហើយ read ដោយមិន listen៖
          </p>
          <pre>
            <code>{`@override
void initState() {
  super.initState();
  Future.microtask(() {
    if (!mounted) return;
    context.read<ProductsModel>().loadCategory(widget.categoryId);
  });
}`}</code>
          </pre>

          <h2>Provider ឬ Riverpod?</h2>
          <ul>
            <li>
              ជ្រើស Provider ពេល application ប្រើ <code>ChangeNotifier</code>,
              widget-tree dependency injection និង simple{' '}
              <code>BuildContext</code>-based architecture រួចហើយ។
            </li>
            <li>
              ពិចារណា Riverpod ពេលអ្នកចង់បាន state independent ពី{' '}
              <code>BuildContext</code>, first-class provider composition,
              parameterized providers, automatic disposal និង container
              overrides ងាយស្រួល។
            </li>
            <li>
              ទាំងពីរអាចបង្កើត maintainable applications។ Consistent ownership,
              clear state boundaries និង focused rebuilds សំខាន់ជាងការជ្រើសតាម
              popularity។
            </li>
          </ul>

          <h2>កំហុសទូទៅ</h2>
          <ul>
            <li>ភ្លេចហៅ <code>notifyListeners()</code>។</li>
            <li>ហៅ <code>context.watch</code> ក្នុង event callback។</li>
            <li>
              ហៅ <code>context.read</code> ក្នុង <code>build</code> សម្រាប់ value ដែល
              UI ត្រូវ synchronize ជាបន្ត។
            </li>
            <li>ប្រើ constructor ខុសសម្រាប់ new ឬ existing objects។</li>
            <li>Read ពី context ដែលនៅខាងលើ provider។</li>
            <li>Expose unrelated values ច្រើនដោយ Dart type ដូចគ្នា។</li>
            <li>Notify listeners ពេលគ្មាន observable value ផ្លាស់ប្តូរ។</li>
            <li>ដាក់ networking, persistence និង UI logic ក្នុង model តែមួយ។</li>
          </ul>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a href="https://pub.dev/packages/provider" target="_blank" rel="noopener noreferrer">
                  Provider នៅលើ pub.dev
                </a>
              </li>
              <li>
                <a href="https://pub.dev/packages/provider/example" target="_blank" rel="noopener noreferrer">
                  Official Provider Example
                </a>
              </li>
              <li>
                <a href="https://pub.dev/documentation/provider/latest/" target="_blank" rel="noopener noreferrer">
                  Provider API Reference
                </a>
              </li>
              <li>
                <a href="https://docs.flutter.dev/data-and-backend/state-mgmt/simple" target="_blank" rel="noopener noreferrer">
                  Flutter Simple State Management Guide
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: 'doc-12',
    slug: 'flutter-bloc-guide',
    title: {
      en: 'Flutter BLoC - Cubit & Bloc Guide',
      km: 'Flutter BLoC - មគ្គុទេសក៍ Cubit និង Bloc',
    },
    categoryId: 'flutter-development',
    body: {
      en: (
        <>
          <p className="doc__lede">
            <code>flutter_bloc</code> provides Flutter widgets for the BLoC
            (Business Logic Component) pattern. It connects the widget tree to
            Cubits and Blocs from <code>package:bloc</code>, keeping business
            logic outside the presentation layer while the UI reacts to a stream
            of immutable states.
          </p>

          <h2>Install flutter_bloc</h2>
          <pre>
            <code>flutter pub add flutter_bloc</code>
          </pre>
          <p>Then import the Flutter integration:</p>
          <pre>
            <code>import 'package:flutter_bloc/flutter_bloc.dart';</code>
          </pre>
          <p>
            The current pub.dev release is <code>9.1.1</code>. The package already
            depends on the core <code>bloc</code> package, so a Flutter application
            normally does not need to add both packages explicitly.
          </p>

          <h2>Cubit or Bloc?</h2>
          <ul>
            <li>
              <strong>Cubit:</strong> exposes public methods such as{' '}
              <code>increment()</code> or <code>loadProfile()</code>. Those methods
              emit new states directly. Cubit is concise and is a good default
              for straightforward features.
            </li>
            <li>
              <strong>Bloc:</strong> receives explicit events through{' '}
              <code>add</code>, processes them in <code>on&lt;Event&gt;</code> handlers,
              and emits states. Bloc adds structure and traceability when knowing
              exactly what triggered every transition matters.
            </li>
          </ul>
          <div className="doc__note">
            Every widget exported by <code>flutter_bloc</code> works with both
            Cubit and Bloc. Start with Cubit unless explicit events, event
            transformations, or transition auditing add real value.
          </div>

          <h2>Create a Cubit</h2>
          <pre>
            <code>{`class CounterCubit extends Cubit<int> {
  CounterCubit() : super(0);

  void increment() => emit(state + 1);
  void decrement() => emit(state - 1);
  void reset() => emit(0);
}`}</code>
          </pre>
          <p>
            The value passed to <code>super</code> is the initial state. Read the
            current state with <code>state</code> and emit the next state from
            inside the Cubit. Both Cubit and Bloc ignore a new state when it is
            equal to the current state.
          </p>

          <h2>Provide and render the Cubit</h2>
          <pre>
            <code>{`void main() {
  runApp(
    BlocProvider(
      create: (_) => CounterCubit(),
      child: const MyApp(),
    ),
  );
}`}</code>
          </pre>
          <p>
            <code>BlocBuilder</code> rebuilds in response to new states. Its
            builder should be a pure function with no navigation, dialogs,
            logging, or other side effects:
          </p>
          <pre>
            <code>{`class CounterPage extends StatelessWidget {
  const CounterPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: BlocBuilder<CounterCubit, int>(
        builder: (context, count) {
          return Center(child: Text('Count: $count'));
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => context.read<CounterCubit>().increment(),
        child: const Icon(Icons.add),
      ),
    );
  }
}`}</code>
          </pre>

          <h2>Create an event-driven Bloc</h2>
          <pre>
            <code>{`sealed class CounterEvent {}

final class CounterIncrementPressed extends CounterEvent {}
final class CounterDecrementPressed extends CounterEvent {}

class CounterBloc extends Bloc<CounterEvent, int> {
  CounterBloc() : super(0) {
    on<CounterIncrementPressed>((event, emit) {
      emit(state + 1);
    });

    on<CounterDecrementPressed>((event, emit) {
      emit(state - 1);
    });
  }
}`}</code>
          </pre>
          <p>Dispatch an event instead of calling a Cubit method:</p>
          <pre>
            <code>{`context.read<CounterBloc>().add(
  CounterIncrementPressed(),
);`}</code>
          </pre>
          <p>
            A Bloc should emit states only from a registered event handler. The
            transition then records the current state, triggering event, and next
            state, which makes event-driven behavior easier to audit.
          </p>

          <h2>Model asynchronous states</h2>
          <p>
            Represent the complete UI state explicitly instead of maintaining
            unrelated loading, data, and error variables:
          </p>
          <pre>
            <code>{`sealed class ProfileState {
  const ProfileState();
}

final class ProfileInitial extends ProfileState {}
final class ProfileLoading extends ProfileState {}

final class ProfileLoaded extends ProfileState {
  const ProfileLoaded(this.name);
  final String name;
}

final class ProfileFailure extends ProfileState {
  const ProfileFailure(this.message);
  final String message;
}

class ProfileCubit extends Cubit<ProfileState> {
  ProfileCubit(this._repository) : super(ProfileInitial());

  final ProfileRepository _repository;

  Future<void> loadProfile() async {
    emit(ProfileLoading());

    try {
      final name = await _repository.fetchName();
      emit(ProfileLoaded(name));
    } catch (error, stackTrace) {
      addError(error, stackTrace);
      emit(ProfileFailure('Unable to load profile'));
    }
  }
}`}</code>
          </pre>
          <pre>
            <code>{`BlocBuilder<ProfileCubit, ProfileState>(
  builder: (context, state) {
    if (state is ProfileLoading) {
      return const CircularProgressIndicator();
    }

    if (state is ProfileLoaded) {
      return Text(state.name);
    }

    if (state is ProfileFailure) {
      return Text(state.message);
    }

    return const SizedBox.shrink();
  },
)`}</code>
          </pre>

          <h2>Use BlocListener for side effects</h2>
          <p>
            <code>BlocListener</code> runs once for each matching state change
            after the initial state. Use it for navigation, dialogs, SnackBars,
            analytics, and other commands that do not return widgets:
          </p>
          <pre>
            <code>{`BlocListener<ProfileCubit, ProfileState>(
  listenWhen: (previous, current) => current is ProfileFailure,
  listener: (context, state) {
    if (state is ProfileFailure) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(state.message)),
      );
    }
  },
  child: const ProfileView(),
)`}</code>
          </pre>
          <p>
            Use <code>BlocConsumer</code> only when one widget genuinely needs
            both a builder and a listener. Otherwise, keeping{' '}
            <code>BlocBuilder</code> and <code>BlocListener</code> separate makes
            intent clearer.
          </p>

          <h2>Control rebuilds</h2>
          <p>
            <code>buildWhen</code> compares the previous and current state before
            running a builder:
          </p>
          <pre>
            <code>{`BlocBuilder<CounterCubit, int>(
  buildWhen: (previous, current) {
    return previous.isEven != current.isEven;
  },
  builder: (context, count) {
    return Text(count.isEven ? 'Even' : 'Odd');
  },
)`}</code>
          </pre>
          <p>
            <code>BlocSelector</code> is often clearer when a widget needs only a
            derived value. The selected value should be immutable:
          </p>
          <pre>
            <code>{`BlocSelector<CounterCubit, int, bool>(
  selector: (count) => count.isEven,
  builder: (context, isEven) {
    return Text(isEven ? 'Even' : 'Odd');
  },
)`}</code>
          </pre>
          <p>
            The context extensions also support{' '}
            <code>context.select</code>. Do not add filtering everywhere before
            measuring a real rebuild problem.
          </p>

          <h2>Provide multiple Blocs and Cubits</h2>
          <pre>
            <code>{`MultiBlocProvider(
  providers: [
    BlocProvider(create: (_) => CounterCubit()),
    BlocProvider(create: (_) => ThemeCubit()),
    BlocProvider(create: (_) => AuthenticationBloc()),
  ],
  child: const MyApp(),
)`}</code>
          </pre>
          <p>
            <code>MultiBlocProvider</code> improves readability but behaves like
            nested <code>BlocProvider</code> widgets. Scope each Bloc as low in
            the tree as practical while keeping it above every consumer.
          </p>

          <h2>Inject repositories</h2>
          <p>
            Use <code>RepositoryProvider</code> for API clients, repositories, and
            other non-Bloc dependencies. Inject them into a Cubit or Bloc through
            its constructor:
          </p>
          <pre>
            <code>{`RepositoryProvider(
  create: (_) => ProfileRepository(),
  dispose: (repository) => repository.dispose(),
  child: BlocProvider(
    create: (context) {
      return ProfileCubit(
        context.read<ProfileRepository>(),
      );
    },
    child: const ProfilePage(),
  ),
)`}</code>
          </pre>
          <p>
            Use <code>MultiRepositoryProvider</code> for several repositories.
            Keep networking and persistence in the repository layer; let the
            Cubit or Bloc translate results into feature states.
          </p>

          <h2>New instance versus existing instance</h2>
          <pre>
            <code>{`// New instance: BlocProvider creates and automatically closes it.
BlocProvider(
  create: (_) => CounterCubit(),
  child: const CounterPage(),
)

// Existing instance: BlocProvider.value does not close it.
BlocProvider.value(
  value: context.read<CounterCubit>(),
  child: const CounterDetailsPage(),
)`}</code>
          </pre>
          <p>
            The <code>.value</code> constructor is commonly used when passing an
            existing Bloc to a new route. The original owner remains responsible
            for closing that instance.
          </p>

          <h2>Observe transitions and errors</h2>
          <pre>
            <code>{`class AppBlocObserver extends BlocObserver {
  @override
  void onChange(BlocBase bloc, Change change) {
    super.onChange(bloc, change);
    debugPrint('$bloc $change');
  }

  @override
  void onError(BlocBase bloc, Object error, StackTrace stackTrace) {
    debugPrint('$bloc $error');
    super.onError(bloc, error, stackTrace);
  }
}

void main() {
  Bloc.observer = AppBlocObserver();
  runApp(const MyApp());
}`}</code>
          </pre>
          <p>
            Bloc additionally supports <code>onTransition</code>, which includes
            the event that caused the state change. Avoid logging sensitive
            values in production.
          </p>

          <h2>Test state sequences</h2>
          <pre>
            <code>flutter pub add dev:bloc_test</code>
          </pre>
          <pre>
            <code>{`import 'package:bloc_test/bloc_test.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('initial state is zero', () {
    expect(CounterCubit().state, 0);
  });

  blocTest<CounterCubit, int>(
    'emits 1 when increment is called',
    build: CounterCubit.new,
    act: (cubit) => cubit.increment(),
    expect: () => [1],
  );
}`}</code>
          </pre>
          <p>
            For repository-dependent features, pass a fake or mock repository to
            the Bloc constructor. Test emitted state sequences independently,
            then use widget tests to verify rendering and side effects.
          </p>

          <h2>Provider, Riverpod, or BLoC?</h2>
          <ul>
            <li>
              <strong>Provider:</strong> lightweight widget-tree dependency
              injection, commonly paired with <code>ChangeNotifier</code>.
            </li>
            <li>
              <strong>Riverpod:</strong> provider graph independent of{' '}
              <code>BuildContext</code>, with caching, composition, families, and
              automatic disposal.
            </li>
            <li>
              <strong>flutter_bloc:</strong> explicit stream-based state machines,
              predictable state sequences, optional events, strong separation
              between rendering and side effects, and focused testing tools.
            </li>
          </ul>
          <p>
            Choose based on the team's desired architecture and feature
            complexity. A small local form rarely needs an event-heavy Bloc;
            critical workflows may benefit from its traceability.
          </p>

          <h2>Common mistakes</h2>
          <ul>
            <li>Performing navigation or showing dialogs inside <code>BlocBuilder</code>.</li>
            <li>Mutating state objects after they have been emitted.</li>
            <li>Emitting a state equal to the current state and expecting a rebuild.</li>
            <li>Calling Cubit methods when the architecture intentionally uses Bloc events.</li>
            <li>Directly emitting from a Bloc outside an event handler.</li>
            <li>Creating a new Bloc with <code>BlocProvider.value</code>.</li>
            <li>Manually closing a Bloc owned by <code>BlocProvider(create:)</code>.</li>
            <li>Putting HTTP parsing, database access, and widget concerns in one Bloc.</li>
            <li>Using <code>buildWhen</code> or selectors without immutable values.</li>
            <li>Creating a single global Bloc for unrelated feature state.</li>
          </ul>

          <div className="doc__refs">
            <h2>Resources</h2>
            <ul>
              <li>
                <a href="https://pub.dev/packages/flutter_bloc" target="_blank" rel="noopener noreferrer">
                  flutter_bloc on pub.dev
                </a>
              </li>
              <li>
                <a href="https://bloclibrary.dev/bloc-concepts/" target="_blank" rel="noopener noreferrer">
                  Official Bloc Concepts
                </a>
              </li>
              <li>
                <a href="https://bloclibrary.dev/flutter-bloc-concepts/" target="_blank" rel="noopener noreferrer">
                  Official Flutter Bloc Concepts
                </a>
              </li>
              <li>
                <a href="https://bloclibrary.dev/testing/" target="_blank" rel="noopener noreferrer">
                  Bloc Testing Guide
                </a>
              </li>
              <li>
                <a href="https://pub.dev/documentation/flutter_bloc/latest/" target="_blank" rel="noopener noreferrer">
                  flutter_bloc API Reference
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
      km: (
        <>
          <p className="doc__lede">
            <code>flutter_bloc</code> ផ្តល់ Flutter widgets សម្រាប់ BLoC
            (Business Logic Component) pattern។ វាភ្ជាប់ widget tree ទៅ Cubits
            និង Blocs ពី <code>package:bloc</code>, រក្សា business logic នៅក្រៅ
            presentation layer ខណៈ UI react ទៅ stream នៃ immutable states។
          </p>

          <h2>ដំឡើង flutter_bloc</h2>
          <pre>
            <code>flutter pub add flutter_bloc</code>
          </pre>
          <p>បន្ទាប់មក import Flutter integration៖</p>
          <pre>
            <code>import 'package:flutter_bloc/flutter_bloc.dart';</code>
          </pre>
          <p>
            Current pub.dev release គឺ <code>9.1.1</code>។ Package នេះ depend លើ
            core <code>bloc</code> package រួចហើយ ដូច្នេះ Flutter application ជាទូទៅ
            មិនចាំបាច់ add packages ទាំងពីរដោយផ្ទាល់ទេ។
          </p>

          <h2>Cubit ឬ Bloc?</h2>
          <ul>
            <li>
              <strong>Cubit៖</strong> expose public methods ដូចជា{' '}
              <code>increment()</code> ឬ <code>loadProfile()</code>។ Methods ទាំងនេះ
              emit new states ដោយផ្ទាល់។ Cubit concise និងជា default ល្អសម្រាប់
              straightforward features។
            </li>
            <li>
              <strong>Bloc៖</strong> ទទួល explicit events តាម <code>add</code>,
              process វាក្នុង <code>on&lt;Event&gt;</code> handlers ហើយ emit states។ Bloc
              បន្ថែម structure និង traceability ពេលការដឹងថាអ្វី trigger transition
              នីមួយៗមានសារៈសំខាន់។
            </li>
          </ul>
          <div className="doc__note">
            Widgets ទាំងអស់ដែល export ដោយ <code>flutter_bloc</code> ដំណើរការជាមួយ
            Cubit និង Bloc។ ចាប់ផ្តើមជាមួយ Cubit លុះត្រាតែ explicit events, event
            transformations ឬ transition auditing ផ្តល់ value ពិតប្រាកដ។
          </div>

          <h2>បង្កើត Cubit</h2>
          <pre>
            <code>{`class CounterCubit extends Cubit<int> {
  CounterCubit() : super(0);

  void increment() => emit(state + 1);
  void decrement() => emit(state - 1);
  void reset() => emit(0);
}`}</code>
          </pre>
          <p>
            Value ដែលផ្តល់ទៅ <code>super</code> គឺ initial state។ អាន current
            state ជាមួយ <code>state</code> ហើយ emit next state ពីក្នុង Cubit។ Cubit
            និង Bloc ទាំងពីរ ignore new state ពេលវាស្មើ current state។
          </p>

          <h2>Provide និង render Cubit</h2>
          <pre>
            <code>{`void main() {
  runApp(
    BlocProvider(
      create: (_) => CounterCubit(),
      child: const MyApp(),
    ),
  );
}`}</code>
          </pre>
          <p>
            <code>BlocBuilder</code> rebuild ទៅតាម new states។ Builder គួរជា pure
            function ដែលគ្មាន navigation, dialogs, logging ឬ side effects ផ្សេង៖
          </p>
          <pre>
            <code>{`class CounterPage extends StatelessWidget {
  const CounterPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: BlocBuilder<CounterCubit, int>(
        builder: (context, count) {
          return Center(child: Text('Count: $count'));
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => context.read<CounterCubit>().increment(),
        child: const Icon(Icons.add),
      ),
    );
  }
}`}</code>
          </pre>

          <h2>បង្កើត event-driven Bloc</h2>
          <pre>
            <code>{`sealed class CounterEvent {}

final class CounterIncrementPressed extends CounterEvent {}
final class CounterDecrementPressed extends CounterEvent {}

class CounterBloc extends Bloc<CounterEvent, int> {
  CounterBloc() : super(0) {
    on<CounterIncrementPressed>((event, emit) {
      emit(state + 1);
    });

    on<CounterDecrementPressed>((event, emit) {
      emit(state - 1);
    });
  }
}`}</code>
          </pre>
          <p>Dispatch event ជំនួសការហៅ Cubit method៖</p>
          <pre>
            <code>{`context.read<CounterBloc>().add(
  CounterIncrementPressed(),
);`}</code>
          </pre>
          <p>
            Bloc គួរ emit states តែពី registered event handler។ Transition នោះ
            កត់ current state, triggering event និង next state ដែលធ្វើឱ្យ
            event-driven behavior ងាយ audit។
          </p>

          <h2>Model asynchronous states</h2>
          <p>
            Represent complete UI state ឱ្យច្បាស់ ជំនួសការរក្សា loading, data និង
            error variables ដែលមិនទាក់ទងគ្នា៖
          </p>
          <pre>
            <code>{`sealed class ProfileState {
  const ProfileState();
}

final class ProfileInitial extends ProfileState {}
final class ProfileLoading extends ProfileState {}

final class ProfileLoaded extends ProfileState {
  const ProfileLoaded(this.name);
  final String name;
}

final class ProfileFailure extends ProfileState {
  const ProfileFailure(this.message);
  final String message;
}

class ProfileCubit extends Cubit<ProfileState> {
  ProfileCubit(this._repository) : super(ProfileInitial());

  final ProfileRepository _repository;

  Future<void> loadProfile() async {
    emit(ProfileLoading());

    try {
      final name = await _repository.fetchName();
      emit(ProfileLoaded(name));
    } catch (error, stackTrace) {
      addError(error, stackTrace);
      emit(ProfileFailure('Unable to load profile'));
    }
  }
}`}</code>
          </pre>
          <pre>
            <code>{`BlocBuilder<ProfileCubit, ProfileState>(
  builder: (context, state) {
    if (state is ProfileLoading) {
      return const CircularProgressIndicator();
    }

    if (state is ProfileLoaded) {
      return Text(state.name);
    }

    if (state is ProfileFailure) {
      return Text(state.message);
    }

    return const SizedBox.shrink();
  },
)`}</code>
          </pre>

          <h2>ប្រើ BlocListener សម្រាប់ side effects</h2>
          <p>
            <code>BlocListener</code> រត់ម្តងសម្រាប់ matching state change នីមួយៗ
            បន្ទាប់ពី initial state។ ប្រើវាសម្រាប់ navigation, dialogs, SnackBars,
            analytics និង commands ផ្សេងដែលមិន return widgets៖
          </p>
          <pre>
            <code>{`BlocListener<ProfileCubit, ProfileState>(
  listenWhen: (previous, current) => current is ProfileFailure,
  listener: (context, state) {
    if (state is ProfileFailure) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(state.message)),
      );
    }
  },
  child: const ProfileView(),
)`}</code>
          </pre>
          <p>
            ប្រើ <code>BlocConsumer</code> តែនៅពេល widget មួយពិតជាត្រូវការ builder
            និង listener ទាំងពីរ។ បើមិនដូច្នេះ ការរក្សា <code>BlocBuilder</code> និង{' '}
            <code>BlocListener</code> ដាច់ពីគ្នាធ្វើឱ្យ intent ច្បាស់ជាង។
          </p>

          <h2>គ្រប់គ្រង rebuilds</h2>
          <p>
            <code>buildWhen</code> compare previous និង current state មុនរត់
            builder៖
          </p>
          <pre>
            <code>{`BlocBuilder<CounterCubit, int>(
  buildWhen: (previous, current) {
    return previous.isEven != current.isEven;
  },
  builder: (context, count) {
    return Text(count.isEven ? 'Even' : 'Odd');
  },
)`}</code>
          </pre>
          <p>
            <code>BlocSelector</code> ជាញឹកញាប់ច្បាស់ជាង ពេល widget ត្រូវការតែ
            derived value។ Selected value គួរតែ immutable៖
          </p>
          <pre>
            <code>{`BlocSelector<CounterCubit, int, bool>(
  selector: (count) => count.isEven,
  builder: (context, isEven) {
    return Text(isEven ? 'Even' : 'Odd');
  },
)`}</code>
          </pre>
          <p>
            Context extensions ក៏គាំទ្រ <code>context.select</code>។ កុំបន្ថែម
            filtering គ្រប់កន្លែងមុនវាស់ rebuild problem ពិតប្រាកដ។
          </p>

          <h2>Provide Blocs និង Cubits ច្រើន</h2>
          <pre>
            <code>{`MultiBlocProvider(
  providers: [
    BlocProvider(create: (_) => CounterCubit()),
    BlocProvider(create: (_) => ThemeCubit()),
    BlocProvider(create: (_) => AuthenticationBloc()),
  ],
  child: const MyApp(),
)`}</code>
          </pre>
          <p>
            <code>MultiBlocProvider</code> កែលម្អ readability ប៉ុន្តែ behavior
            ដូច nested <code>BlocProvider</code> widgets។ Scope Bloc នីមួយៗឱ្យទាប
            ក្នុង tree តាមដែលអាចធ្វើបាន ប៉ុន្តែនៅខាងលើ consumers ទាំងអស់។
          </p>

          <h2>Inject repositories</h2>
          <p>
            ប្រើ <code>RepositoryProvider</code> សម្រាប់ API clients, repositories
            និង non-Bloc dependencies ផ្សេង។ Inject វាទៅ Cubit ឬ Bloc តាម
            constructor៖
          </p>
          <pre>
            <code>{`RepositoryProvider(
  create: (_) => ProfileRepository(),
  dispose: (repository) => repository.dispose(),
  child: BlocProvider(
    create: (context) {
      return ProfileCubit(
        context.read<ProfileRepository>(),
      );
    },
    child: const ProfilePage(),
  ),
)`}</code>
          </pre>
          <p>
            ប្រើ <code>MultiRepositoryProvider</code> សម្រាប់ repositories ច្រើន។
            រក្សា networking និង persistence ក្នុង repository layer; ឱ្យ Cubit ឬ
            Bloc បម្លែង results ទៅ feature states។
          </p>

          <h2>New instance និង existing instance</h2>
          <pre>
            <code>{`// New instance: BlocProvider creates and automatically closes it.
BlocProvider(
  create: (_) => CounterCubit(),
  child: const CounterPage(),
)

// Existing instance: BlocProvider.value does not close it.
BlocProvider.value(
  value: context.read<CounterCubit>(),
  child: const CounterDetailsPage(),
)`}</code>
          </pre>
          <p>
            <code>.value</code> constructor ជាញឹកញាប់ប្រើពេលបញ្ជូន existing Bloc
            ទៅ route ថ្មី។ Original owner នៅតែទទួលខុសត្រូវ close instance នោះ។
          </p>

          <h2>Observe transitions និង errors</h2>
          <pre>
            <code>{`class AppBlocObserver extends BlocObserver {
  @override
  void onChange(BlocBase bloc, Change change) {
    super.onChange(bloc, change);
    debugPrint('$bloc $change');
  }

  @override
  void onError(BlocBase bloc, Object error, StackTrace stackTrace) {
    debugPrint('$bloc $error');
    super.onError(bloc, error, stackTrace);
  }
}

void main() {
  Bloc.observer = AppBlocObserver();
  runApp(const MyApp());
}`}</code>
          </pre>
          <p>
            Bloc ក៏គាំទ្រ <code>onTransition</code> ដែលរួមមាន event បង្ក state
            change។ កុំ log sensitive values ក្នុង production។
          </p>

          <h2>Test state sequences</h2>
          <pre>
            <code>flutter pub add dev:bloc_test</code>
          </pre>
          <pre>
            <code>{`import 'package:bloc_test/bloc_test.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('initial state is zero', () {
    expect(CounterCubit().state, 0);
  });

  blocTest<CounterCubit, int>(
    'emits 1 when increment is called',
    build: CounterCubit.new,
    act: (cubit) => cubit.increment(),
    expect: () => [1],
  );
}`}</code>
          </pre>
          <p>
            សម្រាប់ repository-dependent features សូមបញ្ជូន fake ឬ mock
            repository ទៅ Bloc constructor។ Test emitted state sequences ដោយ
            ឯករាជ្យ បន្ទាប់មកប្រើ widget tests ដើម្បី verify rendering និង side
            effects។
          </p>

          <h2>Provider, Riverpod ឬ BLoC?</h2>
          <ul>
            <li>
              <strong>Provider៖</strong> lightweight widget-tree dependency
              injection ដែលជាទូទៅប្រើជាមួយ <code>ChangeNotifier</code>។
            </li>
            <li>
              <strong>Riverpod៖</strong> provider graph independent ពី{' '}
              <code>BuildContext</code> ជាមួយ caching, composition, families និង
              automatic disposal។
            </li>
            <li>
              <strong>flutter_bloc៖</strong> explicit stream-based state machines,
              predictable state sequences, optional events, strong separation
              រវាង rendering និង side effects និង focused testing tools។
            </li>
          </ul>
          <p>
            ជ្រើសតាម architecture ដែល team ចង់បាន និង feature complexity។ Local
            form តូចមួយកម្រត្រូវការ event-heavy Bloc; critical workflows អាចទទួល
            ប្រយោជន៍ពី traceability របស់វា។
          </p>

          <h2>កំហុសទូទៅ</h2>
          <ul>
            <li>ធ្វើ navigation ឬបង្ហាញ dialogs ក្នុង <code>BlocBuilder</code>។</li>
            <li>Mutate state objects បន្ទាប់ពី emit រួច។</li>
            <li>Emit state ស្មើ current state ហើយរំពឹង rebuild។</li>
            <li>ហៅ Cubit methods ពេល architecture កំណត់ឱ្យប្រើ Bloc events។</li>
            <li>Directly emit ពី Bloc ខាងក្រៅ event handler។</li>
            <li>បង្កើត new Bloc ជាមួយ <code>BlocProvider.value</code>។</li>
            <li>Manually close Bloc ដែល owned ដោយ <code>BlocProvider(create:)</code>។</li>
            <li>ដាក់ HTTP parsing, database access និង widget concerns ក្នុង Bloc មួយ។</li>
            <li>ប្រើ <code>buildWhen</code> ឬ selectors ជាមួយ mutable values។</li>
            <li>បង្កើត single global Bloc សម្រាប់ unrelated feature state។</li>
          </ul>

          <div className="doc__refs">
            <h2>ធនធាន</h2>
            <ul>
              <li>
                <a href="https://pub.dev/packages/flutter_bloc" target="_blank" rel="noopener noreferrer">
                  flutter_bloc នៅលើ pub.dev
                </a>
              </li>
              <li>
                <a href="https://bloclibrary.dev/bloc-concepts/" target="_blank" rel="noopener noreferrer">
                  Official Bloc Concepts
                </a>
              </li>
              <li>
                <a href="https://bloclibrary.dev/flutter-bloc-concepts/" target="_blank" rel="noopener noreferrer">
                  Official Flutter Bloc Concepts
                </a>
              </li>
              <li>
                <a href="https://bloclibrary.dev/testing/" target="_blank" rel="noopener noreferrer">
                  Bloc Testing Guide
                </a>
              </li>
              <li>
                <a href="https://pub.dev/documentation/flutter_bloc/latest/" target="_blank" rel="noopener noreferrer">
                  flutter_bloc API Reference
                </a>
              </li>
            </ul>
          </div>
        </>
      ),
    },
  },
  {
    id: "doc-gennal-install",
    slug: "install-gennal",
    title: {
      en: "Install GenNal",
      km: "ដំឡើង GenNal",
    },
    categoryId: "gennal",
    body: {
      en: <StaticDoc html={"<p class=\"doc__lede\">GenNal is a desktop cockpit for running Codex, Claude, Gemini, and custom command-line agents in one local workspace.</p><h2>Choose your installer</h2><p>The current release is <strong>GenNal 1.0.23</strong>. Download the installer that matches your operating system and processor.</p><ul><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-Setup-1.0.23.exe\">Windows x64 setup</a></li><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-1.0.23-arm64.dmg\">macOS for Apple silicon</a></li><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-1.0.23-x64.dmg\">macOS for Intel</a></li><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-1.0.23.AppImage\">Linux AppImage</a></li><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-1.0.23.deb\">Linux Debian package</a></li></ul><h2>Install on your operating system</h2><p>On Windows, open the downloaded setup file. On macOS, open the DMG and move GenNal to Applications. On Linux, install the Debian package or make the AppImage executable before opening it.</p><pre><code>chmod +x GenNal-1.0.23.AppImage\n./GenNal-1.0.23.AppImage</code></pre><h2>Open the full download page</h2><p>Visit the <a href=\"https://gen-nal.onrender.com/#download\" target=\"_blank\" rel=\"noopener noreferrer\">GenNal download page</a> to review every available format before installing.</p><h2>Developer</h2><p>GenNal is developed by <a href=\"https://github.com/chydevit\" target=\"_blank\" rel=\"noopener noreferrer\">Chy Devit</a>. The project source is available from the <a href=\"https://github.com/Gen-Group/GenNal\" target=\"_blank\" rel=\"noopener noreferrer\">GenNal GitHub repository</a>.</p>"} />,
      km: <StaticDoc html={"<p class=\"doc__lede\">GenNal គឺជាកម្មវិធី desktop សម្រាប់ដំណើរការ Codex, Claude, Gemini និង command-line agents ផ្សេងៗក្នុង local workspace តែមួយ។</p><h2>ជ្រើសរើសកម្មវិធីដំឡើង</h2><p>កំណែបច្ចុប្បន្នគឺ <strong>GenNal 1.0.23</strong>។ ទាញយកកម្មវិធីដំឡើង ដែលត្រូវនឹងប្រព័ន្ធប្រតិបត្តិការ និង processor របស់អ្នក។</p><ul><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-Setup-1.0.23.exe\">Windows x64 setup</a></li><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-1.0.23-arm64.dmg\">macOS សម្រាប់ Apple silicon</a></li><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-1.0.23-x64.dmg\">macOS សម្រាប់ Intel</a></li><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-1.0.23.AppImage\">Linux AppImage</a></li><li><a href=\"https://gen-nal.onrender.com/downloads/GenNal-1.0.23.deb\">Linux Debian package</a></li></ul><h2>ដំឡើងតាមប្រព័ន្ធប្រតិបត្តិការ</h2><p>នៅលើ Windows សូមបើក setup file។ នៅលើ macOS សូមបើក DMG ហើយផ្លាស់ទី GenNal ទៅ Applications។ នៅលើ Linux សូមដំឡើង Debian package ឬធ្វើឱ្យ AppImage អាចដំណើរការបានមុនពេលបើក។</p><pre><code>chmod +x GenNal-1.0.23.AppImage\n./GenNal-1.0.23.AppImage</code></pre><h2>បើកទំព័រទាញយកពេញលេញ</h2><p>សូមចូលទៅកាន់ <a href=\"https://gen-nal.onrender.com/#download\" target=\"_blank\" rel=\"noopener noreferrer\">ទំព័រទាញយក GenNal</a> ដើម្បីមើលទ្រង់ទ្រាយទាំងអស់មុនពេលដំឡើង។</p><h2>អ្នកអភិវឌ្ឍន៍</h2><p>GenNal ត្រូវបានអភិវឌ្ឍដោយ <a href=\"https://github.com/chydevit\" target=\"_blank\" rel=\"noopener noreferrer\">Chy Devit</a>។ Source code របស់គម្រោងមាននៅក្នុង <a href=\"https://github.com/Gen-Group/GenNal\" target=\"_blank\" rel=\"noopener noreferrer\">GenNal GitHub repository</a>។</p>"} />,
    },
  },
  {
    id: "doc-13",
    slug: "liquid-glass-renderer",
    title: {
      en: "Liquid Glass Renderer - Flutter Glass Effects",
      km: "Liquid Glass Renderer - Effect កញ្ចក់សម្រាប់ Flutter",
    },
    categoryId: "ui-components",
    body: {
      en: <StaticDoc html={"<p class=\"doc__lede\"><code>liquid_glass_renderer</code> creates customizable liquid-glass and frosted-glass surfaces in Flutter. It supports refraction, background blur, tinting, blended shapes, interactive glow, and a lighter <code>FakeGlass</code> fallback.</p><div class=\"doc__note\"><strong>Experimental:</strong> this package is currently a pre-release. Its shader effects can be computationally expensive, so test them carefully on every class of device you support. The full renderer requires Impeller and does not currently support Web, Windows, or Linux.</div><h2>Install the package</h2><pre><code>flutter pub add liquid_glass_renderer</code></pre><p>Import the package in your Dart file:</p><pre><code>import 'package:liquid_glass_renderer/liquid_glass_renderer.dart';</code></pre><h2>Create a liquid-glass surface</h2><p>The effect refracts pixels behind the glass widget. Put your background and glass layer in a <code>Stack</code>, and place each <code>LiquidGlass</code> inside a <code>LiquidGlassLayer</code>.</p><pre><code>Stack(\n  children: [\n    Positioned.fill(\n      child: Image.asset(\n        'assets/background.jpg',\n        fit: BoxFit.cover,\n      ),\n    ),\n    Center(\n      child: LiquidGlassLayer(\n        settings: const LiquidGlassSettings(\n          thickness: 20,\n          blur: 10,\n          glassColor: Color(0x33FFFFFF),\n        ),\n        child: LiquidGlass(\n          shape: LiquidRoundedSuperellipse(\n            borderRadius: 32,\n          ),\n          child: const SizedBox(\n            width: 220,\n            height: 120,\n            child: Center(child: Text('Liquid Glass')),\n          ),\n        ),\n      ),\n    ),\n  ],\n)</code></pre><h2>Customize the glass</h2><p>Pass <code>LiquidGlassSettings</code> to a layer to configure all glass widgets inside it:</p><ul><li><code>glassColor</code> controls the tint and its opacity.</li><li><code>thickness</code> controls background distortion.</li><li><code>blur</code> controls the background blur amount.</li><li><code>refractiveIndex</code> controls material refraction.</li><li><code>lightIntensity</code> and <code>outlineIntensity</code> control highlights and edges.</li><li><code>saturation</code> controls the color intensity visible through the glass.</li></ul><h2>Blend multiple shapes</h2><p>Wrap <code>LiquidGlass.grouped</code> widgets in a <code>LiquidGlassBlendGroup</code> when several shapes should merge like liquid:</p><pre><code>LiquidGlassLayer(\n  child: LiquidGlassBlendGroup(\n    blend: 20,\n    child: Row(\n      mainAxisSize: MainAxisSize.min,\n      children: [\n        LiquidGlass.grouped(\n          shape: LiquidRoundedSuperellipse(borderRadius: 28),\n          child: const SizedBox.square(dimension: 80),\n        ),\n        const SizedBox(width: 20),\n        LiquidGlass.grouped(\n          shape: LiquidRoundedSuperellipse(borderRadius: 28),\n          child: const SizedBox.square(dimension: 80),\n        ),\n      ],\n    ),\n  ),\n)</code></pre><p>A blend group supports at most 16 shapes, but performance declines as more shapes are added. Keep groups small.</p><h2>Use FakeGlass for better performance</h2><p><code>FakeGlass</code> creates a similar appearance with a backdrop filter instead of true refraction. Use it for less-visible, off-screen, or performance-sensitive surfaces. It does not support <code>thickness</code> or <code>refractiveIndex</code>.</p><pre><code>FakeGlass(\n  shape: LiquidRoundedSuperellipse(borderRadius: 24),\n  settings: const LiquidGlassSettings(\n    blur: 10,\n    glassColor: Color(0x33FFFFFF),\n  ),\n  child: const SizedBox(\n    width: 180,\n    height: 96,\n    child: Center(child: Text('Fast Glass')),\n  ),\n)</code></pre><h2>Performance checklist</h2><ul><li>Confirm the app is running with Flutter's Impeller engine.</li><li>Share one layer between shapes that use the same settings.</li><li>Keep glass layers and blend groups as small as possible.</li><li>Limit the number of blended and animated shapes.</li><li>Test frame rate, memory, power usage, and jank on lower-end and mid-range devices.</li><li>Replace low-impact effects with <code>FakeGlass</code> when needed.</li></ul><div class=\"doc__refs\"><h2>Resources</h2><ul><li><a href=\"https://pub.dev/packages/liquid_glass_renderer\" target=\"_blank\" rel=\"noopener noreferrer\">liquid_glass_renderer on pub.dev</a></li><li><a href=\"https://pub.dev/documentation/liquid_glass_renderer/latest/\" target=\"_blank\" rel=\"noopener noreferrer\">Liquid Glass Renderer API Reference</a></li></ul></div>"} />,
      km: <StaticDoc html={"<p class=\"doc__lede\"><code>liquid_glass_renderer</code> បង្កើតផ្ទៃ liquid glass និង frosted glass ដែលអាចកែតម្រូវបានក្នុង Flutter។ វាគាំទ្រ refraction, background blur, ការលាយពណ៌, ការបញ្ចូលរូបរាងចូលគ្នា, interactive glow និងជម្រើស <code>FakeGlass</code> ដែលប្រើធនធានតិចជាង។</p><div class=\"doc__note\"><strong>កំពុងសាកល្បង៖</strong> package នេះនៅជា pre-release។ Shader effects របស់វាអាចត្រូវការថាមពលគណនាច្រើន ដូច្នេះសូមសាកល្បងលើឧបករណ៍ គ្រប់កម្រិតដែលអ្នកគាំទ្រ។ Renderer ពេញលេញត្រូវការ Impeller ហើយ បច្ចុប្បន្នមិនគាំទ្រ Web, Windows ឬ Linux ទេ។</div><h2>ដំឡើង package</h2><pre><code>flutter pub add liquid_glass_renderer</code></pre><p>នាំចូល package ទៅក្នុងឯកសារ Dart៖</p><pre><code>import 'package:liquid_glass_renderer/liquid_glass_renderer.dart';</code></pre><h2>បង្កើតផ្ទៃ liquid glass</h2><p>Effect នេះធ្វើ refraction លើ pixels នៅពីក្រោយ glass widget។ ដាក់ background និង glass layer ក្នុង <code>Stack</code> ហើយដាក់ <code>LiquidGlass</code> នីមួយៗក្នុង <code>LiquidGlassLayer</code>។</p><pre><code>Stack(\n  children: [\n    Positioned.fill(\n      child: Image.asset(\n        'assets/background.jpg',\n        fit: BoxFit.cover,\n      ),\n    ),\n    Center(\n      child: LiquidGlassLayer(\n        settings: const LiquidGlassSettings(\n          thickness: 20,\n          blur: 10,\n          glassColor: Color(0x33FFFFFF),\n        ),\n        child: LiquidGlass(\n          shape: LiquidRoundedSuperellipse(\n            borderRadius: 32,\n          ),\n          child: const SizedBox(\n            width: 220,\n            height: 120,\n            child: Center(child: Text('Liquid Glass')),\n          ),\n        ),\n      ),\n    ),\n  ],\n)</code></pre><h2>កែតម្រូវកញ្ចក់</h2><p>បញ្ជូន <code>LiquidGlassSettings</code> ទៅ layer ដើម្បីកំណត់ glass widgets ទាំងអស់នៅខាងក្នុង៖</p><ul><li><code>glassColor</code> កំណត់ពណ៌ និងតម្លាភាព។</li><li><code>thickness</code> កំណត់ background distortion។</li><li><code>blur</code> កំណត់កម្រិតព្រិលរបស់ background។</li><li><code>refractiveIndex</code> កំណត់ refraction របស់កញ្ចក់។</li><li><code>lightIntensity</code> និង <code>outlineIntensity</code> កំណត់ពន្លឺ និងគែម។</li><li><code>saturation</code> កំណត់កម្រិតពណ៌ដែលឃើញតាមកញ្ចក់។</li></ul><h2>បញ្ចូល shapes ច្រើនចូលគ្នា</h2><p>Wrap <code>LiquidGlass.grouped</code> widgets ក្នុង <code>LiquidGlassBlendGroup</code> នៅពេល shapes ច្រើនត្រូវបញ្ចូលគ្នា ដូចវត្ថុរាវ៖</p><pre><code>LiquidGlassLayer(\n  child: LiquidGlassBlendGroup(\n    blend: 20,\n    child: Row(\n      mainAxisSize: MainAxisSize.min,\n      children: [\n        LiquidGlass.grouped(\n          shape: LiquidRoundedSuperellipse(borderRadius: 28),\n          child: const SizedBox.square(dimension: 80),\n        ),\n        const SizedBox(width: 20),\n        LiquidGlass.grouped(\n          shape: LiquidRoundedSuperellipse(borderRadius: 28),\n          child: const SizedBox.square(dimension: 80),\n        ),\n      ],\n    ),\n  ),\n)</code></pre><p>Blend group មួយគាំទ្ររហូតដល់ 16 shapes ប៉ុន្តែ performance នឹងថយចុះ នៅពេលបន្ថែម shapes កាន់តែច្រើន។ សូមរក្សា groups ឱ្យតូច។</p><h2>ប្រើ FakeGlass ដើម្បីបង្កើន performance</h2><p><code>FakeGlass</code> បង្កើតរូបរាងស្រដៀងគ្នាដោយប្រើ backdrop filter ជំនួសឱ្យ refraction ពិតប្រាកដ។ ប្រើវាសម្រាប់ផ្ទៃដែលមិនសូវឃើញ, off-screen ឬត្រូវការសន្សំ performance។ វាមិនគាំទ្រ <code>thickness</code> ឬ <code>refractiveIndex</code> ទេ។</p><pre><code>FakeGlass(\n  shape: LiquidRoundedSuperellipse(borderRadius: 24),\n  settings: const LiquidGlassSettings(\n    blur: 10,\n    glassColor: Color(0x33FFFFFF),\n  ),\n  child: const SizedBox(\n    width: 180,\n    height: 96,\n    child: Center(child: Text('Fast Glass')),\n  ),\n)</code></pre><h2>បញ្ជីត្រួតពិនិត្យ performance</h2><ul><li>ផ្ទៀងផ្ទាត់ថាកម្មវិធីកំពុងប្រើ Impeller របស់ Flutter។</li><li>ចែករំលែក layer មួយសម្រាប់ shapes ដែលមាន settings ដូចគ្នា។</li><li>រក្សាទំហំ glass layers និង blend groups ឱ្យតូច។</li><li>កំណត់ចំនួន shapes ដែល blend និងមានចលនា។</li><li>សាកល្បង frame rate, memory, power usage និង jank លើឧបករណ៍កម្រិត ទាប និងមធ្យម។</li><li>ជំនួស effects ដែលមិនសូវសំខាន់ដោយ <code>FakeGlass</code> នៅពេលចាំបាច់។</li></ul><div class=\"doc__refs\"><h2>ធនធាន</h2><ul><li><a href=\"https://pub.dev/packages/liquid_glass_renderer\" target=\"_blank\" rel=\"noopener noreferrer\">liquid_glass_renderer នៅលើ pub.dev</a></li><li><a href=\"https://pub.dev/documentation/liquid_glass_renderer/latest/\" target=\"_blank\" rel=\"noopener noreferrer\">ឯកសារយោង API របស់ Liquid Glass Renderer</a></li></ul></div>"} />,
    },
  },
  {
    id: "doc-14",
    slug: "cupertino-native-better",
    title: {
      en: "Cupertino Native Better - Native iOS Glass",
      km: "Cupertino Native Better - កញ្ចក់ Native សម្រាប់ iOS",
    },
    categoryId: "ui-components",
    body: {
      en: <StaticDoc html={"<p class=\"doc__lede\"><code>cupertino_native_better</code> provides native Cupertino and iOS 26 Liquid Glass components for Flutter. It renders Apple UI with native platform views while providing graceful fallbacks on older Apple systems and other platforms.</p><h2>Requirements and platform behavior</h2><ul><li>Flutter 3.3.0 or newer.</li><li>Dart SDK 3.9.0 or newer.</li><li>iOS 15.0 or newer; native Liquid Glass requires iOS 26+.</li><li>macOS 11.0 or newer; native Liquid Glass requires macOS 26+.</li><li>Older Apple versions use Cupertino fallbacks. Android and Web use Material or standard Flutter fallbacks.</li></ul><h2>Install the package</h2><pre><code>flutter pub add cupertino_native_better</code></pre><p>Import the package:</p><pre><code>import 'package:cupertino_native_better/cupertino_native_better.dart';</code></pre><h2>Register the route observer</h2><p>Register <code>CNTabBarRouteObserver</code> once on the root navigator. It coordinates native platform views with sheets, dialogs, popups, and other routes so glass halos and tab bars do not appear above modal content.</p><pre><code>CupertinoApp(\n  navigatorObservers: [CNTabBarRouteObserver()],\n  home: const HomePage(),\n);</code></pre><p>The same observer works with a Material app or GoRouter:</p><pre><code>MaterialApp(\n  navigatorObservers: [CNTabBarRouteObserver()],\n  home: const HomePage(),\n);\n\nfinal router = GoRouter(\n  observers: [CNTabBarRouteObserver()],\n  routes: [...],\n);</code></pre><h2>Create a native button</h2><pre><code>CNButton(\n  label: 'Get Started',\n  icon: CNSymbol('arrow.right', size: 18),\n  config: CNButtonConfig(\n    style: CNButtonStyle.glass,\n    imagePlacement: CNImagePlacement.trailing,\n  ),\n  onPressed: () {\n    // Handle the tap.\n  },\n)</code></pre><p>Button styles include <code>plain</code>, <code>gray</code>, <code>tinted</code>, <code>bordered</code>, <code>filled</code>, <code>glass</code>, and <code>prominentGlass</code>. Use <code>CNButton.icon</code> for a circular icon-only button.</p><h2>Use native icons</h2><p>Components accept SF Symbols, Flutter <code>IconData</code>, and PNG, SVG, or JPG assets. Image assets have the highest priority, followed by custom icons and SF Symbols.</p><pre><code>// SF Symbol\nCNIcon(\n  symbol: CNSymbol(\n    'star.fill',\n    size: 32,\n    color: Colors.amber,\n    mode: CNSymbolRenderingMode.multicolor,\n  ),\n);\n\n// Flutter icon\nCNButton(\n  label: 'Home',\n  customIcon: CupertinoIcons.home,\n  onPressed: () {},\n);\n\n// Image asset\nCNButton(\n  label: 'Custom',\n  imageAsset: CNImageAsset('assets/icons/custom.png', size: 20),\n  onPressed: () {},\n);</code></pre><h2>Add a native tab bar</h2><pre><code>CNTabBar(\n  items: [\n    CNTabBarItem(\n      label: 'Home',\n      icon: CNSymbol('house'),\n      activeIcon: CNSymbol('house.fill'),\n    ),\n    CNTabBarItem(\n      label: 'Profile',\n      icon: CNSymbol('person.crop.circle'),\n      activeIcon: CNSymbol('person.crop.circle.fill'),\n    ),\n  ],\n  currentIndex: selectedIndex,\n  onTap: (index) =&gt; setState(() =&gt; selectedIndex = index),\n)</code></pre><p>Use <code>CNTabBar</code> for normal Flutter screens. <code>CNTabBarNative</code> is an iOS 26-only native takeover and is not a drop-in replacement for <code>Scaffold.bottomNavigationBar</code>.</p><h2>Apply Liquid Glass to content</h2><pre><code>LiquidGlassContainer(\n  config: LiquidGlassConfig(\n    effect: CNGlassEffect.regular,\n    shape: CNGlassEffectShape.rect,\n    cornerRadius: 16,\n    interactive: true,\n  ),\n  child: const Padding(\n    padding: EdgeInsets.all(16),\n    child: Text('Glass Effect'),\n  ),\n)</code></pre><h2>Present bottom sheets safely</h2><p>Prefer the package wrappers so it can track which native widgets are covered by a sheet and temporarily hide only those platform views:</p><pre><code>CNBottomSheet.show(\n  context: context,\n  builder: (context) =&gt; const SettingsSheet(),\n);</code></pre><p>If you use Flutter's sheet API directly, wrap the sheet content in <code>CNSheetGeometryProbe</code>.</p><h2>Performance guidance</h2><div class=\"doc__note\"><code>LiquidGlassContainer</code> uses a native platform view. Use it for static cards, headers, navigation bars, and floating controls. Do not create many instances inside long <code>ListView.builder</code> or <code>GridView</code> collections because that can cause jank.</div><div class=\"doc__refs\"><h2>Resources</h2><ul><li><a href=\"https://pub.dev/packages/cupertino_native_better\" target=\"_blank\" rel=\"noopener noreferrer\">cupertino_native_better on pub.dev</a></li><li><a href=\"https://gunumdogdu.com/docs\" target=\"_blank\" rel=\"noopener noreferrer\">Official component documentation</a></li><li><a href=\"https://pub.dev/documentation/cupertino_native_better/latest/\" target=\"_blank\" rel=\"noopener noreferrer\">API reference</a></li></ul></div>"} />,
      km: <StaticDoc html={"<p class=\"doc__lede\"><code>cupertino_native_better</code> ផ្តល់ Cupertino components និង iOS 26 Liquid Glass ដោយប្រើ native សម្រាប់ Flutter។ វាបង្ហាញ Apple UI តាម native platform views និងផ្តល់ fallback សមរម្យលើ Apple systems ចាស់ៗ និង platforms ផ្សេងទៀត។</p><h2>តម្រូវការ និងដំណើរការតាម platform</h2><ul><li>Flutter 3.3.0 ឬថ្មីជាងនេះ។</li><li>Dart SDK 3.9.0 ឬថ្មីជាងនេះ។</li><li>iOS 15.0 ឬថ្មីជាងនេះ; native Liquid Glass ត្រូវការ iOS 26+។</li><li>macOS 11.0 ឬថ្មីជាងនេះ; native Liquid Glass ត្រូវការ macOS 26+។</li><li>Apple versions ចាស់ប្រើ Cupertino fallbacks។ Android និង Web ប្រើ Material ឬ Flutter fallbacks ធម្មតា។</li></ul><h2>ដំឡើង package</h2><pre><code>flutter pub add cupertino_native_better</code></pre><p>នាំចូល package៖</p><pre><code>import 'package:cupertino_native_better/cupertino_native_better.dart';</code></pre><h2>ចុះឈ្មោះ route observer</h2><p>ចុះឈ្មោះ <code>CNTabBarRouteObserver</code> ម្តងនៅ root navigator។ វា សម្របសម្រួល native platform views ជាមួយ sheets, dialogs, popups និង routes ផ្សេងៗ ដើម្បីកុំឱ្យ glass halos និង tab bars បង្ហាញពីលើ modal content។</p><pre><code>CupertinoApp(\n  navigatorObservers: [CNTabBarRouteObserver()],\n  home: const HomePage(),\n);</code></pre><p>Observer ដូចគ្នាអាចប្រើជាមួយ Material app ឬ GoRouter៖</p><pre><code>MaterialApp(\n  navigatorObservers: [CNTabBarRouteObserver()],\n  home: const HomePage(),\n);\n\nfinal router = GoRouter(\n  observers: [CNTabBarRouteObserver()],\n  routes: [...],\n);</code></pre><h2>បង្កើត native button</h2><pre><code>CNButton(\n  label: 'Get Started',\n  icon: CNSymbol('arrow.right', size: 18),\n  config: CNButtonConfig(\n    style: CNButtonStyle.glass,\n    imagePlacement: CNImagePlacement.trailing,\n  ),\n  onPressed: () {\n    // Handle the tap.\n  },\n)</code></pre><p>Button styles មាន <code>plain</code>, <code>gray</code>, <code>tinted</code>, <code>bordered</code>, <code>filled</code>, <code>glass</code> និង <code>prominentGlass</code>។ ប្រើ <code>CNButton.icon</code> សម្រាប់ប៊ូតុងមូលដែលមានតែ icon។</p><h2>ប្រើ native icons</h2><p>Components ទទួល SF Symbols, Flutter <code>IconData</code> និង PNG, SVG ឬ JPG assets។ Image assets មានអាទិភាពខ្ពស់បំផុត បន្ទាប់មក custom icons និង SF Symbols។</p><pre><code>// SF Symbol\nCNIcon(\n  symbol: CNSymbol(\n    'star.fill',\n    size: 32,\n    color: Colors.amber,\n    mode: CNSymbolRenderingMode.multicolor,\n  ),\n);\n\n// Flutter icon\nCNButton(\n  label: 'Home',\n  customIcon: CupertinoIcons.home,\n  onPressed: () {},\n);\n\n// Image asset\nCNButton(\n  label: 'Custom',\n  imageAsset: CNImageAsset('assets/icons/custom.png', size: 20),\n  onPressed: () {},\n);</code></pre><h2>បន្ថែម native tab bar</h2><pre><code>CNTabBar(\n  items: [\n    CNTabBarItem(\n      label: 'Home',\n      icon: CNSymbol('house'),\n      activeIcon: CNSymbol('house.fill'),\n    ),\n    CNTabBarItem(\n      label: 'Profile',\n      icon: CNSymbol('person.crop.circle'),\n      activeIcon: CNSymbol('person.crop.circle.fill'),\n    ),\n  ],\n  currentIndex: selectedIndex,\n  onTap: (index) =&gt; setState(() =&gt; selectedIndex = index),\n)</code></pre><p>ប្រើ <code>CNTabBar</code> សម្រាប់ Flutter screens ធម្មតា។ <code>CNTabBarNative</code> ជា native takeover សម្រាប់ iOS 26 ប៉ុណ្ណោះ ហើយមិនមែនជាជម្រើសជំនួសផ្ទាល់សម្រាប់ <code>Scaffold.bottomNavigationBar</code> ទេ។</p><h2>ដាក់ Liquid Glass លើ content</h2><pre><code>LiquidGlassContainer(\n  config: LiquidGlassConfig(\n    effect: CNGlassEffect.regular,\n    shape: CNGlassEffectShape.rect,\n    cornerRadius: 16,\n    interactive: true,\n  ),\n  child: const Padding(\n    padding: EdgeInsets.all(16),\n    child: Text('Glass Effect'),\n  ),\n)</code></pre><h2>បង្ហាញ bottom sheets ដោយសុវត្ថិភាព</h2><p>គួរប្រើ wrappers របស់ package ដើម្បីឱ្យវាដឹងថា native widgets ណាខ្លះ ត្រូវ sheet គ្របពីលើ ហើយលាក់តែ platform views ទាំងនោះជាបណ្ដោះអាសន្ន៖</p><pre><code>CNBottomSheet.show(\n  context: context,\n  builder: (context) =&gt; const SettingsSheet(),\n);</code></pre><p>បើប្រើ sheet API របស់ Flutter ដោយផ្ទាល់ ត្រូវ wrap sheet content ក្នុង <code>CNSheetGeometryProbe</code>។</p><h2>ការណែនាំ performance</h2><div class=\"doc__note\"><code>LiquidGlassContainer</code> ប្រើ native platform view។ ប្រើវា សម្រាប់ static cards, headers, navigation bars និង floating controls។ កុំបង្កើត instances ច្រើនក្នុង <code>ListView.builder</code> ឬ <code>GridView</code> វែងៗ ព្រោះវាអាចបង្កឱ្យមាន jank។</div><div class=\"doc__refs\"><h2>ធនធាន</h2><ul><li><a href=\"https://pub.dev/packages/cupertino_native_better\" target=\"_blank\" rel=\"noopener noreferrer\">cupertino_native_better នៅលើ pub.dev</a></li><li><a href=\"https://gunumdogdu.com/docs\" target=\"_blank\" rel=\"noopener noreferrer\">ឯកសារ components ផ្លូវការ</a></li><li><a href=\"https://pub.dev/documentation/cupertino_native_better/latest/\" target=\"_blank\" rel=\"noopener noreferrer\">ឯកសារយោង API</a></li></ul></div>"} />,
    },
  },
  {
    id: "doc-15",
    slug: "heroui-v3-react-guide",
    title: {
      en: "HeroUI v3 for React: Setup and Theming",
      km: "HeroUI v3 សម្រាប់ React៖ ការដំឡើង និងកំណត់ Theme",
    },
    categoryId: "ui-components",
    body: {
      en: <StaticDoc html={"<p class=\"doc__lede\">HeroUI v3 is an open-source React component library built with Tailwind CSS v4 and React Aria Components. It provides accessible, typed components with polished defaults while keeping every part customizable.</p><div class=\"doc__note\">This guide covers HeroUI v3. The current requirements are React 19 or newer and Tailwind CSS v4.</div><h2>Install HeroUI</h2><p>Install the React components and styles packages:</p><pre><code>npm install @heroui/react @heroui/styles</code></pre><p>You can also let the official CLI install HeroUI and its peer dependencies:</p><pre><code>npx heroui-cli@latest install\n\n# Check the project configuration afterward\nnpx heroui-cli@latest doctor</code></pre><h2>Import the styles</h2><p>Add both imports to the application's main CSS file. The order matters: Tailwind must be imported before HeroUI.</p><pre><code>@import \"tailwindcss\";\n@import \"@heroui/styles\";</code></pre><h2>Use a component</h2><p>Import components from <code>@heroui/react</code>. HeroUI is tree-shakeable, so the production bundle includes only the code the application uses.</p><pre><code>import { Button } from \"@heroui/react\";\n\nexport default function SaveButton() {\n  return (\n    &lt;Button variant=\"primary\" onPress={() =&gt; console.log(\"Saved\")}&gt;\n      Save changes\n    &lt;/Button&gt;\n  );\n}</code></pre><p>HeroUI follows React Aria conventions such as <code>onPress</code> and <code>isDisabled</code>. These APIs provide consistent mouse, touch, keyboard, and screen-reader behavior.</p><h2>Configure light and dark themes</h2><p>Apply a theme with a class and <code>data-theme</code> on the root element, then use HeroUI's semantic color utilities:</p><pre><code>&lt;html class=\"light\" data-theme=\"light\"&gt;\n  &lt;body class=\"bg-background text-foreground\"&gt;\n    &lt;div id=\"root\"&gt;&lt;/div&gt;\n  &lt;/body&gt;\n&lt;/html&gt;</code></pre><p>For dark mode, change both values:</p><pre><code>document.documentElement.classList.toggle(\"dark\", isDark);\ndocument.documentElement.classList.toggle(\"light\", !isDark);\ndocument.documentElement.dataset.theme = isDark ? \"dark\" : \"light\";</code></pre><h2>Customize the design tokens</h2><p>HeroUI exposes semantic CSS variables. Override them in your global stylesheet to keep component colors consistent across the app:</p><pre><code>:root {\n  --accent: oklch(0.68 0.2 265);\n  --accent-foreground: oklch(0.98 0 0);\n  --success: oklch(0.65 0.15 155);\n}</code></pre><p>Component styles can also be customized with Tailwind utilities, CSS variables, BEM modifier classes, or by composing component parts in a different structure.</p><h2>Start a new project with the CLI</h2><p>The CLI can generate a preconfigured Next.js, Vite, or React Router project:</p><pre><code>npx heroui-cli@latest init my-heroui-app\ncd my-heroui-app\nnpm install\nnpm run dev</code></pre><p>A global CLI installation requires Node.js 22.22.0 or newer. Using <code>npx heroui-cli@latest</code> avoids a permanent global installation.</p><h2>Useful CLI commands</h2><ul><li><code>heroui install</code>  -  install the React and styles packages.</li><li><code>heroui upgrade</code>  -  update HeroUI and its peer dependencies.</li><li><code>heroui list</code>  -  show installed HeroUI packages.</li><li><code>heroui doctor</code>  -  find missing packages or incompatible dependencies.</li><li><code>heroui agents-md --react --output AGENTS.md</code>  -  download current React documentation for coding agents.</li></ul><h2>Key points</h2><ul><li>Use HeroUI v3 with React 19+ and Tailwind CSS v4.</li><li>Import <code>tailwindcss</code> before <code>@heroui/styles</code>.</li><li>Prefer semantic tokens such as <code>--accent</code> and <code>--accent-foreground</code> for theme customization.</li><li>Preserve React Aria interaction props to retain built-in accessibility.</li></ul><div class=\"doc__refs\"><h2>References</h2><ul><li><a href=\"https://heroui.com/\" target=\"_blank\" rel=\"noopener noreferrer\">HeroUI</a></li><li><a href=\"https://heroui.com/en/docs/react/getting-started\" target=\"_blank\" rel=\"noopener noreferrer\">HeroUI v3 introduction</a></li><li><a href=\"https://heroui.com/en/docs/react/getting-started/quick-start\" target=\"_blank\" rel=\"noopener noreferrer\">HeroUI quick start</a></li><li><a href=\"https://heroui.com/en/docs/react/getting-started/theming\" target=\"_blank\" rel=\"noopener noreferrer\">HeroUI theming</a></li><li><a href=\"https://heroui.com/en/docs/react/getting-started/cli\" target=\"_blank\" rel=\"noopener noreferrer\">HeroUI CLI</a></li></ul></div>"} />,
      km: <StaticDoc html={"<p class=\"doc__lede\">HeroUI v3 គឺជា component library open-source សម្រាប់ React ដែលបង្កើតលើ Tailwind CSS v4 និង React Aria Components។ វាផ្តល់ components ដែលមាន accessibility, type safety និងរចនាបថស្រាប់ស្អាត ហើយអាចកែតម្រូវបានគ្រប់ផ្នែក។</p><div class=\"doc__note\">មគ្គុទ្ទេសក៍នេះសម្រាប់ HeroUI v3។ តម្រូវការបច្ចុប្បន្នគឺ React 19 ឡើងទៅ និង Tailwind CSS v4។</div><h2>ដំឡើង HeroUI</h2><p>ដំឡើង packages សម្រាប់ React components និង styles៖</p><pre><code>npm install @heroui/react @heroui/styles</code></pre><p>អ្នកក៏អាចប្រើ CLI ផ្លូវការ ដើម្បីដំឡើង HeroUI និង peer dependencies៖</p><pre><code>npx heroui-cli@latest install\n\n# ពិនិត្យ project configuration បន្ទាប់ពីដំឡើង\nnpx heroui-cli@latest doctor</code></pre><h2>Import styles</h2><p>បន្ថែម imports ទាំងពីរទៅឯកសារ CSS មេរបស់កម្មវិធី។ លំដាប់មានសារៈសំខាន់៖ ត្រូវ import Tailwind មុន HeroUI។</p><pre><code>@import \"tailwindcss\";\n@import \"@heroui/styles\";</code></pre><h2>ប្រើ component</h2><p>Import components ពី <code>@heroui/react</code>។ HeroUI អាចធ្វើ tree-shaking ដូច្នេះ production bundle នឹងបញ្ចូលតែកូដដែលកម្មវិធីបានប្រើ។</p><pre><code>import { Button } from \"@heroui/react\";\n\nexport default function SaveButton() {\n  return (\n    &lt;Button variant=\"primary\" onPress={() =&gt; console.log(\"Saved\")}&gt;\n      Save changes\n    &lt;/Button&gt;\n  );\n}</code></pre><p>HeroUI ប្រើ conventions របស់ React Aria ដូចជា <code>onPress</code> និង <code>isDisabled</code> ដើម្បីឱ្យ mouse, touch, keyboard និង screen reader ដំណើរការបានស្របគ្នា។</p><h2>កំណត់ light និង dark themes</h2><p>ដាក់ class និង <code>data-theme</code> លើ root element រួចប្រើ semantic color utilities របស់ HeroUI៖</p><pre><code>&lt;html class=\"light\" data-theme=\"light\"&gt;\n  &lt;body class=\"bg-background text-foreground\"&gt;\n    &lt;div id=\"root\"&gt;&lt;/div&gt;\n  &lt;/body&gt;\n&lt;/html&gt;</code></pre><p>សម្រាប់ dark mode ត្រូវប្ដូរតម្លៃទាំងពីរ៖</p><pre><code>document.documentElement.classList.toggle(\"dark\", isDark);\ndocument.documentElement.classList.toggle(\"light\", !isDark);\ndocument.documentElement.dataset.theme = isDark ? \"dark\" : \"light\";</code></pre><h2>កែតម្រូវ design tokens</h2><p>HeroUI ផ្តល់ semantic CSS variables។ Override ពួកវាក្នុង global stylesheet ដើម្បីឱ្យពណ៌របស់ components មានភាពស្របគ្នាទូទាំងកម្មវិធី៖</p><pre><code>:root {\n  --accent: oklch(0.68 0.2 265);\n  --accent-foreground: oklch(0.98 0 0);\n  --success: oklch(0.65 0.15 155);\n}</code></pre><p>អ្នកក៏អាចកែ component styles ដោយ Tailwind utilities, CSS variables, BEM modifier classes ឬរៀបចំ component parts ជារចនាសម្ព័ន្ធថ្មី។</p><h2>បង្កើត project ថ្មីដោយ CLI</h2><p>CLI អាចបង្កើត project ដែលបានកំណត់រួចសម្រាប់ Next.js, Vite ឬ React Router៖</p><pre><code>npx heroui-cli@latest init my-heroui-app\ncd my-heroui-app\nnpm install\nnpm run dev</code></pre><p>ការដំឡើង CLI ជា global ត្រូវការ Node.js 22.22.0 ឡើងទៅ។ ការប្រើ <code>npx heroui-cli@latest</code> មិនចាំបាច់ដំឡើង global ជាអចិន្ត្រៃយ៍ទេ។</p><h2>CLI commands ដែលមានប្រយោជន៍</h2><ul><li><code>heroui install</code>  -  ដំឡើង React និង styles packages។</li><li><code>heroui upgrade</code>  -  update HeroUI និង peer dependencies។</li><li><code>heroui list</code>  -  បង្ហាញ HeroUI packages ដែលបានដំឡើង។</li><li><code>heroui doctor</code>  -  រក packages ដែលខ្វះ ឬ dependencies ដែលមិនត្រូវគ្នា។</li><li><code>heroui agents-md --react --output AGENTS.md</code>  -  ទាញយក React documentation បច្ចុប្បន្នសម្រាប់ coding agents។</li></ul><h2>ចំណុចសំខាន់ៗ</h2><ul><li>ប្រើ HeroUI v3 ជាមួយ React 19+ និង Tailwind CSS v4។</li><li>Import <code>tailwindcss</code> មុន <code>@heroui/styles</code>។</li><li>ប្រើ semantic tokens ដូចជា <code>--accent</code> និង <code>--accent-foreground</code> សម្រាប់កែ theme។</li><li>រក្សា interaction props របស់ React Aria ដើម្បីទទួលបាន accessibility ដែលមានស្រាប់។</li></ul><div class=\"doc__refs\"><h2>ឯកសារយោង</h2><ul><li><a href=\"https://heroui.com/\" target=\"_blank\" rel=\"noopener noreferrer\">HeroUI</a></li><li><a href=\"https://heroui.com/en/docs/react/getting-started\" target=\"_blank\" rel=\"noopener noreferrer\">សេចក្តីផ្តើម HeroUI v3</a></li><li><a href=\"https://heroui.com/en/docs/react/getting-started/quick-start\" target=\"_blank\" rel=\"noopener noreferrer\">HeroUI quick start</a></li><li><a href=\"https://heroui.com/en/docs/react/getting-started/theming\" target=\"_blank\" rel=\"noopener noreferrer\">ការកំណត់ theme ក្នុង HeroUI</a></li><li><a href=\"https://heroui.com/en/docs/react/getting-started/cli\" target=\"_blank\" rel=\"noopener noreferrer\">HeroUI CLI</a></li></ul></div>"} />,
    },
  },
  {
    id: "doc-16",
    slug: "pencil-dev-guide",
    title: {
      en: "Pencil: Design on Canvas and Land in Code",
      km: "Pencil៖ រចនាលើ Canvas និងបម្លែងទៅជាកូដ",
    },
    categoryId: "design-guidance",
    body: {
      en: <StaticDoc html={"<p class=\"doc__lede\">Pencil is an agent-driven vector design canvas that works inside your development environment. Designs live beside the code as <code>.pen</code> files, allowing designers, developers, and AI agents to work on the same source-controlled project.</p><div class=\"doc__note\">The product formerly found at <code>pencil.dev</code> now uses <a href=\"https://www.pen.dev\" target=\"_blank\" rel=\"noopener noreferrer\">pen.dev</a>. Its documentation remains available at <a href=\"https://docs.pencil.dev\" target=\"_blank\" rel=\"noopener noreferrer\">docs.pencil.dev</a>.</div><h2>Choose how to install Pencil</h2><p>Pencil is available as an extension for VS Code or Cursor and as a desktop application for macOS, Linux, and Windows.</p><ol><li>Open the Extensions panel in VS Code or Cursor.</li><li>Search for <strong>pen.dev</strong> and install the extension.</li><li>Create a file such as <code>dashboard.pen</code>.</li><li>Open the file and use the pen.dev button in the editor toolbar to launch the canvas.</li></ol><p>For the desktop version, download the latest installer from the official pen.dev website and complete the activation flow.</p><h2>Create and save a design</h2><p>Create a <code>.pen</code> file inside the project workspace, close to the code it describes. Use descriptive names such as <code>checkout-flow.pen</code> or <code>design-system.pen</code>.</p><pre><code>project/\n├── src/\n├── designs/\n│   ├── design-system.pen\n│   └── checkout-flow.pen\n└── package.json</code></pre><div class=\"doc__note\">Pencil does not currently auto-save. Press <code>Cmd/Ctrl + S</code> regularly and commit important milestones to Git.</div><h2>Work on the infinite canvas</h2><ul><li>Hold <strong>Space</strong> and drag to pan around the canvas.</li><li>Press <strong>0</strong> for 100% zoom or <strong>1</strong> to fit all elements.</li><li>Use frames to group screens, flows, and reusable interface sections.</li><li>Edit alignment, layout, fill, stroke, and effects in the properties panel.</li><li>Use the layers panel to inspect and organize the design hierarchy.</li></ul><h2>Create reusable components</h2><p>Any frame, shape, or text element can become a component. Select the element and press <code>Cmd/Ctrl + Option/Alt + K</code>, or use the Create component action in the properties panel.</p><p>The component origin is the source of truth. Copies become instances, and changes made to the origin propagate to those instances. Use this system for buttons, inputs, cards, navigation, and other repeated patterns.</p><h2>Use design libraries</h2><p>A shared component library uses the <code>.lib.pen</code> suffix. Create a separate library file, populate it with reusable components, and select <strong>Turn this file into a library</strong> from the Libraries panel.</p><pre><code>designs/\n├── product-ui.lib.pen\n├── web-app.pen\n└── mobile-app.pen</code></pre><p>Imported library components stay linked to their source, so edits to the library can update every file that uses them.</p><h2>Work with an AI agent through MCP</h2><p>Pencil starts a local MCP server when its desktop app or IDE extension is running. This gives compatible agents tools to inspect the canvas, create screens, edit selected elements, reuse components, and validate layouts.</p><p>For Codex:</p><ol><li>Start Pencil and open the target <code>.pen</code> file.</li><li>Open Codex in the same project workspace.</li><li>Run <code>/mcp</code> and confirm that <code>pencil</code> appears in the server list.</li><li>Ask the agent to create or edit a specific screen, component, or flow.</li></ol><pre><code>Create a responsive checkout screen in checkout-flow.pen.\nReuse the components from product-ui.lib.pen.\nInclude empty, loading, error, and success states.</code></pre><p>Clear prompts should identify the target file, screen, reused components, required states, and visual constraints.</p><h2>Generate structured visuals with Code on Canvas</h2><p>Script nodes render JavaScript output as canvas layers. They are useful for charts, grids, patterns, repeated data, and other parameterized visuals.</p><ol><li>Choose Script from the Shape tool menu.</li><li>Place the script node on the canvas.</li><li>Link it to a JavaScript file stored beside the <code>.pen</code> file.</li><li>Resize the node or change its inputs to re-render the output.</li><li>Convert the result to regular layers when manual editing is needed.</li></ol><p>Scripts run in a sandbox without network, DOM, or filesystem access. They must run synchronously and return an array of Pencil nodes.</p><h2>Import and export</h2><ul><li>Paste copied Figma elements onto the Pencil canvas.</li><li>Paste images directly from the clipboard.</li><li>Export selected designs as PNG, JPEG, WebP, or PDF.</li><li>Keep the original <code>.pen</code> file in Git so the design remains editable and reviewable.</li></ul><h2>Recommended workflow</h2><ol><li>Create a branch for the design task.</li><li>Open the relevant <code>.pen</code> file in Pencil.</li><li>Explore screens and states on the canvas.</li><li>Convert repeated patterns into components or a library.</li><li>Use an MCP-connected agent to refine or implement the design.</li><li>Save, visually inspect, and commit both design and code.</li></ol><div class=\"doc__refs\"><h2>References</h2><ul><li><a href=\"https://www.pen.dev\" target=\"_blank\" rel=\"noopener noreferrer\">Pencil  -  pen.dev</a></li><li><a href=\"https://docs.pencil.dev/getting-started/installation\" target=\"_blank\" rel=\"noopener noreferrer\">Installation</a></li><li><a href=\"https://docs.pencil.dev/core-concepts/pen-files\" target=\"_blank\" rel=\"noopener noreferrer\">.pen files</a></li><li><a href=\"https://docs.pencil.dev/getting-started/ai-integration\" target=\"_blank\" rel=\"noopener noreferrer\">AI integration</a></li><li><a href=\"https://docs.pencil.dev/core-concepts/code-on-canvas\" target=\"_blank\" rel=\"noopener noreferrer\">Code on Canvas</a></li></ul></div>"} />,
      km: <StaticDoc html={"<p class=\"doc__lede\">Pencil គឺជា vector design canvas ដែលដំណើរការជាមួយ AI agent នៅក្នុង development environment។ Design ត្រូវបានរក្សាទុកជាឯកសារ <code>.pen</code> នៅក្បែរកូដ ដើម្បីឱ្យ designer, developer និង AI agent អាចធ្វើការលើ project ដែលគ្រប់គ្រងដោយ Git ជាមួយគ្នា។</p><div class=\"doc__note\">Product ដែលធ្លាប់នៅ <code>pencil.dev</code> ឥឡូវប្រើ <a href=\"https://www.pen.dev\" target=\"_blank\" rel=\"noopener noreferrer\">pen.dev</a>។ Documentation នៅតែមាននៅ <a href=\"https://docs.pencil.dev\" target=\"_blank\" rel=\"noopener noreferrer\">docs.pencil.dev</a>។</div><h2>ជ្រើសរើសវិធីដំឡើង Pencil</h2><p>Pencil មានជា extension សម្រាប់ VS Code ឬ Cursor និងជា desktop application សម្រាប់ macOS, Linux និង Windows។</p><ol><li>បើក Extensions panel ក្នុង VS Code ឬ Cursor។</li><li>ស្វែងរក <strong>pen.dev</strong> ហើយដំឡើង extension។</li><li>បង្កើតឯកសារដូចជា <code>dashboard.pen</code>។</li><li>បើកឯកសារ ហើយប្រើប៊ូតុង pen.dev ក្នុង editor toolbar ដើម្បីបើក canvas។</li></ol><p>សម្រាប់ desktop version ទាញយក installer ចុងក្រោយពី website ផ្លូវការ របស់ pen.dev ហើយបំពេញ activation flow។</p><h2>បង្កើត និងរក្សាទុក design</h2><p>បង្កើតឯកសារ <code>.pen</code> ក្នុង project workspace នៅក្បែរកូដដែលវាពណ៌នា។ ប្រើឈ្មោះច្បាស់ដូចជា <code>checkout-flow.pen</code> ឬ <code>design-system.pen</code>។</p><pre><code>project/\n├── src/\n├── designs/\n│   ├── design-system.pen\n│   └── checkout-flow.pen\n└── package.json</code></pre><div class=\"doc__note\">បច្ចុប្បន្ន Pencil មិនទាន់មាន auto-save ទេ។ ចុច <code>Cmd/Ctrl + S</code> ឱ្យបានញឹកញាប់ ហើយ commit ដំណាក់កាលសំខាន់ៗទៅ Git។</div><h2>ធ្វើការលើ infinite canvas</h2><ul><li>ចុច <strong>Space</strong> ហើយ drag ដើម្បីផ្លាស់ទីលើ canvas។</li><li>ចុច <strong>0</strong> សម្រាប់ zoom 100% ឬ <strong>1</strong> ដើម្បី fit elements ទាំងអស់។</li><li>ប្រើ frames ដើម្បីដាក់ screens, flows និង UI sections ជាក្រុម។</li><li>កែ alignment, layout, fill, stroke និង effects ក្នុង properties panel។</li><li>ប្រើ layers panel ដើម្បីមើល និងរៀបចំ design hierarchy។</li></ul><h2>បង្កើត reusable components</h2><p>Frame, shape ឬ text element ណាមួយអាចបម្លែងជា component។ Select element ហើយចុច <code>Cmd/Ctrl + Option/Alt + K</code> ឬប្រើ Create component ក្នុង properties panel។</p><p>Component origin គឺជា source of truth។ Copies នឹងក្លាយជា instances ហើយការកែ origin នឹង propagate ទៅ instances ទាំងនោះ។ ប្រើវាសម្រាប់ buttons, inputs, cards, navigation និង patterns ដែលប្រើឡើងវិញ។</p><h2>ប្រើ design libraries</h2><p>Shared component library ប្រើ suffix <code>.lib.pen</code>។ បង្កើត library file ដាច់ដោយឡែក បញ្ចូល reusable components ហើយជ្រើស <strong>Turn this file into a library</strong> ក្នុង Libraries panel។</p><pre><code>designs/\n├── product-ui.lib.pen\n├── web-app.pen\n└── mobile-app.pen</code></pre><p>Library components ដែល import នឹងនៅ linked ទៅ source ដូច្នេះការកែ library អាច update គ្រប់ files ដែលប្រើវា។</p><h2>ធ្វើការជាមួយ AI agent តាម MCP</h2><p>Pencil បើក local MCP server ពេល desktop app ឬ IDE extension ដំណើរការ។ វាផ្តល់ tools ឱ្យ agent ដែល compatible អាចមើល canvas, បង្កើត screens, កែ selected elements, ប្រើ components និង validate layouts។</p><p>សម្រាប់ Codex៖</p><ol><li>បើក Pencil និងឯកសារ <code>.pen</code> គោលដៅ។</li><li>បើក Codex ក្នុង project workspace ដូចគ្នា។</li><li>រត់ <code>/mcp</code> ហើយបញ្ជាក់ថា <code>pencil</code> មានក្នុង server list។</li><li>ស្នើឱ្យ agent បង្កើត ឬកែ screen, component ឬ flow ជាក់លាក់។</li></ol><pre><code>Create a responsive checkout screen in checkout-flow.pen.\nReuse the components from product-ui.lib.pen.\nInclude empty, loading, error, and success states.</code></pre><p>Prompt ល្អគួរបញ្ជាក់ target file, screen, components ដែលត្រូវប្រើឡើងវិញ, states ដែលត្រូវការ និង visual constraints។</p><h2>បង្កើត visuals ដោយ Code on Canvas</h2><p>Script nodes បង្ហាញ JavaScript output ជា canvas layers។ វាសមសម្រាប់ charts, grids, patterns, repeated data និង visuals ដែលបញ្ជាដោយ parameters។</p><ol><li>ជ្រើស Script ពី Shape tool menu។</li><li>ដាក់ script node លើ canvas។</li><li>Link វាទៅ JavaScript file ដែលរក្សាទុកក្បែរឯកសារ <code>.pen</code>។</li><li>Resize node ឬកែ inputs ដើម្បី render output ម្តងទៀត។</li><li>Convert លទ្ធផលទៅ regular layers ពេលត្រូវការកែដោយដៃ។</li></ol><p>Scripts ដំណើរការក្នុង sandbox ដោយគ្មាន network, DOM ឬ filesystem access។ វាត្រូវដំណើរការ synchronously និង return array នៃ Pencil nodes។</p><h2>Import និង export</h2><ul><li>Paste Figma elements ដែលបាន copy ទៅ Pencil canvas។</li><li>Paste images ដោយផ្ទាល់ពី clipboard។</li><li>Export designs ដែលបាន select ជា PNG, JPEG, WebP ឬ PDF។</li><li>រក្សា original <code>.pen</code> file ក្នុង Git ដើម្បីឱ្យ design នៅតែអាចកែ និង review បាន។</li></ul><h2>Workflow ដែលណែនាំ</h2><ol><li>បង្កើត branch សម្រាប់ design task។</li><li>បើកឯកសារ <code>.pen</code> ដែលពាក់ព័ន្ធក្នុង Pencil។</li><li>សាកល្បង screens និង states លើ canvas។</li><li>បម្លែង repeated patterns ជា components ឬ library។</li><li>ប្រើ MCP-connected agent ដើម្បីកែលម្អ ឬ implement design។</li><li>Save, ពិនិត្យដោយមើលឃើញ និង commit ទាំង design និង code។</li></ol><div class=\"doc__refs\"><h2>ឯកសារយោង</h2><ul><li><a href=\"https://www.pen.dev\" target=\"_blank\" rel=\"noopener noreferrer\">Pencil  -  pen.dev</a></li><li><a href=\"https://docs.pencil.dev/getting-started/installation\" target=\"_blank\" rel=\"noopener noreferrer\">ការដំឡើង</a></li><li><a href=\"https://docs.pencil.dev/core-concepts/pen-files\" target=\"_blank\" rel=\"noopener noreferrer\">ឯកសារ .pen</a></li><li><a href=\"https://docs.pencil.dev/getting-started/ai-integration\" target=\"_blank\" rel=\"noopener noreferrer\">ការភ្ជាប់ AI</a></li><li><a href=\"https://docs.pencil.dev/core-concepts/code-on-canvas\" target=\"_blank\" rel=\"noopener noreferrer\">Code on Canvas</a></li></ul></div>"} />,
    },
  },
  {
    id: "doc-17",
    slug: "lafys-hero-page",
    title: {
      en: "Lafys Hero Page: Fintech Landing Page Blueprint",
      km: "Lafys Hero Page៖ គំរូ Landing Page សម្រាប់ Fintech",
    },
    categoryId: "design-guidance",
    body: {
      en: <StaticDoc html={"<p class=\"doc__lede\">The Lafys “Hero Page” reference is a two-section fintech landing-page concept by Bogdan Falin. Its visible preview combines a dark editorial canvas, expressive typography, compact illustration, and a glowing color field with scroll-led motion.</p><div class=\"doc__note\">Lafys lists this reference as premium and supports Claude, ChatGPT, and Kimi. This guide describes the public preview and a practical implementation approach; the original gated prompt remains available only from Lafys.</div><h2>Reference at a glance</h2><ul><li><strong>Format:</strong> two-section landing page.</li><li><strong>Category:</strong> fintech, banking, and payments.</li><li><strong>Direction:</strong> dark editorial interface surrounded by a soft pink and coral glow.</li><li><strong>Motion:</strong> scroll animation with a WebGL-oriented visual treatment.</li><li><strong>Creator:</strong> Bogdan Falin.</li></ul><h2>Build the hero composition</h2><p>Center the experience inside a nearly full-viewport dark stage. Keep the navigation restrained, then make the headline the dominant object. Mix a neutral sans serif with an expressive italic serif for selected words rather than styling the entire line.</p><pre><code>&lt;section className=\"hero-stage\"&gt;\n  &lt;nav className=\"hero-nav\"&gt;{/* logo and short navigation */}&lt;/nav&gt;\n\n  &lt;div className=\"hero-copy\"&gt;\n    &lt;p className=\"hero-kicker\"&gt;A safer way to learn money&lt;/p&gt;\n    &lt;h1&gt;\n      The payment card\n      &lt;span className=\"hero-accent\"&gt; built for growing independence&lt;/span&gt;\n    &lt;/h1&gt;\n    &lt;p className=\"hero-summary\"&gt;\n      Give young people freedom while keeping guidance close.\n    &lt;/p&gt;\n    &lt;a className=\"hero-cta\" href=\"#product\"&gt;Get started&lt;/a&gt;\n  &lt;/div&gt;\n&lt;/section&gt;</code></pre><h2>Create the visual system</h2><p>Use a warm off-black surface, off-white type, and one vivid coral accent. A blurred backdrop can create the outer glow without competing with the headline.</p><pre><code>:root {\n  --hero-ink: #11110f;\n  --hero-paper: #f3f0e9;\n  --hero-muted: #9f9b91;\n  --hero-coral: #ff684f;\n  --hero-pink: #ef65b4;\n}\n\n.hero-shell {\n  min-height: 100svh;\n  padding: clamp(16px, 4vw, 64px);\n  background:\n    radial-gradient(circle at 20% 20%, var(--hero-pink), transparent 38%),\n    radial-gradient(circle at 80% 70%, var(--hero-coral), transparent 42%),\n    #f1b1bd;\n}\n\n.hero-stage {\n  min-height: calc(100svh - clamp(32px, 8vw, 128px));\n  border-radius: 18px;\n  color: var(--hero-paper);\n  background: var(--hero-ink);\n}</code></pre><h2>Use typography as the main visual</h2><ul><li>Keep the headline to roughly three or four desktop lines.</li><li>Pair a clean grotesk or geometric sans with one italic display serif.</li><li>Use inline illustrations only where they reinforce the sentence.</li><li>Maintain generous negative space around the headline and call to action.</li><li>On small screens, reduce the size smoothly with <code>clamp()</code> and let decorative objects move outside the text flow.</li></ul><h2>Plan the scroll animation</h2><p>Treat the first section as an introduction and the second as the product reveal. Keep motion tied to scroll progress so the user controls its pace.</p><ol><li>Fade and lift the navigation into place.</li><li>Reveal headline lines with a short stagger.</li><li>Float inline illustrations with small opposing movements.</li><li>Scale or translate the dark stage as the second section approaches.</li><li>Transition into the product content without hiding essential information behind animation.</li></ol><pre><code>const reduceMotion = window.matchMedia(\n  \"(prefers-reduced-motion: reduce)\"\n).matches;\n\nif (!reduceMotion) {\n  // Connect your animation timeline to scroll progress.\n  // Animate transforms and opacity for smoother rendering.\n}</code></pre><h2>Add WebGL only when it earns its cost</h2><p>Use WebGL for a distinctive background, material, or transition that cannot be achieved convincingly with CSS. Keep navigation, copy, calls to action, and form controls in the DOM for accessibility and reliable interaction.</p><ul><li>Lazy-load the WebGL scene after core content is visible.</li><li>Pause rendering when the canvas is outside the viewport.</li><li>Lower pixel density on mobile and lower-powered devices.</li><li>Provide a static CSS or image fallback.</li><li>Respect <code>prefers-reduced-motion</code>.</li></ul><h2>Accessibility and responsive checks</h2><ul><li>Keep body copy and controls above WCAG contrast targets.</li><li>Ensure the main CTA remains reachable with a keyboard.</li><li>Give meaningful illustrations useful alternative text.</li><li>Mark purely decorative artwork with an empty alt value.</li><li>Test the layout at narrow widths where mixed-type headlines can wrap unpredictably.</li><li>Confirm the complete message remains understandable when animation and WebGL are disabled.</li></ul><h2>Suggested implementation stack</h2><ul><li>React or a React framework for page structure.</li><li>CSS or Tailwind CSS for layout, typography, and color.</li><li>GSAP, Motion, or native scroll timelines for animation.</li><li>Three.js or React Three Fiber only for necessary WebGL effects.</li></ul><div class=\"doc__refs\"><h2>Reference</h2><ul><li><a href=\"https://lafys.com/posts/hero-page\" target=\"_blank\" rel=\"noopener noreferrer\">Hero Page by Bogdan Falin  -  Lafys</a></li></ul></div>"} />,
      km: <StaticDoc html={"<p class=\"doc__lede\">“Hero Page” របស់ Lafys គឺជា landing-page concept ពីរ sections សម្រាប់ fintech បង្កើតដោយ Bogdan Falin។ Preview ដែលអាចមើលឃើញ ប្រើ dark editorial canvas, typography បែប expressive, illustration តូចៗ និងពន្លឺពណ៌ជាមួយ scroll-led motion។</p><div class=\"doc__note\">Lafys ដាក់ reference នេះជា premium និងគាំទ្រ Claude, ChatGPT និង Kimi។ មគ្គុទ្ទេសក៍នេះពណ៌នា public preview និងវិធី implement ជាក់ស្តែងប៉ុណ្ណោះ។ Original gated prompt មាននៅ Lafys។</div><h2>ព័ត៌មានសង្ខេប</h2><ul><li><strong>ទម្រង់៖</strong> landing page ពីរ sections។</li><li><strong>ប្រភេទ៖</strong> fintech, banking និង payments។</li><li><strong>រចនាបថ៖</strong> dark editorial interface ជុំវិញដោយពន្លឺ pink និង coral ទន់ៗ។</li><li><strong>Motion៖</strong> scroll animation ជាមួយ WebGL visual treatment។</li><li><strong>អ្នកបង្កើត៖</strong> Bogdan Falin។</li></ul><h2>បង្កើត hero composition</h2><p>ដាក់បទពិសោធន៍នៅកណ្តាល dark stage ដែលស្ទើរពេញ viewport។ រក្សា navigation ឱ្យសាមញ្ញ ហើយធ្វើឱ្យ headline ជា object សំខាន់បំផុត។ ផ្គូផ្គង neutral sans serif ជាមួយ italic serif សម្រាប់តែពាក្យសំខាន់ៗ។</p><pre><code>&lt;section className=\"hero-stage\"&gt;\n  &lt;nav className=\"hero-nav\"&gt;{/* logo and short navigation */}&lt;/nav&gt;\n\n  &lt;div className=\"hero-copy\"&gt;\n    &lt;p className=\"hero-kicker\"&gt;A safer way to learn money&lt;/p&gt;\n    &lt;h1&gt;\n      The payment card\n      &lt;span className=\"hero-accent\"&gt; built for growing independence&lt;/span&gt;\n    &lt;/h1&gt;\n    &lt;p className=\"hero-summary\"&gt;\n      Give young people freedom while keeping guidance close.\n    &lt;/p&gt;\n    &lt;a className=\"hero-cta\" href=\"#product\"&gt;Get started&lt;/a&gt;\n  &lt;/div&gt;\n&lt;/section&gt;</code></pre><h2>បង្កើត visual system</h2><p>ប្រើ warm off-black surface, off-white type និង coral accent មួយ។ Blurred backdrop អាចបង្កើត outer glow ដោយមិនប្រជែងជាមួយ headline។</p><pre><code>:root {\n  --hero-ink: #11110f;\n  --hero-paper: #f3f0e9;\n  --hero-muted: #9f9b91;\n  --hero-coral: #ff684f;\n  --hero-pink: #ef65b4;\n}\n\n.hero-shell {\n  min-height: 100svh;\n  padding: clamp(16px, 4vw, 64px);\n  background:\n    radial-gradient(circle at 20% 20%, var(--hero-pink), transparent 38%),\n    radial-gradient(circle at 80% 70%, var(--hero-coral), transparent 42%),\n    #f1b1bd;\n}\n\n.hero-stage {\n  min-height: calc(100svh - clamp(32px, 8vw, 128px));\n  border-radius: 18px;\n  color: var(--hero-paper);\n  background: var(--hero-ink);\n}</code></pre><h2>ប្រើ typography ជា visual សំខាន់</h2><ul><li>រក្សា headline ប្រហែលបី ឬបួនបន្ទាត់លើ desktop។</li><li>ផ្គូផ្គង clean grotesk ឬ geometric sans ជាមួយ italic display serif មួយ។</li><li>ប្រើ inline illustrations តែកន្លែងដែលវាជួយពន្យល់ sentence។</li><li>ទុក negative space ច្រើនជុំវិញ headline និង CTA។</li><li>លើអេក្រង់តូច បន្ថយទំហំដោយ <code>clamp()</code> ហើយដាក់ decorative objects នៅក្រៅ text flow ប្រសិនបើចាំបាច់។</li></ul><h2>រៀបចំ scroll animation</h2><p>ប្រើ section ទីមួយជាសេចក្តីផ្តើម និងទីពីរជា product reveal។ ភ្ជាប់ motion ទៅ scroll progress ដើម្បីឱ្យអ្នកប្រើគ្រប់គ្រងល្បឿន។</p><ol><li>Fade និងលើក navigation ចូលទីតាំង។</li><li>Reveal បន្ទាត់ headline ជាមួយ stagger ខ្លី។</li><li>ឱ្យ inline illustrations ផ្លាស់ទីតិចៗក្នុងទិសផ្ទុយគ្នា។</li><li>Scale ឬ translate dark stage ពេលចូលជិត section ទីពីរ។</li><li>Transition ទៅ product content ដោយមិនលាក់ព័ត៌មានសំខាន់ក្រោយ animation។</li></ol><pre><code>const reduceMotion = window.matchMedia(\n  \"(prefers-reduced-motion: reduce)\"\n).matches;\n\nif (!reduceMotion) {\n  // Connect your animation timeline to scroll progress.\n  // Animate transforms and opacity for smoother rendering.\n}</code></pre><h2>ប្រើ WebGL តែពេលមានតម្លៃ</h2><p>ប្រើ WebGL សម្រាប់ background, material ឬ transition ពិសេសដែល CSS មិនអាចធ្វើបានល្អ។ រក្សា navigation, copy, CTA និង form controls ក្នុង DOM សម្រាប់ accessibility និង interaction ដែលអាចទុកចិត្តបាន។</p><ul><li>Lazy-load WebGL scene បន្ទាប់ពី core content បង្ហាញ។</li><li>Pause rendering ពេល canvas នៅក្រៅ viewport។</li><li>បន្ថយ pixel density លើ mobile និងឧបករណ៍ខ្សោយ។</li><li>ផ្តល់ static CSS ឬ image fallback។</li><li>គោរព <code>prefers-reduced-motion</code>។</li></ul><h2>ពិនិត្យ accessibility និង responsive</h2><ul><li>រក្សា body copy និង controls ឱ្យឆ្លង WCAG contrast targets។</li><li>ធានាថា CTA សំខាន់អាចប្រើតាម keyboard។</li><li>ផ្តល់ alt text មានន័យឱ្យ illustrations ដែលផ្តល់ព័ត៌មាន។</li><li>ដាក់ empty alt លើ artwork ដែលគ្រាន់តែតុបតែង។</li><li>សាកល្បង layout នៅ width តូច ដែល mixed-type headline អាច wrap ខុសគ្នា។</li><li>បញ្ជាក់ថា message ទាំងមូលនៅតែយល់បាន ពេលបិទ animation និង WebGL។</li></ul><h2>Implementation stack ដែលណែនាំ</h2><ul><li>React ឬ React framework សម្រាប់ page structure។</li><li>CSS ឬ Tailwind CSS សម្រាប់ layout, typography និង color។</li><li>GSAP, Motion ឬ native scroll timelines សម្រាប់ animation។</li><li>Three.js ឬ React Three Fiber តែសម្រាប់ WebGL effects ដែលចាំបាច់។</li></ul><div class=\"doc__refs\"><h2>ឯកសារយោង</h2><ul><li><a href=\"https://lafys.com/posts/hero-page\" target=\"_blank\" rel=\"noopener noreferrer\">Hero Page ដោយ Bogdan Falin  -  Lafys</a></li></ul></div>"} />,
    },
  },
  {
    id: 'doc-18',
    slug: 'canvas-ui-guide',
    title: {
      en: 'Canvas UI: Canvas and WebGL Components',
      km: 'Canvas UI៖ Components បែប Canvas និង WebGL',
    },
    categoryId: 'ui-components',
    body: {
      en: (
        <StaticDoc
          html={
            '<p class="doc__lede">Canvas UI is an open-source library of creative interface components that combines real HTML with canvas and WebGL effects. Its standalone source files are available for React, Vue, Svelte, and dependency-free vanilla TypeScript.</p><div class="doc__note">Some HTML-in-canvas effects use an experimental Chrome capability. Unsupported browsers receive a graceful HTML fallback, while WebGL-only components work across modern browsers.</div><h2>Choose the right component</h2><p>Start from the <a href="https://canvasui.dev/docs/components" target="_blank" rel="noopener noreferrer">component gallery</a> and choose an effect that supports the content instead of competing with it. Canvas UI includes reveals, liquid surfaces, distortions, particle effects, and other GPU-driven treatments.</p><h2>Check the project requirements</h2><ul><li>TypeScript is recommended.</li><li>The current framework targets are React 19, Vue 3.5, and Svelte 5.</li><li>Initialize shadcn first if the project does not already have a <code>components.json</code> file.</li><li>For experimental HTML-in-canvas effects, enable <code>chrome://flags/#canvas-draw-element</code> during local Chrome testing or follow the production origin-trial guidance.</li></ul><h2>Install a component</h2><p>The shadcn CLI copies the selected component source and required dependencies into the project. This keeps the implementation local and editable.</p><pre><code>npx shadcn@latest init\nnpx shadcn@latest add https://canvasui.dev/r/liquid-react.json</code></pre><p>By default, the component is added under <code>components/canvasui/</code>. Replace <code>liquid-react</code> with the registry name shown on the component page.</p><h2>Use the React component</h2><pre><code>import { Liquid } from "@/components/canvasui/Liquid";\n\nexport default function Page() {\n  return (\n    &lt;Liquid rainbow style={{ height: 480 }}&gt;\n      &lt;YourContent /&gt;\n    &lt;/Liquid&gt;\n  );\n}</code></pre><p>Keep headings, links, buttons, and forms as semantic HTML inside the component. That preserves keyboard access and readable content when the canvas effect is unavailable.</p><h2>Configure the named registry</h2><p>Add the Canvas UI registry to <code>components.json</code> for shorter install commands:</p><pre><code>{\n  "registries": {\n    "@canvasui": "https://canvasui.dev/r/{name}.json"\n  }\n}</code></pre><pre><code>npx shadcn@latest add @canvasui/liquid-react</code></pre><h2>Use it with an AI assistant</h2><p>Canvas UI exposes its shadcn-compatible registry through an MCP server. Configure the shadcn MCP integration for the coding client you use, then ask the assistant to search the registry and install a specific component. Follow the current commands on the official <a href="https://canvasui.dev/docs/mcp" target="_blank" rel="noopener noreferrer">Canvas UI MCP page</a> because client setup can differ.</p><h2>Performance and accessibility</h2><ul><li>Load a canvas effect only when it provides meaningful visual value.</li><li>Pause animation when the component is outside the viewport and clean up WebGL resources on unmount.</li><li>Respect <code>prefers-reduced-motion</code> and provide a calm alternative.</li><li>Test contrast, keyboard navigation, touch behavior, and the non-canvas fallback.</li><li>Review the component source and installed dependencies before shipping.</li></ul><h2>License note</h2><p>The project uses the MIT license with a Commons Clause. It permits use in personal and commercial projects, but does not permit reselling or redistributing the components themselves.</p><div class="doc__refs"><h2>References</h2><ul><li><a href="https://canvasui.dev/docs" target="_blank" rel="noopener noreferrer">Canvas UI documentation</a></li><li><a href="https://canvasui.dev/docs/installation" target="_blank" rel="noopener noreferrer">Installation guide</a></li><li><a href="https://canvasui.dev/docs/components" target="_blank" rel="noopener noreferrer">Component gallery</a></li><li><a href="https://canvasui.dev/docs/mcp" target="_blank" rel="noopener noreferrer">MCP server setup</a></li><li><a href="https://github.com/DavidHDev/canvas-ui" target="_blank" rel="noopener noreferrer">Canvas UI source code</a></li></ul></div>'
          }
        />
      ),
      km: (
        <StaticDoc
          html={
            '<p class="doc__lede">Canvas UI គឺជា open-source library សម្រាប់បង្កើត interface components បែបច្នៃប្រឌិត ដោយរួមបញ្ចូល HTML ពិតជាមួយ canvas និង WebGL effects។ វាផ្តល់ source files ដាច់ដោយឡែកសម្រាប់ React, Vue, Svelte និង vanilla TypeScript ដែលមិនត្រូវការ framework។</p><div class="doc__note">HTML-in-canvas effects មួយចំនួនប្រើមុខងារសាកល្បងរបស់ Chrome។ Browser ដែលមិនគាំទ្រនឹងបង្ហាញ HTML fallback ដោយមិនមាន error ខណៈ WebGL-only components ដំណើរការលើ modern browsers។</div><h2>ជ្រើស component ដែលសមស្រប</h2><p>ចាប់ផ្តើមពី <a href="https://canvasui.dev/docs/components" target="_blank" rel="noopener noreferrer">component gallery</a> ហើយជ្រើស effect ដែលជួយលើកមាតិកា មិនមែនប្រជែងជាមួយមាតិកាទេ។ Canvas UI មាន reveal, liquid surface, distortion, particle effects និង GPU-driven treatments ផ្សេងទៀត។</p><h2>ពិនិត្យ project requirements</h2><ul><li>គួរប្រើ TypeScript។</li><li>Framework targets បច្ចុប្បន្នគឺ React 19, Vue 3.5 និង Svelte 5។</li><li>រត់ shadcn init ជាមុន ប្រសិនបើ project មិនទាន់មាន <code>components.json</code>។</li><li>សម្រាប់ HTML-in-canvas effects បែបសាកល្បង បើក <code>chrome://flags/#canvas-draw-element</code> ពេល test ក្នុង Chrome ឬអនុវត្តតាម production origin-trial guidance។</li></ul><h2>ដំឡើង component</h2><p>shadcn CLI នឹង copy component source និង dependencies ចាំបាច់ចូល project។ ដូច្នេះកូដនៅក្នុង project ផ្ទាល់ និងអាចកែបាន។</p><pre><code>npx shadcn@latest init\nnpx shadcn@latest add https://canvasui.dev/r/liquid-react.json</code></pre><p>តាម default component នឹងត្រូវដាក់ក្នុង <code>components/canvasui/</code>។ ប្ដូរ <code>liquid-react</code> ទៅ registry name ដែលបង្ហាញនៅទំព័រ component ដែលអ្នកចង់ប្រើ។</p><h2>ប្រើ React component</h2><pre><code>import { Liquid } from "@/components/canvasui/Liquid";\n\nexport default function Page() {\n  return (\n    &lt;Liquid rainbow style={{ height: 480 }}&gt;\n      &lt;YourContent /&gt;\n    &lt;/Liquid&gt;\n  );\n}</code></pre><p>រក្សា headings, links, buttons និង forms ជា semantic HTML នៅក្នុង component។ វាជួយរក្សា keyboard access និងអត្ថបទឱ្យអាចអានបាន ទោះបី canvas effect មិនដំណើរការក៏ដោយ។</p><h2>កំណត់ named registry</h2><p>បន្ថែម Canvas UI registry ទៅ <code>components.json</code> ដើម្បីប្រើ install command ខ្លីជាងមុន៖</p><pre><code>{\n  "registries": {\n    "@canvasui": "https://canvasui.dev/r/{name}.json"\n  }\n}</code></pre><pre><code>npx shadcn@latest add @canvasui/liquid-react</code></pre><h2>ប្រើជាមួយ AI assistant</h2><p>Canvas UI ផ្តល់ shadcn-compatible registry តាម MCP server។ កំណត់ shadcn MCP integration សម្រាប់ coding client ដែលអ្នកប្រើ រួចស្នើឱ្យ assistant ស្វែងរក registry និងដំឡើង component ជាក់លាក់។ សូមធ្វើតាម command បច្ចុប្បន្ននៅ <a href="https://canvasui.dev/docs/mcp" target="_blank" rel="noopener noreferrer">Canvas UI MCP page</a> ព្រោះ setup អាចខុសគ្នាតាម client។</p><h2>Performance និង accessibility</h2><ul><li>ប្រើ canvas effect តែពេលវាផ្តល់ visual value ច្បាស់លាស់។</li><li>Pause animation ពេល component នៅក្រៅ viewport និង cleanup WebGL resources ពេល unmount។</li><li>គោរព <code>prefers-reduced-motion</code> និងផ្តល់ជម្រើសដែលមាន motion តិច។</li><li>Test contrast, keyboard navigation, touch behavior និង fallback ដែលគ្មាន canvas។</li><li>ពិនិត្យ component source និង dependencies ដែលបានដំឡើង មុន deploy។</li></ul><h2>ចំណាំអំពី license</h2><p>Project ប្រើ MIT license ជាមួយ Commons Clause។ វាអនុញ្ញាតឱ្យប្រើក្នុង personal និង commercial projects ប៉ុន្តែមិនអនុញ្ញាតឱ្យលក់ ឬចែកចាយ components ដោយខ្លួនវាឡើយ។</p><div class="doc__refs"><h2>ឯកសារយោង</h2><ul><li><a href="https://canvasui.dev/docs" target="_blank" rel="noopener noreferrer">ឯកសារ Canvas UI</a></li><li><a href="https://canvasui.dev/docs/installation" target="_blank" rel="noopener noreferrer">មគ្គុទ្ទេសក៍ដំឡើង</a></li><li><a href="https://canvasui.dev/docs/components" target="_blank" rel="noopener noreferrer">Component gallery</a></li><li><a href="https://canvasui.dev/docs/mcp" target="_blank" rel="noopener noreferrer">ការកំណត់ MCP server</a></li><li><a href="https://github.com/DavidHDev/canvas-ui" target="_blank" rel="noopener noreferrer">Canvas UI source code</a></li></ul></div>'
          }
        />
      ),
    },
  },
  {
    id: 'doc-19',
    slug: 'flutter-views-learning-guide',
    title: {
      en: 'Flutter Views: Beginner UI Learning Path',
      km: 'Flutter Views៖ ផ្លូវរៀន UI សម្រាប់អ្នកចាប់ផ្តើម',
    },
    categoryId: 'foundations',
    body: {
      en: (
        <StaticDoc
          html={`<p class="doc__lede">A Flutter view is usually a widget subtree that represents a screen or part of a screen. Learn views by composing small widgets, understanding constraints, adding state, navigating between screens, and adapting the layout to available space.</p><div class="doc__note">Flutter does not require a special page class. A screen is commonly a <code>StatelessWidget</code> or <code>StatefulWidget</code> displayed by a route, with <code>Scaffold</code> providing the basic Material page structure.</div><h2>1. Create and run a learning app</h2><pre><code>flutter create flutter_views_lab
cd flutter_views_lab
flutter run</code></pre><p>Open <code>lib/main.dart</code>. Flutter starts at <code>main()</code>, passes the root widget to <code>runApp()</code>, and rebuilds the visible widget tree when configuration or state changes.</p><h2>2. Build the first view</h2><pre><code>import 'package:flutter/material.dart';

void main() =&gt; runApp(const LearningApp());

class LearningApp extends StatelessWidget {
  const LearningApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: Colors.deepOrange),
      home: const HomeView(),
    );
  }
}

class HomeView extends StatelessWidget {
  const HomeView({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Flutter Views')),
      body: const SafeArea(
        child: Padding(
          padding: EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Learn one widget at a time'),
              SizedBox(height: 12),
              Text('Compose small widgets into a complete screen.'),
            ],
          ),
        ),
      ),
    );
  }
}</code></pre><p><code>Scaffold</code> supplies the page structure, <code>SafeArea</code> avoids system intrusions, <code>Padding</code> adds space, and <code>Column</code> arranges children vertically.</p><h2>3. Learn the essential layout widgets</h2><ul><li><code>Row</code> and <code>Column</code> arrange children horizontally and vertically.</li><li><code>Expanded</code> and <code>Flexible</code> divide remaining space.</li><li><code>Stack</code> layers widgets.</li><li><code>ListView</code> creates scrollable linear content.</li><li><code>GridView</code> creates a scrollable grid.</li><li><code>Wrap</code> moves children onto another line when space runs out.</li><li><code>Container</code>, <code>Padding</code>, <code>Align</code>, and <code>Center</code> style or position one child.</li></ul><div class="doc__note"><strong>Core constraint rule:</strong> parents give constraints, children choose a size within those constraints, and parents position the children. When a layout overflows, inspect the constraints before adding arbitrary sizes.</div><h2>4. Add local state</h2><p>Use a <code>StatefulWidget</code> when data owned by the view changes during its lifetime. Call <code>setState()</code> only around the value change that should rebuild the UI.</p><pre><code>class CounterView extends StatefulWidget {
  const CounterView({super.key});

  @override
  State&lt;CounterView&gt; createState() =&gt; _CounterViewState();
}

class _CounterViewState extends State&lt;CounterView&gt; {
  int count = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('State')),
      body: Center(
        child: Text('Count: $count'),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () =&gt; setState(() =&gt; count++),
        child: const Icon(Icons.add),
      ),
    );
  }
}</code></pre><h2>5. Navigate to another view</h2><p><code>Navigator</code> displays screens as a stack. Push a route to open a screen and pop it to return.</p><pre><code>FilledButton(
  onPressed: () {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) =&gt; const CounterView(),
      ),
    );
  },
  child: const Text('Open counter'),
)</code></pre><p>For a small learning app, <code>Navigator.push</code> is enough. For deep links, web URLs, or complex navigation, follow the Router guidance and use a routing package suited to the project.</p><h2>6. Make the view responsive</h2><p>Use the available width from <code>LayoutBuilder</code> to change composition. Responsive design rearranges content to fit; adaptive design can also choose platform-appropriate navigation and input patterns.</p><pre><code>LayoutBuilder(
  builder: (context, constraints) {
    final wide = constraints.maxWidth &gt;= 720;

    return wide
        ? const Row(
            children: [
              NavigationRail(
                destinations: [
                  NavigationRailDestination(
                    icon: Icon(Icons.home_outlined),
                    label: Text('Home'),
                  ),
                ],
                selectedIndex: 0,
              ),
              Expanded(child: HomeContent()),
            ],
          )
        : const HomeContent();
  },
)</code></pre><p>Also use <code>SafeArea</code> for cutouts and <code>MediaQuery</code> for system information such as text scaling, platform brightness, and accessibility settings.</p><h2>7. Practice in the right order</h2><ol><li>Rebuild a profile card with <code>Row</code>, <code>Column</code>, and spacing.</li><li>Create a scrollable lessons page with <code>ListView.builder</code>.</li><li>Add a detail screen and navigate to it.</li><li>Add favorite state, first locally and then with the project state-management approach.</li><li>Change bottom navigation to a navigation rail on wide screens.</li><li>Test small phone, tablet, landscape, large text, and keyboard navigation.</li></ol><h2>Common mistakes</h2><ul><li>Putting a long <code>Column</code> on screen without scrolling.</li><li>Nesting multiple scroll views without defining their constraints.</li><li>Using fixed pixel widths instead of available space.</li><li>Keeping an entire screen in one large <code>build()</code> method instead of extracting focused widgets.</li><li>Adding global state management before understanding local widget state.</li></ul><div class="doc__refs"><h2>Official learning resources</h2><ul><li><a href="https://docs.flutter.dev/ui" target="_blank" rel="noopener noreferrer">Building Flutter user interfaces</a></li><li><a href="https://docs.flutter.dev/ui/layout" target="_blank" rel="noopener noreferrer">Layouts in Flutter</a></li><li><a href="https://docs.flutter.dev/learn/pathway/tutorial/layout" target="_blank" rel="noopener noreferrer">Flutter layout tutorial</a></li><li><a href="https://docs.flutter.dev/ui/navigation" target="_blank" rel="noopener noreferrer">Navigation and routing</a></li><li><a href="https://docs.flutter.dev/ui/adaptive-responsive" target="_blank" rel="noopener noreferrer">Adaptive and responsive design</a></li></ul></div>`}
        />
      ),
      km: (
        <StaticDoc
          html={`<p class="doc__lede">Flutter view ជាទូទៅគឺជា widget subtree ដែលតំណាងឱ្យ screen មួយ ឬផ្នែកមួយនៃ screen។ រៀនបង្កើត views ដោយផ្គុំ widgets តូចៗ ស្វែងយល់ constraints បន្ថែម state ប្ដូរទៅ screen ផ្សេង និងកែ layout តាមទំហំដែលមាន។</p><div class="doc__note">Flutter មិនតម្រូវឱ្យមាន page class ពិសេសទេ។ Screen ជាទូទៅជា <code>StatelessWidget</code> ឬ <code>StatefulWidget</code> ដែល route បង្ហាញ ហើយ <code>Scaffold</code> ផ្តល់ Material page structure មូលដ្ឋាន។</div><h2>1. បង្កើត learning app</h2><pre><code>flutter create flutter_views_lab
cd flutter_views_lab
flutter run</code></pre><p>បើក <code>lib/main.dart</code>។ Flutter ចាប់ផ្តើមនៅ <code>main()</code> បញ្ជូន root widget ទៅ <code>runApp()</code> ហើយ rebuild widget tree ដែលមើលឃើញពេល configuration ឬ state ផ្លាស់ប្ដូរ។</p><h2>2. បង្កើត view ដំបូង</h2><pre><code>import 'package:flutter/material.dart';

void main() =&gt; runApp(const LearningApp());

class LearningApp extends StatelessWidget {
  const LearningApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: Colors.deepOrange),
      home: const HomeView(),
    );
  }
}

class HomeView extends StatelessWidget {
  const HomeView({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Flutter Views')),
      body: const SafeArea(
        child: Padding(
          padding: EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Learn one widget at a time'),
              SizedBox(height: 12),
              Text('Compose small widgets into a complete screen.'),
            ],
          ),
        ),
      ),
    );
  }
}</code></pre><p><code>Scaffold</code> ផ្តល់ page structure, <code>SafeArea</code> ជៀស system intrusions, <code>Padding</code> បន្ថែមចន្លោះ និង <code>Column</code> រៀប children បញ្ឈរ។</p><h2>3. រៀន layout widgets សំខាន់ៗ</h2><ul><li><code>Row</code> និង <code>Column</code> រៀប children ផ្ដេក និងបញ្ឈរ។</li><li><code>Expanded</code> និង <code>Flexible</code> បែងចែកទំហំដែលនៅសល់។</li><li><code>Stack</code> ដាក់ widgets ជាស្រទាប់។</li><li><code>ListView</code> បង្កើត linear content ដែលអាច scroll។</li><li><code>GridView</code> បង្កើត grid ដែលអាច scroll។</li><li><code>Wrap</code> ផ្លាស់ children ទៅបន្ទាត់ថ្មីពេលទំហំមិនគ្រប់។</li><li><code>Container</code>, <code>Padding</code>, <code>Align</code> និង <code>Center</code> កែ style ឬទីតាំង child មួយ។</li></ul><div class="doc__note"><strong>ច្បាប់ constraints សំខាន់៖</strong> parent ផ្តល់ constraints, child ជ្រើសទំហំក្នុង constraints ហើយ parent កំណត់ទីតាំង child។ ពេល layout overflow ត្រូវពិនិត្យ constraints មុនដាក់ fixed size។</div><h2>4. បន្ថែម local state</h2><p>ប្រើ <code>StatefulWidget</code> ពេល data ដែល view កាន់កាប់ផ្លាស់ប្ដូរក្នុង lifecycle របស់វា។ ហៅ <code>setState()</code> ជុំវិញការប្ដូរតម្លៃដែលត្រូវឱ្យ UI rebuild។</p><pre><code>class CounterView extends StatefulWidget {
  const CounterView({super.key});

  @override
  State&lt;CounterView&gt; createState() =&gt; _CounterViewState();
}

class _CounterViewState extends State&lt;CounterView&gt; {
  int count = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('State')),
      body: Center(
        child: Text('Count: $count'),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () =&gt; setState(() =&gt; count++),
        child: const Icon(Icons.add),
      ),
    );
  }
}</code></pre><h2>5. បើក view ផ្សេង</h2><p><code>Navigator</code> បង្ហាញ screens ជា stack។ Push route ដើម្បីបើក screen ហើយ pop ដើម្បីត្រឡប់ក្រោយ។</p><pre><code>FilledButton(
  onPressed: () {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) =&gt; const CounterView(),
      ),
    );
  },
  child: const Text('Open counter'),
)</code></pre><p>សម្រាប់ learning app តូច <code>Navigator.push</code> គ្រប់គ្រាន់។ សម្រាប់ deep links, web URLs ឬ navigation ស្មុគស្មាញ ត្រូវអនុវត្តតាម Router guidance និងជ្រើស routing package ដែលសមនឹង project។</p><h2>6. ធ្វើឱ្យ view responsive</h2><p>ប្រើ width ដែលទទួលពី <code>LayoutBuilder</code> ដើម្បីប្ដូរ composition។ Responsive design រៀប content ឡើងវិញឱ្យសមទំហំ ខណៈ adaptive design អាចជ្រើស navigation និង input pattern ដែលសមនឹង platform។</p><pre><code>LayoutBuilder(
  builder: (context, constraints) {
    final wide = constraints.maxWidth &gt;= 720;

    return wide
        ? const Row(
            children: [
              NavigationRail(
                destinations: [
                  NavigationRailDestination(
                    icon: Icon(Icons.home_outlined),
                    label: Text('Home'),
                  ),
                ],
                selectedIndex: 0,
              ),
              Expanded(child: HomeContent()),
            ],
          )
        : const HomeContent();
  },
)</code></pre><p>ប្រើ <code>SafeArea</code> សម្រាប់ cutouts និង <code>MediaQuery</code> សម្រាប់ system information ដូចជា text scaling, platform brightness និង accessibility settings។</p><h2>7. អនុវត្តតាមលំដាប់</h2><ol><li>បង្កើត profile card ដោយ <code>Row</code>, <code>Column</code> និង spacing។</li><li>បង្កើត lessons page ដែល scroll ដោយ <code>ListView.builder</code>។</li><li>បន្ថែម detail screen និង navigation។</li><li>បន្ថែម favorite state ដំបូងជា local state ហើយបន្ទាប់មកប្រើ state-management approach របស់ project។</li><li>ប្ដូរ bottom navigation ទៅ navigation rail លើ wide screen។</li><li>Test phone តូច, tablet, landscape, large text និង keyboard navigation។</li></ol><h2>កំហុសដែលជួបញឹកញាប់</h2><ul><li>ដាក់ <code>Column</code> វែងដោយគ្មាន scrolling។</li><li>ដាក់ scroll views ច្រើនជាន់ដោយមិនកំណត់ constraints។</li><li>ប្រើ fixed pixel widths ជំនួស available space។</li><li>ដាក់ screen ទាំងមូលក្នុង <code>build()</code> ធំមួយ ជំនួសការបំបែកជា focused widgets។</li><li>បន្ថែម global state management មុនយល់ local widget state។</li></ul><div class="doc__refs"><h2>ធនធានរៀនផ្លូវការ</h2><ul><li><a href="https://docs.flutter.dev/ui" target="_blank" rel="noopener noreferrer">ការបង្កើត Flutter UI</a></li><li><a href="https://docs.flutter.dev/ui/layout" target="_blank" rel="noopener noreferrer">Layouts ក្នុង Flutter</a></li><li><a href="https://docs.flutter.dev/learn/pathway/tutorial/layout" target="_blank" rel="noopener noreferrer">Flutter layout tutorial</a></li><li><a href="https://docs.flutter.dev/ui/navigation" target="_blank" rel="noopener noreferrer">Navigation និង routing</a></li><li><a href="https://docs.flutter.dev/ui/adaptive-responsive" target="_blank" rel="noopener noreferrer">Adaptive និង responsive design</a></li></ul></div>`}
        />
      ),
    },
  },
  {
    id: 'doc-20',
    slug: 'flutter-ui-explained',
    title: {
      en: 'Flutter UI Explained: From Widgets to Complete Apps',
      km: 'ពន្យល់ Flutter UI៖ ពី Widgets ទៅកម្មវិធីពេញលេញ',
    },
    categoryId: 'foundations',
    body: {
      en: (
        <StaticDoc
          html={`<p class="doc__lede">Flutter builds interfaces by composing widgets. A widget is an immutable description of what part of the UI should look like for the current configuration and state. Flutter can rebuild those descriptions frequently, compare the result with the existing tree, and update only the underlying parts that changed.</p><div class="doc__note">The official <a href="https://docs.flutter.dev/ui" target="_blank" rel="noopener noreferrer">Building user interfaces with Flutter</a> page is both an introduction and a map of the complete UI documentation. This guide explains its main ideas and shows what to learn next.</div><h2>1. The Flutter UI mental model</h2><p>Think of the interface as a tree. The root is passed to <code>runApp()</code>; each widget describes smaller child widgets until Flutter reaches objects that perform layout, painting, and hit testing.</p><ul><li><strong>Widget:</strong> an immutable configuration such as <code>Text</code>, <code>Padding</code>, or a custom screen.</li><li><strong>Element:</strong> the live connection between a widget and its position in the tree. It preserves identity between rebuilds.</li><li><strong>Render object:</strong> the lower-level object that calculates geometry, paints pixels, and participates in hit testing.</li></ul><p>You normally write widgets. Flutter manages the element and render trees. This is why creating new widget objects during <code>build()</code> is expected and inexpensive.</p><h2>2. Start the tree with runApp</h2><pre><code>import 'package:flutter/material.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Learning UI',
      theme: ThemeData(
        colorSchemeSeed: Colors.deepOrange,
        useMaterial3: true,
      ),
      home: const LearningScreen(),
    );
  }
}</code></pre><p><code>MaterialApp</code> supplies important app-level behavior such as theming, text direction, localization support, and a navigator. For an iOS-centered visual system, Flutter also includes <code>CupertinoApp</code> and Cupertino components. Choose the design system that matches the product instead of mixing both without a reason.</p><h2>3. Compose basic widgets</h2><p>Flutter has no HTML tags or CSS layout engine. You create visible content and layout using widgets:</p><ul><li><code>Text</code>, <code>Icon</code>, and <code>Image</code> display content.</li><li><code>Row</code> and <code>Column</code> use a flex-style horizontal or vertical layout.</li><li><code>Stack</code> layers children; <code>Positioned</code> places a child relative to its edges.</li><li><code>Container</code> combines decoration, padding, margins, constraints, and transforms.</li><li><code>Expanded</code> or <code>Flexible</code> controls how a child consumes remaining flex space.</li><li><code>ListView</code> and <code>GridView</code> provide scrolling collections.</li></ul><p>Prefer small, named widgets over one very large <code>build()</code> method. Passing widgets into other widgets makes reusable composition possible.</p><h2>4. Use Scaffold for a Material screen</h2><pre><code>class LearningScreen extends StatelessWidget {
  const LearningScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Flutter UI'),
        actions: [
          IconButton(
            tooltip: 'Search lessons',
            onPressed: () {},
            icon: const Icon(Icons.search),
          ),
        ],
      ),
      body: const SafeArea(
        child: Center(
          child: Text('Compose widgets to build a screen.'),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        tooltip: 'Add lesson',
        onPressed: () {},
        child: const Icon(Icons.add),
      ),
    );
  }
}</code></pre><p><code>Scaffold</code> places common Material regions such as an app bar, page body, drawer, bottom navigation, snackbars, and a floating action button. <code>SafeArea</code> keeps important content away from display cutouts and system overlays.</p><h2>5. Understand StatelessWidget and StatefulWidget</h2><ul><li>Use <code>StatelessWidget</code> when the output depends only on constructor values and inherited data.</li><li>Use <code>StatefulWidget</code> when the widget owns data that changes while it remains in the tree.</li><li>The <code>StatefulWidget</code> object is still immutable. Its separate <code>State</code> object persists between builds.</li><li>Call <code>setState()</code> after changing local state so Flutter schedules another build.</li></ul><pre><code>class FavoriteButton extends StatefulWidget {
  const FavoriteButton({super.key});

  @override
  State&lt;FavoriteButton&gt; createState() =&gt; _FavoriteButtonState();
}

class _FavoriteButtonState extends State&lt;FavoriteButton&gt; {
  bool selected = false;

  @override
  Widget build(BuildContext context) {
    return IconButton(
      tooltip: selected ? 'Remove favorite' : 'Add favorite',
      onPressed: () =&gt; setState(() =&gt; selected = !selected),
      icon: Icon(selected ? Icons.favorite : Icons.favorite_border),
    );
  }
}</code></pre><p>Keep <code>build()</code> fast and free of side effects. Do not start network requests, write files, or mutate shared data from it because Flutter can call it many times.</p><h2>6. Let data flow down and events flow up</h2><p>A reusable presentation widget receives data through final constructor fields and reports user actions through callbacks. The parent owns the changing value, passes the current value down, and handles the callback.</p><pre><code>class LessonTile extends StatelessWidget {
  const LessonTile({
    required this.title,
    required this.completed,
    required this.onChanged,
    super.key,
  });

  final String title;
  final bool completed;
  final ValueChanged&lt;bool?&gt; onChanged;

  @override
  Widget build(BuildContext context) {
    return CheckboxListTile(
      title: Text(title),
      value: completed,
      onChanged: onChanged,
    );
  }
}</code></pre><p>This separation keeps leaf widgets simple. Move state higher only when several widgets need it; choose a larger state-management approach when local callbacks become difficult to maintain.</p><h2>7. Handle input and gestures</h2><p>Built-in controls such as <code>FilledButton</code>, <code>IconButton</code>, switches, and text fields already provide visual states, keyboard behavior, and accessibility semantics. Use <code>GestureDetector</code> for custom tap, drag, scale, or long-press behavior when a semantic control does not fit.</p><div class="doc__note">If an element behaves like a button, prefer a real button widget. A plain <code>GestureDetector</code> around a decorated container needs extra work for focus, keyboard activation, hover, pressed states, and screen readers.</div><h2>8. Lifecycle and keys</h2><p>A <code>State</code> object receives lifecycle callbacks:</p><ul><li><code>initState()</code> runs once when the state is inserted.</li><li><code>didChangeDependencies()</code> runs when an inherited dependency changes.</li><li><code>didUpdateWidget()</code> runs when the parent supplies a new widget configuration at the same location.</li><li><code>dispose()</code> releases controllers, focus nodes, streams, and other resources.</li></ul><p>Keys help Flutter match widgets with existing elements when siblings move, appear, or disappear. Use a stable <code>ValueKey</code> based on item identity for reorderable or stateful list rows. Use <code>GlobalKey</code> only for the uncommon case that needs access across the tree.</p><h2>9. The major Flutter UI learning areas</h2><ul><li><strong>Layout and scrolling:</strong> constraints, flex layouts, lists, grids, slivers, and scroll effects.</li><li><strong>Adaptive and responsive design:</strong> <code>SafeArea</code>, <code>MediaQuery</code>, large screens, foldables, different input devices, and accessibility settings.</li><li><strong>Design and theming:</strong> Material 3, Cupertino, shared themes, typography, custom fonts, and graphics.</li><li><strong>Interactivity:</strong> gestures, forms, validation, focus, keyboard shortcuts, and feedback such as snackbars.</li><li><strong>Assets and media:</strong> bundled assets, network images, placeholders, video, and build-time asset transforms.</li><li><strong>Navigation:</strong> routes, tabs, drawers, passing and returning data, deep links, and web URL strategies.</li><li><strong>Animation:</strong> implicit animation, explicit controllers, hero transitions, route transitions, and physics.</li><li><strong>Accessibility and internationalization:</strong> semantics, assistive technologies, testing, localization, and right-to-left layouts.</li></ul><h2>10. Recommended learning order</h2><ol><li>Build a static screen using <code>Scaffold</code>, text, icons, rows, columns, and spacing.</li><li>Learn constraints, then build scrolling lists and grids.</li><li>Add buttons, text input, validation, focus, and local state.</li><li>Split the screen into reusable presentation widgets with data-down and callback-up flow.</li><li>Add navigation between a list and detail screen.</li><li>Apply a shared theme and support dark mode.</li><li>Adapt navigation and layout for narrow and wide windows.</li><li>Add semantics, large-text support, keyboard use, and widget tests.</li><li>Add animation last, after the interface works without it.</li></ol><h2>UI review checklist</h2><ul><li>The widget hierarchy is understandable and large screens are split into focused widgets.</li><li>Scrollable content does not overflow and constraints are intentional.</li><li>State has one clear owner and <code>build()</code> has no side effects.</li><li>Interactive elements have tooltips or labels, focus behavior, and adequate touch targets.</li><li>The design works with large text, dark mode, screen readers, keyboard input, and reduced motion.</li><li>Phone, tablet, desktop, landscape, and web-width layouts remain usable.</li></ul><div class="doc__refs"><h2>Official Flutter UI references</h2><ul><li><a href="https://docs.flutter.dev/ui" target="_blank" rel="noopener noreferrer">Building user interfaces with Flutter</a></li><li><a href="https://docs.flutter.dev/ui/widgets" target="_blank" rel="noopener noreferrer">Widget catalog</a></li><li><a href="https://docs.flutter.dev/ui/layout" target="_blank" rel="noopener noreferrer">Layouts</a></li><li><a href="https://docs.flutter.dev/ui/interactivity" target="_blank" rel="noopener noreferrer">Interactivity</a></li><li><a href="https://docs.flutter.dev/ui/navigation" target="_blank" rel="noopener noreferrer">Navigation and routing</a></li><li><a href="https://docs.flutter.dev/ui/adaptive-responsive" target="_blank" rel="noopener noreferrer">Adaptive and responsive design</a></li><li><a href="https://docs.flutter.dev/ui/accessibility-and-internationalization/accessibility" target="_blank" rel="noopener noreferrer">Accessibility</a></li></ul></div>`}
        />
      ),
      km: (
        <StaticDoc
          html={`<p class="doc__lede">Flutter បង្កើត interface ដោយផ្គុំ widgets។ Widget គឺជា description ដែលមិនអាចប្ដូរផ្ទាល់ ដើម្បីប្រាប់ថាផ្នែកមួយនៃ UI គួរមានរូបរាងបែបណា តាម configuration និង state បច្ចុប្បន្ន។ Flutter អាច rebuild descriptions ទាំងនេះញឹកញាប់ ប្រៀបធៀបជាមួយ tree ដែលមាន ហើយ update តែផ្នែកខាងក្រោមដែលបានផ្លាស់ប្ដូរ។</p><div class="doc__note">ទំព័រផ្លូវការ <a href="https://docs.flutter.dev/ui" target="_blank" rel="noopener noreferrer">Building user interfaces with Flutter</a> គឺទាំងសេចក្តីផ្តើម និងផែនទីនៃ Flutter UI documentation ទាំងមូល។ មេរៀននេះពន្យល់គំនិតសំខាន់ៗ និងបង្ហាញអ្វីដែលគួររៀនបន្ទាប់។</div><h2>1. គំនិតមូលដ្ឋានរបស់ Flutter UI</h2><p>គិតថា interface ជា tree មួយ។ Root ត្រូវបញ្ជូនទៅ <code>runApp()</code> ហើយ widget នីមួយៗពណ៌នា child widgets តូចជាងមុន រហូតដល់ Flutter ទៅដល់ objects ដែលធ្វើ layout, painting និង hit testing។</p><ul><li><strong>Widget៖</strong> immutable configuration ដូចជា <code>Text</code>, <code>Padding</code> ឬ custom screen។</li><li><strong>Element៖</strong> ទំនាក់ទំនងដែលកំពុងដំណើរការរវាង widget និងទីតាំងរបស់វាក្នុង tree។ វារក្សា identity រវាង rebuilds។</li><li><strong>Render object៖</strong> lower-level object ដែលគណនា geometry, paint pixels និងចូលរួមក្នុង hit testing។</li></ul><p>ជាទូទៅអ្នកសរសេរ widgets។ Flutter គ្រប់គ្រង element និង render trees។ ដូច្នេះការបង្កើត widget objects ថ្មីក្នុង <code>build()</code> គឺជារឿងធម្មតា និងចំណាយតិច។</p><h2>2. ចាប់ផ្តើម tree ដោយ runApp</h2><pre><code>import 'package:flutter/material.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Learning UI',
      theme: ThemeData(
        colorSchemeSeed: Colors.deepOrange,
        useMaterial3: true,
      ),
      home: const LearningScreen(),
    );
  }
}</code></pre><p><code>MaterialApp</code> ផ្តល់ app-level behavior សំខាន់ៗដូចជា theming, text direction, localization support និង navigator។ សម្រាប់ iOS-centered visual system Flutter ក៏មាន <code>CupertinoApp</code> និង Cupertino components។ ជ្រើស design system ដែលត្រូវនឹង product ហើយកុំលាយទាំងពីរដោយគ្មានហេតុផល។</p><h2>3. ផ្គុំ basic widgets</h2><p>Flutter មិនមាន HTML tags ឬ CSS layout engine ទេ។ អ្នកបង្កើត content និង layout ដោយ widgets៖</p><ul><li><code>Text</code>, <code>Icon</code> និង <code>Image</code> បង្ហាញ content។</li><li><code>Row</code> និង <code>Column</code> ប្រើ flex-style layout ផ្ដេក ឬបញ្ឈរ។</li><li><code>Stack</code> ដាក់ children ជាស្រទាប់ ហើយ <code>Positioned</code> កំណត់ទីតាំង child តាម edges។</li><li><code>Container</code> រួមបញ្ចូល decoration, padding, margins, constraints និង transforms។</li><li><code>Expanded</code> ឬ <code>Flexible</code> គ្រប់គ្រងរបៀបដែល child ប្រើ flex space ដែលនៅសល់។</li><li><code>ListView</code> និង <code>GridView</code> ផ្តល់ scrolling collections។</li></ul><p>គួរបំបែកជា widgets តូចៗមានឈ្មោះ ជំនួស <code>build()</code> ធំមួយ។ ការបញ្ជូន widgets ទៅ widgets ផ្សេង ធ្វើឱ្យ reusable composition អាចធ្វើបាន។</p><h2>4. ប្រើ Scaffold សម្រាប់ Material screen</h2><pre><code>class LearningScreen extends StatelessWidget {
  const LearningScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Flutter UI'),
        actions: [
          IconButton(
            tooltip: 'Search lessons',
            onPressed: () {},
            icon: const Icon(Icons.search),
          ),
        ],
      ),
      body: const SafeArea(
        child: Center(
          child: Text('Compose widgets to build a screen.'),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        tooltip: 'Add lesson',
        onPressed: () {},
        child: const Icon(Icons.add),
      ),
    );
  }
}</code></pre><p><code>Scaffold</code> រៀបចំ Material regions ដូចជា app bar, page body, drawer, bottom navigation, snackbars និង floating action button។ <code>SafeArea</code> រក្សា content សំខាន់ឱ្យឆ្ងាយពី display cutouts និង system overlays។</p><h2>5. យល់ StatelessWidget និង StatefulWidget</h2><ul><li>ប្រើ <code>StatelessWidget</code> ពេល output អាស្រ័យតែលើ constructor values និង inherited data។</li><li>ប្រើ <code>StatefulWidget</code> ពេល widget កាន់កាប់ data ដែលផ្លាស់ប្ដូរ ខណៈវានៅក្នុង tree។</li><li><code>StatefulWidget</code> object នៅតែ immutable។ <code>State</code> object ដាច់ដោយឡែករបស់វារក្សាទុករវាង builds។</li><li>ហៅ <code>setState()</code> បន្ទាប់ពីកែ local state ដើម្បីឱ្យ Flutter schedule build ថ្មី។</li></ul><pre><code>class FavoriteButton extends StatefulWidget {
  const FavoriteButton({super.key});

  @override
  State&lt;FavoriteButton&gt; createState() =&gt; _FavoriteButtonState();
}

class _FavoriteButtonState extends State&lt;FavoriteButton&gt; {
  bool selected = false;

  @override
  Widget build(BuildContext context) {
    return IconButton(
      tooltip: selected ? 'Remove favorite' : 'Add favorite',
      onPressed: () =&gt; setState(() =&gt; selected = !selected),
      icon: Icon(selected ? Icons.favorite : Icons.favorite_border),
    );
  }
}</code></pre><p>រក្សា <code>build()</code> ឱ្យលឿន និងគ្មាន side effects។ កុំចាប់ផ្តើម network request, សរសេរឯកសារ ឬ mutate shared data ពីទីនោះ ព្រោះ Flutter អាចហៅវាច្រើនដង។</p><h2>6. ឱ្យ data ចុះក្រោម និង events ឡើងលើ</h2><p>Reusable presentation widget ទទួល data តាម final constructor fields ហើយរាយការណ៍ user actions តាម callbacks។ Parent កាន់កាប់ changing value, បញ្ជូន current value ចុះក្រោម និង handle callback។</p><pre><code>class LessonTile extends StatelessWidget {
  const LessonTile({
    required this.title,
    required this.completed,
    required this.onChanged,
    super.key,
  });

  final String title;
  final bool completed;
  final ValueChanged&lt;bool?&gt; onChanged;

  @override
  Widget build(BuildContext context) {
    return CheckboxListTile(
      title: Text(title),
      value: completed,
      onChanged: onChanged,
    );
  }
}</code></pre><p>ការបែងចែកនេះធ្វើឱ្យ leaf widgets សាមញ្ញ។ លើក state ឡើងខ្ពស់តែពេល widgets ច្រើនត្រូវការវា ហើយជ្រើស state-management approach ធំជាងមុន ពេល local callbacks ពិបាកថែទាំ។</p><h2>7. គ្រប់គ្រង input និង gestures</h2><p>Built-in controls ដូចជា <code>FilledButton</code>, <code>IconButton</code>, switches និង text fields មាន visual states, keyboard behavior និង accessibility semantics ស្រាប់។ ប្រើ <code>GestureDetector</code> សម្រាប់ custom tap, drag, scale ឬ long-press ពេល semantic control មិនសម។</p><div class="doc__note">ប្រសិនបើ element មាន behavior ដូច button គួរប្រើ button widget ពិត។ <code>GestureDetector</code> ជុំវិញ decorated container ត្រូវការការងារបន្ថែមសម្រាប់ focus, keyboard activation, hover, pressed states និង screen readers។</div><h2>8. Lifecycle និង keys</h2><p><code>State</code> object ទទួល lifecycle callbacks៖</p><ul><li><code>initState()</code> រត់ម្តង ពេល state ត្រូវបានដាក់ចូល។</li><li><code>didChangeDependencies()</code> រត់ពេល inherited dependency ផ្លាស់ប្ដូរ។</li><li><code>didUpdateWidget()</code> រត់ពេល parent ផ្តល់ widget configuration ថ្មីនៅទីតាំងដូចគ្នា។</li><li><code>dispose()</code> release controllers, focus nodes, streams និង resources ផ្សេងទៀត។</li></ul><p>Keys ជួយ Flutter ផ្គូផ្គង widgets ជាមួយ elements ដែលមាន ពេល siblings ផ្លាស់ទី បង្ហាញ ឬបាត់។ ប្រើ stable <code>ValueKey</code> តាម item identity សម្រាប់ reorderable ឬ stateful list rows។ ប្រើ <code>GlobalKey</code> តែករណីកម្រដែលត្រូវ access ឆ្លងកាត់ tree។</p><h2>9. ផ្នែកសំខាន់ៗសម្រាប់រៀន Flutter UI</h2><ul><li><strong>Layout និង scrolling៖</strong> constraints, flex layouts, lists, grids, slivers និង scroll effects។</li><li><strong>Adaptive និង responsive design៖</strong> <code>SafeArea</code>, <code>MediaQuery</code>, large screens, foldables, input devices និង accessibility settings។</li><li><strong>Design និង theming៖</strong> Material 3, Cupertino, shared themes, typography, custom fonts និង graphics។</li><li><strong>Interactivity៖</strong> gestures, forms, validation, focus, keyboard shortcuts និង feedback ដូចជា snackbars។</li><li><strong>Assets និង media៖</strong> bundled assets, network images, placeholders, video និង build-time asset transforms។</li><li><strong>Navigation៖</strong> routes, tabs, drawers, passing/returning data, deep links និង web URL strategies។</li><li><strong>Animation៖</strong> implicit animation, explicit controllers, hero transitions, route transitions និង physics។</li><li><strong>Accessibility និង internationalization៖</strong> semantics, assistive technologies, testing, localization និង right-to-left layouts។</li></ul><h2>10. លំដាប់រៀនដែលណែនាំ</h2><ol><li>បង្កើត static screen ដោយ <code>Scaffold</code>, text, icons, rows, columns និង spacing។</li><li>រៀន constraints បន្ទាប់មកបង្កើត scrolling lists និង grids។</li><li>បន្ថែម buttons, text input, validation, focus និង local state។</li><li>បំបែក screen ជា reusable presentation widgets ដោយ data-down និង callback-up flow។</li><li>បន្ថែម navigation រវាង list និង detail screen។</li><li>ប្រើ shared theme និងគាំទ្រ dark mode។</li><li>កែ navigation និង layout សម្រាប់ narrow និង wide windows។</li><li>បន្ថែម semantics, large-text support, keyboard use និង widget tests។</li><li>បន្ថែម animation ចុងក្រោយ បន្ទាប់ពី interface ដំណើរការល្អដោយគ្មានវា។</li></ol><h2>បញ្ជីពិនិត្យ UI</h2><ul><li>Widget hierarchy ងាយយល់ ហើយ large screens ត្រូវបានបំបែកជា focused widgets។</li><li>Scrollable content មិន overflow ហើយ constraints មានគោលបំណងច្បាស់។</li><li>State មាន owner ច្បាស់មួយ ហើយ <code>build()</code> គ្មាន side effects។</li><li>Interactive elements មាន tooltips ឬ labels, focus behavior និង touch targets គ្រប់គ្រាន់។</li><li>Design ដំណើរការជាមួយ large text, dark mode, screen readers, keyboard input និង reduced motion។</li><li>Phone, tablet, desktop, landscape និង web-width layouts នៅតែប្រើបាន។</li></ul><div class="doc__refs"><h2>ឯកសារយោង Flutter UI ផ្លូវការ</h2><ul><li><a href="https://docs.flutter.dev/ui" target="_blank" rel="noopener noreferrer">Building user interfaces with Flutter</a></li><li><a href="https://docs.flutter.dev/ui/widgets" target="_blank" rel="noopener noreferrer">Widget catalog</a></li><li><a href="https://docs.flutter.dev/ui/layout" target="_blank" rel="noopener noreferrer">Layouts</a></li><li><a href="https://docs.flutter.dev/ui/interactivity" target="_blank" rel="noopener noreferrer">Interactivity</a></li><li><a href="https://docs.flutter.dev/ui/navigation" target="_blank" rel="noopener noreferrer">Navigation និង routing</a></li><li><a href="https://docs.flutter.dev/ui/adaptive-responsive" target="_blank" rel="noopener noreferrer">Adaptive និង responsive design</a></li><li><a href="https://docs.flutter.dev/ui/accessibility-and-internationalization/accessibility" target="_blank" rel="noopener noreferrer">Accessibility</a></li></ul></div>`}
        />
      ),
    },
  },
  {
    id: 'doc-21',
    slug: 'flutter-firebase-guide',
    title: {
      en: 'Firebase in Flutter: Complete Service Guide',
      km: 'Firebase ក្នុង Flutter៖ មគ្គុទ្ទេសក៍សេវាកម្មពេញលេញ',
    },
    categoryId: 'flutter-development',
    body: {
      en: (
        <StaticDoc
          html={`<p class="doc__lede">Firebase gives a Flutter app a backend without running servers: authentication, databases, file storage, serverless functions, push notifications, analytics, crash reporting, and remote configuration. The FlutterFire plugins expose all of it through one initialization and one set of Dart APIs that work on Android, iOS, macOS, Web, and Windows.</p><div class="doc__note">Every service below is added the same way: install the plugin with <code>flutter pub add</code>, enable the product in the Firebase console, then call its <code>.instance</code> singleton. Only add the services the app actually uses, because each plugin increases build size and platform setup work.</div><h2>1. Create the project and connect it</h2><p>Install the two command line tools once, then run <code>flutterfire configure</code> from the root of the Flutter project.</p><pre><code>npm install -g firebase-tools
dart pub global activate flutterfire_cli

firebase login
flutterfire configure</code></pre><p>The command asks which Firebase project and which platforms to register, then writes <code>lib/firebase_options.dart</code> and downloads the platform config files (<code>google-services.json</code> for Android, <code>GoogleService-Info.plist</code> for Apple). Re-run it whenever a platform is added or the Firebase project changes.</p><div class="doc__note">Commit <code>firebase_options.dart</code>. It contains public client identifiers, not secrets. Access is controlled by security rules and App Check, never by hiding these values.</div><h2>2. Install the core plugin and initialize</h2><pre><code>flutter pub add firebase_core</code></pre><pre><code>import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

import 'firebase_options.dart';

Future&lt;void&gt; main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  runApp(const MyApp());
}</code></pre><p><code>WidgetsFlutterBinding.ensureInitialized()</code> is required because <code>Firebase.initializeApp()</code> uses platform channels before <code>runApp()</code>. Initialize once at startup; calling any other Firebase API before it throws.</p><h2>3. Authentication</h2><pre><code>flutter pub add firebase_auth</code></pre><p>Enable each sign-in provider in <strong>Firebase console &rarr; Authentication &rarr; Sign-in method</strong> first. Email/password and anonymous need no extra native setup; Google, Apple, and phone sign-in each require platform configuration.</p><pre><code>final auth = FirebaseAuth.instance;

Future&lt;void&gt; signUp(String email, String password) async {
  try {
    await auth.createUserWithEmailAndPassword(
      email: email,
      password: password,
    );
  } on FirebaseAuthException catch (error) {
    // 'email-already-in-use', 'weak-password', 'invalid-email', ...
    throw AuthFailure(error.code);
  }
}

Future&lt;void&gt; signIn(String email, String password) =&gt;
    auth.signInWithEmailAndPassword(email: email, password: password);

Future&lt;void&gt; signOut() =&gt; auth.signOut();</code></pre><p>Always catch <code>FirebaseAuthException</code> and map <code>error.code</code> to a message the user can act on. Never show the raw exception.</p><h3>Drive the UI from the auth stream</h3><pre><code>class AuthGate extends StatelessWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context) {
    return StreamBuilder&lt;User?&gt;(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }
        return snapshot.data == null
            ? const SignInScreen()
            : const HomeScreen();
      },
    );
  }
}</code></pre><p><code>authStateChanges()</code> emits on sign in, sign out, and on app restart once the persisted session is restored. Use it as the single source of truth instead of storing a "logged in" boolean yourself. <code>idTokenChanges()</code> also emits on token refresh, and <code>userChanges()</code> adds profile updates.</p><h2>4. Cloud Firestore</h2><pre><code>flutter pub add cloud_firestore</code></pre><p>Firestore stores JSON-like documents inside collections and pushes live updates to listeners. Use a converter so the rest of the app works with typed Dart objects instead of raw maps.</p><pre><code>class Task {
  const Task({required this.id, required this.title, required this.done});

  final String id;
  final String title;
  final bool done;

  factory Task.fromFirestore(
    DocumentSnapshot&lt;Map&lt;String, dynamic&gt;&gt; doc,
  ) {
    final data = doc.data() ?? const &lt;String, dynamic&gt;{};
    return Task(
      id: doc.id,
      title: data['title'] as String? ?? '',
      done: data['done'] as bool? ?? false,
    );
  }

  Map&lt;String, dynamic&gt; toFirestore() =&gt; {
        'title': title,
        'done': done,
        'updatedAt': FieldValue.serverTimestamp(),
      };
}

final tasksRef = FirebaseFirestore.instance
    .collection('tasks')
    .withConverter&lt;Task&gt;(
      fromFirestore: (snapshot, _) =&gt; Task.fromFirestore(snapshot),
      toFirestore: (task, _) =&gt; task.toFirestore(),
    );</code></pre><h3>Read a live list</h3><pre><code>StreamBuilder&lt;QuerySnapshot&lt;Task&gt;&gt;(
  stream: tasksRef
      .where('ownerId', isEqualTo: uid)
      .orderBy('updatedAt', descending: true)
      .limit(50)
      .snapshots(),
  builder: (context, snapshot) {
    if (snapshot.hasError) return const ErrorView();
    if (!snapshot.hasData) {
      return const Center(child: CircularProgressIndicator());
    }
    final tasks = snapshot.data!.docs.map((doc) =&gt; doc.data()).toList();
    return ListView.builder(
      itemCount: tasks.length,
      itemBuilder: (context, index) =&gt; TaskTile(task: tasks[index]),
    );
  },
)</code></pre><h3>Write, update, delete</h3><pre><code>await tasksRef.add(const Task(id: '', title: 'Read docs', done: false));
await tasksRef.doc(taskId).update({'done': true});
await tasksRef.doc(taskId).delete();

// All-or-nothing writes across several documents.
final batch = FirebaseFirestore.instance.batch();
for (final id in ids) {
  batch.update(tasksRef.doc(id), {'done': true});
}
await batch.commit();

// Read-then-write that must stay consistent under concurrency.
await FirebaseFirestore.instance.runTransaction((transaction) async {
  final snapshot = await transaction.get(counterRef);
  final current = (snapshot.data()?['count'] as int?) ?? 0;
  transaction.update(counterRef, {'count': current + 1});
});</code></pre><div class="doc__note">Firestore bills per document read, write, and delete. Always constrain queries with <code>where</code>, <code>orderBy</code>, and <code>limit</code>, and never call <code>.snapshots()</code> on an unbounded collection. Composite queries need an index; the error message in the console contains a direct link to create it.</div><p>Offline persistence is enabled by default on mobile and can be turned on for web. Reads then resolve from the local cache and writes queue until the device reconnects, so the UI keeps working without a network.</p><h2>5. Realtime Database</h2><pre><code>flutter pub add firebase_database</code></pre><p>The Realtime Database stores one large JSON tree and is a good fit for high-frequency, small updates such as presence, live cursors, or a chat typing indicator. Prefer Firestore for structured, queryable application data.</p><pre><code>final ref = FirebaseDatabase.instance.ref('rooms/lobby/messages');

await ref.push().set({
  'text': text,
  'uid': uid,
  'sentAt': ServerValue.timestamp,
});

ref.onChildAdded.listen((event) {
  final data = event.snapshot.value as Map&lt;Object?, Object?&gt;;
  // handle the new message
});</code></pre><h2>6. Cloud Storage</h2><pre><code>flutter pub add firebase_storage</code></pre><pre><code>Future&lt;String&gt; uploadAvatar(String uid, File file) async {
  final ref = FirebaseStorage.instance.ref('avatars/$uid.jpg');
  final task = ref.putFile(
    file,
    SettableMetadata(contentType: 'image/jpeg'),
  );

  task.snapshotEvents.listen((snapshot) {
    final progress = snapshot.bytesTransferred / snapshot.totalBytes;
    // update a progress indicator
  });

  await task;
  return ref.getDownloadURL();
}</code></pre><p>Store the returned download URL in Firestore next to the record it belongs to. Deleting the document does not delete the file, so remove both, or clean up orphans with a Cloud Function triggered on delete.</p><h2>7. Cloud Functions</h2><pre><code>flutter pub add cloud_functions</code></pre><p>Callable functions run trusted server code: payment logic, admin operations, third-party API keys, anything the client must not hold. The caller's auth token is verified automatically.</p><pre><code>final callable =
    FirebaseFunctions.instanceFor(region: 'asia-southeast1')
        .httpsCallable('createOrder');

try {
  final result = await callable.call&lt;Map&lt;String, dynamic&gt;&gt;({
    'itemId': itemId,
    'quantity': 2,
  });
  final orderId = result.data['orderId'] as String;
} on FirebaseFunctionsException catch (error) {
  // error.code, error.message, error.details
}</code></pre><p>Pass the same region the function was deployed to, otherwise the call fails with a not-found error.</p><h2>8. Cloud Messaging (push notifications)</h2><pre><code>flutter pub add firebase_messaging</code></pre><pre><code>@pragma('vm:entry-point')
Future&lt;void&gt; _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  // Keep this handler short; it runs in a separate isolate.
}

Future&lt;void&gt; setUpMessaging() async {
  final messaging = FirebaseMessaging.instance;

  await messaging.requestPermission(alert: true, badge: true, sound: true);

  final token = await messaging.getToken();
  // Save the token on the user document so the server can target this device.

  FirebaseMessaging.onBackgroundMessage(
    _firebaseMessagingBackgroundHandler,
  );

  FirebaseMessaging.onMessage.listen((message) {
    // App is in the foreground: show your own in-app banner.
  });

  FirebaseMessaging.onMessageOpenedApp.listen((message) {
    // The user tapped a notification: navigate to the target screen.
  });
}</code></pre><p>The background handler must be a top-level or static function annotated with <code>@pragma('vm:entry-point')</code>. On Apple platforms, upload an APNs key in the Firebase console and enable the Push Notifications and Background Modes capabilities; on Android 13 and later the runtime notification permission is required. Foreground messages are not displayed automatically, so pair FCM with <code>flutter_local_notifications</code> when a system notification should appear while the app is open.</p><h2>9. Analytics</h2><pre><code>flutter pub add firebase_analytics</code></pre><pre><code>final analytics = FirebaseAnalytics.instance;

MaterialApp(
  navigatorObservers: [
    FirebaseAnalyticsObserver(analytics: analytics),
  ],
  home: const AuthGate(),
);

await analytics.logEvent(
  name: 'lesson_complete',
  parameters: {'lesson_id': lessonId, 'seconds': elapsed},
);
await analytics.setUserProperty(name: 'plan', value: 'pro');</code></pre><p><code>FirebaseAnalyticsObserver</code> logs screen views automatically from route names, so give every route a name. Parameter values must be <code>String</code> or <code>num</code>. Events can take a few hours to appear in reports; use DebugView while developing.</p><h2>10. Crashlytics</h2><pre><code>flutter pub add firebase_crashlytics</code></pre><pre><code>Future&lt;void&gt; main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );

  FlutterError.onError =
      FirebaseCrashlytics.instance.recordFlutterFatalError;

  PlatformDispatcher.instance.onError = (error, stack) {
    FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
    return true;
  };

  runApp(const MyApp());
}</code></pre><p>The first hook catches errors thrown inside the Flutter framework; the second catches uncaught asynchronous errors. Add <code>FirebaseCrashlytics.instance.log('...')</code> breadcrumbs and <code>setCustomKey</code> values so reports are diagnosable. Crashes from debug builds are usually not uploaded, so verify with a release build.</p><h2>11. Performance Monitoring</h2><pre><code>flutter pub add firebase_performance</code></pre><pre><code>final trace = FirebasePerformance.instance.newTrace('load_dashboard');
await trace.start();
final data = await repository.loadDashboard();
trace.setMetric('items', data.length);
await trace.stop();</code></pre><p>App start, screen rendering, and HTTP requests are measured automatically. Add custom traces around the operations users actually wait for.</p><h2>12. Remote Config</h2><pre><code>flutter pub add firebase_remote_config</code></pre><pre><code>final remoteConfig = FirebaseRemoteConfig.instance;

await remoteConfig.setDefaults(const {
  'welcome_message': 'Welcome',
  'new_checkout_enabled': false,
});

await remoteConfig.setConfigSettings(RemoteConfigSettings(
  fetchTimeout: const Duration(seconds: 30),
  minimumFetchInterval: const Duration(hours: 1),
));

await remoteConfig.fetchAndActivate();

final enabled = remoteConfig.getBool('new_checkout_enabled');</code></pre><p>Defaults must cover every key so the app behaves correctly on first launch and offline. Keep <code>minimumFetchInterval</code> long in release builds and shorten it only during development, otherwise fetches are throttled.</p><h2>13. App Check</h2><pre><code>flutter pub add firebase_app_check</code></pre><pre><code>await FirebaseAppCheck.instance.activate(
  androidProvider: AndroidProvider.playIntegrity,
  appleProvider: AppleProvider.appAttest,
  webProvider: ReCaptchaV3Provider('your-recaptcha-site-key'),
);</code></pre><p>App Check verifies that requests come from your genuine app before Firestore, Storage, and Functions accept them. Register debug tokens for emulators and CI, and run App Check in monitoring mode first so real users are not blocked by a misconfiguration.</p><h2>14. Security rules are the real access control</h2><p>Client code can be inspected and modified, so every restriction has to exist in rules. Write them alongside the feature, not afterwards.</p><pre><code>rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      allow read: if request.auth != null
        &amp;&amp; resource.data.ownerId == request.auth.uid;

      allow create: if request.auth != null
        &amp;&amp; request.resource.data.ownerId == request.auth.uid
        &amp;&amp; request.resource.data.title is string;

      allow update, delete: if request.auth != null
        &amp;&amp; resource.data.ownerId == request.auth.uid;
    }
  }
}</code></pre><p>Never ship the open test rules that allow all reads and writes. Test rules with the emulator suite before deploying with <code>firebase deploy --only firestore:rules,storage</code>.</p><h2>15. Local Emulator Suite</h2><pre><code>firebase init emulators
firebase emulators:start</code></pre><pre><code>if (kDebugMode) {
  await FirebaseAuth.instance.useAuthEmulator('localhost', 9099);
  FirebaseFirestore.instance.useFirestoreEmulator('localhost', 8080);
  FirebaseFunctions.instance.useFunctionsEmulator('localhost', 5001);
  await FirebaseStorage.instance.useStorageEmulator('localhost', 9199);
}</code></pre><p>Emulators run auth, Firestore, functions, storage, and rules locally: no quota cost, no risk to production data, and rules failures show up immediately. Android emulators reach the host machine at <code>10.0.2.2</code> instead of <code>localhost</code>.</p><h2>16. Deploy Flutter web to Firebase Hosting</h2><pre><code>flutter build web --release
firebase init hosting   # public directory: build/web, single-page app: yes
firebase deploy --only hosting</code></pre><h2>17. Structure the app around repositories</h2><p>Do not call <code>FirebaseFirestore.instance</code> from widgets. Put each service behind a small class that returns domain models and streams, then inject it with Provider, Riverpod, or get_it. The UI stays testable, query logic lives in one place, and swapping or mocking a backend does not touch the widget tree.</p><pre><code>class TaskRepository {
  TaskRepository(this._firestore);

  final FirebaseFirestore _firestore;

  Stream&lt;List&lt;Task&gt;&gt; watchTasks(String uid) =&gt; _firestore
      .collection('tasks')
      .where('ownerId', isEqualTo: uid)
      .orderBy('updatedAt', descending: true)
      .snapshots()
      .map((snapshot) =&gt;
          snapshot.docs.map(Task.fromFirestore).toList());
}</code></pre><h2>Setup checklist</h2><ul><li><code>flutterfire configure</code> has been run and <code>firebase_options.dart</code> is committed.</li><li><code>Firebase.initializeApp()</code> is awaited in <code>main()</code> after <code>ensureInitialized()</code>.</li><li>Each provider in use is enabled in the console and configured on every target platform.</li><li>Firestore and Storage rules deny by default and are covered by emulator tests.</li><li>Queries are filtered and limited; no unbounded collection listeners.</li><li>Listeners and controllers are cancelled in <code>dispose()</code>.</li><li>Crashlytics hooks are installed and verified with a release build.</li><li>App Check is enabled before the app is opened to the public.</li><li>Service-account keys stay on the server and are never bundled into the app.</li></ul><div class="doc__refs"><h2>Official references</h2><ul><li><a href="https://firebase.google.com/docs/flutter/setup" target="_blank" rel="noopener noreferrer">Add Firebase to your Flutter app</a></li><li><a href="https://firebase.flutter.dev/" target="_blank" rel="noopener noreferrer">FlutterFire documentation</a></li><li><a href="https://firebase.google.com/docs/auth/flutter/start" target="_blank" rel="noopener noreferrer">Firebase Authentication in Flutter</a></li><li><a href="https://firebase.google.com/docs/firestore/quickstart" target="_blank" rel="noopener noreferrer">Cloud Firestore</a></li><li><a href="https://firebase.google.com/docs/storage/flutter/start" target="_blank" rel="noopener noreferrer">Cloud Storage</a></li><li><a href="https://firebase.google.com/docs/functions/callable" target="_blank" rel="noopener noreferrer">Callable Cloud Functions</a></li><li><a href="https://firebase.google.com/docs/cloud-messaging/flutter/client" target="_blank" rel="noopener noreferrer">Cloud Messaging</a></li><li><a href="https://firebase.google.com/docs/rules" target="_blank" rel="noopener noreferrer">Security rules</a></li><li><a href="https://firebase.google.com/docs/emulator-suite" target="_blank" rel="noopener noreferrer">Local Emulator Suite</a></li></ul></div>`}
        />
      ),
      km: (
        <StaticDoc
          html={`<p class="doc__lede">Firebase ផ្តល់ backend ដល់កម្មវិធី Flutter ដោយមិនចាំបាច់ដំណើរការ server៖ authentication, databases, file storage, serverless functions, push notifications, analytics, crash reporting និង remote configuration។ FlutterFire plugins បើកមុខងារទាំងអស់នេះតាមរយៈ initialization តែមួយ និង Dart APIs ដែលដំណើរការលើ Android, iOS, macOS, Web និង Windows។</p><div class="doc__note">សេវាកម្មទាំងអស់ខាងក្រោមបន្ថែមតាមរបៀបដូចគ្នា៖ ដំឡើង plugin ដោយ <code>flutter pub add</code>, បើកសេវាកម្មនៅក្នុង Firebase console រួចហៅ singleton <code>.instance</code> របស់វា។ គួរបន្ថែមតែសេវាកម្មដែលកម្មវិធីប្រើពិតប្រាកដ ព្រោះ plugin នីមួយៗបង្កើន build size និងការកំណត់ platform។</div><h2>1. បង្កើត project និងភ្ជាប់វា</h2><p>ដំឡើងឧបករណ៍ command line ពីរនេះម្តង រួចរត់ <code>flutterfire configure</code> ពី root នៃ Flutter project។</p><pre><code>npm install -g firebase-tools
dart pub global activate flutterfire_cli

firebase login
flutterfire configure</code></pre><p>Command នេះនឹងសួរថាចង់ប្រើ Firebase project ណា និង platforms ណា រួចសរសេរ <code>lib/firebase_options.dart</code> និងទាញយក platform config files (<code>google-services.json</code> សម្រាប់ Android និង <code>GoogleService-Info.plist</code> សម្រាប់ Apple)។ រត់វាម្តងទៀតរាល់ពេលបន្ថែម platform ថ្មី ឬប្តូរ Firebase project។</p><div class="doc__note">គួរ commit <code>firebase_options.dart</code>។ វាមានតែ public client identifiers មិនមែន secrets ទេ។ ការគ្រប់គ្រង access ធ្វើឡើងដោយ security rules និង App Check មិនមែនដោយលាក់តម្លៃទាំងនេះឡើយ។</div><h2>2. ដំឡើង core plugin និង initialize</h2><pre><code>flutter pub add firebase_core</code></pre><pre><code>import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

import 'firebase_options.dart';

Future&lt;void&gt; main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  runApp(const MyApp());
}</code></pre><p>ត្រូវការ <code>WidgetsFlutterBinding.ensureInitialized()</code> ព្រោះ <code>Firebase.initializeApp()</code> ប្រើ platform channels មុន <code>runApp()</code>។ Initialize តែម្តងពេលចាប់ផ្តើម ព្រោះការហៅ Firebase API ផ្សេងមុននោះនឹងបង្កើត error។</p><h2>3. Authentication</h2><pre><code>flutter pub add firebase_auth</code></pre><p>ត្រូវបើក sign-in provider នីមួយៗនៅ <strong>Firebase console &rarr; Authentication &rarr; Sign-in method</strong> ជាមុនសិន។ Email/password និង anonymous មិនត្រូវការ native setup បន្ថែមទេ ចំណែក Google, Apple និង phone sign-in ត្រូវការការកំណត់ platform។</p><pre><code>final auth = FirebaseAuth.instance;

Future&lt;void&gt; signUp(String email, String password) async {
  try {
    await auth.createUserWithEmailAndPassword(
      email: email,
      password: password,
    );
  } on FirebaseAuthException catch (error) {
    // 'email-already-in-use', 'weak-password', 'invalid-email', ...
    throw AuthFailure(error.code);
  }
}

Future&lt;void&gt; signIn(String email, String password) =&gt;
    auth.signInWithEmailAndPassword(email: email, password: password);

Future&lt;void&gt; signOut() =&gt; auth.signOut();</code></pre><p>ត្រូវ catch <code>FirebaseAuthException</code> ជានិច្ច ហើយបំប្លែង <code>error.code</code> ទៅជាសារដែលអ្នកប្រើអាចដោះស្រាយបាន។ កុំបង្ហាញ exception ដើមទេ។</p><h3>ដំណើរការ UI តាម auth stream</h3><pre><code>class AuthGate extends StatelessWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context) {
    return StreamBuilder&lt;User?&gt;(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }
        return snapshot.data == null
            ? const SignInScreen()
            : const HomeScreen();
      },
    );
  }
}</code></pre><p><code>authStateChanges()</code> បញ្ចេញតម្លៃពេល sign in, sign out និងពេលបើកកម្មវិធីឡើងវិញ បន្ទាប់ពី session ដែលរក្សាទុកត្រូវបានស្តារ។ ប្រើវាជាប្រភពពិតតែមួយ ជំនួសការរក្សា boolean "logged in" ដោយខ្លួនឯង។ <code>idTokenChanges()</code> បញ្ចេញពេល token refresh ផងដែរ ហើយ <code>userChanges()</code> បន្ថែម profile updates។</p><h2>4. Cloud Firestore</h2><pre><code>flutter pub add cloud_firestore</code></pre><p>Firestore រក្សា documents បែប JSON នៅក្នុង collections ហើយផ្ញើ live updates ទៅ listeners។ ប្រើ converter ដើម្បីឱ្យផ្នែកផ្សេងទៀតនៃកម្មវិធីធ្វើការជាមួយ Dart objects មាន type ជំនួស raw maps។</p><pre><code>class Task {
  const Task({required this.id, required this.title, required this.done});

  final String id;
  final String title;
  final bool done;

  factory Task.fromFirestore(
    DocumentSnapshot&lt;Map&lt;String, dynamic&gt;&gt; doc,
  ) {
    final data = doc.data() ?? const &lt;String, dynamic&gt;{};
    return Task(
      id: doc.id,
      title: data['title'] as String? ?? '',
      done: data['done'] as bool? ?? false,
    );
  }

  Map&lt;String, dynamic&gt; toFirestore() =&gt; {
        'title': title,
        'done': done,
        'updatedAt': FieldValue.serverTimestamp(),
      };
}

final tasksRef = FirebaseFirestore.instance
    .collection('tasks')
    .withConverter&lt;Task&gt;(
      fromFirestore: (snapshot, _) =&gt; Task.fromFirestore(snapshot),
      toFirestore: (task, _) =&gt; task.toFirestore(),
    );</code></pre><h3>អាន list ផ្ទាល់</h3><pre><code>StreamBuilder&lt;QuerySnapshot&lt;Task&gt;&gt;(
  stream: tasksRef
      .where('ownerId', isEqualTo: uid)
      .orderBy('updatedAt', descending: true)
      .limit(50)
      .snapshots(),
  builder: (context, snapshot) {
    if (snapshot.hasError) return const ErrorView();
    if (!snapshot.hasData) {
      return const Center(child: CircularProgressIndicator());
    }
    final tasks = snapshot.data!.docs.map((doc) =&gt; doc.data()).toList();
    return ListView.builder(
      itemCount: tasks.length,
      itemBuilder: (context, index) =&gt; TaskTile(task: tasks[index]),
    );
  },
)</code></pre><h3>សរសេរ កែ និងលុប</h3><pre><code>await tasksRef.add(const Task(id: '', title: 'Read docs', done: false));
await tasksRef.doc(taskId).update({'done': true});
await tasksRef.doc(taskId).delete();

// សរសេរឆ្លងកាត់ documents ច្រើន បែបទាំងអស់ ឬគ្មានទាល់តែសោះ។
final batch = FirebaseFirestore.instance.batch();
for (final id in ids) {
  batch.update(tasksRef.doc(id), {'done': true});
}
await batch.commit();

// អានរួចសរសេរ ដែលត្រូវរក្សាភាពត្រឹមត្រូវពេលមានការប្រើព្រមគ្នា។
await FirebaseFirestore.instance.runTransaction((transaction) async {
  final snapshot = await transaction.get(counterRef);
  final current = (snapshot.data()?['count'] as int?) ?? 0;
  transaction.update(counterRef, {'count': current + 1});
});</code></pre><div class="doc__note">Firestore គិតថ្លៃតាម document read, write និង delete។ ត្រូវកំណត់ព្រំដែន query ដោយ <code>where</code>, <code>orderBy</code> និង <code>limit</code> ជានិច្ច ហើយកុំហៅ <code>.snapshots()</code> លើ collection ដែលគ្មានព្រំដែន។ Composite queries ត្រូវការ index ហើយសារ error នៅក្នុង console មាន link ផ្ទាល់សម្រាប់បង្កើតវា។</div><p>Offline persistence បើកតាម default លើ mobile ហើយអាចបើកសម្រាប់ web បាន។ បន្ទាប់មក reads ដំណើរការពី local cache ហើយ writes ត្រូវទុកជាជួររង់ចាំរហូតដល់ភ្ជាប់បណ្តាញឡើងវិញ ដូច្នេះ UI នៅតែដំណើរការដោយគ្មាន network។</p><h2>5. Realtime Database</h2><pre><code>flutter pub add firebase_database</code></pre><p>Realtime Database រក្សា JSON tree ធំមួយ ហើយសមសម្រាប់ការ update តូចៗញឹកញាប់ ដូចជា presence, live cursors ឬ typing indicator ក្នុង chat។ សម្រាប់ទិន្នន័យកម្មវិធីមានរចនាសម្ព័ន្ធ និងត្រូវ query គួរប្រើ Firestore វិញ។</p><pre><code>final ref = FirebaseDatabase.instance.ref('rooms/lobby/messages');

await ref.push().set({
  'text': text,
  'uid': uid,
  'sentAt': ServerValue.timestamp,
});

ref.onChildAdded.listen((event) {
  final data = event.snapshot.value as Map&lt;Object?, Object?&gt;;
  // ដោះស្រាយសារថ្មី
});</code></pre><h2>6. Cloud Storage</h2><pre><code>flutter pub add firebase_storage</code></pre><pre><code>Future&lt;String&gt; uploadAvatar(String uid, File file) async {
  final ref = FirebaseStorage.instance.ref('avatars/$uid.jpg');
  final task = ref.putFile(
    file,
    SettableMetadata(contentType: 'image/jpeg'),
  );

  task.snapshotEvents.listen((snapshot) {
    final progress = snapshot.bytesTransferred / snapshot.totalBytes;
    // កែ progress indicator
  });

  await task;
  return ref.getDownloadURL();
}</code></pre><p>រក្សា download URL ដែលបានមកនៅក្នុង Firestore ជាប់នឹង record ដែលវាជាកម្មសិទ្ធិ។ ការលុប document មិនលុប file ទេ ដូច្នេះត្រូវលុបទាំងពីរ ឬសម្អាត orphans ដោយ Cloud Function ដែល trigger ពេលលុប។</p><h2>7. Cloud Functions</h2><pre><code>flutter pub add cloud_functions</code></pre><p>Callable functions រត់កូដ server ដែលទុកចិត្តបាន៖ payment logic, admin operations, third-party API keys និងអ្វីៗដែល client មិនត្រូវកាន់។ Auth token របស់អ្នកហៅត្រូវបានផ្ទៀងផ្ទាត់ដោយស្វ័យប្រវត្តិ។</p><pre><code>final callable =
    FirebaseFunctions.instanceFor(region: 'asia-southeast1')
        .httpsCallable('createOrder');

try {
  final result = await callable.call&lt;Map&lt;String, dynamic&gt;&gt;({
    'itemId': itemId,
    'quantity': 2,
  });
  final orderId = result.data['orderId'] as String;
} on FirebaseFunctionsException catch (error) {
  // error.code, error.message, error.details
}</code></pre><p>ត្រូវប្រើ region ដូចនឹង region ដែល function ត្រូវបាន deploy បើមិនដូច្នេះទេ ការហៅនឹងបរាជ័យជាមួយ not-found error។</p><h2>8. Cloud Messaging (push notifications)</h2><pre><code>flutter pub add firebase_messaging</code></pre><pre><code>@pragma('vm:entry-point')
Future&lt;void&gt; _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  // រក្សា handler នេះឱ្យខ្លី ព្រោះវារត់ក្នុង isolate ដាច់ដោយឡែក។
}

Future&lt;void&gt; setUpMessaging() async {
  final messaging = FirebaseMessaging.instance;

  await messaging.requestPermission(alert: true, badge: true, sound: true);

  final token = await messaging.getToken();
  // រក្សា token នៅលើ user document ដើម្បីឱ្យ server ផ្ញើទៅឧបករណ៍នេះបាន។

  FirebaseMessaging.onBackgroundMessage(
    _firebaseMessagingBackgroundHandler,
  );

  FirebaseMessaging.onMessage.listen((message) {
    // កម្មវិធីនៅ foreground៖ បង្ហាញ in-app banner ផ្ទាល់ខ្លួន។
  });

  FirebaseMessaging.onMessageOpenedApp.listen((message) {
    // អ្នកប្រើចុច notification៖ navigate ទៅ screen គោលដៅ។
  });
}</code></pre><p>Background handler ត្រូវតែជា top-level ឬ static function ដែលមាន annotation <code>@pragma('vm:entry-point')</code>។ លើ Apple platforms ត្រូវ upload APNs key នៅក្នុង Firebase console និងបើក capabilities Push Notifications និង Background Modes ចំណែក Android 13 ឡើងទៅត្រូវការ runtime notification permission។ សារ foreground មិនត្រូវបានបង្ហាញដោយស្វ័យប្រវត្តិទេ ដូច្នេះប្រើ FCM ជាមួយ <code>flutter_local_notifications</code> ប្រសិនបើចង់បង្ហាញ system notification ខណៈកម្មវិធីបើក។</p><h2>9. Analytics</h2><pre><code>flutter pub add firebase_analytics</code></pre><pre><code>final analytics = FirebaseAnalytics.instance;

MaterialApp(
  navigatorObservers: [
    FirebaseAnalyticsObserver(analytics: analytics),
  ],
  home: const AuthGate(),
);

await analytics.logEvent(
  name: 'lesson_complete',
  parameters: {'lesson_id': lessonId, 'seconds': elapsed},
);
await analytics.setUserProperty(name: 'plan', value: 'pro');</code></pre><p><code>FirebaseAnalyticsObserver</code> log screen views ដោយស្វ័យប្រវត្តិតាមឈ្មោះ route ដូច្នេះត្រូវដាក់ឈ្មោះឱ្យ route គ្រប់មួយ។ តម្លៃ parameter ត្រូវតែជា <code>String</code> ឬ <code>num</code>។ Events អាចត្រូវការពេលច្រើនម៉ោងទើបបង្ហាញក្នុងរបាយការណ៍ ដូច្នេះប្រើ DebugView ពេលអភិវឌ្ឍ។</p><h2>10. Crashlytics</h2><pre><code>flutter pub add firebase_crashlytics</code></pre><pre><code>Future&lt;void&gt; main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );

  FlutterError.onError =
      FirebaseCrashlytics.instance.recordFlutterFatalError;

  PlatformDispatcher.instance.onError = (error, stack) {
    FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
    return true;
  };

  runApp(const MyApp());
}</code></pre><p>Hook ទីមួយចាប់ errors ដែលកើតក្នុង Flutter framework ចំណែក hook ទីពីរចាប់ asynchronous errors ដែលមិនបាន catch។ បន្ថែម breadcrumbs ដោយ <code>FirebaseCrashlytics.instance.log('...')</code> និងតម្លៃ <code>setCustomKey</code> ដើម្បីឱ្យរបាយការណ៍អាចវិភាគបាន។ Crashes ពី debug builds ជាទូទៅមិន upload ទេ ដូច្នេះត្រូវផ្ទៀងផ្ទាត់ជាមួយ release build។</p><h2>11. Performance Monitoring</h2><pre><code>flutter pub add firebase_performance</code></pre><pre><code>final trace = FirebasePerformance.instance.newTrace('load_dashboard');
await trace.start();
final data = await repository.loadDashboard();
trace.setMetric('items', data.length);
await trace.stop();</code></pre><p>App start, screen rendering និង HTTP requests ត្រូវបានវាស់ដោយស្វ័យប្រវត្តិ។ បន្ថែម custom traces ជុំវិញប្រតិបត្តិការដែលអ្នកប្រើពិតជារង់ចាំ។</p><h2>12. Remote Config</h2><pre><code>flutter pub add firebase_remote_config</code></pre><pre><code>final remoteConfig = FirebaseRemoteConfig.instance;

await remoteConfig.setDefaults(const {
  'welcome_message': 'Welcome',
  'new_checkout_enabled': false,
});

await remoteConfig.setConfigSettings(RemoteConfigSettings(
  fetchTimeout: const Duration(seconds: 30),
  minimumFetchInterval: const Duration(hours: 1),
));

await remoteConfig.fetchAndActivate();

final enabled = remoteConfig.getBool('new_checkout_enabled');</code></pre><p>Defaults ត្រូវគ្របដណ្តប់គ្រប់ key ដើម្បីឱ្យកម្មវិធីដំណើរការត្រឹមត្រូវពេលបើកលើកដំបូង និងពេល offline។ រក្សា <code>minimumFetchInterval</code> ឱ្យវែងក្នុង release builds ហើយបន្ថយវាតែពេលអភិវឌ្ឍ បើមិនដូច្នេះទេ fetches នឹងត្រូវ throttle។</p><h2>13. App Check</h2><pre><code>flutter pub add firebase_app_check</code></pre><pre><code>await FirebaseAppCheck.instance.activate(
  androidProvider: AndroidProvider.playIntegrity,
  appleProvider: AppleProvider.appAttest,
  webProvider: ReCaptchaV3Provider('your-recaptcha-site-key'),
);</code></pre><p>App Check ផ្ទៀងផ្ទាត់ថា requests មកពីកម្មវិធីពិតរបស់អ្នក មុន Firestore, Storage និង Functions ទទួលយក។ ចុះឈ្មោះ debug tokens សម្រាប់ emulators និង CI ហើយដំណើរការ App Check ក្នុង monitoring mode ជាមុន ដើម្បីកុំឱ្យអ្នកប្រើពិតត្រូវបានទប់ស្កាត់ដោយការកំណត់ខុស។</p><h2>14. Security rules គឺជាការគ្រប់គ្រង access ពិតប្រាកដ</h2><p>កូដ client អាចត្រូវបានពិនិត្យ និងកែប្រែ ដូច្នេះរាល់ការដាក់កម្រិតត្រូវតែមាននៅក្នុង rules។ សរសេរវាព្រមជាមួយ feature មិនមែនក្រោយពេលរួចរាល់ទេ។</p><pre><code>rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      allow read: if request.auth != null
        &amp;&amp; resource.data.ownerId == request.auth.uid;

      allow create: if request.auth != null
        &amp;&amp; request.resource.data.ownerId == request.auth.uid
        &amp;&amp; request.resource.data.title is string;

      allow update, delete: if request.auth != null
        &amp;&amp; resource.data.ownerId == request.auth.uid;
    }
  }
}</code></pre><p>កុំដាក់ចេញ test rules បើកចំហដែលអនុញ្ញាតឱ្យ read និង write ទាំងអស់។ សាកល្បង rules ជាមួយ emulator suite មុន deploy ដោយ <code>firebase deploy --only firestore:rules,storage</code>។</p><h2>15. Local Emulator Suite</h2><pre><code>firebase init emulators
firebase emulators:start</code></pre><pre><code>if (kDebugMode) {
  await FirebaseAuth.instance.useAuthEmulator('localhost', 9099);
  FirebaseFirestore.instance.useFirestoreEmulator('localhost', 8080);
  FirebaseFunctions.instance.useFunctionsEmulator('localhost', 5001);
  await FirebaseStorage.instance.useStorageEmulator('localhost', 9199);
}</code></pre><p>Emulators ដំណើរការ auth, Firestore, functions, storage និង rules នៅមូលដ្ឋាន៖ គ្មានការចំណាយ quota គ្មានហានិភ័យលើទិន្នន័យ production ហើយ rules failures បង្ហាញភ្លាមៗ។ Android emulator ភ្ជាប់ទៅម៉ាស៊ីន host តាម <code>10.0.2.2</code> ជំនួស <code>localhost</code>។</p><h2>16. Deploy Flutter web ទៅ Firebase Hosting</h2><pre><code>flutter build web --release
firebase init hosting   # public directory: build/web, single-page app: yes
firebase deploy --only hosting</code></pre><h2>17. រៀបចំកម្មវិធីតាម repositories</h2><p>កុំហៅ <code>FirebaseFirestore.instance</code> ពី widgets។ ដាក់សេវាកម្មនីមួយៗនៅក្រោយ class តូចមួយដែល return domain models និង streams រួច inject វាដោយ Provider, Riverpod ឬ get_it។ UI នៅតែអាច test បាន query logic នៅកន្លែងតែមួយ ហើយការប្តូរ ឬ mock backend មិនប៉ះ widget tree ឡើយ។</p><pre><code>class TaskRepository {
  TaskRepository(this._firestore);

  final FirebaseFirestore _firestore;

  Stream&lt;List&lt;Task&gt;&gt; watchTasks(String uid) =&gt; _firestore
      .collection('tasks')
      .where('ownerId', isEqualTo: uid)
      .orderBy('updatedAt', descending: true)
      .snapshots()
      .map((snapshot) =&gt;
          snapshot.docs.map(Task.fromFirestore).toList());
}</code></pre><h2>បញ្ជីពិនិត្យការកំណត់</h2><ul><li>បានរត់ <code>flutterfire configure</code> ហើយ <code>firebase_options.dart</code> ត្រូវបាន commit។</li><li><code>Firebase.initializeApp()</code> ត្រូវបាន await ក្នុង <code>main()</code> បន្ទាប់ពី <code>ensureInitialized()</code>។</li><li>Provider នីមួយៗដែលប្រើ ត្រូវបានបើកក្នុង console និងកំណត់លើគ្រប់ platform គោលដៅ។</li><li>Rules របស់ Firestore និង Storage បដិសេធតាម default និងមាន emulator tests គ្របដណ្តប់។</li><li>Queries មាន filter និង limit គ្មាន listener លើ collection ដែលគ្មានព្រំដែន។</li><li>Listeners និង controllers ត្រូវបាន cancel ក្នុង <code>dispose()</code>។</li><li>Crashlytics hooks ត្រូវបានដំឡើង និងផ្ទៀងផ្ទាត់ជាមួយ release build។</li><li>App Check ត្រូវបានបើក មុនកម្មវិធីបើកជាសាធារណៈ។</li><li>Service-account keys ត្រូវនៅលើ server ហើយមិនត្រូវដាក់បញ្ចូលក្នុងកម្មវិធីឡើយ។</li></ul><div class="doc__refs"><h2>ឯកសារយោងផ្លូវការ</h2><ul><li><a href="https://firebase.google.com/docs/flutter/setup" target="_blank" rel="noopener noreferrer">Add Firebase to your Flutter app</a></li><li><a href="https://firebase.flutter.dev/" target="_blank" rel="noopener noreferrer">FlutterFire documentation</a></li><li><a href="https://firebase.google.com/docs/auth/flutter/start" target="_blank" rel="noopener noreferrer">Firebase Authentication ក្នុង Flutter</a></li><li><a href="https://firebase.google.com/docs/firestore/quickstart" target="_blank" rel="noopener noreferrer">Cloud Firestore</a></li><li><a href="https://firebase.google.com/docs/storage/flutter/start" target="_blank" rel="noopener noreferrer">Cloud Storage</a></li><li><a href="https://firebase.google.com/docs/functions/callable" target="_blank" rel="noopener noreferrer">Callable Cloud Functions</a></li><li><a href="https://firebase.google.com/docs/cloud-messaging/flutter/client" target="_blank" rel="noopener noreferrer">Cloud Messaging</a></li><li><a href="https://firebase.google.com/docs/rules" target="_blank" rel="noopener noreferrer">Security rules</a></li><li><a href="https://firebase.google.com/docs/emulator-suite" target="_blank" rel="noopener noreferrer">Local Emulator Suite</a></li></ul></div>`}
        />
      ),
    },
  },
  {
    id: 'doc-22',
    slug: 'firebase-cli-reference',
    title: {
      en: 'Firebase CLI Reference',
      km: 'ឯកសារយោង Firebase CLI',
    },
    categoryId: 'development-tools',
    body: {
      en: (
        <StaticDoc
          html={`<p class="doc__lede">The Firebase CLI (<code>firebase-tools</code>) is the single command line entry point to every Firebase product: it creates and links projects, generates config, runs the local emulators, and deploys hosting, security rules, indexes, functions, extensions, and Remote Config templates. Everything the Firebase console does by hand, the CLI does reproducibly from a terminal or a CI job.</p><div class="doc__note">Two rules keep CLI work safe. Always know which project you are pointed at &mdash; run <code>firebase use</code> before anything destructive &mdash; and always narrow a deploy with <code>--only</code> so an unrelated part of the project is never overwritten.</div><h2>1. Install and update</h2><pre><code>npm install -g firebase-tools
firebase --version</code></pre><p>This is the usual install and requires an active Node.js LTS release. On a machine without Node, use the standalone binary instead:</p><pre><code>curl -sL https://firebase.tools | bash</code></pre><p>The CLI changes often, and deploy errors are frequently just an old version. Update before debugging anything:</p><pre><code>npm install -g firebase-tools@latest</code></pre><h2>2. Sign in</h2><pre><code>firebase login
firebase login:list
firebase login --reauth
firebase logout</code></pre><p><code>firebase login</code> opens a browser and stores the credential for every project on the machine. <code>login:list</code> shows which accounts are signed in, which is the first thing to check when a command returns a permission error. Use <code>--reauth</code> after changing password or two factor settings.</p><pre><code>firebase login --no-localhost</code></pre><p>Use <code>--no-localhost</code> from an SSH session, a container, or a Codespace, where the CLI cannot open a browser on the same machine: it prints a URL to paste elsewhere and accepts the code back.</p><h2>3. Projects and aliases</h2><pre><code>firebase projects:list
firebase use --add
firebase use staging
firebase use
firebase use --clear</code></pre><p><code>firebase use --add</code> picks a project and gives it a local alias, saved in <code>.firebaserc</code> at the repository root. Commit that file so every developer resolves the same names.</p><pre><code>{
  "projects": {
    "default": "my-app-dev",
    "staging": "my-app-staging",
    "production": "my-app-prod"
  }
}</code></pre><p>The active alias applies to every command in that directory. For one-off commands, or always in CI, pass the target explicitly instead of relying on state:</p><pre><code>firebase deploy --only hosting --project production</code></pre><h2>4. Initialize a project</h2><pre><code>firebase init</code></pre><p>Run this from the repository root. The prompt asks which products to set up, writes <code>firebase.json</code> and <code>.firebaserc</code>, and creates the rules, index, and functions files for the products chosen. Pass the products directly to skip the checklist:</p><pre><code>firebase init hosting
firebase init firestore functions emulators</code></pre><p><code>firebase.json</code> is the deploy manifest. Every later command reads it:</p><pre><code>{
  "hosting": {
    "public": "build/web",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "storage": { "rules": "storage.rules" },
  "functions": [{ "source": "functions", "codebase": "default" }],
  "emulators": {
    "auth": { "port": 9099 },
    "firestore": { "port": 8080 },
    "functions": { "port": 5001 },
    "ui": { "enabled": true }
  }
}</code></pre><h2>5. Deploy</h2><pre><code>firebase deploy</code></pre><p>A bare <code>firebase deploy</code> pushes every product configured in <code>firebase.json</code>. That is rarely what you want, because it can delete Cloud Functions that are deployed but missing from the current source tree. Scope it:</p><pre><code>firebase deploy --only hosting
firebase deploy --only firestore:rules,firestore:indexes
firebase deploy --only functions:api,functions:onUserCreate
firebase deploy --except functions
firebase deploy -m "Release 2.4.0" --project production</code></pre><p><code>--only</code> accepts products (<code>hosting</code>, <code>firestore</code>, <code>storage</code>, <code>functions</code>, <code>remoteconfig</code>, <code>extensions</code>), sub-targets such as <code>firestore:rules</code>, and individual function names. <code>-m</code> attaches a message visible in the console release history.</p><h2>6. Hosting</h2><pre><code>firebase deploy --only hosting
firebase hosting:channel:deploy preview --expires 7d
firebase hosting:channel:list
firebase hosting:channel:delete preview</code></pre><p>Preview channels publish the same build to a temporary URL without touching production, which makes them the right way to review a change. They expire automatically; <code>--expires</code> accepts values such as <code>2h</code>, <code>7d</code>, or <code>30d</code>, up to the 30 day maximum.</p><h3>Multiple sites in one project</h3><pre><code>firebase hosting:sites:list
firebase hosting:sites:create marketing-site
firebase target:apply hosting marketing marketing-site
firebase deploy --only hosting:marketing</code></pre><p>A deploy target is a stable name in <code>firebase.json</code> that maps to a real site id, so the config does not have to change when sites are renamed or added. Targets are stored in <code>.firebaserc</code>.</p><pre><code>firebase hosting:disable</code></pre><p><code>hosting:disable</code> stops serving the current content and returns a 404 page. Use it to take a site down without deleting the project.</p><h2>7. Cloud Firestore</h2><pre><code>firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase firestore:indexes &gt; firestore.indexes.json
firebase firestore:databases:list</code></pre><p>Rules and indexes live in version control and deploy like code. When the client logs a "requires an index" error, the message contains a console link; after creating the index there, run <code>firestore:indexes</code> to write the definition back into the repository so the next environment gets it too.</p><pre><code>firebase firestore:delete tasks --recursive
firebase firestore:delete --all-collections</code></pre><div class="doc__note">Both delete commands are permanent and there is no undo. Confirm the active project with <code>firebase use</code> first, and prefer running them against the emulator or a throwaway project. <code>--force</code> skips the confirmation prompt and should only appear in scripts you have already tested.</div><h2>8. Realtime Database</h2><pre><code>firebase database:get /users --pretty
firebase database:get /users --limit-to-first 10
firebase database:set /config config.json
firebase database:update /users/uid patch.json
firebase database:push /logs entry.json
firebase database:remove /temp
firebase database:instances:list
firebase database:profile -o profile.json</code></pre><p><code>database:set</code> replaces the whole path, <code>database:update</code> merges only the keys in the file, and <code>database:push</code> appends under a generated key. <code>database:profile</code> records live operations for a period and reports which paths cost the most, which is how you find an unindexed query.</p><h2>9. Cloud Storage</h2><pre><code>firebase deploy --only storage</code></pre><p>Storage has no data commands in the CLI; it deploys the rules file named under <code>"storage"</code> in <code>firebase.json</code>. Manage the objects themselves with <code>gsutil</code> or the Google Cloud CLI.</p><h2>10. Cloud Functions</h2><pre><code>firebase deploy --only functions
firebase deploy --only functions:api
firebase functions:list
firebase functions:log
firebase functions:log --only api --lines 100
firebase functions:delete api --region us-central1</code></pre><p>Deploying a single function by name is much faster and avoids touching unrelated ones. <code>functions:delete</code> is the way to remove a function that no longer exists in source without running a full deploy.</p><h3>Secrets</h3><pre><code>firebase functions:secrets:set STRIPE_KEY
firebase functions:secrets:access STRIPE_KEY
firebase functions:secrets:destroy STRIPE_KEY
firebase functions:secrets:prune</code></pre><p>Secrets are stored in Google Secret Manager and bound to a function at deploy time. Non-secret configuration belongs in a <code>.env</code> file next to the functions source. The old <code>functions:config:set</code> mechanism is legacy first-generation tooling; new code should not use it.</p><h2>11. Local Emulator Suite</h2><pre><code>firebase init emulators
firebase emulators:start
firebase emulators:start --only auth,firestore,functions</code></pre><p>The emulators run auth, Firestore, Realtime Database, functions, storage, hosting, and rules evaluation on your machine, with a web UI on port 4000. No quota is consumed and production data is never at risk.</p><pre><code>firebase emulators:start --import ./seed --export-on-exit ./seed
firebase emulators:export ./seed</code></pre><p><code>--import</code> together with <code>--export-on-exit</code> gives a persistent local dataset across restarts, so you are not re-creating test accounts every morning.</p><pre><code>firebase emulators:exec "npm test"
firebase emulators:exec --only firestore "npm run test:rules"</code></pre><p><code>emulators:exec</code> starts the emulators, runs the command, shuts everything down, and exits with the command's status code. This is the form to use in CI.</p><h2>12. App Distribution</h2><pre><code>firebase appdistribution:distribute build/app/outputs/flutter-apk/app-release.apk --app 1:1234567890:android:abc123 --groups "qa,designers" --release-notes "Fixes login crash"
firebase appdistribution:testers:add tester@example.com
firebase appdistribution:testers:list</code></pre><p>Find the <code>--app</code> value in the console under Project settings, or with <code>firebase apps:list</code>. Use <code>--release-notes-file</code> instead of <code>--release-notes</code> when the notes are generated from a changelog.</p><h2>13. Crashlytics</h2><pre><code>firebase crashlytics:symbols:upload --app=1:1234567890:ios:abc123 path/to/dSYMs</code></pre><p>The Gradle and Xcode build integrations upload symbols automatically. Reach for this command when a release was built outside the normal pipeline and stack traces come back unsymbolicated.</p><h2>14. Remote Config</h2><pre><code>firebase remoteconfig:get -o remoteconfig.template.json
firebase remoteconfig:versions:list --limit 5
firebase remoteconfig:rollback --version-number 42
firebase deploy --only remoteconfig</code></pre><p>Exporting the template into the repository makes config changes reviewable in a pull request instead of being edited live in the console. <code>remoteconfig:rollback</code> is the fastest recovery when a bad flag reaches users.</p><h2>15. Extensions</h2><pre><code>firebase ext:list
firebase ext:install firebase/firestore-send-email
firebase ext:configure firestore-send-email
firebase ext:update firestore-send-email
firebase ext:uninstall firestore-send-email
firebase ext:export
firebase deploy --only extensions</code></pre><p><code>ext:export</code> writes already-installed extensions and their parameters into the local manifest, which brings a project that was configured through the console back under version control.</p><h2>16. Apps and SDK config</h2><pre><code>firebase apps:list
firebase apps:create ANDROID "My App Android" --package-name com.example.app
firebase apps:sdkconfig WEB 1:1234567890:web:abc123
firebase apps:android:sha:list 1:1234567890:android:abc123
firebase apps:android:sha:create 1:1234567890:android:abc123 AA:BB:CC:DD</code></pre><p><code>apps:sdkconfig</code> prints the config an SDK needs, which is how you regenerate <code>google-services.json</code> or the web config without opening the console. Android SHA fingerprints must be registered before Google sign-in, phone auth, or Dynamic Links will work on a given build.</p><h2>17. CI and automation</h2><p>Authenticate CI with a service account, not a personal login:</p><pre><code>export GOOGLE_APPLICATION_CREDENTIALS=/secure/service-account.json
firebase deploy --only hosting --project production --non-interactive</code></pre><p>The older <code>firebase login:ci</code> flow that produces a <code>FIREBASE_TOKEN</code> still runs, but it is deprecated and ties deploys to one person's account. For GitHub repositories, the CLI can generate the workflow for you:</p><pre><code>firebase init hosting:github</code></pre><p>That sets up a service account secret, deploys a preview channel on every pull request, and deploys to live on merge.</p><h2>18. Flags worth knowing</h2><ul><li><code>--project &lt;id|alias&gt;</code> &mdash; target one project for this command, ignoring the active alias.</li><li><code>--only</code> / <code>--except</code> &mdash; narrow or exclude products, sub-targets, and function names.</li><li><code>--non-interactive</code> &mdash; fail instead of prompting; required in CI.</li><li><code>--force</code> &mdash; accept destructive confirmations automatically.</li><li><code>--json</code> &mdash; machine-readable output for scripts.</li><li><code>--debug</code> &mdash; verbose logging plus a <code>firebase-debug.log</code> file.</li><li><code>--config &lt;path&gt;</code> &mdash; use a <code>firebase.json</code> outside the current directory.</li><li><code>firebase help &lt;command&gt;</code> &mdash; the full flag list for any command.</li></ul><h2>19. Troubleshooting</h2><ul><li><strong>Permission denied or HTTP 403.</strong> Check <code>firebase login:list</code> and <code>firebase use</code>; you are usually on the wrong account or the wrong project, or the account lacks the IAM role for that product.</li><li><strong>A deploy removed functions.</strong> A full <code>firebase deploy</code> deletes deployed functions that are missing from source. Always deploy functions with <code>--only functions:name</code>.</li><li><strong>Functions deploy fails immediately.</strong> Confirm the <code>engines.node</code> version in <code>functions/package.json</code> is a runtime Firebase still supports, and that the project is on the Blaze plan if the code makes outbound network calls.</li><li><strong>Emulator port already in use.</strong> Change the port in the <code>emulators</code> block of <code>firebase.json</code> rather than killing processes blindly.</li><li><strong>Android emulator cannot reach the local suite.</strong> Use <code>10.0.2.2</code> instead of <code>localhost</code> from inside the emulator.</li><li><strong>Unexplained failure.</strong> Re-run with <code>--debug</code> and read <code>firebase-debug.log</code>, then update the CLI before investigating further.</li></ul><h2>Checklist</h2><ul><li><code>firebase --version</code> is current before debugging a deploy.</li><li><code>.firebaserc</code> is committed and its aliases match the real environments.</li><li>Every deploy in a script or CI job passes <code>--project</code> and <code>--only</code>.</li><li>Rules and indexes are deployed from version control, never edited in the console.</li><li>Destructive commands were tried against the emulator or a dev project first.</li><li>CI authenticates with a service account, not <code>FIREBASE_TOKEN</code>.</li><li>Secrets go through <code>functions:secrets:set</code>, not source files.</li><li>Tests run under <code>firebase emulators:exec</code> so they never touch production.</li></ul><div class="doc__refs"><h2>Official references</h2><ul><li><a href="https://firebase.google.com/docs/cli" target="_blank" rel="noopener noreferrer">Firebase CLI reference</a></li><li><a href="https://firebase.google.com/docs/cli#command_reference" target="_blank" rel="noopener noreferrer">Full command list</a></li><li><a href="https://firebase.google.com/docs/hosting/full-config" target="_blank" rel="noopener noreferrer">Configure Hosting behaviour</a></li><li><a href="https://firebase.google.com/docs/hosting/test-preview-deploy" target="_blank" rel="noopener noreferrer">Hosting preview channels</a></li><li><a href="https://firebase.google.com/docs/emulator-suite" target="_blank" rel="noopener noreferrer">Local Emulator Suite</a></li><li><a href="https://firebase.google.com/docs/functions/config-env" target="_blank" rel="noopener noreferrer">Functions environment and secrets</a></li><li><a href="https://firebase.google.com/docs/rules/manage-deploy" target="_blank" rel="noopener noreferrer">Deploy security rules</a></li><li><a href="https://firebase.google.com/docs/app-distribution" target="_blank" rel="noopener noreferrer">App Distribution</a></li><li><a href="https://github.com/firebase/firebase-tools" target="_blank" rel="noopener noreferrer">firebase-tools on GitHub</a></li></ul></div>`}
        />
      ),
      km: (
        <StaticDoc
          html={`<p class="doc__lede">Firebase CLI (<code>firebase-tools</code>) គឺជាច្រកចូលតែមួយតាម command line ទៅកាន់គ្រប់ផលិតផលរបស់ Firebase៖ វាបង្កើត និងភ្ជាប់ projects បង្កើត config ដំណើរការ emulators នៅមូលដ្ឋាន និង deploy hosting, security rules, indexes, functions, extensions និង Remote Config templates។ អ្វីដែល Firebase console ធ្វើដោយដៃ CLI អាចធ្វើវាឡើងវិញបានពី terminal ឬពី CI job។</p><div class="doc__note">មានច្បាប់ពីរដែលធ្វើឱ្យការប្រើ CLI មានសុវត្ថិភាព។ ត្រូវដឹងជានិច្ចថាអ្នកកំពុងតម្រង់ទៅ project ណា &mdash; រត់ <code>firebase use</code> មុនធ្វើអ្វីដែលបំផ្លាញទិន្នន័យ &mdash; ហើយត្រូវកំណត់វិសាលភាព deploy ដោយ <code>--only</code> ជានិច្ច ដើម្បីកុំឱ្យផ្នែកផ្សេងនៃ project ត្រូវសរសេរជាន់លើ។</div><h2>1. ដំឡើង និងធ្វើបច្ចុប្បន្នភាព</h2><pre><code>npm install -g firebase-tools
firebase --version</code></pre><p>នេះជាវិធីដំឡើងធម្មតា ហើយវាត្រូវការ Node.js LTS ដែលនៅដំណើរការ។ បើម៉ាស៊ីនគ្មាន Node ប្រើ binary ឈរតែឯងជំនួស៖</p><pre><code>curl -sL https://firebase.tools | bash</code></pre><p>CLI ផ្លាស់ប្តូរញឹកញាប់ ហើយកំហុស deploy ជាច្រើនគ្រាន់តែមកពី version ចាស់។ ធ្វើបច្ចុប្បន្នភាពមុននឹងចាប់ផ្តើមរកមូលហេតុ៖</p><pre><code>npm install -g firebase-tools@latest</code></pre><h2>2. ចូលគណនី</h2><pre><code>firebase login
firebase login:list
firebase login --reauth
firebase logout</code></pre><p><code>firebase login</code> បើក browser ហើយរក្សាទុក credential សម្រាប់គ្រប់ project លើម៉ាស៊ីននោះ។ <code>login:list</code> បង្ហាញគណនីណាដែលបានចូល ដែលជារឿងដំបូងត្រូវពិនិត្យពេល command ត្រឡប់កំហុសសិទ្ធិ។ ប្រើ <code>--reauth</code> បន្ទាប់ពីប្តូរពាក្យសម្ងាត់ ឬការកំណត់ two factor។</p><pre><code>firebase login --no-localhost</code></pre><p>ប្រើ <code>--no-localhost</code> ពី SSH session, container ឬ Codespace ដែល CLI មិនអាចបើក browser លើម៉ាស៊ីនតែមួយបាន៖ វាបោះពុម្ព URL ឱ្យអ្នកបើកកន្លែងផ្សេង រួចទទួលយកកូដត្រឡប់មកវិញ។</p><h2>3. Projects និង aliases</h2><pre><code>firebase projects:list
firebase use --add
firebase use staging
firebase use
firebase use --clear</code></pre><p><code>firebase use --add</code> ជ្រើសរើស project មួយ ហើយដាក់ alias មូលដ្ឋានឱ្យវា ដែលរក្សាទុកក្នុង <code>.firebaserc</code> នៅ root នៃ repository។ Commit ឯកសារនោះ ដើម្បីឱ្យអ្នកអភិវឌ្ឍន៍គ្រប់គ្នាប្រើឈ្មោះដូចគ្នា។</p><pre><code>{
  "projects": {
    "default": "my-app-dev",
    "staging": "my-app-staging",
    "production": "my-app-prod"
  }
}</code></pre><p>Alias ដែលកំពុងសកម្មអនុវត្តលើគ្រប់ command ក្នុង directory នោះ។ សម្រាប់ command តែម្តង ឬជានិច្ចក្នុង CI ត្រូវបញ្ជាក់គោលដៅដោយផ្ទាល់ ជាជាងពឹងលើ state៖</p><pre><code>firebase deploy --only hosting --project production</code></pre><h2>4. ចាប់ផ្តើម project</h2><pre><code>firebase init</code></pre><p>រត់វាពី root នៃ repository។ ការសួរនឹងសួរថាត្រូវរៀបចំផលិតផលណាខ្លះ រួចសរសេរ <code>firebase.json</code> និង <code>.firebaserc</code> ព្រមទាំងបង្កើតឯកសារ rules, indexes និង functions សម្រាប់ផលិតផលដែលបានជ្រើស។ បញ្ជាក់ផលិតផលដោយផ្ទាល់ដើម្បីរំលងបញ្ជីសួរ៖</p><pre><code>firebase init hosting
firebase init firestore functions emulators</code></pre><p><code>firebase.json</code> គឺជា manifest សម្រាប់ deploy។ គ្រប់ command ក្រោយៗអានវា៖</p><pre><code>{
  "hosting": {
    "public": "build/web",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "storage": { "rules": "storage.rules" },
  "functions": [{ "source": "functions", "codebase": "default" }],
  "emulators": {
    "auth": { "port": 9099 },
    "firestore": { "port": 8080 },
    "functions": { "port": 5001 },
    "ui": { "enabled": true }
  }
}</code></pre><h2>5. Deploy</h2><pre><code>firebase deploy</code></pre><p><code>firebase deploy</code> ទទេនឹងរុញគ្រប់ផលិតផលដែលបានកំណត់ក្នុង <code>firebase.json</code>។ ជាទូទៅនោះមិនមែនជាអ្វីដែលអ្នកចង់បានទេ ព្រោះវាអាចលុប Cloud Functions ដែល deploy រួច តែមិនមានក្នុង source ពេលនេះ។ កំណត់វិសាលភាពវិញ៖</p><pre><code>firebase deploy --only hosting
firebase deploy --only firestore:rules,firestore:indexes
firebase deploy --only functions:api,functions:onUserCreate
firebase deploy --except functions
firebase deploy -m "Release 2.4.0" --project production</code></pre><p><code>--only</code> ទទួលយកផលិតផល (<code>hosting</code>, <code>firestore</code>, <code>storage</code>, <code>functions</code>, <code>remoteconfig</code>, <code>extensions</code>) sub-targets ដូចជា <code>firestore:rules</code> និងឈ្មោះ function នីមួយៗ។ <code>-m</code> ភ្ជាប់សារដែលមើលឃើញក្នុងប្រវត្តិ release នៅក្នុង console។</p><h2>6. Hosting</h2><pre><code>firebase deploy --only hosting
firebase hosting:channel:deploy preview --expires 7d
firebase hosting:channel:list
firebase hosting:channel:delete preview</code></pre><p>Preview channels បោះពុម្ព build ដដែលទៅ URL បណ្តោះអាសន្នដោយមិនប៉ះ production ដែលធ្វើឱ្យវាជាវិធីត្រឹមត្រូវសម្រាប់ការត្រួតពិនិត្យ។ វាផុតកំណត់ដោយស្វ័យប្រវត្តិ។ <code>--expires</code> ទទួលតម្លៃដូចជា <code>2h</code>, <code>7d</code> ឬ <code>30d</code> រហូតដល់អតិបរមា 30 ថ្ងៃ។</p><h3>Sites ច្រើនក្នុង project តែមួយ</h3><pre><code>firebase hosting:sites:list
firebase hosting:sites:create marketing-site
firebase target:apply hosting marketing marketing-site
firebase deploy --only hosting:marketing</code></pre><p>Deploy target គឺជាឈ្មោះថេរក្នុង <code>firebase.json</code> ដែលភ្ជាប់ទៅ site id ពិត ដូច្នេះ config មិនចាំបាច់ប្តូរពេល sites ត្រូវប្តូរឈ្មោះ ឬបន្ថែម។ Targets ត្រូវរក្សាទុកក្នុង <code>.firebaserc</code>។</p><pre><code>firebase hosting:disable</code></pre><p><code>hosting:disable</code> បញ្ឈប់ការបម្រើមាតិកាបច្ចុប្បន្ន ហើយត្រឡប់ទំព័រ 404។ ប្រើវាដើម្បីបិទ site ដោយមិនលុប project។</p><h2>7. Cloud Firestore</h2><pre><code>firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase firestore:indexes &gt; firestore.indexes.json
firebase firestore:databases:list</code></pre><p>Rules និង indexes ស្ថិតក្នុង version control ហើយ deploy ដូចកូដ។ ពេល client បង្ហាញកំហុស "requires an index" សារនោះមានតំណទៅ console។ បន្ទាប់ពីបង្កើត index នៅទីនោះរួច រត់ <code>firestore:indexes</code> ដើម្បីសរសេរនិយមន័យត្រឡប់ចូល repository វិញ ដើម្បីឱ្យបរិស្ថានបន្ទាប់ទទួលបានវាដែរ។</p><pre><code>firebase firestore:delete tasks --recursive
firebase firestore:delete --all-collections</code></pre><div class="doc__note">Command លុបទាំងពីរនេះគឺអចិន្ត្រៃយ៍ ហើយគ្មានការត្រឡប់វិញទេ។ ផ្ទៀងផ្ទាត់ project សកម្មដោយ <code>firebase use</code> ជាមុនសិន ហើយគួររត់វាលើ emulator ឬ project សាកល្បង។ <code>--force</code> រំលងការសួរបញ្ជាក់ ហើយគួរលេចឡើងតែក្នុង scripts ដែលអ្នកបានសាកល្បងរួចប៉ុណ្ណោះ។</div><h2>8. Realtime Database</h2><pre><code>firebase database:get /users --pretty
firebase database:get /users --limit-to-first 10
firebase database:set /config config.json
firebase database:update /users/uid patch.json
firebase database:push /logs entry.json
firebase database:remove /temp
firebase database:instances:list
firebase database:profile -o profile.json</code></pre><p><code>database:set</code> ជំនួសទាំងស្រុងនៅ path នោះ <code>database:update</code> បញ្ចូលតែ keys ដែលមានក្នុងឯកសារ ហើយ <code>database:push</code> បន្ថែមក្រោម key ដែលបង្កើតដោយស្វ័យប្រវត្តិ។ <code>database:profile</code> កត់ត្រាប្រតិបត្តិការផ្ទាល់ក្នុងរយៈពេលមួយ ហើយរាយការណ៍ថា path ណាចំណាយច្រើនជាងគេ ដែលជាវិធីរក query ដែលគ្មាន index។</p><h2>9. Cloud Storage</h2><pre><code>firebase deploy --only storage</code></pre><p>Storage គ្មាន command សម្រាប់ទិន្នន័យក្នុង CLI ទេ។ វា deploy តែឯកសារ rules ដែលមានឈ្មោះក្រោម <code>"storage"</code> ក្នុង <code>firebase.json</code>។ គ្រប់គ្រង objects ដោយ <code>gsutil</code> ឬ Google Cloud CLI។</p><h2>10. Cloud Functions</h2><pre><code>firebase deploy --only functions
firebase deploy --only functions:api
firebase functions:list
firebase functions:log
firebase functions:log --only api --lines 100
firebase functions:delete api --region us-central1</code></pre><p>ការ deploy function តែមួយតាមឈ្មោះលឿនជាងច្រើន ហើយចៀសវាងប៉ះ functions ដទៃ។ <code>functions:delete</code> ជាវិធីលុប function ដែលលែងមានក្នុង source ដោយមិនចាំបាច់ deploy ទាំងអស់។</p><h3>Secrets</h3><pre><code>firebase functions:secrets:set STRIPE_KEY
firebase functions:secrets:access STRIPE_KEY
firebase functions:secrets:destroy STRIPE_KEY
firebase functions:secrets:prune</code></pre><p>Secrets ត្រូវរក្សាទុកក្នុង Google Secret Manager ហើយភ្ជាប់ទៅ function ពេល deploy។ ការកំណត់ដែលមិនមែនជាការសម្ងាត់គួរនៅក្នុងឯកសារ <code>.env</code> ក្បែរ source របស់ functions។ យន្តការចាស់ <code>functions:config:set</code> ជាឧបករណ៍ជំនាន់ទីមួយ ហើយកូដថ្មីមិនគួរប្រើវាទេ។</p><h2>11. Local Emulator Suite</h2><pre><code>firebase init emulators
firebase emulators:start
firebase emulators:start --only auth,firestore,functions</code></pre><p>Emulators ដំណើរការ auth, Firestore, Realtime Database, functions, storage, hosting និងការវាយតម្លៃ rules នៅលើម៉ាស៊ីនរបស់អ្នក ជាមួយ web UI នៅ port 4000។ គ្មានការចំណាយ quota ហើយទិន្នន័យ production មិនប្រឈមហានិភ័យឡើយ។</p><pre><code>firebase emulators:start --import ./seed --export-on-exit ./seed
firebase emulators:export ./seed</code></pre><p><code>--import</code> ជាមួយ <code>--export-on-exit</code> ផ្តល់ dataset មូលដ្ឋានដែលនៅជាប់ឆ្លងកាត់ការបើកឡើងវិញ ដូច្នេះអ្នកមិនចាំបាច់បង្កើតគណនីសាកល្បងឡើងវិញរាល់ព្រឹកទេ។</p><pre><code>firebase emulators:exec "npm test"
firebase emulators:exec --only firestore "npm run test:rules"</code></pre><p><code>emulators:exec</code> បើក emulators រត់ command បិទអ្វីៗទាំងអស់ រួចចាកចេញដោយ status code របស់ command នោះ។ នេះជាទម្រង់ដែលត្រូវប្រើក្នុង CI។</p><h2>12. App Distribution</h2><pre><code>firebase appdistribution:distribute build/app/outputs/flutter-apk/app-release.apk --app 1:1234567890:android:abc123 --groups "qa,designers" --release-notes "Fixes login crash"
firebase appdistribution:testers:add tester@example.com
firebase appdistribution:testers:list</code></pre><p>រកតម្លៃ <code>--app</code> ក្នុង console នៅ Project settings ឬដោយ <code>firebase apps:list</code>។ ប្រើ <code>--release-notes-file</code> ជំនួស <code>--release-notes</code> ពេលកំណត់ចំណាំត្រូវបង្កើតពី changelog។</p><h2>13. Crashlytics</h2><pre><code>firebase crashlytics:symbols:upload --app=1:1234567890:ios:abc123 path/to/dSYMs</code></pre><p>ការភ្ជាប់ជាមួយ Gradle និង Xcode ផ្ទុក symbols ដោយស្វ័យប្រវត្តិរួចហើយ។ ប្រើ command នេះពេល release ត្រូវបាន build នៅក្រៅ pipeline ធម្មតា ហើយ stack traces ត្រឡប់មកវិញដោយគ្មាន symbol។</p><h2>14. Remote Config</h2><pre><code>firebase remoteconfig:get -o remoteconfig.template.json
firebase remoteconfig:versions:list --limit 5
firebase remoteconfig:rollback --version-number 42
firebase deploy --only remoteconfig</code></pre><p>ការនាំចេញ template ចូល repository ធ្វើឱ្យការផ្លាស់ប្តូរ config អាចត្រួតពិនិត្យបានក្នុង pull request ជំនួសការកែផ្ទាល់ក្នុង console។ <code>remoteconfig:rollback</code> ជាការសង្គ្រោះលឿនបំផុតពេល flag ខូចទៅដល់អ្នកប្រើ។</p><h2>15. Extensions</h2><pre><code>firebase ext:list
firebase ext:install firebase/firestore-send-email
firebase ext:configure firestore-send-email
firebase ext:update firestore-send-email
firebase ext:uninstall firestore-send-email
firebase ext:export
firebase deploy --only extensions</code></pre><p><code>ext:export</code> សរសេរ extensions ដែលបានដំឡើងរួច និង parameters របស់វាចូលក្នុង manifest មូលដ្ឋាន ដែលនាំ project ដែលកំណត់តាម console ត្រឡប់មកក្រោម version control វិញ។</p><h2>16. Apps និង SDK config</h2><pre><code>firebase apps:list
firebase apps:create ANDROID "My App Android" --package-name com.example.app
firebase apps:sdkconfig WEB 1:1234567890:web:abc123
firebase apps:android:sha:list 1:1234567890:android:abc123
firebase apps:android:sha:create 1:1234567890:android:abc123 AA:BB:CC:DD</code></pre><p><code>apps:sdkconfig</code> បោះពុម្ព config ដែល SDK ត្រូវការ ដែលជាវិធីបង្កើត <code>google-services.json</code> ឬ config សម្រាប់ web ឡើងវិញដោយមិនបើក console។ SHA fingerprints របស់ Android ត្រូវចុះឈ្មោះមុន Google sign-in, phone auth ឬ Dynamic Links អាចដំណើរការលើ build នោះ។</p><h2>17. CI និងស្វ័យប្រវត្តិកម្ម</h2><p>ផ្ទៀងផ្ទាត់ CI ដោយ service account មិនមែនដោយការចូលគណនីផ្ទាល់ខ្លួនទេ៖</p><pre><code>export GOOGLE_APPLICATION_CREDENTIALS=/secure/service-account.json
firebase deploy --only hosting --project production --non-interactive</code></pre><p>ដំណើរការចាស់ <code>firebase login:ci</code> ដែលបង្កើត <code>FIREBASE_TOKEN</code> នៅតែដំណើរការ ប៉ុន្តែវាត្រូវបានបោះបង់ ហើយចង deploys ទៅនឹងគណនីមនុស្សតែម្នាក់។ សម្រាប់ repositories លើ GitHub, CLI អាចបង្កើត workflow ជូនអ្នក៖</p><pre><code>firebase init hosting:github</code></pre><p>វារៀបចំ secret សម្រាប់ service account, deploy preview channel លើគ្រប់ pull request និង deploy ទៅ live ពេល merge។</p><h2>18. Flags ដែលគួរដឹង</h2><ul><li><code>--project &lt;id|alias&gt;</code> &mdash; តម្រង់ទៅ project មួយសម្រាប់ command នេះ ដោយមិនគិត alias សកម្ម។</li><li><code>--only</code> / <code>--except</code> &mdash; កំណត់ ឬដកផលិតផល sub-targets និងឈ្មោះ functions។</li><li><code>--non-interactive</code> &mdash; បរាជ័យជំនួសការសួរ ដែលចាំបាច់ក្នុង CI។</li><li><code>--force</code> &mdash; ទទួលយកការបញ្ជាក់ដែលបំផ្លាញទិន្នន័យដោយស្វ័យប្រវត្តិ។</li><li><code>--json</code> &mdash; លទ្ធផលដែលម៉ាស៊ីនអានបាន សម្រាប់ scripts។</li><li><code>--debug</code> &mdash; log លម្អិត បូកនឹងឯកសារ <code>firebase-debug.log</code>។</li><li><code>--config &lt;path&gt;</code> &mdash; ប្រើ <code>firebase.json</code> នៅក្រៅ directory បច្ចុប្បន្ន។</li><li><code>firebase help &lt;command&gt;</code> &mdash; បញ្ជី flags ពេញលេញសម្រាប់ command ណាមួយ។</li></ul><h2>19. ការដោះស្រាយបញ្ហា</h2><ul><li><strong>Permission denied ឬ HTTP 403។</strong> ពិនិត្យ <code>firebase login:list</code> និង <code>firebase use</code>។ ជាទូទៅអ្នកនៅលើគណនីខុស ឬ project ខុស ឬគណនីខ្វះ IAM role សម្រាប់ផលិតផលនោះ។</li><li><strong>Deploy បានលុប functions។</strong> <code>firebase deploy</code> ពេញលេញលុប functions ដែល deploy រួច តែមិនមានក្នុង source។ ត្រូវ deploy functions ដោយ <code>--only functions:name</code> ជានិច្ច។</li><li><strong>Functions deploy បរាជ័យភ្លាមៗ។</strong> ផ្ទៀងផ្ទាត់ថា <code>engines.node</code> ក្នុង <code>functions/package.json</code> ជា runtime ដែល Firebase នៅទ្រទ្រង់ ហើយ project នៅលើគម្រោង Blaze បើកូដហៅបណ្តាញខាងក្រៅ។</li><li><strong>Port របស់ emulator ត្រូវប្រើរួច។</strong> ប្តូរ port ក្នុងផ្នែក <code>emulators</code> នៃ <code>firebase.json</code> ជាជាងសម្លាប់ processes ដោយងងឹត។</li><li><strong>Android emulator មិនអាចទៅដល់ suite មូលដ្ឋាន។</strong> ប្រើ <code>10.0.2.2</code> ជំនួស <code>localhost</code> ពីខាងក្នុង emulator។</li><li><strong>បរាជ័យដោយគ្មានការពន្យល់។</strong> រត់ឡើងវិញដោយ <code>--debug</code> ហើយអាន <code>firebase-debug.log</code> រួចធ្វើបច្ចុប្បន្នភាព CLI មុននឹងស៊ើបអង្កេតបន្ត។</li></ul><h2>បញ្ជីពិនិត្យ</h2><ul><li><code>firebase --version</code> ជា version ថ្មី មុននឹងរកមូលហេតុនៃ deploy។</li><li><code>.firebaserc</code> ត្រូវបាន commit ហើយ aliases ត្រូវនឹងបរិស្ថានពិត។</li><li>រាល់ deploy ក្នុង script ឬ CI job បញ្ជូន <code>--project</code> និង <code>--only</code>។</li><li>Rules និង indexes ត្រូវ deploy ពី version control មិនមែនកែក្នុង console ទេ។</li><li>Command ដែលបំផ្លាញទិន្នន័យត្រូវសាកល្បងលើ emulator ឬ project សាកល្បងជាមុន។</li><li>CI ផ្ទៀងផ្ទាត់ដោយ service account មិនមែន <code>FIREBASE_TOKEN</code> ទេ។</li><li>Secrets ឆ្លងកាត់ <code>functions:secrets:set</code> មិនមែនក្នុងឯកសារ source ទេ។</li><li>Tests រត់ក្រោម <code>firebase emulators:exec</code> ដូច្នេះវាមិនប៉ះ production ឡើយ។</li></ul><div class="doc__refs"><h2>ឯកសារយោងផ្លូវការ</h2><ul><li><a href="https://firebase.google.com/docs/cli" target="_blank" rel="noopener noreferrer">Firebase CLI reference</a></li><li><a href="https://firebase.google.com/docs/cli#command_reference" target="_blank" rel="noopener noreferrer">បញ្ជី command ពេញលេញ</a></li><li><a href="https://firebase.google.com/docs/hosting/full-config" target="_blank" rel="noopener noreferrer">កំណត់ឥរិយាបថ Hosting</a></li><li><a href="https://firebase.google.com/docs/hosting/test-preview-deploy" target="_blank" rel="noopener noreferrer">Hosting preview channels</a></li><li><a href="https://firebase.google.com/docs/emulator-suite" target="_blank" rel="noopener noreferrer">Local Emulator Suite</a></li><li><a href="https://firebase.google.com/docs/functions/config-env" target="_blank" rel="noopener noreferrer">Environment និង secrets របស់ Functions</a></li><li><a href="https://firebase.google.com/docs/rules/manage-deploy" target="_blank" rel="noopener noreferrer">Deploy security rules</a></li><li><a href="https://firebase.google.com/docs/app-distribution" target="_blank" rel="noopener noreferrer">App Distribution</a></li><li><a href="https://github.com/firebase/firebase-tools" target="_blank" rel="noopener noreferrer">firebase-tools នៅលើ GitHub</a></li></ul></div>`}
        />
      ),
    },
  },
  {
    id: 'doc-23',
    slug: 'free-icon-libraries',
    title: {
      en: 'Free Icon Libraries for Developers',
      km: 'បណ្ណាល័យរូបតំណាងឥតគិតថ្លៃសម្រាប់អ្នកអភិវឌ្ឍន៍',
    },
    categoryId: 'icons',
    body: {
      en: (
        <StaticDoc
          html={`<p class="doc__lede">Icons come from two different worlds, and mixing them up is the most common reason an interface looks assembled instead of designed. Brand marks &mdash; the VS Code, GitHub, Android Studio, React, and Docker logos &mdash; are fixed artwork you reproduce exactly. UI icons &mdash; search, settings, trash &mdash; are a drawing style you commit to, and they only look right when every icon on the screen comes from the same set. The eight sources below are all free, and each one is the correct answer to a different question.</p><h2>1. Comparison at a glance</h2><div class="doc__table"><table><thead><tr><th>Website</th><th>Best for</th><th>Free</th></tr></thead><tbody><tr><td>Simple Icons</td><td>Brand logos (VS Code, GitHub, Android Studio, React, Docker, and similar)</td><td>Yes &mdash; CC0, monochrome only</td></tr><tr><td>Iconify</td><td>A unified API over 200,000+ icons from more than 150 libraries</td><td>Yes &mdash; per-set licences</td></tr><tr><td>Devicon</td><td>Programming languages, frameworks, IDEs, and developer tools</td><td>Yes &mdash; MIT</td></tr><tr><td>Icons8</td><td>High-quality app and software icons in many matching styles</td><td>Yes, with limits &mdash; free tier requires attribution</td></tr><tr><td>Font Awesome</td><td>General UI icons, especially in non-React stacks</td><td>Yes &mdash; free tier; Pro is paid</td></tr><tr><td>Lucide</td><td>Clean, modern open-source UI icons</td><td>Yes &mdash; ISC</td></tr><tr><td>Tabler Icons</td><td>Minimal stroke SVG icons with very broad coverage</td><td>Yes &mdash; MIT</td></tr><tr><td>Heroicons</td><td>Tailwind CSS projects</td><td>Yes &mdash; MIT</td></tr></tbody></table></div><div class="doc__note">Pick <strong>one</strong> UI set for the whole product and stay on it. Lucide, Tabler, Heroicons, and Font Awesome are each internally consistent but drawn on different grids and stroke weights, so an interface that borrows from two of them reads as slightly broken even to users who cannot say why. Brand logos are the exception: they always come from a brand source, never from your UI set.</div><h2>2. Simple Icons</h2><p>Over 3,000 SVG logos for brands, products, and open-source projects, released under CC0. Every icon is a single monochrome path plus the brand&rsquo;s official hex colour, which is exactly what a footer, a tech-stack row, or a README badge needs.</p><p>The CDN needs no install at all &mdash; the slug is the lowercased brand name:</p><pre><code>&lt;img src="https://cdn.simpleicons.org/github" width="24" alt="GitHub" /&gt;
&lt;img src="https://cdn.simpleicons.org/docker/2496ED" width="24" alt="Docker" /&gt;
&lt;img src="https://cdn.simpleicons.org/react/61DAFB/white" width="24" alt="React" /&gt;</code></pre><p>The first colour argument sets the fill; the second is used when the viewer prefers a dark colour scheme, so one tag covers both themes. For a bundled build, install the package and read the path data directly:</p><pre><code>npm install simple-icons</code></pre><pre><code>import { siGithub } from 'simple-icons'

// siGithub.path -> the SVG path string
// siGithub.hex  -> '181717'
// siGithub.title, siGithub.source</code></pre><p>The icons are CC0, but the trademarks are not. Use a logo to point at the real product, and do not restyle it or imply that the brand endorses you.</p><h2>3. Iconify</h2><p>Iconify is not an icon set &mdash; it is a single interface in front of more than 150 of them, upwards of 200,000 icons, all addressed by a <code>prefix:name</code> string. It is the right choice when you do not yet know which set you want, or when a project legitimately needs icons from several.</p><pre><code>npm install @iconify/react</code></pre><pre><code>import { Icon } from '@iconify/react'

&lt;Icon icon="lucide:settings" width={20} /&gt;
&lt;Icon icon="simple-icons:docker" width={20} color="#2496ED" /&gt;
&lt;Icon icon="devicon:flutter" width={20} /&gt;</code></pre><p>Outside React, the framework-agnostic web component behaves the same way:</p><pre><code>npm install iconify-icon</code></pre><pre><code>&lt;iconify-icon icon="tabler:search" width="20"&gt;&lt;/iconify-icon&gt;</code></pre><p>By default icons are fetched on demand from the public Iconify API and cached in the browser, so nothing you do not render is ever downloaded. That also means the first paint depends on a third-party request. For offline builds, air-gapped environments, or strict CSP, install <code>@iconify/json</code> and bundle only the icons you use.</p><p>Iconify itself is open source, but each set keeps its own licence &mdash; check the one you actually ship.</p><h2>4. Devicon</h2><p>Devicon covers the developer world specifically: languages, frameworks, databases, IDEs, and tooling, in roughly 150 families with several variants each (<code>original</code>, <code>plain</code>, <code>line</code>, <code>wordmark</code>) and an optional <code>colored</code> modifier. It is MIT licensed and the standard choice for a README tech stack or a portfolio skills grid.</p><p>Load the icon font from a CDN and use classes:</p><pre><code>&lt;link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css"
/&gt;

&lt;i class="devicon-flutter-plain colored"&gt;&lt;/i&gt;
&lt;i class="devicon-react-original colored"&gt;&lt;/i&gt;
&lt;i class="devicon-docker-plain-wordmark colored"&gt;&lt;/i&gt;</code></pre><p>Or skip the font and link the raw SVG, which is what a Markdown README should do:</p><pre><code>&lt;img
  src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flutter/flutter-original.svg"
  width="40"
  alt="Flutter"
/&gt;</code></pre><p>Devicon and Simple Icons overlap, and the difference matters: Devicon gives you the full-colour official mark, Simple Icons gives you a single-colour silhouette you can tint. Use Devicon when the logo is the content, Simple Icons when the logo has to match surrounding text.</p><h2>5. Icons8</h2><p>The largest catalogue here, and the only commercial one. Icons8 ships the same icon in many parallel styles &mdash; iOS, Material, Fluent, glyph, 3D, animated &mdash; so a designer can hold one visual language across a whole product, and it includes illustrations and photos alongside icons.</p><pre><code>&lt;img src="https://img.icons8.com/fluency/48/settings.png" width="24" alt="Settings" /&gt;</code></pre><p>The free tier is real but conditional: it requires a visible link back to icons8.com on any page or screen that uses the icons, and paid plans exist mainly to remove that requirement. Read the current terms before shipping to a client &mdash; this is the one source on the list where &ldquo;free&rdquo; has strings attached. Also stay inside a single style; the styles are deliberately different visual systems, not variants of one.</p><h2>6. Font Awesome</h2><p>The oldest and most widely deployed general-purpose set. The free tier is around 2,000 icons in solid, regular, and brand styles; Pro adds far more plus additional weights. Icons are CC BY 4.0, the fonts SIL OFL 1.1, and the code MIT.</p><pre><code>&lt;link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free/css/all.min.css"
/&gt;

&lt;i class="fa-solid fa-download"&gt;&lt;/i&gt;
&lt;i class="fa-brands fa-github"&gt;&lt;/i&gt;</code></pre><p>In React, import only the icons you use so the bundle stays small:</p><pre><code>npm install @fortawesome/react-fontawesome @fortawesome/fontawesome-svg-core @fortawesome/free-solid-svg-icons</code></pre><pre><code>import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDownload } from '@fortawesome/free-solid-svg-icons'

&lt;FontAwesomeIcon icon={faDownload} /&gt;</code></pre><p>Its strength is reach &mdash; a class name in any template, in any framework, with no build step. Its weakness is that the drawing style is heavier and older than Lucide or Tabler, and the free set is the smallest of the open sets here.</p><h2>7. Lucide</h2><p>A community-maintained fork of Feather, ISC licensed, around 1,600 icons drawn on a 24&times;24 grid with a 2px stroke. It is the default modern choice: small, consistent, and tuned for interfaces rather than decoration.</p><pre><code>npm install lucide-react</code></pre><pre><code>import { Camera, Search, Settings } from 'lucide-react'

&lt;Search size={20} /&gt;
&lt;Settings size={20} strokeWidth={1.75} /&gt;</code></pre><p>Because every icon is a real SVG component, <code>size</code>, <code>strokeWidth</code>, and <code>color</code> are props rather than CSS overrides, and unused icons are tree-shaken out. Official packages exist for Vue, Svelte, Solid, Angular, and plain static SVG. Lower <code>strokeWidth</code> to about 1.5 for dense UI &mdash; the 2px default is heavy at 16px.</p><h2>8. Tabler Icons</h2><p>Over 5,000 MIT-licensed icons, also 24&times;24 stroke-based, in outline and filled variants. Same visual family as Lucide but with far broader coverage, which is what decides it: if you keep hitting gaps in Lucide, Tabler almost certainly has the icon.</p><pre><code>npm install @tabler/icons-react</code></pre><pre><code>import { IconSearch, IconSettings } from '@tabler/icons-react'

&lt;IconSearch size={20} stroke={1.5} /&gt;</code></pre><p>Note the prop is <code>stroke</code>, not <code>strokeWidth</code>. Lucide and Tabler are close enough that they look almost interchangeable side by side &mdash; which is exactly why you should still pick one.</p><h2>9. Heroicons</h2><p>Made by the Tailwind CSS team, MIT licensed, deliberately small: a few hundred icons in 24px outline, 24px solid, 20px solid, and 16px micro. Each size is drawn separately for that size rather than scaled, so a 16px icon is not a shrunken 24px one.</p><pre><code>npm install @heroicons/react</code></pre><pre><code>import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { CheckCircleIcon } from '@heroicons/react/20/solid'

&lt;MagnifyingGlassIcon className="size-5 text-zinc-500" /&gt;</code></pre><p>The icons carry no fixed dimensions, so they size and colour purely through Tailwind utility classes. Import from the path that matches the rendered size &mdash; using a 24px icon at 16px is the mistake this set exists to prevent. The small catalogue is the trade-off: it covers common product UI well and runs out quickly on anything specialised.</p><h2>10. Choosing</h2><ul><li><strong>A brand or product logo in text or a footer.</strong> Simple Icons &mdash; monochrome, tintable, CC0.</li><li><strong>A tech stack in a README or portfolio.</strong> Devicon, for the full-colour official marks.</li><li><strong>General UI in a React app.</strong> Lucide, and Tabler when Lucide lacks the icon.</li><li><strong>A Tailwind project.</strong> Heroicons, since the sizes and classes are designed together.</li><li><strong>A server-rendered template with no build step.</strong> Font Awesome via CDN classes.</li><li><strong>Icons from several sets, or a set not yet chosen.</strong> Iconify as the single API in front of everything.</li><li><strong>A designer-led product needing one style across many surfaces.</strong> Icons8, with its attribution terms understood.</li></ul><h2>11. Licences and attribution</h2><ul><li><strong>MIT / ISC</strong> (Devicon, Lucide, Tabler, Heroicons) &mdash; use commercially, keep the licence file in your dependency tree, no visible credit needed.</li><li><strong>CC0</strong> (Simple Icons) &mdash; no restrictions on the artwork, but trademark law still governs the logos themselves.</li><li><strong>CC BY 4.0</strong> (Font Awesome free icons) &mdash; attribution is required; the usual form is a credit in your project&rsquo;s licence or about page.</li><li><strong>Free-with-link</strong> (Icons8) &mdash; a visible link is required on the free tier, on every page that uses the icons.</li><li><strong>Per-set</strong> (Iconify) &mdash; the aggregator grants nothing; check the licence of each set you actually bundle.</li></ul><h2>Checklist</h2><ul><li>One UI icon set is chosen for the whole product, and only brand logos come from elsewhere.</li><li>Icons are imported individually, not as a whole-library barrel import.</li><li>Stroke width and size are set consistently &mdash; not per icon, by hand.</li><li>Icons that convey meaning have <code>aria-label</code>; purely decorative ones have <code>aria-hidden="true"</code>.</li><li>Brand logos use official colours and are not restyled or recomposed.</li><li>Any Icons8 usage carries the required attribution link, or the plan covers it.</li><li>For Iconify, the licence of each bundled set has been checked, and offline builds use <code>@iconify/json</code> rather than the public API.</li></ul><div class="doc__refs"><h2>Official references</h2><ul><li><a href="https://simpleicons.org" target="_blank" rel="noopener noreferrer">Simple Icons</a></li><li><a href="https://iconify.design" target="_blank" rel="noopener noreferrer">Iconify</a></li><li><a href="https://devicon.dev" target="_blank" rel="noopener noreferrer">Devicon</a></li><li><a href="https://icons8.com" target="_blank" rel="noopener noreferrer">Icons8</a></li><li><a href="https://fontawesome.com" target="_blank" rel="noopener noreferrer">Font Awesome</a></li><li><a href="https://lucide.dev" target="_blank" rel="noopener noreferrer">Lucide</a></li><li><a href="https://tabler.io/icons" target="_blank" rel="noopener noreferrer">Tabler Icons</a></li><li><a href="https://heroicons.com" target="_blank" rel="noopener noreferrer">Heroicons</a></li></ul></div>`}
        />
      ),
      km: (
        <StaticDoc
          html={`<p class="doc__lede">រូបតំណាងមកពីពិភពពីរផ្សេងគ្នា ហើយការច្រឡំវាជាមូលហេតុទូទៅបំផុតដែលធ្វើឱ្យ interface មើលទៅដូចជាការដាក់បញ្ចូលគ្នាជាជាងការរចនា។ និមិត្តសញ្ញាម៉ាក &mdash; logo របស់ VS Code, GitHub, Android Studio, React និង Docker &mdash; ជាស្នាដៃថេរដែលអ្នកត្រូវផលិតឡើងវិញឱ្យត្រឹមត្រូវ។ រូបតំណាង UI &mdash; search, settings, trash &mdash; ជារចនាបថគំនូរដែលអ្នកត្រូវប្តេជ្ញាប្រើ ហើយវាមើលទៅល្អតែពេលរូបតំណាងទាំងអស់លើអេក្រង់មកពី set តែមួយ។ ប្រភពទាំងប្រាំបីខាងក្រោមសុទ្ធតែឥតគិតថ្លៃ ហើយនីមួយៗជាចម្លើយត្រឹមត្រូវសម្រាប់សំណួរផ្សេងគ្នា។</p><h2>1. តារាងប្រៀបធៀប</h2><div class="doc__table"><table><thead><tr><th>Website</th><th>សមស្របសម្រាប់</th><th>ឥតគិតថ្លៃ</th></tr></thead><tbody><tr><td>Simple Icons</td><td>Logo ម៉ាក (VS Code, GitHub, Android Studio, React, Docker និងផ្សេងទៀត)</td><td>បាទ &mdash; CC0, ពណ៌តែមួយ</td></tr><tr><td>Iconify</td><td>API តែមួយសម្រាប់រូបតំណាងជាង 200,000 ពីបណ្ណាល័យជាង 150</td><td>បាទ &mdash; licence តាម set នីមួយៗ</td></tr><tr><td>Devicon</td><td>ភាសា programming, frameworks, IDEs និងឧបករណ៍អភិវឌ្ឍន៍</td><td>បាទ &mdash; MIT</td></tr><tr><td>Icons8</td><td>រូបតំណាង app និង software គុណភាពខ្ពស់ក្នុងរចនាបថច្រើនដែលត្រូវគ្នា</td><td>បាទ ប៉ុន្តែមានលក្ខខណ្ឌ &mdash; កម្រិតឥតគិតថ្លៃទាមទារ attribution</td></tr><tr><td>Font Awesome</td><td>រូបតំណាង UI ទូទៅ ជាពិសេសក្នុង stack ដែលមិនមែន React</td><td>បាទ &mdash; កម្រិតឥតគិតថ្លៃ; Pro ត្រូវបង់ថ្លៃ</td></tr><tr><td>Lucide</td><td>រូបតំណាង UI open-source ស្អាត និងទំនើប</td><td>បាទ &mdash; ISC</td></tr><tr><td>Tabler Icons</td><td>រូបតំណាង SVG សាមញ្ញបែប stroke ដែលគ្របដណ្តប់ទូលាយ</td><td>បាទ &mdash; MIT</td></tr><tr><td>Heroicons</td><td>គម្រោងដែលប្រើ Tailwind CSS</td><td>បាទ &mdash; MIT</td></tr></tbody></table></div><div class="doc__note">ជ្រើសរើស UI set <strong>តែមួយ</strong> សម្រាប់ផលិតផលទាំងមូល ហើយប្រកាន់ខ្ជាប់នឹងវា។ Lucide, Tabler, Heroicons និង Font Awesome សុទ្ធតែមានភាពស៊ីគ្នាក្នុងខ្លួនឯង ប៉ុន្តែគូរលើ grid និងកម្រាស់ stroke ខុសគ្នា ដូច្នេះ interface ដែលខ្ចីពីពីរក្នុងចំណោមនោះ មើលទៅដូចមានអ្វីមួយខុស ទោះអ្នកប្រើមិនអាចប្រាប់ថាខុសត្រង់ណាក៏ដោយ។ Logo ម៉ាកជាករណីលើកលែង៖ វាតែងតែមកពីប្រភពម៉ាក មិនមែនពី UI set របស់អ្នកទេ។</div><h2>2. Simple Icons</h2><p>Logo SVG ជាង 3,000 សម្រាប់ម៉ាក ផលិតផល និងគម្រោង open-source ចេញផ្សាយក្រោម CC0។ រូបតំណាងនីមួយៗជា path ពណ៌តែមួយ បូកនឹងលេខ hex ពណ៌ផ្លូវការរបស់ម៉ាក ដែលជាអ្វីដែល footer, ជួរ tech stack ឬ badge ក្នុង README ត្រូវការពិតប្រាកដ។</p><p>CDN មិនត្រូវការការដំឡើងអ្វីទាំងអស់ &mdash; slug ជាឈ្មោះម៉ាកជាអក្សរតូច៖</p><pre><code>&lt;img src="https://cdn.simpleicons.org/github" width="24" alt="GitHub" /&gt;
&lt;img src="https://cdn.simpleicons.org/docker/2496ED" width="24" alt="Docker" /&gt;
&lt;img src="https://cdn.simpleicons.org/react/61DAFB/white" width="24" alt="React" /&gt;</code></pre><p>អាគុយម៉ង់ពណ៌ទីមួយកំណត់ fill; ទីពីរប្រើពេលអ្នកមើលចូលចិត្ត color scheme ងងឹត ដូច្នេះ tag តែមួយគ្របដណ្តប់ទាំងពីរ theme។ សម្រាប់ build ដែល bundle, ដំឡើង package ហើយអាន path data ដោយផ្ទាល់៖</p><pre><code>npm install simple-icons</code></pre><pre><code>import { siGithub } from 'simple-icons'

// siGithub.path -> ខ្សែអក្សរ SVG path
// siGithub.hex  -> '181717'
// siGithub.title, siGithub.source</code></pre><p>រូបតំណាងជា CC0 ប៉ុន្តែ trademark មិនមែនទេ។ ប្រើ logo ដើម្បីចង្អុលទៅផលិតផលពិត ហើយកុំកែរចនាបថវា ឬធ្វើឱ្យគេយល់ថាម៉ាកនោះគាំទ្រអ្នក។</p><h2>3. Iconify</h2><p>Iconify មិនមែនជា icon set ទេ &mdash; វាជា interface តែមួយនៅពីមុខ set ជាង 150 រូបតំណាងលើសពី 200,000 ដែលហៅដោយខ្សែអក្សរ <code>prefix:name</code>។ វាជាជម្រើសត្រឹមត្រូវពេលអ្នកមិនទាន់ដឹងថាចង់បាន set ណា ឬពេលគម្រោងត្រូវការរូបតំណាងពីច្រើន set ពិតប្រាកដ។</p><pre><code>npm install @iconify/react</code></pre><pre><code>import { Icon } from '@iconify/react'

&lt;Icon icon="lucide:settings" width={20} /&gt;
&lt;Icon icon="simple-icons:docker" width={20} color="#2496ED" /&gt;
&lt;Icon icon="devicon:flutter" width={20} /&gt;</code></pre><p>នៅក្រៅ React, web component ដែលមិនអាស្រ័យ framework ដំណើរការដូចគ្នា៖</p><pre><code>npm install iconify-icon</code></pre><pre><code>&lt;iconify-icon icon="tabler:search" width="20"&gt;&lt;/iconify-icon&gt;</code></pre><p>តាមលំនាំដើម រូបតំណាងត្រូវបានទាញតាមតម្រូវការពី Iconify API សាធារណៈ ហើយរក្សាទុកក្នុង browser ដូច្នេះអ្វីដែលអ្នកមិន render មិនដែលត្រូវទាញយកទេ។ នេះក៏មានន័យថា paint ដំបូងអាស្រ័យលើសំណើពីភាគីទីបី។ សម្រាប់ build offline, បរិស្ថានផ្តាច់បណ្តាញ ឬ CSP តឹងរឹង ត្រូវដំឡើង <code>@iconify/json</code> ហើយ bundle តែរូបតំណាងដែលអ្នកប្រើ។</p><p>Iconify ខ្លួនវាជា open source ប៉ុន្តែ set នីមួយៗរក្សា licence ផ្ទាល់ខ្លួន &mdash; ត្រូវពិនិត្យ licence នៃ set ដែលអ្នក ship ពិត។</p><h2>4. Devicon</h2><p>Devicon គ្របដណ្តប់ពិភពអភិវឌ្ឍន៍ជាក់លាក់៖ ភាសា, frameworks, databases, IDEs និងឧបករណ៍ ប្រហែល 150 គ្រួសារ ដែលនីមួយៗមានវ៉ារ្យ៉ង់ច្រើន (<code>original</code>, <code>plain</code>, <code>line</code>, <code>wordmark</code>) និង modifier <code>colored</code> ជាជម្រើស។ វាមាន licence MIT ហើយជាជម្រើសស្តង់ដារសម្រាប់ tech stack ក្នុង README ឬ grid ជំនាញក្នុង portfolio។</p><p>ផ្ទុក icon font ពី CDN ហើយប្រើ classes៖</p><pre><code>&lt;link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css"
/&gt;

&lt;i class="devicon-flutter-plain colored"&gt;&lt;/i&gt;
&lt;i class="devicon-react-original colored"&gt;&lt;/i&gt;
&lt;i class="devicon-docker-plain-wordmark colored"&gt;&lt;/i&gt;</code></pre><p>ឬរំលង font ហើយភ្ជាប់ SVG ដើមផ្ទាល់ ដែលជាអ្វីដែល README បែប Markdown គួរធ្វើ៖</p><pre><code>&lt;img
  src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flutter/flutter-original.svg"
  width="40"
  alt="Flutter"
/&gt;</code></pre><p>Devicon និង Simple Icons ត្រួតគ្នាខ្លះ ហើយភាពខុសគ្នាមានសារៈសំខាន់៖ Devicon ផ្តល់និមិត្តសញ្ញាផ្លូវការពេញពណ៌ ចំណែក Simple Icons ផ្តល់រូបស្រមោលពណ៌តែមួយដែលអ្នកអាចដាក់ពណ៌បាន។ ប្រើ Devicon ពេល logo ជាខ្លឹមសារ និង Simple Icons ពេល logo ត្រូវស៊ីគ្នានឹងអក្សរជុំវិញ។</p><h2>5. Icons8</h2><p>កាតាឡុកធំបំផុតនៅទីនេះ និងជាមួយតែមួយគត់ដែលជាពាណិជ្ជកម្ម។ Icons8 ផ្តល់រូបតំណាងតែមួយក្នុងរចនាបថស្របគ្នាច្រើន &mdash; iOS, Material, Fluent, glyph, 3D, animated &mdash; ដូច្នេះអ្នករចនាអាចរក្សាភាសាមើលឃើញតែមួយពេញផលិតផល ហើយវាមានទាំង illustrations និងរូបថតក្រៅពីរូបតំណាង។</p><pre><code>&lt;img src="https://img.icons8.com/fluency/48/settings.png" width="24" alt="Settings" /&gt;</code></pre><p>កម្រិតឥតគិតថ្លៃមានពិត តែមានលក្ខខណ្ឌ៖ វាទាមទារតំណភ្ជាប់ដែលមើលឃើញត្រឡប់ទៅ icons8.com លើគ្រប់ទំព័រ ឬអេក្រង់ដែលប្រើរូបតំណាង ហើយគម្រោងបង់ថ្លៃមានជាចម្បងដើម្បីលុបលក្ខខណ្ឌនោះ។ អានលក្ខខណ្ឌបច្ចុប្បន្នមុននឹង ship ទៅអតិថិជន &mdash; នេះជាប្រភពតែមួយក្នុងបញ្ជីនេះដែល &ldquo;ឥតគិតថ្លៃ&rdquo; មានលក្ខខណ្ឌភ្ជាប់។ ហើយត្រូវនៅក្នុងរចនាបថតែមួយ; រចនាបថទាំងនោះជាប្រព័ន្ធមើលឃើញខុសគ្នាដោយចេតនា មិនមែនជាវ៉ារ្យ៉ង់នៃប្រព័ន្ធតែមួយទេ។</p><h2>6. Font Awesome</h2><p>Set ទូទៅចាស់បំផុត និងប្រើទូលំទូលាយបំផុត។ កម្រិតឥតគិតថ្លៃមានប្រហែល 2,000 រូបតំណាងក្នុងរចនាបថ solid, regular និង brands; Pro បន្ថែមច្រើនជាងនេះ បូកនឹងកម្រាស់បន្ថែម។ រូបតំណាងជា CC BY 4.0, fonts ជា SIL OFL 1.1 និងកូដជា MIT។</p><pre><code>&lt;link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free/css/all.min.css"
/&gt;

&lt;i class="fa-solid fa-download"&gt;&lt;/i&gt;
&lt;i class="fa-brands fa-github"&gt;&lt;/i&gt;</code></pre><p>ក្នុង React, import តែរូបតំណាងដែលអ្នកប្រើ ដើម្បីឱ្យ bundle នៅតូច៖</p><pre><code>npm install @fortawesome/react-fontawesome @fortawesome/fontawesome-svg-core @fortawesome/free-solid-svg-icons</code></pre><pre><code>import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDownload } from '@fortawesome/free-solid-svg-icons'

&lt;FontAwesomeIcon icon={faDownload} /&gt;</code></pre><p>ចំណុចខ្លាំងរបស់វាគឺវិសាលភាព &mdash; ឈ្មោះ class មួយក្នុង template ណាក៏បាន ក្នុង framework ណាក៏បាន ដោយគ្មានជំហាន build។ ចំណុចខ្សោយគឺរចនាបថគំនូរធ្ងន់ និងចាស់ជាង Lucide ឬ Tabler ហើយ set ឥតគិតថ្លៃតូចជាងគេក្នុងចំណោម set បើកចំហនៅទីនេះ។</p><h2>7. Lucide</h2><p>Fork ដែលថែទាំដោយសហគមន៍ចេញពី Feather, licence ISC, ប្រហែល 1,600 រូបតំណាងគូរលើ grid 24&times;24 ជាមួយ stroke 2px។ វាជាជម្រើសទំនើបលំនាំដើម៖ តូច ស៊ីគ្នា និងសម្រួលសម្រាប់ interface ជាជាងការតុបតែង។</p><pre><code>npm install lucide-react</code></pre><pre><code>import { Camera, Search, Settings } from 'lucide-react'

&lt;Search size={20} /&gt;
&lt;Settings size={20} strokeWidth={1.75} /&gt;</code></pre><p>ដោយសាររូបតំណាងនីមួយៗជា SVG component ពិត <code>size</code>, <code>strokeWidth</code> និង <code>color</code> ជា props ជាជាងការសរសេរជាន់ពីលើដោយ CSS ហើយរូបតំណាងដែលមិនប្រើត្រូវបាន tree-shake ចេញ។ មាន package ផ្លូវការសម្រាប់ Vue, Svelte, Solid, Angular និង SVG ធម្មតា។ បន្ថយ <code>strokeWidth</code> មកប្រហែល 1.5 សម្រាប់ UI ក្រាស់ &mdash; លំនាំដើម 2px ធ្ងន់ពេកនៅទំហំ 16px។</p><h2>8. Tabler Icons</h2><p>រូបតំណាងជាង 5,000 ក្រោម licence MIT ក៏ជាបែប stroke 24&times;24 ដែរ ក្នុងវ៉ារ្យ៉ង់ outline និង filled។ គ្រួសាររូបភាពដូច Lucide ប៉ុន្តែគ្របដណ្តប់ទូលាយជាង ដែលជាចំណុចសម្រេច៖ បើអ្នកជួបចន្លោះខ្វះខាតក្នុង Lucide ជាញឹកញាប់ Tabler ស្ទើរតែប្រាកដជាមានរូបតំណាងនោះ។</p><pre><code>npm install @tabler/icons-react</code></pre><pre><code>import { IconSearch, IconSettings } from '@tabler/icons-react'

&lt;IconSearch size={20} stroke={1.5} /&gt;</code></pre><p>ចំណាំថា prop ជា <code>stroke</code> មិនមែន <code>strokeWidth</code> ទេ។ Lucide និង Tabler ស្រដៀងគ្នាល្មមដែលមើលទៅស្ទើរតែជំនួសគ្នាបាន &mdash; ហើយនោះជាមូលហេតុពិតប្រាកដដែលអ្នកនៅតែត្រូវជ្រើសរើសតែមួយ។</p><h2>9. Heroicons</h2><p>បង្កើតដោយក្រុម Tailwind CSS, licence MIT, តូចដោយចេតនា៖ រូបតំណាងប៉ុន្មានរយក្នុង outline 24px, solid 24px, solid 20px និង micro 16px។ ទំហំនីមួយៗត្រូវបានគូរដាច់ដោយឡែកសម្រាប់ទំហំនោះ ជាជាងការបង្រួម ដូច្នេះរូបតំណាង 16px មិនមែនជារូប 24px ដែលបង្រួមទេ។</p><pre><code>npm install @heroicons/react</code></pre><pre><code>import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { CheckCircleIcon } from '@heroicons/react/20/solid'

&lt;MagnifyingGlassIcon className="size-5 text-zinc-500" /&gt;</code></pre><p>រូបតំណាងមិនមានទំហំថេរទេ ដូច្នេះវាកំណត់ទំហំ និងពណ៌តាម utility classes របស់ Tailwind សុទ្ធសាធ។ Import ពី path ដែលត្រូវនឹងទំហំដែល render &mdash; ការប្រើរូបតំណាង 24px នៅទំហំ 16px ជាកំហុសដែល set នេះមានវត្តមានដើម្បីការពារ។ កាតាឡុកតូចជាការដោះដូរ៖ វាគ្របដណ្តប់ UI ផលិតផលទូទៅបានល្អ តែអស់លឿនលើអ្វីដែលឯកទេស។</p><h2>10. របៀបជ្រើសរើស</h2><ul><li><strong>Logo ម៉ាក ឬផលិតផលក្នុងអក្សរ ឬ footer។</strong> Simple Icons &mdash; ពណ៌តែមួយ ដាក់ពណ៌បាន និង CC0។</li><li><strong>Tech stack ក្នុង README ឬ portfolio។</strong> Devicon សម្រាប់និមិត្តសញ្ញាផ្លូវការពេញពណ៌។</li><li><strong>UI ទូទៅក្នុង app React។</strong> Lucide និង Tabler ពេល Lucide ខ្វះរូបតំណាង។</li><li><strong>គម្រោង Tailwind។</strong> Heroicons ព្រោះទំហំនិង classes ត្រូវបានរចនាជាមួយគ្នា។</li><li><strong>Template ដែល render លើ server ដោយគ្មានជំហាន build។</strong> Font Awesome តាម classes ពី CDN។</li><li><strong>រូបតំណាងពីច្រើន set ឬ set ដែលមិនទាន់ជ្រើស។</strong> Iconify ជា API តែមួយនៅពីមុខទាំងអស់។</li><li><strong>ផលិតផលដឹកនាំដោយអ្នករចនា ដែលត្រូវការរចនាបថតែមួយលើផ្ទៃច្រើន។</strong> Icons8 ដោយយល់ច្បាស់អំពីលក្ខខណ្ឌ attribution។</li></ul><h2>11. Licence និង attribution</h2><ul><li><strong>MIT / ISC</strong> (Devicon, Lucide, Tabler, Heroicons) &mdash; ប្រើក្នុងពាណិជ្ជកម្មបាន រក្សាឯកសារ licence ក្នុង dependency tree មិនត្រូវការ credit ដែលមើលឃើញទេ។</li><li><strong>CC0</strong> (Simple Icons) &mdash; គ្មានការរឹតបន្តឹងលើស្នាដៃ ប៉ុន្តែច្បាប់ trademark នៅតែគ្រប់គ្រង logo ខ្លួនឯង។</li><li><strong>CC BY 4.0</strong> (រូបតំណាងឥតគិតថ្លៃរបស់ Font Awesome) &mdash; ត្រូវការ attribution; ទម្រង់ធម្មតាគឺ credit ក្នុង licence ឬទំព័រ about នៃគម្រោង។</li><li><strong>ឥតគិតថ្លៃដោយមានតំណ</strong> (Icons8) &mdash; ត្រូវការតំណភ្ជាប់ដែលមើលឃើញលើកម្រិតឥតគិតថ្លៃ លើគ្រប់ទំព័រដែលប្រើរូបតំណាង។</li><li><strong>តាម set</strong> (Iconify) &mdash; អ្នកប្រមូលផ្តុំមិនផ្តល់សិទ្ធិអ្វីទេ; ត្រូវពិនិត្យ licence នៃ set នីមួយៗដែលអ្នក bundle ពិត។</li></ul><h2>បញ្ជីពិនិត្យ</h2><ul><li>ជ្រើស UI icon set តែមួយសម្រាប់ផលិតផលទាំងមូល ហើយមានតែ logo ម៉ាកទេដែលមកពីកន្លែងផ្សេង។</li><li>Import រូបតំណាងម្តងមួយៗ មិនមែន import បណ្ណាល័យទាំងមូលទេ។</li><li>កម្រាស់ stroke និងទំហំកំណត់ឱ្យស៊ីគ្នា &mdash; មិនមែនកំណត់ដោយដៃតាមរូបតំណាងនីមួយៗទេ។</li><li>រូបតំណាងដែលបញ្ជូនអត្ថន័យត្រូវមាន <code>aria-label</code>; រូបតំណាងតុបតែងសុទ្ធត្រូវមាន <code>aria-hidden="true"</code>។</li><li>Logo ម៉ាកប្រើពណ៌ផ្លូវការ ហើយមិនត្រូវកែរចនាបថ ឬតម្រៀបឡើងវិញទេ។</li><li>ការប្រើ Icons8 ណាមួយមានតំណ attribution ដែលទាមទារ ឬគម្រោងបង់ថ្លៃគ្របដណ្តប់រួច។</li><li>សម្រាប់ Iconify, licence នៃ set នីមួយៗដែល bundle ត្រូវបានពិនិត្យ ហើយ build offline ប្រើ <code>@iconify/json</code> ជាជាង API សាធារណៈ។</li></ul><div class="doc__refs"><h2>ឯកសារយោងផ្លូវការ</h2><ul><li><a href="https://simpleicons.org" target="_blank" rel="noopener noreferrer">Simple Icons</a></li><li><a href="https://iconify.design" target="_blank" rel="noopener noreferrer">Iconify</a></li><li><a href="https://devicon.dev" target="_blank" rel="noopener noreferrer">Devicon</a></li><li><a href="https://icons8.com" target="_blank" rel="noopener noreferrer">Icons8</a></li><li><a href="https://fontawesome.com" target="_blank" rel="noopener noreferrer">Font Awesome</a></li><li><a href="https://lucide.dev" target="_blank" rel="noopener noreferrer">Lucide</a></li><li><a href="https://tabler.io/icons" target="_blank" rel="noopener noreferrer">Tabler Icons</a></li><li><a href="https://heroicons.com" target="_blank" rel="noopener noreferrer">Heroicons</a></li></ul></div>`}
        />
      ),
    },
  },
  {
    id: 'doc-24',
    slug: 'lottiefiles-free-animations',
    title: {
      en: 'LottieFiles Free Animations',
      km: 'ចលនាឥតគិតថ្លៃ LottieFiles',
    },
    categoryId: 'animation',
    body: {
      en: (
        <StaticDoc
          html={`<p class="doc__lede">A Lottie is a vector animation stored as JSON &mdash; usually exported from After Effects &mdash; that a runtime redraws at the device's own resolution. That is why a loading spinner ships as a 30 KB file instead of a 2 MB video, stays sharp on every screen, and can be recoloured or paused in code. <a href="https://lottiefiles.com/free-animations" target="_blank" rel="noopener noreferrer">lottiefiles.com/free-animations</a> is the public catalogue of those files. The two skills worth learning are telling free work apart from premium work, and picking the right export format &mdash; the same animation is offered as a 273 KB JSON file or a 34 KB dotLottie, and most people download the large one by habit.</p><h2>1. What the page is</h2><p>The page opens on <strong>Explore Free Lottie Animations</strong>: a search field, a row of tag chips, and an endless grid of community uploads &mdash; over three thousand pages of them. The secondary navigation splits the site into <code>Animations</code>, <code>Motion templates</code>, <code>Hire Lottie Animators</code>, <code>Marketplace</code>, <code>Categories</code>, <code>Collections</code> and <code>Publish animation</code>. Everything in this guide concerns the first one.</p><p>Uploads come from designers, not from LottieFiles staff, so quality varies more than it does in a curated icon set. The download counter printed on each card is the most honest quality signal on the page: an animation with several thousand downloads has been through other people's builds already.</p><h2>2. Free and premium share one grid</h2><p>The grid mixes both tiers. A <strong>gold crown badge</strong> in the top-right corner of a card marks a premium animation; cards without it are free. Two controls sit above the grid on the right:</p><ul><li><strong>Free &amp; Premium</strong> &mdash; a dropdown that narrows the grid to free animations only. Set it first and you never open a detail page you cannot use.</li><li><strong>Colour swatch</strong> &mdash; filters by dominant palette, which is the fastest way to find something that already matches your brand instead of recolouring it later.</li></ul><p class="doc__note">Free animation and free <em>format</em> are different things. Even on a free animation, the two starred entries in the download list &mdash; <strong>Optimized dotLottie</strong> and <strong>Optimized Lottie JSON</strong> &mdash; are paid conveniences. The unstarred dotLottie and Lottie JSON below them are the free downloads, and they are the ones this guide uses.</p><h2>3. Finding the right animation</h2><p>Three ways in, in increasing order of precision:</p><ul><li><strong>Tag chips</strong> under the search box &mdash; <code>loading</code>, <code>loader</code>, <code>icon</code>, <code>ui</code>, <code>arrow</code>, <code>success</code>, <code>check</code>, <code>confetti</code>, <code>interactivity</code>, <code>theming</code>. Good for browsing when you do not know what you want.</li><li><strong>Search</strong> &mdash; each keyword is also a real URL, so you can jump straight to a topic and bookmark it: <code>https://lottiefiles.com/free-animations/loading</code>, <code>.../success</code>, <code>.../confetti</code>.</li><li><strong>Related animations</strong> at the bottom of any detail page &mdash; this is the underused one. Animated illustrations from different authors clash exactly the way icons from two different icon sets clash. Find one drawing you like, then take the rest of the set from the same author through the related strip.</li></ul><p>The <strong>Featured</strong>, <strong>Popular</strong> and <strong>Recent</strong> tabs re-sort the grid. Popular is the useful default for production work; Recent surfaces uploads nobody has stress-tested yet.</p><h2>4. Reading the animation panel</h2><p>Clicking a card opens a detail panel with a live player and three tabs: <strong>Download</strong>, <strong>Asset &amp; Embed</strong> and <strong>Comments</strong>. Under <em>Asset &amp; Embed</em> sits an <strong>Animation info</strong> block that is worth reading before you commit:</p><ul><li><strong>Frame rate</strong> and <strong>Frames</strong> give the real duration &mdash; 601 frames at 60 FPS is a ten-second loop, which is far too long for a button state and fine for an empty-state illustration.</li><li><strong>Layers</strong> is the rough per-frame cost. A seven-layer loader is free on any device; a two-hundred-layer illustration will drop frames on a mid-range Android phone.</li><li><strong>Resolution</strong> is the artboard the animation was drawn on. It scales as vector, but the aspect ratio is fixed &mdash; a 1080&times;608 animation will never sit neatly in a square avatar slot.</li><li><strong>Created with</strong> and <strong>Player</strong> tell you what produced the file and which runtime version it was authored against.</li></ul><p>The player itself has a palette control, so you can preview a recolour before downloading anything.</p><h2>5. Choosing a download format</h2><div class="doc__table"><table><thead><tr><th>Format</th><th>What it is</th><th>Reach for it when</th></tr></thead><tbody><tr><td>dotLottie (<code>.lottie</code>)</td><td>A zipped bundle holding the animation plus its images and themes. In a typical listing, 34 KB against 273 KB for the same animation.</td><td>Web, React, Vue and any modern runtime. The default choice.</td></tr><tr><td>Lottie JSON (<code>.json</code>)</td><td>The plain, standard Lottie file. Largest of the two, widest runtime support.</td><td>Flutter, React Native, and any older player. Also when you need to hand-edit the file.</td></tr><tr><td>Optimized dotLottie / JSON</td><td>Same animation, machine-compressed further. Marked with a star.</td><td>Only on a paid plan.</td></tr><tr><td>MP4, WebM, MOV</td><td>Rasterised video at a fixed size.</td><td>Video edits, slide decks, app-store previews. Never for interface work.</td></tr><tr><td>GIF</td><td>Rasterised, 8-bit, dithered, large.</td><td>A README or a chat message, nothing else.</td></tr><tr><td>SVG</td><td>A single still frame.</td><td>A static fallback or a thumbnail.</td></tr></tbody></table></div><p>The rule of thumb: <strong>dotLottie unless the runtime cannot read it</strong>. It is one file rather than a JSON plus loose images, and the size difference is roughly eight-fold.</p><h2>6. The licence</h2><p>Free animations are released under the <strong>Lottie Simple License</strong>, stated on each detail panel as &ldquo;Free to use under the Lottie Simple License&rdquo;. In practice it lets you download, reproduce, modify, publish, distribute and publicly display the file, <strong>including commercially</strong> &mdash; a paid app, a client website, a product demo are all fine.</p><ul><li><strong>Attribution is not required</strong>, but crediting the animator is encouraged. If you do credit them, put it somewhere end users can actually see.</li><li><strong>You may modify the file</strong> &mdash; recolour it, retime it, strip layers.</li><li><strong>You may not compile the catalogue.</strong> The licence does not grant the right to collect LottieFiles animations in order to build a competing or similar service; redistributing the animation as your own stock asset is the case it exists to block.</li><li><strong>Premium animations are not covered.</strong> They carry a separate licence tied to a subscription.</li></ul><p>Anything you are unsure about &mdash; a logo lookalike, an obviously traced brand character &mdash; is worth checking against the <a href="https://lottiefiles.com/page/license" target="_blank" rel="noopener noreferrer">licence page</a>. Uploads are community-submitted, and each panel carries a <em>Report animation</em> link for a reason.</p><h2>7. Using it in Flutter</h2><p>Flutter's <code>lottie</code> package reads Lottie JSON directly, so download the <strong>Lottie JSON</strong> export for Flutter targets. Add the dependency:</p><pre><code>dependencies:
  flutter:
    sdk: flutter
  lottie: ^3.5.1</code></pre><p>Drop the file into an assets folder and declare it:</p><pre><code>flutter:
  assets:
    - assets/lottie/</code></pre><p>The simplest render loops forever on its own:</p><pre><code>import 'package:lottie/lottie.dart';

Lottie.asset(
  'assets/lottie/loading.json',
  width: 160,
  height: 160,
  repeat: true,
)</code></pre><p>For a one-shot animation &mdash; a success check, a like button &mdash; drive it with a controller so you decide when it plays. Take the duration from the composition rather than hard-coding it, or your animation will run at the wrong speed the moment you swap the file:</p><pre><code>class SuccessCheck extends StatefulWidget {
  const SuccessCheck({super.key});

  @override
  State&lt;SuccessCheck&gt; createState() =&gt; _SuccessCheckState();
}

class _SuccessCheckState extends State&lt;SuccessCheck&gt;
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller =
      AnimationController(vsync: this);

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Lottie.asset(
      'assets/lottie/success.json',
      controller: _controller,
      onLoaded: (composition) {
        _controller
          ..duration = composition.duration
          ..forward();
      },
    );
  }
}</code></pre><p>If you would rather ship the smaller dotLottie file, the package can read it with a decoder that picks the JSON out of the archive:</p><pre><code>import 'package:collection/collection.dart';
import 'package:lottie/lottie.dart';

Future&lt;LottieComposition?&gt; dotLottieDecoder(List&lt;int&gt; bytes) {
  return LottieComposition.decodeZip(
    bytes,
    filePicker: (files) =&gt; files.firstWhereOrNull(
      (f) =&gt; f.name.startsWith('animations/') &amp;&amp; f.name.endsWith('.json'),
    ),
  );
}

Lottie.asset(
  'assets/lottie/loading.lottie',
  decoder: dotLottieDecoder,
)</code></pre><h2>8. Using it in React</h2><p>The current player is <code>@lottiefiles/dotlottie-react</code>, a WebAssembly runtime that plays both <code>.lottie</code> and <code>.json</code>:</p><pre><code>npm install @lottiefiles/dotlottie-react</code></pre><pre><code>import { DotLottieReact } from '@lottiefiles/dotlottie-react'

export function Loader() {
  return (
    &lt;DotLottieReact
      src="/animations/loading.lottie"
      autoplay
      loop
      style={{ width: 160, height: 160 }}
    /&gt;
  )
}</code></pre><p>To control playback yourself, capture the player instance through <code>dotLottieRefCallback</code> and call <code>play()</code>, <code>pause()</code>, <code>stop()</code> or <code>setFrame()</code> on it:</p><pre><code>import { useState } from 'react'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'

export function HoverPlay() {
  const [player, setPlayer] = useState(null)

  return (
    &lt;button
      onMouseEnter={() =&gt; player?.play()}
      onMouseLeave={() =&gt; player?.stop()}
    &gt;
      &lt;DotLottieReact
        src="/animations/arrow.lottie"
        dotLottieRefCallback={setPlayer}
      /&gt;
    &lt;/button&gt;
  )
}</code></pre><p>Serve the file from your own <code>public/</code> folder. Pointing <code>src</code> at someone else's CDN URL means your interface breaks the day that file moves.</p><h2>9. Using it on a plain page</h2><p>Outside a framework, the same runtime ships as a custom element:</p><pre><code>npm install @lottiefiles/dotlottie-wc</code></pre><pre><code>import '@lottiefiles/dotlottie-wc'</code></pre><pre><code>&lt;dotlottie-wc
  src="/animations/loading.lottie"
  autoplay
  loop
  style="width: 160px; height: 160px"
&gt;&lt;/dotlottie-wc&gt;</code></pre><p>Give the element an explicit width and height. Without them the animation loads at its artboard size and the page reflows once it arrives.</p><h2>10. Editing before you ship</h2><p>Two buttons on the detail panel do more than they look like:</p><ul><li><strong>Edit</strong> opens the animation in LottieFiles' web editor, where you can recolour layers, trim the timeline and re-export. Recolouring here beats filtering in CSS, because the exported file carries the new palette on every platform.</li><li><strong>Save animation</strong> puts the file in your workspace, which is what unlocks the <em>Asset link &amp; Embed</em> panel &mdash; a hosted URL you can point at from React, Vue, iOS, Android, Framer, Webflow, Wix or Notion, and update in place without redeploying. It needs an account, and it makes your animation dependent on their uptime; for anything on a critical path, download the file and ship it as an asset instead.</li></ul><h2>11. Before you ship the animation</h2><ul><li><strong>Budget the size.</strong> A loader or a button state should stay under about 50 KB. Empty-state illustrations can be larger, but check them on a slow connection first.</li><li><strong>Check the layer count</strong> on anything that plays during a scroll or a transition. High layer counts are the usual cause of Lottie jank on low-end devices.</li><li><strong>Honour reduced motion.</strong> Looping animation is exactly what that setting is about:</li></ul><pre><code>@media (prefers-reduced-motion: reduce) {
  .hero-animation {
    display: none;
  }
}</code></pre><ul><li><strong>Do not loop decoration forever.</strong> A permanently animating illustration next to body text costs attention on every visit. Loop loaders; play everything else once.</li><li><strong>Keep one visual family.</strong> Same author, or at least the same line weight and palette, exactly as you would with an icon set.</li><li><strong>Give it a text alternative.</strong> A Lottie is decorative to a screen reader; if it carries meaning &mdash; a success state, a progress indicator &mdash; the meaning has to exist in text too.</li></ul><div class="doc__refs"><h2>Official references</h2><ul><li><a href="https://lottiefiles.com/free-animations" target="_blank" rel="noopener noreferrer">LottieFiles &mdash; Free Animations</a></li><li><a href="https://lottiefiles.com/page/license" target="_blank" rel="noopener noreferrer">Lottie Simple License</a></li><li><a href="https://pub.dev/packages/lottie" target="_blank" rel="noopener noreferrer">lottie &mdash; Flutter package</a></li><li><a href="https://www.npmjs.com/package/@lottiefiles/dotlottie-react" target="_blank" rel="noopener noreferrer">@lottiefiles/dotlottie-react</a></li><li><a href="https://developers.lottiefiles.com" target="_blank" rel="noopener noreferrer">LottieFiles Developer Portal</a></li></ul></div>`}
        />
      ),
      km: (
        <StaticDoc
          html={`<p class="doc__lede">Lottie គឺជាចលនា vector ដែលរក្សាទុកជា JSON &mdash; ជាធម្មតា export ចេញពី After Effects &mdash; ហើយ runtime គូរវាឡើងវិញតាមគុណភាពបង្ហាញរបស់ឧបករណ៍។ នេះជាមូលហេតុដែល loading spinner មានទំហំត្រឹម ៣០ KB ជំនួសឲ្យវីដេអូ ២ MB, នៅតែច្បាស់លើគ្រប់អេក្រង់ និងអាចប្តូរពណ៌ ឬផ្អាកបានក្នុង code។ <a href="https://lottiefiles.com/free-animations" target="_blank" rel="noopener noreferrer">lottiefiles.com/free-animations</a> គឺជាកាតាឡុកសាធារណៈនៃឯកសារទាំងនោះ។ ជំនាញពីរដែលគួររៀនគឺ ការបែងចែកស្នាដៃឥតគិតថ្លៃពីស្នាដៃ premium និងការជ្រើសរើសទ្រង់ទ្រាយ export ឲ្យត្រូវ &mdash; ចលនាតែមួយត្រូវបានផ្តល់ជាឯកសារ JSON ២៧៣ KB ឬជា dotLottie ៣៤ KB ហើយមនុស្សភាគច្រើនទាញយកមួយធំដោយទម្លាប់។</p><h2>១. ទំព័រនេះជាអ្វី</h2><p>ទំព័របើកជាមួយ <strong>Explore Free Lottie Animations</strong>៖ ប្រអប់ស្វែងរក, ជួរ tag chips និង grid នៃការ upload ពីសហគមន៍ដែលមិនចេះចប់ &mdash; ជាង បីពាន់ទំព័រ។ ការរុករករងបែងចែកគេហទំព័រជា <code>Animations</code>, <code>Motion templates</code>, <code>Hire Lottie Animators</code>, <code>Marketplace</code>, <code>Categories</code>, <code>Collections</code> និង <code>Publish animation</code>។ មគ្គុទ្ទេសក៍នេះនិយាយអំពីមួយទីមួយ។</p><p>ការ upload មកពីអ្នករចនា មិនមែនពីបុគ្គលិក LottieFiles ទេ ដូច្នេះគុណភាពប្រែប្រួលច្រើនជាង icon set ដែលបានជ្រើសរើសរួច។ លេខរាប់ការទាញយកដែលបោះពុម្ពលើកាតនីមួយៗ គឺជាសញ្ញាគុណភាពដែលស្មោះត្រង់បំផុតលើទំព័រនេះ៖ ចលនាដែលមានការទាញយករាប់ពាន់ ធ្លាប់ឆ្លងកាត់ build របស់អ្នកដទៃរួចមកហើយ។</p><h2>២. ឥតគិតថ្លៃ និង premium នៅក្នុង grid តែមួយ</h2><p>Grid លាយបញ្ចូលគ្នាទាំងពីរកម្រិត។ <strong>ស្លាកមកុដពណ៌មាស</strong> នៅជ្រុងខាងលើស្តាំនៃកាត បង្ហាញថាជាចលនា premium ចំណែកកាតដែលគ្មានវាគឺឥតគិតថ្លៃ។ មានឧបករណ៍ពីរនៅខាងលើ grid ខាងស្តាំ៖</p><ul><li><strong>Free &amp; Premium</strong> &mdash; dropdown ដែលបង្រួម grid ត្រឹមចលនាឥតគិតថ្លៃប៉ុណ្ណោះ។ កំណត់វាមុនគេ នោះអ្នកនឹងមិនបើកទំព័រលម្អិតដែលអ្នកប្រើមិនបានឡើយ។</li><li><strong>គំរូពណ៌</strong> &mdash; ត្រងតាមពណ៌លេចធ្លោ ដែលជាវិធីលឿនបំផុតដើម្បីរកអ្វីមួយដែលសមនឹង brand របស់អ្នកស្រាប់ ជំនួសឲ្យការប្តូរពណ៌ពេលក្រោយ។</li></ul><p class="doc__note">ចលនាឥតគិតថ្លៃ និង <em>ទ្រង់ទ្រាយ</em> ឥតគិតថ្លៃ គឺជារឿងពីរផ្សេងគ្នា។ ទោះលើចលនាឥតគិតថ្លៃក៏ដោយ ធាតុពីរដែលមានផ្កាយក្នុងបញ្ជីទាញយក &mdash; <strong>Optimized dotLottie</strong> និង <strong>Optimized Lottie JSON</strong> &mdash; ជាភាពងាយស្រួលដែលត្រូវបង់ប្រាក់។ dotLottie និង Lottie JSON ដែលគ្មានផ្កាយនៅខាងក្រោមគឺជាការទាញយកឥតគិតថ្លៃ ហើយវាជាអ្វីដែលមគ្គុទ្ទេសក៍នេះប្រើ។</p><h2>៣. ការស្វែងរកចលនាដែលត្រូវការ</h2><p>មានវិធីបី តាមលំដាប់ភាពជាក់លាក់កើនឡើង៖</p><ul><li><strong>Tag chips</strong> ក្រោមប្រអប់ស្វែងរក &mdash; <code>loading</code>, <code>loader</code>, <code>icon</code>, <code>ui</code>, <code>arrow</code>, <code>success</code>, <code>check</code>, <code>confetti</code>, <code>interactivity</code>, <code>theming</code>។ ល្អសម្រាប់រុករកពេលអ្នកមិនទាន់ដឹងថាចង់បានអ្វី។</li><li><strong>ការស្វែងរក</strong> &mdash; ពាក្យគន្លឹះនីមួយៗក៏ជា URL ពិតដែរ ដូច្នេះអ្នកអាចលោតត្រង់ទៅប្រធានបទ និង bookmark វា៖ <code>https://lottiefiles.com/free-animations/loading</code>, <code>.../success</code>, <code>.../confetti</code>។</li><li><strong>Related animations</strong> នៅខាងក្រោមទំព័រលម្អិត &mdash; នេះជាមុខងារដែលគេប្រើមិនសូវគ្រប់គ្រាន់។ រូបភាពចលនាពីអ្នកនិពន្ធផ្សេងគ្នាមិនស៊ីគ្នា ដូចរូបតំណាងពី icon set ពីរផ្សេងគ្នាមិនស៊ីគ្នាដែរ។ រកគំនូរមួយដែលអ្នកចូលចិត្ត រួចយកឯកសារដែលនៅសល់ពីអ្នកនិពន្ធតែមួយតាមរយៈជួរ related។</li></ul><p>ផ្ទាំង <strong>Featured</strong>, <strong>Popular</strong> និង <strong>Recent</strong> តម្រៀប grid ឡើងវិញ។ Popular ជាជម្រើសលំនាំដើមដ៏មានប្រយោជន៍សម្រាប់ការងារផលិតកម្ម ចំណែក Recent បង្ហាញការ upload ដែលគ្មាននរណាសាកល្បងនៅឡើយ។</p><h2>៤. ការអានផ្ទាំងព័ត៌មានចលនា</h2><p>ចុចលើកាតនឹងបើកផ្ទាំងលម្អិតដែលមាន player ផ្ទាល់ និងផ្ទាំងបី៖ <strong>Download</strong>, <strong>Asset &amp; Embed</strong> និង <strong>Comments</strong>។ ក្រោម <em>Asset &amp; Embed</em> មាន block <strong>Animation info</strong> ដែលគួរអានមុនពេលសម្រេចចិត្ត៖</p><ul><li><strong>Frame rate</strong> និង <strong>Frames</strong> ផ្តល់រយៈពេលពិត &mdash; ៦០១ frames ក្នុង ៦០ FPS គឺជា loop ដប់វិនាទី ដែលវែងពេកសម្រាប់ស្ថានភាពប៊ូតុង តែសមរម្យសម្រាប់រូបភាព empty-state។</li><li><strong>Layers</strong> គឺជាថ្លៃដើមប្រហាក់ប្រហែលក្នុងមួយ frame។ Loader ប្រាំពីរ layer មិនអស់ថវិកាលើឧបករណ៍ណាទេ ចំណែករូបភាពពីររយ layer នឹងធ្លាក់ frame លើទូរសព្ទ Android កម្រិតមធ្យម។</li><li><strong>Resolution</strong> គឺជា artboard ដែលចលនាត្រូវបានគូរលើ។ វាពង្រីកបានជា vector ប៉ុន្តែសមាមាត្រត្រូវបានកំណត់ &mdash; ចលនា 1080&times;608 នឹងមិនដែលដាក់បានស្អាតក្នុងប្រអប់ avatar ការ៉េឡើយ។</li><li><strong>Created with</strong> និង <strong>Player</strong> ប្រាប់អ្នកពីអ្វីដែលបង្កើតឯកសារ និង runtime កំណែណាដែលវាត្រូវបានសរសេរសម្រាប់។</li></ul><p>Player ខ្លួនឯងមានឧបករណ៍ប្តូរពណ៌ ដូច្នេះអ្នកអាចមើលការប្តូរពណ៌ជាមុនមុននឹងទាញយកអ្វីទាំងអស់។</p><h2>៥. ការជ្រើសរើសទ្រង់ទ្រាយទាញយក</h2><div class="doc__table"><table><thead><tr><th>ទ្រង់ទ្រាយ</th><th>វាជាអ្វី</th><th>ប្រើពេលណា</th></tr></thead><tbody><tr><td>dotLottie (<code>.lottie</code>)</td><td>កញ្ចប់ zip ដែលផ្ទុកចលនាបូកនឹងរូបភាព និង theme របស់វា។ ក្នុងបញ្ជីធម្មតា ៣៤ KB ធៀបនឹង ២៧៣ KB សម្រាប់ចលនាតែមួយ។</td><td>Web, React, Vue និង runtime ទំនើបណាមួយ។ ជាជម្រើសលំនាំដើម។</td></tr><tr><td>Lottie JSON (<code>.json</code>)</td><td>ឯកសារ Lottie ស្តង់ដារធម្មតា។ ធំជាងក្នុងចំណោមពីរ តែគាំទ្រ runtime ទូលំទូលាយបំផុត។</td><td>Flutter, React Native និង player ចាស់ណាមួយ។ ក៏ប្រើពេលអ្នកត្រូវកែឯកសារដោយដៃ។</td></tr><tr><td>Optimized dotLottie / JSON</td><td>ចលនាដដែល បង្ហាប់បន្ថែមដោយម៉ាស៊ីន។ សម្គាល់ដោយផ្កាយ។</td><td>តែលើគម្រោងបង់ប្រាក់ប៉ុណ្ណោះ។</td></tr><tr><td>MP4, WebM, MOV</td><td>វីដេអូ raster ក្នុងទំហំថេរ។</td><td>ការកាត់តវីដេអូ, slide deck, ការមើលជាមុនលើ app store។ កុំប្រើសម្រាប់ការងារ interface។</td></tr><tr><td>GIF</td><td>Raster, ៨ bit, dither, ទំហំធំ។</td><td>README ឬសារជជែក គ្មានអ្វីផ្សេងទៀត។</td></tr><tr><td>SVG</td><td>Frame ស្ថិតតែមួយ។</td><td>ជម្រើសបម្រុងស្ថិត ឬ thumbnail។</td></tr></tbody></table></div><p>គោលការណ៍មេដៃ៖ <strong>ប្រើ dotLottie លុះត្រាតែ runtime អានវាមិនបាន</strong>។ វាជាឯកសារតែមួយ ជំនួស JSON បូករូបភាពរាយប៉ាយ ហើយភាពខុសគ្នានៃទំហំប្រហែលប្រាំបីដង។</p><h2>៦. អាជ្ញាបណ្ណ</h2><p>ចលនាឥតគិតថ្លៃត្រូវបានចេញផ្សាយក្រោម <strong>Lottie Simple License</strong> ដែលបញ្ជាក់លើផ្ទាំងលម្អិតនីមួយៗថា &ldquo;Free to use under the Lottie Simple License&rdquo;។ ជាក់ស្តែង វាអនុញ្ញាតឲ្យអ្នកទាញយក, ផលិតឡើងវិញ, កែប្រែ, បោះពុម្ពផ្សាយ, ចែកចាយ និងបង្ហាញជាសាធារណៈនូវឯកសារនោះ <strong>រួមទាំងក្នុងគោលបំណងពាណិជ្ជកម្ម</strong> &mdash; កម្មវិធីបង់ប្រាក់, គេហទំព័រអតិថិជន, ការបង្ហាញផលិតផល សុទ្ធតែបានទាំងអស់។</p><ul><li><strong>មិនតម្រូវឲ្យដាក់ឈ្មោះអ្នកនិពន្ធទេ</strong> ប៉ុន្តែការផ្តល់កិត្តិយសដល់អ្នកធ្វើចលនាត្រូវបានលើកទឹកចិត្ត។ បើអ្នកដាក់ ត្រូវដាក់កន្លែងដែលអ្នកប្រើប្រាស់មើលឃើញពិតប្រាកដ។</li><li><strong>អ្នកអាចកែប្រែឯកសារបាន</strong> &mdash; ប្តូរពណ៌, កែពេលវេលា, ដក layer។</li><li><strong>អ្នកមិនអាចប្រមូលកាតាឡុកបានទេ។</strong> អាជ្ញាបណ្ណមិនផ្តល់សិទ្ធិប្រមូលចលនា LottieFiles ដើម្បីបង្កើតសេវាកម្មប្រកួតប្រជែង ឬស្រដៀងគ្នាឡើយ ហើយការចែកចាយចលនាឡើងវិញជា stock asset របស់ខ្លួន គឺជាករណីដែលវាមានបំណងហាមឃាត់។</li><li><strong>ចលនា premium មិនស្ថិតក្នុងនេះទេ។</strong> វាមានអាជ្ញាបណ្ណដាច់ដោយឡែកភ្ជាប់នឹងការជាវ។</li></ul><p>អ្វីដែលអ្នកមិនប្រាកដ &mdash; រូបស្រដៀង logo, តួអង្គ brand ដែលច្បាស់ថាត្រូវបានចម្លង &mdash; គួរពិនិត្យធៀបនឹង <a href="https://lottiefiles.com/page/license" target="_blank" rel="noopener noreferrer">ទំព័រអាជ្ញាបណ្ណ</a>។ ការ upload មកពីសហគមន៍ ហើយផ្ទាំងនីមួយៗមានតំណ <em>Report animation</em> ដោយមានមូលហេតុ។</p><h2>៧. ការប្រើក្នុង Flutter</h2><p>Package <code>lottie</code> របស់ Flutter អាន Lottie JSON ដោយផ្ទាល់ ដូច្នេះសម្រាប់គោលដៅ Flutter ត្រូវទាញយក export <strong>Lottie JSON</strong>។ បន្ថែម dependency៖</p><pre><code>dependencies:
  flutter:
    sdk: flutter
  lottie: ^3.5.1</code></pre><p>ដាក់ឯកសារក្នុងថត assets ហើយប្រកាសវា៖</p><pre><code>flutter:
  assets:
    - assets/lottie/</code></pre><p>ការបង្ហាញសាមញ្ញបំផុត loop ដោយខ្លួនឯងរហូត៖</p><pre><code>import 'package:lottie/lottie.dart';

Lottie.asset(
  'assets/lottie/loading.json',
  width: 160,
  height: 160,
  repeat: true,
)</code></pre><p>សម្រាប់ចលនាលេងតែម្តង &mdash; សញ្ញាធីកជោគជ័យ, ប៊ូតុង like &mdash; ត្រូវបញ្ជាវាដោយ controller ដើម្បីឲ្យអ្នកសម្រេចថាពេលណាវាលេង។ យករយៈពេលពី composition ជំនួសការសរសេរតម្លៃថេរ បើមិនដូច្នេះទេចលនានឹងលេងខុសល្បឿនភ្លាមពេលអ្នកប្តូរឯកសារ៖</p><pre><code>class SuccessCheck extends StatefulWidget {
  const SuccessCheck({super.key});

  @override
  State&lt;SuccessCheck&gt; createState() =&gt; _SuccessCheckState();
}

class _SuccessCheckState extends State&lt;SuccessCheck&gt;
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller =
      AnimationController(vsync: this);

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Lottie.asset(
      'assets/lottie/success.json',
      controller: _controller,
      onLoaded: (composition) {
        _controller
          ..duration = composition.duration
          ..forward();
      },
    );
  }
}</code></pre><p>បើអ្នកចង់ដាក់ឯកសារ dotLottie តូចជាង package អាចអានវាបានដោយប្រើ decoder ដែលជ្រើសយក JSON ចេញពី archive៖</p><pre><code>import 'package:collection/collection.dart';
import 'package:lottie/lottie.dart';

Future&lt;LottieComposition?&gt; dotLottieDecoder(List&lt;int&gt; bytes) {
  return LottieComposition.decodeZip(
    bytes,
    filePicker: (files) =&gt; files.firstWhereOrNull(
      (f) =&gt; f.name.startsWith('animations/') &amp;&amp; f.name.endsWith('.json'),
    ),
  );
}

Lottie.asset(
  'assets/lottie/loading.lottie',
  decoder: dotLottieDecoder,
)</code></pre><h2>៨. ការប្រើក្នុង React</h2><p>Player បច្ចុប្បន្នគឺ <code>@lottiefiles/dotlottie-react</code> ដែលជា runtime WebAssembly លេងបានទាំង <code>.lottie</code> និង <code>.json</code>៖</p><pre><code>npm install @lottiefiles/dotlottie-react</code></pre><pre><code>import { DotLottieReact } from '@lottiefiles/dotlottie-react'

export function Loader() {
  return (
    &lt;DotLottieReact
      src="/animations/loading.lottie"
      autoplay
      loop
      style={{ width: 160, height: 160 }}
    /&gt;
  )
}</code></pre><p>ដើម្បីបញ្ជាការលេងដោយខ្លួនឯង ចាប់យក instance របស់ player តាម <code>dotLottieRefCallback</code> រួចហៅ <code>play()</code>, <code>pause()</code>, <code>stop()</code> ឬ <code>setFrame()</code> លើវា៖</p><pre><code>import { useState } from 'react'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'

export function HoverPlay() {
  const [player, setPlayer] = useState(null)

  return (
    &lt;button
      onMouseEnter={() =&gt; player?.play()}
      onMouseLeave={() =&gt; player?.stop()}
    &gt;
      &lt;DotLottieReact
        src="/animations/arrow.lottie"
        dotLottieRefCallback={setPlayer}
      /&gt;
    &lt;/button&gt;
  )
}</code></pre><p>បម្រើឯកសារពីថត <code>public/</code> របស់អ្នកផ្ទាល់។ ការចង្អុល <code>src</code> ទៅ URL CDN របស់អ្នកដទៃ មានន័យថា interface របស់អ្នកនឹងខូចនៅថ្ងៃដែលឯកសារនោះផ្លាស់ទី។</p><h2>៩. ការប្រើលើទំព័រធម្មតា</h2><p>នៅក្រៅ framework runtime ដដែលមកជា custom element៖</p><pre><code>npm install @lottiefiles/dotlottie-wc</code></pre><pre><code>import '@lottiefiles/dotlottie-wc'</code></pre><pre><code>&lt;dotlottie-wc
  src="/animations/loading.lottie"
  autoplay
  loop
  style="width: 160px; height: 160px"
&gt;&lt;/dotlottie-wc&gt;</code></pre><p>ត្រូវផ្តល់ទទឹង និងកម្ពស់ច្បាស់លាស់ដល់ element។ បើគ្មានទេ ចលនាផ្ទុកតាមទំហំ artboard របស់វា ហើយទំព័រនឹងរៀបចំឡើងវិញពេលវាមកដល់។</p><h2>១០. ការកែសម្រួលមុនដាក់ប្រើ</h2><p>ប៊ូតុងពីរនៅលើផ្ទាំងលម្អិតធ្វើបានច្រើនជាងមើលទៅ៖</p><ul><li><strong>Edit</strong> បើកចលនាក្នុង web editor របស់ LottieFiles ជាកន្លែងដែលអ្នកអាចប្តូរពណ៌ layer, កាត់ timeline និង export ឡើងវិញ។ ការប្តូរពណ៌នៅទីនេះល្អជាងការត្រងក្នុង CSS ព្រោះឯកសារដែល export ចេញយកពណ៌ថ្មីទៅគ្រប់ platform។</li><li><strong>Save animation</strong> ដាក់ឯកសារក្នុង workspace របស់អ្នក ដែលជាអ្វីដែលបើក panel <em>Asset link &amp; Embed</em> &mdash; URL ដែល host រួច អ្នកអាចចង្អុលទៅពី React, Vue, iOS, Android, Framer, Webflow, Wix ឬ Notion និងធ្វើបច្ចុប្បន្នភាពនៅនឹងកន្លែងដោយមិនចាំបាច់ deploy ឡើងវិញ។ វាត្រូវការគណនី ហើយធ្វើឲ្យចលនារបស់អ្នកអាស្រ័យលើដំណើរការម៉ាស៊ីនមេរបស់ពួកគេ។ សម្រាប់អ្វីដែលស្ថិតលើផ្លូវសំខាន់ ត្រូវទាញយកឯកសារ ហើយដាក់វាជា asset ជំនួសវិញ។</li></ul><h2>១១. មុនពេលដាក់ចលនាដំណើរការ</h2><ul><li><strong>កំណត់ថវិកាទំហំ។</strong> Loader ឬស្ថានភាពប៊ូតុងគួរនៅក្រោមប្រហែល ៥០ KB។ រូបភាព empty-state អាចធំជាង តែត្រូវសាកល្បងលើការតភ្ជាប់យឺតជាមុនសិន។</li><li><strong>ពិនិត្យចំនួន layer</strong> លើអ្វីដែលលេងកំឡុងពេល scroll ឬ transition។ ចំនួន layer ច្រើនជាមូលហេតុធម្មតានៃការញាក់របស់ Lottie លើឧបករណ៍កម្រិតទាប។</li><li><strong>គោរពការកាត់បន្ថយចលនា។</strong> ចលនាដែល loop រហូតគឺជាអ្វីដែលការកំណត់នោះនិយាយអំពី៖</li></ul><pre><code>@media (prefers-reduced-motion: reduce) {
  .hero-animation {
    display: none;
  }
}</code></pre><ul><li><strong>កុំ loop គ្រឿងតុបតែងរហូត។</strong> រូបភាពដែលចលនាមិនឈប់នៅក្បែរអត្ថបទ ចំណាយការផ្តោតអារម្មណ៍គ្រប់ដងដែលចូលមើល។ Loop តែ loader ចំណែកអ្វីផ្សេងទៀតលេងតែម្តង។</li><li><strong>រក្សាគ្រួសារមើលឃើញតែមួយ។</strong> អ្នកនិពន្ធតែមួយ ឬយ៉ាងហោចណាស់កម្រាស់បន្ទាត់ និងពណ៌ដូចគ្នា ដូចអ្វីដែលអ្នកធ្វើជាមួយ icon set។</li><li><strong>ផ្តល់ជម្រើសអត្ថបទ។</strong> Lottie គឺជាគ្រឿងតុបតែងសម្រាប់ screen reader បើវាផ្ទុកអត្ថន័យ &mdash; ស្ថានភាពជោគជ័យ, សូចនាករវឌ្ឍនភាព &mdash; អត្ថន័យនោះត្រូវតែមានជាអត្ថបទផងដែរ។</li></ul><div class="doc__refs"><h2>ឯកសារយោងផ្លូវការ</h2><ul><li><a href="https://lottiefiles.com/free-animations" target="_blank" rel="noopener noreferrer">LottieFiles &mdash; Free Animations</a></li><li><a href="https://lottiefiles.com/page/license" target="_blank" rel="noopener noreferrer">Lottie Simple License</a></li><li><a href="https://pub.dev/packages/lottie" target="_blank" rel="noopener noreferrer">lottie &mdash; Flutter package</a></li><li><a href="https://www.npmjs.com/package/@lottiefiles/dotlottie-react" target="_blank" rel="noopener noreferrer">@lottiefiles/dotlottie-react</a></li><li><a href="https://developers.lottiefiles.com" target="_blank" rel="noopener noreferrer">LottieFiles Developer Portal</a></li></ul></div>`}
        />
      ),
    },
  },
  {
    id: 'doc-25',
    slug: 'docker-docs',
    title: {
      en: 'Docker Documentation Guide',
      km: 'មគ្គុទ្ទេសក៍ឯកសារ Docker',
    },
    categoryId: 'development-tools',
    body: {
      en: (
        <StaticDoc
          html={`<p class="doc__lede"><a href="https://docs.docker.com/" target="_blank" rel="noopener noreferrer">docs.docker.com</a> is the official manual for everything Docker ships: the Engine and CLI that run containers, Docker Desktop, Build and Buildx, Compose, Docker Hub, Scout, Hardened Images and, more recently, Model Runner and Sandboxes for AI work. It is large, and most projects only ever need a fraction of it. This guide maps the site, then walks the path every project actually takes: install, run a container, write a Dockerfile, build, wire services together with Compose, ship the image, and keep it secure.</p><div class="doc__note">A container is not a small virtual machine. It is an ordinary process on the host kernel, isolated with namespaces and limited with cgroups. Keeping that in mind explains most surprises: a container stops when its main process exits, <code>localhost</code> inside it means the container itself, and anything written outside a volume disappears when the container is removed.</div><h2>1. How the site is organised</h2><p>The home page splits into four areas, plus a <strong>What's new</strong> feed of dated release notes that is worth skimming once a month.</p><div class="doc__table"><table><thead><tr><th>Area</th><th>What is there</th><th>Read it when</th></tr></thead><tbody><tr><td>Get started</td><td>Core concepts (containers, images, registries, Compose), the first tutorial, and a tutorial for running an AI agent in a sandbox</td><td>You are new to Docker, or onboarding someone who is</td></tr><tr><td>Guides</td><td>Task walkthroughs per language and workflow &mdash; containerise a Node, Python, Go, Java or .NET app, set up CI/CD, run tests</td><td>You have a real application to containerise</td></tr><tr><td>Manuals</td><td>Per-product documentation: Desktop, Engine, Build, Compose, Hub, Scout, Hardened Images, Model Runner, Sandboxes</td><td>You need to configure or deeply understand one product</td></tr><tr><td>Reference</td><td>Every CLI command, Dockerfile instruction, Compose file key, and the Engine API</td><td>You know what you want and need the exact flag or key</td></tr></tbody></table></div><p>Go to <strong>Reference</strong> first when you hit a specific error or flag, and to <strong>Guides</strong> when the question is &ldquo;how do I set up X&rdquo;.</p><h2>2. Core concepts</h2><div class="doc__table"><table><thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody><tr><td>Image</td><td>A read-only, layered template: a filesystem plus metadata such as the default command, environment and ports. Built from a Dockerfile, named <code>name:tag</code>, and identified exactly by an immutable digest.</td></tr><tr><td>Container</td><td>A running or stopped instance of an image, with its own writable layer, network and process space.</td></tr><tr><td>Dockerfile</td><td>The build recipe. Each instruction produces a layer, and unchanged layers are reused from cache.</td></tr><tr><td>Registry</td><td>A server that stores images. Docker Hub is the default; GHCR, ECR, Artifact Registry and <code>dhi.io</code> are others.</td></tr><tr><td>Volume</td><td>Storage managed by Docker that outlives any container. Where databases keep their data.</td></tr><tr><td>Network</td><td>A virtual network. Containers on the same user-defined network reach each other by name.</td></tr><tr><td>Compose</td><td>A YAML file, <code>compose.yaml</code>, describing several containers with their networks and volumes, run as one application.</td></tr></tbody></table></div><h2>3. Install</h2><h3>Docker Desktop (macOS, Windows, Linux)</h3><p>Desktop runs the Engine inside a lightweight VM and bundles the CLI, Compose, Buildx, Scout, Model Runner and a GUI. Download the installer for your platform from the Docker Desktop manual. On Windows it uses the WSL 2 backend.</p><p>Desktop is free for personal use, education, non-commercial open source and small businesses &mdash; fewer than 250 employees <em>and</em> less than US$10 million in annual revenue. Larger organisations need a paid subscription.</p><h3>Docker Engine (Linux servers)</h3><pre><code>curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh</code></pre><p>The convenience script is fine for a development box or a throwaway VM. For production servers, follow the per-distribution steps in the Engine install manual so updates arrive through the package manager.</p><h3>Verify</h3><pre><code>docker version
docker run hello-world</code></pre><p><code>docker version</code> should print both a <strong>Client</strong> and a <strong>Server</strong> section. If only the client appears, the daemon is not running &mdash; see Troubleshooting.</p><h2>4. Run your first container</h2><pre><code>docker run -d --name welcome -p 8080:80 docker/welcome-to-docker
docker ps
docker logs welcome
docker exec -it welcome sh
docker stop welcome
docker rm welcome</code></pre><p><code>-d</code> runs it in the background, <code>--name</code> gives a stable handle instead of a random one, and <code>-p HOST:CONTAINER</code> publishes a port &mdash; open <code>http://localhost:8080</code>. <code>docker ps</code> lists running containers; add <code>-a</code> to include stopped ones. <code>docker exec -it ... sh</code> opens a shell inside a running container, which is the fastest way to see what an image really contains.</p><p>For one-off commands, add <code>--rm</code> to <code>docker run</code> so the container is removed as soon as it exits.</p><h2>5. Write a Dockerfile</h2><p>In an existing project, let the CLI generate a starting point:</p><pre><code>docker init</code></pre><p><code>docker init</code> detects the language, asks a few questions, and writes a <code>Dockerfile</code>, <code>compose.yaml</code>, <code>.dockerignore</code> and <code>README.Docker.md</code> that follow current best practice. Read what it produced instead of treating it as finished.</p><p>A production Dockerfile for a Node app, using a multi-stage build so build tools never reach the final image:</p><pre><code># syntax=docker/dockerfile:1
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]</code></pre><p>The order is deliberate. The manifest and lockfile are copied before the source, so the <code>npm ci</code> layer stays cached until dependencies actually change; editing one source file rebuilds only the layers after <code>COPY . .</code>.</p><p>Always add a <code>.dockerignore</code>. Without it, <code>node_modules</code>, <code>.git</code> and local <code>.env</code> files are sent to the builder and can end up inside the image:</p><pre><code>node_modules
.git
.env*
dist
Dockerfile
compose.yaml</code></pre><p>The instructions you will use most: <code>FROM</code> picks the base image, <code>WORKDIR</code> sets the directory, <code>COPY</code> adds files, <code>RUN</code> executes at build time, <code>ENV</code> sets variables, <code>EXPOSE</code> documents the port, <code>USER</code> drops root, and <code>CMD</code> sets the default command (<code>ENTRYPOINT</code> when the container should behave like a single executable). Use the exec form, <code>CMD ["node", "server.js"]</code>, so signals reach your process and <code>docker stop</code> shuts it down cleanly.</p><h2>6. Build</h2><pre><code>docker build -t myapp:1.0 .
docker build --target build -t myapp:build .
docker build --no-cache -t myapp:1.0 .
docker image ls
docker history myapp:1.0</code></pre><p><code>--target</code> stops at a named stage, which is handy for running tests in the build stage. <code>docker history</code> shows which layer is responsible for the image size.</p><h3>Build secrets</h3><p>Never pass tokens through <code>ARG</code> or <code>ENV</code>; both are stored in the image history. Mount the secret for a single <code>RUN</code> instead:</p><pre><code>RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci</code></pre><pre><code>docker build --secret id=npmrc,src=$HOME/.npmrc -t myapp:1.0 .</code></pre><h3>Multi-platform images</h3><pre><code>docker buildx build --platform linux/amd64,linux/arm64 -t yourname/myapp:1.0 --push .</code></pre><p>Apple silicon laptops build <code>arm64</code> by default, while most cloud servers run <code>amd64</code>. One multi-platform tag serves both. Docker Build Cloud runs these builds on remote native builders with a shared cache; since Buildx 0.37 the cloud driver is part of standard Buildx, so no separate client is needed.</p><h2>7. Data and networking</h2><pre><code>docker volume create pgdata
docker run -d --name db -e POSTGRES_PASSWORD=secret -v pgdata:/var/lib/postgresql/data postgres:17
docker run --rm -v "$PWD":/work -w /work node:24-alpine npm test</code></pre><p><strong>Named volumes</strong> (<code>pgdata:/path</code>) are managed by Docker and are the right home for database data. <strong>Bind mounts</strong> (<code>"$PWD":/work</code>) map a host folder straight in, which is ideal for development and one-off tools but ties the container to the host's file layout.</p><pre><code>docker network create appnet
docker run -d --name api --network appnet myapp:1.0
docker run --rm --network appnet curlimages/curl http://api:3000/health</code></pre><p>On a user-defined network, containers resolve each other by name. Inside a container, <code>localhost</code> is the container itself; to reach a service running on your own machine from Docker Desktop, use <code>host.docker.internal</code>.</p><h2>8. Docker Compose</h2><p>Compose turns the commands above into one declarative file. Name it <code>compose.yaml</code>. The top-level <code>version:</code> key is obsolete and only produces a warning. Use the <code>docker compose</code> plugin, with a space &mdash; the old standalone <code>docker-compose</code> binary is retired.</p><pre><code>services:
  web:
    build: .
    ports:
      - "8080:3000"
    environment:
      DATABASE_URL: postgres://app:app@db:5432/app
    depends_on:
      db:
        condition: service_healthy
    develop:
      watch:
        - action: sync
          path: ./src
          target: /app/src
        - action: rebuild
          path: package.json

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10

volumes:
  db-data:</code></pre><pre><code>docker compose up -d
docker compose up --build
docker compose ps
docker compose logs -f web
docker compose exec web sh
docker compose down</code></pre><p><code>depends_on</code> with <code>condition: service_healthy</code> waits for the database's healthcheck to pass, not just for its container to start, which removes the classic &ldquo;connection refused on first boot&rdquo; race. Inside the Compose network, <code>web</code> reaches the database at the host name <code>db</code> &mdash; the service name.</p><p><code>docker compose up --watch</code> (or <code>docker compose watch</code>, which keeps app logs separate) applies the <code>develop.watch</code> rules: <code>sync</code> copies changed files into the running container for hot reload, <code>rebuild</code> rebuilds the image when dependencies change, and <code>sync+restart</code> copies then restarts, which suits config files.</p><p>Profiles keep optional services out of the default stack: give a service <code>profiles: [debug]</code> and it only starts with <code>docker compose --profile debug up</code>.</p><div class="doc__note"><code>docker compose down --volumes</code> also deletes named volumes &mdash; in this file, the database. Use plain <code>down</code> day to day.</div><h2>9. Share the image</h2><pre><code>docker login
docker tag myapp:1.0 yourname/myapp:1.0
docker push yourname/myapp:1.0
docker pull yourname/myapp:1.0</code></pre><p>Tag with a real version or a git commit SHA. <code>latest</code> is only the default tag name, not &ldquo;the newest&rdquo;, and deploying it turns every rollback into guesswork. For anything that must never change underneath you, pin by digest: <code>image@sha256:...</code>.</p><h2>10. Secure the image</h2><h3>Docker Hardened Images</h3><p>Docker Hardened Images (DHI) are minimal, continuously patched base images that ship with signed SBOMs, VEX statements and SLSA Build Level 3 provenance. The Community tier is free under Apache 2.0; the paid Select and Enterprise tiers add FIPS and STIG variants and a 7-day fix SLA for critical and high CVEs.</p><pre><code>docker login dhi.io
docker pull dhi.io/python:3.13
docker run --rm dhi.io/python:3.13 python -c "print('Hello from DHI')"</code></pre><p>Runtime variants are distroless &mdash; no shell, no package manager. Install dependencies in a build stage based on the <code>-dev</code> variant, then copy the result into the runtime variant. Swapping only the <code>FROM</code> line of an existing Dockerfile usually fails for exactly that reason.</p><h3>Docker Scout</h3><pre><code>docker scout quickview myapp:1.0
docker scout cves myapp:1.0
docker scout recommendations myapp:1.0
docker scout compare dhi.io/python:3.13 --to python:3.13</code></pre><p><code>quickview</code> summarises vulnerabilities by severity, <code>cves</code> lists them per package, <code>recommendations</code> suggests a smaller or newer base image, and <code>compare</code> shows what a base-image swap would change.</p><h3>Habits that matter more than tools</h3><ul><li>Run as a non-root <code>USER</code> in the final stage.</li><li>Pin base images to a specific version, and rebuild regularly so their security patches actually reach you.</li><li>Keep secrets out of image layers and out of any <code>compose.yaml</code> committed to git.</li><li>Membership of the <code>docker</code> group is equivalent to root on that host. Grant it deliberately, or use rootless mode.</li></ul><h2>11. AI: Model Runner and Sandboxes</h2><h3>Docker Model Runner</h3><p>Model Runner pulls models as OCI artifacts from Docker Hub (the <code>ai/</code> namespace), any OCI registry or Hugging Face, and serves them through OpenAI- and Ollama-compatible APIs. Enable it in Docker Desktop under <strong>Settings &rarr; AI</strong>, or install the <code>docker-model-plugin</code> package with Docker Engine on Linux.</p><pre><code>docker model pull ai/smollm2
docker model run ai/smollm2 "Explain Docker volumes in one sentence."
docker model list
docker model ps
docker model rm ai/smollm2</code></pre><div class="doc__table"><table><thead><tr><th>Calling from</th><th>OpenAI-compatible base URL</th></tr></thead><tbody><tr><td>Host (Desktop with TCP host access enabled, or Engine)</td><td><code>http://localhost:12434/engines/v1</code></td></tr><tr><td>A container, Docker Desktop</td><td><code>http://model-runner.docker.internal/engines/v1</code></td></tr><tr><td>A container, Docker Engine</td><td><code>http://172.17.0.1:12434/engines/v1</code></td></tr></tbody></table></div><pre><code>curl http://localhost:12434/engines/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{"model": "ai/smollm2", "messages": [{"role": "user", "content": "Hello!"}]}'</code></pre><p>In Compose, declare models at the top level and attach them to a service. Compose injects the endpoint as an environment variable derived from the model's name (here <code>LLM_URL</code>); use the long syntax with <code>endpoint_var</code> to choose the variable name yourself.</p><pre><code>services:
  app:
    build: .
    models:
      - llm

models:
  llm:
    model: ai/smollm2</code></pre><h3>Docker Sandboxes</h3><p>Sandboxes run AI coding agents, such as Claude Code, in isolated environments &mdash; locally on your machine or on Docker-managed cloud compute &mdash; so an agent can install packages and run containers without touching your host. They are managed with the separate <code>sbx</code> CLI. The CLI and local sandboxes are free, including for commercial work; cloud sandboxes are pay-as-you-go.</p><pre><code># macOS (Apple silicon, macOS 14+)
brew trust docker/tap
brew install docker/tap/sbx

# Windows 11
winget install -h Docker.sbx

sbx login
cd ~/my-project
sbx run --name my-sandbox claude
sbx ls
sbx stop my-sandbox
sbx rm my-sandbox</code></pre><p>On Ubuntu 24.04 or later, install the <code>docker-sbx</code> package from Docker's apt repository. The first <code>sbx run</code> asks for a network preset; <strong>Balanced</strong> is the recommended start. A stopped sandbox keeps its packages and images, and <code>sbx rm</code> deletes everything inside the sandbox but never your host working tree.</p><h2>12. Everyday commands</h2><div class="doc__table"><table><thead><tr><th>Task</th><th>Command</th></tr></thead><tbody><tr><td>List running / all containers</td><td><code>docker ps</code> / <code>docker ps -a</code></td></tr><tr><td>Follow logs</td><td><code>docker logs -f NAME</code></td></tr><tr><td>Open a shell inside a container</td><td><code>docker exec -it NAME sh</code></td></tr><tr><td>See config, IP and mounts</td><td><code>docker inspect NAME</code></td></tr><tr><td>Live CPU and memory use</td><td><code>docker stats</code></td></tr><tr><td>Copy a file out of a container</td><td><code>docker cp NAME:/path ./local</code></td></tr><tr><td>List images</td><td><code>docker image ls</code></td></tr><tr><td>Disk usage</td><td><code>docker system df</code></td></tr><tr><td>Remove stopped containers, unused networks, dangling images, build cache</td><td><code>docker system prune</code></td></tr><tr><td>Also remove every unused image</td><td><code>docker system prune -a</code></td></tr><tr><td>Remove unused volumes</td><td><code>docker volume prune</code></td></tr></tbody></table></div><div class="doc__note">Pruning is permanent. <code>docker volume prune</code> deletes every volume no container is using &mdash; including the data of a database whose container is merely stopped. Run <code>docker volume ls</code> first.</div><h2>13. Troubleshooting</h2><ul><li><strong>&ldquo;Cannot connect to the Docker daemon&rdquo;.</strong> Docker Desktop is not running, or on Linux the service is stopped: <code>sudo systemctl start docker</code>. A &ldquo;permission denied&rdquo; on <code>/var/run/docker.sock</code> means your user is not in the <code>docker</code> group.</li><li><strong>&ldquo;Port is already allocated&rdquo;.</strong> Another container or local process holds that host port. Find it with <code>docker ps</code>, or publish to a different host port such as <code>-p 8081:80</code>.</li><li><strong>The container exits immediately.</strong> Read <code>docker logs NAME</code>. A container lives only as long as its main process, so a command that daemonises itself or finishes at once ends the container.</li><li><strong>&ldquo;exec format error&rdquo;.</strong> The image was built for another CPU architecture. Build with <code>--platform</code> or publish a multi-platform image.</li><li><strong>Code changes do not show up.</strong> You are running the old image. Rebuild with <code>docker compose up --build</code>, use watch mode, and check that <code>.dockerignore</code> is not excluding the files.</li><li><strong>One container cannot reach another.</strong> Use the service or container name, not <code>localhost</code>, and make sure both are on the same network.</li><li><strong>The disk keeps filling up.</strong> Check <code>docker system df</code>; build cache and old images are the usual culprits, and <code>docker system prune</code> reclaims them.</li></ul><h2>Checklist</h2><ul><li>The output of <code>docker init</code> was reviewed, not committed blindly.</li><li><code>.dockerignore</code> excludes <code>node_modules</code>, <code>.git</code> and <code>.env</code> files.</li><li>The build is multi-stage, and the final image contains no compilers or dev dependencies.</li><li>The final stage runs as a non-root <code>USER</code> with an exec-form <code>CMD</code>.</li><li>Base images are pinned to a version or digest and rebuilt regularly.</li><li>No secrets live in <code>ARG</code>, <code>ENV</code>, image layers or committed Compose files.</li><li><code>compose.yaml</code> has no <code>version:</code> key, and dependent services wait on <code>service_healthy</code>.</li><li>Images are tagged with a version or commit SHA, never deployed as <code>latest</code>.</li><li><code>docker scout cves</code> shows no unaddressed critical or high findings, or the base moved to a Hardened Image.</li><li>Images are multi-platform when development and production run different CPU architectures.</li></ul><div class="doc__refs"><h2>Official references</h2><ul><li><a href="https://docs.docker.com/" target="_blank" rel="noopener noreferrer">Docker Docs</a></li><li><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Get started</a></li><li><a href="https://docs.docker.com/desktop/" target="_blank" rel="noopener noreferrer">Docker Desktop</a></li><li><a href="https://docs.docker.com/engine/install/" target="_blank" rel="noopener noreferrer">Install Docker Engine</a></li><li><a href="https://docs.docker.com/reference/dockerfile/" target="_blank" rel="noopener noreferrer">Dockerfile reference</a></li><li><a href="https://docs.docker.com/build/building/best-practices/" target="_blank" rel="noopener noreferrer">Building best practices</a></li><li><a href="https://docs.docker.com/reference/cli/docker/" target="_blank" rel="noopener noreferrer">Docker CLI reference</a></li><li><a href="https://docs.docker.com/reference/compose-file/" target="_blank" rel="noopener noreferrer">Compose file reference</a></li><li><a href="https://docs.docker.com/compose/how-tos/file-watch/" target="_blank" rel="noopener noreferrer">Compose Watch</a></li><li><a href="https://docs.docker.com/dhi/" target="_blank" rel="noopener noreferrer">Docker Hardened Images</a></li><li><a href="https://docs.docker.com/ai/model-runner/" target="_blank" rel="noopener noreferrer">Docker Model Runner</a></li><li><a href="https://docs.docker.com/ai/sandboxes/" target="_blank" rel="noopener noreferrer">Docker Sandboxes</a></li></ul></div>`}
        />
      ),
      km: (
        <StaticDoc
          html={`<p class="doc__lede"><a href="https://docs.docker.com/" target="_blank" rel="noopener noreferrer">docs.docker.com</a> គឺជាសៀវភៅណែនាំផ្លូវការសម្រាប់អ្វីៗទាំងអស់ដែល Docker ផលិត៖ Engine និង CLI ដែលដំណើរការ containers, Docker Desktop, Build និង Buildx, Compose, Docker Hub, Scout, Hardened Images ហើយថ្មីៗនេះមាន Model Runner និង Sandboxes សម្រាប់ការងារ AI។ វាធំណាស់ ហើយ projects ភាគច្រើនត្រូវការតែផ្នែកតូចមួយប៉ុណ្ណោះ។ មគ្គុទ្ទេសក៍នេះគូរផែនទីនៃគេហទំព័រ រួចដើរតាមផ្លូវដែលគ្រប់ project ឆ្លងកាត់ពិតប្រាកដ៖ ដំឡើង, ដំណើរការ container, សរសេរ Dockerfile, build, ភ្ជាប់ services ជាមួយគ្នាដោយ Compose, ចែកចាយ image និងរក្សាសុវត្ថិភាពវា។</p><div class="doc__note">Container មិនមែនជា virtual machine តូចទេ។ វាជា process ធម្មតាមួយលើ kernel របស់ host ដែលត្រូវបានញែកដាច់ដោយ namespaces និងកំណត់ធនធានដោយ cgroups។ ការចងចាំរឿងនេះពន្យល់ពីការភ្ញាក់ផ្អើលភាគច្រើន៖ container ឈប់ពេល process មេរបស់វាចប់, <code>localhost</code> នៅខាងក្នុងវាមានន័យថា container ខ្លួនឯង ហើយអ្វីដែលសរសេរនៅក្រៅ volume នឹងបាត់ពេល container ត្រូវបានលុប។</div><h2>1. របៀបរៀបចំគេហទំព័រ</h2><p>ទំព័រដើមបែងចែកជាបួនផ្នែក បូកនឹង feed <strong>What's new</strong> ដែលមានកំណត់ចំណាំ release តាមកាលបរិច្ឆេទ ដែលគួរមើលរំលងម្តងក្នុងមួយខែ។</p><div class="doc__table"><table><thead><tr><th>ផ្នែក</th><th>មានអ្វីខ្លះ</th><th>អានពេលណា</th></tr></thead><tbody><tr><td>Get started</td><td>គោលគំនិតស្នូល (containers, images, registries, Compose) មេរៀនដំបូង និងមេរៀនដំណើរការ AI agent ក្នុង sandbox</td><td>អ្នកទើបតែស្គាល់ Docker ឬកំពុងណែនាំអ្នកថ្មី</td></tr><tr><td>Guides</td><td>ការណែនាំតាមកិច្ចការ តាមភាសា និង workflow &mdash; containerise app Node, Python, Go, Java ឬ .NET, រៀបចំ CI/CD, រត់ tests</td><td>អ្នកមាន application ពិតដែលត្រូវ containerise</td></tr><tr><td>Manuals</td><td>ឯកសារតាមផលិតផល៖ Desktop, Engine, Build, Compose, Hub, Scout, Hardened Images, Model Runner, Sandboxes</td><td>អ្នកត្រូវកំណត់ ឬយល់ស៊ីជម្រៅពីផលិតផលមួយ</td></tr><tr><td>Reference</td><td>គ្រប់ CLI command, Dockerfile instruction, key របស់ Compose file និង Engine API</td><td>អ្នកដឹងថាចង់បានអ្វី ហើយត្រូវការ flag ឬ key ត្រឹមត្រូវ</td></tr></tbody></table></div><p>ទៅ <strong>Reference</strong> មុនគេពេលអ្នកជួបកំហុស ឬ flag ជាក់លាក់ ហើយទៅ <strong>Guides</strong> ពេលសំណួរគឺ &ldquo;តើខ្ញុំរៀបចំ X យ៉ាងដូចម្តេច&rdquo;។</p><h2>2. គោលគំនិតស្នូល</h2><div class="doc__table"><table><thead><tr><th>ពាក្យ</th><th>អត្ថន័យ</th></tr></thead><tbody><tr><td>Image</td><td>គំរូដែលអានបានតែប៉ុណ្ណោះ មានស្រទាប់៖ filesystem បូកនឹង metadata ដូចជា command លំនាំដើម, environment និង ports។ Build ពី Dockerfile មានឈ្មោះ <code>name:tag</code> ហើយកំណត់អត្តសញ្ញាណច្បាស់លាស់ដោយ digest ដែលមិនប្រែប្រួល។</td></tr><tr><td>Container</td><td>Instance កំពុងដំណើរការ ឬឈប់ នៃ image មួយ ដែលមានស្រទាប់សរសេរបាន network និង process space ផ្ទាល់ខ្លួន។</td></tr><tr><td>Dockerfile</td><td>រូបមន្ត build។ Instruction នីមួយៗបង្កើតស្រទាប់មួយ ហើយស្រទាប់ដែលមិនប្រែប្រួលត្រូវបានប្រើឡើងវិញពី cache។</td></tr><tr><td>Registry</td><td>Server ដែលរក្សាទុក images។ Docker Hub ជាលំនាំដើម; GHCR, ECR, Artifact Registry និង <code>dhi.io</code> ជាឧទាហរណ៍ផ្សេងទៀត។</td></tr><tr><td>Volume</td><td>កន្លែងផ្ទុកដែល Docker គ្រប់គ្រង ហើយរស់នៅយូរជាង container ណាមួយ។ ជាកន្លែងដែល databases រក្សាទុកទិន្នន័យ។</td></tr><tr><td>Network</td><td>បណ្តាញនិម្មិត។ Containers នៅលើ network ដែលអ្នកប្រើបង្កើតតែមួយ អាចទាក់ទងគ្នាតាមឈ្មោះ។</td></tr><tr><td>Compose</td><td>ឯកសារ YAML <code>compose.yaml</code> ដែលពិពណ៌នា containers ច្រើន ជាមួយ networks និង volumes របស់វា ហើយដំណើរការជា application តែមួយ។</td></tr></tbody></table></div><h2>3. ដំឡើង</h2><h3>Docker Desktop (macOS, Windows, Linux)</h3><p>Desktop ដំណើរការ Engine ក្នុង VM ស្រាលមួយ ហើយភ្ជាប់មកជាមួយ CLI, Compose, Buildx, Scout, Model Runner និង GUI។ ទាញយក installer សម្រាប់ platform របស់អ្នកពី manual របស់ Docker Desktop។ នៅលើ Windows វាប្រើ backend WSL 2។</p><p>Desktop ឥតគិតថ្លៃសម្រាប់ការប្រើផ្ទាល់ខ្លួន ការអប់រំ open source មិនរកប្រាក់ចំណេញ និងអាជីវកម្មខ្នាតតូច &mdash; បុគ្គលិកតិចជាង 250 នាក់ <em>និង</em> ចំណូលប្រចាំឆ្នាំតិចជាង 10 លានដុល្លារ។ អង្គភាពធំជាងនេះត្រូវការការជាវបង់ប្រាក់។</p><h3>Docker Engine (Linux servers)</h3><pre><code>curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh</code></pre><p>Script ងាយស្រួលនេះសមរម្យសម្រាប់ម៉ាស៊ីនអភិវឌ្ឍន៍ ឬ VM បណ្តោះអាសន្ន។ សម្រាប់ production servers សូមធ្វើតាមជំហានតាម distribution នីមួយៗក្នុង manual ដំឡើង Engine ដើម្បីឱ្យការធ្វើបច្ចុប្បន្នភាពមកតាម package manager។</p><h3>ផ្ទៀងផ្ទាត់</h3><pre><code>docker version
docker run hello-world</code></pre><p><code>docker version</code> គួរបោះពុម្ពទាំងផ្នែក <strong>Client</strong> និង <strong>Server</strong>។ បើឃើញតែ client នោះ daemon មិនដំណើរការទេ &mdash; មើលផ្នែកដោះស្រាយបញ្ហា។</p><h2>4. ដំណើរការ container ដំបូង</h2><pre><code>docker run -d --name welcome -p 8080:80 docker/welcome-to-docker
docker ps
docker logs welcome
docker exec -it welcome sh
docker stop welcome
docker rm welcome</code></pre><p><code>-d</code> ដំណើរការវានៅផ្ទៃខាងក្រោយ, <code>--name</code> ផ្តល់ឈ្មោះថេរជំនួសឈ្មោះចៃដន្យ ហើយ <code>-p HOST:CONTAINER</code> បើក port &mdash; បើក <code>http://localhost:8080</code>។ <code>docker ps</code> បង្ហាញ containers ដែលកំពុងដំណើរការ; បន្ថែម <code>-a</code> ដើម្បីរួមទាំងអ្វីដែលឈប់។ <code>docker exec -it ... sh</code> បើក shell នៅខាងក្នុង container ដែលកំពុងដំណើរការ ដែលជាវិធីលឿនបំផុតដើម្បីមើលថា image មានអ្វីពិតប្រាកដ។</p><p>សម្រាប់ command តែម្តង បន្ថែម <code>--rm</code> ទៅ <code>docker run</code> ដើម្បីឱ្យ container ត្រូវលុបភ្លាមពេលវាចប់។</p><h2>5. សរសេរ Dockerfile</h2><p>ក្នុង project ដែលមានស្រាប់ ទុកឱ្យ CLI បង្កើតចំណុចចាប់ផ្តើម៖</p><pre><code>docker init</code></pre><p><code>docker init</code> រកឃើញភាសា សួរសំណួរពីរបី រួចសរសេរ <code>Dockerfile</code>, <code>compose.yaml</code>, <code>.dockerignore</code> និង <code>README.Docker.md</code> ដែលធ្វើតាមការអនុវត្តល្អបំផុតបច្ចុប្បន្ន។ អានអ្វីដែលវាបង្កើត ជាជាងចាត់ទុកថាវារួចរាល់ហើយ។</p><p>Dockerfile សម្រាប់ production នៃ app Node ដោយប្រើ multi-stage build ដើម្បីកុំឱ្យឧបករណ៍ build ទៅដល់ image ចុងក្រោយ៖</p><pre><code># syntax=docker/dockerfile:1
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]</code></pre><p>លំដាប់នេះមានចេតនា។ Manifest និង lockfile ត្រូវបាន copy មុន source ដូច្នេះស្រទាប់ <code>npm ci</code> នៅក្នុង cache រហូតដល់ dependencies ប្រែប្រួលពិតប្រាកដ; ការកែ source file មួយ build ឡើងវិញតែស្រទាប់បន្ទាប់ពី <code>COPY . .</code> ប៉ុណ្ណោះ។</p><p>ត្រូវបន្ថែម <code>.dockerignore</code> ជានិច្ច។ បើគ្មានវាទេ <code>node_modules</code>, <code>.git</code> និងឯកសារ <code>.env</code> មូលដ្ឋាននឹងត្រូវបញ្ជូនទៅ builder ហើយអាចចូលទៅក្នុង image៖</p><pre><code>node_modules
.git
.env*
dist
Dockerfile
compose.yaml</code></pre><p>Instructions ដែលអ្នកនឹងប្រើច្រើនបំផុត៖ <code>FROM</code> ជ្រើស base image, <code>WORKDIR</code> កំណត់ directory, <code>COPY</code> បន្ថែមឯកសារ, <code>RUN</code> ដំណើរការពេល build, <code>ENV</code> កំណត់អថេរ, <code>EXPOSE</code> កត់ត្រា port, <code>USER</code> បោះបង់សិទ្ធិ root ហើយ <code>CMD</code> កំណត់ command លំនាំដើម (<code>ENTRYPOINT</code> ពេល container គួរធ្វើដូចជា executable តែមួយ)។ ប្រើទម្រង់ exec <code>CMD ["node", "server.js"]</code> ដើម្បីឱ្យ signals ទៅដល់ process របស់អ្នក ហើយ <code>docker stop</code> បិទវាបានស្អាត។</p><h2>6. Build</h2><pre><code>docker build -t myapp:1.0 .
docker build --target build -t myapp:build .
docker build --no-cache -t myapp:1.0 .
docker image ls
docker history myapp:1.0</code></pre><p><code>--target</code> ឈប់នៅ stage ដែលមានឈ្មោះ ដែលងាយស្រួលសម្រាប់រត់ tests ក្នុង build stage។ <code>docker history</code> បង្ហាញថាស្រទាប់ណាជាមូលហេតុនៃទំហំ image។</p><h3>Build secrets</h3><p>កុំបញ្ជូន tokens តាម <code>ARG</code> ឬ <code>ENV</code>; ទាំងពីរត្រូវរក្សាទុកក្នុងប្រវត្តិ image។ ត្រូវ mount secret សម្រាប់ <code>RUN</code> តែមួយជំនួសវិញ៖</p><pre><code>RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci</code></pre><pre><code>docker build --secret id=npmrc,src=$HOME/.npmrc -t myapp:1.0 .</code></pre><h3>Images ច្រើន platform</h3><pre><code>docker buildx build --platform linux/amd64,linux/arm64 -t yourname/myapp:1.0 --push .</code></pre><p>កុំព្យូទ័រ Apple silicon build <code>arm64</code> តាមលំនាំដើម ខណៈ cloud servers ភាគច្រើនដំណើរការ <code>amd64</code>។ Tag ច្រើន platform តែមួយបម្រើទាំងពីរ។ Docker Build Cloud ដំណើរការ builds ទាំងនេះលើ builders ដើមពីចម្ងាយ ជាមួយ cache រួម; ចាប់ពី Buildx 0.37 cloud driver ជាផ្នែកមួយនៃ Buildx ស្តង់ដារ ដូច្នេះមិនត្រូវការ client ដាច់ដោយឡែកទេ។</p><h2>7. ទិន្នន័យ និងបណ្តាញ</h2><pre><code>docker volume create pgdata
docker run -d --name db -e POSTGRES_PASSWORD=secret -v pgdata:/var/lib/postgresql/data postgres:17
docker run --rm -v "$PWD":/work -w /work node:24-alpine npm test</code></pre><p><strong>Named volumes</strong> (<code>pgdata:/path</code>) ត្រូវបាន Docker គ្រប់គ្រង ហើយជាកន្លែងត្រឹមត្រូវសម្រាប់ទិន្នន័យ database។ <strong>Bind mounts</strong> (<code>"$PWD":/work</code>) ភ្ជាប់ថតរបស់ host ចូលផ្ទាល់ ដែលល្អសម្រាប់ការអភិវឌ្ឍ និងឧបករណ៍ប្រើតែម្តង ប៉ុន្តែចង container ទៅនឹងរចនាសម្ព័ន្ធឯកសាររបស់ host។</p><pre><code>docker network create appnet
docker run -d --name api --network appnet myapp:1.0
docker run --rm --network appnet curlimages/curl http://api:3000/health</code></pre><p>នៅលើ network ដែលអ្នកប្រើបង្កើត containers ស្គាល់គ្នាតាមឈ្មោះ។ នៅខាងក្នុង container, <code>localhost</code> គឺ container ខ្លួនឯង; ដើម្បីទៅដល់ service ដែលដំណើរការលើម៉ាស៊ីនរបស់អ្នកពី Docker Desktop ប្រើ <code>host.docker.internal</code>។</p><h2>8. Docker Compose</h2><p>Compose បំប្លែង commands ខាងលើទៅជាឯកសារប្រកាសតែមួយ។ ដាក់ឈ្មោះវា <code>compose.yaml</code>។ Key <code>version:</code> នៅកម្រិតកំពូលលែងប្រើហើយ វាគ្រាន់តែបង្កើតការព្រមាន។ ប្រើ plugin <code>docker compose</code> ដែលមានដកឃ្លា &mdash; binary ចាស់ <code>docker-compose</code> ត្រូវបានបញ្ឈប់ហើយ។</p><pre><code>services:
  web:
    build: .
    ports:
      - "8080:3000"
    environment:
      DATABASE_URL: postgres://app:app@db:5432/app
    depends_on:
      db:
        condition: service_healthy
    develop:
      watch:
        - action: sync
          path: ./src
          target: /app/src
        - action: rebuild
          path: package.json

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10

volumes:
  db-data:</code></pre><pre><code>docker compose up -d
docker compose up --build
docker compose ps
docker compose logs -f web
docker compose exec web sh
docker compose down</code></pre><p><code>depends_on</code> ជាមួយ <code>condition: service_healthy</code> រង់ចាំរហូតដល់ healthcheck របស់ database ជោគជ័យ មិនមែនគ្រាន់តែ container របស់វាចាប់ផ្តើមទេ ដែលលុបបំបាត់បញ្ហាប្រណាំងបុរាណ &ldquo;connection refused ពេលបើកលើកដំបូង&rdquo;។ នៅក្នុង network របស់ Compose, <code>web</code> ទៅដល់ database តាម host name <code>db</code> &mdash; ឈ្មោះ service។</p><p><code>docker compose up --watch</code> (ឬ <code>docker compose watch</code> ដែលញែក logs របស់ app ដាច់ដោយឡែក) អនុវត្តច្បាប់ <code>develop.watch</code>៖ <code>sync</code> copy ឯកសារដែលប្រែប្រួលចូល container ដែលកំពុងដំណើរការសម្រាប់ hot reload, <code>rebuild</code> build image ឡើងវិញពេល dependencies ប្រែប្រួល ហើយ <code>sync+restart</code> copy រួច restart ដែលសមសម្រាប់ឯកសារ config។</p><p>Profiles រក្សា services ជម្រើសនៅក្រៅ stack លំនាំដើម៖ ដាក់ <code>profiles: [debug]</code> លើ service ហើយវានឹងចាប់ផ្តើមតែជាមួយ <code>docker compose --profile debug up</code> ប៉ុណ្ណោះ។</p><div class="doc__note"><code>docker compose down --volumes</code> លុប named volumes ផងដែរ &mdash; ក្នុងឯកសារនេះគឺ database។ ប្រើ <code>down</code> ធម្មតាជារៀងរាល់ថ្ងៃ។</div><h2>9. ចែករំលែក image</h2><pre><code>docker login
docker tag myapp:1.0 yourname/myapp:1.0
docker push yourname/myapp:1.0
docker pull yourname/myapp:1.0</code></pre><p>ដាក់ tag ជា version ពិត ឬ git commit SHA។ <code>latest</code> គ្រាន់តែជាឈ្មោះ tag លំនាំដើម មិនមែន &ldquo;ថ្មីបំផុត&rdquo; ទេ ហើយការ deploy វាធ្វើឱ្យការ rollback នីមួយៗក្លាយជាការទាយ។ សម្រាប់អ្វីដែលមិនត្រូវប្រែប្រួលពីក្រោមអ្នក ត្រូវ pin តាម digest៖ <code>image@sha256:...</code>។</p><h2>10. ធានាសុវត្ថិភាព image</h2><h3>Docker Hardened Images</h3><p>Docker Hardened Images (DHI) គឺជា base images តូចបំផុត ដែលត្រូវបាន patch ជាបន្តបន្ទាប់ ហើយភ្ជាប់មកជាមួយ SBOMs ដែលបានចុះហត្ថលេខា, VEX statements និង provenance កម្រិត SLSA Build Level 3។ កម្រិត Community ឥតគិតថ្លៃក្រោម Apache 2.0; កម្រិតបង់ប្រាក់ Select និង Enterprise បន្ថែមវ៉ារ្យ៉ង់ FIPS និង STIG និង SLA ជួសជុលក្នុង 7 ថ្ងៃសម្រាប់ CVE កម្រិត critical និង high។</p><pre><code>docker login dhi.io
docker pull dhi.io/python:3.13
docker run --rm dhi.io/python:3.13 python -c "print('Hello from DHI')"</code></pre><p>វ៉ារ្យ៉ង់ runtime ជាប្រភេទ distroless &mdash; គ្មាន shell គ្មាន package manager។ ដំឡើង dependencies ក្នុង build stage ដែលផ្អែកលើវ៉ារ្យ៉ង់ <code>-dev</code> រួច copy លទ្ធផលចូលវ៉ារ្យ៉ង់ runtime។ ការប្តូរតែបន្ទាត់ <code>FROM</code> នៃ Dockerfile ដែលមានស្រាប់ ជាធម្មតាបរាជ័យដោយសារមូលហេតុនេះហើយ។</p><h3>Docker Scout</h3><pre><code>docker scout quickview myapp:1.0
docker scout cves myapp:1.0
docker scout recommendations myapp:1.0
docker scout compare dhi.io/python:3.13 --to python:3.13</code></pre><p><code>quickview</code> សង្ខេបភាពងាយរងគ្រោះតាមកម្រិតធ្ងន់ធ្ងរ, <code>cves</code> រាយវាតាម package, <code>recommendations</code> ណែនាំ base image តូចជាង ឬថ្មីជាង ហើយ <code>compare</code> បង្ហាញអ្វីដែលការប្តូរ base image នឹងផ្លាស់ប្តូរ។</p><h3>ទម្លាប់ដែលសំខាន់ជាងឧបករណ៍</h3><ul><li>ដំណើរការជា <code>USER</code> ដែលមិនមែន root នៅ stage ចុងក្រោយ។</li><li>Pin base images ទៅ version ជាក់លាក់ ហើយ build ឡើងវិញជាប្រចាំ ដើម្បីឱ្យ patches សុវត្ថិភាពរបស់វាមកដល់អ្នកពិតប្រាកដ។</li><li>រក្សា secrets នៅក្រៅស្រទាប់ image និងនៅក្រៅ <code>compose.yaml</code> ណាមួយដែល commit ចូល git។</li><li>សមាជិកភាពក្នុងក្រុម <code>docker</code> ស្មើនឹង root លើ host នោះ។ ផ្តល់វាដោយចេតនា ឬប្រើ rootless mode។</li></ul><h2>11. AI៖ Model Runner និង Sandboxes</h2><h3>Docker Model Runner</h3><p>Model Runner ទាញ models ជា OCI artifacts ពី Docker Hub (namespace <code>ai/</code>), OCI registry ណាមួយ ឬ Hugging Face ហើយបម្រើវាតាម APIs ដែលត្រូវគ្នានឹង OpenAI និង Ollama។ បើកវានៅក្នុង Docker Desktop ក្រោម <strong>Settings &rarr; AI</strong> ឬដំឡើង package <code>docker-model-plugin</code> ជាមួយ Docker Engine លើ Linux។</p><pre><code>docker model pull ai/smollm2
docker model run ai/smollm2 "Explain Docker volumes in one sentence."
docker model list
docker model ps
docker model rm ai/smollm2</code></pre><div class="doc__table"><table><thead><tr><th>ហៅពី</th><th>Base URL ដែលត្រូវគ្នានឹង OpenAI</th></tr></thead><tbody><tr><td>Host (Desktop ដែលបើក TCP host access ឬ Engine)</td><td><code>http://localhost:12434/engines/v1</code></td></tr><tr><td>Container មួយ, Docker Desktop</td><td><code>http://model-runner.docker.internal/engines/v1</code></td></tr><tr><td>Container មួយ, Docker Engine</td><td><code>http://172.17.0.1:12434/engines/v1</code></td></tr></tbody></table></div><pre><code>curl http://localhost:12434/engines/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{"model": "ai/smollm2", "messages": [{"role": "user", "content": "Hello!"}]}'</code></pre><p>នៅក្នុង Compose ប្រកាស models នៅកម្រិតកំពូល ហើយភ្ជាប់វាទៅ service មួយ។ Compose បញ្ចូល endpoint ជាអថេរ environment ដែលមកពីឈ្មោះ model (នៅទីនេះគឺ <code>LLM_URL</code>); ប្រើ syntax វែងជាមួយ <code>endpoint_var</code> ដើម្បីជ្រើសឈ្មោះអថេរដោយខ្លួនឯង។</p><pre><code>services:
  app:
    build: .
    models:
      - llm

models:
  llm:
    model: ai/smollm2</code></pre><h3>Docker Sandboxes</h3><p>Sandboxes ដំណើរការ AI coding agents ដូចជា Claude Code ក្នុងបរិស្ថានដាច់ដោយឡែក &mdash; នៅលើម៉ាស៊ីនរបស់អ្នក ឬលើ cloud compute ដែល Docker គ្រប់គ្រង &mdash; ដូច្នេះ agent អាចដំឡើង packages និងដំណើរការ containers ដោយមិនប៉ះ host របស់អ្នក។ វាត្រូវបានគ្រប់គ្រងដោយ CLI ដាច់ដោយឡែក <code>sbx</code>។ CLI និង sandboxes មូលដ្ឋានឥតគិតថ្លៃ រួមទាំងការងារពាណិជ្ជកម្ម; cloud sandboxes បង់តាមការប្រើប្រាស់។</p><pre><code># macOS (Apple silicon, macOS 14+)
brew trust docker/tap
brew install docker/tap/sbx

# Windows 11
winget install -h Docker.sbx

sbx login
cd ~/my-project
sbx run --name my-sandbox claude
sbx ls
sbx stop my-sandbox
sbx rm my-sandbox</code></pre><p>នៅលើ Ubuntu 24.04 ឬថ្មីជាង ដំឡើង package <code>docker-sbx</code> ពី apt repository របស់ Docker។ <code>sbx run</code> លើកដំបូងសួររក network preset; <strong>Balanced</strong> ជាចំណុចចាប់ផ្តើមដែលត្រូវបានណែនាំ។ Sandbox ដែលឈប់រក្សាទុក packages និង images របស់វា ហើយ <code>sbx rm</code> លុបអ្វីៗទាំងអស់នៅខាងក្នុង sandbox ប៉ុន្តែមិនដែលលុប working tree លើ host របស់អ្នកទេ។</p><h2>12. Commands ប្រចាំថ្ងៃ</h2><div class="doc__table"><table><thead><tr><th>កិច្ចការ</th><th>Command</th></tr></thead><tbody><tr><td>បង្ហាញ containers កំពុងដំណើរការ / ទាំងអស់</td><td><code>docker ps</code> / <code>docker ps -a</code></td></tr><tr><td>តាមដាន logs</td><td><code>docker logs -f NAME</code></td></tr><tr><td>បើក shell នៅខាងក្នុង container</td><td><code>docker exec -it NAME sh</code></td></tr><tr><td>មើល config, IP និង mounts</td><td><code>docker inspect NAME</code></td></tr><tr><td>ការប្រើ CPU និង memory ផ្ទាល់</td><td><code>docker stats</code></td></tr><tr><td>Copy ឯកសារចេញពី container</td><td><code>docker cp NAME:/path ./local</code></td></tr><tr><td>បង្ហាញ images</td><td><code>docker image ls</code></td></tr><tr><td>ការប្រើ disk</td><td><code>docker system df</code></td></tr><tr><td>លុប containers ដែលឈប់, networks មិនប្រើ, dangling images, build cache</td><td><code>docker system prune</code></td></tr><tr><td>លុបគ្រប់ image ដែលមិនប្រើផងដែរ</td><td><code>docker system prune -a</code></td></tr><tr><td>លុប volumes ដែលមិនប្រើ</td><td><code>docker volume prune</code></td></tr></tbody></table></div><div class="doc__note">ការ prune គឺអចិន្ត្រៃយ៍។ <code>docker volume prune</code> លុបគ្រប់ volume ដែលគ្មាន container ណាប្រើ &mdash; រួមទាំងទិន្នន័យរបស់ database ដែល container របស់វាគ្រាន់តែឈប់ប៉ុណ្ណោះ។ រត់ <code>docker volume ls</code> ជាមុនសិន។</div><h2>13. ការដោះស្រាយបញ្ហា</h2><ul><li><strong>&ldquo;Cannot connect to the Docker daemon&rdquo;។</strong> Docker Desktop មិនដំណើរការ ឬនៅលើ Linux service ត្រូវបានបញ្ឈប់៖ <code>sudo systemctl start docker</code>។ &ldquo;permission denied&rdquo; លើ <code>/var/run/docker.sock</code> មានន័យថា user របស់អ្នកមិននៅក្នុងក្រុម <code>docker</code>។</li><li><strong>&ldquo;Port is already allocated&rdquo;។</strong> Container ផ្សេង ឬ process មូលដ្ឋានកំពុងកាន់ port នោះលើ host។ រកវាដោយ <code>docker ps</code> ឬបើកទៅ port ផ្សេងលើ host ដូចជា <code>-p 8081:80</code>។</li><li><strong>Container ចប់ភ្លាមៗ។</strong> អាន <code>docker logs NAME</code>។ Container រស់នៅតែដរាបណា process មេរបស់វានៅដំណើរការ ដូច្នេះ command ដែលរត់ទៅផ្ទៃខាងក្រោយដោយខ្លួនឯង ឬចប់ភ្លាម នឹងបញ្ចប់ container។</li><li><strong>&ldquo;exec format error&rdquo;។</strong> Image ត្រូវបាន build សម្រាប់ស្ថាបត្យកម្ម CPU ផ្សេង។ Build ជាមួយ <code>--platform</code> ឬបោះពុម្ព image ច្រើន platform។</li><li><strong>ការកែកូដមិនបង្ហាញ។</strong> អ្នកកំពុងដំណើរការ image ចាស់។ Build ឡើងវិញដោយ <code>docker compose up --build</code> ប្រើ watch mode ហើយពិនិត្យថា <code>.dockerignore</code> មិនដកឯកសារទាំងនោះចេញ។</li><li><strong>Container មួយមិនអាចទៅដល់មួយទៀត។</strong> ប្រើឈ្មោះ service ឬ container មិនមែន <code>localhost</code> ទេ ហើយត្រូវប្រាកដថាទាំងពីរនៅលើ network តែមួយ។</li><li><strong>Disk ពេញឡើងៗ។</strong> ពិនិត្យ <code>docker system df</code>; build cache និង images ចាស់ជាមូលហេតុធម្មតា ហើយ <code>docker system prune</code> ទាមទារវាមកវិញ។</li></ul><h2>បញ្ជីពិនិត្យ</h2><ul><li>លទ្ធផលរបស់ <code>docker init</code> ត្រូវបានពិនិត្យ មិនមែន commit ដោយងងឹតទេ។</li><li><code>.dockerignore</code> ដកចេញ <code>node_modules</code>, <code>.git</code> និងឯកសារ <code>.env</code>។</li><li>Build ជាប្រភេទ multi-stage ហើយ image ចុងក្រោយគ្មាន compilers ឬ dev dependencies។</li><li>Stage ចុងក្រោយដំណើរការជា <code>USER</code> មិនមែន root ជាមួយ <code>CMD</code> ទម្រង់ exec។</li><li>Base images ត្រូវបាន pin ទៅ version ឬ digest ហើយ build ឡើងវិញជាប្រចាំ។</li><li>គ្មាន secrets នៅក្នុង <code>ARG</code>, <code>ENV</code>, ស្រទាប់ image ឬឯកសារ Compose ដែល commit។</li><li><code>compose.yaml</code> គ្មាន key <code>version:</code> ហើយ services ដែលអាស្រ័យរង់ចាំ <code>service_healthy</code>។</li><li>Images ត្រូវបានដាក់ tag ជា version ឬ commit SHA មិនដែល deploy ជា <code>latest</code> ទេ។</li><li><code>docker scout cves</code> មិនបង្ហាញលទ្ធផល critical ឬ high ដែលមិនទាន់ដោះស្រាយ ឬ base បានប្តូរទៅ Hardened Image។</li><li>Images ជាប្រភេទច្រើន platform ពេលការអភិវឌ្ឍ និង production ប្រើស្ថាបត្យកម្ម CPU ខុសគ្នា។</li></ul><div class="doc__refs"><h2>ឯកសារយោងផ្លូវការ</h2><ul><li><a href="https://docs.docker.com/" target="_blank" rel="noopener noreferrer">Docker Docs</a></li><li><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Get started</a></li><li><a href="https://docs.docker.com/desktop/" target="_blank" rel="noopener noreferrer">Docker Desktop</a></li><li><a href="https://docs.docker.com/engine/install/" target="_blank" rel="noopener noreferrer">ដំឡើង Docker Engine</a></li><li><a href="https://docs.docker.com/reference/dockerfile/" target="_blank" rel="noopener noreferrer">Dockerfile reference</a></li><li><a href="https://docs.docker.com/build/building/best-practices/" target="_blank" rel="noopener noreferrer">ការអនុវត្តល្អបំផុតក្នុងការ build</a></li><li><a href="https://docs.docker.com/reference/cli/docker/" target="_blank" rel="noopener noreferrer">Docker CLI reference</a></li><li><a href="https://docs.docker.com/reference/compose-file/" target="_blank" rel="noopener noreferrer">Compose file reference</a></li><li><a href="https://docs.docker.com/compose/how-tos/file-watch/" target="_blank" rel="noopener noreferrer">Compose Watch</a></li><li><a href="https://docs.docker.com/dhi/" target="_blank" rel="noopener noreferrer">Docker Hardened Images</a></li><li><a href="https://docs.docker.com/ai/model-runner/" target="_blank" rel="noopener noreferrer">Docker Model Runner</a></li><li><a href="https://docs.docker.com/ai/sandboxes/" target="_blank" rel="noopener noreferrer">Docker Sandboxes</a></li></ul></div>`}
        />
      ),
    },
  },
  {
    id: 'doc-26',
    slug: 'docker-introduction',
    title: {
      en: 'Docker Introduction: Containers from Zero',
      km: 'សេចក្តីផ្តើម Docker: Containers ពីសូន្យ',
    },
    categoryId: 'foundations',
    body: {
      en: (
        <StaticDoc
          html={`<p class="doc__lede">Docker is an open platform for packaging an application together with everything it needs to run &mdash; the language runtime, libraries, system tools and configuration &mdash; into a single unit called an <strong>image</strong>, and then running that image as an isolated process called a <strong>container</strong>. The same image runs the same way on your laptop, a teammate's machine, a CI runner and a production server. This introduction explains what Docker is, why it exists and how it works under the hood, then takes you step by step through your first containers, your first Dockerfile, volumes, networks and Compose.</p><div class="doc__note">You need no prior Docker knowledge, only basic comfort with a terminal. Every command below can be typed as-is. Once you finish, continue with the <a href="/docs/docker-docs">Docker Documentation Guide</a>, which maps the official site and covers production topics such as multi-platform builds, registries and hardened images.</div><h2>1. What is Docker?</h2><p>The word &ldquo;Docker&rdquo; is used for three related things:</p><ul><li><strong>Docker, Inc.</strong> &mdash; the company that created the tool and runs Docker Hub.</li><li><strong>Docker Engine</strong> &mdash; the open-source runtime that builds images and runs containers. Its source lives in the Moby project.</li><li><strong>The Docker toolset</strong> &mdash; the <code>docker</code> CLI, Docker Desktop, Docker Hub, Docker Compose, Docker Build and Docker Scout.</li></ul><p>The name comes from shipping. Before the standard steel shipping container, cargo was loaded by hand, piece by piece, and every port handled it differently. A standard box fits any ship, truck or crane, so nobody needs to care what is inside. A Docker image is that standard box for software: whatever the language or framework, it is built, shipped and started with the same few commands.</p><h2>2. The problem Docker solves</h2><ul><li><strong>&ldquo;It works on my machine.&rdquo;</strong> The app ran fine locally but fails on the server because of a different OS version, a missing library or another runtime version. With Docker, the environment ships inside the image.</li><li><strong>Dependency conflicts.</strong> One project needs Python 3.10, another needs 3.13; one needs PostgreSQL 15, another 17. Each container carries its own versions, so they never collide.</li><li><strong>Slow onboarding.</strong> A README with twenty setup steps becomes <code>docker compose up</code>.</li><li><strong>Environment drift.</strong> Development, testing and production slowly diverge. Running the exact same image everywhere stops that.</li><li><strong>Heavy virtual machines.</strong> A VM per service wastes gigabytes of RAM and minutes of boot time. Containers start in about a second and share the host's resources.</li><li><strong>Trying software safely.</strong> Run a database, a tool or a whole Linux distribution for a few minutes, then delete it without leaving anything installed on your machine.</li></ul><h2>3. A short history</h2><div class="doc__table"><table><thead><tr><th>Year</th><th>Milestone</th></tr></thead><tbody><tr><td>2008</td><td>Linux gains the building blocks containers need: namespaces and control groups (cgroups), used by LXC.</td></tr><tr><td>2013</td><td>Solomon Hykes demonstrates Docker at PyCon; dotCloud, his company, releases it as open source and later renames itself Docker, Inc.</td></tr><tr><td>2014</td><td>Docker 1.0 is released and Docker Hub becomes the default public registry.</td></tr><tr><td>2015</td><td>The Open Container Initiative (OCI) is founded to standardise the image format and the container runtime, so images are not tied to a single vendor.</td></tr><tr><td>2017</td><td>containerd, the core runtime inside Docker, is donated to the CNCF, and the Docker source moves to the Moby project.</td></tr><tr><td>2020</td><td>The Compose file format is published as the open Compose Specification.</td></tr><tr><td>2021</td><td>Docker Desktop becomes a paid subscription for larger companies; it stays free for personal use, education, open source and small businesses.</td></tr><tr><td>2022</td><td>Kubernetes 1.24 removes &ldquo;dockershim&rdquo;. Kubernetes now talks to containerd or CRI-O directly, yet images built with Docker still run there because they are standard OCI images.</td></tr><tr><td>2023</td><td>BuildKit becomes the default builder in Docker Engine 23.0, bringing faster, parallel and cache-aware builds.</td></tr></tbody></table></div><h2>4. Containers vs virtual machines</h2><pre><code>      Virtual machines                    Containers
+---------+---------+---------+   +---------+---------+---------+
|  App A  |  App B  |  App C  |   |  App A  |  App B  |  App C  |
|  Libs   |  Libs   |  Libs   |   |  Libs   |  Libs   |  Libs   |
|Guest OS |Guest OS |Guest OS |   +---------+---------+---------+
+---------+---------+---------+   |        Docker Engine        |
|         Hypervisor          |   +-----------------------------+
+-----------------------------+   |   Host OS (shared kernel)   |
|          Host OS            |   +-----------------------------+
+-----------------------------+   |        Infrastructure       |
|        Infrastructure       |   +-----------------------------+
+-----------------------------+</code></pre><div class="doc__table"><table><thead><tr><th>Aspect</th><th>Virtual machine</th><th>Container</th></tr></thead><tbody><tr><td>What is virtualised</td><td>Hardware; each VM boots a full guest operating system</td><td>The operating system; containers share the host kernel</td></tr><tr><td>Typical size</td><td>Gigabytes</td><td>Megabytes to a few hundred megabytes</td></tr><tr><td>Start-up time</td><td>Tens of seconds to minutes</td><td>Milliseconds to a few seconds</td></tr><tr><td>Density</td><td>A handful per host</td><td>Dozens to hundreds per host</td></tr><tr><td>Isolation</td><td>Strong boundary enforced by the hypervisor</td><td>Process-level isolation by the kernel; fine for your own workloads, weaker for running untrusted code from strangers</td></tr><tr><td>Operating system</td><td>Any guest OS on any host</td><td>Linux containers need a Linux kernel; Docker Desktop runs a small Linux VM for you on macOS and Windows</td></tr></tbody></table></div><p>The two are not rivals. In the cloud, containers usually run <em>inside</em> virtual machines: the VM gives a hard security boundary, and containers pack many services efficiently inside it.</p><h2>5. How a container really works</h2><p>A container is not a tiny virtual machine. It is an ordinary process on the host, wrapped in three Linux kernel features:</p><ul><li><strong>Namespaces</strong> control what the process can <em>see</em>. With its own PID namespace it believes it is process 1; with its own network namespace it has its own IP address and ports; with its own mount namespace it sees only its own filesystem. Others isolate host names (UTS), inter-process communication (IPC) and user IDs.</li><li><strong>Control groups (cgroups)</strong> control what the process can <em>use</em>: CPU, memory, disk I/O and the number of processes. For example, <code>docker run --memory 512m --cpus 1.5 ...</code> caps a container at 512&nbsp;MB of RAM and one and a half CPU cores.</li><li><strong>A union filesystem</strong> (the <code>overlay2</code> driver on most systems) stacks the image's read-only layers and adds one thin writable layer on top for the container. Files are copied up into that writable layer only when changed (copy-on-write), so a hundred containers from the same image share a single copy on disk.</li></ul><p>This model explains most beginner surprises: a container stops as soon as its main process exits; <code>localhost</code> inside a container means the container itself; and anything written to the writable layer disappears when the container is removed.</p><h2>6. Docker architecture</h2><pre><code> docker CLI  --REST API-->  dockerd  ---->  containerd  ---->  runc  ---->  your process
 (client)    (unix socket)  (daemon)        (lifecycle)       (OCI runtime)  (the container)
                               |
                               +--- pull / push --->  Registry (Docker Hub, GHCR, ECR ...)</code></pre><div class="doc__table"><table><thead><tr><th>Component</th><th>Role</th></tr></thead><tbody><tr><td>Docker client (<code>docker</code>)</td><td>The command-line tool you type into. It only sends requests; it does not run containers itself.</td></tr><tr><td>Docker daemon (<code>dockerd</code>)</td><td>The background service that manages images, containers, networks and volumes, and runs builds through BuildKit. It listens on <code>/var/run/docker.sock</code>.</td></tr><tr><td>containerd</td><td>Manages the container lifecycle: pulling and storing images, creating, starting and stopping containers.</td></tr><tr><td>runc</td><td>The low-level OCI runtime that asks the kernel to create the namespaces and cgroups, then starts your process.</td></tr><tr><td>Registry</td><td>A server that stores and distributes images. Docker Hub is the default; GitHub Container Registry, Amazon ECR, Google Artifact Registry and self-hosted registries work the same way.</td></tr></tbody></table></div><p>What happens when you type <code>docker run -p 8080:80 nginx</code>:</p><ol><li>The CLI sends a &ldquo;create and start a container&rdquo; request to the daemon.</li><li>The daemon looks for the <code>nginx</code> image locally.</li><li>If it is missing, the image is pulled layer by layer from Docker Hub.</li><li>The daemon prepares a writable layer, a network interface with an IP address, and the port mapping from host port 8080 to container port 80.</li><li>containerd and runc start the image's default command inside the new namespaces and cgroups.</li><li>Output streams back to your terminal, or to <code>docker logs</code> when the container runs in the background.</li></ol><div class="doc__note">Whoever can talk to <code>/var/run/docker.sock</code> effectively has root on the host, because they can start a container that mounts the whole host filesystem. Only add trusted users to the <code>docker</code> group, and think twice before mounting the socket into a container.</div><h2>7. Images, layers, tags and digests</h2><p>An image name has up to five parts. Only the repository is required; everything else has a default:</p><pre><code>docker.io / library / nginx : alpine @ sha256:...
 registry   namespace  repo    tag      digest</code></pre><div class="doc__table"><table><thead><tr><th>Part</th><th>Default</th><th>Meaning</th></tr></thead><tbody><tr><td>Registry</td><td><code>docker.io</code></td><td>Which server stores the image</td></tr><tr><td>Namespace</td><td><code>library</code></td><td>The user or organisation; <code>library</code> holds the Docker Official Images</td></tr><tr><td>Repository</td><td>&mdash;</td><td>The image name, such as <code>nginx</code>, <code>python</code> or <code>postgres</code></td></tr><tr><td>Tag</td><td><code>latest</code></td><td>A human-friendly, <em>movable</em> label, such as <code>1.0</code>, <code>3.13-slim</code> or <code>alpine</code></td></tr><tr><td>Digest</td><td>&mdash;</td><td>A content hash that identifies one exact, <em>immutable</em> image</td></tr></tbody></table></div><p>So <code>nginx</code> really means <code>docker.io/library/nginx:latest</code>. Note that <code>latest</code> is just the default tag name; it does not guarantee the newest version. Use explicit tags in real projects, and digests when something must never change underneath you.</p><p>Every image is a stack of read-only <strong>layers</strong>, each one the result of a build step. Layers are shared and cached: if ten images use the same base, it is downloaded and stored once.</p><pre><code>docker pull nginx:alpine          # download an image
docker image ls                   # list local images
docker history nginx:alpine       # show its layers and their sizes
docker image inspect nginx:alpine # full metadata as JSON
docker rmi nginx:alpine           # remove an image
docker image prune                # remove dangling (untagged) images</code></pre><p>On Docker Hub, prefer images marked <strong>Docker Official Image</strong> or <strong>Verified Publisher</strong>. Anyone can publish an image, so treat unknown ones like any other software you download from the internet.</p><h2>8. The container lifecycle</h2><pre><code>         docker create              docker start
image  ----------------&gt;  created  ------------&gt;  running  &lt;------&gt;  paused
                                                   |   ^    pause / unpause
                       docker stop / kill / exit   |   |  docker start
                                                   v   |
                                                  exited
                                                    |  docker rm
                                                    v
                                                 removed</code></pre><div class="doc__table"><table><thead><tr><th>Command</th><th>What it does</th></tr></thead><tbody><tr><td><code>docker run</code></td><td>Create and start a new container in one step (pulling the image first if needed)</td></tr><tr><td><code>docker ps</code> / <code>docker ps -a</code></td><td>List running containers / all containers including stopped ones</td></tr><tr><td><code>docker stop</code></td><td>Send SIGTERM, wait 10 seconds, then SIGKILL if the process is still alive</td></tr><tr><td><code>docker kill</code></td><td>Send SIGKILL immediately</td></tr><tr><td><code>docker start</code> / <code>docker restart</code></td><td>Start a stopped container again, keeping its writable layer</td></tr><tr><td><code>docker pause</code> / <code>docker unpause</code></td><td>Freeze and resume all processes in the container</td></tr><tr><td><code>docker rm</code> / <code>docker rm -f</code></td><td>Remove a stopped container / force-remove a running one</td></tr><tr><td><code>docker logs</code></td><td>Show what the main process wrote to stdout and stderr</td></tr><tr><td><code>docker exec</code></td><td>Run an extra command inside a running container</td></tr><tr><td><code>docker inspect</code></td><td>Show full details: IP address, mounts, environment, state</td></tr></tbody></table></div><p>To keep a service running after crashes and reboots, add a restart policy: <code>docker run -d --restart unless-stopped ...</code>.</p><h2>9. Hands-on: your first containers</h2><h3>Step 1 &mdash; Check the installation</h3><p>Install Docker Desktop on macOS or Windows, or Docker Engine on Linux (see the install section of the <a href="/docs/docker-docs">Docker Documentation Guide</a>), then run:</p><pre><code>docker version
docker run hello-world</code></pre><p><code>docker version</code> must show both a <strong>Client</strong> and a <strong>Server</strong> section. <code>hello-world</code> prints a message describing exactly the steps from section 6: the client contacted the daemon, the daemon pulled the image, created a container and streamed its output back.</p><h3>Step 2 &mdash; Run a web server</h3><pre><code>docker run -d --name web -p 8080:80 nginx:alpine
docker ps
docker logs -f web</code></pre><p>Open <code>http://localhost:8080</code> and you will see the nginx welcome page; each refresh adds a line to the logs (press <code>Ctrl+C</code> to stop following them). The flags: <code>-d</code> runs in the background (detached), <code>--name</code> gives a fixed name instead of a random one, and <code>-p 8080:80</code> publishes container port 80 on host port 8080.</p><h3>Step 3 &mdash; Look inside</h3><pre><code>docker exec -it web sh
ls /usr/share/nginx/html
cat /etc/os-release
exit</code></pre><p><code>-it</code> gives you an interactive terminal. You are now in a minimal Alpine Linux system that is entirely separate from your own. Typing <code>exit</code> leaves the shell; the container keeps running.</p><h3>Step 4 &mdash; Throwaway environments</h3><pre><code>docker run --rm -it ubuntu bash
docker run --rm python:3.13-slim python -c "print('Hello from Python in a container')"
docker run --rm node:24-alpine node -e "console.log(process.version)"</code></pre><p><code>--rm</code> deletes the container as soon as it exits. In seconds you get a clean Ubuntu shell, or any Python or Node version, without installing anything on your machine.</p><h3>Step 5 &mdash; Clean up</h3><pre><code>docker stop web
docker rm web
docker system df       # how much disk Docker is using
docker system prune    # remove stopped containers, unused networks and dangling images</code></pre><h2>10. Your first Dockerfile</h2><p>A <strong>Dockerfile</strong> is a plain-text recipe that tells Docker how to build an image. Create a folder <code>hello-docker</code> with these four files.</p><p><code>app.py</code>:</p><pre><code>from flask import Flask

app = Flask(__name__)

@app.get("/")
def home():
    return {"message": "Hello from Docker!"}</code></pre><p><code>requirements.txt</code>:</p><pre><code>flask</code></pre><p><code>Dockerfile</code>:</p><pre><code># syntax=docker/dockerfile:1
FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN useradd --create-home appuser
USER appuser

EXPOSE 5000
CMD ["flask", "--app", "app", "run", "--host", "0.0.0.0", "--port", "5000"]</code></pre><p><code>.dockerignore</code>:</p><pre><code>.git
__pycache__
.venv
.env</code></pre><p>Build the image and run it:</p><pre><code>docker build -t hello-docker:1.0 .
docker run --rm -p 5000:5000 hello-docker:1.0</code></pre><p>Open <code>http://localhost:5000</code> and you get <code>{"message": "Hello from Docker!"}</code>. The final <code>.</code> in <code>docker build</code> is the <strong>build context</strong>: the folder whose files are sent to the builder, minus whatever <code>.dockerignore</code> excludes.</p><div class="doc__note">Notice <code>--host 0.0.0.0</code>. A server that listens only on <code>127.0.0.1</code> inside a container can be reached only from inside that same container, so the published port appears dead. This is the most common &ldquo;my container runs but I cannot open it&rdquo; mistake. The Flask development server is fine for learning; for production, run a real server such as gunicorn.</div><h3>Why the file is ordered this way</h3><p>Each instruction creates a layer, and Docker reuses a cached layer as long as that instruction and everything before it are unchanged. Because <code>requirements.txt</code> is copied and installed <em>before</em> the rest of the code, editing <code>app.py</code> only rebuilds from <code>COPY . .</code> onwards; the slow <code>pip install</code> step comes straight from cache. Put what changes rarely at the top and what changes often at the bottom.</p><h3>The instructions you will use most</h3><div class="doc__table"><table><thead><tr><th>Instruction</th><th>Purpose</th></tr></thead><tbody><tr><td><code>FROM</code></td><td>The base image to start from. Every Dockerfile begins with it.</td></tr><tr><td><code>WORKDIR</code></td><td>Set (and create) the working directory for the following instructions and for the running container.</td></tr><tr><td><code>COPY</code></td><td>Copy files from the build context into the image. Prefer it over <code>ADD</code>, which also extracts archives and downloads URLs.</td></tr><tr><td><code>RUN</code></td><td>Execute a command at <em>build</em> time, such as installing packages.</td></tr><tr><td><code>ENV</code></td><td>Set an environment variable that stays in the image and the running container.</td></tr><tr><td><code>ARG</code></td><td>A variable available only during the build (<code>docker build --build-arg</code>). Never use it for secrets.</td></tr><tr><td><code>EXPOSE</code></td><td>Document which port the app listens on. It does not publish the port; <code>-p</code> does.</td></tr><tr><td><code>USER</code></td><td>Switch to a non-root user for the following instructions and at run time.</td></tr><tr><td><code>CMD</code></td><td>The default command when the container starts; replaced by anything you type after the image name in <code>docker run</code>.</td></tr><tr><td><code>ENTRYPOINT</code></td><td>Makes the container behave like one executable; <code>CMD</code> then supplies its default arguments.</td></tr><tr><td><code>HEALTHCHECK</code></td><td>A command Docker runs periodically to decide whether the container is healthy.</td></tr></tbody></table></div><p>Write <code>CMD</code> and <code>ENTRYPOINT</code> in the JSON (exec) form, <code>["flask", "run"]</code>, not the shell form <code>flask run</code>. With the exec form your app is process 1 and receives the stop signal directly, so <code>docker stop</code> shuts it down cleanly instead of waiting 10 seconds and killing it. For an existing project, <code>docker init</code> generates a Dockerfile, <code>compose.yaml</code> and <code>.dockerignore</code> following current best practice; read what it writes rather than treating it as finished.</p><h2>11. Keeping data: volumes and bind mounts</h2><p>A container's writable layer is deleted together with the container. Anything that must survive goes into a mount:</p><div class="doc__table"><table><thead><tr><th>Type</th><th>Example</th><th>Use it for</th></tr></thead><tbody><tr><td>Named volume</td><td><code>-v pgdata:/var/lib/postgresql/data</code></td><td>Database files and any data Docker should manage. Survives <code>docker rm</code>, fast on every platform, easy to back up.</td></tr><tr><td>Bind mount</td><td><code>-v "$PWD/site":/usr/share/nginx/html:ro</code></td><td>Sharing a host folder, typically source code during development. Changes appear instantly on both sides.</td></tr><tr><td>tmpfs</td><td><code>--tmpfs /tmp</code></td><td>Scratch files kept in memory only, never written to disk.</td></tr></tbody></table></div><p>Prove that a volume outlives its containers:</p><pre><code>docker run --rm -v notes:/data alpine sh -c "echo 'first note' &gt;&gt; /data/notes.txt"
docker run --rm -v notes:/data alpine sh -c "echo 'second note' &gt;&gt; /data/notes.txt"
docker run --rm -v notes:/data alpine cat /data/notes.txt</code></pre><p>Three separate containers were created and deleted, yet both lines are still there. Manage volumes with <code>docker volume ls</code>, <code>docker volume inspect notes</code> and <code>docker volume rm notes</code>.</p><p>And a bind mount for live editing: create <code>site/index.html</code>, then run</p><pre><code>docker run -d --name site -p 8081:80 -v "$PWD/site":/usr/share/nginx/html:ro nginx:alpine</code></pre><p>Edit the HTML file on your machine and refresh <code>http://localhost:8081</code>; the change is live with no rebuild. The <code>:ro</code> suffix makes the mount read-only inside the container. The longer <code>--mount type=bind,src=...,dst=...</code> syntax does the same and is clearer in scripts.</p><h2>12. Networking</h2><div class="doc__table"><table><thead><tr><th>Driver</th><th>Behaviour</th></tr></thead><tbody><tr><td>bridge (default)</td><td>Containers get a private IP on an internal network and reach the outside through NAT. On the default bridge they can only find each other by IP.</td></tr><tr><td>User-defined bridge</td><td>Created with <code>docker network create</code>. Adds built-in DNS, so containers reach each other <strong>by name</strong>. Use this for anything with more than one container.</td></tr><tr><td>host</td><td>The container shares the host's network stack directly; no port mapping is needed or possible.</td></tr><tr><td>none</td><td>No networking at all, for fully isolated jobs.</td></tr><tr><td>overlay</td><td>Spans several Docker hosts (Swarm mode).</td></tr></tbody></table></div><p>Let two containers talk by name:</p><pre><code>docker network create demo-net
docker run -d --name cache --network demo-net redis:alpine
docker run --rm -it --network demo-net redis:alpine redis-cli -h cache ping</code></pre><p>The last command prints <code>PONG</code>: the second container found the first simply by its name, <code>cache</code>.</p><p>Port publishing patterns: <code>-p 8080:80</code> maps host port 8080 to container port 80 on all host interfaces; <code>-p 127.0.0.1:8080:80</code> keeps it reachable from your own machine only; <code>-P</code> publishes every <code>EXPOSE</code>d port on a random host port. From inside a container, <code>localhost</code> is the container itself; to reach a service running on your computer from Docker Desktop, use the host name <code>host.docker.internal</code>.</p><h2>13. Docker Compose: many containers, one file</h2><p>Real applications are rarely one container. Compose describes all of them &mdash; images, builds, ports, environment variables, volumes and networks &mdash; in a single <code>compose.yaml</code> and starts them with one command. Extend the Flask app with a Redis visit counter.</p><p><code>app.py</code>:</p><pre><code>import os

from flask import Flask
from redis import Redis

app = Flask(__name__)
redis = Redis(host=os.getenv("REDIS_HOST", "cache"), port=6379)

@app.get("/")
def home():
    visits = redis.incr("visits")
    return {"message": "Hello from Docker!", "visits": visits}</code></pre><p><code>requirements.txt</code>:</p><pre><code>flask
redis</code></pre><p><code>compose.yaml</code>:</p><pre><code>services:
  web:
    build: .
    ports:
      - "5000:5000"
    environment:
      REDIS_HOST: cache
    depends_on:
      - cache

  cache:
    image: redis:alpine
    volumes:
      - cache-data:/data

volumes:
  cache-data:</code></pre><pre><code>docker compose up -d --build   # build and start everything in the background
docker compose ps              # status of each service
docker compose logs -f web     # follow one service's logs
docker compose exec web sh     # shell into a service
docker compose down            # stop and remove containers and the network
docker compose down -v         # ...and delete the volumes too</code></pre><p>Every refresh of <code>http://localhost:5000</code> increases <code>visits</code>, and the count survives <code>docker compose down</code> because Redis stores it in the <code>cache-data</code> volume. Compose creates a private network for the project automatically, which is why <code>web</code> reaches Redis at the host name <code>cache</code> &mdash; the service name.</p><p>Two modern conventions: name the file <code>compose.yaml</code> and leave out the old top-level <code>version:</code> key, which is obsolete; and type <code>docker compose</code> with a space &mdash; the old <code>docker-compose</code> binary is retired.</p><h2>14. The Docker ecosystem</h2><div class="doc__table"><table><thead><tr><th>Tool</th><th>What it is</th></tr></thead><tbody><tr><td>Docker Engine</td><td>The daemon, CLI and runtime. Runs natively on Linux and is all a server needs.</td></tr><tr><td>Docker Desktop</td><td>An app for macOS, Windows and Linux that bundles the Engine (inside a small VM), the CLI, Compose, Buildx, Scout and a graphical dashboard.</td></tr><tr><td>Docker Hub</td><td>The default public registry: Docker Official Images, Verified Publisher images and your own repositories.</td></tr><tr><td>Docker Compose</td><td>Defines and runs multi-container applications from a YAML file.</td></tr><tr><td>BuildKit and Buildx</td><td>The build engine behind <code>docker build</code>: parallel steps, advanced caching, build secrets and multi-platform images.</td></tr><tr><td>Docker Scout</td><td>Analyses images for known vulnerabilities and suggests base-image updates (<code>docker scout quickview</code>, <code>docker scout cves</code>).</td></tr><tr><td>Kubernetes</td><td>Not a Docker product. An orchestrator that runs containers across a cluster of machines, with scaling, self-healing and rolling updates. It runs the same OCI images you build with Docker.</td></tr><tr><td>Alternatives</td><td>Podman, containerd with nerdctl, and others use the same OCI image format, so your images and Dockerfiles stay portable.</td></tr></tbody></table></div><h2>15. Where Docker is used</h2><ul><li><strong>Local development</strong> &mdash; start a database, a cache and a message queue with one Compose file instead of installing each one.</li><li><strong>Continuous integration</strong> &mdash; every test run starts from the same clean image, so results are reproducible.</li><li><strong>Microservices</strong> &mdash; each service ships, scales and updates independently in its own image.</li><li><strong>Deployment</strong> &mdash; the same image runs on Cloud Run, AWS ECS, Azure Container Apps, Kubernetes, Fly.io, Render or a plain VPS.</li><li><strong>Data science and AI</strong> &mdash; pin exact library and runtime versions so notebooks and models run identically later; Docker Model Runner also runs local LLMs.</li><li><strong>Trying software</strong> &mdash; run any tool for a few minutes, then remove it without a trace.</li></ul><h2>16. Beginner best practices</h2><ol><li>Start from official, small base images (<code>-slim</code> or <code>-alpine</code> variants) and pin a version tag instead of <code>latest</code>.</li><li>Always add a <code>.dockerignore</code> to keep <code>.git</code>, dependency folders and <code>.env</code> files out of the build context and the image.</li><li>Order the Dockerfile for caching: dependency manifests and installs first, source code last.</li><li>Run one main process per container; connect services through a network, not by cramming them into one image.</li><li>Run as a non-root user with <code>USER</code>.</li><li>Never bake passwords or tokens into an image through <code>COPY</code>, <code>ARG</code> or <code>ENV</code>; pass them at run time or use build secrets.</li><li>Configure the app with environment variables so one image works in every environment.</li><li>Log to stdout and stderr, not to files inside the container, so <code>docker logs</code> and your platform can collect them.</li><li>Use multi-stage builds so compilers and build tools never reach the final image.</li><li>Put data that matters in named volumes.</li><li>Scan images with <code>docker scout cves</code> and rebuild regularly to pick up security patches.</li><li>Clean up now and then with <code>docker system df</code> and <code>docker system prune</code>.</li></ol><h2>17. Common beginner problems</h2><div class="doc__table"><table><thead><tr><th>Symptom</th><th>Cause</th><th>Fix</th></tr></thead><tbody><tr><td>&ldquo;Cannot connect to the Docker daemon&rdquo;</td><td>The daemon is not running</td><td>Start Docker Desktop, or <code>sudo systemctl start docker</code> on Linux</td></tr><tr><td>&ldquo;permission denied ... docker.sock&rdquo; on Linux</td><td>Your user is not in the <code>docker</code> group</td><td><code>sudo usermod -aG docker $USER</code>, then log out and back in (remember this grants root-equivalent access)</td></tr><tr><td>Container exits right after starting</td><td>The main process finished or crashed</td><td>Read <code>docker logs NAME</code> and <code>docker ps -a</code>; the container must run a long-lived foreground process</td></tr><tr><td>&ldquo;port is already allocated&rdquo;</td><td>Another program or container already uses that host port</td><td>Pick another host port, such as <code>-p 8081:80</code>, or stop the other container</td></tr><tr><td>Container is running but the page will not open</td><td>The app listens on <code>127.0.0.1</code> inside the container, or the port was not published</td><td>Listen on <code>0.0.0.0</code> and add <code>-p</code></td></tr><tr><td>Data gone after <code>docker rm</code></td><td>It was written to the container's writable layer</td><td>Mount a named volume at the data path</td></tr><tr><td>Code changes do not show up</td><td>The running container uses the old image</td><td>Rebuild: <code>docker build</code> again, or <code>docker compose up --build</code>; use a bind mount or Compose watch while developing</td></tr><tr><td>&ldquo;exec format error&rdquo;</td><td>The image was built for another CPU architecture (arm64 vs amd64)</td><td>Build for the target with <code>--platform linux/amd64</code>, or build a multi-platform image with Buildx</td></tr><tr><td>Image is huge</td><td>A full base image, build tools left behind, or a bloated build context</td><td>Use a slim base, multi-stage builds and <code>.dockerignore</code>; check with <code>docker history</code></td></tr><tr><td>Disk is full</td><td>Old images, stopped containers and build cache pile up</td><td><code>docker system df</code>, then <code>docker system prune</code> (add <code>-a</code> to also remove unused images)</td></tr></tbody></table></div><h2>18. Glossary</h2><div class="doc__table"><table><thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody><tr><td>Image</td><td>A read-only, layered template containing a filesystem and metadata, used to create containers</td></tr><tr><td>Container</td><td>A running (or stopped) instance of an image: an isolated process with its own writable layer</td></tr><tr><td>Dockerfile</td><td>The text recipe used to build an image</td></tr><tr><td>Build context</td><td>The set of files sent to the builder, usually the current folder</td></tr><tr><td>Layer</td><td>One read-only filesystem change produced by a build step; shared and cached</td></tr><tr><td>Registry / repository</td><td>A server that stores images / a named collection of image versions on it</td></tr><tr><td>Tag / digest</td><td>A movable, human-friendly label / an immutable content hash for one exact image</td></tr><tr><td>Volume</td><td>Persistent storage managed by Docker that outlives containers</td></tr><tr><td>Bind mount</td><td>A host folder mounted directly into a container</td></tr><tr><td>Daemon</td><td>The background service, <code>dockerd</code>, that does the actual work</td></tr><tr><td>OCI</td><td>Open Container Initiative: the open standards for image formats and runtimes</td></tr><tr><td>Orchestration</td><td>Running and managing containers across many machines, as Kubernetes does</td></tr></tbody></table></div><h2>19. Command cheat sheet</h2><pre><code># Images
docker pull IMAGE[:TAG]
docker build -t NAME:TAG .
docker image ls
docker rmi IMAGE
docker tag SOURCE TARGET
docker push NAME:TAG

# Containers
docker run -d --name NAME -p HOST:CONTAINER IMAGE
docker run --rm -it IMAGE sh
docker ps -a
docker logs -f NAME
docker exec -it NAME sh
docker stop NAME
docker start NAME
docker rm NAME
docker inspect NAME
docker stats

# Volumes and networks
docker volume create NAME
docker volume ls
docker network create NAME
docker network ls

# Compose
docker compose up -d --build
docker compose ps
docker compose logs -f SERVICE
docker compose down

# Housekeeping
docker system df
docker system prune
docker login</code></pre><h2>20. What to learn next</h2><ol><li>Work through Docker's official <strong>Get started</strong> tutorial to reinforce the basics.</li><li>Containerise one of your own projects: run <code>docker init</code> in it, then read and adjust what it generates.</li><li>Move every service your project needs &mdash; database, cache, queue &mdash; into a <code>compose.yaml</code>, and try <code>docker compose watch</code> for live reload.</li><li>Read the <a href="/docs/docker-docs">Docker Documentation Guide</a> on this site for multi-stage builds, build secrets, multi-platform images, publishing to a registry and hardened images.</li><li>Build and push images automatically in CI, for example with GitHub Actions.</li><li>When one machine is no longer enough, learn an orchestrator such as Kubernetes.</li></ol><div class="doc__refs"><h2>Official references</h2><ul><li><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Get started with Docker</a></li><li><a href="https://docs.docker.com/get-started/docker-overview/" target="_blank" rel="noopener noreferrer">What is Docker?</a></li><li><a href="https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/" target="_blank" rel="noopener noreferrer">What is a container?</a></li><li><a href="https://docs.docker.com/engine/install/" target="_blank" rel="noopener noreferrer">Install Docker Engine</a></li><li><a href="https://docs.docker.com/desktop/" target="_blank" rel="noopener noreferrer">Docker Desktop</a></li><li><a href="https://docs.docker.com/reference/dockerfile/" target="_blank" rel="noopener noreferrer">Dockerfile reference</a></li><li><a href="https://docs.docker.com/build/building/best-practices/" target="_blank" rel="noopener noreferrer">Building best practices</a></li><li><a href="https://docs.docker.com/engine/storage/" target="_blank" rel="noopener noreferrer">Storage</a></li><li><a href="https://docs.docker.com/engine/network/" target="_blank" rel="noopener noreferrer">Networking</a></li><li><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose</a></li><li><a href="https://hub.docker.com/" target="_blank" rel="noopener noreferrer">Docker Hub</a></li><li><a href="https://opencontainers.org/" target="_blank" rel="noopener noreferrer">Open Container Initiative</a></li></ul></div>`}
        />
      ),
      km: (
        <StaticDoc
          html={`<p class="doc__lede">Docker គឺជា platform បើកចំហសម្រាប់វេចខ្ចប់កម្មវិធីមួយ រួមជាមួយអ្វីៗទាំងអស់ដែលវាត្រូវការដើម្បីដំណើរការ &mdash; runtime នៃភាសា, libraries, ឧបករណ៍ប្រព័ន្ធ និង configuration &mdash; ទៅក្នុងឯកតាតែមួយហៅថា <strong>image</strong> រួចដំណើរការ image នោះជា process ដាច់ដោយឡែកមួយហៅថា <strong>container</strong>។ Image ដដែលដំណើរការដូចគ្នាបេះបិទនៅលើ laptop របស់អ្នក ម៉ាស៊ីនរបស់មិត្តរួមក្រុម CI runner និង production server។ សេចក្តីផ្តើមនេះពន្យល់ថា Docker ជាអ្វី ហេតុអ្វីវាកើតមាន និងរបៀបដែលវាដំណើរការនៅខាងក្នុង រួចនាំអ្នកមួយជំហានម្តងៗ ឆ្លងកាត់ containers ដំបូង Dockerfile ដំបូង volumes, networks និង Compose។</p><div class="doc__note">អ្នកមិនចាំបាច់មានចំណេះដឹង Docker ពីមុនទេ គ្រាន់តែស្គាល់ការប្រើ terminal បន្តិចបន្តួចប៉ុណ្ណោះ។ Command ខាងក្រោមទាំងអស់អាចវាយតាមដូចដែលបានសរសេរ។ ពេលអានចប់ សូមបន្តទៅ <a href="/docs/docker-docs">មគ្គុទ្ទេសក៍ឯកសារ Docker</a> ដែលគូសផែនទីគេហទំព័រផ្លូវការ និងនិយាយពីប្រធានបទ production ដូចជា multi-platform builds, registries និង hardened images។</div><h2>1. Docker ជាអ្វី?</h2><p>ពាក្យ &ldquo;Docker&rdquo; ត្រូវបានប្រើសម្រាប់របស់បីយ៉ាងដែលទាក់ទងគ្នា៖</p><ul><li><strong>Docker, Inc.</strong> &mdash; ក្រុមហ៊ុនដែលបង្កើតឧបករណ៍នេះ និងគ្រប់គ្រង Docker Hub។</li><li><strong>Docker Engine</strong> &mdash; runtime open-source ដែល build images និងដំណើរការ containers។ Source code របស់វានៅក្នុង project Moby។</li><li><strong>ឧបករណ៍ Docker</strong> &mdash; CLI <code>docker</code>, Docker Desktop, Docker Hub, Docker Compose, Docker Build និង Docker Scout។</li></ul><p>ឈ្មោះនេះមកពីការដឹកជញ្ជូនតាមកប៉ាល់។ មុនពេលមាន container ដែកស្តង់ដារ ទំនិញត្រូវបានផ្ទុកដោយដៃម្តងមួយៗ ហើយកំពង់ផែនីមួយៗចាត់ចែងវាខុសៗគ្នា។ ប្រអប់ស្តង់ដារមួយសមនឹងកប៉ាល់ ឡាន ឬស្ទូចណាក៏បាន ដូច្នេះគ្មាននរណាត្រូវខ្វល់ថាមានអ្វីនៅខាងក្នុងទេ។ Docker image គឺជាប្រអប់ស្តង់ដារនោះសម្រាប់ software៖ មិនថាភាសា ឬ framework អ្វីក៏ដោយ វាត្រូវបាន build ដឹកជញ្ជូន និងចាប់ផ្តើមដោយ commands តែប៉ុន្មានដដែល។</p><h2>2. បញ្ហាដែល Docker ដោះស្រាយ</h2><ul><li><strong>&ldquo;វាដំណើរការលើម៉ាស៊ីនខ្ញុំ។&rdquo;</strong> កម្មវិធីដំណើរការល្អនៅលើម៉ាស៊ីនផ្ទាល់ខ្លួន ប៉ុន្តែបរាជ័យនៅលើ server ដោយសារកំណែ OS ខុសគ្នា ខ្វះ library ឬកំណែ runtime ផ្សេង។ ជាមួយ Docker បរិស្ថានត្រូវបានដឹកជញ្ជូននៅក្នុង image តែម្តង។</li><li><strong>Dependencies ប៉ះទង្គិចគ្នា។</strong> Project មួយត្រូវការ Python 3.10 មួយទៀតត្រូវការ 3.13; មួយត្រូវការ PostgreSQL 15 មួយទៀត 17។ Container នីមួយៗមានកំណែផ្ទាល់ខ្លួន ដូច្នេះវាមិនដែលប៉ះគ្នាឡើយ។</li><li><strong>ការចាប់ផ្តើមសមាជិកថ្មីយឺត។</strong> README ដែលមាន 20 ជំហានរៀបចំ ក្លាយជា <code>docker compose up</code> តែមួយ។</li><li><strong>បរិស្ថានឃ្លាតពីគ្នា។</strong> Development, testing និង production ខុសគ្នាបន្តិចម្តងៗ។ ការដំណើរការ image ដដែលនៅគ្រប់ទីកន្លែងបញ្ឈប់បញ្ហានេះ។</li><li><strong>Virtual machines ធ្ងន់។</strong> VM មួយក្នុងមួយ service ខ្ជះខ្ជាយ RAM រាប់ gigabytes និងពេល boot រាប់នាទី។ Containers ចាប់ផ្តើមក្នុងប្រហែលមួយវិនាទី ហើយចែករំលែក resources របស់ host។</li><li><strong>សាកល្បង software ដោយសុវត្ថិភាព។</strong> ដំណើរការ database ឧបករណ៍មួយ ឬ Linux distribution ទាំងមូលពីរបីនាទី រួចលុបវាចោលដោយមិនទុកអ្វីដំឡើងនៅលើម៉ាស៊ីនរបស់អ្នក។</li></ul><h2>3. ប្រវត្តិសង្ខេប</h2><div class="doc__table"><table><thead><tr><th>ឆ្នាំ</th><th>ព្រឹត្តិការណ៍សំខាន់</th></tr></thead><tbody><tr><td>2008</td><td>Linux ទទួលបានគ្រឹះដែល containers ត្រូវការ៖ namespaces និង control groups (cgroups) ដែល LXC ប្រើ។</td></tr><tr><td>2013</td><td>Solomon Hykes បង្ហាញ Docker នៅ PyCon; dotCloud ក្រុមហ៊ុនរបស់គាត់ ចេញផ្សាយវាជា open source ហើយក្រោយមកប្តូរឈ្មោះជា Docker, Inc.។</td></tr><tr><td>2014</td><td>Docker 1.0 ត្រូវបានចេញផ្សាយ ហើយ Docker Hub ក្លាយជា public registry លំនាំដើម។</td></tr><tr><td>2015</td><td>Open Container Initiative (OCI) ត្រូវបានបង្កើតឡើងដើម្បីធ្វើស្តង់ដារទម្រង់ image និង container runtime ដូច្នេះ images មិនជាប់នឹងក្រុមហ៊ុនតែមួយ។</td></tr><tr><td>2017</td><td>containerd ដែលជា runtime ស្នូលនៅក្នុង Docker ត្រូវបានប្រគល់ឱ្យ CNCF ហើយ source របស់ Docker ផ្លាស់ទៅ project Moby។</td></tr><tr><td>2020</td><td>ទម្រង់ឯកសារ Compose ត្រូវបានបោះពុម្ពជា Compose Specification បើកចំហ។</td></tr><tr><td>2021</td><td>Docker Desktop ក្លាយជា subscription បង់ប្រាក់សម្រាប់ក្រុមហ៊ុនធំៗ; វានៅតែឥតគិតថ្លៃសម្រាប់ការប្រើផ្ទាល់ខ្លួន ការអប់រំ open source និងអាជីវកម្មខ្នាតតូច។</td></tr><tr><td>2022</td><td>Kubernetes 1.24 ដក &ldquo;dockershim&rdquo; ចេញ។ Kubernetes ឥឡូវនិយាយជាមួយ containerd ឬ CRI-O ដោយផ្ទាល់ ប៉ុន្តែ images ដែល build ដោយ Docker នៅតែដំណើរការនៅទីនោះ ព្រោះវាជា OCI images ស្តង់ដារ។</td></tr><tr><td>2023</td><td>BuildKit ក្លាយជា builder លំនាំដើមនៅក្នុង Docker Engine 23.0 ដែលនាំមកនូវការ build លឿនជាង ស្របគ្នា និងចេះប្រើ cache។</td></tr></tbody></table></div><h2>4. Containers ធៀបនឹង virtual machines</h2><pre><code>      Virtual machines                    Containers
+---------+---------+---------+   +---------+---------+---------+
|  App A  |  App B  |  App C  |   |  App A  |  App B  |  App C  |
|  Libs   |  Libs   |  Libs   |   |  Libs   |  Libs   |  Libs   |
|Guest OS |Guest OS |Guest OS |   +---------+---------+---------+
+---------+---------+---------+   |        Docker Engine        |
|         Hypervisor          |   +-----------------------------+
+-----------------------------+   |   Host OS (shared kernel)   |
|          Host OS            |   +-----------------------------+
+-----------------------------+   |        Infrastructure       |
|        Infrastructure       |   +-----------------------------+
+-----------------------------+</code></pre><div class="doc__table"><table><thead><tr><th>ទិដ្ឋភាព</th><th>Virtual machine</th><th>Container</th></tr></thead><tbody><tr><td>អ្វីដែលត្រូវបាន virtualise</td><td>Hardware; VM នីមួយៗ boot ប្រព័ន្ធប្រតិបត្តិការ guest ពេញលេញ</td><td>ប្រព័ន្ធប្រតិបត្តិការ; containers ចែករំលែក kernel របស់ host</td></tr><tr><td>ទំហំធម្មតា</td><td>Gigabytes</td><td>Megabytes ដល់ពីរបីរយ megabytes</td></tr><tr><td>ពេលចាប់ផ្តើម</td><td>រាប់សិបវិនាទី ដល់រាប់នាទី</td><td>Milliseconds ដល់ពីរបីវិនាទី</td></tr><tr><td>ដង់ស៊ីតេ</td><td>ពីរបីក្នុងមួយ host</td><td>រាប់សិប ដល់រាប់រយក្នុងមួយ host</td></tr><tr><td>ភាពដាច់ដោយឡែក</td><td>ព្រំដែនរឹងមាំដែល hypervisor អនុវត្ត</td><td>ភាពដាច់ដោយឡែកកម្រិត process ដោយ kernel; ល្អសម្រាប់ workloads ផ្ទាល់ខ្លួន ប៉ុន្តែខ្សោយជាងសម្រាប់ដំណើរការ code ដែលមិនគួរទុកចិត្តពីអ្នកដទៃ</td></tr><tr><td>ប្រព័ន្ធប្រតិបត្តិការ</td><td>Guest OS ណាក៏បាន នៅលើ host ណាក៏បាន</td><td>Linux containers ត្រូវការ Linux kernel; Docker Desktop ដំណើរការ Linux VM តូចមួយជូនអ្នកនៅលើ macOS និង Windows</td></tr></tbody></table></div><p>ទាំងពីរនេះមិនមែនជាគូប្រជែងទេ។ នៅលើ cloud, containers ជាធម្មតាដំណើរការ <em>នៅក្នុង</em> virtual machines៖ VM ផ្តល់ព្រំដែនសុវត្ថិភាពរឹងមាំ ហើយ containers ផ្ទុក services ជាច្រើនយ៉ាងមានប្រសិទ្ធភាពនៅខាងក្នុងវា។</p><h2>5. របៀបដែល container ដំណើរការពិតប្រាកដ</h2><p>Container មិនមែនជា virtual machine តូចមួយទេ។ វាគឺជា process ធម្មតាមួយនៅលើ host ដែលត្រូវបានរុំដោយមុខងារ Linux kernel បីយ៉ាង៖</p><ul><li><strong>Namespaces</strong> គ្រប់គ្រងអ្វីដែល process អាច <em>មើលឃើញ</em>។ ជាមួយ PID namespace ផ្ទាល់ខ្លួន វាគិតថាខ្លួនជា process 1; ជាមួយ network namespace ផ្ទាល់ខ្លួន វាមាន IP address និង ports ផ្ទាល់ខ្លួន; ជាមួយ mount namespace ផ្ទាល់ខ្លួន វាឃើញតែ filesystem របស់វាប៉ុណ្ណោះ។ Namespaces ផ្សេងទៀតញែក host names (UTS), ការទំនាក់ទំនងរវាង processes (IPC) និង user IDs។</li><li><strong>Control groups (cgroups)</strong> គ្រប់គ្រងអ្វីដែល process អាច <em>ប្រើ</em>៖ CPU, memory, disk I/O និងចំនួន processes។ ឧទាហរណ៍ <code>docker run --memory 512m --cpus 1.5 ...</code> កំណត់ container ឱ្យប្រើ RAM អតិបរមា 512&nbsp;MB និង CPU មួយកន្លះ cores។</li><li><strong>Union filesystem</strong> (driver <code>overlay2</code> នៅលើប្រព័ន្ធភាគច្រើន) ដាក់ layers read-only របស់ image ជាជង់ ហើយបន្ថែម writable layer ស្តើងមួយពីលើសម្រាប់ container។ ឯកសារត្រូវបានចម្លងឡើងទៅ writable layer នោះតែពេលត្រូវបានកែប្រែប៉ុណ្ណោះ (copy-on-write) ដូច្នេះ containers មួយរយពី image ដដែលចែករំលែកច្បាប់តែមួយនៅលើ disk។</li></ul><p>គំរូនេះពន្យល់ពីការភ្ញាក់ផ្អើលភាគច្រើនរបស់អ្នកចាប់ផ្តើម៖ container ឈប់ភ្លាមនៅពេល main process របស់វាបញ្ចប់; <code>localhost</code> នៅក្នុង container មានន័យថា container ខ្លួនឯង; ហើយអ្វីៗដែលសរសេរទៅ writable layer នឹងបាត់នៅពេល container ត្រូវបានលុប។</p><h2>6. ស្ថាបត្យកម្ម Docker</h2><pre><code> docker CLI  --REST API-->  dockerd  ---->  containerd  ---->  runc  ---->  your process
 (client)    (unix socket)  (daemon)        (lifecycle)       (OCI runtime)  (the container)
                               |
                               +--- pull / push --->  Registry (Docker Hub, GHCR, ECR ...)</code></pre><div class="doc__table"><table><thead><tr><th>Component</th><th>តួនាទី</th></tr></thead><tbody><tr><td>Docker client (<code>docker</code>)</td><td>ឧបករណ៍ command-line ដែលអ្នកវាយចូល។ វាគ្រាន់តែផ្ញើសំណើ; វាមិនដំណើរការ containers ដោយខ្លួនឯងទេ។</td></tr><tr><td>Docker daemon (<code>dockerd</code>)</td><td>Service ផ្ទៃខាងក្រោយដែលគ្រប់គ្រង images, containers, networks និង volumes ហើយដំណើរការ builds តាមរយៈ BuildKit។ វាស្តាប់នៅលើ <code>/var/run/docker.sock</code>។</td></tr><tr><td>containerd</td><td>គ្រប់គ្រងវដ្តជីវិតរបស់ container៖ ទាញ និងរក្សាទុក images បង្កើត ចាប់ផ្តើម និងបញ្ឈប់ containers។</td></tr><tr><td>runc</td><td>OCI runtime កម្រិតទាបដែលស្នើ kernel ឱ្យបង្កើត namespaces និង cgroups រួចចាប់ផ្តើម process របស់អ្នក។</td></tr><tr><td>Registry</td><td>Server ដែលរក្សាទុក និងចែកចាយ images។ Docker Hub ជាលំនាំដើម; GitHub Container Registry, Amazon ECR, Google Artifact Registry និង registries ដែលអ្នកដំឡើងខ្លួនឯង ដំណើរការដូចគ្នា។</td></tr></tbody></table></div><p>អ្វីដែលកើតឡើងនៅពេលអ្នកវាយ <code>docker run -p 8080:80 nginx</code>៖</p><ol><li>CLI ផ្ញើសំណើ &ldquo;បង្កើត និងចាប់ផ្តើម container&rdquo; ទៅ daemon។</li><li>Daemon រក image <code>nginx</code> នៅក្នុងម៉ាស៊ីន។</li><li>បើរកមិនឃើញ image ត្រូវបានទាញពី Docker Hub ម្តងមួយ layer។</li><li>Daemon រៀបចំ writable layer មួយ network interface ដែលមាន IP address និង port mapping ពី host port 8080 ទៅ container port 80។</li><li>containerd និង runc ចាប់ផ្តើម command លំនាំដើមរបស់ image នៅក្នុង namespaces និង cgroups ថ្មី។</li><li>Output ហូរត្រឡប់មក terminal របស់អ្នក ឬទៅ <code>docker logs</code> នៅពេល container ដំណើរការនៅផ្ទៃខាងក្រោយ។</li></ol><div class="doc__note">អ្នកណាដែលអាចនិយាយជាមួយ <code>/var/run/docker.sock</code> គឺមានសិទ្ធិ root លើ host ជាក់ស្តែង ព្រោះគេអាចចាប់ផ្តើម container ដែល mount filesystem ទាំងមូលរបស់ host។ សូមបន្ថែមតែ users ដែលទុកចិត្តបានទៅក្នុង group <code>docker</code> ហើយគិតឱ្យបានល្អិតល្អន់មុននឹង mount socket ទៅក្នុង container។</div><h2>7. Images, layers, tags និង digests</h2><p>ឈ្មោះ image មានរហូតដល់ប្រាំផ្នែក។ មានតែ repository ប៉ុណ្ណោះដែលចាំបាច់; ផ្នែកផ្សេងទៀតមានតម្លៃលំនាំដើម៖</p><pre><code>docker.io / library / nginx : alpine @ sha256:...
 registry   namespace  repo    tag      digest</code></pre><div class="doc__table"><table><thead><tr><th>ផ្នែក</th><th>លំនាំដើម</th><th>អត្ថន័យ</th></tr></thead><tbody><tr><td>Registry</td><td><code>docker.io</code></td><td>Server ណាដែលរក្សាទុក image</td></tr><tr><td>Namespace</td><td><code>library</code></td><td>User ឬអង្គភាព; <code>library</code> ផ្ទុក Docker Official Images</td></tr><tr><td>Repository</td><td>&mdash;</td><td>ឈ្មោះ image ដូចជា <code>nginx</code>, <code>python</code> ឬ <code>postgres</code></td></tr><tr><td>Tag</td><td><code>latest</code></td><td>ស្លាកងាយយល់ដែល <em>អាចផ្លាស់ទី</em> បាន ដូចជា <code>1.0</code>, <code>3.13-slim</code> ឬ <code>alpine</code></td></tr><tr><td>Digest</td><td>&mdash;</td><td>Content hash ដែលកំណត់អត្តសញ្ញាណ image ពិតប្រាកដតែមួយ ដែល <em>មិនអាចផ្លាស់ប្តូរ</em> បាន</td></tr></tbody></table></div><p>ដូច្នេះ <code>nginx</code> ពិតជាមានន័យថា <code>docker.io/library/nginx:latest</code>។ សូមចំណាំថា <code>latest</code> គ្រាន់តែជាឈ្មោះ tag លំនាំដើម; វាមិនធានាថាជាកំណែថ្មីបំផុតទេ។ ប្រើ tags ច្បាស់លាស់នៅក្នុង projects ពិតប្រាកដ និង digests នៅពេលអ្វីមួយមិនត្រូវផ្លាស់ប្តូរពីក្រោយខ្នងអ្នកឡើយ។</p><p>Image នីមួយៗគឺជាជង់នៃ <strong>layers</strong> read-only ដែល layer នីមួយៗជាលទ្ធផលនៃជំហាន build មួយ។ Layers ត្រូវបានចែករំលែក និង cache៖ បើ images ដប់ប្រើ base ដូចគ្នា វាត្រូវបានទាញយក និងរក្សាទុកតែម្តងប៉ុណ្ណោះ។</p><pre><code>docker pull nginx:alpine          # download an image
docker image ls                   # list local images
docker history nginx:alpine       # show its layers and their sizes
docker image inspect nginx:alpine # full metadata as JSON
docker rmi nginx:alpine           # remove an image
docker image prune                # remove dangling (untagged) images</code></pre><p>នៅលើ Docker Hub សូមជ្រើសរើស images ដែលមានសញ្ញា <strong>Docker Official Image</strong> ឬ <strong>Verified Publisher</strong>។ នរណាក៏អាចបោះពុម្ព image បាន ដូច្នេះចាត់ទុក images ដែលមិនស្គាល់ដូចជា software ផ្សេងទៀតដែលអ្នកទាញយកពីអ៊ីនធឺណិត។</p><h2>8. វដ្តជីវិតរបស់ container</h2><pre><code>         docker create              docker start
image  ----------------&gt;  created  ------------&gt;  running  &lt;------&gt;  paused
                                                   |   ^    pause / unpause
                       docker stop / kill / exit   |   |  docker start
                                                   v   |
                                                  exited
                                                    |  docker rm
                                                    v
                                                 removed</code></pre><div class="doc__table"><table><thead><tr><th>Command</th><th>អ្វីដែលវាធ្វើ</th></tr></thead><tbody><tr><td><code>docker run</code></td><td>បង្កើត និងចាប់ផ្តើម container ថ្មីក្នុងជំហានតែមួយ (ទាញ image ជាមុនបើចាំបាច់)</td></tr><tr><td><code>docker ps</code> / <code>docker ps -a</code></td><td>បង្ហាញ containers ដែលកំពុងដំណើរការ / containers ទាំងអស់ រួមទាំងដែលបានឈប់</td></tr><tr><td><code>docker stop</code></td><td>ផ្ញើ SIGTERM រង់ចាំ 10 វិនាទី រួចផ្ញើ SIGKILL បើ process នៅតែរស់</td></tr><tr><td><code>docker kill</code></td><td>ផ្ញើ SIGKILL ភ្លាមៗ</td></tr><tr><td><code>docker start</code> / <code>docker restart</code></td><td>ចាប់ផ្តើម container ដែលបានឈប់ម្តងទៀត ដោយរក្សា writable layer របស់វា</td></tr><tr><td><code>docker pause</code> / <code>docker unpause</code></td><td>បង្កក និងបន្ត processes ទាំងអស់នៅក្នុង container</td></tr><tr><td><code>docker rm</code> / <code>docker rm -f</code></td><td>លុប container ដែលបានឈប់ / បង្ខំលុប container ដែលកំពុងដំណើរការ</td></tr><tr><td><code>docker logs</code></td><td>បង្ហាញអ្វីដែល main process បានសរសេរទៅ stdout និង stderr</td></tr><tr><td><code>docker exec</code></td><td>ដំណើរការ command បន្ថែមនៅក្នុង container ដែលកំពុងដំណើរការ</td></tr><tr><td><code>docker inspect</code></td><td>បង្ហាញព័ត៌មានលម្អិតពេញលេញ៖ IP address, mounts, environment, state</td></tr></tbody></table></div><p>ដើម្បីឱ្យ service បន្តដំណើរការក្រោយពេល crash និង reboot សូមបន្ថែម restart policy៖ <code>docker run -d --restart unless-stopped ...</code>។</p><h2>9. អនុវត្តផ្ទាល់៖ containers ដំបូងរបស់អ្នក</h2><h3>ជំហានទី 1 &mdash; ពិនិត្យការដំឡើង</h3><p>ដំឡើង Docker Desktop នៅលើ macOS ឬ Windows ឬ Docker Engine នៅលើ Linux (មើលផ្នែកដំឡើងនៃ <a href="/docs/docker-docs">មគ្គុទ្ទេសក៍ឯកសារ Docker</a>) រួចដំណើរការ៖</p><pre><code>docker version
docker run hello-world</code></pre><p><code>docker version</code> ត្រូវតែបង្ហាញទាំងផ្នែក <strong>Client</strong> និង <strong>Server</strong>។ <code>hello-world</code> បោះពុម្ពសារដែលរៀបរាប់ពីជំហានដូចក្នុងផ្នែកទី 6 បេះបិទ៖ client បានទាក់ទង daemon, daemon បានទាញ image បង្កើត container ហើយបញ្ជូន output របស់វាត្រឡប់មកវិញ។</p><h3>ជំហានទី 2 &mdash; ដំណើរការ web server</h3><pre><code>docker run -d --name web -p 8080:80 nginx:alpine
docker ps
docker logs -f web</code></pre><p>បើក <code>http://localhost:8080</code> ហើយអ្នកនឹងឃើញទំព័រស្វាគមន៍របស់ nginx; ការ refresh នីមួយៗបន្ថែមបន្ទាត់មួយទៅ logs (ចុច <code>Ctrl+C</code> ដើម្បីឈប់តាមដាន)។ Flags៖ <code>-d</code> ដំណើរការនៅផ្ទៃខាងក្រោយ (detached), <code>--name</code> ផ្តល់ឈ្មោះថេរជំនួសឱ្យឈ្មោះចៃដន្យ ហើយ <code>-p 8080:80</code> បើក container port 80 នៅលើ host port 8080។</p><h3>ជំហានទី 3 &mdash; មើលខាងក្នុង</h3><pre><code>docker exec -it web sh
ls /usr/share/nginx/html
cat /etc/os-release
exit</code></pre><p><code>-it</code> ផ្តល់ឱ្យអ្នកនូវ terminal អន្តរកម្ម។ ឥឡូវអ្នកស្ថិតនៅក្នុងប្រព័ន្ធ Alpine Linux តូចមួយដែលដាច់ដោយឡែកទាំងស្រុងពីប្រព័ន្ធរបស់អ្នក។ ការវាយ <code>exit</code> ចាកចេញពី shell; container នៅតែបន្តដំណើរការ។</p><h3>ជំហានទី 4 &mdash; បរិស្ថានប្រើហើយបោះចោល</h3><pre><code>docker run --rm -it ubuntu bash
docker run --rm python:3.13-slim python -c "print('Hello from Python in a container')"
docker run --rm node:24-alpine node -e "console.log(process.version)"</code></pre><p><code>--rm</code> លុប container ភ្លាមនៅពេលវាបញ្ចប់។ ក្នុងរយៈពេលប៉ុន្មានវិនាទី អ្នកទទួលបាន Ubuntu shell ស្អាតមួយ ឬកំណែ Python ឬ Node ណាមួយ ដោយមិនចាំបាច់ដំឡើងអ្វីនៅលើម៉ាស៊ីនរបស់អ្នក។</p><h3>ជំហានទី 5 &mdash; សម្អាត</h3><pre><code>docker stop web
docker rm web
docker system df       # how much disk Docker is using
docker system prune    # remove stopped containers, unused networks and dangling images</code></pre><h2>10. Dockerfile ដំបូងរបស់អ្នក</h2><p><strong>Dockerfile</strong> គឺជារូបមន្តអត្ថបទធម្មតាដែលប្រាប់ Docker ពីរបៀប build image។ បង្កើត folder <code>hello-docker</code> ដែលមានឯកសារទាំងបួននេះ។</p><p><code>app.py</code>:</p><pre><code>from flask import Flask

app = Flask(__name__)

@app.get("/")
def home():
    return {"message": "Hello from Docker!"}</code></pre><p><code>requirements.txt</code>:</p><pre><code>flask</code></pre><p><code>Dockerfile</code>:</p><pre><code># syntax=docker/dockerfile:1
FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN useradd --create-home appuser
USER appuser

EXPOSE 5000
CMD ["flask", "--app", "app", "run", "--host", "0.0.0.0", "--port", "5000"]</code></pre><p><code>.dockerignore</code>:</p><pre><code>.git
__pycache__
.venv
.env</code></pre><p>Build image ហើយដំណើរការវា៖</p><pre><code>docker build -t hello-docker:1.0 .
docker run --rm -p 5000:5000 hello-docker:1.0</code></pre><p>បើក <code>http://localhost:5000</code> ហើយអ្នកនឹងទទួលបាន <code>{"message": "Hello from Docker!"}</code>។ សញ្ញា <code>.</code> ចុងក្រោយនៅក្នុង <code>docker build</code> គឺជា <strong>build context</strong>៖ folder ដែលឯកសាររបស់វាត្រូវបានផ្ញើទៅ builder ដកចេញនូវអ្វីដែល <code>.dockerignore</code> មិនរាប់បញ្ចូល។</p><div class="doc__note">សូមកត់សម្គាល់ <code>--host 0.0.0.0</code>។ Server ដែលស្តាប់តែលើ <code>127.0.0.1</code> នៅក្នុង container អាចចូលដល់បានតែពីក្នុង container ដដែលប៉ុណ្ណោះ ដូច្នេះ port ដែលបាន publish ហាក់ដូចជាស្លាប់។ នេះជាកំហុស &ldquo;container របស់ខ្ញុំដំណើរការ ប៉ុន្តែខ្ញុំបើកវាមិនបាន&rdquo; ដែលកើតមានញឹកញាប់បំផុត។ Flask development server ល្អសម្រាប់ការរៀន; សម្រាប់ production សូមដំណើរការ server ពិតប្រាកដដូចជា gunicorn។</div><h3>ហេតុអ្វីឯកសារត្រូវបានរៀបលំដាប់បែបនេះ</h3><p>Instruction នីមួយៗបង្កើត layer មួយ ហើយ Docker ប្រើ layer ដែលបាន cache ឡើងវិញ ដរាបណា instruction នោះ និងអ្វីៗទាំងអស់មុនវាមិនផ្លាស់ប្តូរ។ ដោយសារ <code>requirements.txt</code> ត្រូវបានចម្លង និងដំឡើង <em>មុន</em> code ដែលនៅសល់ ការកែ <code>app.py</code> គ្រាន់តែ rebuild ចាប់ពី <code>COPY . .</code> តទៅ; ជំហាន <code>pip install</code> ដែលយឺតមកពី cache ផ្ទាល់។ ដាក់អ្វីដែលកម្រផ្លាស់ប្តូរនៅខាងលើ និងអ្វីដែលផ្លាស់ប្តូរញឹកញាប់នៅខាងក្រោម។</p><h3>Instructions ដែលអ្នកនឹងប្រើច្រើនបំផុត</h3><div class="doc__table"><table><thead><tr><th>Instruction</th><th>គោលបំណង</th></tr></thead><tbody><tr><td><code>FROM</code></td><td>Base image ដែលត្រូវចាប់ផ្តើម។ Dockerfile គ្រប់ឯកសារចាប់ផ្តើមដោយវា។</td></tr><tr><td><code>WORKDIR</code></td><td>កំណត់ (និងបង្កើត) directory ធ្វើការសម្រាប់ instructions បន្ទាប់ និងសម្រាប់ container ដែលកំពុងដំណើរការ។</td></tr><tr><td><code>COPY</code></td><td>ចម្លងឯកសារពី build context ទៅក្នុង image។ ប្រើវាជាជាង <code>ADD</code> ដែលបន្ថែមលើនេះទៀតពន្លា archives និងទាញយក URLs។</td></tr><tr><td><code>RUN</code></td><td>ប្រតិបត្តិ command នៅពេល <em>build</em> ដូចជាការដំឡើង packages។</td></tr><tr><td><code>ENV</code></td><td>កំណត់ environment variable ដែលនៅជាប់ក្នុង image និង container ដែលកំពុងដំណើរការ។</td></tr><tr><td><code>ARG</code></td><td>អថេរដែលមានតែក្នុងពេល build (<code>docker build --build-arg</code>)។ កុំប្រើវាសម្រាប់ secrets។</td></tr><tr><td><code>EXPOSE</code></td><td>កត់ត្រាថាកម្មវិធីស្តាប់លើ port ណា។ វាមិន publish port ទេ; <code>-p</code> ទើបធ្វើ។</td></tr><tr><td><code>USER</code></td><td>ប្តូរទៅ user មិនមែន root សម្រាប់ instructions បន្ទាប់ និងពេលដំណើរការ។</td></tr><tr><td><code>CMD</code></td><td>Command លំនាំដើមនៅពេល container ចាប់ផ្តើម; ត្រូវបានជំនួសដោយអ្វីដែលអ្នកវាយបន្ទាប់ពីឈ្មោះ image នៅក្នុង <code>docker run</code>។</td></tr><tr><td><code>ENTRYPOINT</code></td><td>ធ្វើឱ្យ container មានឥរិយាបថដូច executable តែមួយ; បន្ទាប់មក <code>CMD</code> ផ្តល់ arguments លំនាំដើមរបស់វា។</td></tr><tr><td><code>HEALTHCHECK</code></td><td>Command ដែល Docker ដំណើរការជាប្រចាំ ដើម្បីសម្រេចថា container មានសុខភាពល្អឬអត់។</td></tr></tbody></table></div><p>សរសេរ <code>CMD</code> និង <code>ENTRYPOINT</code> ជាទម្រង់ JSON (exec) <code>["flask", "run"]</code> មិនមែនទម្រង់ shell <code>flask run</code> ទេ។ ជាមួយទម្រង់ exec កម្មវិធីរបស់អ្នកគឺជា process 1 ហើយទទួល stop signal ដោយផ្ទាល់ ដូច្នេះ <code>docker stop</code> បិទវាយ៉ាងស្អាត ជំនួសឱ្យការរង់ចាំ 10 វិនាទីរួចសម្លាប់វា។ សម្រាប់ project ដែលមានស្រាប់ <code>docker init</code> បង្កើត Dockerfile, <code>compose.yaml</code> និង <code>.dockerignore</code> តាមការអនុវត្តល្អបំផុតបច្ចុប្បន្ន; សូមអានអ្វីដែលវាសរសេរ ជាជាងចាត់ទុកថាវារួចរាល់ហើយ។</p><h2>11. រក្សាទុកទិន្នន័យ៖ volumes និង bind mounts</h2><p>Writable layer របស់ container ត្រូវបានលុបរួមជាមួយ container។ អ្វីដែលត្រូវរស់រានមានជីវិតត្រូវដាក់ក្នុង mount៖</p><div class="doc__table"><table><thead><tr><th>ប្រភេទ</th><th>ឧទាហរណ៍</th><th>ប្រើសម្រាប់</th></tr></thead><tbody><tr><td>Named volume</td><td><code>-v pgdata:/var/lib/postgresql/data</code></td><td>ឯកសារ database និងទិន្នន័យណាដែល Docker គួរគ្រប់គ្រង។ រស់រានក្រោយ <code>docker rm</code> លឿននៅលើគ្រប់ platform និងងាយ backup។</td></tr><tr><td>Bind mount</td><td><code>-v "$PWD/site":/usr/share/nginx/html:ro</code></td><td>ចែករំលែក folder របស់ host ជាធម្មតា source code ក្នុងពេល development។ ការផ្លាស់ប្តូរលេចឡើងភ្លាមៗទាំងសងខាង។</td></tr><tr><td>tmpfs</td><td><code>--tmpfs /tmp</code></td><td>ឯកសារបណ្តោះអាសន្នដែលរក្សាទុកតែក្នុង memory មិនដែលសរសេរទៅ disk។</td></tr></tbody></table></div><p>បញ្ជាក់ថា volume រស់នៅយូរជាង containers របស់វា៖</p><pre><code>docker run --rm -v notes:/data alpine sh -c "echo 'first note' &gt;&gt; /data/notes.txt"
docker run --rm -v notes:/data alpine sh -c "echo 'second note' &gt;&gt; /data/notes.txt"
docker run --rm -v notes:/data alpine cat /data/notes.txt</code></pre><p>Containers បីផ្សេងគ្នាត្រូវបានបង្កើត និងលុប ប៉ុន្តែបន្ទាត់ទាំងពីរនៅតែមាន។ គ្រប់គ្រង volumes ដោយ <code>docker volume ls</code>, <code>docker volume inspect notes</code> និង <code>docker volume rm notes</code>។</p><p>ហើយ bind mount សម្រាប់កែសម្រួលផ្ទាល់៖ បង្កើត <code>site/index.html</code> រួចដំណើរការ</p><pre><code>docker run -d --name site -p 8081:80 -v "$PWD/site":/usr/share/nginx/html:ro nginx:alpine</code></pre><p>កែឯកសារ HTML នៅលើម៉ាស៊ីនរបស់អ្នក ហើយ refresh <code>http://localhost:8081</code>; ការផ្លាស់ប្តូរបង្ហាញភ្លាមដោយមិនចាំបាច់ rebuild។ បច្ច័យ <code>:ro</code> ធ្វើឱ្យ mount ជា read-only នៅក្នុង container។ Syntax វែង <code>--mount type=bind,src=...,dst=...</code> ធ្វើដូចគ្នា ហើយច្បាស់ជាងនៅក្នុង scripts។</p><h2>12. Networking</h2><div class="doc__table"><table><thead><tr><th>Driver</th><th>ឥរិយាបថ</th></tr></thead><tbody><tr><td>bridge (លំនាំដើម)</td><td>Containers ទទួលបាន IP ឯកជននៅលើបណ្តាញខាងក្នុង ហើយចេញទៅខាងក្រៅតាម NAT។ នៅលើ default bridge ពួកវាអាចរកគ្នាឃើញតែតាម IP ប៉ុណ្ណោះ។</td></tr><tr><td>User-defined bridge</td><td>បង្កើតដោយ <code>docker network create</code>។ បន្ថែម DNS ដែលមានស្រាប់ ដូច្នេះ containers ទាក់ទងគ្នា <strong>តាមឈ្មោះ</strong>។ ប្រើវាសម្រាប់អ្វីដែលមាន container ច្រើនជាងមួយ។</td></tr><tr><td>host</td><td>Container ចែករំលែក network stack របស់ host ដោយផ្ទាល់; មិនត្រូវការ ឬមិនអាចធ្វើ port mapping។</td></tr><tr><td>none</td><td>គ្មាន networking ទាល់តែសោះ សម្រាប់ការងារដែលដាច់ដោយឡែកទាំងស្រុង។</td></tr><tr><td>overlay</td><td>លាតសន្ធឹងលើ Docker hosts ច្រើន (Swarm mode)។</td></tr></tbody></table></div><p>ឱ្យ containers ពីរនិយាយគ្នាតាមឈ្មោះ៖</p><pre><code>docker network create demo-net
docker run -d --name cache --network demo-net redis:alpine
docker run --rm -it --network demo-net redis:alpine redis-cli -h cache ping</code></pre><p>Command ចុងក្រោយបោះពុម្ព <code>PONG</code>៖ container ទីពីររកឃើញ container ទីមួយគ្រាន់តែតាមឈ្មោះរបស់វា <code>cache</code>។</p><p>លំនាំ port publishing៖ <code>-p 8080:80</code> ភ្ជាប់ host port 8080 ទៅ container port 80 នៅលើ host interfaces ទាំងអស់; <code>-p 127.0.0.1:8080:80</code> ឱ្យចូលដល់បានតែពីម៉ាស៊ីនរបស់អ្នកប៉ុណ្ណោះ; <code>-P</code> publish គ្រប់ port ដែលបាន <code>EXPOSE</code> ទៅ host port ចៃដន្យ។ ពីក្នុង container, <code>localhost</code> គឺជា container ខ្លួនឯង; ដើម្បីទាក់ទង service ដែលកំពុងដំណើរការនៅលើកុំព្យូទ័ររបស់អ្នកពី Docker Desktop សូមប្រើ host name <code>host.docker.internal</code>។</p><h2>13. Docker Compose៖ containers ច្រើន ឯកសារតែមួយ</h2><p>កម្មវិធីពិតប្រាកដកម្រមាន container តែមួយណាស់។ Compose ពិពណ៌នាពួកវាទាំងអស់ &mdash; images, builds, ports, environment variables, volumes និង networks &mdash; នៅក្នុង <code>compose.yaml</code> តែមួយ ហើយចាប់ផ្តើមពួកវាដោយ command តែមួយ។ ពង្រីកកម្មវិធី Flask ដោយបន្ថែមកម្មវិធីរាប់ចំនួនចូលមើលដោយ Redis។</p><p><code>app.py</code>:</p><pre><code>import os

from flask import Flask
from redis import Redis

app = Flask(__name__)
redis = Redis(host=os.getenv("REDIS_HOST", "cache"), port=6379)

@app.get("/")
def home():
    visits = redis.incr("visits")
    return {"message": "Hello from Docker!", "visits": visits}</code></pre><p><code>requirements.txt</code>:</p><pre><code>flask
redis</code></pre><p><code>compose.yaml</code>:</p><pre><code>services:
  web:
    build: .
    ports:
      - "5000:5000"
    environment:
      REDIS_HOST: cache
    depends_on:
      - cache

  cache:
    image: redis:alpine
    volumes:
      - cache-data:/data

volumes:
  cache-data:</code></pre><pre><code>docker compose up -d --build   # build and start everything in the background
docker compose ps              # status of each service
docker compose logs -f web     # follow one service's logs
docker compose exec web sh     # shell into a service
docker compose down            # stop and remove containers and the network
docker compose down -v         # ...and delete the volumes too</code></pre><p>រាល់ការ refresh <code>http://localhost:5000</code> បង្កើន <code>visits</code> ហើយចំនួននេះរស់រានក្រោយ <code>docker compose down</code> ព្រោះ Redis រក្សាទុកវានៅក្នុង volume <code>cache-data</code>។ Compose បង្កើតបណ្តាញឯកជនសម្រាប់ project ដោយស្វ័យប្រវត្តិ នោះហើយជាមូលហេតុដែល <code>web</code> ទាក់ទង Redis តាម host name <code>cache</code> &mdash; ឈ្មោះ service។</p><p>ទម្លាប់ទំនើបពីរ៖ ដាក់ឈ្មោះឯកសារថា <code>compose.yaml</code> ហើយកុំដាក់ key <code>version:</code> កម្រិតកំពូលចាស់ ដែលលែងប្រើហើយ; និងវាយ <code>docker compose</code> ដោយមានដកឃ្លា &mdash; binary <code>docker-compose</code> ចាស់ត្រូវបានឈប់ប្រើហើយ។</p><h2>14. ប្រព័ន្ធអេកូឡូស៊ី Docker</h2><div class="doc__table"><table><thead><tr><th>ឧបករណ៍</th><th>វាជាអ្វី</th></tr></thead><tbody><tr><td>Docker Engine</td><td>Daemon, CLI និង runtime។ ដំណើរការដោយផ្ទាល់នៅលើ Linux ហើយជាអ្វីដែល server ត្រូវការទាំងអស់។</td></tr><tr><td>Docker Desktop</td><td>កម្មវិធីសម្រាប់ macOS, Windows និង Linux ដែលរួមបញ្ចូល Engine (នៅក្នុង VM តូចមួយ) CLI, Compose, Buildx, Scout និង dashboard ក្រាហ្វិក។</td></tr><tr><td>Docker Hub</td><td>Public registry លំនាំដើម៖ Docker Official Images, images របស់ Verified Publisher និង repositories ផ្ទាល់ខ្លួនរបស់អ្នក។</td></tr><tr><td>Docker Compose</td><td>កំណត់ និងដំណើរការកម្មវិធីដែលមាន containers ច្រើនពីឯកសារ YAML។</td></tr><tr><td>BuildKit និង Buildx</td><td>Build engine នៅពីក្រោយ <code>docker build</code>៖ ជំហានស្របគ្នា caching កម្រិតខ្ពស់ build secrets និង multi-platform images។</td></tr><tr><td>Docker Scout</td><td>វិភាគ images រកភាពងាយរងគ្រោះដែលគេស្គាល់ ហើយណែនាំការ update base image (<code>docker scout quickview</code>, <code>docker scout cves</code>)។</td></tr><tr><td>Kubernetes</td><td>មិនមែនជាផលិតផល Docker ទេ។ Orchestrator ដែលដំណើរការ containers លើ cluster នៃម៉ាស៊ីនជាច្រើន ជាមួយ scaling, self-healing និង rolling updates។ វាដំណើរការ OCI images ដដែលដែលអ្នក build ដោយ Docker។</td></tr><tr><td>ជម្រើសផ្សេង</td><td>Podman, containerd ជាមួយ nerdctl និងផ្សេងទៀតប្រើទម្រង់ OCI image ដូចគ្នា ដូច្នេះ images និង Dockerfiles របស់អ្នកនៅតែអាចយកទៅប្រើកន្លែងផ្សេងបាន។</td></tr></tbody></table></div><h2>15. កន្លែងដែល Docker ត្រូវបានប្រើ</h2><ul><li><strong>Development នៅលើម៉ាស៊ីន</strong> &mdash; ចាប់ផ្តើម database, cache និង message queue ដោយឯកសារ Compose តែមួយ ជំនួសឱ្យការដំឡើងម្តងមួយៗ។</li><li><strong>Continuous integration</strong> &mdash; ការដំណើរការ test នីមួយៗចាប់ផ្តើមពី image ស្អាតដដែល ដូច្នេះលទ្ធផលអាចផលិតឡើងវិញបាន។</li><li><strong>Microservices</strong> &mdash; service នីមួយៗដឹកជញ្ជូន ពង្រីក និង update ដោយឯករាជ្យនៅក្នុង image ផ្ទាល់ខ្លួន។</li><li><strong>Deployment</strong> &mdash; image ដដែលដំណើរការលើ Cloud Run, AWS ECS, Azure Container Apps, Kubernetes, Fly.io, Render ឬ VPS ធម្មតា។</li><li><strong>Data science និង AI</strong> &mdash; ចាក់សោកំណែ library និង runtime ពិតប្រាកដ ដើម្បីឱ្យ notebooks និង models ដំណើរការដូចគ្នានៅពេលក្រោយ; Docker Model Runner ក៏ដំណើរការ LLMs នៅលើម៉ាស៊ីនផងដែរ។</li><li><strong>សាកល្បង software</strong> &mdash; ដំណើរការឧបករណ៍ណាមួយពីរបីនាទី រួចលុបវាចោលដោយគ្មានស្នាម។</li></ul><h2>16. ការអនុវត្តល្អសម្រាប់អ្នកចាប់ផ្តើម</h2><ol><li>ចាប់ផ្តើមពី base images ផ្លូវការ និងតូច (variants <code>-slim</code> ឬ <code>-alpine</code>) ហើយចាក់សោ version tag ជំនួសឱ្យ <code>latest</code>។</li><li>តែងតែបន្ថែម <code>.dockerignore</code> ដើម្បីរក្សា <code>.git</code>, folders dependencies និងឯកសារ <code>.env</code> ឱ្យនៅក្រៅ build context និង image។</li><li>រៀបលំដាប់ Dockerfile សម្រាប់ caching៖ dependency manifests និងការដំឡើងមុន, source code ចុងក្រោយ។</li><li>ដំណើរការ main process មួយក្នុងមួយ container; ភ្ជាប់ services តាមរយៈ network មិនមែនដោយច្របាច់ពួកវាចូលក្នុង image តែមួយទេ។</li><li>ដំណើរការជា user មិនមែន root ដោយ <code>USER</code>។</li><li>កុំដាក់ passwords ឬ tokens ចូលក្នុង image តាមរយៈ <code>COPY</code>, <code>ARG</code> ឬ <code>ENV</code>; ផ្តល់វានៅពេលដំណើរការ ឬប្រើ build secrets។</li><li>កំណត់រចនាសម្ព័ន្ធកម្មវិធីដោយ environment variables ដើម្បីឱ្យ image តែមួយដំណើរការក្នុងគ្រប់បរិស្ថាន។</li><li>សរសេរ logs ទៅ stdout និង stderr មិនមែនទៅឯកសារនៅក្នុង container ទេ ដើម្បីឱ្យ <code>docker logs</code> និង platform របស់អ្នកអាចប្រមូលវាបាន។</li><li>ប្រើ multi-stage builds ដើម្បីកុំឱ្យ compilers និងឧបករណ៍ build ទៅដល់ image ចុងក្រោយ។</li><li>ដាក់ទិន្នន័យសំខាន់ៗនៅក្នុង named volumes។</li><li>ស្កេន images ដោយ <code>docker scout cves</code> ហើយ rebuild ជាប្រចាំដើម្បីទទួលបាន security patches។</li><li>សម្អាតម្តងម្កាលដោយ <code>docker system df</code> និង <code>docker system prune</code>។</li></ol><h2>17. បញ្ហាទូទៅរបស់អ្នកចាប់ផ្តើម</h2><div class="doc__table"><table><thead><tr><th>រោគសញ្ញា</th><th>មូលហេតុ</th><th>ដំណោះស្រាយ</th></tr></thead><tbody><tr><td>&ldquo;Cannot connect to the Docker daemon&rdquo;</td><td>Daemon មិនកំពុងដំណើរការ</td><td>ចាប់ផ្តើម Docker Desktop ឬ <code>sudo systemctl start docker</code> នៅលើ Linux</td></tr><tr><td>&ldquo;permission denied ... docker.sock&rdquo; នៅលើ Linux</td><td>User របស់អ្នកមិននៅក្នុង group <code>docker</code></td><td><code>sudo usermod -aG docker $USER</code> រួច log out ហើយ log in ម្តងទៀត (ចងចាំថាវាផ្តល់សិទ្ធិស្មើនឹង root)</td></tr><tr><td>Container ឈប់ភ្លាមក្រោយចាប់ផ្តើម</td><td>Main process បានបញ្ចប់ ឬ crash</td><td>អាន <code>docker logs NAME</code> និង <code>docker ps -a</code>; container ត្រូវតែដំណើរការ process foreground ដែលរស់បានយូរ</td></tr><tr><td>&ldquo;port is already allocated&rdquo;</td><td>កម្មវិធី ឬ container ផ្សេងកំពុងប្រើ host port នោះ</td><td>ជ្រើស host port ផ្សេង ដូចជា <code>-p 8081:80</code> ឬបញ្ឈប់ container ផ្សេងនោះ</td></tr><tr><td>Container កំពុងដំណើរការ ប៉ុន្តែបើកទំព័រមិនបាន</td><td>កម្មវិធីស្តាប់លើ <code>127.0.0.1</code> នៅក្នុង container ឬ port មិនត្រូវបាន publish</td><td>ស្តាប់លើ <code>0.0.0.0</code> ហើយបន្ថែម <code>-p</code></td></tr><tr><td>ទិន្នន័យបាត់ក្រោយ <code>docker rm</code></td><td>វាត្រូវបានសរសេរទៅ writable layer របស់ container</td><td>Mount named volume នៅ path ទិន្នន័យ</td></tr><tr><td>ការកែ code មិនបង្ហាញ</td><td>Container ដែលកំពុងដំណើរការប្រើ image ចាស់</td><td>Rebuild៖ <code>docker build</code> ម្តងទៀត ឬ <code>docker compose up --build</code>; ប្រើ bind mount ឬ Compose watch ក្នុងពេល develop</td></tr><tr><td>&ldquo;exec format error&rdquo;</td><td>Image ត្រូវបាន build សម្រាប់ស្ថាបត្យកម្ម CPU ផ្សេង (arm64 ធៀបនឹង amd64)</td><td>Build សម្រាប់គោលដៅដោយ <code>--platform linux/amd64</code> ឬ build multi-platform image ដោយ Buildx</td></tr><tr><td>Image ធំពេក</td><td>Base image ពេញលេញ ឧបករណ៍ build នៅសល់ ឬ build context ធំហួស</td><td>ប្រើ base slim, multi-stage builds និង <code>.dockerignore</code>; ពិនិត្យដោយ <code>docker history</code></td></tr><tr><td>Disk ពេញ</td><td>Images ចាស់ containers ដែលបានឈប់ និង build cache គរឡើង</td><td><code>docker system df</code> រួច <code>docker system prune</code> (បន្ថែម <code>-a</code> ដើម្បីលុប images ដែលមិនប្រើផងដែរ)</td></tr></tbody></table></div><h2>18. វចនានុក្រមពាក្យ</h2><div class="doc__table"><table><thead><tr><th>ពាក្យ</th><th>អត្ថន័យ</th></tr></thead><tbody><tr><td>Image</td><td>គំរូ read-only ជាស្រទាប់ៗ ដែលមាន filesystem និង metadata ប្រើសម្រាប់បង្កើត containers</td></tr><tr><td>Container</td><td>Instance ដែលកំពុងដំណើរការ (ឬបានឈប់) នៃ image៖ process ដាច់ដោយឡែកដែលមាន writable layer ផ្ទាល់ខ្លួន</td></tr><tr><td>Dockerfile</td><td>រូបមន្តអត្ថបទដែលប្រើសម្រាប់ build image</td></tr><tr><td>Build context</td><td>សំណុំឯកសារដែលផ្ញើទៅ builder ជាធម្មតាគឺ folder បច្ចុប្បន្ន</td></tr><tr><td>Layer</td><td>ការផ្លាស់ប្តូរ filesystem read-only មួយដែលបង្កើតដោយជំហាន build; ត្រូវបានចែករំលែក និង cache</td></tr><tr><td>Registry / repository</td><td>Server ដែលរក្សាទុក images / បណ្តុំកំណែ image ដែលមានឈ្មោះនៅលើវា</td></tr><tr><td>Tag / digest</td><td>ស្លាកងាយយល់ដែលអាចផ្លាស់ទីបាន / content hash មិនអាចផ្លាស់ប្តូរសម្រាប់ image ពិតប្រាកដតែមួយ</td></tr><tr><td>Volume</td><td>កន្លែងផ្ទុកជាប់លាប់ដែល Docker គ្រប់គ្រង ហើយរស់នៅយូរជាង containers</td></tr><tr><td>Bind mount</td><td>Folder របស់ host ដែល mount ដោយផ្ទាល់ទៅក្នុង container</td></tr><tr><td>Daemon</td><td>Service ផ្ទៃខាងក្រោយ <code>dockerd</code> ដែលធ្វើការងារពិតប្រាកដ</td></tr><tr><td>OCI</td><td>Open Container Initiative៖ ស្តង់ដារបើកចំហសម្រាប់ទម្រង់ image និង runtimes</td></tr><tr><td>Orchestration</td><td>ការដំណើរការ និងគ្រប់គ្រង containers លើម៉ាស៊ីនជាច្រើន ដូចដែល Kubernetes ធ្វើ</td></tr></tbody></table></div><h2>19. តារាង commands សង្ខេប</h2><pre><code># Images
docker pull IMAGE[:TAG]
docker build -t NAME:TAG .
docker image ls
docker rmi IMAGE
docker tag SOURCE TARGET
docker push NAME:TAG

# Containers
docker run -d --name NAME -p HOST:CONTAINER IMAGE
docker run --rm -it IMAGE sh
docker ps -a
docker logs -f NAME
docker exec -it NAME sh
docker stop NAME
docker start NAME
docker rm NAME
docker inspect NAME
docker stats

# Volumes and networks
docker volume create NAME
docker volume ls
docker network create NAME
docker network ls

# Compose
docker compose up -d --build
docker compose ps
docker compose logs -f SERVICE
docker compose down

# Housekeeping
docker system df
docker system prune
docker login</code></pre><h2>20. អ្វីដែលត្រូវរៀនបន្ទាប់</h2><ol><li>អនុវត្តតាម tutorial <strong>Get started</strong> ផ្លូវការរបស់ Docker ដើម្បីពង្រឹងមូលដ្ឋានគ្រឹះ។</li><li>ដាក់ project មួយរបស់អ្នកចូល container៖ ដំណើរការ <code>docker init</code> នៅក្នុងវា រួចអាន និងកែតម្រូវអ្វីដែលវាបង្កើត។</li><li>ផ្លាស់ services ទាំងអស់ដែល project របស់អ្នកត្រូវការ &mdash; database, cache, queue &mdash; ទៅក្នុង <code>compose.yaml</code> ហើយសាកល្បង <code>docker compose watch</code> សម្រាប់ live reload។</li><li>អាន <a href="/docs/docker-docs">មគ្គុទ្ទេសក៍ឯកសារ Docker</a> នៅលើគេហទំព័រនេះ សម្រាប់ multi-stage builds, build secrets, multi-platform images, ការបោះពុម្ពទៅ registry និង hardened images។</li><li>Build និង push images ដោយស្វ័យប្រវត្តិនៅក្នុង CI ឧទាហរណ៍ជាមួយ GitHub Actions។</li><li>នៅពេលម៉ាស៊ីនតែមួយលែងគ្រប់គ្រាន់ សូមរៀន orchestrator ដូចជា Kubernetes។</li></ol><div class="doc__refs"><h2>ឯកសារយោងផ្លូវការ</h2><ul><li><a href="https://docs.docker.com/get-started/" target="_blank" rel="noopener noreferrer">Get started with Docker</a></li><li><a href="https://docs.docker.com/get-started/docker-overview/" target="_blank" rel="noopener noreferrer">What is Docker?</a></li><li><a href="https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/" target="_blank" rel="noopener noreferrer">What is a container?</a></li><li><a href="https://docs.docker.com/engine/install/" target="_blank" rel="noopener noreferrer">Install Docker Engine</a></li><li><a href="https://docs.docker.com/desktop/" target="_blank" rel="noopener noreferrer">Docker Desktop</a></li><li><a href="https://docs.docker.com/reference/dockerfile/" target="_blank" rel="noopener noreferrer">Dockerfile reference</a></li><li><a href="https://docs.docker.com/build/building/best-practices/" target="_blank" rel="noopener noreferrer">Building best practices</a></li><li><a href="https://docs.docker.com/engine/storage/" target="_blank" rel="noopener noreferrer">Storage</a></li><li><a href="https://docs.docker.com/engine/network/" target="_blank" rel="noopener noreferrer">Networking</a></li><li><a href="https://docs.docker.com/compose/" target="_blank" rel="noopener noreferrer">Docker Compose</a></li><li><a href="https://hub.docker.com/" target="_blank" rel="noopener noreferrer">Docker Hub</a></li><li><a href="https://opencontainers.org/" target="_blank" rel="noopener noreferrer">Open Container Initiative</a></li></ul></div>`}
        />
      ),
    },
  },
  {
    id: 'doc-27',
    slug: 'git-reference-manual',
    title: {
      en: 'Git Reference Manual Guide',
      km: 'មគ្គុទ្ទេសក៍ឯកសារយោង Git',
    },
    categoryId: 'development-tools',
    body: {
      en: (
        <StaticDoc
          html={`<p class="doc__lede"><a href="https://git-scm.com/docs/git" target="_blank" rel="noopener noreferrer">git-scm.com/docs/git</a> is the <code>git(1)</code> manual page, the root of Git's official reference. It documents the <code>git</code> program itself rather than any single command: the global options every command accepts, how its many commands are grouped, the placeholders and revision names they all share, the configuration files and environment variables that steer them, how a repository stores its data, and the rules for handling untrusted repositories. This guide explains how to read it and pulls out the parts that matter in daily work and when something goes wrong. At the time of writing the site documents Git 2.56.0.</p>
<div class="doc__note">The website always describes the newest release, and the Git on your machine may be older &mdash; macOS, for example, ships Apple Git, which trails upstream. Check <code>git --version</code> against the version shown at the top of each manual page, or read the manual that matches your install with <code>git help</code>. For the everyday commit, branch and pull-request workflow, see the <a href="/docs/git-github-command-guide">Git &amp; GitHub Command Guide</a> on this site.</div>
<h2>1. How the reference is organised</h2>
<p>The <a href="https://git-scm.com/docs" target="_blank" rel="noopener noreferrer">Reference</a> page groups the commands most people need by task, and links to a cheat sheet and the free <em>Pro Git</em> book. The complete list of commands lives on the <code>git(1)</code> page itself.</p>
<div class="doc__table"><table><thead><tr><th>Group</th><th>Commands</th></tr></thead><tbody><tr><td>Setup and Config</td><td><code>git</code>, <code>config</code>, <code>help</code>, <code>bugreport</code>, credential helpers</td></tr><tr><td>Getting and Creating Projects</td><td><code>init</code>, <code>clone</code></td></tr><tr><td>Basic Snapshotting</td><td><code>add</code>, <code>status</code>, <code>diff</code>, <code>commit</code>, <code>notes</code>, <code>restore</code>, <code>reset</code>, <code>rm</code>, <code>mv</code></td></tr><tr><td>Branching and Merging</td><td><code>branch</code>, <code>checkout</code>, <code>switch</code>, <code>merge</code>, <code>mergetool</code>, <code>log</code>, <code>stash</code>, <code>tag</code>, <code>worktree</code></td></tr><tr><td>Sharing and Updating Projects</td><td><code>fetch</code>, <code>pull</code>, <code>push</code>, <code>remote</code>, <code>submodule</code></td></tr><tr><td>Inspection and Comparison</td><td><code>show</code>, <code>log</code>, <code>diff</code>, <code>difftool</code>, <code>range-diff</code>, <code>shortlog</code>, <code>describe</code></td></tr><tr><td>Patching</td><td><code>apply</code>, <code>cherry-pick</code>, <code>diff</code>, <code>rebase</code>, <code>revert</code></td></tr><tr><td>Debugging</td><td><code>bisect</code>, <code>blame</code>, <code>grep</code></td></tr><tr><td>Email</td><td><code>am</code>, <code>apply</code>, <code>imap-send</code>, <code>format-patch</code>, <code>send-email</code>, <code>request-pull</code></td></tr><tr><td>External Systems</td><td><code>svn</code>, <code>fast-import</code></td></tr><tr><td>Administration</td><td><code>clean</code>, <code>gc</code>, <code>fsck</code>, <code>reflog</code>, <code>filter-branch</code>, <code>instaweb</code>, <code>archive</code>, <code>bundle</code></td></tr><tr><td>Server Admin</td><td><code>daemon</code>, <code>update-server-info</code></td></tr><tr><td>Plumbing Commands</td><td><code>cat-file</code>, <code>ls-files</code>, <code>ls-tree</code>, <code>rev-parse</code>, <code>rev-list</code>, <code>for-each-ref</code>, <code>hash-object</code>, <code>update-ref</code> and more</td></tr><tr><td>Guides</td><td>Everyday Git, Tutorial, Revisions, Glossary, gitignore, gitattributes, Hooks, Workflows, FAQ</td></tr></tbody></table></div>
<p>Page names follow Unix manual sections, and the URL is the page name without the number: <code>git-commit(1)</code> lives at <code>git-scm.com/docs/git-commit</code>.</p>
<div class="doc__table"><table><thead><tr><th>Section</th><th>Contains</th><th>Examples</th></tr></thead><tbody><tr><td>(1)</td><td>Commands</td><td><code>git(1)</code>, <code>git-commit(1)</code>, <code>git-rebase(1)</code></td></tr><tr><td>(5)</td><td>Files and formats Git reads</td><td><code>gitignore(5)</code>, <code>gitattributes(5)</code>, <code>githooks(5)</code></td></tr><tr><td>(7)</td><td>Guides and concepts</td><td><code>giteveryday(7)</code>, <code>gitrevisions(7)</code>, <code>gitglossary(7)</code></td></tr></tbody></table></div>
<h3>Inside the git(1) page</h3>
<div class="doc__table"><table><thead><tr><th>Section</th><th>Read it for</th></tr></thead><tbody><tr><td>Synopsis, Options</td><td>The global options that go before any command</td></tr><tr><td>Git Commands</td><td>Every command, sorted into porcelain and plumbing groups, each with a one-line description</td></tr><tr><td>Configuration Mechanism</td><td>The format of config files</td></tr><tr><td>Identifier Terminology, Symbolic Identifiers</td><td>What placeholders such as <code>&lt;tree-ish&gt;</code> and names such as <code>HEAD</code> mean</td></tr><tr><td>Environment Variables</td><td>Every variable Git reads, from <code>GIT_DIR</code> to the trace switches</td></tr><tr><td>Discussion</td><td>How objects, the index and refs fit together</td></tr><tr><td>Security</td><td>What is and is not safe to run on an untrusted repository</td></tr><tr><td>Reporting Bugs</td><td>Where bug reports and security issues go</td></tr></tbody></table></div>
<h2>2. Read the same manual offline</h2>
<pre><code>git help                 # the common commands, grouped by task
git help -a              # every available command
git help -g              # the concept guides
git help commit          # full manual page for one command
git commit -h            # short usage summary, printed in the terminal
git help everyday        # a guide: giteveryday(7)
git help revisions       # gitrevisions(7)
git help --config        # every configuration key</code></pre>
<p><code>git help</code> shows the manual of the Git you actually have installed, so it never lists an option your version lacks. On Linux and macOS it opens <code>man</code>; Git for Windows opens the HTML copy in your browser. <code>git &lt;command&gt; --help</code> is the same as <code>git help &lt;command&gt;</code>. Any executable named <code>git-something</code> on your <code>PATH</code> runs as <code>git something</code>, and <code>git help -a</code> lists those too.</p>
<h2>3. Synopsis and global options</h2>
<p>The synopsis at the top of the page lists the options that belong to <code>git</code> itself:</p>
<pre><code>git [-v | --version] [-h | --help] [-C &lt;path&gt;] [-c &lt;name&gt;=&lt;value&gt;]
    [--exec-path[=&lt;path&gt;]] [--html-path] [--man-path] [--info-path]
    [-p | --paginate | -P | --no-pager] [--no-replace-objects] [--no-lazy-fetch]
    [--no-optional-locks] [--no-advice] [--bare] [--git-dir=&lt;path&gt;]
    [--work-tree=&lt;path&gt;] [--namespace=&lt;name&gt;] [--config-env=&lt;name&gt;=&lt;envvar&gt;]
    &lt;command&gt; [&lt;args&gt;]</code></pre>
<p>Global options go <strong>between</strong> <code>git</code> and the command name. <code>git -C ../api status</code> works; <code>git status -C ../api</code> does not.</p>
<div class="doc__table"><table><thead><tr><th>Option</th><th>What it does</th></tr></thead><tbody><tr><td><code>-C &lt;path&gt;</code></td><td>Run as if Git had been started in <code>&lt;path&gt;</code>. Several <code>-C</code> options stack, each relative to the one before. Lets scripts work on another repository without <code>cd</code>.</td></tr><tr><td><code>-c &lt;name&gt;=&lt;value&gt;</code></td><td>Set a configuration value for this command only, overriding every config file. <code>-c foo.bar</code> alone means <code>true</code>; <code>-c foo.bar=</code> sets an empty string.</td></tr><tr><td><code>--config-env=&lt;name&gt;=&lt;envvar&gt;</code></td><td>Like <code>-c</code>, but the value is read from an environment variable, so it never appears on the command line where other processes can read it.</td></tr><tr><td><code>-p</code> / <code>-P</code>, <code>--no-pager</code></td><td>Force output through the pager, or turn the pager off.</td></tr><tr><td><code>--git-dir</code>, <code>--work-tree</code></td><td>Name the repository and the working tree explicitly; repository discovery is switched off.</td></tr><tr><td><code>--bare</code></td><td>Treat the repository as bare, with no working tree.</td></tr><tr><td><code>--no-optional-locks</code></td><td>Skip side jobs that need a lock, such as <code>git status</code> refreshing the index. Meant for editors and shell prompts that run Git in the background.</td></tr><tr><td><code>--no-advice</code></td><td>Hide the <code>hint:</code> messages.</td></tr><tr><td><code>--literal-pathspecs</code>, <code>--glob-pathspecs</code>, <code>--icase-pathspecs</code></td><td>Change how every path argument is matched: literally, as globs, or ignoring case.</td></tr><tr><td><code>--exec-path</code>, <code>--man-path</code>, <code>--html-path</code></td><td>Print where Git's helper programs and documentation are installed.</td></tr><tr><td><code>-v</code>, <code>--version</code> / <code>-h</code>, <code>--help</code></td><td>Print the version, or the help.</td></tr></tbody></table></div>
<pre><code>git -C ~/projects/api pull --ff-only
git -c core.editor=nano commit
git -P log --oneline -5
git --git-dir="$HOME/.dotfiles" --work-tree="$HOME" status

export AUTH_HEADER="Authorization: Bearer $TOKEN"
git --config-env=http.extraHeader=AUTH_HEADER fetch</code></pre>
<p>The last pair is the safe way to hand Git a secret header: <code>-c http.extraHeader=...</code> would put the token in the process list.</p>
<h2>4. Porcelain and plumbing</h2>
<p>Git splits its commands into <strong>porcelain</strong> &mdash; high-level commands for people &mdash; and <strong>plumbing</strong> &mdash; low-level building blocks. Plumbing output is kept stable from release to release; porcelain output is written for people and can change.</p>
<div class="doc__table"><table><thead><tr><th>Group</th><th>Purpose</th><th>Examples</th></tr></thead><tbody><tr><td>Main porcelain</td><td>Everyday work</td><td><code>add</code>, <code>commit</code>, <code>switch</code>, <code>merge</code>, <code>rebase</code>, <code>push</code>, <code>log</code>, <code>status</code>, <code>stash</code>, <code>worktree</code></td></tr><tr><td>Ancillary: manipulators</td><td>Change repository settings or data</td><td><code>config</code>, <code>remote</code>, <code>reflog</code>, <code>repack</code>, <code>prune</code>, <code>mergetool</code>, <code>filter-branch</code></td></tr><tr><td>Ancillary: interrogators</td><td>Inspect and verify</td><td><code>blame</code>, <code>fsck</code>, <code>difftool</code>, <code>rerere</code>, <code>merge-tree</code>, <code>verify-commit</code>, <code>bugreport</code>, <code>diagnose</code></td></tr><tr><td>Interacting with others</td><td>Other version control systems and email patches</td><td><code>svn</code>, <code>p4</code>, <code>cvsimport</code>, <code>send-email</code>, <code>request-pull</code></td></tr><tr><td>Plumbing: manipulation</td><td>Write objects, refs and the index</td><td><code>hash-object</code>, <code>update-index</code>, <code>update-ref</code>, <code>write-tree</code>, <code>commit-tree</code>, <code>read-tree</code></td></tr><tr><td>Plumbing: interrogation</td><td>Read, without touching the working tree</td><td><code>cat-file</code>, <code>ls-files</code>, <code>ls-tree</code>, <code>rev-parse</code>, <code>rev-list</code>, <code>for-each-ref</code>, <code>merge-base</code>, <code>show-ref</code></td></tr><tr><td>Plumbing: syncing</td><td>Move data between repositories</td><td><code>fetch-pack</code>, <code>send-pack</code>, <code>daemon</code>, <code>http-backend</code></td></tr><tr><td>Internal helpers</td><td>Used by other commands</td><td><code>check-ignore</code>, <code>check-attr</code>, <code>credential</code>, <code>hook</code>, <code>interpret-trailers</code></td></tr></tbody></table></div>
<p>In scripts, read plumbing or a command's machine-readable format. Confusingly, a <code>--porcelain</code> flag means &ldquo;stable format for scripts&rdquo;.</p>
<pre><code>git rev-parse --show-toplevel                  # repository root
git rev-parse --abbrev-ref HEAD                # current branch name
git rev-parse --verify --quiet refs/heads/dev  # does the branch exist? (exit code)
git status --porcelain=v2 --branch             # stable, parseable status
git for-each-ref --format='%(refname:short) %(objectname:short)' refs/heads
git ls-files --others --exclude-standard       # untracked files that are not ignored
git merge-base --is-ancestor main HEAD &amp;&amp; echo "HEAD already contains main"</code></pre>
<div class="doc__note">Commands marked EXPERIMENTAL in the list &mdash; <code>history</code>, <code>replay</code>, <code>last-modified</code>, <code>format-rev</code> &mdash; can change behaviour or options between releases. Do not build scripts on them yet.</div>
<h3>Reset, restore and revert</h3>
<p>The manual separates three commands that are often confused:</p>
<div class="doc__table"><table><thead><tr><th>Command</th><th>What it changes</th><th>Safe on pushed commits?</th></tr></thead><tbody><tr><td><code>git revert C</code></td><td>Adds a new commit that undoes <code>C</code></td><td>Yes &mdash; history only grows</td></tr><tr><td><code>git restore &lt;path&gt;</code></td><td>File contents in the working tree (or the index, with <code>--staged</code>), taken from the index or another commit. The branch does not move.</td><td>Yes &mdash; no commit changes</td></tr><tr><td><code>git reset C</code></td><td>Moves the current branch tip to <code>C</code>, and depending on <code>--soft</code>, <code>--mixed</code> or <code>--hard</code>, the index and working tree too</td><td>No &mdash; it rewrites history others may already have</td></tr></tbody></table></div>
<h2>5. Naming objects and revisions</h2>
<p>Synopses use placeholders that tell you which kind of object a command accepts:</p>
<div class="doc__table"><table><thead><tr><th>Placeholder</th><th>Means</th></tr></thead><tbody><tr><td><code>&lt;object&gt;</code></td><td>Any object name</td></tr><tr><td><code>&lt;blob&gt;</code>, <code>&lt;tree&gt;</code>, <code>&lt;commit&gt;</code>, <code>&lt;tag&gt;</code></td><td>An object of that type</td></tr><tr><td><code>&lt;tree-ish&gt;</code></td><td>A tree, or a commit or tag Git can peel down to one &mdash; so a branch name works wherever a tree is expected</td></tr><tr><td><code>&lt;commit-ish&gt;</code></td><td>A commit, or a tag that points to one</td></tr><tr><td><code>&lt;type&gt;</code></td><td>One of <code>blob</code>, <code>tree</code>, <code>commit</code>, <code>tag</code></td></tr><tr><td><code>&lt;file&gt;</code></td><td>A path, usually relative to the root of the tree</td></tr><tr><td><code>HEAD</code></td><td>The tip of the current branch, or the commit itself in detached HEAD</td></tr><tr><td><code>&lt;head&gt;</code>, <code>&lt;tag&gt;</code></td><td><code>refs/heads/&lt;head&gt;</code> and <code>refs/tags/&lt;tag&gt;</code></td></tr></tbody></table></div>
<p>The full revision syntax lives in <a href="https://git-scm.com/docs/gitrevisions" target="_blank" rel="noopener noreferrer">gitrevisions(7)</a>:</p>
<div class="doc__table"><table><thead><tr><th>Syntax</th><th>Meaning</th></tr></thead><tbody><tr><td><code>HEAD~3</code></td><td>The third ancestor, following first parents</td></tr><tr><td><code>HEAD^2</code></td><td>The second parent of a merge commit</td></tr><tr><td><code>@{u}</code>, <code>@{upstream}</code></td><td>The branch's upstream, for example <code>origin/main</code></td></tr><tr><td><code>@{-1}</code></td><td>The branch you were on before (<code>git switch -</code> uses it)</td></tr><tr><td><code>main@{2}</code>, <code>main@{yesterday}</code></td><td>Where <code>main</code> pointed two updates ago, or yesterday &mdash; read from the reflog</td></tr><tr><td><code>v2.1.0^{commit}</code></td><td>Peel a tag down to its commit</td></tr><tr><td><code>HEAD:src/app.ts</code></td><td>That file as stored in <code>HEAD</code></td></tr><tr><td><code>:1:path</code>, <code>:2:path</code>, <code>:3:path</code></td><td>Base, ours and theirs during a merge conflict</td></tr><tr><td><code>:/fix login</code></td><td>The youngest commit whose message matches the regular expression</td></tr><tr><td><code>A..B</code></td><td>Commits reachable from <code>B</code> but not from <code>A</code></td></tr><tr><td><code>A...B</code></td><td>In <code>log</code>: commits on either side but not both. In <code>diff</code>: changes on <code>B</code> since the merge base</td></tr></tbody></table></div>
<pre><code>git show HEAD~2:package.json      # a file as it was two commits ago
git log --oneline @{u}..HEAD      # commits you would push
git log --oneline HEAD..@{u}      # commits you would pull
git diff main...feature           # what feature changed since it branched off
git switch -                      # back to the previous branch
git rev-parse 'v2.1.0^{commit}'   # resolve a tag to its commit id</code></pre>
<h2>6. Configuration</h2>
<p>Config files are plain text: sections in square brackets, comments starting with <code>#</code> or <code>;</code>.</p>
<pre><code>[user]
    name = Your Name
    email = you@example.com
[core]
    editor = code --wait
[pull]
    rebase = true
[includeIf "gitdir:~/work/"]
    path = ~/.gitconfig-work</code></pre>
<p>The <code>includeIf</code> block loads a second file only for repositories under <code>~/work/</code> &mdash; the usual way to commit with a work email there and a personal one everywhere else.</p>
<div class="doc__table"><table><thead><tr><th>Scope</th><th>File</th><th>Applies to</th></tr></thead><tbody><tr><td>system</td><td><code>$(prefix)/etc/gitconfig</code></td><td>Every user on the machine</td></tr><tr><td>global</td><td><code>~/.gitconfig</code> or <code>~/.config/git/config</code></td><td>Your user</td></tr><tr><td>local</td><td><code>.git/config</code></td><td>One repository (the default for writes)</td></tr><tr><td>worktree</td><td><code>.git/config.worktree</code></td><td>One worktree; needs <code>extensions.worktreeConfig</code></td></tr><tr><td>command</td><td><code>-c</code>, <code>--config-env</code>, <code>GIT_CONFIG_*</code></td><td>A single command</td></tr></tbody></table></div>
<p>Each row overrides the rows above it.</p>
<pre><code>git config list --show-scope --show-origin   # every value and the file it came from
git config get user.email
git config set --global user.name "Your Name"
git config set pull.rebase true              # this repository only
git config unset --global core.editor</code></pre>
<p>These subcommands arrived in Git 2.46. Older releases use the original flags &mdash; <code>git config --global user.name "Your Name"</code>, <code>--get</code>, <code>--unset</code>, <code>--list</code> &mdash; which newer versions still accept. Every key is documented in <a href="https://git-scm.com/docs/git-config" target="_blank" rel="noopener noreferrer">git-config(1)</a>, and <code>git help --config</code> lists them all.</p>
<h2>7. Environment variables</h2>
<p>Environment variables override configuration for a single process, and they are how CI jobs, wrappers and hooks steer Git. Boolean variables accept <code>true</code>, <code>yes</code>, <code>on</code> or a positive number for yes, and <code>false</code>, <code>no</code>, <code>off</code> or <code>0</code> for no.</p>
<h3>Where the repository is</h3>
<div class="doc__table"><table><thead><tr><th>Variable</th><th>Effect</th></tr></thead><tbody><tr><td><code>GIT_DIR</code>, <code>GIT_WORK_TREE</code></td><td>Same as <code>--git-dir</code> and <code>--work-tree</code></td></tr><tr><td><code>GIT_CEILING_DIRECTORIES</code></td><td>Directories where the upward search for <code>.git</code> stops &mdash; useful on slow network mounts</td></tr><tr><td><code>GIT_DISCOVERY_ACROSS_FILESYSTEM</code></td><td>Let that search cross filesystem boundaries</td></tr><tr><td><code>GIT_INDEX_FILE</code>, <code>GIT_OBJECT_DIRECTORY</code></td><td>Use an alternate index file or object store</td></tr><tr><td><code>GIT_DEFAULT_HASH</code>, <code>GIT_DEFAULT_REF_FORMAT</code></td><td>Hash algorithm and ref backend for new repositories (<code>sha1</code> and <code>files</code> by default)</td></tr></tbody></table></div>
<h3>Identity and tools</h3>
<div class="doc__table"><table><thead><tr><th>Variable</th><th>Effect</th></tr></thead><tbody><tr><td><code>GIT_AUTHOR_NAME</code>, <code>GIT_AUTHOR_EMAIL</code>, <code>GIT_AUTHOR_DATE</code></td><td>Author of new commits; overrides <code>user.*</code> and <code>author.*</code></td></tr><tr><td><code>GIT_COMMITTER_NAME</code>, <code>GIT_COMMITTER_EMAIL</code>, <code>GIT_COMMITTER_DATE</code></td><td>Committer of new commits; overrides <code>user.*</code> and <code>committer.*</code></td></tr><tr><td><code>GIT_EDITOR</code>, <code>GIT_SEQUENCE_EDITOR</code></td><td>Editor for messages, and for the interactive rebase todo list</td></tr><tr><td><code>GIT_PAGER</code></td><td>Overrides <code>$PAGER</code>; empty or <code>cat</code> turns paging off</td></tr><tr><td><code>GIT_SSH_COMMAND</code></td><td>Command to run instead of <code>ssh</code>; takes precedence over <code>GIT_SSH</code></td></tr><tr><td><code>GIT_ASKPASS</code></td><td>Program that asks for passwords</td></tr><tr><td><code>GIT_TERMINAL_PROMPT</code></td><td>Set to <code>0</code> and Git never prompts on the terminal; it fails instead</td></tr></tbody></table></div>
<h3>Configuration and behaviour</h3>
<div class="doc__table"><table><thead><tr><th>Variable</th><th>Effect</th></tr></thead><tbody><tr><td><code>GIT_CONFIG_GLOBAL</code>, <code>GIT_CONFIG_SYSTEM</code></td><td>Read these files instead of the global or system config</td></tr><tr><td><code>GIT_CONFIG_NOSYSTEM</code></td><td>Skip the system config file</td></tr><tr><td><code>GIT_OPTIONAL_LOCKS</code></td><td>Set to <code>0</code> for the same effect as <code>--no-optional-locks</code></td></tr><tr><td><code>GIT_ADVICE</code></td><td>Set to <code>0</code> to turn off every hint</td></tr><tr><td><code>GIT_PROGRESS_DELAY</code></td><td>Seconds before progress meters appear (default 1)</td></tr></tbody></table></div>
<pre><code># Use a specific SSH key for one clone
GIT_SSH_COMMAND="ssh -i ~/.ssh/id_work -o IdentitiesOnly=yes" git clone git@github.com:acme/api.git

# CI: fail fast instead of waiting for a password that never comes
export GIT_TERMINAL_PROMPT=0

# Is ~/.gitconfig causing this? Run without it
GIT_CONFIG_GLOBAL=/dev/null git pull

# Commit as a bot without touching any config file
GIT_AUTHOR_NAME="release-bot" GIT_AUTHOR_EMAIL="bot@example.com" \\
GIT_COMMITTER_NAME="release-bot" GIT_COMMITTER_EMAIL="bot@example.com" \\
git commit -m "Release 1.4.0"</code></pre>
<div class="doc__note"><code>GIT_SSL_NO_VERIFY</code> turns off HTTPS certificate checks. Never set it globally or in CI; fix the CA bundle (<code>http.sslCAInfo</code>) instead.</div>
<h2>8. Tracing and diagnostics</h2>
<p>The <code>GIT_TRACE</code> family prints what Git is doing. A value of <code>1</code>, <code>2</code> or <code>true</code> writes to stderr, a number from 3 to 9 writes to that file descriptor, and an absolute path appends to that file.</p>
<div class="doc__table"><table><thead><tr><th>Variable</th><th>Shows</th></tr></thead><tbody><tr><td><code>GIT_TRACE</code></td><td>Alias expansion and every command or child process Git runs, including hooks</td></tr><tr><td><code>GIT_TRACE_SETUP</code></td><td>The <code>.git</code> directory, work tree, current directory and prefix Git settled on</td></tr><tr><td><code>GIT_TRACE_PERFORMANCE</code></td><td>Time spent in each step</td></tr><tr><td><code>GIT_TRACE_PACKET</code></td><td>Protocol packets during fetch and push</td></tr><tr><td><code>GIT_TRACE_CURL</code>, <code>GIT_TRACE_CURL_NO_DATA</code></td><td>Full HTTPS traffic, or headers only</td></tr><tr><td><code>GIT_TRACE2_PERF</code></td><td>Nested regions with timings, in columns</td></tr><tr><td><code>GIT_TRACE2_EVENT</code></td><td>JSON events, for tooling</td></tr><tr><td><code>GIT_TRACE_REDACT</code></td><td>On by default; strips cookies and authorization headers from traces</td></tr></tbody></table></div>
<pre><code>GIT_TRACE=1 git pull
GIT_TRACE_SETUP=1 git status
GIT_TRACE_CURL=1 GIT_TRACE_CURL_NO_DATA=1 git fetch
GIT_TRACE2_PERF=/tmp/git-perf.log git status
git bugreport      # report template with your version and environment
git diagnose       # zip archive of repository diagnostics</code></pre>
<div class="doc__note">Traces contain paths, remote URLs and branch names. Redaction removes credentials from headers, but read a trace before pasting it anywhere public.</div>
<h2>9. How Git stores your work</h2>
<p>A repository is a working tree plus a <code>.git</code> directory. <code>.git</code> holds a compressed <strong>object database</strong> with the complete history, the <strong>index</strong> that links that history to the working tree, and <strong>refs</strong> &mdash; named pointers such as branches and tags.</p>
<div class="doc__table"><table><thead><tr><th>Object</th><th>Holds</th></tr></thead><tbody><tr><td>blob</td><td>The contents of one file &mdash; no name, no permissions</td></tr><tr><td>tree</td><td>A directory listing: names, modes, and the blobs and trees they point to</td></tr><tr><td>commit</td><td>One tree, zero or more parents, author, committer and message</td></tr><tr><td>tag</td><td>An annotated, optionally signed pointer to another object</td></tr></tbody></table></div>
<p>Every object is named by the hash of its contents: SHA-1, written as 40 hex digits, by default; repositories created with <code>git init --object-format=sha256</code> use 64. The same content always gets the same name, so one commit id vouches for the entire history behind it. Objects start as individual loose files and are later compressed together into pack files.</p>
<p>Branches live under <code>refs/heads/</code> and tags under <code>refs/tags/</code>; the symbolic ref <code>HEAD</code> names the branch that is checked out. For each path the index records a blob plus file details such as size and modification time, which is how Git spots changed files quickly. The basic workflow ties the three together: you edit files in the working tree, <code>git add</code> stores their contents as blobs and records them in the index, and <code>git commit</code> writes trees from the index, writes a commit, and moves the branch ref to it.</p>
<pre><code>echo 'hello' | git hash-object --stdin
# ce013625030ba8dba906f756967f9e9ca394464a  (in every SHA-1 repository)

git cat-file -t HEAD            # commit
git cat-file -p HEAD            # tree, parent(s), author, committer, message
git cat-file -p 'HEAD^{tree}'   # files and subdirectories of that commit
git symbolic-ref HEAD           # refs/heads/main
git ls-files --stage            # mode, blob id, stage number, path
git count-objects -vH           # loose and packed objects, and their size</code></pre>
<p>During a conflicted merge the index holds several <em>stages</em> for one path: 1 is the common ancestor, 2 is ours and 3 is theirs. Stage 0 is a normal, resolved entry.</p>
<pre><code>git ls-files --stage app.js     # stages 1, 2 and 3 while conflicted
git show :1:app.js              # common ancestor
git show :2:app.js              # ours: the branch you are on
git show :3:app.js              # theirs: the branch being merged</code></pre>
<h2>10. Security</h2>
<p>Configuration and hooks are not copied by <code>git clone</code>, so cloning an untrusted repository and reading it with <code>git log</code> and similar commands is generally safe.</p>
<p>Running Git inside a <code>.git</code> directory that came from an untrusted source is <strong>not</strong> safe &mdash; for example a repository unpacked from a zip file or tarball. Its config and hooks run as usual and can execute arbitrary shell commands.</p>
<p>Git refuses to work in a repository owned by another user and stops with <code>fatal: detected dubious ownership in repository</code>. Add a <code>safe.directory</code> entry only for paths you trust:</p>
<pre><code>git config --global --add safe.directory /srv/repos/shared</code></pre>
<p>To sanitise an untrusted repository, clone it with <code>--no-local</code> and work only in the fresh copy. On servers, serve repositories as an unprivileged user, through <code>git daemon</code>, ssh or another change of user ID.</p>
<pre><code>git clone --no-local /path/to/untrusted-repo clean-copy</code></pre>
<p>Report bugs to the Git mailing list, <code>git@vger.kernel.org</code>; you do not need to subscribe, and the archive is at <a href="https://lore.kernel.org/git" target="_blank" rel="noopener noreferrer">lore.kernel.org/git</a>. <code>git bugreport</code> prepares the template. Send security issues privately to <code>git-security@googlegroups.com</code>, never to the public list.</p>
<h2>11. Guides worth reading</h2>
<div class="doc__table"><table><thead><tr><th>Guide</th><th>Read it for</th><th>Open in the terminal</th></tr></thead><tbody><tr><td><code>giteveryday(7)</code></td><td>A useful minimum set of commands, by role</td><td><code>git help everyday</code></td></tr><tr><td><code>gittutorial(7)</code>, <code>gittutorial-2(7)</code></td><td>First steps, then the object database and the index</td><td><code>git help tutorial</code></td></tr><tr><td><code>gitrevisions(7)</code></td><td>Every way to name a commit or a range</td><td><code>git help revisions</code></td></tr><tr><td><code>gitcli(7)</code></td><td>Command-line conventions, such as the <code>--</code> separator and option forms</td><td><code>git help cli</code></td></tr><tr><td><code>gitdatamodel(7)</code></td><td>Git's core data model</td><td><code>git help datamodel</code></td></tr><tr><td><code>gitglossary(7)</code></td><td>Definitions of every term</td><td><code>git help glossary</code></td></tr><tr><td><code>gitworkflows(7)</code></td><td>The branch and merge workflows Git itself uses</td><td><code>git help workflows</code></td></tr><tr><td><code>gitfaq(7)</code></td><td>Frequently asked questions</td><td><code>git help faq</code></td></tr><tr><td><code>gitignore(5)</code>, <code>gitattributes(5)</code>, <code>githooks(5)</code></td><td>Ignore rules, per-path attributes such as line endings and diff drivers, and hooks</td><td><code>git help ignore</code>, <code>git help attributes</code>, <code>git help hooks</code></td></tr><tr><td><code>gitcredentials(7)</code></td><td>Credential helpers and how Git asks for passwords</td><td><code>git help credentials</code></td></tr></tbody></table></div>
<h2>12. Troubleshooting</h2>
<ul><li><strong>&ldquo;fatal: not a git repository (or any of the parent directories): .git&rdquo;.</strong> Git searched upward from the current directory and found no <code>.git</code>. Change into the repository or use <code>-C</code>. If the search stops at a mount point, see <code>GIT_DISCOVERY_ACROSS_FILESYSTEM</code>; <code>GIT_CEILING_DIRECTORIES</code> may also be stopping it on purpose.</li><li><strong>&ldquo;fatal: detected dubious ownership in repository&rdquo;.</strong> The repository belongs to another user. Fix the ownership, or add <code>safe.directory</code> for that path if you trust it.</li><li><strong>&ldquo;git: 'foo' is not a git command&rdquo;.</strong> A typo, an alias that is not defined, or a <code>git-foo</code> program that is not on your <code>PATH</code>. <code>git help -a</code> shows what is available.</li><li><strong>Output is stuck in a pager showing <code>(END)</code>.</strong> Press <code>q</code>. Use <code>-P</code> for a single command, or <code>GIT_PAGER=cat</code> in scripts.</li><li><strong>A CI job hangs at clone or fetch.</strong> Git is waiting for a password. Set <code>GIT_TERMINAL_PROMPT=0</code> so it fails, then configure a credential helper or a token.</li><li><strong>&ldquo;Unable to create '.git/index.lock': File exists&rdquo;.</strong> Another Git process is running, often an editor or shell prompt calling <code>git status</code>. Have background tools use <code>--no-optional-locks</code> or <code>GIT_OPTIONAL_LOCKS=0</code>. Delete a stale <code>index.lock</code> only after confirming no Git process is running.</li><li><strong>An option from the docs is &ldquo;unknown&rdquo;.</strong> The website documents the newest release. Compare <code>git --version</code> with the page's version and read <code>git help</code> locally.</li></ul>
<h2>Checklist</h2>
<ul><li><code>git --version</code> was compared with the manual's version before relying on a new option.</li><li>Global options such as <code>-C</code> and <code>-c</code> sit before the command name.</li><li>Scripts read plumbing or <code>--porcelain</code> output, never human-formatted output.</li><li>No script depends on a command marked EXPERIMENTAL.</li><li>Secrets reach Git through <code>--config-env</code> or a credential helper, never through <code>-c</code> on the command line.</li><li><code>git config list --show-scope --show-origin</code> was used to find where a surprising value comes from.</li><li>CI sets <code>GIT_TERMINAL_PROMPT=0</code> and never sets <code>GIT_SSL_NO_VERIFY</code>.</li><li>Background tools run Git with <code>--no-optional-locks</code>.</li><li>Trace output was read before it was shared.</li><li><code>safe.directory</code> lists only trusted paths, and untrusted repositories were copied with <code>git clone --no-local</code> first.</li><li>Security issues go privately to <code>git-security@googlegroups.com</code>.</li></ul>
<div class="doc__refs"><h2>Official references</h2><ul><li><a href="https://git-scm.com/docs/git" target="_blank" rel="noopener noreferrer">git(1) manual page</a></li><li><a href="https://git-scm.com/docs" target="_blank" rel="noopener noreferrer">Git Reference</a></li><li><a href="https://git-scm.com/docs/gitrevisions" target="_blank" rel="noopener noreferrer">gitrevisions(7)</a></li><li><a href="https://git-scm.com/docs/git-config" target="_blank" rel="noopener noreferrer">git-config(1)</a></li><li><a href="https://git-scm.com/docs/giteveryday" target="_blank" rel="noopener noreferrer">giteveryday(7)</a></li><li><a href="https://git-scm.com/docs/gitcli" target="_blank" rel="noopener noreferrer">gitcli(7)</a></li><li><a href="https://git-scm.com/docs/gitdatamodel" target="_blank" rel="noopener noreferrer">gitdatamodel(7)</a></li><li><a href="https://git-scm.com/docs/gitglossary" target="_blank" rel="noopener noreferrer">gitglossary(7)</a></li><li><a href="https://git-scm.com/docs/gitrepository-layout" target="_blank" rel="noopener noreferrer">gitrepository-layout(5)</a></li><li><a href="https://git-scm.com/book" target="_blank" rel="noopener noreferrer">Pro Git book</a></li><li><a href="https://git-scm.com/cheat-sheet" target="_blank" rel="noopener noreferrer">Git Cheat Sheet</a></li></ul></div>`}
        />
      ),
      km: (
        <StaticDoc
          html={`<p class="doc__lede"><a href="https://git-scm.com/docs/git" target="_blank" rel="noopener noreferrer">git-scm.com/docs/git</a> គឺជាទំព័រ manual <code>git(1)</code> ដែលជាឫសគល់នៃឯកសារយោងផ្លូវការរបស់ Git។ វាពិពណ៌នាអំពីកម្មវិធី <code>git</code> ខ្លួនឯង មិនមែន command ណាមួយតែមួយទេ៖ options សកលដែលគ្រប់ command ទទួលយក, របៀបដែល commands ជាច្រើនរបស់វាត្រូវបានចាត់ជាក្រុម, placeholders និងឈ្មោះ revision ដែលពួកវាប្រើរួមគ្នា, ឯកសារ config និងអថេរ environment ដែលគ្រប់គ្រងពួកវា, របៀបដែល repository រក្សាទុកទិន្នន័យ និងច្បាប់សម្រាប់ដោះស្រាយ repositories ដែលមិនគួរទុកចិត្ត។ មគ្គុទ្ទេសក៍នេះពន្យល់ពីរបៀបអានវា ហើយដកស្រង់ផ្នែកដែលសំខាន់សម្រាប់ការងារប្រចាំថ្ងៃ និងពេលមានបញ្ហា។ នៅពេលសរសេរនេះ គេហទំព័រកំពុងពិពណ៌នា Git 2.56.0។</p>
<div class="doc__note">គេហទំព័រតែងតែពិពណ៌នា release ថ្មីបំផុត ហើយ Git នៅលើម៉ាស៊ីនរបស់អ្នកអាចចាស់ជាង &mdash; ឧទាហរណ៍ macOS ភ្ជាប់មកជាមួយ Apple Git ដែលយឺតជាង upstream។ ពិនិត្យ <code>git --version</code> ធៀបនឹង version ដែលបង្ហាញនៅខាងលើទំព័រ manual នីមួយៗ ឬអាន manual ដែលត្រូវនឹងការដំឡើងរបស់អ្នកដោយ <code>git help</code>។ សម្រាប់ workflow ប្រចាំថ្ងៃ commit, branch និង pull request សូមមើល <a href="/docs/git-github-command-guide">មគ្គុទ្ទេសក៍ Command របស់ Git និង GitHub</a> នៅលើគេហទំព័រនេះ។</div>
<h2>1. របៀបរៀបចំឯកសារយោង</h2>
<p>ទំព័រ <a href="https://git-scm.com/docs" target="_blank" rel="noopener noreferrer">Reference</a> ដាក់ commands ដែលមនុស្សភាគច្រើនត្រូវការជាក្រុមតាមកិច្ចការ ហើយភ្ជាប់ទៅ cheat sheet និងសៀវភៅ <em>Pro Git</em> ឥតគិតថ្លៃ។ បញ្ជី commands ពេញលេញស្ថិតនៅលើទំព័រ <code>git(1)</code> ខ្លួនឯង។</p>
<div class="doc__table"><table><thead><tr><th>ក្រុម</th><th>Commands</th></tr></thead><tbody><tr><td>Setup and Config</td><td><code>git</code>, <code>config</code>, <code>help</code>, <code>bugreport</code>, credential helpers</td></tr><tr><td>Getting and Creating Projects</td><td><code>init</code>, <code>clone</code></td></tr><tr><td>Basic Snapshotting</td><td><code>add</code>, <code>status</code>, <code>diff</code>, <code>commit</code>, <code>notes</code>, <code>restore</code>, <code>reset</code>, <code>rm</code>, <code>mv</code></td></tr><tr><td>Branching and Merging</td><td><code>branch</code>, <code>checkout</code>, <code>switch</code>, <code>merge</code>, <code>mergetool</code>, <code>log</code>, <code>stash</code>, <code>tag</code>, <code>worktree</code></td></tr><tr><td>Sharing and Updating Projects</td><td><code>fetch</code>, <code>pull</code>, <code>push</code>, <code>remote</code>, <code>submodule</code></td></tr><tr><td>Inspection and Comparison</td><td><code>show</code>, <code>log</code>, <code>diff</code>, <code>difftool</code>, <code>range-diff</code>, <code>shortlog</code>, <code>describe</code></td></tr><tr><td>Patching</td><td><code>apply</code>, <code>cherry-pick</code>, <code>diff</code>, <code>rebase</code>, <code>revert</code></td></tr><tr><td>Debugging</td><td><code>bisect</code>, <code>blame</code>, <code>grep</code></td></tr><tr><td>Email</td><td><code>am</code>, <code>apply</code>, <code>imap-send</code>, <code>format-patch</code>, <code>send-email</code>, <code>request-pull</code></td></tr><tr><td>External Systems</td><td><code>svn</code>, <code>fast-import</code></td></tr><tr><td>Administration</td><td><code>clean</code>, <code>gc</code>, <code>fsck</code>, <code>reflog</code>, <code>filter-branch</code>, <code>instaweb</code>, <code>archive</code>, <code>bundle</code></td></tr><tr><td>Server Admin</td><td><code>daemon</code>, <code>update-server-info</code></td></tr><tr><td>Plumbing Commands</td><td><code>cat-file</code>, <code>ls-files</code>, <code>ls-tree</code>, <code>rev-parse</code>, <code>rev-list</code>, <code>for-each-ref</code>, <code>hash-object</code>, <code>update-ref</code> និងផ្សេងទៀត</td></tr><tr><td>Guides</td><td>Everyday Git, Tutorial, Revisions, Glossary, gitignore, gitattributes, Hooks, Workflows, FAQ</td></tr></tbody></table></div>
<p>ឈ្មោះទំព័រធ្វើតាមផ្នែកនៃ Unix manual ហើយ URL គឺជាឈ្មោះទំព័រដោយគ្មានលេខ៖ <code>git-commit(1)</code> ស្ថិតនៅ <code>git-scm.com/docs/git-commit</code>។</p>
<div class="doc__table"><table><thead><tr><th>ផ្នែក</th><th>មានអ្វី</th><th>ឧទាហរណ៍</th></tr></thead><tbody><tr><td>(1)</td><td>Commands</td><td><code>git(1)</code>, <code>git-commit(1)</code>, <code>git-rebase(1)</code></td></tr><tr><td>(5)</td><td>ឯកសារ និងទម្រង់ដែល Git អាន</td><td><code>gitignore(5)</code>, <code>gitattributes(5)</code>, <code>githooks(5)</code></td></tr><tr><td>(7)</td><td>មគ្គុទ្ទេសក៍ និងគោលគំនិត</td><td><code>giteveryday(7)</code>, <code>gitrevisions(7)</code>, <code>gitglossary(7)</code></td></tr></tbody></table></div>
<h3>នៅខាងក្នុងទំព័រ git(1)</h3>
<div class="doc__table"><table><thead><tr><th>ផ្នែក</th><th>អានវាសម្រាប់</th></tr></thead><tbody><tr><td>Synopsis, Options</td><td>Options សកលដែលដាក់មុន command ណាមួយ</td></tr><tr><td>Git Commands</td><td>គ្រប់ command ដែលតម្រៀបជាក្រុម porcelain និង plumbing ដោយនីមួយៗមានការពិពណ៌នាមួយបន្ទាត់</td></tr><tr><td>Configuration Mechanism</td><td>ទម្រង់នៃឯកសារ config</td></tr><tr><td>Identifier Terminology, Symbolic Identifiers</td><td>អត្ថន័យនៃ placeholders ដូចជា <code>&lt;tree-ish&gt;</code> និងឈ្មោះដូចជា <code>HEAD</code></td></tr><tr><td>Environment Variables</td><td>គ្រប់អថេរដែល Git អាន ចាប់ពី <code>GIT_DIR</code> រហូតដល់ switches សម្រាប់ trace</td></tr><tr><td>Discussion</td><td>របៀបដែល objects, index និង refs ភ្ជាប់គ្នា</td></tr><tr><td>Security</td><td>អ្វីដែលមាន និងគ្មានសុវត្ថិភាពក្នុងការដំណើរការលើ repository ដែលមិនគួរទុកចិត្ត</td></tr><tr><td>Reporting Bugs</td><td>កន្លែងផ្ញើរបាយការណ៍ bug និងបញ្ហាសុវត្ថិភាព</td></tr></tbody></table></div>
<h2>2. អាន manual ដដែលដោយគ្មានអ៊ីនធឺណិត</h2>
<pre><code>git help                 # the common commands, grouped by task
git help -a              # every available command
git help -g              # the concept guides
git help commit          # full manual page for one command
git commit -h            # short usage summary, printed in the terminal
git help everyday        # a guide: giteveryday(7)
git help revisions       # gitrevisions(7)
git help --config        # every configuration key</code></pre>
<p><code>git help</code> បង្ហាញ manual របស់ Git ដែលអ្នកបានដំឡើងពិតប្រាកដ ដូច្នេះវាមិនដែលបង្ហាញ option ដែល version របស់អ្នកមិនមានទេ។ នៅលើ Linux និង macOS វាបើក <code>man</code>; Git for Windows បើកច្បាប់ HTML ក្នុង browser របស់អ្នក។ <code>git &lt;command&gt; --help</code> ដូចគ្នានឹង <code>git help &lt;command&gt;</code>។ កម្មវិធីណាដែលមានឈ្មោះ <code>git-something</code> នៅលើ <code>PATH</code> របស់អ្នក ដំណើរការជា <code>git something</code> ហើយ <code>git help -a</code> ក៏បង្ហាញវាដែរ។</p>
<h2>3. Synopsis និង options សកល</h2>
<p>Synopsis នៅខាងលើទំព័របង្ហាញ options ដែលជារបស់ <code>git</code> ខ្លួនឯង៖</p>
<pre><code>git [-v | --version] [-h | --help] [-C &lt;path&gt;] [-c &lt;name&gt;=&lt;value&gt;]
    [--exec-path[=&lt;path&gt;]] [--html-path] [--man-path] [--info-path]
    [-p | --paginate | -P | --no-pager] [--no-replace-objects] [--no-lazy-fetch]
    [--no-optional-locks] [--no-advice] [--bare] [--git-dir=&lt;path&gt;]
    [--work-tree=&lt;path&gt;] [--namespace=&lt;name&gt;] [--config-env=&lt;name&gt;=&lt;envvar&gt;]
    &lt;command&gt; [&lt;args&gt;]</code></pre>
<p>Options សកលត្រូវដាក់ <strong>នៅចន្លោះ</strong> <code>git</code> និងឈ្មោះ command។ <code>git -C ../api status</code> ដំណើរការ; <code>git status -C ../api</code> មិនដំណើរការទេ។</p>
<div class="doc__table"><table><thead><tr><th>Option</th><th>អ្វីដែលវាធ្វើ</th></tr></thead><tbody><tr><td><code>-C &lt;path&gt;</code></td><td>ដំណើរការដូចជា Git ត្រូវបានចាប់ផ្តើមនៅក្នុង <code>&lt;path&gt;</code>។ Options <code>-C</code> ច្រើនបូកបន្តគ្នា ដោយនីមួយៗធៀបនឹងមួយមុន។ អនុញ្ញាតឱ្យ scripts ធ្វើការលើ repository ផ្សេងដោយមិនចាំបាច់ <code>cd</code>។</td></tr><tr><td><code>-c &lt;name&gt;=&lt;value&gt;</code></td><td>កំណត់តម្លៃ config សម្រាប់តែ command នេះ ដោយគ្របលើគ្រប់ឯកសារ config។ <code>-c foo.bar</code> តែឯងមានន័យថា <code>true</code>; <code>-c foo.bar=</code> កំណត់ជា string ទទេ។</td></tr><tr><td><code>--config-env=&lt;name&gt;=&lt;envvar&gt;</code></td><td>ដូច <code>-c</code> ដែរ ប៉ុន្តែតម្លៃត្រូវបានអានពីអថេរ environment ដូច្នេះវាមិនដែលបង្ហាញនៅលើ command line ដែល processes ផ្សេងអាចអានបាន។</td></tr><tr><td><code>-p</code> / <code>-P</code>, <code>--no-pager</code></td><td>បង្ខំឱ្យ output ឆ្លងកាត់ pager ឬបិទ pager។</td></tr><tr><td><code>--git-dir</code>, <code>--work-tree</code></td><td>កំណត់ repository និង working tree ដោយផ្ទាល់; ការស្វែងរក repository ត្រូវបានបិទ។</td></tr><tr><td><code>--bare</code></td><td>ចាត់ទុក repository ជា bare គឺគ្មាន working tree។</td></tr><tr><td><code>--no-optional-locks</code></td><td>រំលងការងារបន្ទាប់បន្សំដែលត្រូវការ lock ដូចជា <code>git status</code> ធ្វើបច្ចុប្បន្នភាព index។ សម្រាប់ editors និង shell prompts ដែលដំណើរការ Git នៅផ្ទៃខាងក្រោយ។</td></tr><tr><td><code>--no-advice</code></td><td>លាក់សារ <code>hint:</code>។</td></tr><tr><td><code>--literal-pathspecs</code>, <code>--glob-pathspecs</code>, <code>--icase-pathspecs</code></td><td>ផ្លាស់ប្តូររបៀបផ្គូផ្គង path arguments ទាំងអស់៖ តាមព្យញ្ជនៈ, ជា globs ឬមិនខ្វល់អក្សរធំតូច។</td></tr><tr><td><code>--exec-path</code>, <code>--man-path</code>, <code>--html-path</code></td><td>បោះពុម្ពទីតាំងដែលកម្មវិធីជំនួយ និងឯកសាររបស់ Git ត្រូវបានដំឡើង។</td></tr><tr><td><code>-v</code>, <code>--version</code> / <code>-h</code>, <code>--help</code></td><td>បោះពុម្ព version ឬជំនួយ។</td></tr></tbody></table></div>
<pre><code>git -C ~/projects/api pull --ff-only
git -c core.editor=nano commit
git -P log --oneline -5
git --git-dir="$HOME/.dotfiles" --work-tree="$HOME" status

export AUTH_HEADER="Authorization: Bearer $TOKEN"
git --config-env=http.extraHeader=AUTH_HEADER fetch</code></pre>
<p>គូចុងក្រោយគឺជាវិធីមានសុវត្ថិភាពក្នុងការផ្តល់ header សម្ងាត់ទៅ Git៖ <code>-c http.extraHeader=...</code> នឹងដាក់ token ក្នុងបញ្ជី processes។</p>
<h2>4. Porcelain និង plumbing</h2>
<p>Git បែងចែក commands របស់វាជា <strong>porcelain</strong> &mdash; commands កម្រិតខ្ពស់សម្រាប់មនុស្ស &mdash; និង <strong>plumbing</strong> &mdash; ប្លុកសំណង់កម្រិតទាប។ Output របស់ plumbing ត្រូវបានរក្សាឱ្យនឹងនរពី release មួយទៅ release មួយ; output របស់ porcelain ត្រូវបានសរសេរសម្រាប់មនុស្ស ហើយអាចផ្លាស់ប្តូរ។</p>
<div class="doc__table"><table><thead><tr><th>ក្រុម</th><th>គោលបំណង</th><th>ឧទាហរណ៍</th></tr></thead><tbody><tr><td>Main porcelain</td><td>ការងារប្រចាំថ្ងៃ</td><td><code>add</code>, <code>commit</code>, <code>switch</code>, <code>merge</code>, <code>rebase</code>, <code>push</code>, <code>log</code>, <code>status</code>, <code>stash</code>, <code>worktree</code></td></tr><tr><td>Ancillary: manipulators</td><td>ផ្លាស់ប្តូរការកំណត់ ឬទិន្នន័យរបស់ repository</td><td><code>config</code>, <code>remote</code>, <code>reflog</code>, <code>repack</code>, <code>prune</code>, <code>mergetool</code>, <code>filter-branch</code></td></tr><tr><td>Ancillary: interrogators</td><td>ពិនិត្យ និងផ្ទៀងផ្ទាត់</td><td><code>blame</code>, <code>fsck</code>, <code>difftool</code>, <code>rerere</code>, <code>merge-tree</code>, <code>verify-commit</code>, <code>bugreport</code>, <code>diagnose</code></td></tr><tr><td>Interacting with others</td><td>ប្រព័ន្ធគ្រប់គ្រង version ផ្សេង និង patches តាម email</td><td><code>svn</code>, <code>p4</code>, <code>cvsimport</code>, <code>send-email</code>, <code>request-pull</code></td></tr><tr><td>Plumbing: manipulation</td><td>សរសេរ objects, refs និង index</td><td><code>hash-object</code>, <code>update-index</code>, <code>update-ref</code>, <code>write-tree</code>, <code>commit-tree</code>, <code>read-tree</code></td></tr><tr><td>Plumbing: interrogation</td><td>អានដោយមិនប៉ះ working tree</td><td><code>cat-file</code>, <code>ls-files</code>, <code>ls-tree</code>, <code>rev-parse</code>, <code>rev-list</code>, <code>for-each-ref</code>, <code>merge-base</code>, <code>show-ref</code></td></tr><tr><td>Plumbing: syncing</td><td>ផ្ទេរទិន្នន័យរវាង repositories</td><td><code>fetch-pack</code>, <code>send-pack</code>, <code>daemon</code>, <code>http-backend</code></td></tr><tr><td>Internal helpers</td><td>ប្រើដោយ commands ផ្សេងទៀត</td><td><code>check-ignore</code>, <code>check-attr</code>, <code>credential</code>, <code>hook</code>, <code>interpret-trailers</code></td></tr></tbody></table></div>
<p>នៅក្នុង scripts សូមអាន plumbing ឬទម្រង់សម្រាប់ម៉ាស៊ីនរបស់ command។ គួរឱ្យច្រឡំបន្តិច៖ flag <code>--porcelain</code> មានន័យថា &ldquo;ទម្រង់នឹងនរសម្រាប់ scripts&rdquo;។</p>
<pre><code>git rev-parse --show-toplevel                  # repository root
git rev-parse --abbrev-ref HEAD                # current branch name
git rev-parse --verify --quiet refs/heads/dev  # does the branch exist? (exit code)
git status --porcelain=v2 --branch             # stable, parseable status
git for-each-ref --format='%(refname:short) %(objectname:short)' refs/heads
git ls-files --others --exclude-standard       # untracked files that are not ignored
git merge-base --is-ancestor main HEAD &amp;&amp; echo "HEAD already contains main"</code></pre>
<div class="doc__note">Commands ដែលមានស្លាក EXPERIMENTAL ក្នុងបញ្ជី &mdash; <code>history</code>, <code>replay</code>, <code>last-modified</code>, <code>format-rev</code> &mdash; អាចផ្លាស់ប្តូរឥរិយាបថ ឬ options រវាង releases។ កុំទាន់សាងសង់ scripts លើវាឱ្យសោះ។</div>
<h3>Reset, restore និង revert</h3>
<p>Manual បែងចែក commands បីដែលគេច្រឡំគ្នាញឹកញាប់៖</p>
<div class="doc__table"><table><thead><tr><th>Command</th><th>អ្វីដែលវាផ្លាស់ប្តូរ</th><th>មានសុវត្ថិភាពលើ commits ដែល push ហើយទេ?</th></tr></thead><tbody><tr><td><code>git revert C</code></td><td>បន្ថែម commit ថ្មីដែលត្រឡប់ការផ្លាស់ប្តូររបស់ <code>C</code> វិញ</td><td>មាន &mdash; history គ្រាន់តែកើនឡើង</td></tr><tr><td><code>git restore &lt;path&gt;</code></td><td>ខ្លឹមសារឯកសារក្នុង working tree (ឬ index ជាមួយ <code>--staged</code>) ដោយយកពី index ឬ commit ផ្សេង។ Branch មិនផ្លាស់ទីទេ។</td><td>មាន &mdash; គ្មាន commit ណាផ្លាស់ប្តូរ</td></tr><tr><td><code>git reset C</code></td><td>ផ្លាស់ទីចុងនៃ branch បច្ចុប្បន្នទៅ <code>C</code> ហើយអាស្រ័យលើ <code>--soft</code>, <code>--mixed</code> ឬ <code>--hard</code> ក៏ផ្លាស់ប្តូរ index និង working tree ដែរ</td><td>គ្មាន &mdash; វាសរសេរ history ដែលអ្នកដទៃប្រហែលជាមានរួចហើយឡើងវិញ</td></tr></tbody></table></div>
<h2>5. ការដាក់ឈ្មោះ objects និង revisions</h2>
<p>Synopses ប្រើ placeholders ដែលប្រាប់អ្នកថា command ទទួល object ប្រភេទណា៖</p>
<div class="doc__table"><table><thead><tr><th>Placeholder</th><th>អត្ថន័យ</th></tr></thead><tbody><tr><td><code>&lt;object&gt;</code></td><td>ឈ្មោះ object ណាមួយ</td></tr><tr><td><code>&lt;blob&gt;</code>, <code>&lt;tree&gt;</code>, <code>&lt;commit&gt;</code>, <code>&lt;tag&gt;</code></td><td>Object នៃប្រភេទនោះ</td></tr><tr><td><code>&lt;tree-ish&gt;</code></td><td>Tree ឬ commit ឬ tag ដែល Git អាចបកចុះទៅដល់ tree &mdash; ដូច្នេះឈ្មោះ branch ប្រើបានគ្រប់កន្លែងដែលត្រូវការ tree</td></tr><tr><td><code>&lt;commit-ish&gt;</code></td><td>Commit ឬ tag ដែលចង្អុលទៅ commit</td></tr><tr><td><code>&lt;type&gt;</code></td><td>មួយក្នុងចំណោម <code>blob</code>, <code>tree</code>, <code>commit</code>, <code>tag</code></td></tr><tr><td><code>&lt;file&gt;</code></td><td>Path មួយ ជាធម្មតាធៀបនឹងឫសនៃ tree</td></tr><tr><td><code>HEAD</code></td><td>ចុងនៃ branch បច្ចុប្បន្ន ឬ commit នោះផ្ទាល់ពេលស្ថិតក្នុង detached HEAD</td></tr><tr><td><code>&lt;head&gt;</code>, <code>&lt;tag&gt;</code></td><td><code>refs/heads/&lt;head&gt;</code> និង <code>refs/tags/&lt;tag&gt;</code></td></tr></tbody></table></div>
<p>Syntax revision ពេញលេញស្ថិតនៅក្នុង <a href="https://git-scm.com/docs/gitrevisions" target="_blank" rel="noopener noreferrer">gitrevisions(7)</a>៖</p>
<div class="doc__table"><table><thead><tr><th>Syntax</th><th>អត្ថន័យ</th></tr></thead><tbody><tr><td><code>HEAD~3</code></td><td>ជីដូនជីតាទីបី ដោយដើរតាម parent ទីមួយ</td></tr><tr><td><code>HEAD^2</code></td><td>Parent ទីពីរនៃ merge commit</td></tr><tr><td><code>@{u}</code>, <code>@{upstream}</code></td><td>Upstream របស់ branch ឧទាហរណ៍ <code>origin/main</code></td></tr><tr><td><code>@{-1}</code></td><td>Branch ដែលអ្នកនៅមុននេះ (<code>git switch -</code> ប្រើវា)</td></tr><tr><td><code>main@{2}</code>, <code>main@{yesterday}</code></td><td>កន្លែងដែល <code>main</code> ចង្អុលកាលពីការផ្លាស់ប្តូរពីរលើកមុន ឬកាលពីម្សិលមិញ &mdash; អានពី reflog</td></tr><tr><td><code>v2.1.0^{commit}</code></td><td>បក tag ចុះទៅ commit របស់វា</td></tr><tr><td><code>HEAD:src/app.ts</code></td><td>ឯកសារនោះដូចដែលរក្សាទុកក្នុង <code>HEAD</code></td></tr><tr><td><code>:1:path</code>, <code>:2:path</code>, <code>:3:path</code></td><td>Base, ours និង theirs ពេលមាន merge conflict</td></tr><tr><td><code>:/fix login</code></td><td>Commit ថ្មីបំផុតដែលសាររបស់វាត្រូវនឹង regular expression</td></tr><tr><td><code>A..B</code></td><td>Commits ដែលទៅដល់បានពី <code>B</code> ប៉ុន្តែមិនមែនពី <code>A</code></td></tr><tr><td><code>A...B</code></td><td>ក្នុង <code>log</code>៖ commits នៅម្ខាងណាមួយ ប៉ុន្តែមិនមែនទាំងពីរ។ ក្នុង <code>diff</code>៖ ការផ្លាស់ប្តូរលើ <code>B</code> ចាប់តាំងពី merge base</td></tr></tbody></table></div>
<pre><code>git show HEAD~2:package.json      # a file as it was two commits ago
git log --oneline @{u}..HEAD      # commits you would push
git log --oneline HEAD..@{u}      # commits you would pull
git diff main...feature           # what feature changed since it branched off
git switch -                      # back to the previous branch
git rev-parse 'v2.1.0^{commit}'   # resolve a tag to its commit id</code></pre>
<h2>6. ការកំណត់ (Configuration)</h2>
<p>ឯកសារ config ជាអត្ថបទធម្មតា៖ sections ក្នុងតង្កៀបការ៉េ និង comments ដែលចាប់ផ្តើមដោយ <code>#</code> ឬ <code>;</code>។</p>
<pre><code>[user]
    name = Your Name
    email = you@example.com
[core]
    editor = code --wait
[pull]
    rebase = true
[includeIf "gitdir:~/work/"]
    path = ~/.gitconfig-work</code></pre>
<p>ប្លុក <code>includeIf</code> ផ្ទុកឯកសារទីពីរ តែសម្រាប់ repositories នៅក្រោម <code>~/work/</code> ប៉ុណ្ណោះ &mdash; ជាវិធីធម្មតាដើម្បី commit ដោយ email ការងារនៅទីនោះ និង email ផ្ទាល់ខ្លួននៅកន្លែងផ្សេងទៀត។</p>
<div class="doc__table"><table><thead><tr><th>Scope</th><th>ឯកសារ</th><th>អនុវត្តចំពោះ</th></tr></thead><tbody><tr><td>system</td><td><code>$(prefix)/etc/gitconfig</code></td><td>អ្នកប្រើគ្រប់គ្នានៅលើម៉ាស៊ីន</td></tr><tr><td>global</td><td><code>~/.gitconfig</code> ឬ <code>~/.config/git/config</code></td><td>User របស់អ្នក</td></tr><tr><td>local</td><td><code>.git/config</code></td><td>Repository មួយ (លំនាំដើមពេលសរសេរ)</td></tr><tr><td>worktree</td><td><code>.git/config.worktree</code></td><td>Worktree មួយ; ត្រូវការ <code>extensions.worktreeConfig</code></td></tr><tr><td>command</td><td><code>-c</code>, <code>--config-env</code>, <code>GIT_CONFIG_*</code></td><td>Command តែមួយ</td></tr></tbody></table></div>
<p>ជួរនីមួយៗគ្របលើជួរដែលនៅខាងលើវា។</p>
<pre><code>git config list --show-scope --show-origin   # every value and the file it came from
git config get user.email
git config set --global user.name "Your Name"
git config set pull.rebase true              # this repository only
git config unset --global core.editor</code></pre>
<p>Subcommands ទាំងនេះមកដល់ក្នុង Git 2.46។ Releases ចាស់ៗប្រើ flags ដើម &mdash; <code>git config --global user.name "Your Name"</code>, <code>--get</code>, <code>--unset</code>, <code>--list</code> &mdash; ដែល versions ថ្មីនៅតែទទួលយក។ គ្រប់ key ត្រូវបានពិពណ៌នាក្នុង <a href="https://git-scm.com/docs/git-config" target="_blank" rel="noopener noreferrer">git-config(1)</a> ហើយ <code>git help --config</code> បង្ហាញវាទាំងអស់។</p>
<h2>7. អថេរ environment</h2>
<p>អថេរ environment គ្របលើ config សម្រាប់ process តែមួយ ហើយជាវិធីដែល CI jobs, wrappers និង hooks គ្រប់គ្រង Git។ អថេរ Boolean ទទួល <code>true</code>, <code>yes</code>, <code>on</code> ឬលេខវិជ្ជមាន ជា &ldquo;បាទ/ចាស&rdquo; និង <code>false</code>, <code>no</code>, <code>off</code> ឬ <code>0</code> ជា &ldquo;ទេ&rdquo;។</p>
<h3>ទីតាំងរបស់ repository</h3>
<div class="doc__table"><table><thead><tr><th>អថេរ</th><th>ឥទ្ធិពល</th></tr></thead><tbody><tr><td><code>GIT_DIR</code>, <code>GIT_WORK_TREE</code></td><td>ដូចគ្នានឹង <code>--git-dir</code> និង <code>--work-tree</code></td></tr><tr><td><code>GIT_CEILING_DIRECTORIES</code></td><td>ថតដែលការស្វែងរក <code>.git</code> ឡើងលើត្រូវឈប់ &mdash; មានប្រយោជន៍លើ network mounts ដែលយឺត</td></tr><tr><td><code>GIT_DISCOVERY_ACROSS_FILESYSTEM</code></td><td>អនុញ្ញាតឱ្យការស្វែងរកនោះឆ្លងព្រំដែន filesystem</td></tr><tr><td><code>GIT_INDEX_FILE</code>, <code>GIT_OBJECT_DIRECTORY</code></td><td>ប្រើឯកសារ index ឬកន្លែងផ្ទុក objects ផ្សេង</td></tr><tr><td><code>GIT_DEFAULT_HASH</code>, <code>GIT_DEFAULT_REF_FORMAT</code></td><td>Hash algorithm និង ref backend សម្រាប់ repositories ថ្មី (<code>sha1</code> និង <code>files</code> តាមលំនាំដើម)</td></tr></tbody></table></div>
<h3>អត្តសញ្ញាណ និងឧបករណ៍</h3>
<div class="doc__table"><table><thead><tr><th>អថេរ</th><th>ឥទ្ធិពល</th></tr></thead><tbody><tr><td><code>GIT_AUTHOR_NAME</code>, <code>GIT_AUTHOR_EMAIL</code>, <code>GIT_AUTHOR_DATE</code></td><td>Author នៃ commits ថ្មី; គ្របលើ <code>user.*</code> និង <code>author.*</code></td></tr><tr><td><code>GIT_COMMITTER_NAME</code>, <code>GIT_COMMITTER_EMAIL</code>, <code>GIT_COMMITTER_DATE</code></td><td>Committer នៃ commits ថ្មី; គ្របលើ <code>user.*</code> និង <code>committer.*</code></td></tr><tr><td><code>GIT_EDITOR</code>, <code>GIT_SEQUENCE_EDITOR</code></td><td>Editor សម្រាប់សារ និងសម្រាប់បញ្ជី todo របស់ interactive rebase</td></tr><tr><td><code>GIT_PAGER</code></td><td>គ្របលើ <code>$PAGER</code>; ទទេ ឬ <code>cat</code> បិទ pager</td></tr><tr><td><code>GIT_SSH_COMMAND</code></td><td>Command ដែលត្រូវដំណើរការជំនួស <code>ssh</code>; មានអាទិភាពលើ <code>GIT_SSH</code></td></tr><tr><td><code>GIT_ASKPASS</code></td><td>កម្មវិធីដែលសួររក passwords</td></tr><tr><td><code>GIT_TERMINAL_PROMPT</code></td><td>កំណត់ជា <code>0</code> ហើយ Git មិនដែលសួរនៅលើ terminal ទេ; វាបរាជ័យជំនួសវិញ</td></tr></tbody></table></div>
<h3>Config និងឥរិយាបថ</h3>
<div class="doc__table"><table><thead><tr><th>អថេរ</th><th>ឥទ្ធិពល</th></tr></thead><tbody><tr><td><code>GIT_CONFIG_GLOBAL</code>, <code>GIT_CONFIG_SYSTEM</code></td><td>អានឯកសារទាំងនេះជំនួស config global ឬ system</td></tr><tr><td><code>GIT_CONFIG_NOSYSTEM</code></td><td>រំលងឯកសារ config របស់ system</td></tr><tr><td><code>GIT_OPTIONAL_LOCKS</code></td><td>កំណត់ជា <code>0</code> ដើម្បីទទួលបានឥទ្ធិពលដូច <code>--no-optional-locks</code></td></tr><tr><td><code>GIT_ADVICE</code></td><td>កំណត់ជា <code>0</code> ដើម្បីបិទគ្រប់ hint</td></tr><tr><td><code>GIT_PROGRESS_DELAY</code></td><td>ចំនួនវិនាទីមុនពេល progress meters បង្ហាញ (លំនាំដើម 1)</td></tr></tbody></table></div>
<pre><code># Use a specific SSH key for one clone
GIT_SSH_COMMAND="ssh -i ~/.ssh/id_work -o IdentitiesOnly=yes" git clone git@github.com:acme/api.git

# CI: fail fast instead of waiting for a password that never comes
export GIT_TERMINAL_PROMPT=0

# Is ~/.gitconfig causing this? Run without it
GIT_CONFIG_GLOBAL=/dev/null git pull

# Commit as a bot without touching any config file
GIT_AUTHOR_NAME="release-bot" GIT_AUTHOR_EMAIL="bot@example.com" \\
GIT_COMMITTER_NAME="release-bot" GIT_COMMITTER_EMAIL="bot@example.com" \\
git commit -m "Release 1.4.0"</code></pre>
<div class="doc__note"><code>GIT_SSL_NO_VERIFY</code> បិទការពិនិត្យ certificate របស់ HTTPS។ កុំកំណត់វាជាសកល ឬក្នុង CI; ជួសជុល CA bundle (<code>http.sslCAInfo</code>) ជំនួសវិញ។</div>
<h2>8. Tracing និងការវិនិច្ឆ័យបញ្ហា</h2>
<p>គ្រួសារ <code>GIT_TRACE</code> បោះពុម្ពអ្វីដែល Git កំពុងធ្វើ។ តម្លៃ <code>1</code>, <code>2</code> ឬ <code>true</code> សរសេរទៅ stderr, លេខពី 3 ដល់ 9 សរសេរទៅ file descriptor នោះ ហើយ absolute path បន្ថែមទៅឯកសារនោះ។</p>
<div class="doc__table"><table><thead><tr><th>អថេរ</th><th>បង្ហាញ</th></tr></thead><tbody><tr><td><code>GIT_TRACE</code></td><td>ការពង្រីក alias និងគ្រប់ command ឬ child process ដែល Git ដំណើរការ រួមទាំង hooks</td></tr><tr><td><code>GIT_TRACE_SETUP</code></td><td>ថត <code>.git</code>, work tree, ថតបច្ចុប្បន្ន និង prefix ដែល Git បានសម្រេចប្រើ</td></tr><tr><td><code>GIT_TRACE_PERFORMANCE</code></td><td>ពេលវេលាដែលចំណាយក្នុងជំហាននីមួយៗ</td></tr><tr><td><code>GIT_TRACE_PACKET</code></td><td>Protocol packets ពេល fetch និង push</td></tr><tr><td><code>GIT_TRACE_CURL</code>, <code>GIT_TRACE_CURL_NO_DATA</code></td><td>ចរាចរណ៍ HTTPS ពេញលេញ ឬតែ headers ប៉ុណ្ណោះ</td></tr><tr><td><code>GIT_TRACE2_PERF</code></td><td>តំបន់ដែលនៅក្នុងគ្នាជាមួយពេលវេលា ជាជួរឈរ</td></tr><tr><td><code>GIT_TRACE2_EVENT</code></td><td>ព្រឹត្តិការណ៍ JSON សម្រាប់ឧបករណ៍</td></tr><tr><td><code>GIT_TRACE_REDACT</code></td><td>បើកតាមលំនាំដើម; ដក cookies និង authorization headers ចេញពី traces</td></tr></tbody></table></div>
<pre><code>GIT_TRACE=1 git pull
GIT_TRACE_SETUP=1 git status
GIT_TRACE_CURL=1 GIT_TRACE_CURL_NO_DATA=1 git fetch
GIT_TRACE2_PERF=/tmp/git-perf.log git status
git bugreport      # report template with your version and environment
git diagnose       # zip archive of repository diagnostics</code></pre>
<div class="doc__note">Traces មាន paths, remote URLs និងឈ្មោះ branch។ ការ redact ដក credentials ចេញពី headers ប៉ុន្តែត្រូវអាន trace មុនពេលបិទភ្ជាប់វានៅកន្លែងសាធារណៈណាមួយ។</div>
<h2>9. របៀបដែល Git រក្សាទុកការងាររបស់អ្នក</h2>
<p>Repository មួយគឺ working tree បូកនឹងថត <code>.git</code>។ <code>.git</code> មាន <strong>object database</strong> ដែលបានបង្ហាប់ ដែលផ្ទុក history ពេញលេញ, <strong>index</strong> ដែលភ្ជាប់ history នោះទៅ working tree និង <strong>refs</strong> &mdash; ទ្រនិចដែលមានឈ្មោះ ដូចជា branches និង tags។</p>
<div class="doc__table"><table><thead><tr><th>Object</th><th>ផ្ទុកអ្វី</th></tr></thead><tbody><tr><td>blob</td><td>ខ្លឹមសារនៃឯកសារមួយ &mdash; គ្មានឈ្មោះ គ្មាន permissions</td></tr><tr><td>tree</td><td>បញ្ជីថតមួយ៖ ឈ្មោះ, modes និង blobs ឬ trees ដែលវាចង្អុលទៅ</td></tr><tr><td>commit</td><td>Tree មួយ, parents សូន្យ ឬច្រើន, author, committer និងសារ</td></tr><tr><td>tag</td><td>ទ្រនិច annotated ដែលអាចចុះហត្ថលេខាបាន ទៅកាន់ object មួយផ្សេងទៀត</td></tr></tbody></table></div>
<p>Object នីមួយៗមានឈ្មោះតាម hash នៃខ្លឹមសាររបស់វា៖ SHA-1 ដែលសរសេរជា 40 តួ hex តាមលំនាំដើម; repositories ដែលបង្កើតដោយ <code>git init --object-format=sha256</code> ប្រើ 64 តួ។ ខ្លឹមសារដូចគ្នាតែងតែទទួលបានឈ្មោះដូចគ្នា ដូច្នេះ commit id មួយធានាសម្រាប់ history ទាំងមូលនៅពីក្រោយវា។ Objects ចាប់ផ្តើមជាឯកសារដាច់ៗ (loose) ហើយក្រោយមកត្រូវបានបង្ហាប់រួមគ្នាចូលទៅក្នុង pack files។</p>
<p>Branches ស្ថិតនៅក្រោម <code>refs/heads/</code> ហើយ tags នៅក្រោម <code>refs/tags/</code>; symbolic ref <code>HEAD</code> ដាក់ឈ្មោះ branch ដែលកំពុង checkout។ សម្រាប់ path នីមួយៗ index កត់ត្រា blob មួយ បូកនឹងព័ត៌មានឯកសារដូចជាទំហំ និងពេលកែចុងក្រោយ ដែលជារបៀបដែល Git រកឃើញឯកសារដែលបានផ្លាស់ប្តូរបានលឿន។ Workflow មូលដ្ឋានភ្ជាប់ទាំងបីនេះ៖ អ្នកកែឯកសារក្នុង working tree, <code>git add</code> រក្សាទុកខ្លឹមសាររបស់វាជា blobs ហើយកត់ត្រាវាក្នុង index ហើយ <code>git commit</code> សរសេរ trees ពី index, សរសេរ commit មួយ រួចផ្លាស់ទី branch ref ទៅវា។</p>
<pre><code>echo 'hello' | git hash-object --stdin
# ce013625030ba8dba906f756967f9e9ca394464a  (in every SHA-1 repository)

git cat-file -t HEAD            # commit
git cat-file -p HEAD            # tree, parent(s), author, committer, message
git cat-file -p 'HEAD^{tree}'   # files and subdirectories of that commit
git symbolic-ref HEAD           # refs/heads/main
git ls-files --stage            # mode, blob id, stage number, path
git count-objects -vH           # loose and packed objects, and their size</code></pre>
<p>ពេល merge មាន conflict, index ផ្ទុក <em>stages</em> ច្រើនសម្រាប់ path តែមួយ៖ 1 ជាបុព្វបុរសរួម, 2 ជា ours និង 3 ជា theirs។ Stage 0 គឺជាធាតុធម្មតាដែលបានដោះស្រាយរួច។</p>
<pre><code>git ls-files --stage app.js     # stages 1, 2 and 3 while conflicted
git show :1:app.js              # common ancestor
git show :2:app.js              # ours: the branch you are on
git show :3:app.js              # theirs: the branch being merged</code></pre>
<h2>10. សុវត្ថិភាព</h2>
<p>Config និង hooks មិនត្រូវបាន copy ដោយ <code>git clone</code> ទេ ដូច្នេះការ clone repository ដែលមិនគួរទុកចិត្ត ហើយអានវាដោយ <code>git log</code> និង commands ស្រដៀងគ្នា ជាទូទៅមានសុវត្ថិភាព។</p>
<p>ការដំណើរការ Git នៅក្នុងថត <code>.git</code> ដែលមកពីប្រភពមិនគួរទុកចិត្ត <strong>គ្មាន</strong>សុវត្ថិភាពទេ &mdash; ឧទាហរណ៍ repository ដែលពន្លាចេញពីឯកសារ zip ឬ tarball។ Config និង hooks របស់វាដំណើរការដូចធម្មតា ហើយអាចដំណើរការ shell commands ណាមួយក៏បាន។</p>
<p>Git បដិសេធមិនធ្វើការក្នុង repository ដែលជាកម្មសិទ្ធិរបស់ user ផ្សេង ហើយឈប់ដោយសារ <code>fatal: detected dubious ownership in repository</code>។ បន្ថែម <code>safe.directory</code> តែសម្រាប់ paths ដែលអ្នកទុកចិត្តប៉ុណ្ណោះ៖</p>
<pre><code>git config --global --add safe.directory /srv/repos/shared</code></pre>
<p>ដើម្បីសម្អាត repository ដែលមិនគួរទុកចិត្ត សូម clone វាជាមួយ <code>--no-local</code> ហើយធ្វើការតែក្នុងច្បាប់ថ្មីប៉ុណ្ណោះ។ នៅលើ servers សូមបម្រើ repositories ជា user ដែលគ្មានសិទ្ធិពិសេស តាមរយៈ <code>git daemon</code>, ssh ឬការប្តូរ user ID ផ្សេងទៀត។</p>
<pre><code>git clone --no-local /path/to/untrusted-repo clean-copy</code></pre>
<p>រាយការណ៍ bugs ទៅ mailing list របស់ Git គឺ <code>git@vger.kernel.org</code>; មិនចាំបាច់ជាវទេ ហើយបណ្ណសារស្ថិតនៅ <a href="https://lore.kernel.org/git" target="_blank" rel="noopener noreferrer">lore.kernel.org/git</a>។ <code>git bugreport</code> រៀបចំ template ឱ្យ។ ផ្ញើបញ្ហាសុវត្ថិភាពដោយឯកជនទៅ <code>git-security@googlegroups.com</code> កុំផ្ញើទៅ list សាធារណៈ។</p>
<h2>11. មគ្គុទ្ទេសក៍ដែលគួរអាន</h2>
<div class="doc__table"><table><thead><tr><th>មគ្គុទ្ទេសក៍</th><th>អានវាសម្រាប់</th><th>បើកក្នុង terminal</th></tr></thead><tbody><tr><td><code>giteveryday(7)</code></td><td>សំណុំ commands អប្បបរមាដែលមានប្រយោជន៍ តាមតួនាទី</td><td><code>git help everyday</code></td></tr><tr><td><code>gittutorial(7)</code>, <code>gittutorial-2(7)</code></td><td>ជំហានដំបូង បន្ទាប់មក object database និង index</td><td><code>git help tutorial</code></td></tr><tr><td><code>gitrevisions(7)</code></td><td>គ្រប់វិធីដាក់ឈ្មោះ commit ឬ range</td><td><code>git help revisions</code></td></tr><tr><td><code>gitcli(7)</code></td><td>ទម្លាប់នៃ command line ដូចជាសញ្ញាបំបែក <code>--</code> និងទម្រង់ options</td><td><code>git help cli</code></td></tr><tr><td><code>gitdatamodel(7)</code></td><td>Data model ស្នូលរបស់ Git</td><td><code>git help datamodel</code></td></tr><tr><td><code>gitglossary(7)</code></td><td>និយមន័យនៃគ្រប់ពាក្យ</td><td><code>git help glossary</code></td></tr><tr><td><code>gitworkflows(7)</code></td><td>Workflows branch និង merge ដែល Git ខ្លួនឯងប្រើ</td><td><code>git help workflows</code></td></tr><tr><td><code>gitfaq(7)</code></td><td>សំណួរដែលសួរញឹកញាប់</td><td><code>git help faq</code></td></tr><tr><td><code>gitignore(5)</code>, <code>gitattributes(5)</code>, <code>githooks(5)</code></td><td>ច្បាប់ ignore, attributes តាម path ដូចជា line endings និង diff drivers និង hooks</td><td><code>git help ignore</code>, <code>git help attributes</code>, <code>git help hooks</code></td></tr><tr><td><code>gitcredentials(7)</code></td><td>Credential helpers និងរបៀបដែល Git សួររក passwords</td><td><code>git help credentials</code></td></tr></tbody></table></div>
<h2>12. ការដោះស្រាយបញ្ហា</h2>
<ul><li><strong>&ldquo;fatal: not a git repository (or any of the parent directories): .git&rdquo;។</strong> Git បានស្វែងរកឡើងលើពីថតបច្ចុប្បន្ន ហើយរកមិនឃើញ <code>.git</code>។ ចូលទៅក្នុង repository ឬប្រើ <code>-C</code>។ បើការស្វែងរកឈប់នៅ mount point សូមមើល <code>GIT_DISCOVERY_ACROSS_FILESYSTEM</code>; <code>GIT_CEILING_DIRECTORIES</code> ក៏អាចកំពុងបញ្ឈប់វាដោយចេតនាដែរ។</li><li><strong>&ldquo;fatal: detected dubious ownership in repository&rdquo;។</strong> Repository ជាកម្មសិទ្ធិរបស់ user ផ្សេង។ ជួសជុលកម្មសិទ្ធិ ឬបន្ថែម <code>safe.directory</code> សម្រាប់ path នោះ បើអ្នកទុកចិត្តវា។</li><li><strong>&ldquo;git: 'foo' is not a git command&rdquo;។</strong> វាយខុស, alias ដែលមិនទាន់កំណត់ ឬកម្មវិធី <code>git-foo</code> ដែលមិននៅលើ <code>PATH</code> របស់អ្នក។ <code>git help -a</code> បង្ហាញអ្វីដែលមាន។</li><li><strong>Output ជាប់ក្នុង pager ដែលបង្ហាញ <code>(END)</code>។</strong> ចុច <code>q</code>។ ប្រើ <code>-P</code> សម្រាប់ command តែមួយ ឬ <code>GIT_PAGER=cat</code> ក្នុង scripts។</li><li><strong>CI job គាំងនៅពេល clone ឬ fetch។</strong> Git កំពុងរង់ចាំ password។ កំណត់ <code>GIT_TERMINAL_PROMPT=0</code> ដើម្បីឱ្យវាបរាជ័យ រួចកំណត់ credential helper ឬ token។</li><li><strong>&ldquo;Unable to create '.git/index.lock': File exists&rdquo;។</strong> Git process ផ្សេងកំពុងដំណើរការ ជាញឹកញាប់គឺ editor ឬ shell prompt ដែលហៅ <code>git status</code>។ ឱ្យឧបករណ៍ផ្ទៃខាងក្រោយប្រើ <code>--no-optional-locks</code> ឬ <code>GIT_OPTIONAL_LOCKS=0</code>។ លុប <code>index.lock</code> ដែលនៅសល់ តែបន្ទាប់ពីបញ្ជាក់ថាគ្មាន Git process ណាកំពុងដំណើរការប៉ុណ្ណោះ។</li><li><strong>Option ពីឯកសារត្រូវបានប្រាប់ថា &ldquo;unknown&rdquo;។</strong> គេហទំព័រពិពណ៌នា release ថ្មីបំផុត។ ធៀប <code>git --version</code> ជាមួយ version របស់ទំព័រ ហើយអាន <code>git help</code> នៅលើម៉ាស៊ីនរបស់អ្នក។</li></ul>
<h2>បញ្ជីពិនិត្យ</h2>
<ul><li><code>git --version</code> ត្រូវបានធៀបជាមួយ version របស់ manual មុនពេលពឹងលើ option ថ្មី។</li><li>Options សកលដូចជា <code>-C</code> និង <code>-c</code> ស្ថិតនៅមុនឈ្មោះ command។</li><li>Scripts អាន output របស់ plumbing ឬ <code>--porcelain</code> មិនដែលអាន output ដែលរៀបចំសម្រាប់មនុស្សទេ។</li><li>គ្មាន script ណាពឹងលើ command ដែលមានស្លាក EXPERIMENTAL។</li><li>Secrets ទៅដល់ Git តាម <code>--config-env</code> ឬ credential helper មិនដែលតាម <code>-c</code> នៅលើ command line ទេ។</li><li><code>git config list --show-scope --show-origin</code> ត្រូវបានប្រើដើម្បីរកថាតម្លៃដែលគួរឱ្យភ្ញាក់ផ្អើលមកពីណា។</li><li>CI កំណត់ <code>GIT_TERMINAL_PROMPT=0</code> ហើយមិនដែលកំណត់ <code>GIT_SSL_NO_VERIFY</code>។</li><li>ឧបករណ៍ផ្ទៃខាងក្រោយដំណើរការ Git ជាមួយ <code>--no-optional-locks</code>។</li><li>Output របស់ trace ត្រូវបានអានមុនពេលចែករំលែក។</li><li><code>safe.directory</code> មានតែ paths ដែលទុកចិត្តបាន ហើយ repositories ដែលមិនគួរទុកចិត្តត្រូវបាន copy ដោយ <code>git clone --no-local</code> ជាមុនសិន។</li><li>បញ្ហាសុវត្ថិភាពត្រូវផ្ញើដោយឯកជនទៅ <code>git-security@googlegroups.com</code>។</li></ul>
<div class="doc__refs"><h2>ឯកសារយោងផ្លូវការ</h2><ul><li><a href="https://git-scm.com/docs/git" target="_blank" rel="noopener noreferrer">ទំព័រ manual git(1)</a></li><li><a href="https://git-scm.com/docs" target="_blank" rel="noopener noreferrer">Git Reference</a></li><li><a href="https://git-scm.com/docs/gitrevisions" target="_blank" rel="noopener noreferrer">gitrevisions(7)</a></li><li><a href="https://git-scm.com/docs/git-config" target="_blank" rel="noopener noreferrer">git-config(1)</a></li><li><a href="https://git-scm.com/docs/giteveryday" target="_blank" rel="noopener noreferrer">giteveryday(7)</a></li><li><a href="https://git-scm.com/docs/gitcli" target="_blank" rel="noopener noreferrer">gitcli(7)</a></li><li><a href="https://git-scm.com/docs/gitdatamodel" target="_blank" rel="noopener noreferrer">gitdatamodel(7)</a></li><li><a href="https://git-scm.com/docs/gitglossary" target="_blank" rel="noopener noreferrer">gitglossary(7)</a></li><li><a href="https://git-scm.com/docs/gitrepository-layout" target="_blank" rel="noopener noreferrer">gitrepository-layout(5)</a></li><li><a href="https://git-scm.com/book" target="_blank" rel="noopener noreferrer">សៀវភៅ Pro Git</a></li><li><a href="https://git-scm.com/cheat-sheet" target="_blank" rel="noopener noreferrer">Git Cheat Sheet</a></li></ul></div>`}
        />
      ),
    },
  },
  githubCommandsDoc,
  ...gitTutorialDocs,
  ...springBootDocs,
  ...nodejsDocs,
  ...ddosDocs,
  ...securityDocs,
  ...securityAdvancedDocs,
  ...securityFoundationsDocs,
  ...networkSecurityDocs,
  ...securityOperationsDocs,
  ...securityEveryoneDocs,
]
