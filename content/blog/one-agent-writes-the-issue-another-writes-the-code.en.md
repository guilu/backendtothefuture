---
title: "One agent writes the issue, another writes the code"
date: "2026-12-13"
description: "Week of December 7 to 13. With Orca opening Claude, Antigravity and Codex sessions, one agent found that Forma's shopping list wasn't reading the diet, split the fix into issues and reviewed what other agents built: 21 PRs in six days. And Skynet now lets you pick which model you talk to."
tags: ["weekly", "ai-agents", "forma", "orca", "skynet", "flyway", "homelab"]
thumb: "/blog/one-agent-writes-the-issue-another-writes-the-code-thumb.webp"
cover: "/blog/one-agent-writes-the-issue-another-writes-the-code-cover.webp"
ogImage: "/blog/one-agent-writes-the-issue-another-writes-the-code-og.jpg"
---

## What we set out to do

This week the tooling changed before the code did. Until now each agent
lived in its own place: Claude in its cloud threads, Antigravity in its IDE,
Codex on its own. This week almost everything went through **Orca**, which
opens **Claude Code**, **Antigravity** (Gemini) and **Codex** sessions on
the same repository, each in its own worktree, on the home server.

There were three fronts:

- **Forma**, the nutrition and training app, had two half-finished pieces: a
  food diary you can edit by date, and the **shopping list** generated from
  the diet plan.
- **Skynet**, the agent orchestrator, had to finish something left on the
  table last week: **choosing which model and which provider you talk to**
  in each chat conversation.
- And two smaller things: a 3D model of the new flat from its floor plan
  (**Casa Nueva**) and the **homelab** diagram.

What we didn't expect was for the week to end up being about a division of
roles: **one agent that reads, thinks and writes the issues, and others that
implement them**.

## The problems we ran into

### Three agents, one database

