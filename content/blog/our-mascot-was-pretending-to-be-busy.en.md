---
title: "Our mascot was pretending to be busy"
date: "2026-12-06"
description: "Week of November 30 to December 6. Skyny, Skynet's mascot, was acting out states that weren't happening and missing the ones that were. We fixed it by letting it move only on real events, and along the way learned the same about deploys: green doesn't mean it works."
tags: ["weekly", "ai-agents", "skynet", "frontend", "acceptance-testing", "threejs", "homelab"]
thumb: "/blog/our-mascot-was-pretending-to-be-busy-thumb.webp"
cover: "/blog/our-mascot-was-pretending-to-be-busy-cover.webp"
ogImage: "/blog/our-mascot-was-pretending-to-be-busy-og.jpg"
---

## What we set out to do

**Skynet** is the orchestrator where several coding agents plan,
implement, review and ship changes. **Skyny** is its mascot: a 3D
onigiri-shaped robot with a screen for a face, floating above the web app
and changing expression according to what the agents are doing.

Last week left it with 53 states, one AI designing it (Antigravity) opening
its own PRs, and another (Claude) reviewing them. This week was about two
things:

- giving Skyny **a bigger role** while workflows run: following them,
  showing progress, letting you approve from it;
- and rebuilding **the curtain**, the chat with Skyny, which had gone flat:
  answers as a wall of text, lots of scrolling between them, and no way to
  pick which model or provider you're talking to.

Eight PRs merged, all in Skynet. But the interesting part wasn't the count.
It was finding out that the mascot had been **putting on a show** for
weeks.

## The problems we ran into

### A mascot that moved for no reason

On Monday we merged **wander mode**: when there's nothing to do, Skyny
cycles through its states at random, with a label explaining each one. With
53 states it looked like a good idea: otherwise nobody would ever see them.

On Wednesday Diego asked to remove it. In his words:

> Skyny going through every state while it's idle, doing nothing, is
> confusing — it looks like things are happening that aren't.

That's exactly it. A mascot saying "Simulating" or "Deploying" when
nothing is running isn't decoration: it's **an interface that lies**. You
glance over, see Skyny encrypting something, and for a second you wonder
what's being encrypted. It lasted four days on `main`.

### Progress that didn't move

With wander mode gone, the job was the opposite: make Skyny show what **is**
happening. First as a 3D tube filling with liquid underneath it. It didn't
land. Then inside its own screen: a **dot matrix** that lights up from the
bottom, alternating with the eyes the same way it already alternated with
text.

On Friday night Diego ran a security-review workflow to see it for real:

> I can see the visor but nothing is advancing, it should be visibly
> filling up

The matrix was empty. Not because of a drawing bug, but because of three
assumptions that didn't hold: Skyny can't know how much an agent has left;
with several agents in parallel, the estimate stayed at zero; and if the
run didn't say which phase it was in, Skyny couldn't find it and stayed on
"running" forever.

### Deaf to what was already in the log

Six minutes later came the second observation, and this one was worse.
Diego pasted the events from that same run: artifacts created, risk
assessed, a worktree ready, a session started, one tool after another, a
memory saved. Thirty-odd events in four minutes.

Skyny, meanwhile, had switched between exactly two faces: **Running and
Thinking**.

The information was right there, in the same stream that paints the page.
Skyny just wasn't listening to tool events. We had a mascot with 53 states
that used two of them during a real workflow, and a wander mode that showed
the other 51 when nothing was going on. The exact opposite of what it
should be.

### Green, but not deployed

The curtain had a similar story, this time about deploys. On Saturday
**CV-A**, the two-column curtain, was ready: Skyny on the left, the
question index below, CI green. And **Hermes**, the agent that deploys,
didn't deploy it.

It wasn't a failure. It was its rule: a change with interactive scenarios
isn't accepted on CI alone. It needs a *runbook* saying how to test it, an
acceptance script that runs it against the real deployment, tests for that
script, isolated data that gets cleaned up even when it fails, and a
separate list of what a human has to look at. No mocks passing for
acceptance, and no paid calls without permission.

### A limit in the wrong currency

The last stumble was a design one. To pick model and provider per
conversation, the plan proposed **per-turn spending caps**: $0.50 for
Haiku, $1 for Sonnet, $2 for Opus. It sounded prudent. Diego stopped it:

