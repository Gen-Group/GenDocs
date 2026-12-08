import type { ReactNode } from 'react'
import type { Lang } from '../../i18n'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'

const MANIFEST_BAD = `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.READ_CONTACTS" />
    <application
        android:label="shop"
        android:allowBackup="true"
        android:usesCleartextTraffic="true"
        android:debuggable="true">
        <activity
            android:name=".MainActivity"
            android:exported="true" />
        <activity
            android:name=".AdminDebugActivity"
            android:exported="true" />
    </application>
</manifest>`

const MANIFEST_GOOD = `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <!-- READ_CONTACTS removed: the app never uses it -->
    <application
        android:label="shop"
        android:allowBackup="false"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:networkSecurityConfig="@xml/network_security_config">
        <!-- android:debuggable removed: release builds set it to false for you -->
        <activity
            android:name=".MainActivity"
            android:exported="true" />   <!-- launcher: must be exported -->
        <activity
            android:name=".AdminDebugActivity"
            android:exported="false" />
    </application>
</manifest>`

const STRINGS = `# In your own Flutter project, with a fake key in the code such as:
#   const apiKey = 'sk_test_PRACTICE_ONLY_123';
flutter build apk --release
unzip -p build/app/outputs/flutter-apk/app-release.apk lib/arm64-v8a/libapp.so \\
  | strings | grep PRACTICE_ONLY`

const STRINGS_OUT = `sk_test_PRACTICE_ONLY_123`

const PREFS_BAD = `final prefs = await SharedPreferences.getInstance();
await prefs.setString('refresh_token', token);`

const PREFS_GOOD = `import 'package:flutter_secure_storage/flutter_secure_storage.dart';

const storage = FlutterSecureStorage();

Future<void> saveRefreshToken(String token) =>
    storage.write(key: 'refresh_token', value: token);

Future<String?> readRefreshToken() => storage.read(key: 'refresh_token');

Future<void> signOut() => storage.delete(key: 'refresh_token');`

