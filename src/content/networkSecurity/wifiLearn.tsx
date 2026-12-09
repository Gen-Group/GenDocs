import type { LocalizedLearn } from '../security/learnTypes'

const FIND_ROUTER = `# 1. Find your router's address (the "default gateway")
# macOS
route -n get default | grep gateway
# Linux
ip route show default
# Windows (Command Prompt): look for "Default Gateway"
ipconfig

# 2. Find the security mode of the Wi-Fi you are on
# macOS
system_profiler SPAirPortDataType | grep -A 12 "Current Network Information" | grep -E "Security|PHY Mode"
# Linux (NetworkManager): * marks the network in use
nmcli -f IN-USE,SSID,SECURITY dev wifi
# Windows: look for "Authentication"
netsh wlan show interfaces`

const FIND_OUTPUT = `$ route -n get default | grep gateway
    gateway: 192.168.1.1

$ nmcli -f IN-USE,SSID,SECURITY dev wifi
IN-USE  SSID        SECURITY
*       HomeNet     WPA2 WPA3
        Neighbour   WPA2`

const AUDIT_TASK = `[ ] Wi-Fi mode: WPA3, or WPA2/WPA3 transition (no WEP, no TKIP)
[ ] Wi-Fi password: 15+ characters, not the one on the label
[ ] WPS: off
[ ] Router admin password: changed from the default
[ ] Firmware: version ______  latest on maker's site ______
[ ] Automatic updates: on (if available)
[ ] Remote administration: off
[ ] UPnP: off
[ ] Port forwards: none, or each one has a known reason
[ ] Guest network: on, with client isolation
[ ] DNS: protective resolver (9.9.9.9 or 1.1.1.2)
[ ] Connected devices: all recognised`

const CAFE_ANSWER = `Network       Security                     Who / what              Can reach
-----------   --------------------------   ---------------------   ------------------------
Staff         WPA3-Personal (or WPA2/3)    owner and staff phones,  internet, printer
              password changed when          office laptop
              staff leave
POS           WPA3 or cable, own VLAN      card terminal, till     internet only (payment
                                                                    provider)
Devices       WPA2/WPA3, own VLAN          cameras, smart TV,       internet only; staff
                                           music speaker            can reach the cameras
Guest         Enhanced Open, or WPA3       customers                internet only, client
              with a password on the                                isolation on
              menu that changes monthly

Router: admin password changed, firmware current, WPS / UPnP / remote admin off,
protective DNS set, no port forwards (cameras use the vendor app, not an open port).`

