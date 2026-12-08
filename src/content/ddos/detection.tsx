import type { Doc } from '../types'
import { Ext } from './shared'
import { detectionLearn } from './detectionLearn'

const BASELINE_QUERIES = `# Requests per second, whole service, over the last 5 minutes
sum(rate(http_requests_total[5m]))

# The same value one week ago, for comparison
sum(rate(http_requests_total[5m] offset 1w))

# Inbound bits and packets per second on the public interface
rate(node_network_receive_bytes_total{device="eth0"}[5m]) * 8
rate(node_network_receive_packets_total{device="eth0"}[5m])

# 99th percentile latency
histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))`

const SS_SUMMARY = `$ ss -s
Total: 18342
TCP:   17951 (estab 1204, closed 112, orphaned 3, timewait 109)

Transport Total     IP        IPv6
RAW       1         0         1
UDP       9         6         3
TCP       17839     17803     36
INET      17849     17809     40
FRAG      0         0         0`

const SS_STATES = `# Half-open connections waiting for the final ACK of the handshake
$ ss -Htan state syn-recv | wc -l

# Established connections to port 443, grouped by remote address
$ ss -Htn state established '( sport = :443 )' \\
    | awk '{print $4}' | sed 's/:[0-9]*$//' | sort | uniq -c | sort -rn | head -20

# Count of every TCP state, to see which one is growing
$ ss -Htan | awk '{print $1}' | sort | uniq -c | sort -rn`

const NETSTAT_EQUIV = `# Older systems without ss (net-tools package)
$ netstat -ant | awk '{print $6}' | sort | uniq -c | sort -rn
$ netstat -ant | grep -c SYN_RECV`

const KERNEL_CHECKS = `# Connection tracking: entries in use against the limit
$ sysctl net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max
net.netfilter.nf_conntrack_count = 261873
net.netfilter.nf_conntrack_max = 262144

# Per-CPU conntrack statistics; watch the drop, early_drop and insert_failed columns
$ sudo conntrack -S

# Listen queue overflows and SYN cookies sent since boot (counters, so compare two runs)
$ nstat -az TcpExtListenOverflows TcpExtListenDrops TcpExtSyncookiesSent TcpExtSyncookiesFailed

# Kernel messages that only appear under pressure
$ sudo journalctl -k --since "-30 min" | grep -i -e 'SYN flooding' -e 'table full'
TCP: request_sock_TCP: Possible SYN flooding on port 443. Sending cookies.
nf_conntrack: nf_conntrack: table full, dropping packet`

const LOAD_CHECKS = `# Throughput and packets per second per interface, one line per second, 5 samples
$ sar -n DEV 1 5

# Interface errors and drops
$ sar -n EDEV 1 5

# Live view of the busiest peers (no DNS lookups, which would add load)
$ sudo iftop -n -i eth0

# Live in/out bandwidth graph
$ nload eth0

# CPU, run queue, memory and context switches
$ vmstat 1 5`

const TCPDUMP_SAMPLE = `# Capture 1000 packets to a file; stops by itself
$ sudo tcpdump -nn -i eth0 -c 1000 -w /tmp/ddos-sample.pcap

# Top source addresses in the sample
$ tcpdump -nn -r /tmp/ddos-sample.pcap 2>/dev/null \\
    | awk '{print $3}' | sed 's/\\.[0-9]*$//' | sort | uniq -c | sort -rn | head

# How many of the sampled packets are SYNs without an ACK
$ tcpdump -nn -r /tmp/ddos-sample.pcap 'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn' 2>/dev/null | wc -l

# Protocol mix: UDP packets with a source port often abused for reflection (DNS, NTP, memcached, SSDP)
$ tcpdump -nn -r /tmp/ddos-sample.pcap 'udp and (src port 53 or src port 123 or src port 11211 or src port 1900)' 2>/dev/null | wc -l`

const LOG_FORMAT = `# nginx.conf, http block: add timing to the default "combined" fields
log_format timed '$remote_addr - $remote_user [$time_local] "$request" '
                 '$status $body_bytes_sent "$http_referer" "$http_user_agent" '
                 'rt=$request_time urt=$upstream_response_time';

access_log /var/log/nginx/access.log timed;`

const LOG_ANALYSIS = `# Work on the most recent part of the log only
$ tail -n 200000 /var/log/nginx/access.log > /tmp/recent.log

# Top client addresses
$ awk '{print $1}' /tmp/recent.log | sort | uniq -c | sort -rn | head -20

# Top paths, with the query string removed
$ awk '{split($7, p, "?"); print p[1]}' /tmp/recent.log | sort | uniq -c | sort -rn | head -20

# Top user agents
$ awk -F'"' '{print $6}' /tmp/recent.log | sort | uniq -c | sort -rn | head -20

# Status code mix
$ awk '{print $9}' /tmp/recent.log | sort | uniq -c | sort -rn

# Requests per second (the log is in time order, so uniq -c counts each second)
$ awk '{print substr($4, 2)}' /tmp/recent.log | uniq -c | tail -30
    412 08/Dec/2026:14:02:58
    398 08/Dec/2026:14:02:59
   6113 08/Dec/2026:14:03:00
   7240 08/Dec/2026:14:03:01

# Which addresses ask for the most expensive path
$ awk '$7 ~ /^\\/search/ {print $1}' /tmp/recent.log | sort | uniq -c | sort -rn | head`

const PROM_RULES = `groups:
  - name: ddos-detection
    rules:
      - alert: RequestRateFarAboveBaseline
        expr: |
          sum(rate(http_requests_total[5m]))
            > 3 * sum(rate(http_requests_total[5m] offset 1w))
          and sum(rate(http_requests_total[5m])) > 200
        for: 5m
        labels:
          severity: page
        annotations:
          summary: "Request rate is more than 3x the same time last week"

      - alert: High5xxRatio
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m]))
            / sum(rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels:
          severity: page
        annotations:
          summary: "More than 5% of requests are failing with 5xx"

      - alert: NginxConnectionsHigh
        expr: sum by (instance) (nginx_connections_active) > 5000
        for: 3m
        labels:
          severity: warn
        annotations:
          summary: "{{ $labels.instance }} has {{ $value }} active connections"

      - alert: ConntrackTableNearlyFull
        expr: node_nf_conntrack_entries / node_nf_conntrack_entries_limit > 0.8
        for: 2m
        labels:
          severity: page
        annotations:
          summary: "{{ $labels.instance }} conntrack table is {{ $value | humanizePercentage }} full"

      - alert: InboundPacketRateHigh
        expr: rate(node_network_receive_packets_total{device="eth0"}[2m]) > 200000
        for: 2m
        labels:
          severity: warn
        annotations:
          summary: "{{ $labels.instance }} receives over 200k packets per second"`

