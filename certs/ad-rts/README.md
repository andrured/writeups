---
title: "Certified AD Red Team Specialist (AD-RTS) — What I demonstrated"
type: cert-summary
platform: cwl
status: n/a
difficulty: n/a
date: 2026-12
mitre: [T1590.002, T1046, T1087.002, T1069.002, T1190, T1059, T1059.001, T1558.004, T1110.002, T1134.001, T1003.001, T1552.001, T1552.002, T1649, T1550.002, T1021, T1021.002, T1114.002, T1078]
tools: [nmap, dig, ldapsearch, impacket, hashcat, certipy, pypykatz, burpsuite]
lang: en
---

# Certified AD Red Team Specialist (AD-RTS) — What I demonstrated
> 🇪🇸 [Versión en español](README.es.md)

**Issuer:** CyberWarFare Labs · **Date:** 2026-12 · **Verify:** <https://labs.cyberwarfare.live/credential/achievement/6b1b8a822addb03ed56eba37>

## What it assesses
A hands-on, practical certification in which the candidate compromises a multi-host Active Directory environment end to end. It covers external and internal reconnaissance, initial access through identity and web weaknesses, privilege escalation, credential access, abuse of AD Certificate Services, lateral movement and access to high-value data. The focus is on chaining misconfigurations and weak credential hygiene rather than on exploiting novel vulnerabilities.

This page is deliberately limited to the skills and techniques demonstrated. It contains no lab walkthrough, environment details, credentials or flags, in line with the certification's rules.

## Techniques demonstrated

### Reconnaissance and discovery
| Technique | ATT&CK | How it's detected | Hardening |
|---|---|---|---|
| DNS enumeration, including zone transfer requests | T1590.002 | DNS server logs showing AXFR/IXFR queries from hosts that are not authorized secondaries | Restrict zone transfers to named secondaries; filter DNS at the network edge |
| Network service discovery | T1046 | IDS/NetFlow alerts on port and version sweeps; firewall deny bursts | Network segmentation; expose only required services; rate-limit scans |
| Domain account and group discovery over LDAP | T1087.002, T1069.002 | Anonymous or unusual LDAP binds on domain controllers; high-volume LDAP queries from a single host | Disable anonymous LDAP binds; monitor LDAP query volume; least-privilege directory read access |

### Initial access
| Technique | ATT&CK | How it's detected | Hardening |
|---|---|---|---|
| Exploiting a web application vulnerability that leads to code execution | T1190 | WAF and web server logs with anomalous requests; application errors; shell interpreters spawned by the web worker process | Patching and secure development; WAF; keep secrets out of the application and its configuration; run app pools with minimal rights |
| AS-REP roasting of accounts without Kerberos pre-authentication | T1558.004 | Event 4768 with pre-authentication type 0; audit of accounts with `DONT_REQ_PREAUTH` | Require pre-authentication on all accounts; long random passwords for any exception |
| Offline password cracking | T1110.002 | Hard to see offline; detect the upstream roasting and unexpected logons with the recovered account | Strong password policy and banned-password lists; MFA; long random service-account passwords or gMSA |
| Valid account use with recovered credentials | T1078 | Impossible-travel and atypical-source logons (Events 4624/4625); first-time access to sensitive services | MFA where possible; credential hygiene; alert on anomalous account usage |

### Execution and privilege escalation
| Technique | ATT&CK | How it's detected | Hardening |
|---|---|---|---|
| Command and scripting interpreter abuse, including PowerShell | T1059, T1059.001 | Script block logging (Event 4104); process creation (4688 / Sysmon 1) with unusual parent-child chains such as a service or web process spawning a shell | Constrained Language Mode; AppLocker/WDAC; AMSI; restrict dangerous features of database and web services |
| Access token impersonation through privileges held by service accounts | T1134.001 | Privilege use events (4673/4674); anomalous named pipe creation; SYSTEM child processes of service accounts | Remove unneeded impersonation privileges; run services as virtual accounts or gMSA; apply patches |

### Credential access
| Technique | ATT&CK | How it's detected | Hardening |
|---|---|---|---|
| LSASS memory credential dumping with signed system binaries | T1003.001 | Sysmon Event 10 (access to LSASS); rundll32 loading a comsvcs-style minidump export; EDR memory-access alerts | Credential Guard; LSA protection (RunAsPPL); ASR rules for LSASS credential theft; EDR coverage |
| Credentials in files and scripts | T1552.001 | File access auditing on scripts and scheduled tasks; secret scanning of hosts and shares | Remove embedded credentials; use a secrets manager or gMSA; audit scheduled tasks |
| Credentials in the registry and locally protected secrets | T1552.002 | Registry access auditing on application keys; DPAPI unprotect calls from unexpected processes | Do not store domain credentials locally; avoid machine-scope DPAPI for secrets; vault-based secret delivery |
| Abuse of vulnerable AD Certificate Services templates to forge identity | T1649 | CA events 4886/4887 where the requested subject alternative name does not match the requester; certificate-based logons by privileged accounts | Remove enrollee-supplied subject from authentication templates; require manager approval; enforce strong certificate mapping; regular template audits with PKI auditing tools |

### Lateral movement
| Technique | ATT&CK | How it's detected | Hardening |
|---|---|---|---|
| Pass-the-hash | T1550.002 | Event 4624 logon type 3 with NTLM for privileged accounts; NTLM from unexpected sources | Protected Users group; tiered administration; LAPS; restrict or disable NTLM |
| Remote services and administrative shares | T1021, T1021.002 | Admin share access (5140/5145); remote service or process creation; remote management protocol logons | Block SMB/RPC between workstations and servers; restrict local admin; host firewall rules |

### Collection
| Technique | ATT&CK | How it's detected | Hardening |
|---|---|---|---|
| Remote email collection | T1114.002 | Mail server audit logs showing one account reading many mailboxes | Least privilege on mailbox permissions and alerts on bulk mailbox access; mailbox audit logging; do not keep credentials in mail |

## Skills demonstrated
- Mapping an unknown AD estate from the outside and the inside, and prioritising what to attack.
- Chaining small misconfigurations (identity, services, certificates, secrets storage) into full domain compromise.
- Spotting and abusing AD Certificate Services weaknesses, and knowing how to audit and fix them.
- Working through hardened Windows hosts with living-off-the-land methods while understanding the telemetry they generate.
- Translating every offensive step into detection logic and a concrete hardening recommendation.

## Tooling
nmap, dig, ldapsearch, Impacket, hashcat, Certipy, pypykatz, Burp Suite and standard Windows built-in tooling.

## Related public write-ups
The techniques are reproduced in full on GOAD and my own labs. Links will be added here as they are published.
