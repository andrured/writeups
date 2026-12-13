---
title: "Certified Red Team Infra Dev (CRT-ID) — What I demonstrated"
type: cert-summary
platform: cwl
status: n/a
difficulty: n/a
date: 2026-12
mitre: [T1090.002, T1071.001, T1105, T1036]
tools: [nginx]
lang: en
---

# Certified Red Team Infra Dev (CRT-ID) — What I demonstrated
> 🇪🇸 [Versión en español](README.es.md)

**Issuer:** CyberWarFare Labs · **Date:** 2026-12 · **Verify:** <https://labs.cyberwarfare.live/credential/achievement/6b1f018aba125e8c16d467b3>

## What it assesses
A hands-on, practical certification on red team infrastructure development. The candidate works on the traffic-handling layer of an engagement: the redirector that sits between a target environment and the operator's backend services. It covers deciding which traffic is allowed through, keeping the real backend out of sight, making the infrastructure look like ordinary web activity, and delivering payloads in a controlled way. The emphasis is on understanding how the pieces fit together and why each design choice exists, not on exploiting vulnerabilities.

This page is deliberately limited to the skills and techniques demonstrated. It contains no lab walkthrough, environment details, configuration, credentials or flags, in line with the certification's rules.

## Concepts demonstrated

### Why redirectors exist
- A redirector is a disposable front end placed in front of C2 or payload servers. Target-side traffic only ever touches the redirector, so if it is discovered, blocked or burned, it is replaced without losing the backend.
- It separates infrastructure into tiers: short-lived, exposed edge nodes, and long-lived backend services that are never directly reachable from the target network.
- It centralises policy. Decisions about who may reach the backend are made at one narrow point instead of in the backend itself.

### Filtering legitimate versus unwanted traffic
- Only traffic that matches the expected profile is forwarded to the backend. Everything else, such as scanners, analysts, crawlers and misdirected requests, is answered as an unremarkable web server would answer.
- Several independent signals are combined (source network, client characteristics, requested path, request rate) so that no single weak check carries the whole decision.
- Request-rate control limits enumeration and noisy probing against the exposed edge.
- An important lesson is that client-supplied attributes are trivially spoofable. They are acceptable as one layer of operator tradecraft, but are never a security control on their own.

### Blending in with normal web traffic
- The edge presents plausible web behaviour: a benign default response, ordinary-looking paths and standard protocol use over web ports.
- **Minimal exposure:** the edge exposes only what is strictly necessary, and its role within the infrastructure should not be inferable from outside.
- **Separation of interface and implementation:** the public structure does not mirror how the infrastructure is organised internally.

### Serving payloads
- Payloads are hosted on a backend that is not internet-facing, and the redirector retrieves and relays them only to clients that pass the policy.
- **Decoupling between tiers:** the backend can evolve or be replaced with no visible change in the exposed layer.

## Techniques demonstrated
| Technique | ATT&CK | What was demonstrated (concept level) | How it's detected | Hardening |
|---|---|---|---|---|
| External proxy and redirector infrastructure | T1090.002 | Using an intermediary host to relay traffic to a hidden backend, with tiered infrastructure and request filtering at the edge | Proxy and web server logs showing a host that forwards to a backend and answers differently depending on the client; NetFlow showing relay-like paired flows; newly registered or low-reputation domains and recently issued certificates on the edge; unrelated-site redirects on paths that look like payload paths | Egress filtering and allow-listed destinations; TLS inspection where policy permits; domain reputation and age checks; threat intel feeds on known hosting ranges; review of reverse-proxy configurations in your own estate |
| Application layer protocol over web protocols | T1071.001 | C2 and payload traffic carried over HTTP(S) so it resembles routine browsing, with client-profile and rate-based gating | Beaconing analysis (regular intervals, low jitter, uniform response sizes); rare or fixed user-agent strings; repetitive URI patterns; JA3/JA4 fingerprints and TLS anomalies that do not match the claimed client; unusual request-to-response ratios per host | Proxy-enforced egress for all web traffic; baseline user-agent and TLS-fingerprint allow-lists; DNS and web analytics for periodic connections; do not rely on user-agent as a trust signal |
| Ingress tool transfer | T1105 | Delivering a payload from a protected backend to the target through the redirector only when the request passes policy | Downloads of script or executable content from uncommon or newly seen domains; content-type and file-extension mismatches; endpoint telemetry of a process fetching and then executing a file; proxy logs with first-seen destinations | Block or sandbox executable and script downloads at the proxy; application control (AppLocker/WDAC); EDR rules on download-then-execute chains; restrict which processes may reach the internet |
| Masquerading | T1036 | Making edge infrastructure and its paths look like ordinary web content, and keeping the real storage location hidden behind a neutral public name | Public names whose content type does not match the resource, benign-looking paths returning payload-like content to select clients only; inconsistent server behaviour between different client profiles; content inspection that finds executable material behind innocuous URLs | Content-type and magic-byte inspection at the proxy; sandbox detonation of downloaded files; hunting for hosts with divergent responses by client; strict allow-listing of destinations |

## Skills demonstrated
- Designing tiered red team infrastructure in which the exposed edge is expendable and the backend is never directly reachable.
- Reasoning about what a defender sees at each layer and shaping infrastructure so it is quiet without being fragile.
- Separating public naming from internal layout, and combining several weak signals into a resilient access policy.
- Understanding why client-controlled attributes are poor security controls, and applying that from the defender's side.
- Translating every infrastructure decision into detection logic and a concrete hardening recommendation.

## Tooling
An Nginx reverse proxy used as the redirector, plus general-purpose web, networking and VPN tooling.
