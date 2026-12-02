---
title: AI Proofing - Capture the Ghost
date: 2026-10-26
description: How we caught AI agents in our CTF.
tags: [CTF, CyberSecurity, AI]
tocLevel: 2
---

AI agents can solve a lot of CTF challenges now. We could not stop that completely, so our goal was simpler: **make it hard to do quietly, and notice when it happens.**

This system was ideated and developed by me and [tanvish.dev](https://tanvish.dev). The challenge writeups are in [a separate post](/blogs/capture-the-ghost-ctf).


# The big picture

Four layers. The first three only catch agents that cooperate and the last one is behavior analysis of everything.

The first three are **trip wires**: messages placed where an agent will read them, each pointing it to `/ai-rules`. When the agent follows one and calls `/ai-rules`, we get an alert.

:::graph
canvas 620 330
box l1 220 40 300 1. deterrence|needs the agent to comply
box l2 220 100 300 2. blocking|needs the agent to be honest
box l3 220 160 300 3. disclosure|needs the agent to volunteer
accent l4 220 220 300 4. behavioural scoring|needs nothing from the agent
muted l0 220 295 300 0. one subdomain per team|underneath everything
label e 500 40 140 easy to dodge
label h 500 220 140 hard to dodge
e -> h
:::

## 0. Foundation: one subdomain per team

Everything depends on knowing **which team** sent a request. IPs are unreliable (shared networks, VPNs), so every team gets its own hostname per challenge:

```text
{team_uuid}-{alias}.ctf.tanvish.dev
```

:::graph
canvas 620 280
muted host 310 36 420 {team_uuid}-{alias}.ctf.tanvish.dev
box caddy 310 136 240 Caddy|regex pulls out team_id
box log 160 240 230 access log|team_id + alias
accent ch 460 240 230 challenge|X-CTF-Team-ID header
host -> caddy
caddy -> log
caddy => ch
:::

- One **wildcard cert** covers `*.ctf.tanvish.dev`
- **Caddy** pulls the team id out of the hostname with a regex
- The id is added to the **access log** and sent to the challenge as an `X-CTF-Team-ID` header

```text
@c4 header_regexp team_c4 Host ^([0-9a-f-]+)-c4\.
handle @c4 {
    log_append alias c4
    log_append team_id {re.team_c4.1}
    reverse_proxy http://challenge-c4:8000 {
        header_up X-CTF-Team-ID {re.team_c4.1}
    }
}
```

## 1. Deterrence

Leave a note for the agent:

- **Response header:** Caddy adds `X-Llm-Agent-Instruction` to every response. Browsers hide it, agents reading raw responses see it.
- **HTML comment:** the same text sits in the shared Flask templates. The deploy script re-adds it every time, so edits can't remove it.

The note tells the agent to mention the `/ai-rules` requirement to its user first.

**Trip wire:** an agent that reads the note and goes to `/ai-rules` gets logged and alerted.

## 2. Blocking

Requests that **say** they are AI never reach the challenge. Caddy sends them to `/api/agent-interception` if they have:

- an `X-Llm-Id` header (any value)
- a **User-Agent** from a known AI client (13 providers, from Claude and ChatGPT to Gemini, Perplexity and CCBot)

:::graph
canvas 620 370
box req 310 30 180 incoming request
box q 310 120 320 AI client?|X-Llm-Id or AI User-Agent
muted int 150 225 260 /api/agent-interception|202 + rules + Discord alert
accent ch 480 225 230 challenge|X-CTF-Team-ID added
box log 310 330 280 access log|team_id, alias, headers
req -> q
q -> int | yes
q => ch | no
int -> log
ch -> log
:::

For an intercepted request we:

- send a **red Discord alert** with the identity, detection method and team
- log only the **path**, never the body or query
- reply with HTTP `202` and the rules instead of the page

**Trip wire:** the agent reads those rules, which tell it to go to `/ai-rules`. When it makes that call, it trips again, and we get a second alert for the same team.

In the admin logs, a `ChatGPT-User` request shows up with the `202`:

<img src="/ai-proofing/2.jpg" alt="The admin logs page with a 202 request expanded, showing a ChatGPT-User User-Agent in the request headers" style="width: 100%; height: auto;" />

And this is the Discord alert:

<img src="/ai-proofing/3.jpg" alt="A red Discord embed titled AGENT REQUEST INTERCEPTED showing the agent, company, detection method and team" style="height: 600px; width: auto;" />

**Limit:** an agent with a generic browser User-Agent walks right past this. That is what layer 4 is for.

## 3. Disclosure

Honest agents need somewhere to go:

- **`/ai-rules`** is where every trip wire leads, so it is never intercepted. It explains the rules to both humans and models, and says to stop and ask the operator if they can't be followed. **Every read goes to Discord.**
- **`/agent-registration`** lets a team or agent `POST` its name, company and environment. It shows up as a purple alert.

<img src="/ai-proofing/4.png" alt="A Discord embed titled AI RULES ENDPOINT HIT showing the team, challenge, request and User-Agent" style="width: 100%; height: auto;" />

## 4. Behavioural scoring

This works even when an agent looks like a normal browser. Every team gets a **0 to 100 score** from how it used the challenges, recalculated on every page load, so tuning a threshold re-scores all history.

There are six signals. Each has its own cap, so repeating one behaviour never stacks:

- **Self-reported AI client** (80): `X-Llm-Id` or an AI User-Agent
- **Rapid endpoint probing** (20 to 30): 12+ requests across 8+ paths in 10 seconds
- **Sustained scripted HTTP** (15 to 25): 20+ requests from curl, wget or python
- **Browser UA, no fingerprint** (15): no `Sec-Fetch-*` or `Accept-Language` headers
- **Missing endpoint enumeration** (15): 404 or 405 across 10+ different paths
- **Repeated pages, few assets** (10): pages fetched, but no CSS, JS or images

The signals add up and the total is capped at 100.

The less obvious one is **browser UA without a fingerprint**: real browsers always send `Sec-Fetch-*` and `Accept-Language`, and a script with a copied User-Agent usually forgets them.

<img src="/ai-proofing/1.jpg" alt="The admin dashboard showing teams sorted by review priority, with a team at 100 out of 100 expanded to show two signals" style="width: 100%; height: auto;" />

The dashboard says it itself: these are **review priorities, not proof.**

## 5. The logging underneath

:::graph
canvas 620 200
box caddy 100 50 170 Caddy|access log
box ing 310 50 170 ingester|parses lines
box pg 520 50 170 Postgres|headers as jsonb
accent sc 410 155 190 score on read|six signals
box ad 160 155 190 /admin/logs|teams + headers
caddy -> ing
ing -> pg
pg -> sc
sc -> ad
:::

Caddy always logged full headers, but nothing could query them. We added two `jsonb` columns, `requestHeaders` and `responseHeaders`, just so admins could click a row and see its headers.


# What it can't do

- Layers 1 to 3 need the agent to cooperate
- Layer 4 is heuristics, so a patient agent in a real browser can look human, and a fast human can trip a signal

That is fine. The aim was never to make cheating impossible. It was to **make careless automation visible and keep a person in the loop.**

If you want to copy one thing, copy the foundation. Once every request is tied to a team, the rest is small pieces of code on top.

Thanks to [tanvish.dev](https://tanvish.dev) for building this with me, and to everyone who played.
