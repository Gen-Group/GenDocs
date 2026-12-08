import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { serverHardeningLearn as learn } from './serverHardeningLearn'

const UPDATE_FIRST = `sudo apt update
sudo apt full-upgrade -y
# If /var/run/reboot-required exists, a kernel or core library was updated
[ -f /var/run/reboot-required ] && sudo reboot`

const ADD_USER = `# As root, create your own account and give it sudo rights
adduser deploy
usermod -aG sudo deploy

# Copy root's authorized keys so you can log in as deploy with the same key
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy

# In a NEW terminal, check that this works before going further
ssh deploy@your-server
sudo -v`

const KEYGEN = `# On your own computer, not on the server
ssh-keygen -t ed25519 -C "you@laptop"

# Copy the public key to the server
ssh-copy-id -i ~/.ssh/id_ed25519.pub deploy@your-server`

const SSHD_DROPIN = `# /etc/ssh/sshd_config.d/10-hardening.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
PermitEmptyPasswords no
X11Forwarding no
MaxAuthTries 3
LoginGraceTime 30
AllowUsers deploy`

const SSHD_RELOAD = `# Check the syntax and print the settings sshd will actually use
sudo sshd -t
sudo sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|kbdinteractive|allowusers'

# Apply. Debian calls the service ssh; reload keeps open sessions alive
sudo systemctl reload ssh`

const SSHD_INCLUDE = `$ grep -n Include /etc/ssh/sshd_config
12:Include /etc/ssh/sshd_config.d/*.conf`

const SSH_SOCKET = `# Ubuntu 22.10 and later start sshd from ssh.socket.
# The listening port comes from the socket unit, not from Port in sshd_config.
sudo systemctl edit ssh.socket

# In the editor, add:
[Socket]
ListenStream=
ListenStream=2222

# Then:
sudo systemctl daemon-reload
sudo systemctl restart ssh.socket
ss -tlnp | grep 2222`

const UFW = `sudo apt install ufw
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH BEFORE enabling, or you lock yourself out
sudo ufw allow OpenSSH          # or: sudo ufw limit 2222/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

sudo ufw enable
sudo ufw status verbose`

const DOCKER_PORTS = `# docker run -p 8080:80 publishes on ALL interfaces and
# Docker's own iptables rules skip ufw. Bind to localhost instead
# and put nginx (allowed by ufw) in front:
docker run -d -p 127.0.0.1:8080:80 my-app

# docker-compose.yml
services:
  app:
    ports:
      - "127.0.0.1:8080:80"`

const UNATTENDED = `sudo apt install unattended-upgrades
sudo dpkg-reconfigure --priority=low unattended-upgrades

# Check what it would do, without changing anything
sudo unattended-upgrade --dry-run --debug`

const UNATTENDED_CONF = `// /etc/apt/apt.conf.d/52unattended-upgrades-local
// Reboot automatically when an update needs it, at a quiet hour
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-Time "04:00";
Unattended-Upgrade::Remove-Unused-Dependencies "true";`

const FAIL2BAN = `sudo apt install fail2ban

# Never edit jail.conf; it is replaced on upgrade. Use jail.local:
# /etc/fail2ban/jail.local
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 5
# Never ban yourself: your office or VPN address
ignoreip = 127.0.0.1/8 ::1 203.0.113.10
backend  = systemd

[sshd]
enabled = true
port    = ssh`

const FAIL2BAN_CHECK = `sudo systemctl enable --now fail2ban
sudo fail2ban-client status sshd

# Unban an address you banned by mistake
sudo fail2ban-client set sshd unbanip 198.51.100.7`

const SERVICE_USER = `# A system account with no login shell and no home directory login
sudo useradd --system --no-create-home --shell /usr/sbin/nologin bookstore
sudo mkdir -p /opt/bookstore /var/lib/bookstore
sudo chown -R root:root /opt/bookstore            # code: read-only for the app
sudo chown -R bookstore:bookstore /var/lib/bookstore   # data: writable`

const SYSTEMD_UNIT = `# /etc/systemd/system/bookstore.service
[Unit]
Description=Bookstore API
After=network-online.target
Wants=network-online.target

[Service]
User=bookstore
Group=bookstore
ExecStart=/opt/bookstore/bin/server
Restart=on-failure

# Sandboxing
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
PrivateDevices=true
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectControlGroups=true
RestrictSUIDSGID=true
ReadWritePaths=/var/lib/bookstore

[Install]
WantedBy=multi-user.target`

const SYSTEMD_ANALYZE = `sudo systemctl daemon-reload
sudo systemctl restart bookstore
systemd-analyze security bookstore.service

# Lists each setting with a score; lower overall exposure is better.
# Run it on every service to see which ones run unsandboxed.`

const PORTS = `# Every listening TCP and UDP socket, with the owning process
sudo ss -tulpn

# Services enabled at boot
systemctl list-unit-files --type=service --state=enabled

# Stop and disable something you do not need, for example
sudo systemctl disable --now cups.service
sudo apt purge cups`