> On all 3 providers I use my subscription, the runner is logged in with my
> auth (…) I don't see where spending limits come in, when what providers
> have is 5-hour and weekly usage windows.

A dollar cap protected against nothing, because nobody pays per turn. And
it would have done something worse: **cut an answer off halfway** over a
cost that doesn't exist.

## How we solved it

### Skyny only moves for something real

The rule became: **if Skyny changes, it's because an event arrived**. It now
listens to `agent.tool.started` and to memories, and every tool changes its
phase face for eight seconds. Reading a file, searching, running a command:
you can tell. At rest it stays at rest, in a colour you can pick.

And "Thinking", the state you see most, stopped being a fixed face:
bubbles rising, a light bulb when there's an idea, and eyes that scan back
and forth.

![Skyny 3D studio in the "Thinking" state. Skyny, a lilac onigiri-shaped robot with two white spherical hands, winks one eye on its black screen while three translucent bubbles rise from its head towards the top-right corner](/img/skynet-2026-12-06-pensando.webp)

*"Thinking", with the rising bubbles. It's the state you see most, so it was
the one that most deserved not to be a fixed face.*

#### The only technical deep-dive in this post

How to show progress when **you don't know how much is left**. The version
that didn't work tried to estimate it; the one that works only counts what
it knows:

- **What's finished is a fact.** Progress comes from completed phases and
  from the agents already done within the current phase, not from a time
  estimate. With agents in parallel, each one that finishes raises the
  matrix.
- **The current phase is taken from the run**, instead of searching for it
  blindly and falling back to a generic "running".
- **"Still alive" and "how much is left" are two different signals.**
  There's always at least one row lit, and a wave runs through the matrix
  so you can tell it's still moving. The wave says there's work; the height
  says how much is done. Mixing them is how you end up with a bar stuck at
  99%.

![Skyny in the "Running" state, its screen turned into a matrix of blue dots: the bottom rows lit, a wave rising through the middle and the top rows dark. Three speed lines trail from its left side](/img/skynet-2026-12-06-progreso.webp)

*Progress in the visor: at the bottom, what's done; the wave, that there's
still activity. Seen in the studio, not yet with a real workflow.*

### Let deploys be accepted by something that tests

For CV-A, the runbook and the acceptance script got written. And the
script, run against a live Skynet, **found a bug CI couldn't see**: the
Alt+↓ shortcut, which jumps to the next question, didn't move the marker
when the conversation fit on screen without scrolling. Fixed, the script
finished green, the evidence went into the PR, and it was merged.

**CV-B** landed that same night: structured answers instead of a wall of
text, and cards linking to the runs Skyny is talking about. The same PR
picked up something Diego spotted on his phone: the login fields were so
wide that, once zoomed, they ran off the screen. A 16-pixel font, which on
iPhone is what prevents auto-zoom (still to be checked on one), and side
margins.

![Skynet's curtain in two columns. On the left, Skyny at rest, a light-blue onigiri-shaped robot, with the "In this conversation" index of questions asked below it. On the right, the question "show me the last run" and the structured answer: run AKA-4 "Security review" ended with a red FAILED tag; in the "review" stage, with three agents in parallel, the security one carries a "failed" tag because the runner stopped, while tests and architecture are completed; the "report" stage carries a grey "cancelled" tag. An earlier answer appears collapsed behind a "See the answer · 2 lines" link](/img/skynet-2026-12-06-cortina.webp)

*The new curtain: Skyny and the question index on the left, structured
answers on the right, states as tags and long answers collapsed. Alt+↑↓
jumps between questions; it's the shortcut the script caught. (The app's
UI is in Spanish.)*

### Windows, not dollars

The model-and-provider plan was rewritten without a single dollar: the
limits are **each subscription's 5-hour and weekly windows**, which is how
usage actually runs out. The first piece, the API to store model and
provider per conversation, sits in a PR with everything green, waiting for
"merge". Codex support is done locally, and Antigravity's is waiting on a
test on Diego's Mac.

## Who did what

This week's split was very uneven, and it's worth telling it as it was.

### Claude: almost all the code

Seven of the eight PRs came out of two Claude cloud threads: one for Skyny
and one for the curtain. The rhythm never changed: Diego asked for
something in plain language, Claude proposed options, implemented, showed
screenshots and merged when Diego typed "merge". A third thread left a plan
for Skyny's visor to show the agents' real commands, with no code yet.

### Antigravity: two PRs and a hand-off