const INCIDENT_NOTE = `Time first noticed (UTC):        2026-12-08 07:03
Noticed by:                      alert High5xxRatio / customer report / provider email
Affected services and regions:
Peak bandwidth / pps / rps:      e.g. 2.1 Gbps / 380k pps / 7.2k rps
Normal for this time:            e.g. 90 Mbps / 12k pps / 400 rps
Layer:                           network (L3/L4) or application (L7)
Pattern:                         protocol, ports, paths, user agents, source countries / ASNs
Top sources (sample):
Saved evidence:                  pcap file, log extract, dashboard screenshots, provider attack IDs
Actions taken, with times:`

const references = [
  { href: 'https://nginx.org/en/docs/http/ngx_http_log_module.html', en: 'nginx: ngx_http_log_module (log_format, access_log)', km: 'nginx: ngx_http_log_module (log_format, access_log)' },
  { href: 'https://nginx.org/en/docs/http/ngx_http_stub_status_module.html', en: 'nginx: stub_status connection counters', km: 'nginx: ចំនួន connections របស់ stub_status' },
  { href: 'https://github.com/nginx/nginx-prometheus-exporter', en: 'NGINX Prometheus Exporter', km: 'NGINX Prometheus Exporter' },
  { href: 'https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/', en: 'Prometheus: alerting rules', km: 'Prometheus: ច្បាប់ alerting' },
  { href: 'https://github.com/prometheus/node_exporter', en: 'Prometheus node_exporter', km: 'Prometheus node_exporter' },
  { href: 'https://man7.org/linux/man-pages/man8/ss.8.html', en: 'ss(8) manual page', km: 'ទំព័រ manual ss(8)' },
  { href: 'https://conntrack-tools.netfilter.org/manual.html', en: 'conntrack-tools user manual', km: 'សៀវភៅណែនាំ conntrack-tools' },
  { href: 'https://docs.aws.amazon.com/waf/latest/developerguide/shield-metrics.html', en: 'AWS Shield: CloudWatch metrics (DDoSDetected)', km: 'AWS Shield: CloudWatch metrics (DDoSDetected)' },
  { href: 'https://developers.cloudflare.com/ddos-protection/reference/analytics/', en: 'Cloudflare: DDoS protection analytics', km: 'Cloudflare: analytics នៃការការពារ DDoS' },
  { href: 'https://developers.cloudflare.com/waf/analytics/security-analytics/', en: 'Cloudflare: Security Analytics', km: 'Cloudflare: Security Analytics' },
  { href: 'https://vercel.com/docs/vercel-firewall', en: 'Vercel Firewall', km: 'Vercel Firewall' },
  { href: 'https://www.cisa.gov/sites/default/files/publications/understanding-and-responding-to-ddos-attacks_508c.pdf', en: 'CISA: Understanding and Responding to DDoS Attacks', km: 'CISA: ការយល់ដឹង និងការឆ្លើយតបនឹងការវាយប្រហារ DDoS' },
]

