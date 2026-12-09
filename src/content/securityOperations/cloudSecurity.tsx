import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { cloudSecurityLearn as learn } from './cloudSecurityLearn'

const ROOT_CHECK = `# 1 means present/enabled, 0 means absent/disabled
aws iam get-account-summary \\
  --query 'SummaryMap.{RootMFA:AccountMFAEnabled,RootAccessKeys:AccountAccessKeysPresent}'`

const ROOT_OUTPUT = `{
    "RootMFA": 1,
    "RootAccessKeys": 0
}`

const LEAST_PRIVILEGE_POLICY = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadUploadsForThisAppOnly",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::example-app-uploads/invoices/*"
    },
    {
      "Sid": "UseOneTable",
      "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Query"],
      "Resource": "arn:aws:dynamodb:ap-southeast-1:111122223333:table/orders"
    }
  ]
}`

const BAD_POLICY = `{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "*", "Resource": "*" }
  ]
}`

const ACCESS_ANALYZER = `# Find resources shared outside your account (buckets, roles, keys...)
aws accessanalyzer create-analyzer \\
  --analyzer-name account-external-access --type ACCOUNT

# Check a policy for errors and risky patterns before you attach it
aws accessanalyzer validate-policy \\
  --policy-type IDENTITY_POLICY \\
  --policy-document file://policy.json`

const BLOCK_PUBLIC = `# Block public access for every bucket in the account
aws s3control put-public-access-block \\
  --account-id 111122223333 \\
  --public-access-block-configuration \\
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true

# Check it
aws s3control get-public-access-block --account-id 111122223333`

const LOGGING = `# Run in the organization's management account: one trail for all accounts and regions
aws cloudtrail create-trail \\
  --name org-trail \\
  --s3-bucket-name example-org-cloudtrail-logs \\
  --is-multi-region-trail \\
  --is-organization-trail \\
  --enable-log-file-validation
aws cloudtrail start-logging --name org-trail

# Threat detection
aws guardduty create-detector --enable --finding-publishing-frequency FIFTEEN_MINUTES

# Posture checks against AWS best practices (Security Hub CSPM)
aws securityhub enable-security-hub --enable-default-standards`

const PROWLER = `# Use read-only credentials for YOUR OWN account
# (AWS managed policies SecurityAudit and ViewOnlyAccess)
pip install prowler
prowler aws --compliance cis_5.0_aws --output-formats html csv

# Or with Docker, passing your credentials as environment variables
docker run --rm -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_SESSION_TOKEN \\
  -v "$PWD/output:/home/prowler/output" \\
  prowlercloud/prowler:latest aws --severity critical high`

const OPEN_SSH = `# Security groups that allow SSH (22) from anywhere
aws ec2 describe-security-groups \\
  --filters Name=ip-permission.from-port,Values=22 Name=ip-permission.cidr,Values=0.0.0.0/0 \\
  --query 'SecurityGroups[].[GroupId,GroupName]' --output table

# A shell without any open inbound port: AWS Systems Manager Session Manager
aws ssm start-session --target i-0123456789abcdef0`

const KMS = `aws kms create-key --description "app data key"
aws kms create-alias --alias-name alias/app-data --target-key-id <KeyId from above>
aws kms enable-key-rotation --key-id <KeyId>

# Make the bucket encrypt new objects with that key by default
aws s3api put-bucket-encryption --bucket example-app-uploads \\
  --server-side-encryption-configuration \\
  '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"aws:kms","KMSMasterKeyID":"alias/app-data"},"BucketKeyEnabled":true}]}'`

const BUDGET = `cat > budget.json <<'EOF'
{
  "BudgetName": "monthly-total",
  "BudgetLimit": { "Amount": "50", "Unit": "USD" },
  "TimeUnit": "MONTHLY",
  "BudgetType": "COST"
}
EOF

cat > notifications.json <<'EOF'
[
  {
    "Notification": {
      "NotificationType": "ACTUAL",
      "ComparisonOperator": "GREATER_THAN",
      "Threshold": 80,
      "ThresholdType": "PERCENTAGE"
    },
    "Subscribers": [{ "SubscriptionType": "EMAIL", "Address": "ops@example.com" }]
  }
]
EOF

aws budgets create-budget --account-id 111122223333 \\
  --budget file://budget.json \\
  --notifications-with-subscribers file://notifications.json`

