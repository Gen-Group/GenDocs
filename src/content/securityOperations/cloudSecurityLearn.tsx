import type { LocalizedLearn } from '../security/learnTypes'

const IAC_LAB = `mkdir iac-lab && cd iac-lab
cat > main.tf <<'EOF'
resource "aws_security_group" "web" {
  name        = "web"
  description = "Web server"

  ingress {
    description = "SSH from anywhere"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_s3_bucket" "uploads" {
  bucket = "example-uploads-bucket"
}

resource "aws_s3_bucket_public_access_block" "uploads" {
  bucket                  = aws_s3_bucket.uploads.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}
EOF

# Scans files only: no cloud account or credentials needed
docker run --rm -v "$PWD:/iac" aquasec/trivy:latest config --severity HIGH,CRITICAL /iac`

const IAC_BEFORE = `Failures: 6 (HIGH: 6, CRITICAL: 0)
AWS-0086 (HIGH): Public access block does not block public ACLs
AWS-0087 (HIGH): Public access block does not block public policies
AWS-0091 (HIGH): Public access block does not ignore public ACLs
AWS-0093 (HIGH): Public access block does not restrict public buckets
AWS-0107 (HIGH): Security group rule allows unrestricted ingress from any IP address.
AWS-0132 (HIGH): Bucket does not encrypt data with a customer managed key.`

const IAC_FIX = `  ingress {
    description = "SSH from the office VPN only"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["203.0.113.0/24"]
  }
...
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true`

const IAC_AFTER = `Failures: 1 (HIGH: 1, CRITICAL: 0)
AWS-0132 (HIGH): Bucket does not encrypt data with a customer managed key.`

const POLICY_TASK = `An app running on Lambda must:
- read and write files under s3://example-app-uploads/invoices/
- read and write items in the DynamoDB table "orders"
  (account 111122223333, region ap-southeast-1)

Its current policy:
{ "Effect": "Allow", "Action": ["s3:*", "dynamodb:*"], "Resource": "*" }`

