import type { Doc } from './types'

/**
 * The 4 documents, sourced from the GenDocs reference document.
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
    categoryId: 'flutter-icons',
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
    categoryId: 'flutter-icons',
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
    categoryId: 'react-design',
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
          <p>Install the default frontend design skill:</p>
          <pre>
            <code>npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"</code>
          </pre>
          <p>After installation, restart your AI coding assistant.</p>

          <h2>Verify installation</h2>
          <p>
            Your project should contain a <code>SKILL.md</code> file:
          </p>
          <pre>
            <code>{`project/
├── app/
├── src/
├── public/
├── package.json
└── SKILL.md`}</code>
          </pre>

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
              <code>redesign</code> - improve existing websites
            </li>
            <li>
              <code>image-to-code</code> - convert UI images into code
            </li>
            <li>
              <code>minimalist</code> - minimal design style
            </li>
            <li>
              <code>brutalist</code> - brutalist web design
            </li>
            <li>
              <code>dashboard</code> - dashboard layouts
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
          <p>ដំឡើង skill រចនា frontend លំនាំដើម៖</p>
          <pre>
            <code>npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"</code>
          </pre>
          <p>បន្ទាប់ពីដំឡើងរួច សូមចាប់ផ្តើម AI coding assistant របស់អ្នកឡើងវិញ។</p>

          <h2>ផ្ទៀងផ្ទាត់ការដំឡើង</h2>
          <p>
            គម្រោងរបស់អ្នកគួរតែមានឯកសារ <code>SKILL.md</code>៖
          </p>
          <pre>
            <code>{`project/
├── app/
├── src/
├── public/
├── package.json
└── SKILL.md`}</code>
          </pre>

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
              <code>redesign</code> - កែលម្អគេហទំព័រដែលមានស្រាប់
            </li>
            <li>
              <code>image-to-code</code> - បំប្លែងរូបភាព UI ទៅជាកូដ
            </li>
            <li>
              <code>minimalist</code> - រចនាប័ទ្មសាមញ្ញ
            </li>
            <li>
              <code>brutalist</code> - ការរចនាគេហទំព័របែប brutalist
            </li>
            <li>
              <code>dashboard</code> - ប្លង់ផ្ទាំងគ្រប់គ្រង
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
    categoryId: 'react-design',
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
]