const content: Record<Lang, { top: ReactNode; bottom: ReactNode }> = {
  en: {
    top: (
      <>
        <Summary
          lang="en"
          minutes={12}
          level="intermediate"
          points={[
            'Why you must treat the phone and your app’s code as public.',
            'Where to store tokens safely, and what never to ship in an app.',
            'HTTPS-only networking, safe sign-in and verified deep links.',
            'Release-build settings and checking that requests come from your real app.',
          ]}
        />
        <KeyTerms
          lang="en"
          terms={[
            { term: 'Decompiling', meaning: 'Turning an installed app back into readable code and strings. Anyone can do it.' },
            { term: 'Keychain / Keystore', meaning: 'The secure storage built into iOS and Android for small secrets like tokens.' },
            { term: 'Cleartext traffic', meaning: 'Plain HTTP with no encryption. Anyone on the network can read or change it.' },
            { term: 'PKCE', meaning: 'An extra check in OAuth sign-in that stops a stolen code from being used by another app.' },
            { term: 'App Links / Universal Links', meaning: 'Deep links that the OS verifies belong to your website, so other apps cannot claim them.' },
            { term: 'Obfuscation', meaning: 'Making code harder to read. It slows attackers down but does not hide secrets.' },
            { term: 'App attestation', meaning: 'A signal from Google or Apple that a request comes from your genuine app on a real device.' },
          ]}
        />
      </>
    ),
    bottom: (
      <>
        <Practice
          lang="en"
          exercises={[
            {
              title: 'Review an AndroidManifest',
              goal: 'Find the risky settings in a manifest before release.',
              task: (
                <>
                  <p>This is <code>android/app/src/main/AndroidManifest.xml</code> from a shop app. Find at least five problems.</p>
                  <pre><code>{MANIFEST_BAD}</code></pre>
                </>
              ),
              hint: <p>Check backups, plain HTTP, debug mode, which screens other apps can open, and permissions the app does not need.</p>,
              answer: (
                <>
                  <pre><code>{MANIFEST_GOOD}</code></pre>
                  <ul>
                    <li><code>allowBackup="true"</code> lets app data, including tokens, be copied off the device.</li>
                    <li><code>usesCleartextTraffic="true"</code> allows plain HTTP. Use a network security config that blocks it.</li>
                    <li><code>debuggable="true"</code> must never ship. Let the release build set it.</li>
                    <li><code>AdminDebugActivity</code> is exported, so any app can open it. Remove it from release or set <code>exported="false"</code>.</li>
                    <li><code>READ_CONTACTS</code> is not needed. Ask only for what you use.</li>
                  </ul>
                </>
              ),
            },
            {
              title: 'Prove that strings ship in your app',
              goal: 'See that any key in your Dart code can be read from the release build.',
              task: (
                <>
                  <p>Only use a fake value. In your own Flutter project, add a fake key, build, and search the binary:</p>
                  <pre><code>{STRINGS}</code></pre>
                </>
              ),
              answer: (
                <>
                  <pre><code>{STRINGS_OUT}</code></pre>
                  <p>The key appears in plain text, even in a release build, and <code>--obfuscate</code> does not change that: obfuscation renames code symbols, not string values. Real secrets belong on your server. The app calls your backend, and the backend calls the paid API.</p>
                </>
              ),
            },
            {
              title: 'Move a token to secure storage',
              goal: 'Replace plain preferences with the Keychain or Keystore.',
              task: (
                <>
                  <p>This code stores a refresh token in plain app storage. Rewrite it with <code>flutter_secure_storage</code> (<code>flutter pub add flutter_secure_storage</code>).</p>
                  <pre><code>{PREFS_BAD}</code></pre>
                </>
              ),
              answer: (
                <>
                  <pre><code>{PREFS_GOOD}</code></pre>
                  <p>Also delete the old value from <code>SharedPreferences</code> once, on first launch after the update, so it does not stay behind.</p>
                </>
              ),
            },
          ]}
        />
        <Quiz
          lang="en"
          questions={[
            {
              question: 'Is it safe to put a paid API’s secret key in your Flutter app if you build with --obfuscate?',
              options: ['Yes, obfuscation hides it', 'No, strings can still be read from the app', 'Only on iOS'],
              correct: 1,
              explanation: 'Keep the key on a backend you control and call it from the app.',
            },
            {
              question: 'Where should a refresh token be stored on the device?',
              options: ['SharedPreferences', 'A text file in the documents folder', 'Keychain / Keystore via flutter_secure_storage'],
              correct: 2,
              explanation: 'The OS secure storage protects it with hardware-backed keys where available.',
            },
            {
              question: 'What is the recommended way to sign users in with OAuth in a mobile app?',
              options: ['An embedded WebView with a login form', 'The system browser with PKCE', 'Asking for the user’s password in the app and sending it to Google'],
              correct: 1,
              explanation: 'RFC 8252: the system browser keeps the password away from your app, and PKCE protects the code.',
            },
            {
              question: 'Why should deep links use verified App Links / Universal Links?',
              options: ['They are faster', 'Other apps cannot register the same link and receive your users’ data', 'They work without internet'],
              correct: 1,
              explanation: 'Plain custom schemes like myapp:// can be claimed by any app.',
            },
            {
              question: 'Your server receives a request with a valid App Check token. What does that tell you?',
              options: ['The user is who they say they are', 'The request probably comes from your genuine app on a real device', 'The request is safe to trust without other checks'],
              correct: 1,
              explanation: 'Attestation is about the app, not the user. You still need authentication and authorization.',
            },
          ]}
        />
      </>
    ),
  },
  km: {
    top: (
      <>
        <Summary
          lang="km"
          minutes={12}
          level="intermediate"
          points={[
            'ហេតុអ្វីអ្នកត្រូវចាត់ទុកទូរស័ព្ទ និងកូដ app របស់អ្នកជាសាធារណៈ។',
            'កន្លែងរក្សា tokens ឱ្យមានសុវត្ថិភាព និងអ្វីដែលមិនត្រូវដាក់ក្នុង app ឡើយ។',
            'បណ្តាញ HTTPS តែប៉ុណ្ណោះ ការ sign-in មានសុវត្ថិភាព និង deep links ដែលបានផ្ទៀងផ្ទាត់។',
            'ការកំណត់ release build និងការពិនិត្យថា requests មកពី app ពិតរបស់អ្នក។',
          ]}
        />
        <KeyTerms
          lang="km"
          terms={[
            { term: 'Decompiling', meaning: 'ការបំប្លែង app ដែលបានដំឡើង ត្រឡប់ទៅជាកូដ និង strings ដែលអាចអានបាន។ អ្នកណាក៏ធ្វើបាន។' },
            { term: 'Keychain / Keystore', meaning: 'កន្លែងផ្ទុកសុវត្ថិភាពដែលមានស្រាប់ក្នុង iOS និង Android សម្រាប់ secrets តូចៗដូចជា tokens។' },
            { term: 'Cleartext traffic', meaning: 'HTTP ធម្មតាដែលគ្មាន encryption។ អ្នកណានៅលើបណ្តាញក៏អាន ឬកែវាបាន។' },
            { term: 'PKCE', meaning: 'ការពិនិត្យបន្ថែមក្នុង OAuth sign-in ដែលរារាំងមិនឱ្យ app ផ្សេងប្រើ code ដែលត្រូវបានលួច។' },
            { term: 'App Links / Universal Links', meaning: 'Deep links ដែល OS ផ្ទៀងផ្ទាត់ថាជារបស់ website អ្នក ដូច្នេះ apps ផ្សេងមិនអាចយកវាបានទេ។' },
            { term: 'Obfuscation', meaning: 'ការធ្វើឱ្យកូដពិបាកអាន។ វាពន្យឺតអ្នកវាយប្រហារ ប៉ុន្តែមិនលាក់ secrets ទេ។' },
            { term: 'App attestation', meaning: 'សញ្ញាពី Google ឬ Apple ថា request មកពី app ពិតរបស់អ្នក លើឧបករណ៍ពិត។' },
          ]}
        />
      </>
    ),
    bottom: (
      <>
        <Practice
          lang="km"
          exercises={[
            {
              title: 'ពិនិត្យ AndroidManifest',
              goal: 'រកការកំណត់ដែលមានហានិភ័យក្នុង manifest មុនពេលចេញផ្សាយ។',
              task: (
                <>
                  <p>នេះគឺ <code>android/app/src/main/AndroidManifest.xml</code> ពី app ហាងមួយ។ រកបញ្ហាយ៉ាងហោចណាស់ប្រាំ។</p>
                  <pre><code>{MANIFEST_BAD}</code></pre>
                </>
              ),
              hint: <p>ពិនិត្យ backups, HTTP ធម្មតា, debug mode, អេក្រង់ណាដែល apps ផ្សេងអាចបើក និង permissions ដែល app មិនត្រូវការ។</p>,
              answer: (
                <>
                  <pre><code>{MANIFEST_GOOD}</code></pre>
                  <ul>
                    <li><code>allowBackup="true"</code> អនុញ្ញាតឱ្យទិន្នន័យ app រួមទាំង tokens ត្រូវបានចម្លងចេញពីឧបករណ៍។</li>
                    <li><code>usesCleartextTraffic="true"</code> អនុញ្ញាត HTTP ធម្មតា។ ប្រើ network security config ដែលរារាំងវា។</li>
                    <li><code>debuggable="true"</code> មិនត្រូវចេញផ្សាយឡើយ។ ទុកឱ្យ release build កំណត់វា។</li>
                    <li><code>AdminDebugActivity</code> ត្រូវបាន export ដូច្នេះ app ណាក៏បើកវាបាន។ ដកវាចេញពី release ឬកំណត់ <code>exported="false"</code>។</li>
                    <li><code>READ_CONTACTS</code> មិនត្រូវការទេ។ សុំតែអ្វីដែលអ្នកប្រើប៉ុណ្ណោះ។</li>
                  </ul>
                </>
              ),
            },
            {
              title: 'បង្ហាញថា strings ត្រូវបានដាក់ក្នុង app',
              goal: 'មើលថា key ណាមួយក្នុងកូដ Dart អាចត្រូវបានអានពី release build។',
              task: (
                <>
                  <p>ប្រើតែតម្លៃក្លែងក្លាយប៉ុណ្ណោះ។ ក្នុង project Flutter របស់អ្នក បន្ថែម key ក្លែងក្លាយ build ហើយស្វែងរកក្នុង binary៖</p>
                  <pre><code>{STRINGS}</code></pre>
                </>
              ),
              answer: (
                <>
                  <pre><code>{STRINGS_OUT}</code></pre>
                  <p>Key លេចឡើងជាអត្ថបទធម្មតា ទោះបីក្នុង release build ហើយ <code>--obfuscate</code> មិនផ្លាស់ប្តូររឿងនោះទេ៖ obfuscation ប្តូរឈ្មោះ code symbols មិនមែនតម្លៃ strings ទេ។ Secrets ពិតត្រូវនៅលើ server របស់អ្នក។ App ហៅ backend របស់អ្នក ហើយ backend ហៅ API ដែលបង់ប្រាក់។</p>
                </>
              ),
            },
            {
              title: 'ផ្លាស់ token ទៅ secure storage',
              goal: 'ជំនួស preferences ធម្មតាដោយ Keychain ឬ Keystore។',
              task: (
                <>
                  <p>កូដនេះរក្សា refresh token ក្នុង app storage ធម្មតា។ សរសេរវាឡើងវិញដោយប្រើ <code>flutter_secure_storage</code> (<code>flutter pub add flutter_secure_storage</code>)។</p>
                  <pre><code>{PREFS_BAD}</code></pre>
                </>
              ),
              answer: (
                <>
                  <pre><code>{PREFS_GOOD}</code></pre>
                  <p>លុបតម្លៃចាស់ពី <code>SharedPreferences</code> ម្តងផងដែរ នៅពេលបើកលើកដំបូងក្រោយ update ដើម្បីកុំឱ្យវានៅសល់។</p>
                </>
              ),
            },
          ]}
        />
        <Quiz
          lang="km"
          questions={[
            {
              question: 'តើមានសុវត្ថិភាពទេ ក្នុងការដាក់ secret key របស់ API បង់ប្រាក់ក្នុង app Flutter បើអ្នក build ជាមួយ --obfuscate?',
              options: ['បាទ/ចាស obfuscation លាក់វា', 'ទេ strings នៅតែអាចអានបានពី app', 'តែលើ iOS ប៉ុណ្ណោះ'],
              correct: 1,
              explanation: 'រក្សា key នៅលើ backend ដែលអ្នកគ្រប់គ្រង ហើយហៅវាពី app។',
            },
            {
              question: 'តើ refresh token គួររក្សានៅឯណាលើឧបករណ៍?',
              options: ['SharedPreferences', 'ឯកសារអត្ថបទក្នុង folder documents', 'Keychain / Keystore តាមរយៈ flutter_secure_storage'],
              correct: 2,
              explanation: 'Secure storage របស់ OS ការពារវាដោយ keys ដែលគាំទ្រដោយ hardware នៅកន្លែងដែលមាន។',
            },
            {
              question: 'តើវិធីដែលណែនាំ ដើម្បីឱ្យអ្នកប្រើ sign in ដោយ OAuth ក្នុង mobile app គឺអ្វី?',
              options: ['WebView បង្កប់ជាមួយ login form', 'System browser ជាមួយ PKCE', 'សុំ password អ្នកប្រើក្នុង app ហើយផ្ញើវាទៅ Google'],
              correct: 1,
              explanation: 'RFC 8252៖ system browser រក្សា password ឱ្យឆ្ងាយពី app របស់អ្នក ហើយ PKCE ការពារ code។',
            },
            {
              question: 'ហេតុអ្វី deep links គួរប្រើ App Links / Universal Links ដែលបានផ្ទៀងផ្ទាត់?',
              options: ['វាលឿនជាង', 'Apps ផ្សេងមិនអាចចុះឈ្មោះ link ដដែល ហើយទទួលទិន្នន័យអ្នកប្រើរបស់អ្នកបានទេ', 'វាដំណើរការដោយគ្មានអ៊ីនធឺណិត'],
              correct: 1,
              explanation: 'Custom schemes ធម្មតាដូចជា myapp:// អាចត្រូវបានយកដោយ app ណាក៏បាន។',
            },
            {
              question: 'Server របស់អ្នកទទួល request ដែលមាន App Check token ត្រឹមត្រូវ។ តើវាប្រាប់អ្នកអ្វី?',
              options: ['អ្នកប្រើគឺជាមនុស្សដែលគេអះអាង', 'Request ទំនងជាមកពី app ពិតរបស់អ្នក លើឧបករណ៍ពិត', 'Request អាចទុកចិត្តបានដោយគ្មានការពិនិត្យផ្សេង'],
              correct: 1,
              explanation: 'Attestation និយាយអំពី app មិនមែនអ្នកប្រើទេ។ អ្នកនៅតែត្រូវការ authentication និង authorization។',
            },
          ]}
        />
      </>
    ),
  },
}

export default content