const LOGS = `# SSH logins, sudo use and authentication failures
sudo journalctl -u ssh --since "1 hour ago"
sudo journalctl _COMM=sudo --since today
sudo grep -E "Failed password|Invalid user" /var/log/auth.log | tail

# Who logged in recently, and failed attempts
last -a | head
sudo lastb -a | head

# Keep the journal across reboots (on by default on most systems)
sudo mkdir -p /var/log/journal
sudo systemctl restart systemd-journald`

const AUDITD = `sudo apt install auditd
# Record every change to the sudoers configuration
echo '-w /etc/sudoers -p wa -k sudoers
-w /etc/sudoers.d/ -p wa -k sudoers' | sudo tee /etc/audit/rules.d/sudoers.rules
sudo augenrules --load
sudo ausearch -k sudoers`

const RESTORE_TEST = `# A backup you have never restored is a hope, not a backup.
# Monthly: restore to a scratch machine and check it works.
restic -r s3:s3.amazonaws.com/my-backups snapshots
restic -r s3:s3.amazonaws.com/my-backups restore latest --target /tmp/restore-test
diff -r /tmp/restore-test/var/lib/bookstore /var/lib/bookstore | head`

const DOCKERFILE = `FROM node:22-slim
WORKDIR /app
COPY --chown=node:node . .
RUN npm ci --omit=dev
# The official image ships a non-root "node" user
USER node
CMD ["node", "server.js"]`

const DOCKER_RUN = `docker run -d \\
  --read-only \\
  --tmpfs /tmp \\
  --cap-drop ALL \\
  --security-opt no-new-privileges:true \\
  --user 1000:1000 \\
  -p 127.0.0.1:3000:3000 \\
  my-app`

