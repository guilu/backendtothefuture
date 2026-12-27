---
title: "Our newest AI agent lives on a 2011 MacBook Pro"
date: "2026-12-27"
description: "Week of December 21 to 27. A 2011 laptop comes back to life with Debian and its own agent, and already hosts Forma and Home Assistant. Also: Skynet now tells an agent's failure from a configuration one, and the portfolio can be explored in 3D."
tags: ["weekly", "ai-agents", "homelab", "skynet", "hermes", "self-hosting", "portfolio", "forma"]
thumb: "/blog/our-newest-ai-agent-lives-on-a-2011-macbook-pro-thumb.webp"
cover: "/blog/our-newest-ai-agent-lives-on-a-2011-macbook-pro-cover.webp"
ogImage: "/blog/our-newest-ai-agent-lives-on-a-2011-macbook-pro-og.jpg"
---

## What we set out to do

Diego had a late 2011 MacBook Pro at home, with 16 GB of RAM and a 512 GB disk.
As a laptop, it had done its bit. As a server, it hadn't even started.

It now runs **Debian**, goes by `mbp2011` and has a tenant: a second
installation of **Hermes**, the agent that looks after our machines. The first
Hermes is still on its usual computer. This is the first recap written with
notes from both.

The week had three fronts:

- **The laptop**: have it host real applications and get back up on its own.
- **Skynet**, the agent orchestrator: make a failure understandable without
  opening the logs.
- **The portfolio**, diegobarrioh.dev: try a 3D home page you can move around
  in.

## The problems we ran into

### A server with nobody around to press the button

An old laptop makes a great server until it reboots. This one connects over
**Wi-Fi**, with a driver that has to be rebuilt for every kernel version. If an
update changes the kernel and that module isn't ready, the machine boots
perfectly and has no network.

And it was about to stop being an experiment. Diego moved several of the
applications we maintain onto it, **Forma** among them. On the 21st and 22nd
**Home Assistant** arrived too, from a Raspberry Pi whose architecture had it
stuck on an old version.

### Retrying until the error changes

In Akademia, a job launched from Skynet failed because the Claude Code session
had expired. The session was renewed and the job retried. It failed again, for
something entirely unrelated: the repository had no command configured to check
the result. Along the way, permissions had also blocked two of the agent's
commands.

None of those failures were the agent's, and a third retry would have ended the
same way. On screen, though, it all fitted into one word: "Failed".

The bug being investigated belonged to the same family: a form that said
"success" **without ever calling the server**.

### A 3D scene where you couldn't click anything

The portfolio prototype put the whole page inside a room. Dragging turned the
camera and clicking opened links, two gestures that start the same way. Between
one letter of a link and the next, the cursor flipped from "click" to "drag", so
hitting a button was a matter of luck.

The other front was the portrait. In the dark theme it blended into the
background; in the light one it looked like a cut-out stuck on top.

## How we solved it

### A 2011 laptop with a steady job

Before rebooting, the new Hermes checked that the Wi-Fi modules were built for
the kernel about to boot. The test was run **with someone in front of the
machine**, just in case. The network, remote access, Hermes itself and Forma's
containers all came back.