On Monday morning three agents were working on Forma at once. Codex was
wrapping up the editable diary. Antigravity had the shopping list. And
Claude Code, on that same branch, was changing the Nutrition icon (it
discarded the carrot and half a greengrocer's before the apple won) and
redoing the cards for the day's meals.

At noon, Diego:

> deploying this PR 300 in parallel with 301 (from another worktree) breaks
> the flyway migrations.

Worktrees isolate the code, but **not the database**. Each branch brought
its own new migration, and both deployed by webhook against the same
pre-production environment. Hermes, the agent that runs deployments, found
the symptom that same day: a backend that kept restarting because Flyway
saw a migration in the database that wasn't in the image. No `flyway
repair` to paper over the mismatch: the diary was merged, the other branch
was brought up to date with `main`, and it was deployed again.

### A shopping list that wasn't reading the diet

On Tuesday evening Diego opened a Claude Code session in Orca with a doubt:

> I'm not sure the week's shopping list is actually tied to the dishes the
> diet then shows in nutrition.

It wasn't. The stored list **didn't come from the plan but from the
catalogue**: twenty-five items, all with quantity 1. It asked for one kilo
of mixed vegetables when the diet asked for 2.1; one bag of salad for 900
grams; one banana when three were needed. It dated from August, the plan
had been changed that very week, and the screen calmly kept saying
"Generated for your weekly nutrition plan".

There was more underneath. Packages were only computed in grams, kilos and
litres: eggs, sold by the dozen, always came out as one dozen whatever was
asked for. Seven meals in the plan said "with a piece of fruit" without
saying which, so they generated nothing to buy and nothing warned about it.
And the protein powder, 190 grams a week from a one-kilo tub, was bought
**whole every week**: 22 euros nobody needed to spend.

It was the hardest kind of bug to see: a list that **looks** reasonable.
Nobody checks whether it's 2.1 kilos of vegetables or one.

### A banana with two prices

On Monday, going through the store data, Diego found this:

> there's no refresh button, the price I have is 0.39 and following the
> link to mercadona the current price is 0.47

It looked like a detail of the admin screen. It was the thread half the
week kept pulling on. On Tuesday, the analysis found there were **two
bananas** in the catalogue with the same name, and which one got picked
depended on the order the database returned them. On Friday, once the list
started always picking the product that makes the shop cheapest, the
cheapest one started winning: the one someone had typed in by hand and
that never got refreshed. The fix didn't land until Saturday at eleven at
night.

### An agent that runs out of week

On Saturday afternoon Antigravity got halfway through the issue that made
the pantry subtract what you actually eat according to the diary, with the
frontend type check in red. The next one didn't even start. Diego:

> antigravity has hit its weekly limit, the next agents we open will be
> Claude Opus 5.5 Medium.

No Antigravity log publishes how much quota is left. We found out because
it stopped answering.

### Healthy is not the same as compatible

Hermes repeated its usual lesson with two new examples. In Skynet, the API
couldn't read the GitHub App's private key while the healthchecks stayed
green. In Forma, after one of the deployments, the database schema was
ahead of the last migration of the deployed branch, probably the trace of
the parallel branches. And a frontend answering 200 says nothing about
whether the backend and its schema are fine.

## How we solved it

### One issue per PR

Diego didn't want the agent that had analysed the list to start fixing it:

> No, what I want is for you to create the GitHub issue or issues needed to
> fix all of it… work out how many PRs it would be and create one issue for
> each

Six issues came out on Tuesday, and another batch on Thursday night, when
Diego asked it to look for improvements in the code after those PRs. That
agent, **Claude Code with Opus 5.5**, implemented almost none of them. It
wrote them, drafted the prompt each one was launched with, and reviewed
what came back.

#### The one technical fragment in this post

What an issue needs so that an agent with no context can implement it
right the first time. This week's issues always repeated the same shape:

- **The problem with real data, not adjectives.** Not "the quantities are
  wrong", but "it asks for 1 kg of mixed vegetables when the plan asks for
  2.1 kg".
- **Acceptance criteria with numbers you can check.** "14 servings of 120 g
  of egg, at 60 g per egg, ask for 3 dozen."
- **What isn't decided, said as such.** "Pending decision (don't invent
  requirements)". Before launching, Diego would ask "tell me which decisions
  need to be made", choose, and the decision was left in the issue's last
  comment.
- **A launch prompt that points to the issue instead of summarising it:**
  read all of it with its comments, the last one is mandatory; read the
  repository's rules first; and this is the state of `main` after the PRs
  that just went in.

The issue stops being a reminder and becomes **the specification**. And
whoever writes it doesn't have to be whoever implements it.

### The loop

With the issues written, the week was a loop repeated again and again
between Tuesday and Saturday:

1. An Antigravity agent opens in Orca, in its own worktree, with the issue.
2. "It's done, review the PR". Claude reviews it.
3. Diego merges, the webhook deploys and Diego regenerates the list.
4. "I've merged and regenerated, check it adds up". Claude compares the
   new list against the diet.
5. "Which issue is next?".

The step that matters most is the fourth. **A diff that looks good is not
enough**: the list is regenerated against the real plan and someone checks
that the numbers come out. On Thursday night three agents were launched at
once; on Friday, two batches of two; on Saturday morning, two more.

![Forma's shopping list on desktop. At the top, "Generated from Recomposition 12 weeks", the "Add item" button and five cards: 10 products to buy and 1 in the pantry, €29.23 for this week's shop, €21.85 for the cost of what you eat, 25 servings for 7 days and the generation date. Below, a warning "What this list doesn't cover · 9 meals": seven times "with a piece of fruit, the spreadsheet doesn't say which", marked as added by hand, and two Sunday meals with an "Add to list" button. Then the list by category: the expanded tuna says it is used on Tuesday and Thursday at dinner, 80 g each day; the salmon, tagged "Not available" and "Price from 14 days ago", says 680 g requested, 2 × 500 g, for Monday, Wednesday and Thursday lunch, with each dish's name](/img/forma-2026-12-13-lista-usos.webp)

*The list at the end of the week: it says which plan it comes from, warns
about what it doesn't cover, and each item shows which meals it's for and
why those packages are being bought. The stale price and the unavailable
product also warn. The app is in Spanish.*

### The pantry, and what you actually eat

The protein powder stopped being bought every week thanks to the
**pantry**: what's left of a package is subtracted from the next week.
Then came expiry, so perishables aren't carried over forever, and the last
step: having the pantry subtract **what the diary says you ate**, not the
whole plan. If you skip Thursday's dinner, that dinner's chicken is still
in the fridge.

That's the issue Antigravity left halfway on Saturday. Claude Code finished
it in the same worktree.

![The bottom of the shopping list. A "Covered by the pantry" block with the 1 kg whey protein: 190 g requested, 190 g in the pantry, "Nothing to buy". Below, the "Pantry · 5 foods" block, with the text "When the week changes, what you eat according to your diary is subtracted (on days with no entries, according to the plan)" and an "Add stock" button. The whey (810 g) and the oats (600 g) don't expire; the chicken breast (400 g) and the fresh cheese (300 g) carry an orange "Expires soon" tag; the prepared salad (100 g) shows in red as expired, with a "Remove" button](/img/forma-2026-12-13-despensa.webp)

*The pantry: what you already have isn't bought again, what's about to
expire warns, and what gets subtracted comes from the diary.*

### The banana, at last

On Saturday night, the week's last shopping-list PR merged the duplicate
products. With a **generic** migration, without a single hand-written id:
the repository's rules forbid putting a user's data in a migration, and the
rule works for any duplicate that shows up tomorrow. It also adds a
constraint so no more can be created. Five days between "the price I have
is 0.39" and the cause closed.

### Skynet: choosing who you talk to

In Skynet everything happened in a single Claude cloud thread, almost all
of it on Sunday morning: the API to store model and provider per
conversation, the selector in the curtain (proportional widths and the
conversation list on two lines, after looking at sketches), **Codex in the
chat** and **Antigravity in the chat**. Four milestones closed between ten
in the morning and two in the afternoon.

Antigravity's had a catch. The headless test failed with "authentication
timed out": the Antigravity client only had its session stored for
interactive mode. Opening it by hand once and logging in was enough. On
the second try it answered using the workspace's tools and resumed the
conversation.

![Skynet's chat curtain open over the home page. On the left, Skyny at rest, a light-blue onigiri-shaped robot, and below it the "In this conversation" index with the two questions asked. On the right, the conversation "What failed in the review": the first answer, folded, was given by Claude; the second, summarising one blocking finding ("A case with empty text is missing in PalabrasTest"), is signed "Codex · gpt-6.1-terra". Above the text box the model picker is open: Claude Code with Haiku, Sonnet and Opus and its usage, "5 h 37 % · week 10 %"; Codex with "Default", gpt-6.1-terra (checked) and gpt-6.2-sol, "5 h 12 % · week 42 %"; and Antigravity greyed out, "Paused until Tue 15, 10:25 (week)", with its models unselectable. At the bottom, the "Codex · gpt-6.1-terra" pill next to the send button](/img/skynet-2026-12-13-selector.webp)

*The picker in the curtain: each provider with its models and how much of
each window it has used, and the one that ran out of quota, paused until it
renews. Every answer says who gave it. The app is in Spanish.*

So while Orca was handing out issues to three agents in Forma, Skynet was
learning to do the same in its chat. It's no coincidence: on Wednesday, in
a conversation with Dot, Diego concluded that Orca already does what
Skynet wanted to do for personal workflows, and that Skynet stays as a
software-factory experiment, perhaps as the interface between him and
Orca.

## Who did what

This week the split was by role more than by project.

### Claude Code in Orca (Opus 5.5): analyse, write issues, review

- **Forma, Monday:** the Nutrition icon and the day's meal cards, on the
  shopping-list branch Antigravity was working on. It had to ask for
  graphics libraries to be installed on the server, which has no desktop,
  to be able to show the icon options.
- **Forma, Tuesday to Saturday:** the "Analyse the relationship between
  Nutrition and Shopping list" session. It found the list came from the
  catalogue, wrote the issues, drafted every launch prompt, reviewed every
  PR and checked after each merge that the list added up against the diet.
  Fifty of Diego's prompts in that session alone.
- **Forma, as author:** the catalogue buttons that overflowed on mobile,
  the pantry according to the diary (inherited from Antigravity) and the
  duplicate banana.
- **Forma, CI:** five "fix the checks" sessions from Orca's template. Three
  were 429 errors from Maven Central, unrelated to the branch: a rerun was
  enough. Two did come from the branch: duplicated code and an unhandled
  promise, both flagged by SonarCloud.

### Antigravity in Orca (Gemini): implement

- **Forma, Monday:** the shopping list from the plan, with a weekly view,
  scaling, recipes and equivalences, in the "inspect the code to find bugs"
  session (Gemini 4 Carbon and Hydrogen). Diego kept passing it
  screenshots: the dashboard menu out of sync with Nutrition, rings that
  never dropped from full, orphan meals that couldn't be removed, the
  product image in the list, nutrition admin moved to a tab and Carrefour
  dropped because there's no way to update it.
- **Forma, Tuesday to Saturday:** sixteen more agents, all on **Gemini 4
  Neon High**, one per issue and each in its own worktree: the list's week,
  which plan it comes from, which meals each item is for, what the list
  doesn't cover, packages by units, the pantry, automatic Mercadona prices,
  picking the product that makes the shop cheaper, the admin table on
  mobile, splitting the list service into pieces before it kept growing,
  drift from catalogue changes, expiry, items added by hand, a test that
  wiped shared tables and bringing the repository's rules up to date.
- Seventeen merged PRs, the vast majority of the week's code. Until it ran
  out of week on Saturday.

### Codex in Orca (GPT): the diary

- **Forma, Monday:** it finished the **nutrition diary editable by date**,
  with Diego validating it on the web. It's the PR that collided with the
  shopping list over migrations. Its only session of the week, three
  prompts.
- And in **Skynet** it became available as a provider in the chat.

### Claude in the cloud: Skynet, training, the flat and the homelab

- **Skynet:** the model and provider selector, end to end, in one project
  thread. And a small spacing fix on the Jobs page, which stayed open.
- **Forma, from its own project:** the training session stops being a
  table of twenty inputs and becomes one row per exercise, with an image,
  and a set-by-set dialog: big plus and minus buttons, the previous set's
  weight already filled in and each exercise's own rest. Plus the front
  and back figure with the trained muscles lit.
- **Casa Nueva:** a new repository. From the flat's floor plan to a 3D
  model: walls, openings and rooms traced over the plan, converted to
  metres and into a three.js viewer with a scale-model view, a cut floor
  plan with the original drawing on top, and a first-person walk. Doors
  open with a click, with their hand and swing checked one by one with
  Diego.
- **Homelab:** the homelab diagram from a JSON generated by Hermes, in
  Claude's sandbox. A PNG came out; it wasn't saved to the repo.

### ChatGPT and Dot: thinking out loud

**ChatGPT** didn't write any code this week. A conversation with **Dot**
on Wednesday produced the Orca and Skynet idea told above. On Thursday it
helped draft Hermes's instructions for the GitHub bridge: any new issue
labelled `hermes:run` gets processed and receives the answer in the same
issue, with a test that sends NUBE and expects EBUN. The rest of the week
in ChatGPT was personal and doesn't belong here.

### Hermes (GPT): deploy, and take nothing for granted

**Hermes** deployed whatever got merged in Skynet and Forma, diagnosed
Monday's migration clash and, on Saturday, why Forma's public domain
wouldn't load from home but did from another network: a route to
Cloudflare, not the app.

The GitHub bridge moved forward as a prototype. Even with a fine-grained
failure test: GitHub accepts the comment, the confirmation is lost, the
process restarts, and there's no second comment. But the review found
problems before switching it on, and it wasn't switched on. Its line of the
week: proof of concept, deduplication, recovery and persistent operation
**are different deliverables**.

And at home: a Home Assistant component rolled back because the new
version wasn't compatible, a new plug for Alexa, and an old Raspberry Pi
with no metrics.

## What didn't go well

- Two parallel branches **broke the pre-production migrations** on Monday,
  and on Saturday a schema version ahead of the deployed branch was still
  waiting to be checked.
- The shopping list had been showing **the catalogue as if it were the
  plan** since August, with nothing giving it away.
- The duplicate banana took **five days** to close after it was spotted.
- Antigravity **ran out of weekly quota** on Saturday without warning;
  Claude Code finished two of its issues.
- Codex and Antigravity in Skynet's chat were deployed with health and
  access checked, but **without functional acceptance**; for Codex, some
  tests that spent quota without permission were stopped.
- The GitHub bridge to Hermes is still **not switched on**.

## What I take away

- **The best way to hand work to an agent is a well-written issue**: real
  data, criteria with numbers and the decisions already made.
- **Whoever writes the issue doesn't have to implement it.** But someone
  has to check the result against real data, not against the diff.
- **Worktrees isolate the code, not the database.**
- **A list that looks reasonable is the hardest bug to see.**
- **Quotas run out.** The plan has to say who takes over when an agent runs
  out of week.

Next: have Orca switch agents on its own when it detects a limit; Skynet as
Orca's interface; switch on the GitHub bridge to Hermes with a serious
event identity; and functional acceptance for Codex and Antigravity in the
chat.

## The week in numbers

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">5-hour windows per day (Orca and Claude in the cloud)</span>
  <div class="ws-days">
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:4;--max:4"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:4"></span><b>T</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:3;--max:4"></span><b>W</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:4"></span><b>T</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:3;--max:4"></span><b>F</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:4;--max:4"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:4"></span><b>S</b></div>
  </div>
  <span class="ws-pulse-foot">18 windows: 15 from Orca, almost all inferred from prompt times, and 3 from Claude in the cloud · Monday 07:59 → Sunday 17:16 · no day without activity · Antigravity ran out of weekly quota on Saturday; Codex peaked at 77 % and Claude in the cloud at 11 %</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs merged</span>
  <span class="ws-v">30</span>
  <span class="ws-meter"><i class="ws-fill" style="width:80%"></i></span>
  <span class="ws-note">80 % in Forma (24, 21 from Orca) · Skynet 4 · Casa Nueva 2 · Skynet cumulative 197 · 2 open</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Lines</span>
  <span class="ws-v">+37,575 / −4,259</span>
  <span class="ws-meter"><i class="ws-add" style="width:90%"></i><i class="ws-del" style="width:10%"></i></span>
  <span class="ws-note">Forma +31,110 / −3,978 · Skynet +3,288 / −217 · Casa Nueva +3,177 / −64</span>
</div>

<div class="ws-row">
  <span class="ws-i">🐘</span>
  <span class="ws-k">Flyway migrations</span>
  <span class="ws-v">15</span>
  <span class="ws-note">Forma V68 → V81, the last one merging duplicates with no hand-written ids · Skynet V67 · 23 issues closed and 4 Skynet milestones</span>
</div>

<div class="ws-row">
  <span class="ws-i">🟣</span>
  <span class="ws-k">Claude Code in Orca</span>
  <span class="ws-v">73 prompts</span>
  <span class="ws-meter"><i class="ws-fill" style="width:68%"></i></span>
  <span class="ws-note">68 % of Orca's prompts · Opus 5.5 (one session on medium) · 10 sessions · the shopping-list issues, 3 PRs of its own and the review of the rest · 5 CI fixes · ≥$43 API-equivalent, within the subscription</span>
</div>

<div class="ws-row">
  <span class="ws-i">🎨</span>
  <span class="ws-k">Antigravity in Orca</span>
  <span class="ws-v">17 PRs</span>
  <span class="ws-meter"><i class="ws-fill" style="width:81%"></i></span>
  <span class="ws-note">81 % of Orca's PRs (+25,300 / −3,243) · 31 prompts and 17 sessions · Gemini 4 Neon High in 16, Carbon and Hydrogen Medium in 1 · 1.4 M output tokens · publishes no cost or quota</span>
</div>

<div class="ws-row">
  <span class="ws-i">⚙️</span>
  <span class="ws-k">Codex in Orca</span>
  <span class="ws-v">1 PR</span>
  <span class="ws-note">The editable diary (+662 / −133) · 3 prompts, 1 session · GPT 6.1 Terra and 6.2 Sol · weekly quota peak 77 %</span>
</div>

<div class="ws-row">
  <span class="ws-i">☁️</span>
  <span class="ws-k">Claude in the cloud</span>
  <span class="ws-v">8 PRs</span>
  <span class="ws-note">Skynet 4 with 11 prompts, Opus 5.5 and Haiku 5.5, ≈$19 API-equivalent · Forma 2 and Casa Nueva 2 from their own projects, no usage data · homelab with no PR</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">ChatGPT and Dot</span>
  <span class="ws-v">0 PRs</span>
  <span class="ws-note">Orca and Skynet with Dot, and the instructions for the GitHub bridge to Hermes · partial recovery, no tokens or windows</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">Hermes</span>
  <span class="ws-v">129 sessions</span>
  <span class="ws-note">2,171 tool calls · GPT 6.1 Terra in 99 sessions and GPT 5.6 Terra in 30 · 44.4 M tokens · 25 tests of the GitHub bridge, all simulated</span>
</div>

</div>

<blockquote><small>The Forma screenshots run locally, on the week's last
<code>main</code> commit, with the repository's own test data
(<code>dev:fixtures</code>), no backend and no real data. The Skynet one is
its web app running locally, also on the week's last commit, with the API
replaced by demo data: the conversation, the quota percentages and
Antigravity's pause are examples. Forma's total
includes one PR merged on Sunday the 6th at 23:07, after the previous
recap. Claude Code and Antigravity windows in Orca are inferred from
prompt times; only Codex publishes its limits. Claude Code's cost is a
floor: only 5 of its 10 sessions record it. Hermes's figures come from its
rolling window of the 6th to the 13th, and the ChatGPT report is a partial
recovery.</small></blockquote>