const IAC_SCAN = `# Trivy (tfsec's checks now live in Trivy)
trivy config ./infra

# Checkov
pip install checkov
checkov -d ./infra`

const references = [
  { href: 'https://aws.amazon.com/compliance/shared-responsibility-model/', en: 'AWS shared responsibility model', km: 'AWS shared responsibility model' },
  { href: 'https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility', en: 'Azure: shared responsibility in the cloud', km: 'Azure: shared responsibility ក្នុង cloud' },
  { href: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-user.html', en: 'AWS account root user', km: 'AWS account root user' },
  { href: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html', en: 'AWS IAM security best practices', km: 'AWS IAM security best practices' },
  { href: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html', en: 'IAM Access Analyzer', km: 'IAM Access Analyzer' },
  { href: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html', en: 'S3 Block Public Access', km: 'S3 Block Public Access' },
  { href: 'https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html', en: 'CloudTrail organization trails', km: 'CloudTrail organization trails' },
  { href: 'https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html', en: 'Amazon GuardDuty', km: 'Amazon GuardDuty' },
  { href: 'https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub.html', en: 'AWS Security Hub CSPM', km: 'AWS Security Hub CSPM' },
  { href: 'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html', en: 'VPC security groups', km: 'VPC security groups' },
  { href: 'https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html', en: 'AWS Systems Manager Session Manager', km: 'AWS Systems Manager Session Manager' },
  { href: 'https://docs.aws.amazon.com/kms/latest/developerguide/overview.html', en: 'AWS KMS', km: 'AWS KMS' },
  { href: 'https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html', en: 'AWS Budgets', km: 'AWS Budgets' },
  { href: 'https://docs.prowler.com/introduction', en: 'Prowler documentation', km: 'ឯកសារ Prowler' },
  { href: 'https://trivy.dev/docs/latest/scanner/misconfiguration/', en: 'Trivy misconfiguration scanning', km: 'Trivy misconfiguration scanning' },
  { href: 'https://www.checkov.io/', en: 'Checkov', km: 'Checkov' },
  { href: 'https://cloud.google.com/security/best-practices', en: 'Google Cloud security best practices', km: 'Google Cloud security best practices' },
  { href: 'https://docs.cloud.google.com/security-command-center/docs/security-command-center-overview', en: 'Google Security Command Center', km: 'Google Security Command Center' },
  { href: 'https://learn.microsoft.com/en-us/azure/defender-for-cloud/defender-for-cloud-introduction', en: 'Microsoft Defender for Cloud', km: 'Microsoft Defender for Cloud' },
]

export const cloudSecurityDoc: Doc = {
  id: 'doc-secops-cloud-security',
  slug: 'secops-cloud-security',
  title: {
    en: 'Cloud Security Basics',
    km: 'មូលដ្ឋានសុវត្ថិភាព Cloud',
  },
  categoryId: 'security-operations',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Cloud providers secure their data centres very well. Most cloud
          breaches happen on the customer&apos;s side: a leaked access key, a
          bucket left public, an admin account without MFA, or a server with
          SSH open to the world. This page shows the settings that prevent
          those mistakes, using AWS for the commands and a table of the
          Google Cloud and Azure equivalents.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Only run scans and commands against cloud accounts you own or are
          authorised to manage. The account ID <code>111122223333</code> and
          the resource names here are placeholders.
        </div>

        <h2>1. The shared responsibility model</h2>
        <p>
          The provider secures the cloud itself; you secure what you put in
          it. How much is yours depends on the type of service:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Layer</th>
                <th>IaaS (EC2, VMs)</th>
                <th>PaaS (RDS, Lambda)</th>
                <th>SaaS (Google Workspace, Microsoft 365)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Data, and who can access it</td><td>You</td><td>You</td><td>You</td></tr>
              <tr><td>Accounts, passwords, MFA</td><td>You</td><td>You</td><td>You</td></tr>
              <tr><td>Application code</td><td>You</td><td>You</td><td>Provider</td></tr>
              <tr><td>Operating system and patches</td><td>You</td><td>Provider</td><td>Provider</td></tr>
              <tr><td>Network settings (firewall rules)</td><td>You</td><td>Mostly you</td><td>Provider</td></tr>
              <tr><td>Hardware and data centre</td><td>Provider</td><td>Provider</td><td>Provider</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Notice the first two rows: <strong>data and identity are always
          yours</strong>, whatever service you use.
        </p>

        <h2>2. Lock down the root account</h2>
        <p>
          The root user (the email you signed up with) can do anything,
          including close the account. Use it almost never:
        </p>
        <ul>
          <li>Turn on MFA for root, preferably a hardware security key or passkey.</li>
          <li>Delete any root access keys. Root should never have programmatic keys.</li>
          <li>Use a group mailbox for the root email, so it does not depend on one person.</li>
          <li>Do daily work through IAM Identity Center users or roles, not root.</li>
        </ul>
        <pre>
          <code>{ROOT_CHECK}</code>
        </pre>
        <p>You want this result:</p>
        <pre>
          <code>{ROOT_OUTPUT}</code>
        </pre>

        <h2>3. Identity: least privilege, roles, no long-lived keys</h2>
        <p>
          In the cloud, identity is the real perimeter. Anyone holding a valid
          key can call the API from anywhere in the world. Three rules:
        </p>
        <ol>
          <li><strong>Least privilege.</strong> Give each person and app only the actions and resources it needs.</li>
          <li><strong>Roles over keys.</strong> EC2, Lambda and ECS get temporary credentials from an attached role. CI uses OIDC (see <Link to="/docs/security-secrets">Managing Secrets</Link>). Humans sign in through SSO. Long-lived access keys are the most common cloud leak.</li>
          <li><strong>MFA for every human.</strong></li>
        </ol>
        <p>This policy is far too broad; it is effectively admin:</p>
        <pre>
          <code>{BAD_POLICY}</code>
        </pre>
        <p>This one lets an app read and write one folder of one bucket and use one table:</p>
        <pre>
          <code>{LEAST_PRIVILEGE_POLICY}</code>
        </pre>
        <p>
          IAM Access Analyzer finds resources shared outside your account and
          checks policies before you use them:
        </p>
        <pre>
          <code>{ACCESS_ANALYZER}</code>
        </pre>

        <h2>4. Storage: stop public buckets</h2>
        <p>
          The classic cloud leak is a storage bucket readable by anyone on the
          internet, often holding backups or customer files. Since April 2023,
          new S3 buckets block public access by default, but older buckets and
          deliberate changes still cause leaks. Turn on Block Public Access for
          the whole account; serve public files through a CDN such as
          CloudFront instead of a public bucket.
        </p>
        <pre>
          <code>{BLOCK_PUBLIC}</code>
        </pre>

        <h2>5. Logging and threat detection</h2>
        <p>
          If something goes wrong, you need to know who did what and when.
          Turn these on in every account, on day one:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>What it gives you</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>CloudTrail</td><td>A record of every API call: who, what, when, from where. Use an organization trail so it covers all accounts and regions.</td></tr>
              <tr><td>GuardDuty</td><td>Threat detection from logs: unusual API calls, crypto-mining, known-bad IP addresses, leaked keys used from outside AWS.</td></tr>
              <tr><td>Security Hub CSPM</td><td>Checks your settings against best-practice standards and collects findings in one place.</td></tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{LOGGING}</code>
        </pre>
        <p>
          Store CloudTrail logs in a separate log-archive account that
          workload admins cannot change. Send alerts somewhere people will see
          them; see <Link to="/docs/secops-logging">Logging and SIEM</Link>.
        </p>
        <p>
          <strong>Prowler</strong> is a free, open-source tool that checks an
          account against benchmarks such as CIS. Run it against your own
          account with read-only credentials:
        </p>
        <pre>
          <code>{PROWLER}</code>
        </pre>

        <h2>6. Network: private by default</h2>
        <ul>
          <li>Put databases and internal services in private subnets with no public IP address.</li>
          <li>Security groups allow only the ports and sources needed. Never allow SSH (22) or RDP (3389) from <code>0.0.0.0/0</code>.</li>
          <li>Use Session Manager (or a VPN) for shell access, so no inbound admin port is open at all.</li>
          <li>Reference security groups by ID (the web tier may reach the database group), not wide IP ranges.</li>
        </ul>
        <pre>
          <code>{OPEN_SSH}</code>
        </pre>
        <p>
          The same principles apply outside the cloud; see{' '}
          <Link to="/docs/network-firewalls">Firewalls and Segmentation</Link>.
        </p>

        <h2>7. Encryption with KMS</h2>
        <p>
          S3 encrypts new objects by default (SSE-S3) since January 2023, and
          most managed databases encrypt at rest. Use your own KMS key when you
          want extra control: a key policy decides who can decrypt, every use
          is logged in CloudTrail, and you can disable the key in an
          emergency.
        </p>
        <pre>
          <code>{KMS}</code>
        </pre>

        <h2>8. Billing alerts are security alerts</h2>
        <p>
          A stolen key is often used to start expensive machines for
          crypto-mining. A sudden jump in the bill may be the first sign. Set
          a budget with an email alert in every account:
        </p>
        <pre>
          <code>{BUDGET}</code>
        </pre>

        <h2>9. Scan infrastructure as code</h2>
        <p>
          If you define infrastructure in Terraform, CloudFormation or
          Kubernetes YAML, scan it in CI before it is applied. Mistakes are
          cheap to fix in a pull request:
        </p>
        <pre>
          <code>{IAC_SCAN}</code>
        </pre>

        <h2>10. The same ideas on Google Cloud and Azure</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Need</th>
                <th>AWS</th>
                <th>Google Cloud</th>
                <th>Azure</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Identity and permissions</td><td>IAM, IAM Identity Center</td><td>Cloud IAM</td><td>Microsoft Entra ID, Azure RBAC</td></tr>
              <tr><td>Audit log of API calls</td><td>CloudTrail</td><td>Cloud Audit Logs</td><td>Azure Activity Log</td></tr>
              <tr><td>Threat detection and posture</td><td>GuardDuty, Security Hub CSPM</td><td>Security Command Center</td><td>Microsoft Defender for Cloud</td></tr>
              <tr><td>Block public storage</td><td>S3 Block Public Access</td><td>Public access prevention</td><td>Disable anonymous blob access</td></tr>
              <tr><td>Network filtering</td><td>Security groups, NACLs</td><td>VPC firewall rules</td><td>Network security groups</td></tr>
              <tr><td>Admin access without open ports</td><td>Session Manager</td><td>Identity-Aware Proxy (IAP)</td><td>Azure Bastion</td></tr>
              <tr><td>Key management</td><td>KMS</td><td>Cloud KMS</td><td>Key Vault</td></tr>
              <tr><td>Spending alerts</td><td>AWS Budgets</td><td>Cloud Billing budgets</td><td>Cost Management budgets</td></tr>
            </tbody>
          </table>
        </div>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Root has MFA and no access keys; nobody uses it for daily work.</li>
          <li>Every human signs in with SSO and MFA; apps and CI use roles and OIDC, not long-lived keys.</li>
          <li>Policies grant specific actions on specific resources; no <code>&quot;Action&quot;: &quot;*&quot;</code> outside admin roles.</li>
          <li>IAM Access Analyzer is on and its findings are reviewed.</li>
          <li>S3 Block Public Access is on at account level.</li>
          <li>CloudTrail (organization trail), GuardDuty and Security Hub CSPM are on in every account and region you use.</li>
          <li>No security group allows SSH or RDP from <code>0.0.0.0/0</code>.</li>
          <li>Budgets with email alerts exist in every account.</li>
          <li>Infrastructure code is scanned in CI before it is applied.</li>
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
          អ្នកផ្តល់សេវា cloud ការពារ data centres របស់ពួកគេបានល្អណាស់។ ការលេចធ្លាយ cloud ភាគច្រើន
          កើតឡើងនៅផ្នែកអតិថិជន៖ access key ដែលលេចធ្លាយ bucket ដែលទុកជាសាធារណៈ គណនី admin គ្មាន MFA
          ឬ server ដែលបើក SSH ទៅពិភពលោក។ ទំព័រនេះបង្ហាញការកំណត់ដែលការពារកំហុសទាំងនោះ ដោយប្រើ AWS
          សម្រាប់ commands និងតារាងសមមូលរបស់ Google Cloud និង Azure។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          ដំណើរការ scans និង commands តែលើគណនី cloud ដែលអ្នកជាម្ចាស់ ឬមានការអនុញ្ញាតឱ្យគ្រប់គ្រងប៉ុណ្ណោះ។
          Account ID <code>111122223333</code> និងឈ្មោះ resources នៅទីនេះ គឺជាឧទាហរណ៍ប៉ុណ្ណោះ។
        </div>

        <h2>1. Shared responsibility model</h2>
        <p>
          អ្នកផ្តល់សេវាការពារ cloud ខ្លួនឯង; អ្នកការពារអ្វីដែលអ្នកដាក់ក្នុងវា។ ចំណែករបស់អ្នកច្រើនប៉ុណ្ណា
          អាស្រ័យលើប្រភេទសេវា៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ស្រទាប់</th>
                <th>IaaS (EC2, VMs)</th>
                <th>PaaS (RDS, Lambda)</th>
                <th>SaaS (Google Workspace, Microsoft 365)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>ទិន្នន័យ និងអ្នកដែលអាចចូលប្រើវា</td><td>អ្នក</td><td>អ្នក</td><td>អ្នក</td></tr>
              <tr><td>គណនី passwords, MFA</td><td>អ្នក</td><td>អ្នក</td><td>អ្នក</td></tr>
              <tr><td>កូដ application</td><td>អ្នក</td><td>អ្នក</td><td>អ្នកផ្តល់សេវា</td></tr>
              <tr><td>ប្រព័ន្ធប្រតិបត្តិការ និង patches</td><td>អ្នក</td><td>អ្នកផ្តល់សេវា</td><td>អ្នកផ្តល់សេវា</td></tr>
              <tr><td>ការកំណត់បណ្តាញ (firewall rules)</td><td>អ្នក</td><td>ភាគច្រើនអ្នក</td><td>អ្នកផ្តល់សេវា</td></tr>
              <tr><td>Hardware និង data centre</td><td>អ្នកផ្តល់សេវា</td><td>អ្នកផ្តល់សេវា</td><td>អ្នកផ្តល់សេវា</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          សម្គាល់ជួរពីរដំបូង៖ <strong>ទិន្នន័យ និង identity តែងតែជារបស់អ្នក</strong> មិនថាអ្នកប្រើសេវាណាទេ។
        </p>

        <h2>2. ចាក់សោគណនី root</h2>
        <p>
          Root user (email ដែលអ្នកចុះឈ្មោះ) អាចធ្វើអ្វីៗបានទាំងអស់ រួមទាំងបិទគណនី។ ស្ទើរតែមិនត្រូវប្រើវាទេ៖
        </p>
        <ul>
          <li>បើក MFA សម្រាប់ root ជាពិសេស hardware security key ឬ passkey។</li>
          <li>លុប root access keys ទាំងអស់។ Root មិនគួរមាន programmatic keys ទេ។</li>
          <li>ប្រើ group mailbox សម្រាប់ email របស់ root ដើម្បីកុំឱ្យវាពឹងលើមនុស្សតែម្នាក់។</li>
          <li>ធ្វើការងារប្រចាំថ្ងៃតាមរយៈ IAM Identity Center users ឬ roles មិនមែន root ទេ។</li>
        </ul>
        <pre>
          <code>{ROOT_CHECK}</code>
        </pre>
        <p>អ្នកចង់បានលទ្ធផលនេះ៖</p>
        <pre>
          <code>{ROOT_OUTPUT}</code>
        </pre>

        <h2>3. Identity៖ least privilege, roles, គ្មាន keys រយៈពេលវែង</h2>
        <p>
          ក្នុង cloud, identity គឺជាព្រំដែនពិត។ អ្នកណាដែលកាន់ key ត្រឹមត្រូវ អាចហៅ API ពីគ្រប់ទីកន្លែងលើពិភពលោក។
          ច្បាប់បី៖
        </p>
        <ol>
          <li><strong>Least privilege។</strong> ផ្តល់ឱ្យមនុស្ស និង app នីមួយៗ តែសកម្មភាព និង resources ដែលវាត្រូវការប៉ុណ្ណោះ។</li>
          <li><strong>Roles ជំនួស keys។</strong> EC2, Lambda និង ECS ទទួល credentials បណ្តោះអាសន្នពី role ដែលភ្ជាប់។ CI ប្រើ OIDC (សូមមើល <Link to="/docs/security-secrets">ការគ្រប់គ្រង Secrets</Link>)។ មនុស្ស sign in តាម SSO។ Access keys រយៈពេលវែង គឺជាការលេចធ្លាយ cloud ទូទៅបំផុត។</li>
          <li><strong>MFA សម្រាប់មនុស្សគ្រប់រូប។</strong></li>
        </ol>
        <p>Policy នេះទូលាយពេក; តាមពិតវាស្មើនឹង admin៖</p>
        <pre>
          <code>{BAD_POLICY}</code>
        </pre>
        <p>Policy នេះអនុញ្ញាតឱ្យ app អាន និងសរសេរ folder មួយនៃ bucket មួយ ហើយប្រើតារាងមួយ៖</p>
        <pre>
          <code>{LEAST_PRIVILEGE_POLICY}</code>
        </pre>
        <p>
          IAM Access Analyzer ស្វែងរក resources ដែលចែករំលែកទៅក្រៅគណនីរបស់អ្នក ហើយពិនិត្យ policies មុនពេលអ្នកប្រើវា៖
        </p>
        <pre>
          <code>{ACCESS_ANALYZER}</code>
        </pre>

        <h2>4. Storage៖ បញ្ឈប់ buckets សាធារណៈ</h2>
        <p>
          ការលេចធ្លាយ cloud បែបបុរាណ គឺ storage bucket ដែលអ្នកណាក៏អានបានលើ internet ជាញឹកញាប់ផ្ទុក backups
          ឬឯកសារអតិថិជន។ ចាប់តាំងពីខែមេសា 2023 S3 buckets ថ្មីរារាំង public access តាមលំនាំដើម
          ប៉ុន្តែ buckets ចាស់ៗ និងការផ្លាស់ប្តូរដោយចេតនា នៅតែបង្កការលេចធ្លាយ។ បើក Block Public Access
          សម្រាប់គណនីទាំងមូល; បម្រើឯកសារសាធារណៈតាម CDN ដូចជា CloudFront ជំនួសឱ្យ bucket សាធារណៈ។
        </p>
        <pre>
          <code>{BLOCK_PUBLIC}</code>
        </pre>

        <h2>5. Logging និងការរកឃើញការគំរាមកំហែង</h2>
        <p>
          បើមានអ្វីខុសប្រក្រតី អ្នកត្រូវដឹងថាអ្នកណាធ្វើអ្វី និងនៅពេលណា។ បើកសេវាទាំងនេះក្នុងគ្រប់គណនី ចាប់ពីថ្ងៃដំបូង៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>សេវា</th>
                <th>អ្វីដែលវាផ្តល់ឱ្យអ្នក</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>CloudTrail</td><td>កំណត់ត្រានៃគ្រប់ API call៖ អ្នកណា អ្វី ពេលណា ពីណា។ ប្រើ organization trail ដើម្បីគ្របដណ្តប់គ្រប់គណនី និង regions។</td></tr>
              <tr><td>GuardDuty</td><td>ការរកឃើញការគំរាមកំហែងពី logs៖ API calls មិនធម្មតា crypto-mining, IP addresses អាក្រក់ដែលគេស្គាល់ keys ដែលលេចធ្លាយត្រូវបានប្រើពីក្រៅ AWS។</td></tr>
              <tr><td>Security Hub CSPM</td><td>ពិនិត្យការកំណត់របស់អ្នកធៀបនឹង best-practice standards ហើយប្រមូល findings នៅកន្លែងតែមួយ។</td></tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{LOGGING}</code>
        </pre>
        <p>
          រក្សាទុក CloudTrail logs ក្នុងគណនី log-archive ដាច់ដោយឡែក ដែល admins របស់ workload មិនអាចផ្លាស់ប្តូរ។
          ផ្ញើ alerts ទៅកន្លែងដែលមនុស្សនឹងឃើញ; សូមមើល <Link to="/docs/secops-logging">Logging និង SIEM</Link>។
        </p>
        <p>
          <strong>Prowler</strong> គឺជាឧបករណ៍ open-source ឥតគិតថ្លៃ ដែលពិនិត្យគណនីធៀបនឹង benchmarks ដូចជា CIS។
          ដំណើរការវាលើគណនីផ្ទាល់ខ្លួនជាមួយ credentials អានបានតែប៉ុណ្ណោះ៖
        </p>
        <pre>
          <code>{PROWLER}</code>
        </pre>

        <h2>6. បណ្តាញ៖ ឯកជនតាមលំនាំដើម</h2>
        <ul>
          <li>ដាក់ databases និងសេវាខាងក្នុងក្នុង private subnets ដែលគ្មាន public IP address។</li>
          <li>Security groups អនុញ្ញាតតែ ports និងប្រភពដែលត្រូវការ។ កុំអនុញ្ញាត SSH (22) ឬ RDP (3389) ពី <code>0.0.0.0/0</code> ដាច់ខាត។</li>
          <li>ប្រើ Session Manager (ឬ VPN) សម្រាប់ shell access ដើម្បីកុំឱ្យមាន admin port ចូលណាមួយបើកសោះ។</li>
          <li>យោង security groups តាម ID (web tier អាចទៅដល់ database group) មិនមែនជួរ IP ទូលាយទេ។</li>
        </ul>
        <pre>
          <code>{OPEN_SSH}</code>
        </pre>
        <p>
          គោលការណ៍ដដែលអនុវត្តនៅក្រៅ cloud ផងដែរ; សូមមើល{' '}
          <Link to="/docs/network-firewalls">Firewalls និង Segmentation</Link>។
        </p>

        <h2>7. Encryption ជាមួយ KMS</h2>
        <p>
          S3 encrypt objects ថ្មីតាមលំនាំដើម (SSE-S3) ចាប់តាំងពីខែមករា 2023 ហើយ managed databases ភាគច្រើន
          encrypt at rest។ ប្រើ KMS key ផ្ទាល់ខ្លួន នៅពេលអ្នកចង់បានការគ្រប់គ្រងបន្ថែម៖ key policy សម្រេចថាអ្នកណាអាច
          decrypt គ្រប់ការប្រើប្រាស់ត្រូវបាន log ក្នុង CloudTrail ហើយអ្នកអាចបិទ key ក្នុងករណីបន្ទាន់។
        </p>
        <pre>
          <code>{KMS}</code>
        </pre>

        <h2>8. Billing alerts គឺជា security alerts</h2>
        <p>
          Key ដែលលួចជាញឹកញាប់ត្រូវបានប្រើដើម្បីបើកម៉ាស៊ីនថ្លៃៗសម្រាប់ crypto-mining។ វិក្កយបត្រលោតឡើងភ្លាមៗ
          អាចជាសញ្ញាដំបូង។ កំណត់ budget ជាមួយ email alert ក្នុងគ្រប់គណនី៖
        </p>
        <pre>
          <code>{BUDGET}</code>
        </pre>

        <h2>9. Scan infrastructure as code</h2>
        <p>
          បើអ្នកកំណត់ infrastructure ក្នុង Terraform, CloudFormation ឬ Kubernetes YAML សូម scan វាក្នុង CI
          មុនពេលវាត្រូវបានអនុវត្ត។ កំហុសថោកក្នុងការជួសជុលនៅក្នុង pull request៖
        </p>
        <pre>
          <code>{IAC_SCAN}</code>
        </pre>

        <h2>10. គំនិតដដែលលើ Google Cloud និង Azure</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>តម្រូវការ</th>
                <th>AWS</th>
                <th>Google Cloud</th>
                <th>Azure</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Identity និងសិទ្ធិ</td><td>IAM, IAM Identity Center</td><td>Cloud IAM</td><td>Microsoft Entra ID, Azure RBAC</td></tr>
              <tr><td>Audit log នៃ API calls</td><td>CloudTrail</td><td>Cloud Audit Logs</td><td>Azure Activity Log</td></tr>
              <tr><td>ការរកឃើញការគំរាមកំហែង និង posture</td><td>GuardDuty, Security Hub CSPM</td><td>Security Command Center</td><td>Microsoft Defender for Cloud</td></tr>
              <tr><td>រារាំង storage សាធារណៈ</td><td>S3 Block Public Access</td><td>Public access prevention</td><td>បិទ anonymous blob access</td></tr>
              <tr><td>ការត្រង network</td><td>Security groups, NACLs</td><td>VPC firewall rules</td><td>Network security groups</td></tr>
              <tr><td>Admin access ដោយគ្មាន ports បើក</td><td>Session Manager</td><td>Identity-Aware Proxy (IAP)</td><td>Azure Bastion</td></tr>
              <tr><td>ការគ្រប់គ្រង keys</td><td>KMS</td><td>Cloud KMS</td><td>Key Vault</td></tr>
              <tr><td>Alerts ការចំណាយ</td><td>AWS Budgets</td><td>Cloud Billing budgets</td><td>Cost Management budgets</td></tr>
            </tbody>
          </table>
        </div>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Root មាន MFA និងគ្មាន access keys; គ្មាននរណាប្រើវាសម្រាប់ការងារប្រចាំថ្ងៃ។</li>
          <li>មនុស្សគ្រប់រូប sign in ដោយ SSO និង MFA; apps និង CI ប្រើ roles និង OIDC មិនមែន keys រយៈពេលវែងទេ។</li>
          <li>Policies ផ្តល់សកម្មភាពជាក់លាក់លើ resources ជាក់លាក់; គ្មាន <code>&quot;Action&quot;: &quot;*&quot;</code> ក្រៅពី admin roles។</li>
          <li>IAM Access Analyzer ត្រូវបានបើក ហើយ findings របស់វាត្រូវបានពិនិត្យ។</li>
          <li>S3 Block Public Access ត្រូវបានបើកនៅកម្រិតគណនី។</li>
          <li>CloudTrail (organization trail), GuardDuty និង Security Hub CSPM ត្រូវបានបើកក្នុងគ្រប់គណនី និង region ដែលអ្នកប្រើ។</li>
          <li>គ្មាន security group ណាអនុញ្ញាត SSH ឬ RDP ពី <code>0.0.0.0/0</code>។</li>
          <li>Budgets ជាមួយ email alerts មានក្នុងគ្រប់គណនី។</li>
          <li>កូដ infrastructure ត្រូវបាន scan ក្នុង CI មុនពេលអនុវត្ត។</li>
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
