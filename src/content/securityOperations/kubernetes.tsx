import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'
import { KeyTerms, Practice, Quiz, Summary } from '../learn'
import { kubernetesLearn as learn } from './kubernetesLearn'

const DOCKER_RUN = `docker run --rm \\
  --read-only --tmpfs /tmp \\
  --cap-drop ALL \\
  --security-opt no-new-privileges \\
  --user 10001:10001 \\
  --memory 256m --pids-limit 200 \\
  -p 127.0.0.1:8080:8080 \\
  ghcr.io/example/web@sha256:<digest>`

const DEPLOYMENT = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: shop
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        fsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: web
          image: ghcr.io/example/web@sha256:<digest>
          ports:
            - containerPort: 8080
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              memory: 256Mi
          volumeMounts:
            - name: tmp
              mountPath: /tmp
      volumes:
        - name: tmp
          emptyDir: {}`

const NAMESPACE = `apiVersion: v1
kind: Namespace
metadata:
  name: shop
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/enforce-version: latest
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted`

const PSA_DRY_RUN = `# What would break if every namespace enforced "restricted"?
kubectl label --dry-run=server --overwrite ns --all \\
  pod-security.kubernetes.io/enforce=restricted`

const NETPOL = `# 1. Deny all traffic in and out of every Pod in the namespace
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: shop
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
---
# 2. Let every Pod look up names in the cluster DNS
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: shop
spec:
  podSelector: {}
  policyTypes: ["Egress"]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53
---
# 3. Let the ingress controller reach the web Pods on 8080 only
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-from-ingress
  namespace: shop
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: ingress-nginx
      ports:
        - protocol: TCP
          port: 8080`

const RBAC = `apiVersion: v1
kind: ServiceAccount
metadata:
  name: deploy-bot
  namespace: shop
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: shop
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    resourceNames: ["web"]
    verbs: ["get", "patch"]
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: deploy-bot-deployer
  namespace: shop
subjects:
  - kind: ServiceAccount
    name: deploy-bot
    namespace: shop
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deployer`

const CAN_I = `SA=system:serviceaccount:shop:deploy-bot

kubectl auth can-i patch deployments/web -n shop --as=$SA   # yes
kubectl auth can-i delete deployments    -n shop --as=$SA   # no
kubectl auth can-i get secrets           -n shop --as=$SA   # no
kubectl auth can-i --list                -n shop --as=$SA

# Who can read Secrets in this namespace? (needs the kubectl-who-can plugin)
kubectl who-can get secrets -n shop`

const ENCRYPTION = `# /etc/kubernetes/enc/encryption-config.yaml
# Passed to kube-apiserver with --encryption-provider-config
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      # Preferred: KMS v2, with the key held in a cloud KMS or HSM
      - kms:
          apiVersion: v2
          name: cloud-kms
          endpoint: unix:///var/run/kms-plugin/socket.sock
          timeout: 3s
      # Lets the API server still read Secrets written before encryption
      - identity: {}`

const REWRITE = `# After turning encryption on, rewrite existing Secrets so they get encrypted
kubectl get secrets --all-namespaces -o json | kubectl replace -f -`

const AUDIT = `# /etc/kubernetes/audit-policy.yaml
# Passed with --audit-policy-file and --audit-log-path
apiVersion: audit.k8s.io/v1
kind: Policy
omitStages: ["RequestReceived"]
rules:
  # The first matching rule wins, so put the "ignore" rules first
  - level: None
    users: ["system:kube-proxy"]
    verbs: ["watch"]
  # Who touched Secrets: metadata only, never the values
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets", "configmaps"]
  # Full detail for permission changes
  - level: RequestResponse
    resources:
      - group: "rbac.authorization.k8s.io"
        resources: ["roles", "rolebindings", "clusterroles", "clusterrolebindings"]
  # Everything else: who, what, when
  - level: Metadata`

const VAP = `apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: require-image-digest
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: ["apps"]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["deployments"]
  validations:
    - expression: >-
        object.spec.template.spec.containers.all(c, c.image.contains('@sha256:'))
      message: "Images must be pinned by digest (image@sha256:...)."
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: require-image-digest-shop
spec:
  policyName: require-image-digest
  validationActions: ["Deny"]
  matchResources:
    namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: shop`

const SCANNERS = `# CIS Kubernetes Benchmark checks, run as a Job inside the cluster
kubectl apply -f https://raw.githubusercontent.com/aquasecurity/kube-bench/main/job.yaml
kubectl logs job/kube-bench

# Misconfigurations and vulnerable images across the cluster
trivy k8s --report summary
trivy k8s --compliance=k8s-pss-baseline --report summary

# Posture scan, or a single manifest before you apply it
kubescape scan
kubescape scan web.yaml