export const detectionDoc: Doc = {
  id: 'doc-ddos-detection',
  slug: 'ddos-detection',
  title: {
    en: 'Detecting a DDoS Attack',
    km: 'ការរកឃើញការវាយប្រហារ DDoS',
  },
  categoryId: 'ddos-defense',
  body: {
    en: (
      <>
        <p className="doc__lede">
          You cannot call traffic abnormal until you know what normal looks
          like. This page sets up a baseline, lists the signals that move first
          when a service is flooded, and walks through read-only commands for
          looking at a Linux host, its kernel counters, a packet sample and the
          nginx access log. It then turns those signals into Prometheus alerts,
          points at the dashboards your CDN or cloud provider already gives
          you, and shows how to tell an attack from a launch-day rush, a bad
          deploy or a greedy crawler.
        </p>

        {detectionLearn.en.top}

        <div className="doc__note">
          Every command on this page only reads state: none of them blocks,
          drops or changes anything. Run them on systems you operate. Blocking
          and filtering belong to the mitigation page, after you know what you
          are looking at.
        </div>

        <h2>1. Start with a baseline</h2>
        <p>
          An attack is a deviation, so the first job is to record what your
          service does on an ordinary day. Keep at least a few weeks of these
          numbers, broken down by hour and weekday, because Monday morning and
          Saturday night are different normals:
        </p>
        <ul>
          <li>Inbound bandwidth (bits per second) and packets per second on each public interface.</li>
          <li>Requests per second, per service and for the few most expensive endpoints.</li>
          <li>Status code mix, especially the share of 4xx, 429 and 5xx.</li>
          <li>Latency at the 50th and 99th percentile.</li>
          <li>Open connections, by TCP state.</li>
          <li>CPU, memory and the connection tracking table on load balancers and origins.</li>
        </ul>
        <p>
          If you run Prometheus with an HTTP metrics library and{' '}
          <code>node_exporter</code>, these queries give the basic picture. The
          metric names depend on your instrumentation; rename them to match
          yours.
        </p>
        <pre>
          <code>{BASELINE_QUERIES}</code>
        </pre>
        <p>
          Comparing with <code>offset 1w</code> is a cheap baseline that
          already accounts for the weekly cycle. Note expected peaks, such as
          marketing campaigns and batch jobs, somewhere the on-call engineer
          can find them.
        </p>

        <h2>2. Signals to watch</h2>
        <p>
          Different attacks push different numbers. A volumetric flood shows
          up in bandwidth long before your application notices; an
          application-layer flood may use little bandwidth but many requests to
          one costly page.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Signal</th>
                <th>Where to read it</th>
                <th>What an attack tends to look like</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bandwidth (bps)</td>
                <td>Interface counters, <code>sar -n DEV</code>, provider graphs</td>
                <td>Link near its capacity; packet loss on the uplink</td>
              </tr>
              <tr>
                <td>Packets per second (pps)</td>
                <td><code>sar -n DEV</code>, <code>node_network_receive_packets_total</code></td>
                <td>Many small packets; pps rises much faster than bps</td>
              </tr>
              <tr>
                <td>Requests per second (rps)</td>
                <td>Access logs, load balancer and CDN metrics</td>
                <td>Step change of several times the baseline, often on few paths</td>
              </tr>
              <tr>
                <td>Error rates (5xx, 429)</td>
                <td>Access logs, application metrics</td>
                <td>502/503/504 from timeouts upstream; 429 from your own rate limits firing</td>
              </tr>
              <tr>
                <td>Latency (p99)</td>
                <td>Application histograms, load balancer metrics</td>
                <td>Tail latency climbs before errors appear</td>
              </tr>
              <tr>
                <td>SYN_RECV count</td>
                <td><code>ss -tan state syn-recv</code></td>
                <td>Thousands of half-open connections; kernel starts sending SYN cookies</td>
              </tr>
              <tr>
                <td>Conntrack table fill</td>
                <td><code>nf_conntrack_count</code> against <code>nf_conntrack_max</code></td>
                <td>Table near full; kernel logs &ldquo;table full, dropping packet&rdquo;</td>
              </tr>
              <tr>
                <td>CPU and memory</td>
                <td><code>vmstat</code>, <code>top</code>, node metrics</td>
                <td>High softirq time from packet handling, or workers saturated by one endpoint</td>
              </tr>
              <tr>
                <td>Provider alerts</td>
                <td>CDN, cloud and hosting provider notifications</td>
                <td>Your provider often sees the attack before you do</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. First look on the host</h2>
        <p>
          When an alert fires, start with a summary of sockets. A sudden jump
          in the total, or in one state, tells you where to look next.
        </p>
        <pre>
          <code>{SS_SUMMARY}</code>
        </pre>
        <p>
          Here 17,951 TCP sockets exist but only 1,204 are established, so most
          of them are in some other state. Break them down:
        </p>
        <pre>
          <code>{SS_STATES}</code>
        </pre>
        <p>
          <code>-H</code> drops the header line so <code>wc -l</code> counts
          only sockets. When a state filter is given, <code>ss</code> leaves
          out the state column, which is why the peer address is the fourth
          field. A few thousand <code>SYN-RECV</code> sockets on a server that
          normally has a few dozen points at a SYN flood; many established
          connections from a small set of addresses points at connection
          exhaustion or an application-layer flood.
        </p>
        <p>
          On old systems that only have the <code>net-tools</code> package,
          <code>netstat</code> gives the same counts, more slowly:
        </p>
        <pre>
          <code>{NETSTAT_EQUIV}</code>
        </pre>
        <p>Then check whether the machine itself is the bottleneck:</p>
        <pre>
          <code>{LOAD_CHECKS}</code>
        </pre>
        <p>
          In <code>sar -n DEV</code>, compare <code>rxpck/s</code> and{' '}
          <code>rxkB/s</code> with your baseline. A high <code>si</code>{' '}
          (software interrupt) share in <code>top</code>, or a long run queue
          in the <code>r</code> column of <code>vmstat</code>, means the CPU is
          busy just receiving packets. <code>iftop</code> and{' '}
          <code>nload</code> may need to be installed; always pass{' '}
          <code>-n</code> to <code>iftop</code> so it does not resolve
          thousands of addresses during an incident.
        </p>

        <h2>4. Is the kernel dropping connections?</h2>
        <p>
          Some floods never reach your application because the kernel runs out
          of room first. These counters show it:
        </p>
        <pre>
          <code>{KERNEL_CHECKS}</code>
        </pre>
        <ul>
          <li>
            <strong>Conntrack near its maximum.</strong> When the table is
            full, new connections are dropped for everyone, including real
            users. This hits stateful firewalls and NAT gateways hardest.
          </li>
          <li>
            <strong><code>TcpExtListenOverflows</code> and{' '}
            <code>TcpExtListenDrops</code> rising.</strong> The accept queue of
            a listening socket is full: either the application accepts too
            slowly or connections arrive too fast.
          </li>
          <li>
            <strong><code>TcpExtSyncookiesSent</code> rising.</strong> The SYN
            backlog is full and the kernel has switched to SYN cookies, the
            classic sign of a SYN flood. It also logs &ldquo;Possible SYN
            flooding on port&rdquo;.
          </li>
        </ul>
        <p>
          <code>nstat</code> prints counters since boot (with <code>-a</code>),
          so run it twice a minute apart and compare, or run it without{' '}
          <code>-a</code> to see the change since its last run.
        </p>

        <h2>5. Take a packet sample</h2>
        <p>
          A short capture tells you the protocol, ports and flags of the
          traffic without guessing. Capture a fixed number of packets to a
          file so the capture stops by itself and you can analyse it calmly or
          hand it to your provider.
        </p>
        <pre>
          <code>{TCPDUMP_SAMPLE}</code>
        </pre>
        <ul>
          <li>Mostly SYN packets to one port: SYN flood.</li>
          <li>UDP from source port 53, 123, 11211 or 1900 that you never asked for: reflection and amplification through DNS, NTP, memcached or SSDP.</li>
          <li>Fragments or unusual protocols in bulk: a protocol-level flood.</li>
          <li>Normal-looking TCP to 443 from many addresses: probably application-layer, so move on to the logs.</li>
        </ul>
        <div className="doc__note">
          A packet capture can contain personal data, cookies and tokens. Keep
          it short, store it with restricted access, and delete it once the
          incident is closed.
        </div>

        <h2>6. Read the access log</h2>
        <p>
          For an application-layer (layer 7) flood, the web server log is the
          best evidence. The default <code>combined</code> format lacks
          timing; add request and upstream time so slow endpoints show up:
        </p>
        <pre>
          <code>{LOG_FORMAT}</code>
        </pre>
        <p>
          With the combined fields, <code>$1</code> is the client address,{' '}
          <code>$4</code> the timestamp, <code>$7</code> the path,{' '}
          <code>$9</code> the status, and the user agent is the sixth field
          when splitting on double quotes. These one-liners answer the usual
          questions:
        </p>
        <pre>
          <code>{LOG_ANALYSIS}</code>
        </pre>
        <p>
          The requests-per-second output above shows a jump from about 400 to
          over 6,000 in one second, which is the moment to compare with the
          other breakdowns. Look for concentration: one path taking most of
          the traffic, one user agent string, a narrow set of addresses, or
          requests with random query strings designed to miss the cache.
        </p>
        <div className="doc__note">
          Behind a CDN or load balancer, <code>$remote_addr</code> is the
          proxy, not the client. Configure <code>ngx_http_realip_module</code>{' '}
          to trust only your proxy&apos;s ranges, or log{' '}
          <code>$http_x_forwarded_for</code>, otherwise every request appears
          to come from a handful of CDN addresses.
        </div>

        <h2>7. Alert on it with Prometheus</h2>
        <p>
          Waiting for users to complain loses the first minutes. These rules
          cover the signals above. They assume an HTTP metric named{' '}
          <code>http_requests_total</code> with a <code>status</code> label,{' '}
          <code>node_exporter</code> for host and conntrack metrics, and the
          NGINX Prometheus Exporter, which reads <code>stub_status</code>, for{' '}
          <code>nginx_connections_active</code>. Adjust names and thresholds to
          your baseline.
        </p>
        <pre>
          <code>{PROM_RULES}</code>
        </pre>
        <ul>
          <li>The baseline rule also requires a minimum rate, so a quiet service does not page anyone when 2 requests per second become 7.</li>
          <li><code>for</code> keeps a short spike from paging; keep it short for signals, like conntrack, that cause an outage quickly.</li>
          <li>Send alerts through a path that does not depend on the service being attacked.</li>
        </ul>

        <h2>8. Use your provider&apos;s dashboards</h2>
        <p>
          Large floods are absorbed, and therefore seen, upstream of your
          servers. Know where these views are before you need them:
        </p>
        <ul>
          <li>
            <strong>Cloudflare.</strong> Security Analytics and the DDoS
            analytics views show mitigated attacks, their size and the rules
            that matched. DDoS attack alerts can be sent by email or webhook
            from the Notifications settings.
          </li>
          <li>
            <strong>AWS Shield.</strong> With Shield Advanced, CloudWatch
            publishes metrics in the <code>AWS/DDoSProtection</code>{' '}
            namespace: <code>DDoSDetected</code> is 1 while an attack is in
            progress on a protected resource, alongside{' '}
            <code>DDoSAttackBitsPerSecond</code>,{' '}
            <code>DDoSAttackPacketsPerSecond</code> and{' '}
            <code>DDoSAttackRequestsPerSecond</code>. Create a CloudWatch alarm
            on <code>DDoSDetected</code>.
          </li>
          <li>
            <strong>Vercel.</strong> The Firewall tab of a project shows
            traffic, requests blocked by the platform&apos;s DDoS mitigation
            and your custom rules, so you can see what was absorbed before it
            reached your functions.
          </li>
          <li>
            <strong>Hosting or transit provider.</strong> Many send a notice
            when they null-route an address under attack. Make sure that
            address goes to a monitored inbox.
          </li>
        </ul>

        <h2>9. Attack, or something else?</h2>
        <p>
          Most traffic spikes are not attacks. Before blocking anything,
          compare what you see with the usual look-alikes:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Cause</th>
                <th>Traffic looks like</th>
                <th>Tell-tale sign</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Flash crowd (launch, news, viral post)</td>
                <td>Real browsers, varied user agents, normal page flow, referrers from the source of the attention</td>
                <td>Sessions convert, log in, buy; traffic follows the announcement time</td>
              </tr>
              <tr>
                <td>Bad deploy or failing dependency</td>
                <td>Normal request volume, but errors and latency jump</td>
                <td>Starts at a deploy or config change; rps stays at baseline</td>
              </tr>
              <tr>
                <td>Client retry storm</td>
                <td>Your own apps repeating failed calls, often in sync</td>
                <td>Requests come from your app&apos;s user agent and follow an earlier error</td>
              </tr>
              <tr>
                <td>Aggressive crawler or scraper</td>
                <td>One or a few user agents or ASNs walking many URLs</td>
                <td>Identifiable bot name, steady rate, ignores or reads <code>robots.txt</code></td>
              </tr>
              <tr>
                <td>Load test someone forgot to announce</td>
                <td>One tool&apos;s user agent, fixed paths, round numbers of rps</td>
                <td>Source addresses belong to your company or a testing vendor</td>
              </tr>
              <tr>
                <td>Network-layer DDoS</td>
                <td>Bandwidth or pps far above baseline, odd protocols or ports</td>
                <td>Packets that no client of yours would send; SYN flood or reflected UDP</td>
              </tr>
              <tr>
                <td>Application-layer DDoS</td>
                <td>Many addresses hitting one or a few costly paths, little else</td>
                <td>No normal page flow, cache-busting query strings, identical or rotated fake user agents</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>10. Write it down as you go</h2>
        <p>
          Evidence collected during the incident is what your provider, your
          team and possibly law enforcement will ask for later. Start a shared
          note at the first alert and fill it in as you learn more:
        </p>
        <pre>
          <code>{INCIDENT_NOTE}</code>
        </pre>
        <p>
          Use UTC timestamps, keep the pcap and log extracts with the note, and
          record every action with the time it was taken, so you can later
          match changes in the graphs to what you did.
        </p>

        {detectionLearn.en.bottom}

        <h2>Checklist</h2>
        <ul>
          <li>A baseline of bps, pps, rps, error mix, latency and connection states exists, by hour and weekday.</li>
          <li>Alerts fire on rate against baseline, 5xx ratio, connection counts, conntrack fill and packet rate.</li>
          <li>Alerts reach people through a channel that does not depend on the attacked service.</li>
          <li>On-call engineers know the read-only triage commands and have the needed tools installed.</li>
          <li>Access logs record the real client address and request timing.</li>
          <li>Provider dashboards and DDoS alerts are set up, and their notices go to a monitored inbox.</li>
          <li>Flash crowds, deploys, retry storms, crawlers and load tests are ruled out before blocking.</li>
          <li>An incident note template exists, and evidence such as pcaps is stored with restricted access.</li>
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
          អ្នកមិនអាចហៅ traffic ថាមិនប្រក្រតីបានទេ រហូតដល់អ្នកដឹងថាប្រក្រតីមើលទៅយ៉ាងណា។
          ទំព័រនេះរៀបចំ baseline រាយបញ្ជីសញ្ញាដែលប្រែប្រួលមុនគេពេល service ត្រូវបានវាយលុក
          ហើយបង្ហាញ commands សម្រាប់តែអាន ដើម្បីមើល Linux host, counters របស់ kernel,
          គំរូ packets និង access log របស់ nginx។ បន្ទាប់មកវាបម្លែងសញ្ញាទាំងនោះទៅជា
          Prometheus alerts ចង្អុលទៅ dashboards ដែល CDN ឬ cloud provider របស់អ្នកផ្តល់ឱ្យរួចហើយ
          និងបង្ហាញពីរបៀបបែងចែកការវាយប្រហារពីការប្រញាប់ប្រញាល់នៅថ្ងៃ launch, deploy ខុស
          ឬ crawler ដែលលោភលន់។
        </p>

        {detectionLearn.km.top}

        <div className="doc__note">
          គ្រប់ command នៅលើទំព័រនេះគ្រាន់តែអានស្ថានភាពប៉ុណ្ណោះ៖ គ្មានមួយណាបិទ, ទម្លាក់
          ឬផ្លាស់ប្តូរអ្វីទេ។ ដំណើរការវាលើប្រព័ន្ធដែលអ្នកគ្រប់គ្រង។ ការបិទ និងការច្រោះ
          ជាកម្មវត្ថុនៃទំព័រកាត់បន្ថយ (mitigation) បន្ទាប់ពីអ្នកដឹងថាអ្នកកំពុងមើលអ្វី។
        </div>

        <h2>1. ចាប់ផ្តើមជាមួយ baseline</h2>
        <p>
          ការវាយប្រហារគឺជាគម្លាតពីធម្មតា ដូច្នេះការងារដំបូងគឺកត់ត្រាអ្វីដែល service របស់អ្នកធ្វើ
          នៅថ្ងៃធម្មតា។ រក្សាលេខទាំងនេះយ៉ាងហោចណាស់ពីរបីសប្តាហ៍ បែងចែកតាមម៉ោង និងថ្ងៃក្នុងសប្តាហ៍
          ព្រោះព្រឹកថ្ងៃច័ន្ទ និងយប់ថ្ងៃសៅរ៍មានភាពធម្មតាខុសគ្នា៖
        </p>
        <ul>
          <li>Bandwidth ចូល (bits ក្នុងមួយវិនាទី) និង packets ក្នុងមួយវិនាទី លើ public interface នីមួយៗ។</li>
          <li>Requests ក្នុងមួយវិនាទី តាម service និងសម្រាប់ endpoints ពីរបីដែលចំណាយច្រើនបំផុត។</li>
          <li>ការលាយបញ្ចូលគ្នានៃ status codes ជាពិសេសចំណែក 4xx, 429 និង 5xx។</li>
          <li>Latency នៅ percentile ទី 50 និងទី 99។</li>
          <li>Connections ដែលកំពុងបើក តាម TCP state។</li>
          <li>CPU, memory និងតារាង connection tracking លើ load balancers និង origins។</li>
        </ul>
        <p>
          បើអ្នកដំណើរការ Prometheus ជាមួយ HTTP metrics library និង{' '}
          <code>node_exporter</code> queries ទាំងនេះផ្តល់រូបភាពមូលដ្ឋាន។ ឈ្មោះ metric
          អាស្រ័យលើ instrumentation របស់អ្នក សូមប្តូរឈ្មោះឱ្យត្រូវនឹងរបស់អ្នក។
        </p>
        <pre>
          <code>{BASELINE_QUERIES}</code>
        </pre>
        <p>
          ការប្រៀបធៀបជាមួយ <code>offset 1w</code> គឺជា baseline ងាយៗ ដែលគិតបញ្ចូលវដ្តប្រចាំសប្តាហ៍រួចហើយ។
          កត់ចំណាំ peaks ដែលរំពឹងទុក ដូចជា marketing campaigns និង batch jobs
          នៅកន្លែងដែលវិស្វករ on-call អាចរកឃើញ។
        </p>

        <h2>2. សញ្ញាដែលត្រូវតាមដាន</h2>
        <p>
          ការវាយប្រហារខុសៗគ្នារុញលេខខុសៗគ្នា។ Volumetric flood លេចឡើងក្នុង bandwidth
          យូរមុនពេល application របស់អ្នកកត់សម្គាល់ ចំណែក flood នៅ application layer
          អាចប្រើ bandwidth តិច ប៉ុន្តែ requests ច្រើនទៅកាន់ទំព័រមួយដែលចំណាយខ្លាំង។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>សញ្ញា</th>
                <th>កន្លែងអាន</th>
                <th>ការវាយប្រហារជាធម្មតាមើលទៅដូចជា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bandwidth (bps)</td>
                <td>Interface counters, <code>sar -n DEV</code>, graphs របស់ provider</td>
                <td>Link ជិតដល់សមត្ថភាពអតិបរមា; packets បាត់បង់នៅលើ uplink</td>
              </tr>
              <tr>
                <td>Packets ក្នុងមួយវិនាទី (pps)</td>
                <td><code>sar -n DEV</code>, <code>node_network_receive_packets_total</code></td>
                <td>Packets តូចៗច្រើន; pps កើនលឿនជាង bps ឆ្ងាយ</td>
              </tr>
              <tr>
                <td>Requests ក្នុងមួយវិនាទី (rps)</td>
                <td>Access logs, metrics របស់ load balancer និង CDN</td>
                <td>លោតឡើងច្រើនដងនៃ baseline ជាញឹកញាប់លើ paths តិចតួច</td>
              </tr>
              <tr>
                <td>អត្រា errors (5xx, 429)</td>
                <td>Access logs, application metrics</td>
                <td>502/503/504 ពី timeouts ខាង upstream; 429 ពី rate limits របស់អ្នកផ្ទាល់ដែលកំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td>Latency (p99)</td>
                <td>Application histograms, metrics របស់ load balancer</td>
                <td>Tail latency ឡើងមុនពេល errors លេចឡើង</td>
              </tr>
              <tr>
                <td>ចំនួន SYN_RECV</td>
                <td><code>ss -tan state syn-recv</code></td>
                <td>Half-open connections រាប់ពាន់; kernel ចាប់ផ្តើមផ្ញើ SYN cookies</td>
              </tr>
              <tr>
                <td>ការពេញនៃតារាង conntrack</td>
                <td><code>nf_conntrack_count</code> ធៀបនឹង <code>nf_conntrack_max</code></td>
                <td>តារាងជិតពេញ; kernel កត់ត្រា &ldquo;table full, dropping packet&rdquo;</td>
              </tr>
              <tr>
                <td>CPU និង memory</td>
                <td><code>vmstat</code>, <code>top</code>, node metrics</td>
                <td>ពេល softirq ខ្ពស់ពីការដោះស្រាយ packets ឬ workers ពេញដោយសារ endpoint មួយ</td>
              </tr>
              <tr>
                <td>Alerts ពី provider</td>
                <td>ការជូនដំណឹងពី CDN, cloud និង hosting provider</td>
                <td>Provider របស់អ្នកច្រើនតែឃើញការវាយប្រហារមុនអ្នក</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. ការមើលដំបូងលើ host</h2>
        <p>
          ពេល alert ចេញ ចាប់ផ្តើមដោយសេចក្តីសង្ខេបនៃ sockets។ ការលោតឡើងភ្លាមៗនៃចំនួនសរុប
          ឬនៃ state មួយ ប្រាប់អ្នកថាត្រូវមើលកន្លែងណាបន្ទាប់។
        </p>
        <pre>
          <code>{SS_SUMMARY}</code>
        </pre>
        <p>
          នៅទីនេះមាន TCP sockets 17,951 ប៉ុន្តែមានតែ 1,204 ប៉ុណ្ណោះដែល established
          ដូច្នេះភាគច្រើនស្ថិតក្នុង state ផ្សេង។ បំបែកវាចេញ៖
        </p>
        <pre>
          <code>{SS_STATES}</code>
        </pre>
        <p>
          <code>-H</code> លុបបន្ទាត់ header ចេញ ដើម្បីឱ្យ <code>wc -l</code> រាប់តែ sockets។
          ពេលមាន state filter <code>ss</code> មិនបង្ហាញជួរឈរ state ទេ ហេតុនេះហើយបានជា
          address របស់ peer ជា field ទីបួន។ Sockets <code>SYN-RECV</code> រាប់ពាន់
          លើ server ដែលធម្មតាមានត្រឹមពីរបីដប់ ចង្អុលទៅ SYN flood; established connections
          ច្រើនពី addresses មួយក្រុមតូច ចង្អុលទៅការធ្វើឱ្យអស់ connections ឬ flood នៅ application layer។
        </p>
        <p>
          នៅលើប្រព័ន្ធចាស់ដែលមានតែ package <code>net-tools</code>{' '}
          <code>netstat</code> ផ្តល់ចំនួនដូចគ្នា ប៉ុន្តែយឺតជាង៖
        </p>
        <pre>
          <code>{NETSTAT_EQUIV}</code>
        </pre>
        <p>បន្ទាប់មកពិនិត្យមើលថាតើម៉ាស៊ីនខ្លួនឯងជាចំណុចកកស្ទះឬទេ៖</p>
        <pre>
          <code>{LOAD_CHECKS}</code>
        </pre>
        <p>
          ក្នុង <code>sar -n DEV</code> ប្រៀបធៀប <code>rxpck/s</code> និង{' '}
          <code>rxkB/s</code> ជាមួយ baseline របស់អ្នក។ ចំណែក <code>si</code> (software interrupt)
          ខ្ពស់ក្នុង <code>top</code> ឬ run queue វែងក្នុងជួរឈរ <code>r</code> របស់{' '}
          <code>vmstat</code> មានន័យថា CPU រវល់គ្រាន់តែទទួល packets។{' '}
          <code>iftop</code> និង <code>nload</code> ប្រហែលជាត្រូវដំឡើងសិន; ត្រូវដាក់{' '}
          <code>-n</code> ឱ្យ <code>iftop</code> ជានិច្ច ដើម្បីកុំឱ្យវា resolve addresses
          រាប់ពាន់ក្នុងពេលមានឧប្បត្តិហេតុ។
        </p>

        <h2>4. តើ kernel កំពុងទម្លាក់ connections ឬទេ?</h2>
        <p>
          Floods ខ្លះមិនដែលទៅដល់ application របស់អ្នកទេ ព្រោះ kernel អស់កន្លែងមុន។
          Counters ទាំងនេះបង្ហាញវា៖
        </p>
        <pre>
          <code>{KERNEL_CHECKS}</code>
        </pre>
        <ul>
          <li>
            <strong>Conntrack ជិតដល់អតិបរមា។</strong> ពេលតារាងពេញ connections ថ្មីត្រូវបានទម្លាក់
            សម្រាប់មនុស្សគ្រប់គ្នា រួមទាំងអ្នកប្រើពិតប្រាកដ។ វាប៉ះពាល់ stateful firewalls
            និង NAT gateways ខ្លាំងជាងគេ។
          </li>
          <li>
            <strong><code>TcpExtListenOverflows</code> និង{' '}
            <code>TcpExtListenDrops</code> កើនឡើង។</strong> Accept queue របស់ listening socket ពេញ៖
            ទាំង application ទទួលយឺតពេក ឬ connections មកដល់លឿនពេក។
          </li>
          <li>
            <strong><code>TcpExtSyncookiesSent</code> កើនឡើង។</strong> SYN backlog ពេញ
            ហើយ kernel បានប្តូរទៅប្រើ SYN cookies ដែលជាសញ្ញាបុរាណនៃ SYN flood។
            វាក៏កត់ត្រា &ldquo;Possible SYN flooding on port&rdquo; ផងដែរ។
          </li>
        </ul>
        <p>
          <code>nstat</code> បោះពុម្ព counters តាំងពី boot (ជាមួយ <code>-a</code>)
          ដូច្នេះដំណើរការវាពីរដងឃ្លាតគ្នាមួយនាទី ហើយប្រៀបធៀប ឬដំណើរការវាដោយគ្មាន{' '}
          <code>-a</code> ដើម្បីមើលការប្រែប្រួលតាំងពីការដំណើរការលើកមុន។
        </p>

        <h2>5. យកគំរូ packets</h2>
        <p>
          ការ capture ខ្លីមួយប្រាប់អ្នកពី protocol, ports និង flags នៃ traffic ដោយមិនបាច់ទាយ។
          Capture ចំនួន packets ថេរទៅក្នុង file ដើម្បីឱ្យការ capture ឈប់ដោយខ្លួនឯង
          ហើយអ្នកអាចវិភាគវាដោយស្ងប់ស្ងាត់ ឬប្រគល់វាទៅ provider របស់អ្នក។
        </p>
        <pre>
          <code>{TCPDUMP_SAMPLE}</code>
        </pre>
        <ul>
          <li>ភាគច្រើនជា SYN packets ទៅ port មួយ៖ SYN flood។</li>
          <li>UDP ពី source port 53, 123, 11211 ឬ 1900 ដែលអ្នកមិនដែលស្នើ៖ reflection និង amplification តាមរយៈ DNS, NTP, memcached ឬ SSDP។</li>
          <li>Fragments ឬ protocols មិនធម្មតាជាបរិមាណច្រើន៖ flood នៅកម្រិត protocol។</li>
          <li>TCP មើលទៅធម្មតាទៅ 443 ពី addresses ច្រើន៖ ប្រហែលជានៅ application layer ដូច្នេះបន្តទៅមើល logs។</li>
        </ul>
        <div className="doc__note">
          Packet capture អាចមានទិន្នន័យផ្ទាល់ខ្លួន, cookies និង tokens។ រក្សាវាឱ្យខ្លី
          ទុកវាដោយកំណត់សិទ្ធិចូលប្រើ ហើយលុបវាចោលពេលឧប្បត្តិហេតុត្រូវបានបិទ។
        </div>

        <h2>6. អាន access log</h2>
        <p>
          សម្រាប់ flood នៅ application layer (layer 7) log របស់ web server គឺជាភស្តុតាងល្អបំផុត។
          ទម្រង់លំនាំដើម <code>combined</code> គ្មានពេលវេលា; បន្ថែមពេល request
          និងពេល upstream ដើម្បីឱ្យ endpoints យឺតលេចចេញមក៖
        </p>
        <pre>
          <code>{LOG_FORMAT}</code>
        </pre>
        <p>
          ជាមួយ fields របស់ combined <code>$1</code> គឺជា address របស់ client{' '}
          <code>$4</code> ជា timestamp <code>$7</code> ជា path <code>$9</code> ជា status
          ហើយ user agent គឺជា field ទីប្រាំមួយ ពេលបំបែកដោយ double quotes។
          One-liners ទាំងនេះឆ្លើយសំណួរធម្មតា៖
        </p>
        <pre>
          <code>{LOG_ANALYSIS}</code>
        </pre>
        <p>
          Output requests ក្នុងមួយវិនាទីខាងលើបង្ហាញការលោតពីប្រហែល 400 ទៅជាង 6,000
          ក្នុងមួយវិនាទី ដែលជាពេលត្រូវប្រៀបធៀបជាមួយការបំបែកផ្សេងទៀត។ រកមើលការប្រមូលផ្តុំ៖
          path មួយយក traffic ភាគច្រើន, user agent string មួយ, addresses មួយក្រុមតូច
          ឬ requests ដែលមាន query strings ចៃដន្យ ដែលរចនាឡើងដើម្បីជៀសវាង cache។
        </p>
        <div className="doc__note">
          នៅពីក្រោយ CDN ឬ load balancer <code>$remote_addr</code> គឺជា proxy មិនមែន client ទេ។
          កំណត់ <code>ngx_http_realip_module</code> ឱ្យទុកចិត្តតែ ranges របស់ proxy
          របស់អ្នក ឬកត់ត្រា <code>$http_x_forwarded_for</code> បើមិនដូច្នោះទេ គ្រប់ request
          នឹងមើលទៅដូចជាមកពី CDN addresses មួយក្តាប់តូច។
        </div>

        <h2>7. ដាក់ alert លើវាជាមួយ Prometheus</h2>
        <p>
          ការរង់ចាំឱ្យអ្នកប្រើត្អូញត្អែរ ធ្វើឱ្យបាត់បង់នាទីដំបូងៗ។ ច្បាប់ទាំងនេះគ្របដណ្តប់សញ្ញាខាងលើ។
          វាសន្មតថាមាន HTTP metric ឈ្មោះ <code>http_requests_total</code> ជាមួយ label{' '}
          <code>status</code>, <code>node_exporter</code> សម្រាប់ metrics របស់ host និង conntrack
          និង NGINX Prometheus Exporter ដែលអាន <code>stub_status</code> សម្រាប់{' '}
          <code>nginx_connections_active</code>។ កែឈ្មោះ និង thresholds ឱ្យត្រូវនឹង baseline របស់អ្នក។
        </p>
        <pre>
          <code>{PROM_RULES}</code>
        </pre>
        <ul>
          <li>ច្បាប់ baseline ក៏តម្រូវឱ្យមានអត្រាអប្បបរមាផងដែរ ដើម្បីកុំឱ្យ service ស្ងាត់ៗ page នរណាម្នាក់ ពេល 2 requests ក្នុងមួយវិនាទីក្លាយជា 7។</li>
          <li><code>for</code> រារាំង spike ខ្លីមិនឱ្យ page; រក្សាវាឱ្យខ្លីសម្រាប់សញ្ញាដូចជា conntrack ដែលបង្កឱ្យ outage យ៉ាងលឿន។</li>
          <li>ផ្ញើ alerts តាមផ្លូវដែលមិនពឹងលើ service ដែលកំពុងត្រូវវាយប្រហារ។</li>
        </ul>

        <h2>8. ប្រើ dashboards របស់ provider</h2>
        <p>
          Floods ធំៗត្រូវបានស្រូបយក ហេតុនេះហើយត្រូវបានមើលឃើញ នៅខាង upstream នៃ servers របស់អ្នក។
          ត្រូវដឹងថា views ទាំងនេះនៅឯណា មុនពេលអ្នកត្រូវការវា៖
        </p>
        <ul>
          <li>
            <strong>Cloudflare។</strong> Security Analytics និង views នៃ DDoS analytics
            បង្ហាញការវាយប្រហារដែលត្រូវបានកាត់បន្ថយ ទំហំរបស់វា និងច្បាប់ដែលត្រូវគ្នា។
            DDoS attack alerts អាចផ្ញើតាម email ឬ webhook ពីការកំណត់ Notifications។
          </li>
          <li>
            <strong>AWS Shield។</strong> ជាមួយ Shield Advanced, CloudWatch បោះពុម្ពផ្សាយ metrics
            ក្នុង namespace <code>AWS/DDoSProtection</code>៖ <code>DDoSDetected</code> ស្មើ 1
            ពេលការវាយប្រហារកំពុងកើតឡើងលើ resource ដែលត្រូវបានការពារ រួមជាមួយ{' '}
            <code>DDoSAttackBitsPerSecond</code>, <code>DDoSAttackPacketsPerSecond</code> និង{' '}
            <code>DDoSAttackRequestsPerSecond</code>។ បង្កើត CloudWatch alarm លើ{' '}
            <code>DDoSDetected</code>។
          </li>
          <li>
            <strong>Vercel។</strong> Tab Firewall របស់ project បង្ហាញ traffic, requests
            ដែលត្រូវបានបិទដោយការកាត់បន្ថយ DDoS របស់ platform និងច្បាប់ផ្ទាល់ខ្លួនរបស់អ្នក
            ដូច្នេះអ្នកអាចឃើញអ្វីដែលត្រូវបានស្រូបយកមុនពេលវាទៅដល់ functions របស់អ្នក។
          </li>
          <li>
            <strong>Hosting ឬ transit provider។</strong> ជាច្រើនផ្ញើការជូនដំណឹង ពេលពួកគេ
            null-route address ដែលកំពុងត្រូវវាយប្រហារ។ ត្រូវប្រាកដថា address នោះទៅដល់
            inbox ដែលមានការតាមដាន។
          </li>
        </ul>

        <h2>9. ការវាយប្រហារ ឬអ្វីផ្សេង?</h2>
        <p>
          Traffic spikes ភាគច្រើនមិនមែនជាការវាយប្រហារទេ។ មុនពេលបិទអ្វីមួយ
          ប្រៀបធៀបអ្វីដែលអ្នកឃើញជាមួយអ្វីដែលមើលទៅស្រដៀងគ្នាជាធម្មតា៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>មូលហេតុ</th>
                <th>Traffic មើលទៅដូចជា</th>
                <th>សញ្ញាសម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Flash crowd (launch, ព័ត៌មាន, post ល្បី)</td>
                <td>Browsers ពិត, user agents ចម្រុះ, លំហូរទំព័រធម្មតា, referrers ពីប្រភពនៃការចាប់អារម្មណ៍</td>
                <td>Sessions convert, login, ទិញ; traffic តាមពេលវេលានៃការប្រកាស</td>
              </tr>
              <tr>
                <td>Deploy ខុស ឬ dependency បរាជ័យ</td>
                <td>បរិមាណ requests ធម្មតា ប៉ុន្តែ errors និង latency លោតឡើង</td>
                <td>ចាប់ផ្តើមនៅពេល deploy ឬការផ្លាស់ប្តូរ config; rps នៅតែស្មើ baseline</td>
              </tr>
              <tr>
                <td>Client retry storm</td>
                <td>Apps របស់អ្នកផ្ទាល់ធ្វើ calls ដែលបរាជ័យម្តងទៀត ជាញឹកញាប់ក្នុងពេលតែមួយ</td>
                <td>Requests មកពី user agent នៃ app របស់អ្នក ហើយកើតឡើងបន្ទាប់ពី error មុន</td>
              </tr>
              <tr>
                <td>Crawler ឬ scraper ឈ្លានពាន</td>
                <td>User agents ឬ ASNs មួយ ឬពីរបីដើរកាត់ URLs ច្រើន</td>
                <td>ឈ្មោះ bot ដែលអាចកំណត់បាន, អត្រាថេរ, មិនអើពើ ឬអាន <code>robots.txt</code></td>
              </tr>
              <tr>
                <td>Load test ដែលនរណាម្នាក់ភ្លេចប្រកាស</td>
                <td>User agent របស់ឧបករណ៍មួយ, paths ថេរ, rps ជាលេខគត់</td>
                <td>Source addresses ជារបស់ក្រុមហ៊ុនអ្នក ឬអ្នកលក់សេវាតេស្ត</td>
              </tr>
              <tr>
                <td>DDoS នៅ network layer</td>
                <td>Bandwidth ឬ pps ខ្ពស់ជាង baseline ឆ្ងាយ, protocols ឬ ports ចម្លែក</td>
                <td>Packets ដែលគ្មាន client របស់អ្នកណាម្នាក់ផ្ញើ; SYN flood ឬ UDP ដែលត្រូវបាន reflect</td>
              </tr>
              <tr>
                <td>DDoS នៅ application layer</td>
                <td>Addresses ច្រើនវាយលើ paths ដែលចំណាយខ្លាំងមួយ ឬពីរបី ហើយស្ទើរតែគ្មានអ្វីផ្សេង</td>
                <td>គ្មានលំហូរទំព័រធម្មតា, query strings បំបែក cache, user agents ក្លែងក្លាយដូចគ្នា ឬផ្លាស់ប្តូរវេន</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>10. កត់ត្រាទុកពេលអ្នកធ្វើការ</h2>
        <p>
          ភស្តុតាងដែលប្រមូលបានក្នុងពេលឧប្បត្តិហេតុ គឺជាអ្វីដែល provider, ក្រុមរបស់អ្នក
          និងប្រហែលជាអាជ្ញាធរអនុវត្តច្បាប់នឹងសួររកនៅពេលក្រោយ។ ចាប់ផ្តើម note រួមមួយ
          នៅ alert ដំបូង ហើយបំពេញវាពេលអ្នកដឹងបន្ថែម៖
        </p>
        <pre>
          <code>{INCIDENT_NOTE}</code>
        </pre>
        <p>
          ប្រើ timestamps ជា UTC រក្សា pcap និងការដកស្រង់ logs ជាមួយ note ហើយកត់ត្រា
          គ្រប់សកម្មភាពជាមួយពេលវេលាដែលវាត្រូវបានធ្វើ ដើម្បីឱ្យអ្នកអាចផ្គូផ្គងការផ្លាស់ប្តូរ
          ក្នុង graphs ជាមួយអ្វីដែលអ្នកបានធ្វើនៅពេលក្រោយ។
        </p>

        {detectionLearn.km.bottom}

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>មាន baseline នៃ bps, pps, rps, ការលាយ errors, latency និង connection states តាមម៉ោង និងថ្ងៃក្នុងសប្តាហ៍។</li>
          <li>Alerts ចេញលើអត្រាធៀបនឹង baseline, សមាមាត្រ 5xx, ចំនួន connections, ការពេញនៃ conntrack និងអត្រា packets។</li>
          <li>Alerts ទៅដល់មនុស្សតាមរយៈ channel ដែលមិនពឹងលើ service ដែលត្រូវវាយប្រហារ។</li>
          <li>វិស្វករ on-call ស្គាល់ triage commands សម្រាប់តែអាន ហើយមានឧបករណ៍ដែលត្រូវការដំឡើងរួចហើយ។</li>
          <li>Access logs កត់ត្រា address ពិតរបស់ client និងពេលវេលានៃ request។</li>
          <li>Dashboards និង DDoS alerts របស់ provider ត្រូវបានរៀបចំ ហើយការជូនដំណឹងទៅដល់ inbox ដែលមានការតាមដាន។</li>
          <li>Flash crowds, deploys, retry storms, crawlers និង load tests ត្រូវបានលុបចោលពីការសង្ស័យ មុនពេលបិទ។</li>
          <li>មាន template សម្រាប់ incident note ហើយភស្តុតាងដូចជា pcaps ត្រូវបានរក្សាទុកដោយកំណត់សិទ្ធិចូលប្រើ។</li>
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
