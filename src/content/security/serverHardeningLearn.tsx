import type { LocalizedLearn } from './learnTypes'

const SSH_LAB = `# A throwaway Ubuntu container on your own machine
docker run --rm -it --name ssh-lab ubuntu:24.04 bash

# Inside the container
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y openssh-server
ssh-keygen -A          # make host keys if they are missing
mkdir -p /run/sshd

# The settings sshd would really use
sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication|kbdinteractiveauthentication|pubkeyauthentication|allowusers)'`

const SSH_ANSWER = `cat > /etc/ssh/sshd_config.d/10-hardening.conf <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowUsers deploy
EOF

sshd -t && echo "config OK"
sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication|kbdinteractiveauthentication|pubkeyauthentication|allowusers)'

# Expected:
# permitrootlogin no
# pubkeyauthentication yes
# passwordauthentication no
# kbdinteractiveauthentication no
# allowusers deploy`

const UFW_LAB = `# On your own computer: create a practice VM with Multipass
multipass launch --name lab 24.04
multipass shell lab

# Inside the VM
sudo ss -tulpn                    # what is listening right now?
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw enable
sudo ufw status verbose`

const SYSTEMD_LAB = `# Inside the same VM
sudo tee /etc/systemd/system/demo.service >/dev/null <<'EOF'
[Unit]
Description=Demo web server

[Service]
ExecStart=/usr/bin/python3 -m http.server 8000

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl start demo
curl -s localhost:8000 | head -3
systemd-analyze security demo.service | tail -1`

const SYSTEMD_ANSWER = `[Service]
ExecStart=/usr/bin/python3 -m http.server 8000
DynamicUser=yes
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictAddressFamilies=AF_INET AF_INET6
CapabilityBoundingSet=`

const SYSTEMD_RELOAD = `sudo systemctl daemon-reload
sudo systemctl restart demo
curl -s localhost:8000 | head -3     # still works
systemd-analyze security demo.service | tail -1

# Clean up when finished (on your computer)
multipass delete --purge lab`