# Runtime detection: Falco watches system calls and raises alerts
helm repo add falcosecurity https://falcosecurity.github.io/charts
helm repo update
helm install falco falcosecurity/falco --namespace falco --create-namespace`

const K8S = 'https://kubernetes.io/docs'

const references = [
  { href: `${K8S}/concepts/security/overview/`, en: 'Kubernetes: security overview', km: 'Kubernetes: ទិដ្ឋភាពទូទៅសុវត្ថិភាព' },
  { href: `${K8S}/concepts/security/security-checklist/`, en: 'Kubernetes: security checklist', km: 'Kubernetes: បញ្ជីពិនិត្យសុវត្ថិភាព' },
  { href: `${K8S}/tasks/configure-pod-container/security-context/`, en: 'Configure a security context for a Pod', km: 'កំណត់ security context សម្រាប់ Pod' },
  { href: `${K8S}/concepts/security/pod-security-standards/`, en: 'Pod Security Standards', km: 'Pod Security Standards' },
  { href: `${K8S}/concepts/security/pod-security-admission/`, en: 'Pod Security Admission', km: 'Pod Security Admission' },
  { href: `${K8S}/tutorials/security/seccomp/`, en: 'Restrict system calls with seccomp', km: 'កំណត់ system calls ដោយ seccomp' },
  { href: `${K8S}/reference/access-authn-authz/rbac/`, en: 'Using RBAC authorization', km: 'ការប្រើ RBAC authorization' },
  { href: `${K8S}/concepts/security/rbac-good-practices/`, en: 'RBAC good practices', km: 'ការអនុវត្តល្អសម្រាប់ RBAC' },
  { href: `${K8S}/concepts/services-networking/network-policies/`, en: 'Network policies', km: 'Network policies' },
  { href: `${K8S}/concepts/configuration/secret/`, en: 'Secrets', km: 'Secrets' },
  { href: `${K8S}/concepts/security/secrets-good-practices/`, en: 'Good practices for Kubernetes Secrets', km: 'ការអនុវត្តល្អសម្រាប់ Kubernetes Secrets' },
  { href: `${K8S}/tasks/administer-cluster/encrypt-data/`, en: 'Encrypting confidential data at rest', km: 'ការ encrypt ទិន្នន័យសម្ងាត់ពេលរក្សាទុក' },
  { href: `${K8S}/tasks/debug/debug-cluster/audit/`, en: 'Auditing', km: 'Auditing' },
  { href: `${K8S}/reference/access-authn-authz/validating-admission-policy/`, en: 'Validating Admission Policy', km: 'Validating Admission Policy' },
  { href: 'https://docs.docker.com/engine/security/', en: 'Docker Engine security', km: 'សុវត្ថិភាព Docker Engine' },
  { href: 'https://docs.docker.com/reference/cli/docker/container/run/', en: 'docker container run reference', km: 'ឯកសារយោង docker container run' },
  { href: 'https://kind.sigs.k8s.io/docs/user/quick-start/', en: 'kind quick start', km: 'kind quick start' },
  { href: 'https://www.cisecurity.org/benchmark/kubernetes', en: 'CIS Kubernetes Benchmark', km: 'CIS Kubernetes Benchmark' },
  { href: 'https://github.com/aquasecurity/kube-bench', en: 'kube-bench', km: 'kube-bench' },
  { href: 'https://trivy.dev/latest/docs/target/kubernetes/', en: 'Trivy: Kubernetes scanning', km: 'Trivy: ការស្កេន Kubernetes' },
  { href: 'https://kubescape.io/docs/', en: 'Kubescape', km: 'Kubescape' },
  { href: 'https://falco.org/docs/', en: 'Falco', km: 'Falco' },
  { href: 'https://kyverno.io/docs/', en: 'Kyverno', km: 'Kyverno' },
  { href: 'https://open-policy-agent.github.io/gatekeeper/website/docs/', en: 'OPA Gatekeeper', km: 'OPA Gatekeeper' },
  { href: 'https://external-secrets.io/latest/', en: 'External Secrets Operator', km: 'External Secrets Operator' },
]

export const kubernetesDoc: Doc = {
  id: 'doc-secops-kubernetes',
  slug: 'secops-kubernetes',
  title: {
    en: 'Container and Kubernetes Security',
    km: 'សុវត្ថិភាព Container និង Kubernetes',
  },
  categoryId: 'security-operations',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A container is a normal Linux process with walls around it, and the
          walls are only as strong as the settings you give it. Kubernetes adds
          many more settings and a powerful API that attackers want to reach.
          This page goes from the image and the container up to the cluster:
          how to run containers with as little power as possible, how to make
          Kubernetes enforce that, and how to control access, traffic, Secrets
          and logs.
        </p>

        <Summary lang="en" {...learn.en.summary} />
        <KeyTerms lang="en" terms={learn.en.terms} />

        <div className="doc__note">
          Try everything here on a local cluster first, such as{' '}
          <code>kind</code> or <code>minikube</code>. Changes like Pod Security
          enforcement and default-deny network policies can stop running
          workloads on a real cluster if you apply them without testing.
        </div>

        <h2>1. Think in layers</h2>
        <p>
          A common way to think about cloud native security is four layers,
          often called the 4C model. Each layer trusts the one around it, so a
          weak outer layer undoes the work inside it.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Layer</th>
                <th>What you secure</th>
                <th>Examples</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Cloud</td>
                <td>The accounts, network and machines the cluster runs on</td>
                <td>IAM, private API endpoint, firewall rules, node updates</td>
              </tr>
              <tr>
                <td>Cluster</td>
                <td>The Kubernetes API and its settings</td>
                <td>RBAC, Pod Security Admission, NetworkPolicy, audit logs, encrypted Secrets</td>
              </tr>
              <tr>
                <td>Container</td>
                <td>Images and how they run</td>
                <td>Minimal images, non-root user, dropped capabilities, read-only filesystem</td>
              </tr>
              <tr>
                <td>Code</td>
                <td>Your application</td>
                <td>Input validation, dependency updates, secrets handling, TLS</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The cloud layer is covered in{' '}
          <Link to="/docs/secops-cloud-security">Cloud Security</Link>, and
          host hardening in{' '}
          <Link to="/docs/security-server-hardening">Linux Server Hardening</Link>.
          This page focuses on the middle two layers.
        </p>

        <h2>2. Start with a small, known image</h2>
        <p>
          Every package in an image is something that can have a vulnerability.
          Keep images small and know exactly what you run:
        </p>
        <ul>
          <li>Build on a minimal base (distroless, Alpine, or a slim distribution image) and use multi-stage builds so compilers stay out of the final image.</li>
          <li>Set a non-root <code>USER</code> in the Dockerfile, so the image does not need root at all.</li>
          <li>Refer to images by digest (<code>image@sha256:...</code>), not only by tag. A tag can be moved to different content; a digest cannot.</li>
          <li>Scan images in CI and again on a schedule, because new vulnerabilities are found in old images.</li>
        </ul>
        <p>
          Image signing, SBOMs and scanning are covered in detail in{' '}
          <Link to="/docs/security-supply-chain">Supply Chain and CI/CD Security</Link>.
        </p>

        <h2>3. Run containers with less power</h2>
        <p>
          Containers share the host kernel. If an attacker breaks into your
          app, the container settings decide how much more they can do. This
          Docker command shows the main settings:
        </p>
        <pre>
          <code>{DOCKER_RUN}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Flag</th>
                <th>What it stops</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>--read-only</code> + <code>--tmpfs /tmp</code></td>
                <td>Writing or replacing files in the image, such as dropping a tool or changing a script</td>
              </tr>
              <tr>
                <td><code>--cap-drop ALL</code></td>
                <td>Root powers such as changing file owners, raw network access and binding low ports</td>
              </tr>
              <tr>
                <td><code>--security-opt no-new-privileges</code></td>
                <td>Gaining privileges through setuid programs like <code>sudo</code></td>
              </tr>
              <tr>
                <td><code>--user 10001:10001</code></td>
                <td>Running as root inside the container</td>
              </tr>
              <tr>
                <td><code>--memory</code>, <code>--pids-limit</code></td>
                <td>One container using all memory or starting endless processes</td>
              </tr>
              <tr>
                <td><code>-p 127.0.0.1:8080:8080</code></td>
                <td>Exposing the port on every network interface (Docker ports bypass ufw)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Never use these unless you fully understand the risk:</p>
        <ul>
          <li><code>--privileged</code>: turns off almost all isolation. A privileged container can usually take over the host.</li>
          <li><code>-v /var/run/docker.sock:/var/run/docker.sock</code>: gives full control of the Docker daemon, which runs as root. That is root on the host.</li>
          <li><code>--network host</code>, <code>--pid host</code>: share the host&apos;s network or process list with the container.</li>
          <li>Mounting host paths such as <code>/</code>, <code>/etc</code> or <code>/var/lib/kubelet</code>.</li>
        </ul>
        <p>
          Also remember that membership of the <code>docker</code> group is
          equal to root on that machine.
        </p>

        <h2>4. A hardened Pod in Kubernetes</h2>
        <p>
          In Kubernetes, the same ideas live in the Pod&apos;s{' '}
          <code>securityContext</code>. This Deployment meets the{' '}
          <em>restricted</em> Pod Security Standard:
        </p>
        <pre>
          <code>{DEPLOYMENT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Setting</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>runAsNonRoot</code>, <code>runAsUser</code></td>
                <td>The kubelet refuses to start the container as root.</td>
              </tr>
              <tr>
                <td><code>allowPrivilegeEscalation: false</code></td>
                <td>A process cannot gain more privileges than its parent, for example through setuid files.</td>
              </tr>
              <tr>
                <td><code>capabilities.drop: [&quot;ALL&quot;]</code></td>
                <td>Removes all root powers. Add back only <code>NET_BIND_SERVICE</code> if you truly need a port below 1024.</td>
              </tr>
              <tr>
                <td><code>readOnlyRootFilesystem: true</code></td>
                <td>The image cannot be changed at runtime. The <code>emptyDir</code> at <code>/tmp</code> gives the app a place to write.</td>
              </tr>
              <tr>
                <td><code>seccompProfile: RuntimeDefault</code></td>
                <td>Blocks rarely used, risky system calls using the container runtime&apos;s default filter.</td>
              </tr>
              <tr>
                <td><code>automountServiceAccountToken: false</code></td>
                <td>The Pod gets no Kubernetes API token unless it needs one.</td>
              </tr>
              <tr>
                <td><code>resources</code></td>
                <td>Requests help scheduling; the memory limit stops one Pod from starving its node.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>5. Enforce it with Pod Security Admission</h2>
        <p>
          Writing safe Pods is good. Making unsafe Pods impossible is better.
          Pod Security Admission is built into Kubernetes and is turned on by
          labels on each namespace. There are three levels:
        </p>
        <ul>
          <li><strong>privileged</strong>: no restrictions. Only for trusted system namespaces.</li>
          <li><strong>baseline</strong>: blocks known privilege escalations, such as privileged containers and host namespaces.</li>
          <li><strong>restricted</strong>: also requires non-root, dropped capabilities and a seccomp profile. Use it for application namespaces.</li>
        </ul>
        <pre>
          <code>{NAMESPACE}</code>
        </pre>
        <p>
          <code>enforce</code> rejects Pods, <code>warn</code> shows a warning
          to whoever applies them, and <code>audit</code> records an annotation
          in the audit log. Before you enforce on an existing cluster, check
          what would break:
        </p>
        <pre>
          <code>{PSA_DRY_RUN}</code>
        </pre>
        <p>
          A safe roll-out is to set <code>warn</code> and <code>audit</code>{' '}
          first, fix the workloads they report, then add <code>enforce</code>.
        </p>

        <h2>6. Control traffic with NetworkPolicy</h2>
        <p>
          By default every Pod can talk to every other Pod in the cluster. If
          one is broken into, the attacker can reach all the others, including
          databases. A NetworkPolicy changes that. Start by denying everything
          in a namespace, then allow only the paths you need:
        </p>
        <pre>
          <code>{NETPOL}</code>
        </pre>
        <div className="doc__note">
          Kubernetes accepts NetworkPolicy objects even when nothing enforces
          them. You need a network plugin (CNI) that supports them, such as
          Calico or Cilium; on managed clusters check that the feature is
          turned on. Always test that a blocked connection really fails.
        </div>
        <p>
          The same default-deny thinking applies outside the cluster too; see{' '}
          <Link to="/docs/network-firewalls">Firewalls and Segmentation</Link>.
        </p>

        <h2>7. Least privilege with RBAC</h2>
        <p>
          Every person, CI job and program that calls the Kubernetes API should
          get only what it needs, in the namespace it needs. Prefer a{' '}
          <code>Role</code> and <code>RoleBinding</code> (one namespace) over a{' '}
          <code>ClusterRole</code> and <code>ClusterRoleBinding</code> (the
          whole cluster).
        </p>
        <pre>
          <code>{RBAC}</code>
        </pre>
        <p>Check the result instead of guessing:</p>
        <pre>
          <code>{CAN_I}</code>
        </pre>
        <p>These permissions are close to cluster-admin, so give them out with great care:</p>
        <ul>
          <li><code>get</code>/<code>list</code> on <code>secrets</code>, which reveals every credential in the namespace.</li>
          <li><code>create</code> on <code>pods</code> or workloads, since a new Pod can mount any Secret and service account in its namespace.</li>
          <li><code>escalate</code>, <code>bind</code> and <code>impersonate</code>, which let a user grant themselves more.</li>
          <li>Any wildcard (<code>*</code>) in verbs or resources.</li>
        </ul>

        <h2>8. Protect Secrets</h2>
        <p>
          A Kubernetes Secret is only base64-encoded. By default it is stored
          unencrypted in etcd, and anyone who can read it through the API, or
          create a Pod in its namespace, can see its value. Protect it in three
          ways:
        </p>
        <ol>
          <li>
            <strong>Encrypt at rest.</strong> On managed clusters, turn on
            envelope encryption with the cloud KMS. On clusters you run
            yourself, give the API server an encryption configuration:
          </li>
        </ol>
        <pre>
          <code>{ENCRYPTION}</code>
        </pre>
        <pre>
          <code>{REWRITE}</code>
        </pre>
        <ol start={2}>
          <li><strong>Limit who can read them</strong> with RBAC, as in section 7.</li>
          <li>
            <strong>Keep the source of truth outside the cluster</strong> in a
            secret manager, and sync it in with the External Secrets Operator
            or a CSI driver. Mount Secrets as files rather than environment
            variables where you can, since environment variables leak into
            crash dumps and child processes.
          </li>
        </ol>
        <p>
          General advice on secrets is in{' '}
          <Link to="/docs/security-secrets">Managing Secrets and API Keys</Link>.
        </p>

        <h2>9. Lock down the API server and keep audit logs</h2>
        <ul>
          <li>Keep the API endpoint private, or limit it to known IP ranges. It should not be open to the whole internet.</li>
          <li>Sign people in through your identity provider (OIDC) with short-lived credentials, not shared kubeconfig files with long-lived certificates.</li>
          <li>Never expose the kubelet API, etcd or the dashboard publicly.</li>
          <li>Keep Kubernetes on a supported minor version and update nodes regularly.</li>
        </ul>
        <p>
          Audit logs record who did what through the API. Managed clusters
          offer them as a setting. On clusters you run yourself, pass a
          policy file to the API server:
        </p>
        <pre>
          <code>{AUDIT}</code>
        </pre>
        <p>
          Send the logs off the cluster to your log platform and alert on
          events like new ClusterRoleBindings, reads of many Secrets, or{' '}
          <code>exec</code> into Pods. See{' '}
          <Link to="/docs/secops-logging">Logging and SIEM</Link>.
        </p>

        <h2>10. Write your own rules with admission policies</h2>
        <p>
          Pod Security Admission covers the basics. For your own rules, such as
          &ldquo;images must come from our registry&rdquo; or &ldquo;images
          must be pinned by digest&rdquo;, use an admission policy.{' '}
          <code>ValidatingAdmissionPolicy</code> is built in and stable since
          Kubernetes 1.30; rules are written in CEL:
        </p>
        <pre>
          <code>{VAP}</code>
        </pre>
        <p>
          Kyverno (policies in YAML) and OPA Gatekeeper (policies in Rego) are
          popular add-ons when you need to change objects as well as check
          them, or want a large library of ready-made policies.
        </p>

        <h2>11. Scan the cluster and watch it run</h2>
        <p>
          Configuration drifts and new vulnerabilities appear, so check the
          cluster on a schedule, and watch what containers actually do:
        </p>
        <pre>
          <code>{SCANNERS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Tool</th>
                <th>What it checks</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>kube-bench</td>
                <td>Nodes and control plane against the CIS Kubernetes Benchmark</td>
              </tr>
              <tr>
                <td>Trivy</td>
                <td>Vulnerable images, misconfigurations and exposed secrets in workloads</td>
              </tr>
              <tr>
                <td>Kubescape</td>
                <td>Cluster and manifest posture against frameworks such as NSA-CISA and MITRE</td>
              </tr>
              <tr>
                <td>Falco</td>
                <td>Live behaviour: a shell started in a container, reads of sensitive files, unexpected network connections</td>
              </tr>
            </tbody>
          </table>
        </div>

        <Practice lang="en" exercises={learn.en.exercises} />
        <Quiz lang="en" questions={learn.en.quiz} />

        <h2>Checklist</h2>
        <ul>
          <li>Images are minimal, run as a non-root user, are pinned by digest and are scanned.</li>
          <li>No container runs privileged, mounts the Docker socket or uses the host network.</li>
          <li>Every Pod drops all capabilities, blocks privilege escalation, uses a read-only root filesystem and RuntimeDefault seccomp.</li>
          <li>Application namespaces enforce the restricted Pod Security level.</li>
          <li>Each namespace has a default-deny NetworkPolicy, and the CNI enforces it.</li>
          <li>RBAC uses namespaced Roles with exact verbs; nobody has wildcards or cluster-admin without need.</li>
          <li>Secrets are encrypted at rest, few can read them, and the source of truth is a secret manager.</li>
          <li>The API server is not open to the internet, and people sign in with short-lived credentials.</li>
          <li>Audit logging is on and the logs leave the cluster.</li>
          <li>kube-bench or Kubescape runs on a schedule, and Falco or similar watches runtime behaviour.</li>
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
          Container គឺជា Linux process ធម្មតាដែលមានជញ្ជាំងព័ទ្ធជុំវិញ ហើយជញ្ជាំងទាំងនោះរឹងមាំត្រឹមតែ
          settings ដែលអ្នកផ្តល់ឱ្យវាប៉ុណ្ណោះ។ Kubernetes បន្ថែម settings ជាច្រើនទៀត និង API
          ដ៏មានអំណាចមួយដែលអ្នកវាយប្រហារចង់ចូលដល់។ ទំព័រនេះចាប់ពី image និង container រហូតដល់ cluster៖
          របៀបដំណើរការ containers ដោយមានអំណាចតិចបំផុត របៀបធ្វើឱ្យ Kubernetes បង្ខំរឿងនោះ
          និងរបៀបគ្រប់គ្រងការចូលប្រើ ចរាចរណ៍ Secrets និង logs។
        </p>

        <Summary lang="km" {...learn.km.summary} />
        <KeyTerms lang="km" terms={learn.km.terms} />

        <div className="doc__note">
          សាកល្បងអ្វីៗទាំងអស់នៅទីនេះលើ cluster ក្នុងម៉ាស៊ីនជាមុនសិន ដូចជា <code>kind</code> ឬ{' '}
          <code>minikube</code>។ ការផ្លាស់ប្តូរដូចជាការបង្ខំ Pod Security និង network policies
          default-deny អាចបញ្ឈប់ workloads ដែលកំពុងដំណើរការលើ cluster ពិត បើអ្នកដាក់វាដោយមិនបានតេស្ត។
        </div>

        <h2>1. គិតជាស្រទាប់</h2>
        <p>
          វិធីទូទៅមួយក្នុងការគិតពីសុវត្ថិភាព cloud native គឺស្រទាប់បួន ដែលគេតែងហៅថា 4C model។
          ស្រទាប់នីមួយៗទុកចិត្តស្រទាប់ដែលនៅជុំវិញវា ដូច្នេះស្រទាប់ខាងក្រៅដែលខ្សោយ
          នឹងបំផ្លាញការងារដែលធ្វើនៅខាងក្នុង។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ស្រទាប់</th>
                <th>អ្វីដែលអ្នកការពារ</th>
                <th>ឧទាហរណ៍</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Cloud</td>
                <td>គណនី network និងម៉ាស៊ីនដែល cluster ដំណើរការលើ</td>
                <td>IAM, API endpoint ឯកជន, ច្បាប់ firewall, ការ update nodes</td>
              </tr>
              <tr>
                <td>Cluster</td>
                <td>Kubernetes API និង settings របស់វា</td>
                <td>RBAC, Pod Security Admission, NetworkPolicy, audit logs, Secrets ដែល encrypt</td>
              </tr>
              <tr>
                <td>Container</td>
                <td>Images និងរបៀបដែលវាដំណើរការ</td>
                <td>Images តូចបំផុត, user មិនមែន root, capabilities ដែលបោះចោល, filesystem អានបានតែប៉ុណ្ណោះ</td>
              </tr>
              <tr>
                <td>Code</td>
                <td>Application របស់អ្នក</td>
                <td>ការត្រួតពិនិត្យ input, ការ update dependencies, ការគ្រប់គ្រង secrets, TLS</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ស្រទាប់ cloud ត្រូវបានពន្យល់ក្នុង{' '}
          <Link to="/docs/secops-cloud-security">Cloud Security</Link> ហើយការពង្រឹង host ក្នុង{' '}
          <Link to="/docs/security-server-hardening">Linux Server Hardening</Link>។
          ទំព័រនេះផ្តោតលើស្រទាប់ពីរនៅកណ្តាល។
        </p>

        <h2>2. ចាប់ផ្តើមពី image តូច និងស្គាល់ច្បាស់</h2>
        <p>
          Package នីមួយៗក្នុង image គឺជាអ្វីមួយដែលអាចមានភាពងាយរងគ្រោះ។ រក្សា images ឱ្យតូច
          ហើយដឹងច្បាស់ថាអ្នកកំពុងដំណើរការអ្វី៖
        </p>
        <ul>
          <li>Build លើ base តូចបំផុត (distroless, Alpine ឬ slim distribution image) ហើយប្រើ multi-stage builds ដើម្បីកុំឱ្យ compilers នៅក្នុង image ចុងក្រោយ។</li>
          <li>កំណត់ <code>USER</code> មិនមែន root ក្នុង Dockerfile ដើម្បីឱ្យ image មិនត្រូវការ root សោះ។</li>
          <li>យោង images តាម digest (<code>image@sha256:...</code>) មិនមែនតែតាម tag ប៉ុណ្ណោះទេ។ Tag អាចត្រូវបានផ្លាស់ទៅខ្លឹមសារផ្សេង ប៉ុន្តែ digest មិនអាចទេ។</li>
          <li>ស្កេន images ក្នុង CI ហើយស្កេនម្តងទៀតតាមកាលវិភាគ ព្រោះភាពងាយរងគ្រោះថ្មីៗត្រូវបានរកឃើញក្នុង images ចាស់ៗ។</li>
        </ul>
        <p>
          ការ sign image, SBOMs និងការស្កេន ត្រូវបានពន្យល់លម្អិតក្នុង{' '}
          <Link to="/docs/security-supply-chain">Supply Chain and CI/CD Security</Link>។
        </p>

        <h2>3. ដំណើរការ containers ដោយអំណាចតិចជាងមុន</h2>
        <p>
          Containers ចែក kernel ជាមួយ host។ បើអ្នកវាយប្រហារចូលក្នុង app របស់អ្នកបាន
          settings របស់ container សម្រេចថាពួកគេអាចធ្វើអ្វីបន្ថែមបានប៉ុណ្ណា។ Docker command
          នេះបង្ហាញ settings សំខាន់ៗ៖
        </p>
        <pre>
          <code>{DOCKER_RUN}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Flag</th>
                <th>អ្វីដែលវាបញ្ឈប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>--read-only</code> + <code>--tmpfs /tmp</code></td>
                <td>ការសរសេរ ឬជំនួសឯកសារក្នុង image ដូចជាការទម្លាក់ឧបករណ៍ ឬការកែ script</td>
              </tr>
              <tr>
                <td><code>--cap-drop ALL</code></td>
                <td>អំណាច root ដូចជាការប្តូរម្ចាស់ឯកសារ ការចូលប្រើ network ដោយផ្ទាល់ និងការភ្ជាប់ ports ទាប</td>
              </tr>
              <tr>
                <td><code>--security-opt no-new-privileges</code></td>
                <td>ការទទួលបានសិទ្ធិតាមរយៈកម្មវិធី setuid ដូចជា <code>sudo</code></td>
              </tr>
              <tr>
                <td><code>--user 10001:10001</code></td>
                <td>ការដំណើរការជា root ក្នុង container</td>
              </tr>
              <tr>
                <td><code>--memory</code>, <code>--pids-limit</code></td>
                <td>Container មួយប្រើ memory ទាំងអស់ ឬចាប់ផ្តើម processes រាប់មិនអស់</td>
              </tr>
              <tr>
                <td><code>-p 127.0.0.1:8080:8080</code></td>
                <td>ការបើក port លើគ្រប់ network interface (Docker ports រំលង ufw)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>កុំប្រើទាំងនេះ លុះត្រាតែអ្នកយល់ហានិភ័យទាំងស្រុង៖</p>
        <ul>
          <li><code>--privileged</code>៖ បិទការញែកស្ទើរតែទាំងអស់។ Container ដែល privileged ជាធម្មតាអាចកាន់កាប់ host បាន។</li>
          <li><code>-v /var/run/docker.sock:/var/run/docker.sock</code>៖ ផ្តល់ការគ្រប់គ្រងពេញលេញលើ Docker daemon ដែលដំណើរការជា root។ នោះគឺជា root លើ host។</li>
          <li><code>--network host</code>, <code>--pid host</code>៖ ចែក network ឬបញ្ជី processes របស់ host ជាមួយ container។</li>
          <li>ការ mount paths របស់ host ដូចជា <code>/</code>, <code>/etc</code> ឬ <code>/var/lib/kubelet</code>។</li>
        </ul>
        <p>
          ចងចាំផងដែរថា ការជាសមាជិកក្រុម <code>docker</code> ស្មើនឹង root លើម៉ាស៊ីននោះ។
        </p>

        <h2>4. Pod ដែលរឹងមាំក្នុង Kubernetes</h2>
        <p>
          ក្នុង Kubernetes គំនិតដដែលទាំងនេះស្ថិតនៅក្នុង <code>securityContext</code> របស់ Pod។
          Deployment នេះបំពេញ Pod Security Standard <em>restricted</em>៖
        </p>
        <pre>
          <code>{DEPLOYMENT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Setting</th>
                <th>ហេតុអ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>runAsNonRoot</code>, <code>runAsUser</code></td>
                <td>Kubelet បដិសេធមិនចាប់ផ្តើម container ជា root។</td>
              </tr>
              <tr>
                <td><code>allowPrivilegeEscalation: false</code></td>
                <td>Process មិនអាចទទួលបានសិទ្ធិច្រើនជាង parent របស់វាទេ ឧទាហរណ៍តាមរយៈឯកសារ setuid។</td>
              </tr>
              <tr>
                <td><code>capabilities.drop: [&quot;ALL&quot;]</code></td>
                <td>ដកអំណាច root ទាំងអស់ចេញ។ បន្ថែមវិញតែ <code>NET_BIND_SERVICE</code> បើអ្នកពិតជាត្រូវការ port ក្រោម 1024។</td>
              </tr>
              <tr>
                <td><code>readOnlyRootFilesystem: true</code></td>
                <td>Image មិនអាចត្រូវបានផ្លាស់ប្តូរពេលដំណើរការ។ <code>emptyDir</code> នៅ <code>/tmp</code> ផ្តល់កន្លែងសរសេរដល់ app។</td>
              </tr>
              <tr>
                <td><code>seccompProfile: RuntimeDefault</code></td>
                <td>រារាំង system calls ដែលកម្រប្រើ និងមានហានិភ័យ ដោយប្រើ filter លំនាំដើមរបស់ container runtime។</td>
              </tr>
              <tr>
                <td><code>automountServiceAccountToken: false</code></td>
                <td>Pod មិនទទួលបាន Kubernetes API token ទេ លុះត្រាតែវាត្រូវការ។</td>
              </tr>
              <tr>
                <td><code>resources</code></td>
                <td>Requests ជួយការ schedule; memory limit បញ្ឈប់ Pod មួយពីការដណ្តើមធនធាន node របស់វា។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>5. បង្ខំវាដោយ Pod Security Admission</h2>
        <p>
          ការសរសេរ Pods ដែលមានសុវត្ថិភាពគឺល្អ។ ការធ្វើឱ្យ Pods ដែលគ្មានសុវត្ថិភាពមិនអាចកើតមាន
          គឺល្អជាង។ Pod Security Admission ភ្ជាប់មកជាមួយ Kubernetes ហើយត្រូវបានបើកដោយ labels
          លើ namespace នីមួយៗ។ មានបីកម្រិត៖
        </p>
        <ul>
          <li><strong>privileged</strong>៖ គ្មានការរឹតត្បិត។ សម្រាប់តែ system namespaces ដែលទុកចិត្តបាន។</li>
          <li><strong>baseline</strong>៖ រារាំង privilege escalations ដែលគេស្គាល់ ដូចជា containers privileged និង host namespaces។</li>
          <li><strong>restricted</strong>៖ តម្រូវបន្ថែមនូវ non-root, capabilities ដែលបោះចោល និង seccomp profile។ ប្រើវាសម្រាប់ application namespaces។</li>
        </ul>
        <pre>
          <code>{NAMESPACE}</code>
        </pre>
        <p>
          <code>enforce</code> បដិសេធ Pods, <code>warn</code> បង្ហាញការព្រមានទៅអ្នកដែលដាក់វា
          ហើយ <code>audit</code> កត់ annotation ក្នុង audit log។ មុនពេលអ្នក enforce លើ cluster
          ដែលមានស្រាប់ សូមពិនិត្យថាអ្វីនឹងខូច៖
        </p>
        <pre>
          <code>{PSA_DRY_RUN}</code>
        </pre>
        <p>
          វិធីដាក់ប្រើដោយសុវត្ថិភាព គឺកំណត់ <code>warn</code> និង <code>audit</code> ជាមុន
          ជួសជុល workloads ដែលវារាយការណ៍ រួចបន្ថែម <code>enforce</code>។
        </p>

        <h2>6. គ្រប់គ្រងចរាចរណ៍ដោយ NetworkPolicy</h2>
        <p>
          តាមលំនាំដើម Pod នីមួយៗអាចទាក់ទងជាមួយ Pod ផ្សេងទៀតទាំងអស់ក្នុង cluster។ បើ Pod មួយ
          ត្រូវគេវាយលុក អ្នកវាយប្រហារអាចទៅដល់ Pods ផ្សេងទៀតទាំងអស់ រួមទាំង databases។
          NetworkPolicy ផ្លាស់ប្តូររឿងនោះ។ ចាប់ផ្តើមដោយបដិសេធអ្វីៗទាំងអស់ក្នុង namespace
          រួចអនុញ្ញាតតែផ្លូវដែលអ្នកត្រូវការ៖
        </p>
        <pre>
          <code>{NETPOL}</code>
        </pre>
        <div className="doc__note">
          Kubernetes ទទួលយក NetworkPolicy objects ទោះបីគ្មានអ្វីបង្ខំវាក៏ដោយ។ អ្នកត្រូវការ
          network plugin (CNI) ដែលគាំទ្រវា ដូចជា Calico ឬ Cilium; លើ managed clusters
          ពិនិត្យថាមុខងារនេះត្រូវបានបើក។ តេស្តជានិច្ចថាការតភ្ជាប់ដែលត្រូវបានរារាំង ពិតជាបរាជ័យមែន។
        </div>
        <p>
          គំនិត default-deny ដដែលនេះក៏អនុវត្តនៅខាងក្រៅ cluster ផងដែរ; សូមមើល{' '}
          <Link to="/docs/network-firewalls">Firewalls and Segmentation</Link>។
        </p>

        <h2>7. សិទ្ធិតិចបំផុតជាមួយ RBAC</h2>
        <p>
          មនុស្ស CI job និងកម្មវិធីនីមួយៗដែលហៅ Kubernetes API គួរទទួលបានតែអ្វីដែលវាត្រូវការ
          ក្នុង namespace ដែលវាត្រូវការ។ ជ្រើស <code>Role</code> និង <code>RoleBinding</code>{' '}
          (namespace មួយ) ជាជាង <code>ClusterRole</code> និង <code>ClusterRoleBinding</code>{' '}
          (cluster ទាំងមូល)។
        </p>
        <pre>
          <code>{RBAC}</code>
        </pre>
        <p>ពិនិត្យលទ្ធផល ជំនួសឱ្យការទាយ៖</p>
        <pre>
          <code>{CAN_I}</code>
        </pre>
        <p>សិទ្ធិទាំងនេះជិតស្មើ cluster-admin ដូច្នេះត្រូវផ្តល់វាដោយប្រុងប្រយ័ត្នបំផុត៖</p>
        <ul>
          <li><code>get</code>/<code>list</code> លើ <code>secrets</code> ដែលបង្ហាញគ្រប់ credential ក្នុង namespace។</li>
          <li><code>create</code> លើ <code>pods</code> ឬ workloads ព្រោះ Pod ថ្មីអាច mount Secret និង service account ណាមួយក្នុង namespace របស់វា។</li>
          <li><code>escalate</code>, <code>bind</code> និង <code>impersonate</code> ដែលអនុញ្ញាតឱ្យ user ផ្តល់សិទ្ធិបន្ថែមដល់ខ្លួនឯង។</li>
          <li>Wildcard (<code>*</code>) ណាមួយក្នុង verbs ឬ resources។</li>
        </ul>

        <h2>8. ការពារ Secrets</h2>
        <p>
          Kubernetes Secret គ្រាន់តែត្រូវបាន encode ជា base64។ តាមលំនាំដើម វាត្រូវបានរក្សាទុក
          ដោយមិន encrypt ក្នុង etcd ហើយអ្នកណាដែលអាចអានវាតាម API ឬបង្កើត Pod ក្នុង namespace
          របស់វា អាចមើលឃើញតម្លៃរបស់វា។ ការពារវាតាមបីវិធី៖
        </p>
        <ol>
          <li>
            <strong>Encrypt ពេលរក្សាទុក។</strong> លើ managed clusters បើក envelope encryption
            ជាមួយ cloud KMS។ លើ clusters ដែលអ្នកដំណើរការខ្លួនឯង ផ្តល់ encryption configuration
            ដល់ API server៖
          </li>
        </ol>
        <pre>
          <code>{ENCRYPTION}</code>
        </pre>
        <pre>
          <code>{REWRITE}</code>
        </pre>
        <ol start={2}>
          <li><strong>កំណត់អ្នកដែលអាចអានវា</strong> ដោយ RBAC ដូចក្នុងផ្នែកទី 7។</li>
          <li>
            <strong>រក្សាប្រភពពិតនៅខាងក្រៅ cluster</strong> ក្នុង secret manager ហើយ sync វាចូល
            ដោយ External Secrets Operator ឬ CSI driver។ Mount Secrets ជាឯកសារ ជាជាង
            environment variables នៅពេលអាចធ្វើបាន ព្រោះ environment variables លេចធ្លាយទៅក្នុង
            crash dumps និង child processes។
          </li>
        </ol>
        <p>
          ដំបូន្មានទូទៅអំពី secrets មាននៅក្នុង{' '}
          <Link to="/docs/security-secrets">Managing Secrets and API Keys</Link>។
        </p>

        <h2>9. ចាក់សោ API server និងរក្សា audit logs</h2>
        <ul>
          <li>រក្សា API endpoint ជាឯកជន ឬកំណត់វាត្រឹម IP ranges ដែលស្គាល់។ វាមិនគួរបើកចំហឱ្យ internet ទាំងមូលទេ។</li>
          <li>ឱ្យមនុស្ស sign in តាម identity provider របស់អ្នក (OIDC) ជាមួយ credentials រយៈពេលខ្លី មិនមែនឯកសារ kubeconfig ដែលចែកគ្នា និងមាន certificates រយៈពេលវែងទេ។</li>
          <li>កុំបើក kubelet API, etcd ឬ dashboard ជាសាធារណៈឱ្យសោះ។</li>
          <li>រក្សា Kubernetes លើ minor version ដែលនៅតែគាំទ្រ ហើយ update nodes ជាប្រចាំ។</li>
        </ul>
        <p>
          Audit logs កត់ត្រាថាអ្នកណាបានធ្វើអ្វីតាម API។ Managed clusters ផ្តល់វាជា setting មួយ។
          លើ clusters ដែលអ្នកដំណើរការខ្លួនឯង សូមផ្តល់ policy file ទៅ API server៖
        </p>
        <pre>
          <code>{AUDIT}</code>
        </pre>
        <p>
          ផ្ញើ logs ចេញពី cluster ទៅ log platform របស់អ្នក ហើយជូនដំណឹងលើព្រឹត្តិការណ៍ដូចជា
          ClusterRoleBindings ថ្មី ការអាន Secrets ច្រើន ឬការ <code>exec</code> ចូលក្នុង Pods។
          សូមមើល <Link to="/docs/secops-logging">Logging and SIEM</Link>។
        </p>

        <h2>10. សរសេរច្បាប់ផ្ទាល់ខ្លួនដោយ admission policies</h2>
        <p>
          Pod Security Admission គ្របដណ្តប់មូលដ្ឋាន។ សម្រាប់ច្បាប់ផ្ទាល់ខ្លួន ដូចជា
          &ldquo;images ត្រូវតែមកពី registry របស់យើង&rdquo; ឬ &ldquo;images ត្រូវតែ pin
          តាម digest&rdquo; សូមប្រើ admission policy។ <code>ValidatingAdmissionPolicy</code>{' '}
          ភ្ជាប់មកជាមួយ ហើយមានស្ថិរភាពតាំងពី Kubernetes 1.30; ច្បាប់ត្រូវបានសរសេរជា CEL៖
        </p>
        <pre>
          <code>{VAP}</code>
        </pre>
        <p>
          Kyverno (policies ជា YAML) និង OPA Gatekeeper (policies ជា Rego) គឺជា add-ons
          ដែលពេញនិយម នៅពេលអ្នកត្រូវការផ្លាស់ប្តូរ objects ក្រៅពីការពិនិត្យវា ឬចង់បានបណ្ណាល័យ
          policies ធំដែលរៀបចំរួចជាស្រេច។
        </p>

        <h2>11. ស្កេន cluster និងឃ្លាំមើលវាពេលដំណើរការ</h2>
        <p>
          Configuration រសាត់ ហើយភាពងាយរងគ្រោះថ្មីៗលេចឡើង ដូច្នេះពិនិត្យ cluster
          តាមកាលវិភាគ ហើយឃ្លាំមើលអ្វីដែល containers ពិតជាធ្វើ៖
        </p>
        <pre>
          <code>{SCANNERS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ឧបករណ៍</th>
                <th>អ្វីដែលវាពិនិត្យ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>kube-bench</td>
                <td>Nodes និង control plane ធៀបនឹង CIS Kubernetes Benchmark</td>
              </tr>
              <tr>
                <td>Trivy</td>
                <td>Images ដែលងាយរងគ្រោះ ការកំណត់ខុស និង secrets ដែលលេចធ្លាយក្នុង workloads</td>
              </tr>
              <tr>
                <td>Kubescape</td>
                <td>ស្ថានភាព cluster និង manifest ធៀបនឹង frameworks ដូចជា NSA-CISA និង MITRE</td>
              </tr>
              <tr>
                <td>Falco</td>
                <td>ឥរិយាបថផ្ទាល់៖ shell ដែលចាប់ផ្តើមក្នុង container ការអានឯកសាររសើប ការតភ្ជាប់ network ដែលមិនរំពឹងទុក</td>
              </tr>
            </tbody>
          </table>
        </div>

        <Practice lang="km" exercises={learn.km.exercises} />
        <Quiz lang="km" questions={learn.km.quiz} />

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Images តូចបំផុត ដំណើរការជា user មិនមែន root ត្រូវបាន pin តាម digest ហើយត្រូវបានស្កេន។</li>
          <li>គ្មាន container ណាដំណើរការ privileged, mount Docker socket ឬប្រើ host network ទេ។</li>
          <li>Pod នីមួយៗបោះចោល capabilities ទាំងអស់ រារាំង privilege escalation ប្រើ root filesystem អានបានតែប៉ុណ្ណោះ និង seccomp RuntimeDefault។</li>
          <li>Application namespaces បង្ខំកម្រិត Pod Security restricted។</li>
          <li>Namespace នីមួយៗមាន NetworkPolicy default-deny ហើយ CNI បង្ខំវា។</li>
          <li>RBAC ប្រើ Roles ក្នុង namespace ជាមួយ verbs ច្បាស់លាស់; គ្មាននរណាមាន wildcards ឬ cluster-admin ដោយមិនចាំបាច់ទេ។</li>
          <li>Secrets ត្រូវបាន encrypt ពេលរក្សាទុក មានមនុស្សតិចអាចអានវា ហើយប្រភពពិតគឺ secret manager។</li>
          <li>API server មិនបើកចំហទៅ internet ទេ ហើយមនុស្ស sign in ដោយ credentials រយៈពេលខ្លី។</li>
          <li>Audit logging ត្រូវបានបើក ហើយ logs ចេញពី cluster។</li>
          <li>kube-bench ឬ Kubescape ដំណើរការតាមកាលវិភាគ ហើយ Falco ឬឧបករណ៍ស្រដៀងគ្នាឃ្លាំមើលឥរិយាបថពេលដំណើរការ។</li>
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