export const wifiLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 8,
      level: 'beginner',
      points: [
        'Which Wi-Fi security modes are safe today, and which to switch off.',
        'The router settings that matter most: admin password, firmware, WPS, UPnP and remote admin.',
        'How to split staff, guests and smart devices onto separate networks.',
        'How to spot fake networks and use public Wi-Fi safely.',
      ],
    },
    terms: [
      { term: 'SSID', meaning: 'The name of a Wi-Fi network, the one you pick from the list.' },
      { term: 'WPA3', meaning: 'The current Wi-Fi security standard. Its Personal mode (SAE) resists password guessing.' },
      { term: 'WPS', meaning: 'A "quick connect" feature with a PIN or button. The PIN method is unsafe and should be off.' },
      { term: 'Guest network', meaning: 'A separate Wi-Fi for visitors that reaches the internet but not your own devices.' },
      { term: 'VLAN', meaning: 'A way to split one physical network into separate networks that cannot talk to each other unless allowed.' },
      { term: 'UPnP', meaning: 'A feature that lets devices open ports on the router by themselves. Convenient, but risky.' },
      { term: 'Evil twin', meaning: 'A fake access point that copies a real network name to trick devices into joining.' },
    ],
    exercises: [
      {
        title: 'Find your router and your Wi-Fi security mode',
        goal: 'Learn where your router is and which security mode your Wi-Fi uses.',
        task: (
          <>
            <p>On your own computer, run the commands for your system:</p>
            <pre>
              <code>{FIND_ROUTER}</code>
            </pre>
            <p>
              Open the gateway address in a browser (for example{' '}
              <code>http://192.168.1.1</code>) and log in to your router. Find
              the firmware version on its status page. Compare it with the
              newest version on the maker&apos;s website.
            </p>
          </>
        ),
        hint: (
          <p>
            The firmware version is usually under Status, System, About or
            Administration. Search the maker&apos;s site for your exact model
            number from the router label.
          </p>
        ),
        answer: (
          <>
            <p>Example output (yours will differ):</p>
            <pre>
              <code>{FIND_OUTPUT}</code>
            </pre>
            <p>
              Here the network uses WPA2/WPA3 transition, which is good. If you
              see WEP, WPA or TKIP, change the mode in the router. If the
              firmware is older than the maker&apos;s latest, update it. If the
              maker no longer lists updates for your model, plan to replace it.
            </p>
          </>
        ),
      },
      {
        title: 'Audit your own router',
        goal: 'Go through the hardening list on a router you own and fix what you can.',
        task: (
          <>
            <p>Copy this list and fill it in from your router&apos;s settings:</p>
            <pre>
              <code>{AUDIT_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Some settings have other names: UPnP may be under NAT or Advanced;
            remote admin may be called Remote Management, Web Access from WAN or
            Cloud Management.
          </p>
        ),
        answer: (
          <p>
            Every box should be ticked. The three most important are a changed
            admin password, current firmware and remote administration off. If
            a game console or app stops working after UPnP is off, add one
            specific port forward for it rather than turning UPnP back on. Write
            down the date of the audit and repeat it every six months.
          </p>
        ),
      },
      {
        title: 'Plan the network for a small café',
        goal: 'Design separate networks for a business with staff, a card terminal, cameras and customers.',
        task: (
          <p>
            A café has 4 staff phones, an office laptop, a printer, a card
            payment terminal, two security cameras, a smart TV, a music speaker
            and customers who want Wi-Fi. The router supports VLANs and several
            SSIDs. Write a table: network name, security mode, which devices
            join it, and what each network can reach.
          </p>
        ),
        hint: (
          <p>
            Four networks is enough. The card terminal must never share a
            network with customers.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{CAFE_ANSWER}</code>
            </pre>
            <p>
              If the router cannot do VLANs, at least use the built-in guest
              network for customers and keep the card terminal on a cable.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Your router offers WEP, WPA2-AES, WPA2/WPA3 transition and WPA3. You still have one old printer that only supports WPA2. Which should you pick?',
        options: ['WEP, for compatibility', 'WPA2/WPA3 transition', 'Open, and rely on HTTPS'],
        correct: 1,
        explanation: 'Transition mode lets the printer use WPA2 while newer devices use WPA3. WEP is broken and Open has no protection.',
      },
      {
        question: 'Why turn off WPS?',
        options: [
          'It slows down the Wi-Fi',
          'Its PIN method has a known flaw that lets someone nearby recover the password',
          'It uses too much power',
        ],
        correct: 1,
        explanation: 'The WPS PIN weakness has been known since 2011. Very few people need WPS at all.',
      },
      {
        question: 'What is the main benefit of putting smart cameras on their own network?',
        options: [
          'Faster video',
          'If a camera is hacked, the attacker cannot easily reach your laptops',
          'Cameras need less power',
        ],
        correct: 1,
        explanation: 'Splitting networks limits the damage from one weak device.',
      },
      {
        question: 'The maker stopped releasing firmware for your router three years ago. What should you do?',
        options: ['Nothing, if it still works', 'Replace it', 'Turn off the Wi-Fi password'],
        correct: 1,
        explanation: 'New security bugs will never be fixed, and old routers are a favourite target for botnets.',
      },
      {
        question: 'At a café you see "Cafe Free WiFi" and "Cafe_Free_WiFi". What do you do?',
        options: [
          'Join the one with the stronger signal',
          'Ask staff for the exact name, or use your phone hotspot',
          'Join both to compare',
        ],
        correct: 1,
        explanation: 'Two similar names can mean an evil twin. Check with staff before joining.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 8,
      level: 'beginner',
      points: [
        'Wi-Fi security modes មួយណាដែលមានសុវត្ថិភាពសព្វថ្ងៃ និងមួយណាដែលត្រូវបិទ។',
        'ការកំណត់ router ដែលសំខាន់បំផុត៖ admin password, firmware, WPS, UPnP និង remote admin។',
        'របៀបបំបែកបុគ្គលិក ភ្ញៀវ និងឧបករណ៍ឆ្លាតវៃ ទៅលើបណ្តាញដាច់ដោយឡែក។',
        'របៀបសម្គាល់បណ្តាញក្លែងក្លាយ និងប្រើ Wi-Fi សាធារណៈដោយសុវត្ថិភាព។',
      ],
    },
    terms: [
      { term: 'SSID', meaning: 'ឈ្មោះនៃបណ្តាញ Wi-Fi ដែលអ្នកជ្រើសរើសពីបញ្ជី។' },
      { term: 'WPA3', meaning: 'ស្តង់ដារសុវត្ថិភាព Wi-Fi បច្ចុប្បន្ន។ Mode Personal (SAE) របស់វាទប់ទល់នឹងការទាយ password។' },
      { term: 'WPS', meaning: 'មុខងារ "ភ្ជាប់រហ័ស" ដោយ PIN ឬប៊ូតុង។ វិធី PIN មិនមានសុវត្ថិភាព ហើយគួរបិទ។' },
      { term: 'បណ្តាញភ្ញៀវ', meaning: 'Wi-Fi ដាច់ដោយឡែកសម្រាប់អ្នកទស្សនា ដែលទៅដល់អ៊ីនធឺណិត ប៉ុន្តែមិនទៅដល់ឧបករណ៍របស់អ្នក។' },
      { term: 'VLAN', meaning: 'វិធីបំបែកបណ្តាញរូបវន្តមួយ ទៅជាបណ្តាញដាច់ៗដែលមិនអាចនិយាយគ្នាបាន លុះត្រាតែមានការអនុញ្ញាត។' },
      { term: 'UPnP', meaning: 'មុខងារដែលអនុញ្ញាតឱ្យឧបករណ៍បើក ports លើ router ដោយខ្លួនឯង។ ងាយស្រួល ប៉ុន្តែមានហានិភ័យ។' },
      { term: 'Evil twin', meaning: 'Access point ក្លែងក្លាយដែលចម្លងឈ្មោះបណ្តាញពិត ដើម្បីបោកឧបករណ៍ឱ្យភ្ជាប់។' },
    ],
    exercises: [
      {
        title: 'រក router និង Wi-Fi security mode របស់អ្នក',
        goal: 'ដឹងថា router របស់អ្នកនៅឯណា និង Wi-Fi របស់អ្នកប្រើ security mode អ្វី។',
        task: (
          <>
            <p>នៅលើកុំព្យូទ័ររបស់អ្នក ដំណើរការ commands សម្រាប់ប្រព័ន្ធរបស់អ្នក៖</p>
            <pre>
              <code>{FIND_ROUTER}</code>
            </pre>
            <p>
              បើកអាសយដ្ឋាន gateway ក្នុង browser (ឧទាហរណ៍ <code>http://192.168.1.1</code>) ហើយ login
              ចូល router របស់អ្នក។ រក firmware version នៅលើទំព័រ status របស់វា។ ប្រៀបធៀបវាជាមួយ version
              ថ្មីបំផុតលើគេហទំព័ររបស់ក្រុមហ៊ុនផលិត។
            </p>
          </>
        ),
        hint: (
          <p>
            Firmware version ជាធម្មតានៅក្រោម Status, System, About ឬ Administration។ ស្វែងរកលេខម៉ូដែល
            ពិតប្រាកដពីស្លាក router នៅលើគេហទំព័ររបស់ក្រុមហ៊ុនផលិត។
          </p>
        ),
        answer: (
          <>
            <p>ឧទាហរណ៍ output (របស់អ្នកនឹងខុសគ្នា)៖</p>
            <pre>
              <code>{FIND_OUTPUT}</code>
            </pre>
            <p>
              នៅទីនេះបណ្តាញប្រើ WPA2/WPA3 transition ដែលល្អ។ បើអ្នកឃើញ WEP, WPA ឬ TKIP ចូរប្តូរ mode
              ក្នុង router។ បើ firmware ចាស់ជាង version ចុងក្រោយរបស់ក្រុមហ៊ុនផលិត ចូរ update វា។
              បើក្រុមហ៊ុនផលិតលែងរាយ updates សម្រាប់ម៉ូដែលរបស់អ្នក ចូររៀបចំប្តូរវា។
            </p>
          </>
        ),
      },
      {
        title: 'ពិនិត្យ router ផ្ទាល់ខ្លួនរបស់អ្នក',
        goal: 'ឆ្លងកាត់បញ្ជីពង្រឹងលើ router ដែលអ្នកជាម្ចាស់ ហើយជួសជុលអ្វីដែលអ្នកអាចធ្វើបាន។',
        task: (
          <>
            <p>ចម្លងបញ្ជីនេះ ហើយបំពេញវាពីការកំណត់ router របស់អ្នក៖</p>
            <pre>
              <code>{AUDIT_TASK}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            ការកំណត់ខ្លះមានឈ្មោះផ្សេង៖ UPnP អាចនៅក្រោម NAT ឬ Advanced; remote admin អាចហៅថា Remote
            Management, Web Access from WAN ឬ Cloud Management។
          </p>
        ),
        answer: (
          <p>
            គ្រប់ប្រអប់គួរត្រូវបានគូសធីក។ បីយ៉ាងសំខាន់បំផុតគឺ admin password ដែលបានប្តូរ firmware ទាន់សម័យ
            និង remote administration បិទ។ បើ game console ឬ app ឈប់ដំណើរការបន្ទាប់ពីបិទ UPnP
            ចូរបន្ថែម port forward ជាក់លាក់មួយសម្រាប់វា ជំនួសឱ្យការបើក UPnP ឡើងវិញ។ កត់ត្រាកាលបរិច្ឆេទនៃការពិនិត្យ
            ហើយធ្វើវាម្តងទៀតរៀងរាល់ប្រាំមួយខែ។
          </p>
        ),
      },
      {
        title: 'រៀបចំផែនការបណ្តាញសម្រាប់ហាងកាហ្វេតូចមួយ',
        goal: 'រចនាបណ្តាញដាច់ៗសម្រាប់អាជីវកម្មដែលមានបុគ្គលិក ម៉ាស៊ីនទូទាត់កាត កាមេរ៉ា និងអតិថិជន។',
        task: (
          <p>
            ហាងកាហ្វេមួយមានទូរស័ព្ទបុគ្គលិក 4 laptop ការិយាល័យ printer ម៉ាស៊ីនទូទាត់កាត កាមេរ៉ាសុវត្ថិភាពពីរ
            smart TV មួយ speaker តន្ត្រី និងអតិថិជនដែលចង់បាន Wi-Fi។ Router គាំទ្រ VLANs និង SSIDs ច្រើន។
            សរសេរតារាងមួយ៖ ឈ្មោះបណ្តាញ security mode ឧបករណ៍ណាខ្លះភ្ជាប់វា និងអ្វីដែលបណ្តាញនីមួយៗអាចទៅដល់។
          </p>
        ),
        hint: (
          <p>
            បណ្តាញបួនគឺគ្រប់គ្រាន់។ ម៉ាស៊ីនទូទាត់កាតមិនត្រូវចែករំលែកបណ្តាញជាមួយអតិថិជនឡើយ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{CAFE_ANSWER}</code>
            </pre>
            <p>
              បើ router មិនអាចធ្វើ VLANs បានទេ យ៉ាងហោចណាស់ប្រើបណ្តាញភ្ញៀវដែលមានស្រាប់សម្រាប់អតិថិជន
              ហើយរក្សាម៉ាស៊ីនទូទាត់កាតនៅលើខ្សែ។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Router របស់អ្នកផ្តល់ WEP, WPA2-AES, WPA2/WPA3 transition និង WPA3។ អ្នកនៅមាន printer ចាស់មួយដែលគាំទ្រតែ WPA2។ តើអ្នកគួរជ្រើសមួយណា?',
        options: ['WEP ដើម្បីភាពត្រូវគ្នា', 'WPA2/WPA3 transition', 'Open ហើយពឹងលើ HTTPS'],
        correct: 1,
        explanation: 'Transition mode អនុញ្ញាតឱ្យ printer ប្រើ WPA2 ខណៈឧបករណ៍ថ្មីៗប្រើ WPA3។ WEP ខូចហើយ ហើយ Open គ្មានការការពារទេ។',
      },
      {
        question: 'ហេតុអ្វីត្រូវបិទ WPS?',
        options: [
          'វាធ្វើឱ្យ Wi-Fi យឺត',
          'វិធី PIN របស់វាមានកំហុសដែលគេស្គាល់ ដែលអនុញ្ញាតឱ្យនរណាម្នាក់នៅជិតៗយក password មកវិញ',
          'វាប្រើថាមពលច្រើនពេក',
        ],
        correct: 1,
        explanation: 'ភាពខ្សោយ WPS PIN ត្រូវបានគេស្គាល់តាំងពីឆ្នាំ 2011។ មនុស្សតិចណាស់ដែលត្រូវការ WPS។',
      },
      {
        question: 'តើអត្ថប្រយោជន៍ចម្បងនៃការដាក់កាមេរ៉ាឆ្លាតវៃនៅលើបណ្តាញផ្ទាល់ខ្លួនគឺអ្វី?',
        options: [
          'វីដេអូលឿនជាង',
          'បើកាមេរ៉ាត្រូវបាន hack អ្នកវាយប្រហារមិនអាចទៅដល់ laptops របស់អ្នកបានងាយទេ',
          'កាមេរ៉ាត្រូវការថាមពលតិចជាង',
        ],
        correct: 1,
        explanation: 'ការបំបែកបណ្តាញកំណត់ការខូចខាតពីឧបករណ៍ខ្សោយមួយ។',
      },
      {
        question: 'ក្រុមហ៊ុនផលិតបានឈប់ចេញ firmware សម្រាប់ router របស់អ្នកកាលពីបីឆ្នាំមុន។ តើអ្នកគួរធ្វើអ្វី?',
        options: ['គ្មានអ្វីទេ បើវានៅដំណើរការ', 'ប្តូរវា', 'បិទ Wi-Fi password'],
        correct: 1,
        explanation: 'កំហុសសុវត្ថិភាពថ្មីៗនឹងមិនដែលត្រូវបានជួសជុលទេ ហើយ routers ចាស់គឺជាគោលដៅដែល botnets ចូលចិត្ត។',
      },
      {
        question: 'នៅហាងកាហ្វេ អ្នកឃើញ "Cafe Free WiFi" និង "Cafe_Free_WiFi"។ តើអ្នកធ្វើអ្វី?',
        options: [
          'ភ្ជាប់មួយដែលមានសញ្ញាខ្លាំងជាង',
          'សួរបុគ្គលិកពីឈ្មោះពិតប្រាកដ ឬប្រើ hotspot ទូរស័ព្ទរបស់អ្នក',
          'ភ្ជាប់ទាំងពីរដើម្បីប្រៀបធៀប',
        ],
        correct: 1,
        explanation: 'ឈ្មោះស្រដៀងគ្នាពីរអាចមានន័យថាមាន evil twin។ ពិនិត្យជាមួយបុគ្គលិកមុនពេលភ្ជាប់។',
      },
    ],
  },
}