const references = [
  { href: 'https://ubuntu.com/server/docs', en: 'Ubuntu Server documentation', km: 'ឯកសារ Ubuntu Server' },
  { href: 'https://www.debian.org/security/', en: 'Debian security information', km: 'ព័ត៌មានសុវត្ថិភាព Debian' },
  { href: 'https://man.openbsd.org/sshd_config', en: 'sshd_config(5) manual', km: 'សៀវភៅណែនាំ sshd_config(5)' },
  { href: 'https://man.openbsd.org/ssh-keygen', en: 'ssh-keygen(1) manual', km: 'សៀវភៅណែនាំ ssh-keygen(1)' },
  { href: 'https://help.ubuntu.com/community/UFW', en: 'Ubuntu community: UFW', km: 'សហគមន៍ Ubuntu: UFW' },
  { href: 'https://docs.docker.com/engine/network/packet-filtering-firewalls/', en: 'Docker: packet filtering and firewalls', km: 'Docker: packet filtering និង firewalls' },
  { href: 'https://wiki.debian.org/UnattendedUpgrades', en: 'Debian wiki: UnattendedUpgrades', km: 'Debian wiki: UnattendedUpgrades' },
  { href: 'https://github.com/fail2ban/fail2ban', en: 'Fail2Ban project', km: 'គម្រោង Fail2Ban' },
  { href: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html', en: 'systemd.exec(5): sandboxing options', km: 'systemd.exec(5): ជម្រើស sandboxing' },
  { href: 'https://www.freedesktop.org/software/systemd/man/latest/systemd-analyze.html', en: 'systemd-analyze(1)', km: 'systemd-analyze(1)' },
  { href: 'https://man7.org/linux/man-pages/man8/ss.8.html', en: 'ss(8) manual', km: 'សៀវភៅណែនាំ ss(8)' },
  { href: 'https://man7.org/linux/man-pages/man8/auditd.8.html', en: 'auditd(8) manual', km: 'សៀវភៅណែនាំ auditd(8)' },
  { href: 'https://restic.readthedocs.io/en/stable/', en: 'restic documentation', km: 'ឯកសារ restic' },
  { href: 'https://docs.docker.com/engine/security/', en: 'Docker Engine security', km: 'សុវត្ថិភាព Docker Engine' },
  { href: 'https://www.cisecurity.org/cis-benchmarks', en: 'CIS Benchmarks', km: 'CIS Benchmarks' },
]

export const serverHardeningDoc: Doc = {
  id: 'doc-security-server-hardening',
  slug: 'security-server-hardening',
  title: {
    en: 'Linux Server Hardening',
    km: 'ការពង្រឹងសុវត្ថិភាព Linux Server',
  },
  categoryId: 'security-essentials',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A new server on the internet is scanned within minutes, and bots
          start guessing SSH passwords right away. This page takes a fresh
          Ubuntu or Debian server through the settings that stop the common
          attacks: key-only SSH, a firewall, automatic security updates,
          banning repeated failures, running services with the least
          privilege, watching the logs and keeping backups you have tested.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Several steps below can lock you out of your own server. Before you
          change SSH or the firewall, keep a second SSH session open and test
          the change from a <strong>new</strong> terminal. Only close the old
          session once the new one works. Know where your provider&apos;s
          web console is, so you can get back in if it goes wrong.
        </div>

        <h2>1. The first hour</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Step</th>
                <th>Why</th>
                <th>Section</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Install all updates</td><td>Images are often weeks old and missing security fixes</td><td>1</td></tr>
              <tr><td>Create a sudo user</td><td>Stop working as root</td><td>2</td></tr>
              <tr><td>Key-only SSH, no root login</td><td>Ends password guessing</td><td>3</td></tr>
              <tr><td>Firewall: deny incoming by default</td><td>Only the ports you mean to expose are reachable</td><td>4</td></tr>
              <tr><td>Automatic security updates</td><td>Fixes arrive without you remembering</td><td>5</td></tr>
              <tr><td>Fail2Ban</td><td>Bans addresses that keep failing</td><td>6</td></tr>
              <tr><td>Service users and sandboxing</td><td>A hacked app cannot take the whole machine</td><td>7</td></tr>
              <tr><td>Remove unused services</td><td>Less to attack</td><td>8</td></tr>
              <tr><td>Logs and backups</td><td>Notice problems and recover from them</td><td>9, 10</td></tr>
            </tbody>
          </table>
        </div>
        <p>Start by bringing the system up to date:</p>
        <pre>
          <code>{UPDATE_FIRST}</code>
        </pre>

        <h2>2. A non-root user with sudo</h2>
        <p>
          Root can do anything without being asked, so a typo or a stolen
          session as root is a disaster. Work as a normal user and use{' '}
          <code>sudo</code> for the commands that need it; each use is logged.
        </p>
        <pre>
          <code>{ADD_USER}</code>
        </pre>

        <h2>3. SSH: keys only, no root</h2>
        <p>
          Passwords can be guessed; an ed25519 key cannot in practice. Create a
          key on your own computer, protect it with a passphrase, and copy the
          public half to the server:
        </p>
        <pre>
          <code>{KEYGEN}</code>
        </pre>
        <p>
          Put your settings in a drop-in file instead of editing{' '}
          <code>/etc/ssh/sshd_config</code>, so package upgrades never conflict
          with your changes. Current Ubuntu and Debian include the drop-in
          directory at the top of the main file; check that the line exists:
        </p>
        <pre>
          <code>{SSHD_INCLUDE}</code>
        </pre>
        <pre>
          <code>{SSHD_DROPIN}</code>
        </pre>
        <p>
          For each setting, sshd uses the <strong>first</strong> value it
          reads. Files in <code>sshd_config.d</code> are read in name order,
          and cloud images sometimes ship their own file, such as{' '}
          <code>50-cloud-init.conf</code>, that sets{' '}
          <code>PasswordAuthentication yes</code>. Starting your file name with
          a low number like <code>10-</code> makes it win. Always test before
          reloading, and look at the effective values with <code>sshd -T</code>:
        </p>
        <pre>
          <code>{SSHD_RELOAD}</code>
        </pre>
        <div className="doc__note">
          Keep your current session open. From a new terminal, run{' '}
          <code>ssh deploy@your-server</code>. If it fails, fix the file from
          the old session. Also confirm that <code>ssh root@your-server</code>{' '}
          is now refused.
        </div>
        <p>
          Moving SSH off port 22 does not make it more secure, but it does cut
          the noise from bots in your logs. On Ubuntu 22.10 and later, sshd is
          started by <code>ssh.socket</code>, and the port is set in the socket
          unit; a <code>Port</code> line in <code>sshd_config</code> alone does
          not change it. Open the new port in the firewall first (section 4).
        </p>
        <pre>
          <code>{SSH_SOCKET}</code>
        </pre>

        <h2>4. A firewall with ufw</h2>
        <p>
          Deny everything incoming, then allow only what you serve. Add the SSH
          rule before you enable the firewall.
        </p>
        <pre>
          <code>{UFW}</code>
        </pre>
        <p>
          <code>ufw limit</code> allows a port but denies an address that opens
          six or more connections within 30 seconds, a simple brake on
          password guessing.
        </p>
        <div className="doc__note">
          Docker writes its own iptables rules, and ports published with{' '}
          <code>-p</code> are reachable from the internet even when ufw says
          they are blocked. Publish container ports on{' '}
          <code>127.0.0.1</code> and expose them through a reverse proxy, or
          use your cloud provider&apos;s firewall in front of the server.
        </div>
        <pre>
          <code>{DOCKER_PORTS}</code>
        </pre>

        <h2>5. Automatic security updates</h2>
        <p>
          Most break-ins use flaws that already have a fix. On Ubuntu,{' '}
          <code>unattended-upgrades</code> is installed and installs security
          updates daily by default; on Debian, install and turn it on:
        </p>
        <pre>
          <code>{UNATTENDED}</code>
        </pre>
        <p>
          Kernel and core library updates only take effect after a reboot.
          Either reboot on a schedule or let unattended-upgrades do it at a
          quiet time:
        </p>
        <pre>
          <code>{UNATTENDED_CONF}</code>
        </pre>

        <h2>6. Fail2Ban</h2>
        <p>
          Fail2Ban reads the logs and bans addresses that fail too often. With
          key-only SSH, guessing cannot succeed anyway, but bans keep the logs
          readable and slow down scanners. Configure it in{' '}
          <code>jail.local</code>:
        </p>
        <pre>
          <code>{FAIL2BAN}</code>
        </pre>
        <pre>
          <code>{FAIL2BAN_CHECK}</code>
        </pre>

        <h2>7. Least privilege for services</h2>
        <p>
          Run each application as its own system user that owns only the files
          it must write. If the application is compromised, the attacker gets
          that user, not root.
        </p>
        <pre>
          <code>{SERVICE_USER}</code>
        </pre>
        <p>
          systemd can sandbox a service further: block privilege gain, mount
          the system read-only, hide home directories and give it a private{' '}
          <code>/tmp</code>.
        </p>
        <pre>
          <code>{SYSTEMD_UNIT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Option</th>
                <th>Effect</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>NoNewPrivileges=true</code></td><td>The process and its children can never gain privileges, for example through setuid programs</td></tr>
              <tr><td><code>ProtectSystem=strict</code></td><td>The whole file system is read-only except paths in <code>ReadWritePaths</code></td></tr>
              <tr><td><code>ProtectHome=true</code></td><td><code>/home</code>, <code>/root</code> and <code>/run/user</code> look empty</td></tr>
              <tr><td><code>PrivateTmp=true</code></td><td>A private <code>/tmp</code> that other services cannot see</td></tr>
              <tr><td><code>PrivateDevices=true</code></td><td>No access to physical devices</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Add options one at a time and restart: if the service fails, the
          journal shows which file it could not reach. Then score it:
        </p>
        <pre>
          <code>{SYSTEMD_ANALYZE}</code>
        </pre>

        <h2>8. Close what you do not use</h2>
        <p>
          Every listening port is something to attack. List them, and for each
          ask what it is and whether it must be reachable from outside.
          Databases and caches such as PostgreSQL and Redis should listen on{' '}
          <code>127.0.0.1</code> or a private network, never on{' '}
          <code>0.0.0.0</code>.
        </p>
        <pre>
          <code>{PORTS}</code>
        </pre>

        <h2>9. Logs and auditing</h2>
        <p>
          Hardening is not finished once it is set up: check who logged in and
          what failed. On systems that use only the journal,{' '}
          <code>/var/log/auth.log</code> may not exist; use{' '}
          <code>journalctl</code> instead.
        </p>
        <pre>
          <code>{LOGS}</code>
        </pre>
        <p>
          For a record of who changed sensitive files, use{' '}
          <code>auditd</code>. Logs kept only on the server can be wiped by an
          intruder, so ship them to a separate log service as well.
        </p>
        <pre>
          <code>{AUDITD}</code>
        </pre>

        <h2>10. Backups you have tested</h2>
        <p>
          Follow the 3-2-1 rule: <strong>3</strong> copies of the data, on{' '}
          <strong>2</strong> different kinds of storage, with <strong>1</strong>{' '}
          copy off-site. Keep at least one copy that the server itself cannot
          delete, such as object storage with versioning or object lock, so
          ransomware on the server cannot destroy the backups too.
        </p>
        <pre>
          <code>{RESTORE_TEST}</code>
        </pre>

        <h2>11. Containers</h2>
        <p>
          A container is not a security boundary by default: a process running
          as root in it is root on the kernel it shares with the host. Run as a
          non-root user, make the file system read-only, and drop Linux
          capabilities you do not need.
        </p>
        <pre>
          <code>{DOCKERFILE}</code>
        </pre>
        <pre>
          <code>{DOCKER_RUN}</code>
        </pre>
        <p>
          Anyone in the <code>docker</code> group can mount the host&apos;s
          file system into a container, so membership is equal to root. Add
          only administrators to it.
        </p>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>All updates installed, and the server rebooted if required.</li>
          <li>You log in as a normal user with sudo, never as root.</li>
          <li><code>sshd -T</code> shows <code>permitrootlogin no</code> and <code>passwordauthentication no</code>.</li>
          <li>A second session was kept open while SSH and firewall changes were tested.</li>
          <li>ufw denies incoming by default and allows only SSH and the ports you serve.</li>
          <li>Docker ports are published on <code>127.0.0.1</code> or protected by a cloud firewall.</li>
          <li>unattended-upgrades is running, and reboots happen on a schedule.</li>
          <li>Fail2Ban&apos;s sshd jail is active, with your own address in <code>ignoreip</code>.</li>
          <li>Each application runs as its own user, with systemd sandboxing checked by <code>systemd-analyze security</code>.</li>
          <li><code>ss -tulpn</code> shows nothing you cannot explain; databases listen only privately.</li>
          <li>Logs are reviewed and copied off the server.</li>
          <li>Backups follow 3-2-1, one copy cannot be deleted from the server, and a restore was tested this month.</li>
          <li>Containers run as non-root with a read-only file system.</li>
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
          Server ថ្មីនៅលើអ៊ីនធឺណិតត្រូវបាន scan ក្នុងរយៈពេលប៉ុន្មាននាទី ហើយ bots
          ចាប់ផ្តើមទាយ password SSH ភ្លាមៗ។ ទំព័រនេះនាំ server Ubuntu ឬ Debian
          ថ្មីមួយឆ្លងកាត់ការកំណត់ដែលបញ្ឈប់ការវាយប្រហារទូទៅ៖ SSH ប្រើតែ key,
          firewall, security updates ដោយស្វ័យប្រវត្តិ, ការហាមឃាត់អាសយដ្ឋានដែលបរាជ័យច្រើនដង,
          ការដំណើរការ services ជាមួយសិទ្ធិតិចបំផុត, ការតាមដាន logs និងការរក្សា backups
          ដែលអ្នកបានសាកល្បងរួច។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          ជំហានខ្លះខាងក្រោមអាចធ្វើឱ្យអ្នកចូល server ខ្លួនឯងមិនបាន។ មុនពេលផ្លាស់ប្តូរ SSH ឬ
          firewall ត្រូវបើក SSH session ទីពីរទុក ហើយសាកល្បងការផ្លាស់ប្តូរពី terminal{' '}
          <strong>ថ្មី</strong>។ បិទ session ចាស់តែពេល session ថ្មីដំណើរការប៉ុណ្ណោះ។
          ត្រូវដឹងថា web console របស់អ្នកផ្តល់សេវានៅឯណា ដើម្បីអាចចូលវិញបាន បើមានបញ្ហា។
        </div>

        <h2>1. ម៉ោងដំបូង</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ជំហាន</th>
                <th>ហេតុអ្វី</th>
                <th>ផ្នែក</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>ដំឡើង updates ទាំងអស់</td><td>Images ច្រើនតែចាស់ច្រើនសប្តាហ៍ ហើយខ្វះការជួសជុលសុវត្ថិភាព</td><td>1</td></tr>
              <tr><td>បង្កើត user ដែលមាន sudo</td><td>ឈប់ធ្វើការជា root</td><td>2</td></tr>
              <tr><td>SSH ប្រើតែ key, គ្មាន root login</td><td>បញ្ចប់ការទាយ password</td><td>3</td></tr>
              <tr><td>Firewall៖ បដិសេធ incoming ជាលំនាំដើម</td><td>មានតែ ports ដែលអ្នកចង់បើកប៉ុណ្ណោះដែលអាចចូលដល់បាន</td><td>4</td></tr>
              <tr><td>Security updates ដោយស្វ័យប្រវត្តិ</td><td>ការជួសជុលមកដល់ដោយអ្នកមិនចាំបាច់ចាំ</td><td>5</td></tr>
              <tr><td>Fail2Ban</td><td>ហាមឃាត់អាសយដ្ឋានដែលបរាជ័យម្តងហើយម្តងទៀត</td><td>6</td></tr>
              <tr><td>Service users និង sandboxing</td><td>App ដែលត្រូវគេ hack មិនអាចកាន់កាប់ម៉ាស៊ីនទាំងមូលបានទេ</td><td>7</td></tr>
              <tr><td>លុប services ដែលមិនប្រើ</td><td>មានអ្វីតិចជាងមុនសម្រាប់វាយប្រហារ</td><td>8</td></tr>
              <tr><td>Logs និង backups</td><td>កត់សម្គាល់បញ្ហា និងស្តារពីបញ្ហា</td><td>9, 10</td></tr>
            </tbody>
          </table>
        </div>
        <p>ចាប់ផ្តើមដោយធ្វើឱ្យប្រព័ន្ធទាន់សម័យ៖</p>
        <pre>
          <code>{UPDATE_FIRST}</code>
        </pre>

        <h2>2. User ដែលមិនមែន root ជាមួយ sudo</h2>
        <p>
          Root អាចធ្វើអ្វីៗគ្រប់យ៉ាងដោយគ្មានការសួរ ដូច្នេះការវាយខុស ឬ session ជា root
          ដែលត្រូវគេលួច គឺជាគ្រោះមហន្តរាយ។ ធ្វើការជា user ធម្មតា ហើយប្រើ{' '}
          <code>sudo</code> សម្រាប់ commands ដែលត្រូវការវា; ការប្រើនីមួយៗត្រូវបានកត់ត្រាទុក។
        </p>
        <pre>
          <code>{ADD_USER}</code>
        </pre>

        <h2>3. SSH៖ តែ keys, គ្មាន root</h2>
        <p>
          Passwords អាចទាយបាន; key ed25519 មិនអាចទាយបានក្នុងការអនុវត្តទេ។ បង្កើត key
          នៅលើកុំព្យូទ័ររបស់អ្នក ការពារវាដោយ passphrase ហើយចម្លងផ្នែក public ទៅ server៖
        </p>
        <pre>
          <code>{KEYGEN}</code>
        </pre>
        <p>
          ដាក់ការកំណត់របស់អ្នកក្នុងឯកសារ drop-in ជំនួសឱ្យការកែ{' '}
          <code>/etc/ssh/sshd_config</code> ដើម្បីកុំឱ្យការ upgrade package
          ប៉ះទង្គិចជាមួយការផ្លាស់ប្តូររបស់អ្នក។ Ubuntu និង Debian បច្ចុប្បន្ន include ថត
          drop-in នៅខាងលើឯកសារមេ; ពិនិត្យថាបន្ទាត់នោះមាន៖
        </p>
        <pre>
          <code>{SSHD_INCLUDE}</code>
        </pre>
        <pre>
          <code>{SSHD_DROPIN}</code>
        </pre>
        <p>
          សម្រាប់ការកំណត់នីមួយៗ sshd ប្រើតម្លៃ<strong>ដំបូង</strong>ដែលវាអាន។ ឯកសារក្នុង{' '}
          <code>sshd_config.d</code> ត្រូវបានអានតាមលំដាប់ឈ្មោះ ហើយ cloud images
          ពេលខ្លះមានឯកសារផ្ទាល់ខ្លួន ដូចជា <code>50-cloud-init.conf</code> ដែលកំណត់{' '}
          <code>PasswordAuthentication yes</code>។ ការដាក់ឈ្មោះឯកសាររបស់អ្នកចាប់ផ្តើមដោយលេខតូច
          ដូចជា <code>10-</code> ធ្វើឱ្យវាឈ្នះ។ ត្រូវសាកល្បងជានិច្ចមុនពេល reload
          ហើយមើលតម្លៃដែលមានប្រសិទ្ធភាពដោយ <code>sshd -T</code>៖
        </p>
        <pre>
          <code>{SSHD_RELOAD}</code>
        </pre>
        <div className="doc__note">
          ទុក session បច្ចុប្បន្នឱ្យនៅបើក។ ពី terminal ថ្មី រត់{' '}
          <code>ssh deploy@your-server</code>។ បើវាបរាជ័យ ជួសជុលឯកសារពី session ចាស់។
          ត្រូវបញ្ជាក់ផងដែរថា <code>ssh root@your-server</code> ឥឡូវត្រូវបានបដិសេធ។
        </div>
        <p>
          ការប្តូរ SSH ចេញពី port 22 មិនធ្វើឱ្យវាមានសុវត្ថិភាពជាងមុនទេ ប៉ុន្តែវាកាត់បន្ថយ
          សំឡេងរំខានពី bots ក្នុង logs របស់អ្នក។ នៅលើ Ubuntu 22.10 និងក្រោយ sshd
          ត្រូវបានចាប់ផ្តើមដោយ <code>ssh.socket</code> ហើយ port ត្រូវបានកំណត់ក្នុង socket
          unit; បន្ទាត់ <code>Port</code> ក្នុង <code>sshd_config</code> តែម្នាក់ឯង
          មិនផ្លាស់ប្តូរវាទេ។ បើក port ថ្មីក្នុង firewall ជាមុនសិន (ផ្នែកទី 4)។
        </p>
        <pre>
          <code>{SSH_SOCKET}</code>
        </pre>

        <h2>4. Firewall ជាមួយ ufw</h2>
        <p>
          បដិសេធអ្វីៗទាំងអស់ដែលចូលមក រួចអនុញ្ញាតតែអ្វីដែលអ្នកផ្តល់សេវាប៉ុណ្ណោះ។
          បន្ថែមច្បាប់ SSH មុនពេលបើក firewall។
        </p>
        <pre>
          <code>{UFW}</code>
        </pre>
        <p>
          <code>ufw limit</code> អនុញ្ញាត port មួយ ប៉ុន្តែបដិសេធអាសយដ្ឋានដែលបើក
          connections ចាប់ពីប្រាំមួយឡើងទៅក្នុងរយៈពេល 30 វិនាទី ជាហ្វ្រាំងសាមញ្ញលើការទាយ password។
        </p>
        <div className="doc__note">
          Docker សរសេរច្បាប់ iptables ផ្ទាល់ខ្លួន ហើយ ports ដែល publish ដោយ{' '}
          <code>-p</code> អាចចូលដល់ពីអ៊ីនធឺណិតបាន ទោះបី ufw និយាយថាវាត្រូវបានបិទក៏ដោយ។
          Publish container ports នៅលើ <code>127.0.0.1</code> ហើយបង្ហាញវាតាម reverse
          proxy ឬប្រើ firewall របស់អ្នកផ្តល់ cloud នៅពីមុខ server។
        </div>
        <pre>
          <code>{DOCKER_PORTS}</code>
        </pre>

        <h2>5. Security updates ដោយស្វ័យប្រវត្តិ</h2>
        <p>
          ការចូលលួចភាគច្រើនប្រើចំណុចខ្សោយដែលមានការជួសជុលរួចហើយ។ នៅលើ Ubuntu{' '}
          <code>unattended-upgrades</code> ត្រូវបានដំឡើង ហើយដំឡើង security updates
          ជារៀងរាល់ថ្ងៃតាមលំនាំដើម; នៅលើ Debian ត្រូវដំឡើង ហើយបើកវា៖
        </p>
        <pre>
          <code>{UNATTENDED}</code>
        </pre>
        <p>
          Updates របស់ kernel និង core library មានប្រសិទ្ធភាពតែក្រោយ reboot ប៉ុណ្ណោះ។
          ត្រូវ reboot តាមកាលវិភាគ ឬឱ្យ unattended-upgrades ធ្វើវានៅម៉ោងស្ងាត់៖
        </p>
        <pre>
          <code>{UNATTENDED_CONF}</code>
        </pre>

        <h2>6. Fail2Ban</h2>
        <p>
          Fail2Ban អាន logs ហើយហាមឃាត់អាសយដ្ឋានដែលបរាជ័យញឹកញាប់ពេក។ ជាមួយ SSH
          ប្រើតែ key ការទាយមិនអាចជោគជ័យទេ ប៉ុន្តែការហាមឃាត់ធ្វើឱ្យ logs ងាយអាន
          ហើយធ្វើឱ្យ scanners យឺត។ កំណត់វាក្នុង <code>jail.local</code>៖
        </p>
        <pre>
          <code>{FAIL2BAN}</code>
        </pre>
        <pre>
          <code>{FAIL2BAN_CHECK}</code>
        </pre>

        <h2>7. សិទ្ធិតិចបំផុតសម្រាប់ services</h2>
        <p>
          ដំណើរការ application នីមួយៗជា system user ផ្ទាល់ខ្លួន ដែលជាម្ចាស់តែឯកសារ
          ដែលវាត្រូវសរសេរប៉ុណ្ណោះ។ បើ application ត្រូវគេវាយលុក អ្នកវាយប្រហារទទួលបាន user
          នោះ មិនមែន root ទេ។
        </p>
        <pre>
          <code>{SERVICE_USER}</code>
        </pre>
        <p>
          systemd អាច sandbox service បន្ថែមទៀត៖ រារាំងការបង្កើនសិទ្ធិ, mount
          ប្រព័ន្ធជា read-only, លាក់ថត home ហើយផ្តល់ <code>/tmp</code> ឯកជនដល់វា។
        </p>
        <pre>
          <code>{SYSTEMD_UNIT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Option</th>
                <th>ឥទ្ធិពល</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>NoNewPrivileges=true</code></td><td>Process និង children របស់វាមិនអាចទទួលបានសិទ្ធិបន្ថែមបានឡើយ ឧទាហរណ៍តាមកម្មវិធី setuid</td></tr>
              <tr><td><code>ProtectSystem=strict</code></td><td>ប្រព័ន្ធឯកសារទាំងមូលជា read-only លើកលែងតែ paths ក្នុង <code>ReadWritePaths</code></td></tr>
              <tr><td><code>ProtectHome=true</code></td><td><code>/home</code>, <code>/root</code> និង <code>/run/user</code> មើលទៅទទេ</td></tr>
              <tr><td><code>PrivateTmp=true</code></td><td><code>/tmp</code> ឯកជនដែល services ផ្សេងមើលមិនឃើញ</td></tr>
              <tr><td><code>PrivateDevices=true</code></td><td>គ្មានការចូលប្រើឧបករណ៍រូបវន្ត</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          បន្ថែម options ម្តងមួយ ហើយ restart៖ បើ service បរាជ័យ journal
          បង្ហាញថាឯកសារណាដែលវាចូលដល់មិនបាន។ បន្ទាប់មកដាក់ពិន្ទុវា៖
        </p>
        <pre>
          <code>{SYSTEMD_ANALYZE}</code>
        </pre>

        <h2>8. បិទអ្វីដែលអ្នកមិនប្រើ</h2>
        <p>
          Port នីមួយៗដែលកំពុង listen គឺជាអ្វីមួយសម្រាប់វាយប្រហារ។ រាយបញ្ជីវា
          ហើយសម្រាប់នីមួយៗ សួរថាវាជាអ្វី និងថាតើវាត្រូវតែអាចចូលដល់ពីខាងក្រៅឬទេ។
          Databases និង caches ដូចជា PostgreSQL និង Redis គួរ listen នៅលើ{' '}
          <code>127.0.0.1</code> ឬ private network មិនដែលនៅលើ <code>0.0.0.0</code> ទេ។
        </p>
        <pre>
          <code>{PORTS}</code>
        </pre>

        <h2>9. Logs និង auditing</h2>
        <p>
          ការពង្រឹងសុវត្ថិភាពមិនបានចប់ពេលដំឡើងរួចនោះទេ៖ ពិនិត្យថាអ្នកណាបាន login
          និងអ្វីដែលបរាជ័យ។ នៅលើប្រព័ន្ធដែលប្រើតែ journal{' '}
          <code>/var/log/auth.log</code> ប្រហែលជាមិនមាន; ប្រើ{' '}
          <code>journalctl</code> ជំនួសវិញ។
        </p>
        <pre>
          <code>{LOGS}</code>
        </pre>
        <p>
          ដើម្បីមានកំណត់ត្រាថាអ្នកណាបានផ្លាស់ប្តូរឯកសាររសើប ប្រើ <code>auditd</code>។
          Logs ដែលរក្សាទុកតែលើ server អាចត្រូវអ្នកឈ្លានពានលុបចោល ដូច្នេះត្រូវបញ្ជូនវាទៅ
          log service ដាច់ដោយឡែកផងដែរ។
        </p>
        <pre>
          <code>{AUDITD}</code>
        </pre>

        <h2>10. Backups ដែលអ្នកបានសាកល្បង</h2>
        <p>
          អនុវត្តច្បាប់ 3-2-1៖ ទិន្នន័យ <strong>3</strong> ច្បាប់ នៅលើប្រភេទ storage{' '}
          <strong>2</strong> ផ្សេងគ្នា ដោយមាន <strong>1</strong> ច្បាប់នៅក្រៅទីតាំង។
          រក្សាយ៉ាងហោចណាស់មួយច្បាប់ដែល server ខ្លួនឯងមិនអាចលុបបាន ដូចជា object storage
          ដែលមាន versioning ឬ object lock ដើម្បីកុំឱ្យ ransomware លើ server
          អាចបំផ្លាញ backups ផងដែរ។
        </p>
        <pre>
          <code>{RESTORE_TEST}</code>
        </pre>

        <h2>11. Containers</h2>
        <p>
          Container មិនមែនជាព្រំដែនសុវត្ថិភាពតាមលំនាំដើមទេ៖ process ដែលរត់ជា root
          ក្នុងវា គឺជា root នៅលើ kernel ដែលវាចែករំលែកជាមួយ host។ រត់ជា user ដែលមិនមែន
          root ធ្វើឱ្យប្រព័ន្ធឯកសារជា read-only ហើយដក Linux capabilities ដែលអ្នកមិនត្រូវការ។
        </p>
        <pre>
          <code>{DOCKERFILE}</code>
        </pre>
        <pre>
          <code>{DOCKER_RUN}</code>
        </pre>
        <p>
          អ្នកណាម្នាក់ក្នុងក្រុម <code>docker</code> អាច mount ប្រព័ន្ធឯកសាររបស់ host
          ចូលក្នុង container បាន ដូច្នេះសមាជិកភាពគឺស្មើនឹង root។ បន្ថែមតែអ្នកគ្រប់គ្រងប៉ុណ្ណោះ។
        </p>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Updates ទាំងអស់ត្រូវបានដំឡើង ហើយ server ត្រូវបាន reboot បើចាំបាច់។</li>
          <li>អ្នក login ជា user ធម្មតាដែលមាន sudo មិនដែលជា root ទេ។</li>
          <li><code>sshd -T</code> បង្ហាញ <code>permitrootlogin no</code> និង <code>passwordauthentication no</code>។</li>
          <li>Session ទីពីរត្រូវបានទុកបើក ពេលសាកល្បងការផ្លាស់ប្តូរ SSH និង firewall។</li>
          <li>ufw បដិសេធ incoming ជាលំនាំដើម ហើយអនុញ្ញាតតែ SSH និង ports ដែលអ្នកផ្តល់សេវា។</li>
          <li>Docker ports ត្រូវបាន publish នៅលើ <code>127.0.0.1</code> ឬការពារដោយ cloud firewall។</li>
          <li>unattended-upgrades កំពុងដំណើរការ ហើយ reboots កើតឡើងតាមកាលវិភាគ។</li>
          <li>Jail sshd របស់ Fail2Ban សកម្ម ដោយមានអាសយដ្ឋានរបស់អ្នកក្នុង <code>ignoreip</code>។</li>
          <li>Application នីមួយៗរត់ជា user ផ្ទាល់ខ្លួន ជាមួយ systemd sandboxing ដែលបានពិនិត្យដោយ <code>systemd-analyze security</code>។</li>
          <li><code>ss -tulpn</code> មិនបង្ហាញអ្វីដែលអ្នកពន្យល់មិនបាន; databases listen តែឯកជនប៉ុណ្ណោះ។</li>
          <li>Logs ត្រូវបានពិនិត្យ និងចម្លងចេញពី server។</li>
          <li>Backups អនុវត្ត 3-2-1 មួយច្បាប់មិនអាចលុបពី server បាន ហើយការ restore ត្រូវបានសាកល្បងខែនេះ។</li>
          <li>Containers រត់ជា non-root ជាមួយប្រព័ន្ធឯកសារ read-only។</li>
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