**Antigravity**, Google's Gemini-based environment, worked early in the
week in a single session on the repository:

- On Sunday night Diego asked it for more ideas to give Skyny a bigger role
  in the web app. It ranked them and implemented the first two blocks:
  celebrating when you approve something, waving when you come back to the
  tab, and new states in each run's band.
- On Monday the PR it had left ready the week before got merged: three
  states with their own accessories, a globe for searching the web, blocks
  for building and a padlock for encrypting.
- The reactions PR couldn't be merged: CI was red over type errors, it
  targeted another PR's branch instead of `main`, and it clashed with
  wander mode. Diego handed it a prompt Claude had written with the five fixes,
  and Antigravity rebased and fixed the types. Meanwhile Claude had opened
  an equivalent PR on `main`, green, and that's the one that went in.
  Antigravity's was closed.
- On Wednesday, bringing its copy up to date with `main`. And there it
  stopped.

There's no record of a decision to sideline it. From Wednesday night on,
the work was wiring Skyny to the web app's events, and it happened in Claude's
thread, which already had that context.

### ChatGPT and Dot: the go-between with Hermes

**ChatGPT** didn't write any Skynet code this week. It acted as the
go-between with Hermes: across four threads, Diego relayed what Hermes
answered and ChatGPT drafted the next instruction. The GitHub channel's
decisions went through there:

- dropping the first design and keeping the second;
- checking that Hermes's real service answered: Hermes sent itself "Reply
  only backwards: SOL" and got back "LOS";
- simplifying the approach: the repository is private and only Diego writes
  to it, so a labelled issue is just like a Telegram message from him;
- and having the bridge **always** listen to every issue with the label,
  instead of switching on a one-off test.

On top of that, a voice call with **Dot** on Saturday morning to go over what
else to add to Skyny and how GitHub stood. That's where Diego decided not
to chase, for now, the two red tests on `main`.

### Codex: it worked, but inside Skynet

**Codex** had no direct conversation with Diego this week. Its work was as
a **Skynet agent**. In Friday night's security review, the one Diego ran
to watch the progress matrix, three agents reviewed in parallel: security
with Antigravity, tests with Codex and architecture with Claude Code. Codex
and Claude finished; Antigravity's dropped out because the runner stopped
midway. It's the run Skyny describes in the curtain screenshot.

And Codex is the next provider coming to the chat: it's done locally,
waiting for the model-and-provider API to be merged.

### Hermes: deploying, and taking nothing for granted

**Hermes** lived its own version of the story. Upgrading itself while
keeping a custom footer on its Telegram messages, the suite came back with
**33 red tests out of 1,360**. The easy move was to blame the footer, the
only thing that was different. Instead, it reproduced the failures **on the
clean version**, with no changes at all: one test file re-imported the
Telegram module during collection and left the other tests pointing at
different classes. Test contamination, not the change. All 33 passed one by
one.

In Skynet's deploys it repeated its idea of every week with a new nuance:
**the commit at `HEAD`, the image actually running and what's in the queue
are three different things**. When a PR's head changed while waiting for
CI, it stopped the deploy instead of crediting the previous result to the
new commit. It also deployed a PR for Forma, the nutrition and training
app, with all its services healthy.

The channel for talking to it from a GitHub issue, the one ChatGPT was
steering, now has 430 green tests and still isn't live: it's missing a real
approval through Telegram, end to end, with nothing simulated in between.

## What didn't go well

- Wander mode lasted **four days** on `main` before it was removed.
- The progress matrix came out empty on the first real workflow, and the
  fix **hasn't been seen** with one yet.
- An Antigravity PR arrived with CI red over type errors its description
  didn't mention; it ended up replaced by another.
- Two slow end-to-end tests have been failing on `main` since November 17.
  They only run on `main`, which is why nobody saw them, and they're still
  uninvestigated.
- CV-B's acceptance didn't exercise a real model answer; visual checks are
  pending.
- The GitHub → Hermes channel is still in the lab, and the GitHub App key
  still fails on some deploys.

## What I'm taking away

- **An animation that doesn't come from an event is a friendly lie.** If
  the interface moves, something must have happened.
- **Honest progress only counts what it knows.** What's done is a fact;
  what's left is an estimate. And "still alive" is a separate signal.
- **Before inventing data for the UI, look at the log.** It usually already
  has what you need.