export const serverHardeningLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 12,
      level: 'intermediate',
      points: [
        'What to do in the first hour after you get a new Linux server.',
        'How to lock SSH down to keys only, without locking yourself out.',
        'How to set up a firewall, automatic updates and Fail2Ban.',
        'How to run services with as few rights as possible.',
        'Why logs, tested backups and safe container settings matter.',
      ],
    },
    terms: [
      { term: 'Hardening', meaning: 'Removing and locking down everything a server does not need, so there is less to attack.' },
      { term: 'SSH key', meaning: 'A key pair used to log in instead of a password. The private half never leaves your computer.' },
      { term: 'sudo', meaning: 'Runs one command as root, so you do not need to log in as root.' },
      { term: 'Firewall', meaning: 'Rules that decide which network connections may reach the server.' },
      { term: 'Fail2Ban', meaning: 'A tool that reads logs and blocks IP addresses that fail to log in too many times.' },
      { term: 'Least privilege', meaning: 'Every user and service gets only the rights it needs, and nothing more.' },
      { term: '3-2-1 backup', meaning: 'Three copies of your data, on two kinds of storage, with one copy off-site.' },
    ],
    exercises: [
      {
        title: 'Harden sshd in a throwaway container',
        goal: 'Write an SSH hardening drop-in and prove it works with sshd -T.',
        task: (
          <>
            <p>Start a practice container and look at the current settings:</p>
            <pre>
              <code>{SSH_LAB}</code>
            </pre>
            <p>
              Now create <code>/etc/ssh/sshd_config.d/10-hardening.conf</code>{' '}
              that turns off root login and passwords and only lets the user{' '}
              <code>deploy</code> in. Check it with <code>sshd -t</code> and{' '}
              <code>sshd -T</code>.
            </p>
          </>
        ),
        hint: (
          <p>
            For each setting, the first value sshd reads wins. Files in{' '}
            <code>sshd_config.d</code> are read before the rest of the main
            file, in name order, so <code>10-</code> beats{' '}
            <code>50-cloud-init.conf</code>.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SSH_ANSWER}</code>
            </pre>
            <p>
              On a real server, keep a second SSH session open, run{' '}
              <code>sshd -t</code>, reload with{' '}
              <code>sudo systemctl reload ssh</code>, and test a new login before
              you close anything.
            </p>
          </>
        ),
      },
      {
        title: 'Turn on a firewall without locking yourself out',
        goal: 'Practise the safe order of ufw commands on a VM you own.',
        task: (
          <>
            <p>
              You need <code>multipass</code> (free, for macOS, Windows and
              Linux). It makes a small Ubuntu VM:
            </p>
            <pre>
              <code>{UFW_LAB}</code>
            </pre>
            <p>
              Answer: which ports were listening, and why must{' '}
              <code>ufw allow OpenSSH</code> come before{' '}
              <code>ufw enable</code>?
            </p>
          </>
        ),
        hint: <p>How does <code>multipass shell</code> connect to the VM?</p>,
        answer: (
          <>
            <p>
              On a fresh VM you usually see only SSH on port 22 and{' '}
              <code>systemd-resolved</code> on 127.0.0.53, which is local only.
            </p>
            <p>
              <code>multipass shell</code> uses SSH. With{' '}
              <code>deny incoming</code> on and no SSH rule, enabling ufw would
              cut off the next login. On a cloud server that can mean losing
              access completely.
            </p>
          </>
        ),
      },
      {
        title: 'Sandbox a service with systemd',
        goal: 'Measure how exposed a service is, then lock it down.',
        task: (
          <>
            <p>In the same VM, create a tiny web service and score it:</p>
            <pre>
              <code>{SYSTEMD_LAB}</code>
            </pre>
            <p>
              Add sandboxing options from section 7 to the{' '}
              <code>[Service]</code> block, restart it, and score it again. The
              service must still answer on port 8000.
            </p>
          </>
        ),
        hint: (
          <p>
            <code>DynamicUser=yes</code> runs the service as a temporary user
            with no login, which also turns on several other protections.
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SYSTEMD_ANSWER}</code>
            </pre>
            <pre>
              <code>{SYSTEMD_RELOAD}</code>
            </pre>
            <p>
              The score starts near 9.6 (UNSAFE) and drops sharply. The service
              still serves files, but it can no longer write to the system, read
              home folders or gain new rights.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'What should you run before reloading sshd after a config change?',
        options: ['sshd -t', 'ssh-keygen -A', 'systemctl stop ssh'],
        correct: 0,
        explanation: 'sshd -t checks the config for errors. Reloading a broken config can stop new logins.',
      },
      {
        question: 'Why keep a second SSH session open while changing SSH or firewall settings?',
        options: [
          'It makes the change apply faster',
          'If the change locks you out, you can still fix it',
          'sshd needs two sessions to reload',
        ],
        correct: 1,
        explanation: 'Existing sessions usually survive a reload. The open one is your way back if new logins fail.',
      },
      {
        question: 'You publish a Docker container with -p 5432:5432 and ufw denies incoming traffic. Is the port reachable from the internet?',
        options: [
          'No, ufw blocks it',
          'Yes, Docker adds its own rules that bypass ufw',
          'Only over IPv6',
        ],
        correct: 1,
        explanation: 'Docker writes iptables rules ahead of ufw. Bind to 127.0.0.1:5432:5432 if the port should stay local.',
      },
      {
        question: 'What does Fail2Ban do?',
        options: [
          'Encrypts the auth log',
          'Blocks IPs that fail to log in too often',
          'Installs security updates',
        ],
        correct: 1,
        explanation: 'It watches logs for repeated failures and adds a temporary firewall block. It reduces noise but does not replace keys-only SSH.',
      },
      {
        question: 'When is a backup proven to work?',
        options: [
          'When the backup job reports success',
          'When you have restored from it and checked the data',
          'When it is stored in the cloud',
        ],
        correct: 1,
        explanation: 'Only a test restore shows the backup is complete and usable. Many teams find out too late that theirs was not.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 12,
      level: 'intermediate',
      points: [
        'អ្វីដែលត្រូវធ្វើក្នុងម៉ោងដំបូងបន្ទាប់ពីអ្នកទទួលបាន Linux server ថ្មី។',
        'របៀបចាក់សោ SSH ឱ្យប្រើតែ keys ដោយមិនចាក់សោខ្លួនឯងនៅខាងក្រៅ។',
        'របៀបរៀបចំ firewall, ការ update ស្វ័យប្រវត្តិ និង Fail2Ban។',
        'របៀបដំណើរការ services ជាមួយសិទ្ធិតិចបំផុតតាមដែលអាចធ្វើបាន។',
        'ហេតុអ្វី logs, backups ដែលបានតេស្ត និងការកំណត់ container ដែលមានសុវត្ថិភាពសំខាន់។',
      ],
    },
    terms: [
      { term: 'Hardening', meaning: 'ការដកចេញ និងចាក់សោអ្វីៗទាំងអស់ដែល server មិនត្រូវការ ដូច្នេះមានរបស់តិចជាងមុនសម្រាប់វាយប្រហារ។' },
      { term: 'SSH key', meaning: 'គូ key ដែលប្រើដើម្បី login ជំនួស password។ ពាក់កណ្តាលឯកជនមិនដែលចាកចេញពីកុំព្យូទ័ររបស់អ្នកទេ។' },
      { term: 'sudo', meaning: 'ដំណើរការ command មួយជា root ដូច្នេះអ្នកមិនចាំបាច់ login ជា root ទេ។' },
      { term: 'Firewall', meaning: 'ច្បាប់ដែលសម្រេចថាការតភ្ជាប់បណ្តាញណាខ្លះអាចទៅដល់ server បាន។' },
      { term: 'Fail2Ban', meaning: 'ឧបករណ៍ដែលអាន logs ហើយរារាំង IP addresses ដែល login បរាជ័យច្រើនដងពេក។' },
      { term: 'Least privilege', meaning: 'អ្នកប្រើ និង service នីមួយៗទទួលបានតែសិទ្ធិដែលវាត្រូវការប៉ុណ្ណោះ គ្មានលើសនេះទេ។' },
      { term: '3-2-1 backup', meaning: 'ច្បាប់ចម្លងទិន្នន័យបី លើប្រភេទឧបករណ៍ផ្ទុកពីរ ដោយមានច្បាប់ចម្លងមួយនៅទីតាំងផ្សេង។' },
    ],
    exercises: [
      {
        title: 'ពង្រឹង sshd ក្នុង container សម្រាប់បោះចោល',
        goal: 'សរសេរ drop-in ពង្រឹង SSH ហើយបញ្ជាក់ថាវាដំណើរការដោយ sshd -T។',
        task: (
          <>
            <p>ចាប់ផ្តើម container សម្រាប់ហ្វឹកហាត់ ហើយមើលការកំណត់បច្ចុប្បន្ន៖</p>
            <pre>
              <code>{SSH_LAB}</code>
            </pre>
            <p>
              ឥឡូវបង្កើត <code>/etc/ssh/sshd_config.d/10-hardening.conf</code>{' '}
              ដែលបិទការ login ជា root និង passwords ហើយអនុញ្ញាតតែអ្នកប្រើ{' '}
              <code>deploy</code> ចូល។ ពិនិត្យវាដោយ <code>sshd -t</code> និង{' '}
              <code>sshd -T</code>។
            </p>
          </>
        ),
        hint: (
          <p>
            សម្រាប់ការកំណត់នីមួយៗ តម្លៃដំបូងដែល sshd អានគឺឈ្នះ។ Files ក្នុង{' '}
            <code>sshd_config.d</code> ត្រូវបានអានមុនផ្នែកដែលនៅសល់នៃ file មេ
            តាមលំដាប់ឈ្មោះ ដូច្នេះ <code>10-</code> ឈ្នះ{' '}
            <code>50-cloud-init.conf</code>។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SSH_ANSWER}</code>
            </pre>
            <p>
              លើ server ពិតប្រាកដ ត្រូវបើក SSH session ទីពីរទុក ដំណើរការ{' '}
              <code>sshd -t</code> reload ដោយ{' '}
              <code>sudo systemctl reload ssh</code> ហើយតេស្ត login ថ្មីមួយ
              មុនពេលអ្នកបិទអ្វីមួយ។
            </p>
          </>
        ),
      },
      {
        title: 'បើក firewall ដោយមិនចាក់សោខ្លួនឯងនៅខាងក្រៅ',
        goal: 'ហ្វឹកហាត់លំដាប់ commands ufw ដែលមានសុវត្ថិភាពលើ VM ដែលអ្នកជាម្ចាស់។',
        task: (
          <>
            <p>
              អ្នកត្រូវការ <code>multipass</code> (ឥតគិតថ្លៃ សម្រាប់ macOS, Windows និង
              Linux)។ វាបង្កើត Ubuntu VM តូចមួយ៖
            </p>
            <pre>
              <code>{UFW_LAB}</code>
            </pre>
            <p>
              ឆ្លើយ៖ តើ ports ណាខ្លះកំពុង listen ហើយហេតុអ្វី{' '}
              <code>ufw allow OpenSSH</code> ត្រូវតែមកមុន{' '}
              <code>ufw enable</code>?
            </p>
          </>
        ),
        hint: <p>តើ <code>multipass shell</code> តភ្ជាប់ទៅ VM ដោយរបៀបណា?</p>,
        answer: (
          <>
            <p>
              លើ VM ថ្មី ជាធម្មតាអ្នកឃើញតែ SSH លើ port 22 និង{' '}
              <code>systemd-resolved</code> លើ 127.0.0.53 ដែលជា local ប៉ុណ្ណោះ។
            </p>
            <p>
              <code>multipass shell</code> ប្រើ SSH។ បើ{' '}
              <code>deny incoming</code> បើក ហើយគ្មានច្បាប់ SSH ការបើក ufw
              នឹងកាត់ផ្តាច់ការ login លើកក្រោយ។ លើ cloud server
              នោះអាចមានន័យថាបាត់បង់ការចូលប្រើទាំងស្រុង។
            </p>
          </>
        ),
      },
      {
        title: 'ដាក់ service ក្នុង sandbox ដោយ systemd',
        goal: 'វាស់ថា service មួយបើកចំហប៉ុណ្ណា រួចចាក់សោវា។',
        task: (
          <>
            <p>ក្នុង VM ដដែល បង្កើត web service តូចមួយ ហើយដាក់ពិន្ទុវា៖</p>
            <pre>
              <code>{SYSTEMD_LAB}</code>
            </pre>
            <p>
              បន្ថែមជម្រើស sandboxing ពីផ្នែកទី 7 ទៅក្នុង block{' '}
              <code>[Service]</code> restart វា ហើយដាក់ពិន្ទុវាម្តងទៀត។
              Service ត្រូវតែនៅតែឆ្លើយតបលើ port 8000។
            </p>
          </>
        ),
        hint: (
          <p>
            <code>DynamicUser=yes</code> ដំណើរការ service ជាអ្នកប្រើបណ្តោះអាសន្ន
            ដែលគ្មានការ login ហើយវាក៏បើកការការពារផ្សេងទៀតជាច្រើនផងដែរ។
          </p>
        ),
        answer: (
          <>
            <pre>
              <code>{SYSTEMD_ANSWER}</code>
            </pre>
            <pre>
              <code>{SYSTEMD_RELOAD}</code>
            </pre>
            <p>
              ពិន្ទុចាប់ផ្តើមជិត 9.6 (UNSAFE) ហើយធ្លាក់ចុះយ៉ាងខ្លាំង។ Service
              នៅតែផ្តល់ files ប៉ុន្តែវាលែងអាចសរសេរទៅប្រព័ន្ធ អាន home folders
              ឬទទួលសិទ្ធិថ្មីបានទៀតហើយ។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើអ្នកគួរដំណើរការអ្វីមុនពេល reload sshd បន្ទាប់ពីផ្លាស់ប្តូរ config?',
        options: ['sshd -t', 'ssh-keygen -A', 'systemctl stop ssh'],
        correct: 0,
        explanation: 'sshd -t ពិនិត្យ config រកកំហុស។ ការ reload config ដែលខូចអាចបញ្ឈប់ការ login ថ្មីៗ។',
      },
      {
        question: 'ហេតុអ្វីត្រូវបើក SSH session ទីពីរទុក ពេលកំពុងផ្លាស់ប្តូរការកំណត់ SSH ឬ firewall?',
        options: [
          'វាធ្វើឱ្យការផ្លាស់ប្តូរអនុវត្តលឿនជាងមុន',
          'បើការផ្លាស់ប្តូរចាក់សោអ្នកនៅខាងក្រៅ អ្នកនៅតែអាចជួសជុលវាបាន',
          'sshd ត្រូវការ sessions ពីរដើម្បី reload',
        ],
        correct: 1,
        explanation: 'Sessions ដែលមានស្រាប់ជាធម្មតារស់រានពីការ reload។ Session ដែលបើកទុកជាផ្លូវត្រឡប់របស់អ្នក បើការ login ថ្មីបរាជ័យ។',
      },
      {
        question: 'អ្នក publish Docker container ដោយ -p 5432:5432 ហើយ ufw បដិសេធចរាចរណ៍ចូល។ តើ port នោះអាចចូលដល់ពីអ៊ីនធឺណិតបានឬទេ?',
        options: [
          'ទេ ufw រារាំងវា',
          'បាទ/ចាស Docker បន្ថែមច្បាប់ផ្ទាល់ខ្លួនដែលរំលង ufw',
          'តែតាម IPv6 ប៉ុណ្ណោះ',
        ],
        correct: 1,
        explanation: 'Docker សរសេរច្បាប់ iptables នៅមុខ ufw។ Bind ទៅ 127.0.0.1:5432:5432 បើ port នោះគួរនៅតែ local។',
      },
      {
        question: 'តើ Fail2Ban ធ្វើអ្វី?',
        options: [
          'អ៊ិនគ្រីប auth log',
          'រារាំង IPs ដែល login បរាជ័យញឹកញាប់ពេក',
          'ដំឡើង security updates',
        ],
        correct: 1,
        explanation: 'វាមើល logs រកការបរាជ័យដដែលៗ ហើយបន្ថែមការរារាំង firewall បណ្តោះអាសន្ន។ វាកាត់បន្ថយសំឡេងរំខាន ប៉ុន្តែមិនជំនួស SSH ដែលប្រើតែ keys ទេ។',
      },
      {
        question: 'តើនៅពេលណាដែល backup ត្រូវបានបញ្ជាក់ថាដំណើរការ?',
        options: [
          'នៅពេល backup job រាយការណ៍ថាជោគជ័យ',
          'នៅពេលអ្នកបាន restore ពីវា ហើយពិនិត្យទិន្នន័យរួច',
          'នៅពេលវាត្រូវបានរក្សាទុកក្នុង cloud',
        ],
        correct: 1,
        explanation: 'មានតែការ restore សាកល្បងទេដែលបង្ហាញថា backup ពេញលេញ និងអាចប្រើបាន។ ក្រុមជាច្រើនដឹងយឺតពេកថា backup របស់ពួកគេមិនដំណើរការ។',
      },
    ],
  },
}
