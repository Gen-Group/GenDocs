import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import learn from './mobileSecurityLearn'
import { Ext } from './shared'

const STRINGS_DUMP = `# Anyone can download your APK from a phone or a mirror site and read it.
# A key compiled into the app is a key published to the world.
unzip app-release.apk -d app
strings app/lib/arm64-v8a/libapp.so | grep -i -E 'api[_-]?key|secret|sk_live'`

const PROXY = `// WRONG: the third-party key ships inside every copy of the app.
final res = await http.get(Uri.parse(
    'https://api.maps-provider.com/geocode?q=$query&key=SECRET_KEY'));

// RIGHT: the app calls your backend with the user's own session token.
// The backend holds the provider key, checks the user, applies rate limits
// and forwards only what the app needs.
final res = await http.get(
  Uri.https('api.example.com', '/geocode', {'q': query}),
  headers: {'Authorization': 'Bearer $accessToken'},
);`

const SECURE_STORAGE = `# pubspec.yaml
dependencies:
  flutter_secure_storage: ^10.0.0`

const SECURE_STORAGE_DART = `import 'package:flutter_secure_storage/flutter_secure_storage.dart';

const storage = FlutterSecureStorage(
  // iOS: readable only after the first unlock, and never restored
  // onto another device from a backup.
  iOptions: IOSOptions(
    accessibility: KeychainAccessibility.first_unlock_this_device,
  ),
);

Future<void> saveSession(String refreshToken) =>
    storage.write(key: 'refresh_token', value: refreshToken);

Future<String?> readSession() => storage.read(key: 'refresh_token');

// On logout, remove everything this app stored.
Future<void> clearSession() => storage.deleteAll();`

const NETWORK_CONFIG = `<!-- android/app/src/main/res/xml/network_security_config.xml -->
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <!-- No plain HTTP anywhere, trust only the system CAs. -->
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>

    <!-- Debug builds only: also trust user-installed CAs, so you can
         inspect your own traffic with a local proxy while developing. -->
    <debug-overrides>
        <trust-anchors>
            <certificates src="user" />
        </trust-anchors>
    </debug-overrides>
</network-security-config>`

const MANIFEST_NETWORK = `<!-- android/app/src/main/AndroidManifest.xml -->
<application
    android:networkSecurityConfig="@xml/network_security_config"
    android:usesCleartextTraffic="false"
    ... >`

const ATS_BAD = `<!-- ios/Runner/Info.plist: do NOT ship this. It turns ATS off for every host. -->
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsArbitraryLoads</key>
    <true/>
</dict>`

const APPAUTH = `import 'package:flutter_appauth/flutter_appauth.dart';

const appAuth = FlutterAppAuth();

Future<AuthorizationTokenResponse> signIn() {
  // Opens the system browser (Custom Tabs / ASWebAuthenticationSession),
  // not a WebView. PKCE is generated and checked by the library.
  return appAuth.authorizeAndExchangeCode(
    AuthorizationTokenRequest(
      'mobile-app',                          // public client: no secret
      'com.example.app:/oauthredirect',      // redirect URI
      issuer: 'https://login.example.com',
      scopes: ['openid', 'profile', 'offline_access'],
    ),
  );
}`

const APPAUTH_GRADLE = `// android/app/build.gradle.kts
android {
    defaultConfig {
        manifestPlaceholders["appAuthRedirectScheme"] = "com.example.app"
    }
}`

const APP_LINKS_MANIFEST = `<!-- android/app/src/main/AndroidManifest.xml, inside the main <activity> -->
<intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="https" android:host="example.com" />
</intent-filter>`

const ASSETLINKS = `// Served at https://example.com/.well-known/assetlinks.json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.example.app",
    "sha256_cert_fingerprints": ["AB:CD:...:EF"]
  }
}]`

const AASA = `// Served at https://example.com/.well-known/apple-app-site-association
// (no file extension, Content-Type: application/json)
{
  "applinks": {
    "details": [{
      "appIDs": ["TEAMID.com.example.app"],
      "components": [{ "/": "/orders/*" }]
    }]
  }
}`

const DEEPLINK_VALIDATE = `// Treat every incoming link as untrusted input from a stranger.
final _orderId = RegExp(r'^[0-9]{1,12}$');

GoRoute(
  path: '/orders/:id',
  redirect: (context, state) {
    final id = state.pathParameters['id'] ?? '';
    if (!_orderId.hasMatch(id)) return '/';   // reject anything unexpected
    return null;
  },
  // The server still checks that this user may see this order.
  builder: (context, state) =>
      OrderScreen(orderId: state.pathParameters['id']!),
),`

const WEBVIEW = `import 'package:webview_flutter/webview_flutter.dart';

final controller = WebViewController()
  // Leave JavaScript off unless the page really needs it.
  ..setJavaScriptMode(JavaScriptMode.disabled)
  ..setNavigationDelegate(
    NavigationDelegate(
      onNavigationRequest: (request) {
        final uri = Uri.parse(request.url);
        // Stay on your own HTTPS site; everything else is blocked.
        if (uri.scheme == 'https' && uri.host == 'help.example.com') {
          return NavigationDecision.navigate;
        }
        return NavigationDecision.prevent;
      },
    ),
  )
  ..loadRequest(Uri.parse('https://help.example.com/'));`

const BUILD = `# Android (Play Store bundle) and iOS, with Dart obfuscation.
# Keep build/symbols safe and private: you need it to read crash stack traces.
flutter build appbundle --release --obfuscate --split-debug-info=build/symbols
flutter build ipa --release --obfuscate --split-debug-info=build/symbols

# Turn an obfuscated stack trace back into readable names later.
flutter symbolize -i crash.txt -d build/symbols/app.android-arm64.symbols`

const R8 = `// android/app/build.gradle.kts
android {
    buildTypes {
        release {
            isMinifyEnabled = true        // R8 shrinks and obfuscates Java/Kotlin code
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
        }
    }
}`

const LOGGING = `import 'package:flutter/foundation.dart';

void logDebug(String message) {
  // debugPrint and print still write to the device log in release builds,
  // where any app with log access or a USB cable can read them.
  if (kDebugMode) debugPrint(message);
}

// Never log tokens, passwords, full request bodies or personal data,
// even in debug builds: debug logs end up in bug reports and screenshots.`

const BACKUP_MANIFEST = `<!-- android/app/src/main/AndroidManifest.xml -->
<application
    android:allowBackup="false"
    android:fullBackupContent="false"
    android:dataExtractionRules="@xml/data_extraction_rules"
    ... >`

const BACKUP_RULES = `<!-- android/app/src/main/res/xml/data_extraction_rules.xml (Android 12+) -->
<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="sharedpref" path="." />
        <exclude domain="database" path="." />
    </cloud-backup>
    <device-transfer>
        <exclude domain="sharedpref" path="." />
        <exclude domain="database" path="." />
    </device-transfer>
</data-extraction-rules>`

const APP_CHECK = `import 'package:firebase_app_check/firebase_app_check.dart';

await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
await FirebaseAppCheck.instance.activate(
  providerAndroid: const AndroidPlayIntegrityProvider(),
  providerApple: const AppleAppAttestWithDeviceCheckFallbackProvider(),
);`

const PERMISSION_REMOVE = `<!-- A plugin you depend on declares a permission you never use?
     Remove it from the merged manifest. -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
    <uses-permission
        android:name="android.permission.READ_CONTACTS"
        tools:node="remove" />
</manifest>`

