---
title: "Our design AI now opens its own pull requests"
date: "2026-11-29"
description: "Week of November 23–29. Skyny, Skynet's 3D mascot, is designed in one AI and built in another. Copying the design from one to the other ended up losing work without anyone noticing, and the fix was to stop copying: now the AI that designs works in the repository and the one that builds reviews."
tags: ["weekly", "ai-agents", "code-review", "skynet", "threejs", "frontend", "homelab"]
thumb: "/blog/our-design-ai-now-opens-its-own-pull-requests-thumb.webp"
cover: "/blog/our-design-ai-now-opens-its-own-pull-requests-cover.webp"
ogImage: "/blog/our-design-ai-now-opens-its-own-pull-requests-og.jpg"
---

## What we set out to do

**Skynet** is the orchestrator where several coding agents plan, implement,
review and deliver changes on their own. It has a mascot, **Skyny**: a 3D
robot shaped like an onigiri with a screen for a face, which changes
expression depending on what the agents are doing.

Last week ended with a lesson: a design made in another AI's file is a
contract, and you port it whole. This week was about living up to it in a
big way. Skyny **v5** was going to leave the login page and stay across the
whole app: floating above the page, with a glass visor to show text, and
with gestures to spin it and move it out of the way.

The division of labour was the one from recent weeks, with a new player:

- Diego designs Skyny in **Antigravity**, Google's environment that runs on
  Gemini, on a "studio": a self-contained HTML file with every state,
  gesture and accessory;
- **Claude** takes that HTML and translates it into the app's 3D modules,
  with TypeScript, the theme's colours and no external dependencies;
- and **Hermes** deploys whatever gets merged to the test machine.

For the first time, Antigravity sent its own weekly report. And it was the
busiest one: 62 messages, against Claude's 28.

## The problems we ran into

### A floating Skyny is a layer that covers everything

Putting a mascot on top of the page sounds simple until you do it. Diego
wanted it draggable, kept inside the edges of the screen and, in his words,
something "we can move out of the way with the mouse so we can click the
buttons". Then he wanted it **twice as big**.

At double size, Skyny really did cover tabs and buttons. The end-to-end
tests found it before anyone else did: **six red tests across four
rounds**, because Skyny was sitting right on top of "Publish…" or "More".

The glass visor, the *scouter*, had a saga of its own. At normal size the
glass was about 40 pixels wide and the sentences were unreadable. Making it
bigger covered his face. Zooming the camera onto the glass cropped Skyny
into a square. Three attempts at a single question: how do you read text on
a tiny piece of glass.

### The copy nobody saw change

Meanwhile, the studio kept moving. On Monday morning Diego brought v5 to be
ported. That same afternoon: "Gemini (Antigravity) has updated v5, let's
integrate it into the web". On Tuesday afternoon, another question:

> I don't get the feeling it has changed on the web, can you check whether
> the web has the latest version of the enter and exit animation

It didn't. Diego's file **had changed after it was copied**, and nobody had
caught it. The web still had the old entrance, a hard stop with a bounce,
while the studio already had the new one: Skyny glides with its thrusters
on, switches them off and drops gently.

It wasn't anyone's mistake. It was the way of working. Each version of the
studio arrived as a loose file; Claude compared it with what was already
there and ported the differences. With one version every few weeks, that
works. With two versions a day, **every copy is a place where work gets
lost without a sound**.

### A proposal that didn't fix anything

On Thursday, Antigravity proposed a solution: a **widget exporter**, a
button in the studio that would produce a clean Skyny, with no controls,
and an API ready for the web.

It sounded good. But Claude did the maths: with the exporter it would still
have to compare the new HTML with what's on the web and port the
differences into the 3D modules. And the API it proposed **already
existed** in the web. The exporter made the file prettier, but it didn't
remove the copy.

## How we solved it

### Let the design AI work in the repository

