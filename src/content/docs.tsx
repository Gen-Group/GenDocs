import type { Doc } from './types'

/**
 * The 4 documents, sourced from the GenDocs reference document.
 * Bodies are real React content (JSX), so they render rich markup without a
 * Markdown pipeline.
 */
export const docs: Doc[] = [
  {
    id: 'doc-1',
    slug: 'iconly-flutter',
    title: 'Iconly Animated Icons in Flutter',
    categoryId: 'flutter-icons',
    body: (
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
          <li>JSON files work on Android, iOS, Web, Windows, macOS, and Linux.</li>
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
  },
  {
    id: 'doc-2',
    slug: 'iconly-flutter-guide',
    title: 'Iconly in Flutter - Detailed Guide',
    categoryId: 'flutter-icons',
    body: (
      <>
        <p className="doc__lede">
          A step-by-step guide to integrating Iconly animated icons into Flutter
          applications. Animations are exported as Lottie JSON files, supported
          by the Flutter <code>lottie</code> package.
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
  },
  {
    id: 'doc-3',
    slug: 'taste-skill',
    title: 'Taste Skill - Complete Usage Guide',
    categoryId: 'react-design',
    body: (
      <>
        <p className="doc__lede">
          Improve AI-generated frontend designs using Taste Skill, an
          open-source collection of <code>SKILL.md</code> files that helps AI
          coding assistants create higher-quality UI and frontend designs.
        </p>

        <h2>What is Taste Skill?</h2>
        <p>
          Instead of relying only on prompts, Taste Skill provides design rules,
          best practices, and workflows that AI agents automatically follow.
          Supported agents include Cursor, Claude Code, OpenAI Codex, Gemini
          CLI, GitHub Copilot, Windsurf, OpenCode, Lovable, and v0.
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
  },
  {
    id: 'doc-4',
    slug: 'its-hover',
    title: 'Its Hover - Animated React Icons',
    categoryId: 'react-design',
    body: (
      <>
        <p className="doc__lede">
          Its Hover is an open-source library of animated React icons built with
          Motion for React. Every icon is designed with purposeful animation and
          is fully editable. It integrates with Next.js, React, Tailwind CSS,
          and shadcn/ui.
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
          Icons animate automatically when hovered. No additional animation code
          is required because the motion is built into the components. Since the
          source code is included in your project, every icon can be edited: SVG
          paths, stroke width, colors, animation timing, and hover behavior.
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
  },
]