const POLICY_ANSWER = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::example-app-uploads/invoices/*"
    },
    {
      "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:Query"],
      "Resource": "arn:aws:dynamodb:ap-southeast-1:111122223333:table/orders"
    }
  ]
}

# If you have your own AWS account, check it:
aws accessanalyzer validate-policy --policy-type IDENTITY_POLICY \\
  --policy-document file://policy.json`

export const cloudSecurityLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 12,
      level: 'intermediate',
      points: [
        'What the provider secures and what is always your job (the shared responsibility model).',
        'How to lock down the root account and give people and apps only the access they need.',
        'How to stop public buckets, turn on audit logs and threat detection, and keep admin ports closed.',
        'Why billing alerts and infrastructure-as-code scanning are security tools.',
      ],
    },
    terms: [
      { term: 'Shared responsibility', meaning: 'The split of security work between the cloud provider and you.' },
      { term: 'Root user', meaning: 'The first, all-powerful identity of a cloud account. Protect it and do not use it daily.' },
      { term: 'IAM policy', meaning: 'A document listing which actions an identity may perform on which resources.' },
      { term: 'Role', meaning: 'An identity that services or people assume to get short-lived credentials, instead of using permanent keys.' },
      { term: 'Least privilege', meaning: 'Giving each identity only the permissions it needs, nothing more.' },
      { term: 'CloudTrail', meaning: 'The AWS log of every API call: who did what, when and from where.' },
      { term: 'Infrastructure as code (IaC)', meaning: 'Defining servers, networks and permissions in files such as Terraform, so they can be reviewed and scanned.' },
    ],
    exercises: [
      {
        title: 'Find cloud mistakes before they are deployed',
        goal: 'Use Trivy to catch an open SSH port and a public bucket in Terraform, then fix them.',
        task: (
          <>
            <p>
              You only need Docker. Nothing is deployed and no cloud account is
              used:
            </p>
            <pre>
              <code>{IAC_LAB}</code>
            </pre>
            <p>Read the findings. Then change the file so the HIGH findings about SSH and public access go away, and scan again.</p>
          </>
        ),
        hint: <p>Restrict <code>cidr_blocks</code> to a known range, and set all four public-access-block settings to <code>true</code>.</p>,
        answer: (
          <>
            <p>Real findings from the first scan (Trivy 0.77):</p>
            <pre>
              <code>{IAC_BEFORE}</code>
            </pre>
            <p>The fix:</p>
            <pre>
              <code>{IAC_FIX}</code>
            </pre>
            <p>Second scan:</p>
            <pre>
              <code>{IAC_AFTER}</code>
            </pre>
            <p>
              The remaining finding asks for a customer managed KMS key. S3
              already encrypts every object by default, so this is a choice:
              add an SSE-KMS configuration if you want your own key policy and
              audit trail, or accept the finding with a written reason.
            </p>
          </>
        ),
      },
      {
        title: 'Shrink an over-broad IAM policy',
        goal: 'Write a least-privilege policy for a real-looking app.',
        task: (
          <pre>
            <code>{POLICY_TASK}</code>
          </pre>
        ),
        hint: <p>Name the exact actions, and use full ARNs for the bucket path and the table.</p>,
        answer: (
          <>
            <pre>
              <code>{POLICY_ANSWER}</code>
            </pre>
            <p>
              The app can no longer delete buckets, read other folders, or
              touch other tables. If its role is ever stolen, the damage is
              limited to these files and this table.
            </p>
          </>
        ),
      },
      {
        title: 'Who is responsible?',
        goal: 'Apply the shared responsibility model to real situations.',
        task: (
          <>
            <p>For each item, decide: you or the provider?</p>
            <ol type="a">
              <li>Patching the Linux kernel on an EC2 instance.</li>
              <li>Patching the database engine on Amazon RDS.</li>
              <li>A Google Workspace admin account with no MFA.</li>
              <li>A failed hard disk in an AWS data centre.</li>
              <li>A Lambda function that logs customers&apos; passwords.</li>
              <li>An S3 bucket made public by a teammate.</li>
            </ol>
          </>
        ),
        hint: <p>Use the table in section 1. Identity and data are always yours.</p>,
        answer: (
          <p>
            <strong>a</strong> you (IaaS: you own the OS).{' '}
            <strong>b</strong> provider (managed service), though you choose the maintenance window and version.{' '}
            <strong>c</strong> you (accounts are always yours, even in SaaS).{' '}
            <strong>d</strong> provider.{' '}
            <strong>e</strong> you (your code and your data).{' '}
            <strong>f</strong> you (access to your data).
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'Where do most cloud breaches come from?',
        options: [
          'Attacks on the provider\'s data centres',
          'Customer-side mistakes: leaked keys, public buckets, weak identity settings',
          'Broken encryption algorithms',
        ],
        correct: 1,
        explanation: 'Providers secure the infrastructure well. Breaches usually start with how the customer configured identity, storage and networks.',
      },
      {
        question: 'What should the root user have?',
        options: [
          'Access keys for scripts',
          'MFA and no access keys, used only for rare account tasks',
          'A shared password the whole team knows',
        ],
        correct: 1,
        explanation: 'Root can do anything. Protect it with strong MFA, remove its keys and use other identities for daily work.',
      },
      {
        question: 'How should a Lambda function get permission to read S3?',
        options: [
          'Put an access key in an environment variable',
          'Attach an IAM role with a scoped policy',
          'Make the bucket public',
        ],
        correct: 1,
        explanation: 'A role gives short-lived credentials automatically, so there is no permanent key to leak.',
      },
      {
        question: 'A security group allows port 22 from 0.0.0.0/0. What is the best fix?',
        options: [
          'Change SSH to port 2222',
          'Remove the rule and use Session Manager or a VPN',
          'Use a longer password',
        ],
        correct: 1,
        explanation: 'Moving the port only reduces noise. Closing the port and using an access path with identity and MFA removes the exposure.',
      },
      {
        question: 'Why turn on billing alerts as a security measure?',
        options: [
          'They make the account cheaper',
          'A stolen key is often used for crypto-mining, and a cost spike can be the first sign',
          'Auditors require them',
        ],
        correct: 1,
        explanation: 'Attackers with stolen keys often start many expensive machines. A budget alert can catch this within hours.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 12,
      level: 'intermediate',
      points: [
        'អ្វីដែលអ្នកផ្តល់សេវាការពារ និងអ្វីដែលតែងតែជាការងាររបស់អ្នក (shared responsibility model)។',
        'របៀបចាក់សោគណនី root ហើយផ្តល់ឱ្យមនុស្ស និង apps តែសិទ្ធិដែលពួកគេត្រូវការ។',
        'របៀបបញ្ឈប់ buckets សាធារណៈ បើក audit logs និងការរកឃើញការគំរាមកំហែង ហើយរក្សា admin ports ឱ្យបិទ។',
        'ហេតុអ្វី billing alerts និងការ scan infrastructure-as-code ជាឧបករណ៍សុវត្ថិភាព។',
      ],
    },
    terms: [
      { term: 'Shared responsibility', meaning: 'ការបែងចែកការងារសុវត្ថិភាពរវាងអ្នកផ្តល់សេវា cloud និងអ្នក។' },
      { term: 'Root user', meaning: 'Identity ដំបូងដែលមានអំណាចពេញលេញនៃគណនី cloud។ ការពារវា ហើយកុំប្រើវាប្រចាំថ្ងៃ។' },
      { term: 'IAM policy', meaning: 'ឯកសារដែលរាយថា identity មួយអាចធ្វើសកម្មភាពណាខ្លះ លើ resources ណាខ្លះ។' },
      { term: 'Role', meaning: 'Identity ដែលសេវា ឬមនុស្សយកមកប្រើ ដើម្បីទទួល credentials រយៈពេលខ្លី ជំនួសការប្រើ keys អចិន្ត្រៃយ៍។' },
      { term: 'Least privilege', meaning: 'ការផ្តល់ឱ្យ identity នីមួយៗ តែសិទ្ធិដែលវាត្រូវការប៉ុណ្ណោះ គ្មានអ្វីលើសពីនេះ។' },
      { term: 'CloudTrail', meaning: 'Log របស់ AWS នៃគ្រប់ API call៖ អ្នកណាធ្វើអ្វី ពេលណា និងពីណា។' },
      { term: 'Infrastructure as code (IaC)', meaning: 'ការកំណត់ servers, បណ្តាញ និងសិទ្ធិក្នុងឯកសារដូចជា Terraform ដើម្បីឱ្យអាចពិនិត្យ និង scan បាន។' },
    ],
    exercises: [
      {
        title: 'ស្វែងរកកំហុស cloud មុនពេល deploy',
        goal: 'ប្រើ Trivy ដើម្បីចាប់ SSH port បើកចំហ និង bucket សាធារណៈក្នុង Terraform រួចជួសជុលវា។',
        task: (
          <>
            <p>អ្នកត្រូវការតែ Docker។ គ្មានអ្វីត្រូវ deploy ហើយមិនប្រើគណនី cloud ទេ៖</p>
            <pre>
              <code>{IAC_LAB}</code>
            </pre>
            <p>អាន findings។ រួចកែឯកសារ ដើម្បីឱ្យ HIGH findings អំពី SSH និង public access បាត់ ហើយ scan ម្តងទៀត។</p>
          </>
        ),
        hint: <p>កំណត់ <code>cidr_blocks</code> ត្រឹមជួរដែលស្គាល់ ហើយកំណត់ការកំណត់ public-access-block ទាំងបួនទៅ <code>true</code>។</p>,
        answer: (
          <>
            <p>Findings ពិតពីការ scan ដំបូង (Trivy 0.77)៖</p>
            <pre>
              <code>{IAC_BEFORE}</code>
            </pre>
            <p>ការជួសជុល៖</p>
            <pre>
              <code>{IAC_FIX}</code>
            </pre>
            <p>ការ scan លើកទីពីរ៖</p>
            <pre>
              <code>{IAC_AFTER}</code>
            </pre>
            <p>
              Finding ដែលនៅសល់ ស្នើ customer managed KMS key។ S3 encrypt គ្រប់ object តាមលំនាំដើមរួចហើយ
              ដូច្នេះនេះជាជម្រើស៖ បន្ថែមការកំណត់ SSE-KMS បើអ្នកចង់បាន key policy និង audit trail ផ្ទាល់ខ្លួន
              ឬទទួលយក finding នោះជាមួយហេតុផលជាលាយលក្ខណ៍អក្សរ។
            </p>
          </>
        ),
      },
      {
        title: 'បង្រួម IAM policy ដែលទូលាយពេក',
        goal: 'សរសេរ least-privilege policy សម្រាប់ app ដែលមើលទៅដូចពិត។',
        task: (
          <pre>
            <code>{POLICY_TASK}</code>
          </pre>
        ),
        hint: <p>ដាក់ឈ្មោះសកម្មភាពជាក់លាក់ ហើយប្រើ ARNs ពេញសម្រាប់ bucket path និងតារាង។</p>,
        answer: (
          <>
            <pre>
              <code>{POLICY_ANSWER}</code>
            </pre>
            <p>
              App មិនអាចលុប buckets អាន folders ផ្សេង ឬប៉ះតារាងផ្សេងទៀតបានទេ។ បើ role របស់វាត្រូវបានលួច
              ការខូចខាតត្រូវបានកំណត់ត្រឹមឯកសារទាំងនេះ និងតារាងនេះ។
            </p>
          </>
        ),
      },
      {
        title: 'តើអ្នកណាទទួលខុសត្រូវ?',
        goal: 'អនុវត្ត shared responsibility model ទៅលើស្ថានការណ៍ពិត។',
        task: (
          <>
            <p>សម្រាប់ធាតុនីមួយៗ សម្រេចថា៖ អ្នក ឬអ្នកផ្តល់សេវា?</p>
            <ol type="a">
              <li>Patch Linux kernel លើ EC2 instance។</li>
              <li>Patch database engine លើ Amazon RDS។</li>
              <li>គណនី admin របស់ Google Workspace ដែលគ្មាន MFA។</li>
              <li>Hard disk ខូចក្នុង data centre របស់ AWS។</li>
              <li>Lambda function ដែល log passwords របស់អតិថិជន។</li>
              <li>S3 bucket ដែលមិត្តរួមក្រុមធ្វើឱ្យជាសាធារណៈ។</li>
            </ol>
          </>
        ),
        hint: <p>ប្រើតារាងក្នុងផ្នែកទី 1។ Identity និងទិន្នន័យតែងតែជារបស់អ្នក។</p>,
        answer: (
          <p>
            <strong>a</strong> អ្នក (IaaS: អ្នកជាម្ចាស់ OS)។{' '}
            <strong>b</strong> អ្នកផ្តល់សេវា (managed service) ទោះបីអ្នកជ្រើស maintenance window និង version ក៏ដោយ។{' '}
            <strong>c</strong> អ្នក (គណនីតែងតែជារបស់អ្នក សូម្បីតែក្នុង SaaS)។{' '}
            <strong>d</strong> អ្នកផ្តល់សេវា។{' '}
            <strong>e</strong> អ្នក (កូដ និងទិន្នន័យរបស់អ្នក)។{' '}
            <strong>f</strong> អ្នក (ការចូលប្រើទិន្នន័យរបស់អ្នក)។
          </p>
        ),
      },
    ],
    quiz: [
      {
        question: 'តើការលេចធ្លាយ cloud ភាគច្រើនមកពីណា?',
        options: [
          'ការវាយប្រហារលើ data centres របស់អ្នកផ្តល់សេវា',
          'កំហុសនៅផ្នែកអតិថិជន៖ keys លេចធ្លាយ buckets សាធារណៈ ការកំណត់ identity ខ្សោយ',
          'Encryption algorithms ដែលខូច',
        ],
        correct: 1,
        explanation: 'អ្នកផ្តល់សេវាការពារ infrastructure បានល្អ។ ការលេចធ្លាយជាធម្មតាចាប់ផ្តើមពីរបៀបដែលអតិថិជនកំណត់ identity, storage និងបណ្តាញ។',
      },
      {
        question: 'តើ root user គួរមានអ្វី?',
        options: [
          'Access keys សម្រាប់ scripts',
          'MFA និងគ្មាន access keys ប្រើតែសម្រាប់កិច្ចការគណនីកម្រៗ',
          'Password រួមដែលក្រុមទាំងមូលដឹង',
        ],
        correct: 1,
        explanation: 'Root អាចធ្វើអ្វីៗបានទាំងអស់។ ការពារវាដោយ MFA ខ្លាំង ដក keys របស់វាចេញ ហើយប្រើ identities ផ្សេងសម្រាប់ការងារប្រចាំថ្ងៃ។',
      },
      {
        question: 'តើ Lambda function គួរទទួលសិទ្ធិអាន S3 ដោយរបៀបណា?',
        options: [
          'ដាក់ access key ក្នុង environment variable',
          'ភ្ជាប់ IAM role ជាមួយ policy ដែលមាន scope',
          'ធ្វើឱ្យ bucket ជាសាធារណៈ',
        ],
        correct: 1,
        explanation: 'Role ផ្តល់ credentials រយៈពេលខ្លីដោយស្វ័យប្រវត្តិ ដូច្នេះគ្មាន key អចិន្ត្រៃយ៍ដើម្បីលេចធ្លាយ។',
      },
      {
        question: 'Security group មួយអនុញ្ញាត port 22 ពី 0.0.0.0/0។ តើការជួសជុលល្អបំផុតគឺអ្វី?',
        options: [
          'ប្តូរ SSH ទៅ port 2222',
          'ដក rule នោះចេញ ហើយប្រើ Session Manager ឬ VPN',
          'ប្រើ password វែងជាងនេះ',
        ],
        correct: 1,
        explanation: 'ការប្តូរ port គ្រាន់តែកាត់បន្ថយសំឡេងរំខាន។ ការបិទ port ហើយប្រើផ្លូវចូលដែលមាន identity និង MFA ទើបលុបបំបាត់ការបើកចំហ។',
      },
      {
        question: 'ហេតុអ្វីបើក billing alerts ជាវិធានការសុវត្ថិភាព?',
        options: [
          'វាធ្វើឱ្យគណនីថោកជាង',
          'Key ដែលលួចជាញឹកញាប់ត្រូវបានប្រើសម្រាប់ crypto-mining ហើយការចំណាយលោតឡើងអាចជាសញ្ញាដំបូង',
          'Auditors តម្រូវឱ្យមាន',
        ],
        correct: 1,
        explanation: 'អ្នកវាយប្រហារដែលមាន keys លួច ជាញឹកញាប់បើកម៉ាស៊ីនថ្លៃៗជាច្រើន។ Budget alert អាចចាប់បញ្ហានេះក្នុងរយៈពេលប៉ុន្មានម៉ោង។',
      },
    ],
  },
}