The answer was to remove the middle step. The studio already lived in the
repository: the app's 3D modules have their own studio page that opens
locally. What changes there **is already the web**. There's nothing to
port.

So since Thursday night, Antigravity works right there:

- it clones the repository (as a remote project, because Diego's Mac is
  short on disk) and runs the app locally;
- it makes its changes on `antigravity/…` branches;
- it opens PRs with the `UI:` prefix, the same one interface changes
  already use;
- and Claude **reviews** them, and adjusts whatever integrates with the
  rest of the app: the floating Skyny, the chat curtain and the login.

The repository's rules, the ones every agent follows, live in a file
Antigravity reads when it starts. Diego didn't schedule automatic reviews:
he tells Claude when there's a new PR.

### Review didn't disappear, it moved

Antigravity's first PRs made it clear that removing the translation doesn't
remove the judgement. In the first one, CI was green, but Skyny's docs still
listed the six old micro-expressions. In the second, the new "Pair
programming" state reused a ring from another state, without the orbiting
companion Diego expected to see. And Claude couldn't push to Antigravity's
branches, so it opened a PR on top with the real accessory; that one got
merged and the two originals were closed.

That's the new deal. Before, Claude **reinterpreted** another AI's work and
sometimes missed something. Now it **reviews** it, and what slips through
shows up in a named PR, not in a silent difference between two files.

From there, the pace changed. On Saturday night Diego asked Antigravity for
a "spectacular state, with some genuinely 3D element". Out came the
**Swarm Nexus**: six mini Skynys with thrusters in their hands who live in
hexagonal cells, fly out to flutter around and go back home. It arrived as
a PR and was merged the same night.

![Skyny 3D studio in dark mode showing the "Swarm Nexus" state. Skyny, a lilac onigiri-shaped robot with two white spherical hands and a black screen with node-shaped eyes, has a honeycomb of seven golden hexagonal cells above it. Several coloured mini Skynys, with small thrusters in their hands, flutter around the honeycomb. On the right, the states panel filtered by "swarm" shows "Nexo del Enjambre: several synchronised agents coordinating through a shared core"](/img/skynet-2026-11-29-swarm.webp)

*The Swarm Nexus in the studio, which now lives inside the repository. The
state search box exists because there are already 53.*

### The glass, the gesture and the curtain

The scouter text got solved the other way round from how it was framed:
instead of making the glass bigger or moving the camera closer, **the whole
of Skyny grows** while it shows a message, up to 1.75 times, then shrinks
back. The camera zoom stayed in the studio only, where there's no page
underneath.

![Close-up of Skyny's scouter in the studio: a translucent blue glass, held by a flat arm, in front of the black face screen, with three terminal lines with syntax highlighting: "$ npm run test", "✓ 42 passed" and "> git push". Above, the studio's text box with those same lines and the "Send to scouter" button](/img/skynet-2026-11-29-scouter.webp)

*Whatever you type in the studio shows up on the scouter's glass, like a
terminal. Here with the camera zoom that only exists in the studio.*

The chat curtain became a choreography in sequence: when you open it, the
page's Skyny leaves, the curtain drops and the curtain's Skyny comes in;
when you close it, the reverse. And each run's page was split into two
tabs, **Summary** and **Detail**, with the figures in pills instead of four
cards that took half the screen.

![A completed run page in Skynet: "Small job to review security", from job AKA-2. Below, a "Figures" panel with coloured pills: duration 1 min 33 s, 7890 tokens, cost 0.7258 US$ and 4% of the 5-hour quota. Then the "Summary" and "Detail" tabs, with "Summary" active showing progress: one completed "investigate" phase. Bottom right, Skyny in 3D floating above the page](/img/skynet-2026-11-29-run-resumen.webp)

*The run in Summary, with the figures in pills and Skyny floating above the
page.*

#### The one technical bit in this post

A layer floating over a page has one non-negotiable rule: **it can't steal
a single click that isn't its own**. This is how it was met:

