import type { LocalizedLearn } from '../security/learnTypes'

const DOCKER_LAB = `# 1. A read-only root filesystem
docker run --rm --read-only alpine:3.22 touch /x

# 2. Read-only, but with a writable /tmp
docker run --rm --read-only --tmpfs /tmp alpine:3.22 sh -c 'touch /tmp/x && echo tmp-ok'

# 3. Root without capabilities
docker run --rm --cap-drop ALL alpine:3.22 chown nobody /etc/hostname
docker run --rm alpine:3.22 chown nobody /etc/hostname; echo "exit=$?"

# 4. What capabilities does the process hold?
docker run --rm alpine:3.22 grep CapEff /proc/self/status
docker run --rm --cap-drop ALL alpine:3.22 grep CapEff /proc/self/status

# 5. A non-root user
docker run --rm --user 10001:10001 alpine:3.22 id`

const DOCKER_OUTPUT = `touch: /x: Read-only file system
tmp-ok
chown: /etc/hostname: Operation not permitted
exit=0
CapEff:	00000000a80425fb
CapEff:	0000000000000000
uid=10001 gid=10001 groups=10001`

const PSA_LAB = `kind create cluster --name sec-lab

kubectl create namespace shop
kubectl label namespace shop \\
  pod-security.kubernetes.io/enforce=restricted \\
  pod-security.kubernetes.io/warn=restricted

# A pod that breaks the restricted profile
cat > bad-pod.yaml <<'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: bad
  namespace: shop
spec:
  containers:
    - name: bad
      image: nginx:1.29
      securityContext:
        privileged: true
EOF
kubectl apply -f bad-pod.yaml

# Now apply the hardened Deployment from section 4
# (save it as web.yaml and change the image to one you trust)
kubectl apply -f web.yaml
kubectl -n shop get pods`

const PSA_ANSWER = `Error from server (Forbidden): error when creating "bad-pod.yaml":
pods "bad" is forbidden: violates PodSecurity "restricted:latest":
privileged (container "bad" must not set securityContext.privileged=true),
allowPrivilegeEscalation != false (...),
unrestricted capabilities (...),
runAsNonRoot != true (...),
seccompProfile (...)`

const NETPOL_LAB = `kubectl create namespace netlab
kubectl -n netlab create deployment web --image=nginx:1.29 --port=80
kubectl -n netlab expose deployment web --port=80
kubectl -n netlab rollout status deployment/web

# Before any policy: this prints the nginx welcome page
kubectl -n netlab run probe --rm -i --restart=Never --image=busybox:1.37 \\
  -- wget -qO- -T 3 http://web

# Deny everything in the namespace
cat > deny.yaml <<'EOF'
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: netlab
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
EOF
kubectl apply -f deny.yaml

# Try the same request again
kubectl -n netlab run probe --rm -i --restart=Never --image=busybox:1.37 \\
  -- wget -qO- -T 3 http://web`

const RBAC_LAB = `kubectl -n netlab create serviceaccount reader
kubectl -n netlab create role pod-reader --verb=get,list,watch --resource=pods
kubectl -n netlab create rolebinding reader-pods \\
  --role=pod-reader --serviceaccount=netlab:reader

SA=system:serviceaccount:netlab:reader
kubectl auth can-i list pods     -n netlab  --as=$SA
kubectl auth can-i delete pods   -n netlab  --as=$SA
kubectl auth can-i get secrets   -n netlab  --as=$SA
kubectl auth can-i list pods     -n default --as=$SA`