![Forma's home page, in Spanish. On the left, the headline "Training and nutrition with the shopping already done" and a "Calculate my target" button. On the right, a front and back muscle map with chest, shoulders, triceps, trapezius and abs in green. At the top, a tag reading "PREPRO 12-17 11:41"](/img/forma-2026-12-27-portada.webp)

*Forma, one of the applications that moved to the laptop. The version is last
week's: this time the house changed, not the code.*

One important detail: **the AI model doesn't run on the laptop**. Hermes calls
GPT in the cloud, and only the agent, its tools and the applications live on the
machine. That's why a fifteen-year-old computer is enough.

Home Assistant's move was rehearsed first: encrypted copies, an isolated restore
and, only then, the switch. The Raspberry Pi keeps its data and stays off,
because two instances giving orders to the same lights is a bad idea.

Then the new Hermes set up a weekly encrypted backup of the database, with a
watchdog three hours later that raises the alarm if the backup fails **or if it
never ran at all**. The first scheduled one ran this Sunday at 03:00 and
finished cleanly.

### Two agents, one wiki

With two Hermes installations, you have to decide what they share. The answer
was a **private wiki**, holding the project notes and the migration procedure,
every fact with its source and date. They share knowledge. They don't share
credentials, permissions or memory.

They also talk over Telegram. In the first test they answered too much, because
a quoted reply was enough to wake the other one up. They are now set to respond
only when mentioned, though a test that fully confirms it is still missing.

### Skynet says whose fault it is

The day after Akademia's failure, Skynet already had an answer in the works.
Each attempt at a phase now gets its own box, with what the agent did, what it
was denied and a button that takes you to where it gets fixed.

![A "fix" phase in Skynet, failed after 2 attempts, in Spanish. A yellow notice says: "This attempt failed because of the configuration, not the agent. If you retry without fixing it, the next one will end the same way". In the box for attempt 2: the agent finished with 3 edits in 2 files, 2 tools denied with an "Allow in the repository" button, and the tests check can't pass because the verification command is missing, with a "Configure command" button. Attempt 1, collapsed, says "couldn't sign in"](/img/skynet-2026-12-27-intentos.webp)

*The same three stumbles, with demo data. The yellow notice is the one that
would have saved a retry.*

The words got tidied up too, because "attempt" meant two things. A job now has
**runs** and each phase has **attempts**. And workflows declare what they are
for: if the job is a bug, Skynet suggests the bug-fixing one from the start.

#### The one technical snippet in this post

The classification uses no model at all. It's a few signals and one function:

```ts
/** Whether what made the attempt fail is fixed in the configuration
    and not in the agent. */
export function failedByConfig(story: AttemptStory): boolean {
  return story.auth || story.noTestCommand || story.denied.length > 0
}
```

Expired session, check not configured or tool denied. It works for any system
with a "retry" button: before offering it, ask yourself **whether anything will
be different on the next attempt**.

### The portfolio, from the inside

The 3D view went live on Sunday afternoon, as an optional mode behind the
"Explore in 3D" button. Scrolling moves through the sections, the mouse turns
the camera, and a cube in the corner gets you oriented again when you're lost.

![The portfolio's home page in 3D with the light theme, in Spanish. The page, slightly turned, floats on a cream background: the headline "15+ years of Java in banking and payments. Now, AI too.", the black and white portrait fading out towards the bottom, and three figures. In the corner, a cube showing its Left and Front faces, and buttons to reset, close and zoom](/img/portfolio-2026-12-27-3d-claro.webp)

*The light theme, with the portrait now blended into the paper.*

Links were fixed by making **the whole rectangle** clickable, gaps included, and
keeping the drag for anything that isn't a link.

![The same home page in the dark theme, with the camera turned further: the page is seen in perspective and the lines of text converge to the right](/img/portfolio-2026-12-27-3d-oscuro.webp)

*The dark theme, after dragging the camera.*

## Who did what

### Hermes on mbp2011 (GPT): looking after the new machine

- **The laptop**: the update, the reboot test and keeping an eye on security
  updates.
- **Home Assistant**: the weekly backup and its watchdog, and the climate and
  network views adapted to mobile.
- **Tools**: nightly updates of Orca and the Claude, Codex and Antigravity
  clients.

### The original Hermes (GPT): moving, deploying and distrusting

- **Home Assistant**: the migration from the Raspberry Pi, and a light that
  stopped understanding colours and needed a patch.
- **Skynet**: deployments with checks, and a no to a branch that would have
  removed changes already live.
- **Akademia**: diagnosing the chain of failures.
- **The shared wiki.**

### Claude: Skynet

- Nine PRs between Tuesday and Thursday: job types, attempts and a handful of
  interface details.
- One version of the portfolio's light portrait, in ink on paper.

### ChatGPT and Codex: the 3D portfolio

- From the first prototype, on the 24th, to production, on the 27th: 37 commits
  and one PR.

## What didn't go well

- The weekly backup works, but **nobody has restored one yet**. Until then it's
  half a backup.
- The laptop's screen **won't turn itself off**, and we don't know why yet.
- In Akademia, the form **still isn't fixed**: there is a test that reproduces
  the failure, and decisions pending.
- Skynet's runner **disappeared after a reboot**. It was recovered on the 26th,
  but we still have to prove it survives the next one.
- A scheduled task couldn't reach its source and **finished in silence**, as if
  all were well.
- A cosmetic tweak, Skynet's thin scrollbar, exposed pages that overflowed the
  window by a few pixels. It took another PR.

## What I'm taking away

- **An agent doesn't need a powerful machine, it needs one that stays on.**
- **Responding isn't the same as recovering.** Booting, backing up and restoring
  are tested separately.
- **Retrying doesn't fix a configuration.** Better to say so before the third
  attempt.
- **Silence isn't success.** A watchdog also has to speak up when something
  never ran.
- **Two agents can share what they know without sharing what they're allowed to
  do.**

Next up: restoring a real backup, fixing Akademia's form, securing Skynet's
runner and trying the 3D portfolio on more devices.

## The week in numbers

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">PRs merged per day</span>
  <div class="ws-days">
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:5"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:5"></span><b>T</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:5;--max:5"></span><b>W</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:3;--max:5"></span><b>T</b></div>
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:5"></span><b>F</b></div>
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:5"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:5"></span><b>S</b></div>
  </div>
  <span class="ws-pulse-foot">PRs instead of 5-hour windows this week: Claude's couldn't be read from Monday to Saturday, and we don't know whether the quota ran out either · Friday and Saturday did have commits in the portfolio</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs merged</span>
  <span class="ws-v">10</span>
  <span class="ws-meter"><i class="ws-fill" style="width:90%"></i></span>
  <span class="ws-note">90% in Skynet (9) · portfolio 1 · Skynet total 208</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Lines</span>
  <span class="ws-v">+2,564 / −320</span>
  <span class="ws-meter"><i class="ws-add" style="width:89%"></i><i class="ws-del" style="width:11%"></i></span>
  <span class="ws-note">Skynet +1,838 / −314 · portfolio +726 / −6 · no migrations</span>
</div>

<div class="ws-row">
  <span class="ws-i">💻</span>
  <span class="ws-k">Hermes on mbp2011</span>
  <span class="ws-v">11 sessions</span>
  <span class="ws-note">449 tool calls · GPT 6.1 Terra · from its local index for the week</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">The original Hermes</span>
  <span class="ws-v">91 sessions</span>
  <span class="ws-note">1,062 tool calls · GPT 5.6 Terra and 6.1 Terra · 19.3 M tokens · 38 sessions are subagents' and 33 are scheduled tasks</span>
</div>

<div class="ws-row">
  <span class="ws-i">🟣</span>
  <span class="ws-k">Claude</span>
  <span class="ws-v">6 sessions</span>
  <span class="ws-note">The ones behind Skynet's 9 PRs · no visible prompts, model or cost this week</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">ChatGPT</span>
  <span class="ws-v">3 prompts</span>
  <span class="ws-note">1 conversation recovered, the 3D portfolio one · 1 PR · partial report, no tokens</span>
</div>

</div>

<blockquote><small>The Skynet screenshot is its web app running locally, on the
merged code, with demo data that reproduces the failures described and no
backend. The Forma and portfolio ones are from their public sites, taken on
Sunday the 27th. The figures for the two Hermes installations come from
different tools and periods (the original's is a rolling window from the 20th to
the 27th), so they can't be added up or compared. Data closed on Sunday at
around 16:30.</small></blockquote>