const PUB = `# Which dependencies are behind, and by how much
dart pub outdated

# Upgrade within the constraints in pubspec.yaml, then run your tests
flutter pub upgrade

# Commit pubspec.lock for apps, so every build uses the same versions
git add pubspec.lock`

const DEPENDABOT = `# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "pub"
    directory: "/"
    schedule:
      interval: "weekly"`

const references = [
  { href: 'https://owasp.org/projects/mobile-top-10', en: 'OWASP Mobile Top 10', km: 'OWASP Mobile Top 10' },
  { href: 'https://mas.owasp.org/MASVS/', en: 'OWASP MASVS (Mobile Application Security Verification Standard)', km: 'OWASP MASVS (ស្តង់ដារផ្ទៀងផ្ទាត់សុវត្ថិភាពកម្មវិធីទូរស័ព្ទ)' },
  { href: 'https://mas.owasp.org/MASTG/', en: 'OWASP MASTG (Mobile Application Security Testing Guide)', km: 'OWASP MASTG (មគ្គុទ្ទេសក៍តេស្តសុវត្ថិភាពកម្មវិធីទូរស័ព្ទ)' },
  { href: 'https://docs.flutter.dev/security', en: 'Flutter: security', km: 'Flutter: សុវត្ថិភាព' },
  { href: 'https://docs.flutter.dev/deployment/obfuscate', en: 'Flutter: obfuscating Dart code', km: 'Flutter: ការ obfuscate កូដ Dart' },
  { href: 'https://pub.dev/packages/flutter_secure_storage', en: 'flutter_secure_storage', km: 'flutter_secure_storage' },
  { href: 'https://pub.dev/packages/flutter_appauth', en: 'flutter_appauth', km: 'flutter_appauth' },
  { href: 'https://pub.dev/packages/webview_flutter', en: 'webview_flutter', km: 'webview_flutter' },
  { href: 'https://www.rfc-editor.org/rfc/rfc8252', en: 'RFC 8252: OAuth 2.0 for Native Apps', km: 'RFC 8252: OAuth 2.0 សម្រាប់ Native Apps' },
  { href: 'https://developer.android.com/privacy-and-security/security-config', en: 'Android: network security configuration', km: 'Android: network security configuration' },
  { href: 'https://developer.android.com/training/app-links', en: 'Android: App Links', km: 'Android: App Links' },
  { href: 'https://developer.android.com/identity/data/autobackup', en: 'Android: back up user data with Auto Backup', km: 'Android: ការ backup ទិន្នន័យអ្នកប្រើជាមួយ Auto Backup' },
  { href: 'https://developer.android.com/google/play/integrity', en: 'Android: Play Integrity API', km: 'Android: Play Integrity API' },
  { href: 'https://developer.apple.com/documentation/bundleresources/information-property-list/nsapptransportsecurity', en: 'Apple: App Transport Security (NSAppTransportSecurity)', km: 'Apple: App Transport Security (NSAppTransportSecurity)' },
  { href: 'https://developer.apple.com/documentation/xcode/supporting-universal-links-in-your-app', en: 'Apple: supporting Universal Links', km: 'Apple: ការគាំទ្រ Universal Links' },
  { href: 'https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity', en: 'Apple: establishing your app’s integrity (App Attest)', km: 'Apple: ការបញ្ជាក់ភាពត្រឹមត្រូវរបស់ app (App Attest)' },
  { href: 'https://firebase.google.com/docs/app-check/flutter/default-providers', en: 'Firebase App Check for Flutter', km: 'Firebase App Check សម្រាប់ Flutter' },
  { href: 'https://dart.dev/tools/pub/cmd/pub-outdated', en: 'dart pub outdated', km: 'dart pub outdated' },
  { href: 'https://docs.github.com/en/code-security/reference/supply-chain-security/supported-ecosystems-and-repositories', en: 'Dependabot: supported ecosystems', km: 'Dependabot: ecosystems ដែលគាំទ្រ' },
]

