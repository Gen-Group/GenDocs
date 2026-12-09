/** The tested nftables ruleset shown on the firewalls page and used in its lab. */
export const NFT_RULESET = `#!/usr/sbin/nft -f
# /etc/nftables.conf — web server: SSH, HTTP and HTTPS in; everything else dropped

# Replace only this file's table. "flush ruleset" would also delete the
# tables that Docker, Fail2Ban or your cloud agent created.
table inet filter
delete table inet filter

table inet filter {
    # Addresses allowed to use SSH (your office or VPN range)
    set admin_v4 {
        type ipv4_addr
        flags interval
        elements = { 203.0.113.0/24, 10.8.0.0/24 }
    }

    # Remembers each SSH source for a minute, to rate-limit it
    set ssh_ratelimit {
        type ipv4_addr
        flags dynamic
        timeout 1m
    }

    chain input {
        type filter hook input priority filter; policy drop;

        # 1. Replies to connections we started, and packets of allowed connections
        ct state established,related accept
        ct state invalid drop

        # 2. Loopback: local programs talking to each other
        iif "lo" accept

        # 3. ICMP that networks need to work (ping, path MTU, IPv6 neighbour discovery)
        ip protocol icmp icmp type { echo-request, destination-unreachable, time-exceeded } limit rate 10/second accept
        ip6 nexthdr icmpv6 icmpv6 type { echo-request, destination-unreachable, packet-too-big, time-exceeded, parameter-problem, nd-router-advert, nd-neighbor-solicit, nd-neighbor-advert } accept

        # 4. SSH only from admin addresses, and at most 10 new connections a minute per source
        tcp dport 22 ip saddr @admin_v4 ct state new add @ssh_ratelimit { ip saddr limit rate 10/minute burst 5 packets } accept

        # 5. The public web service
        tcp dport { 80, 443 } accept
        udp dport 443 accept   # HTTP/3 (QUIC), only if your server uses it

        # 6. Everything else: log a sample, then drop (the policy)
        limit rate 5/minute log prefix "nft-input-drop: " level info
    }

    chain forward {
        type filter hook forward priority filter; policy drop;
    }

    chain output {
        type filter hook output priority filter; policy drop;

        ct state established,related accept
        oif "lo" accept

        # Only the outbound traffic this server needs
        udp dport 53 accept                       # DNS
        tcp dport 53 accept
        udp dport 123 accept                      # NTP time sync
        tcp dport { 80, 443 } accept              # package updates, APIs
        ip protocol icmp accept
        ip6 nexthdr icmpv6 accept

        limit rate 5/minute log prefix "nft-output-drop: " level info
    }
}`