export const kubernetesLearn: LocalizedLearn = {
  en: {
    summary: {
      minutes: 16,
      level: 'advanced',
      points: [
        'How to think about container security in layers: cloud, cluster, container and code.',
        'Which Docker flags shrink what a broken container can do.',
        'How to write a hardened Kubernetes Deployment and enforce it with Pod Security Admission.',
        'How to limit people and programs with RBAC, and traffic with NetworkPolicy.',
        'How to protect Secrets, turn on audit logs, and scan and watch a cluster.',
      ],
    },
    terms: [
      { term: 'Container', meaning: 'A process isolated with Linux namespaces and cgroups. It shares the host kernel, so it is not a full virtual machine.' },
      { term: 'Capability', meaning: 'One slice of root power, such as changing file owners or binding to low ports. Containers should drop all they do not need.' },
      { term: 'securityContext', meaning: 'The part of a Pod spec that sets the user, capabilities, read-only filesystem and seccomp profile.' },
      { term: 'Pod Security Admission', meaning: 'A built-in Kubernetes check that rejects Pods breaking the privileged, baseline or restricted profile set on a namespace.' },
      { term: 'RBAC', meaning: 'Role-Based Access Control: Roles list allowed actions, and RoleBindings give those Roles to users or service accounts.' },
      { term: 'NetworkPolicy', meaning: 'A rule that says which Pods may talk to which. It only works if the network plugin enforces it.' },
      { term: 'Audit log', meaning: 'The API server’s record of who did what in the cluster, and when.' },
    ],
    exercises: [
      {
        title: 'Feel the Docker hardening flags',
        goal: 'See what --read-only, --cap-drop ALL and --user actually stop.',
        task: (
          <>
            <p>You only need Docker on your own machine. Run each command and note the result:</p>
            <pre>
              <code>{DOCKER_LAB}</code>
            </pre>
            <p>Which commands fail, and why does the second <code>chown</code> succeed?</p>
          </>
        ),
        hint: (
          <p>
            Root inside a container is still root to the kernel, unless its
            capabilities are taken away. <code>CapEff</code> is the set of
            capabilities the process can use right now.
          </p>
        ),
        answer: (
          <>
            <p>Output from a real run:</p>
            <pre>
              <code>{DOCKER_OUTPUT}</code>
            </pre>
            <ul>
              <li><code>--read-only</code> blocks writes everywhere except the <code>tmpfs</code> you add.</li>
              <li>With <code>--cap-drop ALL</code>, even root cannot change file owners, because <code>CAP_CHOWN</code> is gone. Without it, the default capability set allows it.</li>
              <li>A capability mask of all zeros means the process has no special powers left.</li>
            </ul>
          </>
        ),
      },
      {
        title: 'Make Kubernetes reject an unsafe Pod',
        goal: 'Turn on the restricted Pod Security profile and watch it block a privileged Pod.',
        task: (
          <>
            <p>
              Use a local cluster made with <code>kind</code> (needs Docker).
              Nothing here touches a real cluster:
            </p>
            <pre>
              <code>{PSA_LAB}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            The <code>enforce</code> label rejects Pods. The <code>warn</code>{' '}
            label only prints warnings. The restricted profile wants a
            non-root user, no privilege escalation, all capabilities dropped
            and a seccomp profile.
          </p>
        ),
        answer: (
          <>
            <p>The bad Pod is refused with a message like this (shortened):</p>
            <pre>
              <code>{PSA_ANSWER}</code>
            </pre>
            <p>
              The hardened Deployment starts, because it meets every rule. If
              it is refused, read the message: it names each missing setting.
              A common cause is an image that only runs as root.
            </p>
          </>
        ),
      },
      {
        title: 'Least privilege with RBAC and NetworkPolicy',
        goal: 'Check what a service account may do, and cut off Pod traffic with a default-deny policy.',
        task: (
          <>
            <p>
              In the same <code>kind</code> cluster (kind v0.24 or later
              enforces NetworkPolicy), first check permissions:
            </p>
            <pre>
              <code>{RBAC_LAB}</code>
            </pre>
            <p>Then test the network before and after a default-deny policy:</p>
            <pre>
              <code>{NETPOL_LAB}</code>
            </pre>
            <p>What changes after the policy, and what would you add to let the probe reach the web Pod again?</p>
          </>
        ),
        hint: (
          <p>
            The deny policy blocks egress too, and DNS lookups are egress
            traffic to the cluster DNS Pods in <code>kube-system</code>.
          </p>
        ),
        answer: (
          <>
            <p>
              <code>auth can-i</code> answers <code>yes</code>, <code>no</code>,{' '}
              <code>no</code>, <code>no</code>: the Role only allows reading
              Pods, and only in <code>netlab</code>.
            </p>
            <p>
              Before the policy, the probe prints the nginx page. After it,
              the request fails. Because DNS is blocked too, BusyBox usually
              reports <code>wget: bad address &apos;web&apos;</code> rather than
              a timeout.
            </p>
            <p>To open the path again, add three small policies:</p>
            <ul>
              <li>Allow egress from all Pods to <code>kube-dns</code> on port 53, over UDP and TCP.</li>
              <li>Allow egress from the probe to <code>app=web</code> on port 80.</li>
              <li>Allow ingress to <code>app=web</code> from the probe.</li>
            </ul>
            <p>
              Section 6 shows the DNS and ingress rules. Clean up with{' '}
              <code>kind delete cluster --name sec-lab</code>.
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'Why is mounting /var/run/docker.sock into a container dangerous?',
        options: [
          'It makes the container slower',
          'Whoever controls the container can start new privileged containers and take over the host',
          'It only exposes container logs',
        ],
        correct: 1,
        explanation: 'The Docker socket is full control of the Docker daemon, which runs as root. Access to it is access to the host.',
      },
      {
        question: 'You create a Kubernetes Secret. How is it stored in etcd by default?',
        options: [
          'Encrypted with AES-256',
          'Unencrypted, only base64-encoded in the API object',
          'Hashed, so nobody can read it back',
        ],
        correct: 1,
        explanation: 'Secrets are stored unencrypted unless you configure encryption at rest. Base64 is encoding, not protection.',
      },
      {
        question: 'You apply a default-deny NetworkPolicy, but Pods can still talk to each other. What is the most likely reason?',
        options: [
          'The policy needs a restart of every Pod',
          'The network plugin does not enforce NetworkPolicy',
          'NetworkPolicy only works for Services, not Pods',
        ],
        correct: 1,
        explanation: 'The API server accepts NetworkPolicy objects even when nothing enforces them. You need a CNI that supports them, such as Calico or Cilium.',
      },
      {
        question: 'Which namespace label makes Kubernetes reject Pods that break the restricted profile?',
        options: [
          'pod-security.kubernetes.io/warn=restricted',
          'pod-security.kubernetes.io/audit=restricted',
          'pod-security.kubernetes.io/enforce=restricted',
        ],
        correct: 2,
        explanation: 'enforce rejects. warn shows a warning to the user, and audit writes an annotation to the audit log. Both still let the Pod in.',
      },
      {
        question: 'A CI service account only needs to update one Deployment in the shop namespace. What should it get?',
        options: [
          'The cluster-admin ClusterRole, to avoid permission errors',
          'A Role in shop that allows get and patch on deployments, bound with a RoleBinding',
          'The edit ClusterRole bound across the whole cluster',
        ],
        correct: 1,
        explanation: 'Least privilege: a namespaced Role with only the verbs and resources needed. A stolen CI token then cannot touch the rest of the cluster.',
      },
    ],
  },
  km: {
    summary: {
      minutes: 16,
      level: 'advanced',
      points: [
        'របៀបគិតពីសុវត្ថិភាព container ជាស្រទាប់៖ cloud, cluster, container និង code។',
        'Docker flags ណាខ្លះដែលកាត់បន្ថយអ្វីដែល container ដែលត្រូវគេវាយលុក អាចធ្វើបាន។',
        'របៀបសរសេរ Kubernetes Deployment ដែលរឹងមាំ ហើយបង្ខំវាដោយ Pod Security Admission។',
        'របៀបកំណត់សិទ្ធិមនុស្ស និងកម្មវិធីដោយ RBAC និងកំណត់ចរាចរណ៍ដោយ NetworkPolicy។',
        'របៀបការពារ Secrets បើក audit logs ហើយស្កេន និងឃ្លាំមើល cluster។',
      ],
    },
    terms: [
      { term: 'Container', meaning: 'Process ដែលត្រូវបានញែកដោយ Linux namespaces និង cgroups។ វាចែក kernel ជាមួយ host ដូច្នេះវាមិនមែនជា virtual machine ពេញលេញទេ។' },
      { term: 'Capability', meaning: 'ផ្នែកមួយនៃអំណាច root ដូចជាការប្តូរម្ចាស់ឯកសារ ឬការភ្ជាប់ទៅ ports ទាប។ Containers គួរបោះចោលអ្វីដែលវាមិនត្រូវការ។' },
      { term: 'securityContext', meaning: 'ផ្នែកនៃ Pod spec ដែលកំណត់ user, capabilities, filesystem អានបានតែប៉ុណ្ណោះ និង seccomp profile។' },
      { term: 'Pod Security Admission', meaning: 'ការត្រួតពិនិត្យដែលភ្ជាប់មកជាមួយ Kubernetes ដែលបដិសេធ Pods ដែលល្មើស profile privileged, baseline ឬ restricted ដែលកំណត់លើ namespace។' },
      { term: 'RBAC', meaning: 'Role-Based Access Control៖ Roles រាយសកម្មភាពដែលអនុញ្ញាត ហើយ RoleBindings ផ្តល់ Roles ទាំងនោះទៅ users ឬ service accounts។' },
      { term: 'NetworkPolicy', meaning: 'ច្បាប់ដែលកំណត់ថា Pods ណាអាចទាក់ទងជាមួយ Pods ណា។ វាដំណើរការតែពេល network plugin បង្ខំវាប៉ុណ្ណោះ។' },
      { term: 'Audit log', meaning: 'កំណត់ត្រារបស់ API server អំពីថាអ្នកណាបានធ្វើអ្វីក្នុង cluster និងនៅពេលណា។' },
    ],
    exercises: [
      {
        title: 'សាកល្បង Docker hardening flags',
        goal: 'មើលថា --read-only, --cap-drop ALL និង --user ពិតជាបញ្ឈប់អ្វីខ្លះ។',
        task: (
          <>
            <p>អ្នកត្រូវការតែ Docker លើម៉ាស៊ីនផ្ទាល់ខ្លួនប៉ុណ្ណោះ។ ដំណើរការ command នីមួយៗ ហើយកត់លទ្ធផល៖</p>
            <pre>
              <code>{DOCKER_LAB}</code>
            </pre>
            <p>Commands ណាខ្លះបរាជ័យ ហើយហេតុអ្វី <code>chown</code> ទីពីរជោគជ័យ?</p>
          </>
        ),
        hint: (
          <p>
            Root នៅក្នុង container នៅតែជា root ចំពោះ kernel លុះត្រាតែ capabilities
            របស់វាត្រូវបានដកចេញ។ <code>CapEff</code> គឺជាសំណុំ capabilities ដែល
            process អាចប្រើបានឥឡូវនេះ។
          </p>
        ),
        answer: (
          <>
            <p>លទ្ធផលពីការដំណើរការពិត៖</p>
            <pre>
              <code>{DOCKER_OUTPUT}</code>
            </pre>
            <ul>
              <li><code>--read-only</code> រារាំងការសរសេរគ្រប់កន្លែង លើកលែងតែ <code>tmpfs</code> ដែលអ្នកបន្ថែម។</li>
              <li>ជាមួយ <code>--cap-drop ALL</code> សូម្បីតែ root ក៏មិនអាចប្តូរម្ចាស់ឯកសារបានដែរ ព្រោះ <code>CAP_CHOWN</code> បាត់ហើយ។ បើគ្មាន flag នេះ សំណុំ capabilities លំនាំដើមអនុញ្ញាតវា។</li>
              <li>Capability mask ដែលសុទ្ធតែលេខសូន្យ មានន័យថា process គ្មានអំណាចពិសេសអ្វីនៅសល់ទេ។</li>
            </ul>
          </>
        ),
      },
      {
        title: 'ធ្វើឱ្យ Kubernetes បដិសេធ Pod ដែលមិនមានសុវត្ថិភាព',
        goal: 'បើក Pod Security profile restricted ហើយមើលវារារាំង Pod ដែល privileged។',
        task: (
          <>
            <p>
              ប្រើ cluster ក្នុងម៉ាស៊ីនដែលបង្កើតដោយ <code>kind</code> (ត្រូវការ Docker)។
              គ្មានអ្វីនៅទីនេះប៉ះពាល់ cluster ពិតទេ៖
            </p>
            <pre>
              <code>{PSA_LAB}</code>
            </pre>
          </>
        ),
        hint: (
          <p>
            Label <code>enforce</code> បដិសេធ Pods។ Label <code>warn</code>{' '}
            គ្រាន់តែបង្ហាញការព្រមាន។ Profile restricted តម្រូវឱ្យមាន user មិនមែន root,
            គ្មាន privilege escalation, បោះចោល capabilities ទាំងអស់ និងមាន seccomp profile។
          </p>
        ),
        answer: (
          <>
            <p>Pod អាក្រក់ត្រូវបានបដិសេធ ជាមួយសារប្រហាក់ប្រហែលនេះ (កាត់ខ្លី)៖</p>
            <pre>
              <code>{PSA_ANSWER}</code>
            </pre>
            <p>
              Deployment ដែលរឹងមាំចាប់ផ្តើមបាន ព្រោះវាបំពេញគ្រប់ច្បាប់។ បើវាត្រូវបានបដិសេធ
              សូមអានសារ៖ វាប្រាប់ឈ្មោះ setting នីមួយៗដែលខ្វះ។ មូលហេតុទូទៅគឺ image
              ដែលដំណើរការបានតែជា root។
            </p>
          </>
        ),
      },
      {
        title: 'សិទ្ធិតិចបំផុតជាមួយ RBAC និង NetworkPolicy',
        goal: 'ពិនិត្យថា service account អាចធ្វើអ្វីបាន ហើយកាត់ចរាចរណ៍ Pod ដោយ policy default-deny។',
        task: (
          <>
            <p>
              ក្នុង cluster <code>kind</code> ដដែល (kind v0.24 ឬថ្មីជាងនេះបង្ខំ
              NetworkPolicy) ពិនិត្យសិទ្ធិជាមុនសិន៖
            </p>
            <pre>
              <code>{RBAC_LAB}</code>
            </pre>
            <p>បន្ទាប់មកតេស្ត network មុន និងក្រោយ policy default-deny៖</p>
            <pre>
              <code>{NETPOL_LAB}</code>
            </pre>
            <p>តើអ្វីផ្លាស់ប្តូរក្រោយ policy ហើយអ្នកនឹងបន្ថែមអ្វី ដើម្បីឱ្យ probe ទៅដល់ web Pod វិញ?</p>
          </>
        ),
        hint: (
          <p>
            Policy deny រារាំង egress ផងដែរ ហើយការរកមើល DNS គឺជាចរាចរណ៍ egress
            ទៅកាន់ cluster DNS Pods ក្នុង <code>kube-system</code>។
          </p>
        ),
        answer: (
          <>
            <p>
              <code>auth can-i</code> ឆ្លើយ <code>yes</code>, <code>no</code>,{' '}
              <code>no</code>, <code>no</code>៖ Role អនុញ្ញាតតែការអាន Pods
              ហើយតែក្នុង <code>netlab</code> ប៉ុណ្ណោះ។
            </p>
            <p>
              មុន policy, probe បង្ហាញទំព័រ nginx។ ក្រោយ policy, request បរាជ័យ។
              ដោយសារ DNS ក៏ត្រូវបានរារាំងដែរ BusyBox ជាធម្មតារាយការណ៍{' '}
              <code>wget: bad address &apos;web&apos;</code> ជាជាង timeout។
            </p>
            <p>ដើម្បីបើកផ្លូវវិញ សូមបន្ថែម policies តូចៗបី៖</p>
            <ul>
              <li>អនុញ្ញាត egress ពីគ្រប់ Pods ទៅ <code>kube-dns</code> លើ port 53 តាម UDP និង TCP។</li>
              <li>អនុញ្ញាត egress ពី probe ទៅ <code>app=web</code> លើ port 80។</li>
              <li>អនុញ្ញាត ingress ទៅ <code>app=web</code> ពី probe។</li>
            </ul>
            <p>
              ផ្នែកទី 6 បង្ហាញច្បាប់ DNS និង ingress។ សម្អាតដោយ{' '}
              <code>kind delete cluster --name sec-lab</code>។
            </p>
          </>
        ),
      },
    ],
    quiz: [
      {
        question: 'ហេតុអ្វីការ mount /var/run/docker.sock ចូលក្នុង container មានគ្រោះថ្នាក់?',
        options: [
          'វាធ្វើឱ្យ container យឺត',
          'អ្នកដែលគ្រប់គ្រង container អាចចាប់ផ្តើម containers privileged ថ្មី ហើយកាន់កាប់ host',
          'វាបង្ហាញតែ logs របស់ container ប៉ុណ្ណោះ',
        ],
        correct: 1,
        explanation: 'Docker socket គឺជាការគ្រប់គ្រងពេញលេញលើ Docker daemon ដែលដំណើរការជា root។ ការចូលប្រើវា គឺជាការចូលប្រើ host។',
      },
      {
        question: 'អ្នកបង្កើត Kubernetes Secret មួយ។ តាមលំនាំដើម តើវាត្រូវបានរក្សាទុកក្នុង etcd យ៉ាងដូចម្តេច?',
        options: [
          'Encrypt ដោយ AES-256',
          'មិន encrypt ទេ គ្រាន់តែ encode ជា base64 ក្នុង API object',
          'Hash ដូច្នេះគ្មាននរណាអាចអានវាវិញបាន',
        ],
        correct: 1,
        explanation: 'Secrets ត្រូវបានរក្សាទុកដោយមិន encrypt លុះត្រាតែអ្នកកំណត់ encryption at rest។ Base64 គឺជាការ encode មិនមែនជាការការពារទេ។',
      },
      {
        question: 'អ្នកដាក់ NetworkPolicy default-deny ប៉ុន្តែ Pods នៅតែទាក់ទងគ្នាបាន។ តើមូលហេតុទំនងបំផុតគឺអ្វី?',
        options: [
          'Policy ត្រូវការ restart គ្រប់ Pod',
          'Network plugin មិនបង្ខំ NetworkPolicy',
          'NetworkPolicy ដំណើរការតែសម្រាប់ Services មិនមែន Pods',
        ],
        correct: 1,
        explanation: 'API server ទទួលយក NetworkPolicy objects ទោះបីគ្មានអ្វីបង្ខំវាក៏ដោយ។ អ្នកត្រូវការ CNI ដែលគាំទ្រវា ដូចជា Calico ឬ Cilium។',
      },
      {
        question: 'Namespace label មួយណាធ្វើឱ្យ Kubernetes បដិសេធ Pods ដែលល្មើស profile restricted?',
        options: [
          'pod-security.kubernetes.io/warn=restricted',
          'pod-security.kubernetes.io/audit=restricted',
          'pod-security.kubernetes.io/enforce=restricted',
        ],
        correct: 2,
        explanation: 'enforce បដិសេធ។ warn បង្ហាញការព្រមានទៅ user ហើយ audit សរសេរ annotation ទៅ audit log។ ទាំងពីរនៅតែអនុញ្ញាតឱ្យ Pod ចូល។',
      },
      {
        question: 'CI service account មួយត្រូវការតែ update Deployment មួយក្នុង namespace shop។ តើវាគួរទទួលបានអ្វី?',
        options: [
          'ClusterRole cluster-admin ដើម្បីជៀសវាងកំហុសសិទ្ធិ',
          'Role មួយក្នុង shop ដែលអនុញ្ញាត get និង patch លើ deployments ភ្ជាប់ដោយ RoleBinding',
          'ClusterRole edit ដែលភ្ជាប់លើ cluster ទាំងមូល',
        ],
        correct: 1,
        explanation: 'សិទ្ធិតិចបំផុត៖ Role ក្នុង namespace ដែលមានតែ verbs និង resources ដែលត្រូវការ។ ពេលនោះ CI token ដែលត្រូវគេលួច មិនអាចប៉ះពាល់ផ្នែកផ្សេងទៀតនៃ cluster បានទេ។',
      },
    ],
  },
}