export const mobileSecurityDoc: Doc = {
  id: 'doc-security-mobile',
  slug: 'security-mobile',
  title: {
    en: 'Mobile App Security (Flutter)',
    km: 'សុវត្ថិភាពកម្មវិធីទូរស័ព្ទ (Flutter)',
  },
  categoryId: 'security-advanced',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A mobile app runs on a device you do not control, in the hands of
          someone who may be curious, careless or hostile. This page covers
          how to think about that, then works through the parts of a Flutter
          app that matter most: secrets, storage, network traffic, sign-in,
          deep links, WebViews, release builds, app integrity, permissions and
          dependencies. Notes for native Android and iOS sit alongside, because
          a Flutter app is still an Android and an iOS app underneath.
        </p>

        {learn.en.top}

        <div className="doc__note">
          The one rule behind everything on this page: the app is a client,
          not a security boundary. Every check that protects data or money
          must also run on your server.
        </div>

        <h2>1. The mindset: the device is untrusted</h2>
        <p>
          Anyone can download your APK or IPA, unpack it and read the strings,
          assets and compiled code inside. They can run it on a rooted or
          jailbroken phone, change its memory while it runs, and send your API
          any request they like without the app at all. So:
        </p>
        <ul>
          <li>
            <strong>Hiding a button is not access control.</strong> If the
            admin screen is hidden in the UI but the API accepts the request,
            the feature is open to everyone.
          </li>
          <li>
            <strong>Client-side validation is for user experience.</strong>{' '}
            Validate again on the server, every time.
          </li>
          <li>
            <strong>Prices, limits and roles come from the server.</strong>{' '}
            Never trust a total, a discount or a <code>isAdmin</code> flag sent
            by the app.
          </li>
          <li>
            <strong>Anything in the app is public.</strong> Assume an attacker
            has already read it.
          </li>
        </ul>
        <pre>
          <code>{STRINGS_DUMP}</code>
        </pre>

        <h2>2. The OWASP Mobile Top 10 (2024)</h2>
        <p>
          OWASP keeps a list of the most common mobile risks. The 2024 edition
          is the current one:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Risk</th>
                <th>What it means</th>
                <th>Main defense (section)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>M1: Improper Credential Usage</td>
                <td>Hard-coded keys, passwords stored or sent carelessly</td>
                <td>Backend proxy, secure storage (3, 4)</td>
              </tr>
              <tr>
                <td>M2: Inadequate Supply Chain Security</td>
                <td>Malicious or vulnerable packages, SDKs and build tools</td>
                <td>Dependency hygiene (12)</td>
              </tr>
              <tr>
                <td>M3: Insecure Authentication/Authorization</td>
                <td>Weak sign-in, checks done only in the app</td>
                <td>OAuth with PKCE, server-side checks (1, 6)</td>
              </tr>
              <tr>
                <td>M4: Insufficient Input/Output Validation</td>
                <td>Trusting deep links, WebView messages and API data</td>
                <td>Validate every input (7, 8)</td>
              </tr>
              <tr>
                <td>M5: Insecure Communication</td>
                <td>Plain HTTP, accepting any certificate</td>
                <td>HTTPS only, platform TLS settings (5)</td>
              </tr>
              <tr>
                <td>M6: Inadequate Privacy Controls</td>
                <td>Collecting, logging or leaking more personal data than needed</td>
                <td>Minimal permissions and data, clean logs (9, 11)</td>
              </tr>
              <tr>
                <td>M7: Insufficient Binary Protections</td>
                <td>Easy reverse engineering and tampering</td>
                <td>Obfuscation, integrity checks (9, 10)</td>
              </tr>
              <tr>
                <td>M8: Security Misconfiguration</td>
                <td>Debug settings, backups, exported components left on</td>
                <td>Release configuration (9)</td>
              </tr>
              <tr>
                <td>M9: Insecure Data Storage</td>
                <td>Tokens and personal data in plain files or preferences</td>
                <td>Keychain / Keystore (4)</td>
              </tr>
              <tr>
                <td>M10: Insufficient Cryptography</td>
                <td>Home-made or outdated crypto, keys stored next to the data</td>
                <td>Platform crypto and TLS, no custom schemes (4, 5)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          For a detailed checklist, OWASP also publishes{' '}
          <Ext href="https://mas.owasp.org/MASVS/">MASVS</Ext>, a standard of
          what a secure mobile app must do, and{' '}
          <Ext href="https://mas.owasp.org/MASTG/">MASTG</Ext>, a guide to
          testing it. Use MASVS as your requirements list and MASTG when you
          review or test your own app.
        </p>

        <h2>3. Never ship secrets in the app</h2>
        <p>
          API keys for paid services, database passwords, signing keys and
          OAuth client secrets must never be compiled into a mobile app.
          Obfuscation, splitting the key into pieces or reading it from{' '}
          <code>--dart-define</code> does not help: the value is still in the
          binary and a determined person will get it. The fix is
          architectural: put a backend in front of the third-party service.
        </p>
        <pre>
          <code>{PROXY}</code>
        </pre>
        <p>
          Some keys are designed to be public, such as a Firebase web config or
          a maps key restricted to your app&apos;s package name and signing
          certificate in the provider&apos;s console. Those can ship, as long
          as they are restricted and the service behind them enforces its own
          rules (for Firebase, Security Rules). Read{' '}
          <Link to="/docs/security-secrets">Managing Secrets and API Keys</Link>{' '}
          for the full picture.
        </p>

        <h2>4. Storing data on the device</h2>
        <p>
          <code>shared_preferences</code> writes plain XML on Android and a
          plain plist on iOS. It is fine for settings like the theme, never for
          tokens, passwords or personal data. For those, use{' '}
          <code>flutter_secure_storage</code>, which keeps values in the iOS
          Keychain and encrypts them with a key held in the Android Keystore.
        </p>
        <pre>
          <code>{SECURE_STORAGE}</code>
        </pre>
        <pre>
          <code>{SECURE_STORAGE_DART}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Where to keep it</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Refresh token, session token</td>
                <td><code>flutter_secure_storage</code></td>
              </tr>
              <tr>
                <td>Short-lived access token</td>
                <td>Memory only, fetched again with the refresh token</td>
              </tr>
              <tr>
                <td>User password</td>
                <td>Nowhere. Exchange it for tokens and forget it</td>
              </tr>
              <tr>
                <td>Theme, language, onboarding seen</td>
                <td><code>shared_preferences</code></td>
              </tr>
              <tr>
                <td>Large personal data (messages, health records)</td>
                <td>
                  An encrypted database, with its key in secure storage; or
                  better, keep it on the server and cache only what is needed
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Secure storage protects data at rest on a locked, uncompromised
          device. It does not protect against malware running as your app on a
          rooted phone. Keep tokens short-lived and revocable on the server so
          a stolen one does limited damage.
        </p>

        <h2>5. Network traffic: HTTPS only</h2>
        <p>
          Every request should go over HTTPS to a server with a valid
          certificate. Both platforms enforce this by default for new apps;
          the job is to keep it that way and never switch it off &ldquo;just
          for testing&rdquo;.
        </p>
        <p>
          <strong>Android.</strong> Since Android 9 (API 28), cleartext HTTP is
          blocked by default. Make it explicit with a network security
          configuration, and allow user-installed certificates only in debug
          builds:
        </p>
        <pre>
          <code>{NETWORK_CONFIG}</code>
        </pre>
        <pre>
          <code>{MANIFEST_NETWORK}</code>
        </pre>
        <p>
          <strong>iOS.</strong> App Transport Security (ATS) requires HTTPS
          with modern TLS by default. Do not add exceptions you do not need,
          and never ship this:
        </p>
        <pre>
          <code>{ATS_BAD}</code>
        </pre>
        <p>
          <strong>In Dart.</strong> Never override{' '}
          <code>HttpClient.badCertificateCallback</code> to return{' '}
          <code>true</code>, and never set <code>HttpOverrides.global</code> to
          accept all certificates. Code like that, added to make a test server
          work, regularly ends up in production.
        </p>
        <p>
          <strong>Certificate pinning</strong> makes the app accept only a
          specific certificate or public key for your API, which stops
          interception even through a trusted but wrong CA. It is optional and
          comes with real risk: if you rotate the certificate and the app still
          pins the old one, every installed copy stops working until users
          update. If you pin at all, pin the public key (not the
          certificate), include a backup key, set an expiry and plan
          rotations. Android supports this in the same network security
          configuration with a <code>&lt;pin-set&gt;</code>. For most apps,
          plain HTTPS with the system trust store is the right default.
        </p>

        <h2>6. Sign-in: OAuth with PKCE in the system browser</h2>
        <p>
          If you sign users in with an identity provider (your own, Google,
          Auth0, Keycloak, Microsoft Entra ID and so on), follow RFC 8252,
          &ldquo;OAuth 2.0 for Native Apps&rdquo;:
        </p>
        <ul>
          <li>
            Use the authorization code flow with <strong>PKCE</strong>. The app
            is a public client and has no client secret.
          </li>
          <li>
            Open the login page in the <strong>system browser</strong> (Custom
            Tabs on Android, <code>ASWebAuthenticationSession</code> on iOS),
            never in an embedded WebView. In a WebView the app can read the
            password field; in the system browser it cannot, and the user
            can see the real address and reuse saved passwords and passkeys.
          </li>
          <li>Store the refresh token in secure storage (section 4).</li>
        </ul>
        <pre>
          <code>{APPAUTH}</code>
        </pre>
        <pre>
          <code>{APPAUTH_GRADLE}</code>
        </pre>
        <p>
          Prefer a claimed HTTPS redirect (an App Link or Universal Link, next
          section) over a custom scheme when your provider supports it: any
          app can register the same custom scheme, but only you can prove you
          own a domain.
        </p>

        <h2>7. Deep links, App Links and Universal Links</h2>
        <p>
          A custom scheme like <code>myapp://</code> can be claimed by any
          installed app. Verified HTTPS links cannot: the operating system
          checks a file on your domain that names your app and its signing
          certificate before it hands the link to you.
        </p>
        <p><strong>Android App Links:</strong></p>
        <pre>
          <code>{APP_LINKS_MANIFEST}</code>
        </pre>
        <pre>
          <code>{ASSETLINKS}</code>
        </pre>
        <p><strong>iOS Universal Links</strong> (add <code>applinks:example.com</code> under Associated Domains in Xcode):</p>
        <pre>
          <code>{AASA}</code>
        </pre>
        <p>
          Verified links prove the link reached <em>your</em> app; they do not
          make the link&apos;s contents safe. Anyone can send a user a link
          with any path and query. Validate every parameter, never let a link
          trigger a sensitive action (payment, deletion, changing an email)
          without the user confirming, and let the server decide what the
          user may see:
        </p>
        <pre>
          <code>{DEEPLINK_VALIDATE}</code>
        </pre>

        <h2>8. WebViews</h2>
        <p>
          A WebView is a small browser inside your app, with some of your
          app&apos;s privileges. Keep it narrow:
        </p>
        <ul>
          <li>Load only your own HTTPS pages, and block navigation anywhere else.</li>
          <li>Keep JavaScript off unless the page needs it.</li>
          <li>
            Be careful with <code>addJavaScriptChannel</code>: any page loaded
            in that WebView can call it. Treat its messages as untrusted input
            and expose only harmless actions.
          </li>
          <li>Never load user-supplied URLs or HTML into a WebView that has channels.</li>
          <li>Never use a WebView for sign-in (section 6).</li>
        </ul>
        <pre>
          <code>{WEBVIEW}</code>
        </pre>

        <h2>9. Release builds</h2>
        <p>
          <strong>Obfuscation.</strong> Flutter can rename Dart symbols in
          release builds, which makes the compiled code harder to read. It is
          a speed bump, not security: it does not hide strings, keys or
          network calls.
        </p>
        <pre>
          <code>{BUILD}</code>
        </pre>
        <p>
          On Android, also turn on R8 for the Java and Kotlin parts (plugins
          and your own platform code):
        </p>
        <pre>
          <code>{R8}</code>
        </pre>
        <p>
          <strong>Logs.</strong> <code>print</code> and <code>debugPrint</code>{' '}
          still write to the system log in release builds.
        </p>
        <pre>
          <code>{LOGGING}</code>
        </pre>
        <p>
          <strong>Backups.</strong> Android backs up app data to the
          user&apos;s cloud account and copies it during device transfer by
          default. Turn that off for files with tokens or personal data, or
          exclude them. The <code>flutter_secure_storage</code> documentation
          recommends excluding its data from backup, because the Keystore key
          that decrypts it is not restored on a new device.
        </p>
        <pre>
          <code>{BACKUP_MANIFEST}</code>
        </pre>
        <pre>
          <code>{BACKUP_RULES}</code>
        </pre>
        <p>
          Also check before each release that <code>android:debuggable</code>{' '}
          is not set, that no activity, service or provider is{' '}
          <code>android:exported=&quot;true&quot;</code> unless it must be,
          and that test endpoints and feature flags for internal testing are
          off.
        </p>

        <h2>10. App integrity: Play Integrity and App Attest</h2>
        <p>
          Your API cannot tell your real app from a script, a modified copy or
          an emulator farm just by looking at requests. The platforms can help:
        </p>
        <ul>
          <li>
            <strong>Play Integrity API</strong> (Android) returns a signed
            verdict saying whether the request came from your genuine app,
            installed from Google Play, on a genuine certified device.
          </li>
          <li>
            <strong>App Attest</strong> (iOS) lets your server verify that a
            request came from a genuine instance of your app on a genuine Apple
            device.
          </li>
          <li>
            <strong>Firebase App Check</strong> wraps both and attaches a token
            to requests to Firebase services or your own backend.
          </li>
        </ul>
        <pre>
          <code>{APP_CHECK}</code>
        </pre>
        <p>
          Verify the token <strong>on the server</strong>; a check that only
          runs in the app can be patched out. Start in monitoring mode, see how
          many real users would fail, then enforce. Integrity checks raise the
          cost of abuse such as fake sign-ups and scraping; they do not replace
          authentication or authorization.
        </p>

        <h2>11. Permissions and privacy</h2>
        <ul>
          <li>Ask only for permissions the app needs, and only when the user reaches the feature that needs them, with a sentence explaining why.</li>
          <li>Prefer the narrow option: approximate instead of precise location, the system photo picker instead of full photo library access.</li>
          <li>Handle &ldquo;denied&rdquo; gracefully; the rest of the app should still work.</li>
          <li>
            Check the <em>merged</em> Android manifest (Android Studio shows
            it) for permissions that plugins add, and remove the ones you do
            not use.
          </li>
          <li>Fill in the Play Store Data safety form and the App Store privacy details truthfully, and keep them current as SDKs change.</li>
        </ul>
        <pre>
          <code>{PERMISSION_REMOVE}</code>
        </pre>

        <h2>12. Dependencies</h2>
        <p>
          Every package and SDK runs with your app&apos;s full permissions.
          Before adding one, check its publisher, how recently it was updated,
          its pub points and its open issues. Then keep them current:
        </p>
        <pre>
          <code>{PUB}</code>
        </pre>
        <pre>
          <code>{DEPENDABOT}</code>
        </pre>
        <p>
          Update the Flutter SDK itself regularly too, and read the changelog
          of security-relevant plugins (auth, storage, WebView, networking)
          before upgrading across major versions.
        </p>

        {learn.en.bottom}

        <h2>Checklist</h2>
        <ul>
          <li>Every authorization, price and limit is enforced on the server, not only in the app.</li>
          <li>No secret keys are compiled into the app; third-party APIs go through your backend.</li>
          <li>Tokens live in <code>flutter_secure_storage</code>; nothing sensitive is in <code>shared_preferences</code>.</li>
          <li>All traffic is HTTPS; cleartext is off on Android and ATS has no broad exceptions on iOS.</li>
          <li>No code accepts bad certificates; pinning, if used, has a backup key and a rotation plan.</li>
          <li>Sign-in uses OAuth with PKCE in the system browser, never a WebView, and no client secret.</li>
          <li>Deep links use verified App Links and Universal Links, and every parameter is validated.</li>
          <li>WebViews load only your HTTPS pages, with JavaScript and channels kept to the minimum.</li>
          <li>Release builds are obfuscated, R8 is on, and the symbols folder is kept privately.</li>
          <li>No tokens or personal data in logs; debug logging is off in release.</li>
          <li>Backups exclude tokens and personal data; nothing is debuggable or exported by accident.</li>
          <li>App Check, Play Integrity or App Attest tokens are verified on the server.</li>
          <li>Permissions are minimal and requested in context; unused plugin permissions are removed.</li>
          <li><code>pubspec.lock</code> is committed, and <code>dart pub outdated</code> or Dependabot runs regularly.</li>
        </ul>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.en}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          កម្មវិធីទូរស័ព្ទដំណើរការលើឧបករណ៍ដែលអ្នកមិនបានគ្រប់គ្រង ក្នុងដៃមនុស្សដែលអាចចង់ដឹង
          ធ្វេសប្រហែស ឬមានចេតនាអាក្រក់។ ទំព័រនេះពន្យល់ពីរបៀបគិតអំពីរឿងនោះ
          រួចឆ្លងកាត់ផ្នែកសំខាន់បំផុតនៃ app Flutter៖ secrets, ការរក្សាទុកទិន្នន័យ, network traffic,
          ការចូលគណនី, deep links, WebViews, release builds, app integrity, permissions និង
          dependencies។ មានកំណត់ចំណាំសម្រាប់ native Android និង iOS នៅជាប់គ្នា ព្រោះ
          app Flutter នៅតែជា app Android និង iOS នៅខាងក្រោម។
        </p>

        {learn.km.top}

        <div className="doc__note">
          ច្បាប់តែមួយនៅពីក្រោយអ្វីៗទាំងអស់ក្នុងទំព័រនេះ៖ app គឺជា client មិនមែនជាព្រំដែនសុវត្ថិភាពទេ។
          គ្រប់ការត្រួតពិនិត្យដែលការពារទិន្នន័យ ឬលុយ ត្រូវតែដំណើរការនៅលើ server របស់អ្នកផងដែរ។
        </div>

        <h2>1. របៀបគិត៖ ឧបករណ៍មិនអាចទុកចិត្តបាន</h2>
        <p>
          អ្នកណាក៏អាចទាញយក APK ឬ IPA របស់អ្នក ពន្លាវា ហើយអាន strings, assets និងកូដដែលបាន compile
          នៅខាងក្នុងបាន។ ពួកគេអាចដំណើរការវាលើទូរស័ព្ទដែលបាន root ឬ jailbreak ប្តូរ memory របស់វាពេលកំពុងដំណើរការ
          ហើយផ្ញើ request ណាមួយទៅ API របស់អ្នកដោយមិនចាំបាច់ប្រើ app ទាល់តែសោះ។ ដូច្នេះ៖
        </p>
        <ul>
          <li>
            <strong>ការលាក់ប៊ូតុងមិនមែនជា access control ទេ។</strong> បើអេក្រង់ admin ត្រូវបានលាក់ក្នុង UI
            ប៉ុន្តែ API ទទួល request នោះ មុខងារនោះបើកចំហសម្រាប់មនុស្សគ្រប់គ្នា។
          </li>
          <li>
            <strong>ការផ្ទៀងផ្ទាត់នៅខាង client គឺសម្រាប់បទពិសោធន៍អ្នកប្រើ។</strong>{' '}
            ផ្ទៀងផ្ទាត់ម្តងទៀតនៅលើ server រាល់ពេល។
          </li>
          <li>
            <strong>តម្លៃ ដែនកំណត់ និងតួនាទី មកពី server។</strong>{' '}
            កុំទុកចិត្តលើចំនួនសរុប ការបញ្ចុះតម្លៃ ឬ flag <code>isAdmin</code> ដែល app ផ្ញើមក។
          </li>
          <li>
            <strong>អ្វីៗក្នុង app គឺសាធារណៈ។</strong> សន្មតថាអ្នកវាយប្រហារបានអានវារួចហើយ។
          </li>
        </ul>
        <pre>
          <code>{STRINGS_DUMP}</code>
        </pre>

        <h2>2. OWASP Mobile Top 10 (2024)</h2>
        <p>
          OWASP រក្សាបញ្ជីហានិភ័យទូទៅបំផុតសម្រាប់កម្មវិធីទូរស័ព្ទ។ ការបោះពុម្ពឆ្នាំ 2024 គឺជាកំណែបច្ចុប្បន្ន៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ហានិភ័យ</th>
                <th>អត្ថន័យ</th>
                <th>ការការពារសំខាន់ (ផ្នែក)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>M1: Improper Credential Usage</td>
                <td>Keys ដែលសរសេរជាប់ក្នុងកូដ ពាក្យសម្ងាត់ដែលរក្សាទុក ឬផ្ញើដោយមិនប្រុងប្រយ័ត្ន</td>
                <td>Backend proxy, secure storage (3, 4)</td>
              </tr>
              <tr>
                <td>M2: Inadequate Supply Chain Security</td>
                <td>Packages, SDKs និងឧបករណ៍ build ដែលមានមេរោគ ឬងាយរងគ្រោះ</td>
                <td>អនាម័យ dependencies (12)</td>
              </tr>
              <tr>
                <td>M3: Insecure Authentication/Authorization</td>
                <td>ការចូលគណនីខ្សោយ ការត្រួតពិនិត្យធ្វើតែក្នុង app</td>
                <td>OAuth ជាមួយ PKCE, ការត្រួតពិនិត្យនៅ server (1, 6)</td>
              </tr>
              <tr>
                <td>M4: Insufficient Input/Output Validation</td>
                <td>ទុកចិត្តលើ deep links, សារ WebView និងទិន្នន័យ API</td>
                <td>ផ្ទៀងផ្ទាត់គ្រប់ input (7, 8)</td>
              </tr>
              <tr>
                <td>M5: Insecure Communication</td>
                <td>HTTP ធម្មតា ការទទួលយក certificate ណាក៏បាន</td>
                <td>HTTPS តែប៉ុណ្ណោះ ការកំណត់ TLS របស់ platform (5)</td>
              </tr>
              <tr>
                <td>M6: Inadequate Privacy Controls</td>
                <td>ប្រមូល កត់ត្រា ឬលេចធ្លាយទិន្នន័យផ្ទាល់ខ្លួនច្រើនជាងត្រូវការ</td>
                <td>Permissions និងទិន្នន័យតិចបំផុត logs ស្អាត (9, 11)</td>
              </tr>
              <tr>
                <td>M7: Insufficient Binary Protections</td>
                <td>ងាយ reverse engineer និងកែប្រែ</td>
                <td>Obfuscation, integrity checks (9, 10)</td>
              </tr>
              <tr>
                <td>M8: Security Misconfiguration</td>
                <td>ការកំណត់ debug, backups, components ដែល exported ទុកបើក</td>
                <td>ការកំណត់ release (9)</td>
              </tr>
              <tr>
                <td>M9: Insecure Data Storage</td>
                <td>Tokens និងទិន្នន័យផ្ទាល់ខ្លួននៅក្នុងឯកសារ ឬ preferences ធម្មតា</td>
                <td>Keychain / Keystore (4)</td>
              </tr>
              <tr>
                <td>M10: Insufficient Cryptography</td>
                <td>Crypto ធ្វើខ្លួនឯង ឬហួសសម័យ keys រក្សាទុកជាប់នឹងទិន្នន័យ</td>
                <td>Crypto និង TLS របស់ platform គ្មាន scheme ផ្ទាល់ខ្លួន (4, 5)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          សម្រាប់បញ្ជីពិនិត្យលម្អិត OWASP ក៏បោះពុម្ព{' '}
          <Ext href="https://mas.owasp.org/MASVS/">MASVS</Ext> ដែលជាស្តង់ដារអំពីអ្វីដែល app ទូរស័ព្ទមានសុវត្ថិភាពត្រូវធ្វើ និង{' '}
          <Ext href="https://mas.owasp.org/MASTG/">MASTG</Ext> ដែលជាមគ្គុទ្ទេសក៍សម្រាប់តេស្តវា។
          ប្រើ MASVS ជាបញ្ជីតម្រូវការរបស់អ្នក និង MASTG ពេលអ្នកពិនិត្យ ឬតេស្ត app ផ្ទាល់ខ្លួន។
        </p>

        <h2>3. កុំដាក់ secrets ក្នុង app ដាច់ខាត</h2>
        <p>
          API keys សម្រាប់សេវាបង់ប្រាក់ ពាក្យសម្ងាត់ database, signing keys និង OAuth client secrets
          មិនត្រូវ compile ចូលក្នុង app ទូរស័ព្ទទេ។ Obfuscation ការបំបែក key ជាបំណែកៗ ឬការអានវាពី{' '}
          <code>--dart-define</code> មិនជួយទេ៖ តម្លៃនោះនៅតែនៅក្នុង binary ហើយមនុស្សដែលតាំងចិត្តនឹងរកវាឃើញ។
          ដំណោះស្រាយគឺនៅកម្រិតស្ថាបត្យកម្ម៖ ដាក់ backend នៅពីមុខសេវាភាគីទីបី។
        </p>
        <pre>
          <code>{PROXY}</code>
        </pre>
        <p>
          Keys ខ្លះត្រូវបានរចនាឱ្យជាសាធារណៈ ដូចជា Firebase web config ឬ maps key ដែលត្រូវបានកំណត់ត្រឹម
          package name និង signing certificate របស់ app អ្នកក្នុង console របស់អ្នកផ្តល់សេវា។ Keys ទាំងនោះអាចដាក់ក្នុង app បាន
          ដរាបណាវាត្រូវបានកំណត់ ហើយសេវានៅពីក្រោយវាអនុវត្តច្បាប់ផ្ទាល់ខ្លួន (សម្រាប់ Firebase គឺ Security Rules)។ អាន{' '}
          <Link to="/docs/security-secrets">ការគ្រប់គ្រង Secrets និង API Keys</Link>{' '}
          សម្រាប់រូបភាពពេញលេញ។
        </p>

        <h2>4. ការរក្សាទុកទិន្នន័យលើឧបករណ៍</h2>
        <p>
          <code>shared_preferences</code> សរសេរ XML ធម្មតានៅលើ Android និង plist ធម្មតានៅលើ iOS។
          វាល្អសម្រាប់ការកំណត់ដូចជា theme ប៉ុន្តែមិនដែលសម្រាប់ tokens, ពាក្យសម្ងាត់ ឬទិន្នន័យផ្ទាល់ខ្លួនទេ។
          សម្រាប់ទាំងនោះ ប្រើ <code>flutter_secure_storage</code> ដែលរក្សាតម្លៃក្នុង iOS Keychain
          និង encrypt វាដោយ key ដែលរក្សាក្នុង Android Keystore។
        </p>
        <pre>
          <code>{SECURE_STORAGE}</code>
        </pre>
        <pre>
          <code>{SECURE_STORAGE_DART}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ទិន្នន័យ</th>
                <th>កន្លែងរក្សាទុក</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Refresh token, session token</td>
                <td><code>flutter_secure_storage</code></td>
              </tr>
              <tr>
                <td>Access token រយៈពេលខ្លី</td>
                <td>ក្នុង memory តែប៉ុណ្ណោះ យកម្តងទៀតដោយ refresh token</td>
              </tr>
              <tr>
                <td>ពាក្យសម្ងាត់អ្នកប្រើ</td>
                <td>គ្មានកន្លែងណាទេ។ ប្តូរវាជា tokens ហើយបំភ្លេចវាចោល</td>
              </tr>
              <tr>
                <td>Theme, ភាសា, បានមើល onboarding</td>
                <td><code>shared_preferences</code></td>
              </tr>
              <tr>
                <td>ទិន្នន័យផ្ទាល់ខ្លួនធំ (សារ កំណត់ត្រាសុខភាព)</td>
                <td>
                  Database ដែលបាន encrypt ដោយ key នៅក្នុង secure storage ឬល្អជាងនេះ
                  ទុកវានៅលើ server ហើយ cache តែអ្វីដែលត្រូវការ
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Secure storage ការពារទិន្នន័យដែលរក្សាទុកនៅលើឧបករណ៍ដែលចាក់សោ និងមិនត្រូវបាន compromise។
          វាមិនការពារពី malware ដែលដំណើរការជា app របស់អ្នកលើទូរស័ព្ទដែលបាន root ទេ។ រក្សា tokens ឱ្យមានរយៈពេលខ្លី
          និងអាចដកហូតបាននៅលើ server ដើម្បីឱ្យ token ដែលត្រូវលួចបង្កការខូចខាតតិចតួច។
        </p>

        <h2>5. Network traffic៖ HTTPS តែប៉ុណ្ណោះ</h2>
        <p>
          គ្រប់ request គួរតែទៅតាម HTTPS ទៅកាន់ server ដែលមាន certificate ត្រឹមត្រូវ។ Platform ទាំងពីរអនុវត្តរឿងនេះជាលំនាំដើម
          សម្រាប់ apps ថ្មី។ ការងាររបស់អ្នកគឺរក្សាវាដូច្នោះ ហើយកុំបិទវា &ldquo;គ្រាន់តែសម្រាប់តេស្ត&rdquo;។
        </p>
        <p>
          <strong>Android។</strong> ចាប់ពី Android 9 (API 28) HTTP ធម្មតា (cleartext) ត្រូវបានរារាំងជាលំនាំដើម។
          ធ្វើឱ្យវាច្បាស់លាស់ដោយ network security configuration ហើយអនុញ្ញាត certificates ដែលអ្នកប្រើដំឡើង
          តែក្នុង debug builds ប៉ុណ្ណោះ៖
        </p>
        <pre>
          <code>{NETWORK_CONFIG}</code>
        </pre>
        <pre>
          <code>{MANIFEST_NETWORK}</code>
        </pre>
        <p>
          <strong>iOS។</strong> App Transport Security (ATS) តម្រូវ HTTPS ជាមួយ TLS ទំនើបជាលំនាំដើម។
          កុំបន្ថែម exceptions ដែលអ្នកមិនត្រូវការ ហើយកុំបញ្ចេញនេះដាច់ខាត៖
        </p>
        <pre>
          <code>{ATS_BAD}</code>
        </pre>
        <p>
          <strong>ក្នុង Dart។</strong> កុំ override{' '}
          <code>HttpClient.badCertificateCallback</code> ឱ្យ return <code>true</code> ហើយកុំកំណត់{' '}
          <code>HttpOverrides.global</code> ឱ្យទទួល certificates ទាំងអស់។ កូដបែបនោះ
          ដែលបន្ថែមដើម្បីឱ្យ server តេស្តដំណើរការ ច្រើនតែចូលទៅដល់ production។
        </p>
        <p>
          <strong>Certificate pinning</strong> ធ្វើឱ្យ app ទទួលតែ certificate ឬ public key ជាក់លាក់សម្រាប់ API របស់អ្នក
          ដែលបញ្ឈប់ការស្ទាក់ចាប់ សូម្បីតែតាមរយៈ CA ដែលគេទុកចិត្តប៉ុន្តែខុស។ វាជាជម្រើស ហើយមានហានិភ័យពិតប្រាកដ៖
          បើអ្នកប្តូរ certificate ហើយ app នៅតែ pin មួយចាស់ គ្រប់ច្បាប់ដែលបានដំឡើងនឹងឈប់ដំណើរការរហូតដល់អ្នកប្រើ update។
          បើអ្នក pin សូម pin public key (មិនមែន certificate) រួមបញ្ចូល backup key កំណត់ថ្ងៃផុតកំណត់ ហើយរៀបចំផែនការប្តូរ។
          Android គាំទ្ររឿងនេះក្នុង network security configuration ដដែលជាមួយ <code>&lt;pin-set&gt;</code>។
          សម្រាប់ apps ភាគច្រើន HTTPS ធម្មតាជាមួយ system trust store គឺជាលំនាំដើមត្រឹមត្រូវ។
        </p>

        <h2>6. ការចូលគណនី៖ OAuth ជាមួយ PKCE ក្នុង system browser</h2>
        <p>
          បើអ្នកឱ្យអ្នកប្រើចូលគណនីតាម identity provider (របស់អ្នកផ្ទាល់, Google, Auth0, Keycloak, Microsoft Entra ID ជាដើម)
          សូមអនុវត្តតាម RFC 8252 &ldquo;OAuth 2.0 for Native Apps&rdquo;៖
        </p>
        <ul>
          <li>
            ប្រើ authorization code flow ជាមួយ <strong>PKCE</strong>។ App គឺជា public client ហើយគ្មាន client secret ទេ។
          </li>
          <li>
            បើកទំព័រ login ក្នុង <strong>system browser</strong> (Custom Tabs នៅលើ Android,{' '}
            <code>ASWebAuthenticationSession</code> នៅលើ iOS) មិនដែលក្នុង WebView ដែលបង្កប់ទេ។
            ក្នុង WebView app អាចអានប្រអប់ពាក្យសម្ងាត់បាន ក្នុង system browser វាមិនអាចទេ
            ហើយអ្នកប្រើអាចឃើញអាសយដ្ឋានពិត និងប្រើពាក្យសម្ងាត់ និង passkeys ដែលបានរក្សាទុកម្តងទៀត។
          </li>
          <li>រក្សា refresh token ក្នុង secure storage (ផ្នែក 4)។</li>
        </ul>
        <pre>
          <code>{APPAUTH}</code>
        </pre>
        <pre>
          <code>{APPAUTH_GRADLE}</code>
        </pre>
        <p>
          ពេល provider របស់អ្នកគាំទ្រ សូមប្រើ HTTPS redirect ដែលបានអះអាង (App Link ឬ Universal Link ផ្នែកបន្ទាប់)
          ជាជាង custom scheme៖ app ណាក៏អាចចុះឈ្មោះ custom scheme ដូចគ្នាបាន ប៉ុន្តែមានតែអ្នកទេដែលអាចបញ្ជាក់ថាអ្នកជាម្ចាស់ domain។
        </p>

        <h2>7. Deep links, App Links និង Universal Links</h2>
        <p>
          Custom scheme ដូចជា <code>myapp://</code> អាចត្រូវបាន app ណាមួយដែលបានដំឡើងអះអាងយកបាន។
          HTTPS links ដែលបានផ្ទៀងផ្ទាត់មិនអាចទេ៖ ប្រព័ន្ធប្រតិបត្តិការពិនិត្យឯកសារមួយនៅលើ domain របស់អ្នក
          ដែលដាក់ឈ្មោះ app និង signing certificate របស់អ្នក មុនពេលបញ្ជូន link មកអ្នក។
        </p>
        <p><strong>Android App Links៖</strong></p>
        <pre>
          <code>{APP_LINKS_MANIFEST}</code>
        </pre>
        <pre>
          <code>{ASSETLINKS}</code>
        </pre>
        <p><strong>iOS Universal Links</strong> (បន្ថែម <code>applinks:example.com</code> ក្រោម Associated Domains ក្នុង Xcode)៖</p>
        <pre>
          <code>{AASA}</code>
        </pre>
        <p>
          Links ដែលបានផ្ទៀងផ្ទាត់បញ្ជាក់ថា link បានមកដល់ app <em>របស់អ្នក</em> ប៉ុន្តែវាមិនធ្វើឱ្យខ្លឹមសាររបស់ link មានសុវត្ថិភាពទេ។
          អ្នកណាក៏អាចផ្ញើ link ដែលមាន path និង query ណាមួយទៅអ្នកប្រើបាន។ ផ្ទៀងផ្ទាត់គ្រប់ parameter
          កុំឱ្យ link បង្កសកម្មភាពរសើប (ការបង់ប្រាក់ ការលុប ការប្តូរអ៊ីមែល) ដោយគ្មានអ្នកប្រើបញ្ជាក់
          ហើយឱ្យ server សម្រេចថាអ្នកប្រើអាចមើលអ្វីបាន៖
        </p>
        <pre>
          <code>{DEEPLINK_VALIDATE}</code>
        </pre>

        <h2>8. WebViews</h2>
        <p>
          WebView គឺជា browser តូចមួយក្នុង app របស់អ្នក ដែលមានសិទ្ធិខ្លះរបស់ app អ្នក។ រក្សាវាឱ្យតូចចង្អៀត៖
        </p>
        <ul>
          <li>Load តែទំព័រ HTTPS របស់អ្នកផ្ទាល់ ហើយរារាំងការរុករកទៅកន្លែងផ្សេង។</li>
          <li>បិទ JavaScript លុះត្រាតែទំព័រត្រូវការវា។</li>
          <li>
            ប្រុងប្រយ័ត្នជាមួយ <code>addJavaScriptChannel</code>៖ ទំព័រណាក៏ដោយដែល load ក្នុង WebView នោះអាចហៅវាបាន។
            ចាត់ទុកសាររបស់វាជា input ដែលមិនអាចទុកចិត្តបាន ហើយបង្ហាញតែសកម្មភាពដែលគ្មានគ្រោះថ្នាក់ប៉ុណ្ណោះ។
          </li>
          <li>កុំ load URLs ឬ HTML ដែលអ្នកប្រើផ្តល់ ចូលក្នុង WebView ដែលមាន channels។</li>
          <li>កុំប្រើ WebView សម្រាប់ការចូលគណនីដាច់ខាត (ផ្នែក 6)។</li>
        </ul>
        <pre>
          <code>{WEBVIEW}</code>
        </pre>

        <h2>9. Release builds</h2>
        <p>
          <strong>Obfuscation។</strong> Flutter អាចប្តូរឈ្មោះ symbols របស់ Dart ក្នុង release builds
          ដែលធ្វើឱ្យកូដដែលបាន compile ពិបាកអាន។ វាគ្រាន់តែជាឧបសគ្គតូចមួយ មិនមែនជាសុវត្ថិភាពទេ៖
          វាមិនលាក់ strings, keys ឬ network calls ទេ។
        </p>
        <pre>
          <code>{BUILD}</code>
        </pre>
        <p>
          នៅលើ Android ក៏បើក R8 សម្រាប់ផ្នែក Java និង Kotlin ផងដែរ (plugins និងកូដ platform របស់អ្នក)៖
        </p>
        <pre>
          <code>{R8}</code>
        </pre>
        <p>
          <strong>Logs។</strong> <code>print</code> និង <code>debugPrint</code>{' '}
          នៅតែសរសេរទៅ system log ក្នុង release builds។
        </p>
        <pre>
          <code>{LOGGING}</code>
        </pre>
        <p>
          <strong>Backups។</strong> Android backup ទិន្នន័យ app ទៅគណនី cloud របស់អ្នកប្រើ
          ហើយចម្លងវាពេលផ្ទេរឧបករណ៍ជាលំនាំដើម។ បិទវាសម្រាប់ឯកសារដែលមាន tokens ឬទិន្នន័យផ្ទាល់ខ្លួន ឬដកវាចេញ។
          ឯកសាររបស់ <code>flutter_secure_storage</code> ណែនាំឱ្យដកទិន្នន័យរបស់វាចេញពី backup
          ព្រោះ Keystore key ដែល decrypt វាមិនត្រូវបានស្តារនៅលើឧបករណ៍ថ្មីទេ។
        </p>
        <pre>
          <code>{BACKUP_MANIFEST}</code>
        </pre>
        <pre>
          <code>{BACKUP_RULES}</code>
        </pre>
        <p>
          មុនរាល់ release ក៏ពិនិត្យផងដែរថា <code>android:debuggable</code> មិនត្រូវបានកំណត់
          ថាគ្មាន activity, service ឬ provider ណាមួយជា <code>android:exported=&quot;true&quot;</code>{' '}
          លុះត្រាតែវាត្រូវតែជា ហើយថា test endpoints និង feature flags សម្រាប់តេស្តផ្ទៃក្នុងត្រូវបានបិទ។
        </p>

        <h2>10. App integrity៖ Play Integrity និង App Attest</h2>
        <p>
          API របស់អ្នកមិនអាចបែងចែក app ពិតរបស់អ្នកពី script, ច្បាប់ចម្លងដែលបានកែប្រែ ឬកសិដ្ឋាន emulator
          ដោយគ្រាន់តែមើល requests បានទេ។ Platforms អាចជួយបាន៖
        </p>
        <ul>
          <li>
            <strong>Play Integrity API</strong> (Android) ផ្តល់ការវិនិច្ឆ័យដែលបានចុះហត្ថលេខា
            ថាតើ request មកពី app ពិតរបស់អ្នក ដែលដំឡើងពី Google Play លើឧបករណ៍ពិតដែលបានបញ្ជាក់ឬទេ។
          </li>
          <li>
            <strong>App Attest</strong> (iOS) អនុញ្ញាតឱ្យ server របស់អ្នកផ្ទៀងផ្ទាត់ថា request មកពី
            instance ពិតនៃ app របស់អ្នក លើឧបករណ៍ Apple ពិត។
          </li>
          <li>
            <strong>Firebase App Check</strong> រុំទាំងពីរ ហើយភ្ជាប់ token ទៅ requests ទៅកាន់សេវា Firebase
            ឬ backend ផ្ទាល់ខ្លួនរបស់អ្នក។
          </li>
        </ul>
        <pre>
          <code>{APP_CHECK}</code>
        </pre>
        <p>
          ផ្ទៀងផ្ទាត់ token <strong>នៅលើ server</strong>។ ការត្រួតពិនិត្យដែលដំណើរការតែក្នុង app អាចត្រូវបាន patch ចេញ។
          ចាប់ផ្តើមក្នុងរបៀប monitoring មើលថាអ្នកប្រើពិតប៉ុន្មាននាក់នឹងបរាជ័យ រួចទើបអនុវត្ត។
          Integrity checks បង្កើនតម្លៃនៃការរំលោភបំពាន ដូចជាការចុះឈ្មោះក្លែងក្លាយ និង scraping
          ប៉ុន្តែវាមិនជំនួស authentication ឬ authorization ទេ។
        </p>

        <h2>11. Permissions និងឯកជនភាព</h2>
        <ul>
          <li>សុំតែ permissions ដែល app ត្រូវការ ហើយសុំតែពេលអ្នកប្រើមកដល់មុខងារដែលត្រូវការវា ជាមួយប្រយោគពន្យល់ពីមូលហេតុ។</li>
          <li>ជ្រើសជម្រើសតូចចង្អៀត៖ ទីតាំងប្រហាក់ប្រហែលជំនួសទីតាំងច្បាស់លាស់ photo picker របស់ប្រព័ន្ធជំនួសការចូលប្រើបណ្ណាល័យរូបភាពទាំងមូល។</li>
          <li>ដោះស្រាយ &ldquo;បដិសេធ&rdquo; ឱ្យបានល្អ។ ផ្នែកផ្សេងទៀតនៃ app គួរតែនៅដំណើរការ។</li>
          <li>
            ពិនិត្យ Android manifest ដែល<em>បានបញ្ចូលគ្នា</em> (Android Studio បង្ហាញវា)
            សម្រាប់ permissions ដែល plugins បន្ថែម ហើយលុបចោលអ្វីដែលអ្នកមិនប្រើ។
          </li>
          <li>បំពេញទម្រង់ Data safety របស់ Play Store និង privacy details របស់ App Store ដោយស្មោះត្រង់ ហើយធ្វើបច្ចុប្បន្នភាពពេល SDKs ផ្លាស់ប្តូរ។</li>
        </ul>
        <pre>
          <code>{PERMISSION_REMOVE}</code>
        </pre>

        <h2>12. Dependencies</h2>
        <p>
          គ្រប់ package និង SDK ដំណើរការជាមួយ permissions ពេញលេញរបស់ app អ្នក។ មុនពេលបន្ថែមមួយ
          សូមពិនិត្យ publisher របស់វា ពេលវាត្រូវបាន update ចុងក្រោយ pub points និង issues ដែលនៅបើក។
          បន្ទាប់មករក្សាវាឱ្យទាន់សម័យ៖
        </p>
        <pre>
          <code>{PUB}</code>
        </pre>
        <pre>
          <code>{DEPENDABOT}</code>
        </pre>
        <p>
          Update Flutter SDK ខ្លួនវាផ្ទាល់ជាប្រចាំផងដែរ ហើយអាន changelog របស់ plugins ដែលទាក់ទងនឹងសុវត្ថិភាព
          (auth, storage, WebView, networking) មុនពេល upgrade ឆ្លង major versions។
        </p>

        {learn.km.bottom}

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>គ្រប់ authorization តម្លៃ និងដែនកំណត់ត្រូវបានអនុវត្តនៅលើ server មិនមែនតែក្នុង app ទេ។</li>
          <li>គ្មាន secret keys ត្រូវបាន compile ចូល app ទេ។ APIs ភាគីទីបីឆ្លងកាត់ backend របស់អ្នក។</li>
          <li>Tokens រស់នៅក្នុង <code>flutter_secure_storage</code>។ គ្មានអ្វីរសើបនៅក្នុង <code>shared_preferences</code> ទេ។</li>
          <li>Traffic ទាំងអស់ជា HTTPS។ Cleartext ត្រូវបានបិទនៅលើ Android ហើយ ATS គ្មាន exceptions ទូលំទូលាយនៅលើ iOS។</li>
          <li>គ្មានកូដណាទទួល certificates មិនល្អទេ។ Pinning បើប្រើ មាន backup key និងផែនការប្តូរ។</li>
          <li>ការចូលគណនីប្រើ OAuth ជាមួយ PKCE ក្នុង system browser មិនដែល WebView ហើយគ្មាន client secret។</li>
          <li>Deep links ប្រើ App Links និង Universal Links ដែលបានផ្ទៀងផ្ទាត់ ហើយគ្រប់ parameter ត្រូវបានផ្ទៀងផ្ទាត់។</li>
          <li>WebViews load តែទំព័រ HTTPS របស់អ្នក ជាមួយ JavaScript និង channels តិចបំផុត។</li>
          <li>Release builds ត្រូវបាន obfuscate, R8 បើក ហើយថត symbols ត្រូវបានរក្សាទុកដោយឯកជន។</li>
          <li>គ្មាន tokens ឬទិន្នន័យផ្ទាល់ខ្លួនក្នុង logs ទេ។ Debug logging ត្រូវបានបិទក្នុង release។</li>
          <li>Backups ដក tokens និងទិន្នន័យផ្ទាល់ខ្លួនចេញ។ គ្មានអ្វី debuggable ឬ exported ដោយចៃដន្យទេ។</li>
          <li>Tokens របស់ App Check, Play Integrity ឬ App Attest ត្រូវបានផ្ទៀងផ្ទាត់នៅលើ server។</li>
          <li>Permissions តិចបំផុត ហើយសុំតាមបរិបទ។ Permissions របស់ plugin ដែលមិនប្រើត្រូវបានលុបចោល។</li>
          <li><code>pubspec.lock</code> ត្រូវបាន commit ហើយ <code>dart pub outdated</code> ឬ Dependabot ដំណើរការជាប្រចាំ។</li>
        </ul>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.km}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
  },
}