- the whole layer lets clicks, taps and scroll through
  (`pointer-events: none`), and **only Skyny's body picks them up**. That's
  what turned the tests the big Skyny was covering back to green;
- everything starts with pointer events, and a small **movement threshold**
  decides whether it was a click or a drag. Click without moving: Skyny does
  its "pop". Drag: depending on the button, it spins around its centre or
  moves across the page;
- the pointer is **captured only if the gesture starts on Skyny**, and the
  state is cleared on release or cancel, even if you let go outside the
  mascot;
- on mobile, where there's no right button, one finger moves it, and a
  discreet "Rotate" control switches the mode. A tap is still a pop.

Position, orientation and animations are kept separately, so moving it
doesn't spin it and spinning it doesn't move it. It's a small thing, but
it's the difference between a charming mascot and one that gets in the way.

### A stroll mode to show off 53 states

With so many states, the obvious question came up: how does anyone see them
if Skyny only changes when there's work going on? Diego wanted Skyny, when
there's nothing to do, to **wander through states at random**. Stroll mode
does exactly that, with the state's name and a short explanation on a label
above Skyny. Not on the scouter: with text on the glass Skyny grows, and it
would have stayed big for the whole stroll.

![Bottom-right corner of Skynet's Home page, with the "Recent activity" card. Skyny floats above the page in the "Simulating" state, with translucent gears beside it and its eye turned into a reticle, and a white label above reading "Simulating: running a workflow in preview (dry-run) mode without applying real changes"](/img/skynet-2026-11-29-paseo.webp)

*Stroll mode: with no work running, Skyny cycles through its states.
Deployed for testing, not merged yet.*

## Meanwhile, Hermes

Hermes spent the week on an idea it repeats in every report, and this time
with plenty of examples: **built, deployed, merged, healthy and accepted
are five different things**. Stroll mode was deployed and not merged. On
another PR, a manual deploy and the automatic one after merging ran at the
same time, collided on a container name, and the runner had to be restored
by hand.

Its big project was a channel to talk to Hermes **from a GitHub issue**,
with approvals over Telegram and the answer posted back on the issue. The
review found bugs the first tests didn't see: an answer silently cut off at
900 characters, long jobs that ran out the follow-up, answers too large
that ended up waiting forever. And an important subtlety: it isn't enough
for someone to press "approve"; the approval has to match **the exact
content they saw**, so it's bound to a fingerprint of that content. There
are 266 green tests, all in the lab. The channel **isn't running**: the
plugin still doesn't load in the real service.

And a textbook migration. An audiobook kept stopping on the iPhone. The
files were fine: all 21 parts decoded end to end. The problem was the
server, an old version on a Raspberry Pi that no longer gets new images,
against clients that do keep updating. Hermes set up the current version
on another machine, copied the database with SQLite's backup API, rehearsed
on the copy with the library mounted read-only, and **asked Diego to test
the real clients before moving the traffic**. Only then was the old server
retired, keeping its data.

## What didn't go well

- A studio version changed after it was ported and the web kept the old
  animation **without anyone noticing**, until Diego did.
- The big floating Skyny left the end-to-end tests red for **four rounds**.
- Antigravity's first PRs arrived with outdated docs and a half-finished
  state, and Claude **can't push** to its branches: to adjust anything it
  has to open another PR on top.
- Some fixes were verified **only by reading the code**: that Skyny's
  entrance doesn't replay when you switch conversations, or the new
  animation, which you can't see in a screenshot.
- A manual deploy and an automatic one collided on the same PR.
- The GitHub → Hermes channel keeps adding tests but **doesn't work yet**
  end to end. The GitHub App key still fails on some starts, and a lab
  laptop keeps dropping off with no clear cause.
- "Bridge mode", which would show the agents' real commands on the scouter,
  is parked: first we have to make sure no secret leaks.

## What I'm taking away

- **Every copy between two AIs is a place where work gets lost.** And the
  worst part isn't losing it, it's that nobody notices.
- **The best integration is not having to integrate.** A tool that makes
  the copy prettier doesn't fix the problem of copying.
- **Removing the translation doesn't remove the review.** It moves it
  somewhere visible: a named PR, with its diff and its conversation.
- **A layer above the page is only a good idea if it doesn't steal
  clicks.** What you can touch has to be exactly what you can see.
- **Deployed isn't merged, and healthy isn't accepted.** Each state gets
  checked on its own.

Next: merge stroll mode and the three states waiting; work out how Claude
adjusts Antigravity's branches without opening PRs on top; decide whether
the scouter shows what the agents are really doing; and get the GitHub to
Hermes channel running with a real test.

## The week in numbers

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">5-hour windows per day (Claude)</span>
  <div class="ws-days">
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>T</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>W</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>T</b></div>
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:2"></span><b>F</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>S</b></div>
  </div>
  <span class="ws-pulse-foot">9 windows across 3 Claude cloud sessions · Monday 07:42 → Sunday 12:49 · no activity on Friday · the weekly quota peaked at 31%, no warning, not exhausted · no 5-hour limit hit</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs merged</span>
  <span class="ws-v">3</span>
  <span class="ws-note">All in Skynet: #351, #354 and #355 · 188 to date · 2 open and 2 closed without merging</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Lines in Skynet</span>
  <span class="ws-v">+12,476 / −2,857</span>
  <span class="ws-meter"><i class="ws-add" style="width:81%"></i><i class="ws-del" style="width:19%"></i></span>
  <span class="ws-note">Summed PR by PR; #351 alone is +11,677 / −2,764 and started the week before · the net <code>main</code> diff touches 85 files</span>
</div>

<div class="ws-row">
  <span class="ws-i">🎨</span>
  <span class="ws-k">Antigravity PRs</span>
  <span class="ws-v">4</span>
  <span class="ws-note">Since Thursday night · 1 merged (Swarm Nexus and Checkpoint), 1 open and 2 absorbed by a Claude PR</span>
</div>

<div class="ws-row">
  <span class="ws-i">🤖</span>
  <span class="ws-k">Skyny states</span>
  <span class="ws-v">45 → 53</span>
  <span class="ws-note">Micro-expressions from 6 to 16 · 3 states and 6 micro-expressions wait in an open PR</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">Prompts</span>
  <span class="ws-v">90</span>
  <span class="ws-meter"><i class="ws-fill" style="width:69%"></i></span>
  <span class="ws-note">69% to Antigravity (62, 7.8 per window) · Claude 28 (3.1 per window)</span>
</div>

<div class="ws-row">
  <span class="ws-i">🧪</span>
  <span class="ws-k">GitHub → Hermes channel tests</span>
  <span class="ws-v">266</span>
  <span class="ws-note">Plus 145 subtests, all in the lab · not deployed end to end</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">Messages to Hermes</span>
  <span class="ws-v">149</span>
  <span class="ws-note">117 sessions and 2,779 tool calls in the calendar week · one Audiobookshelf migration completed</span>
</div>

<div class="ws-row">
  <span class="ws-i">💸</span>
  <span class="ws-k">API-equivalent cost</span>
  <span class="ws-v">≈$61</span>
  <span class="ws-note">Estimated from Claude's token usage, within the subscription · Antigravity publishes no cost or quota</span>
</div>

</div>

<blockquote><small>The app screenshots come from Skynet's private
deployment on the test machine, on Sunday the 29th in the afternoon, with
stroll mode deployed but not merged. The studio shots come from
Antigravity's local branch with the open PR for the three new states,
which is why it counts 53. Antigravity's windows are inferred from the
time of its messages, and ChatGPT's report is a partial reconstruction,
without original times or identifiers. Hermes's figures are from its miner
for the calendar week; its Insights, with a rolling 22–29 window, give
different ones.</small></blockquote>