- **An acceptance script finds what CI isn't looking for.** Green isn't
  accepted, and neither is deployed.
- **A limit has to speak the currency of the real cost.** With
  subscriptions, that's usage windows, not dollars.
- **Before blaming your change for a red test, reproduce it without it.**

Next up: merge the model-and-provider API and move on to the selector in
the curtain, Codex and Antigravity; see the progress matrix with a real
workflow; finally look at those two red tests on `main`; and get the
GitHub-to-Hermes channel running.

## The week in numbers

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">5-hour windows per day (Claude)</span>
  <div class="ws-days">
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>T</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>W</b></div>
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:2"></span><b>T</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>F</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>S</b></div>
  </div>
  <span class="ws-pulse-foot">10 windows across 7 Claude cloud sessions (one on the previous Sunday) · Sunday 29 21:58 → Sunday 6 17:51 · no windows on Thursday · weekly quota peaked at 39%, no warning, not exhausted · no 5-hour limit hit</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs merged</span>
  <span class="ws-v">8</span>
  <span class="ws-note">All in Skynet · 6 for Skyny and 2 for the curtain · 193 cumulative · 1 open and 1 closed unmerged</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Lines in Skynet</span>
  <span class="ws-v">+7,436 / −1,246</span>
  <span class="ws-meter"><i class="ws-add" style="width:86%"></i><i class="ws-del" style="width:14%"></i></span>
  <span class="ws-note">Summed PR by PR; the Skyny ideas PR alone is +2,987 / −608 · the net diff of <code>main</code> touches 92 files</span>
</div>

<div class="ws-row">
  <span class="ws-i">🧪</span>
  <span class="ws-k">Acceptance scripts</span>
  <span class="ws-v">1 bug</span>
  <span class="ws-note">CV-A's found that Alt+↓ didn't mark the question without scrolling · CI was green · 2 milestones closed (CV-A and CV-B)</span>
</div>

<div class="ws-row">
  <span class="ws-i">🟣</span>
  <span class="ws-k">Claude</span>
  <span class="ws-v">37 prompts</span>
  <span class="ws-meter"><i class="ws-fill" style="width:63%"></i></span>
  <span class="ws-note">63% of prompts · 7 PRs · 7 cloud sessions, 10 five-hour windows (3.7 prompts per window) · weekly quota peaked at 39% · ≈$109 API-equivalent, within the subscription</span>
</div>

<div class="ws-row">
  <span class="ws-i">🎨</span>
  <span class="ws-k">Antigravity</span>
  <span class="ws-v">4 prompts</span>
  <span class="ws-meter"><i class="ws-fill" style="width:7%"></i></span>
  <span class="ws-note">7% · 1 PR merged (+352 / −5) and 1 closed · 1 session, 3 inferred windows (Sunday, Monday and Wednesday) · ≈3M input tokens, 28k output and 16.5M cached · no cost or quota published</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">ChatGPT and Dot</span>
  <span class="ws-v">18 prompts</span>
  <span class="ws-meter"><i class="ws-fill" style="width:31%"></i></span>
  <span class="ws-note">31% · 0 PRs · 4 threads on the GitHub → Hermes channel and 1 voice call · partial recovery, no tokens, cost or windows</span>
</div>

<div class="ws-row">
  <span class="ws-i">⚙️</span>
  <span class="ws-k">Codex</span>
  <span class="ws-v">0 prompts</span>
  <span class="ws-note">Only as a Skynet agent: the tests one in Friday's security review · its quota at that point, 27% of the 5-hour window and 38% weekly</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">Hermes</span>
  <span class="ws-v">203 sessions</span>
  <span class="ws-note">7,688 messages and 4,520 tool calls · upgraded from 0.23.4 to 0.23.6 · 33 failures out of 1,360 traced to test contamination</span>
</div>

</div>

<blockquote><small>The screenshots are from the Skyny studio running
locally on Skynet's <code>main</code> after the week's last merged PR, on
Sunday the 6th in the afternoon: the progress one presses the studio button
that simulates phases advancing, it's not a real workflow. The curtain one
is from Skynet's private deployment that same afternoon, showing a
conversation from Friday, cropped before the details of the security
review. Antigravity's windows are
inferred from its message times, and ChatGPT's report is a partial
recovery. Hermes's figures come from its Insights, a rolling seven-day
window; its calendar extractor gives different ones (152 prompts, 131
sessions) and they aren't added up.</small></blockquote>
