---
title: "Forma's new shopping list came out of three sketches"
date: "2026-12-20"
description: "Week of December 14 to 20. Before touching code we asked for three sketches: in Forma one won, and the shopping list went from zero to six products on the first screen; on this blog none of them convinced. Plus a new portfolio, Skynet on display and a bug that only existed on the Mac."
tags: ["weekly", "ai-agents", "forma", "skynet", "design", "portfolio", "seo", "homelab"]
thumb: "/blog/forma-shopping-list-started-as-three-sketches-thumb.webp"
cover: "/blog/forma-shopping-list-started-as-three-sketches-cover.webp"
ogImage: "/blog/forma-shopping-list-started-as-three-sketches-og.jpg"
---

## What we set out to do

[Last week](/en/blog/one-agent-writes-the-issue-another-writes-the-code/) was
about logic: getting the shopping list in **Forma**, the nutrition and
training app, to tell the truth. This one was about what you see.

- **Forma**: the list was correct by now, but you had to scroll to find it.
- **The portfolio**, diegobarrioh.dev: a full redesign, and project pages with
  code and screenshots.
- **This blog**: an SEO pass and a visual redesign.
- **Skynet**, the agent orchestrator: showing it in public, even though the
  installation is private.

Almost everything followed the same rule, which Diego wrote first thing on
Tuesday:

> Before changing anything, let's generate 3 proposals. Show me the sketches
> and I'll decide

## The problems we ran into

### A shopping list without the shopping

Opening the page gave you five cards with figures, a notice about what the
list doesn't cover, and two rows of filters. All correct, all useful, and all
**in front of the one thing you came for**. The pantry, brand new the week
before, sat at the very bottom.

![Forma's shopping list before the redesign, at 1440 by 900, with its interface in Spanish. At the top, five cards: 10 products to buy, €29.23 for this week's shop, €21.85 as the cost of what you eat, 25 portions and the generation date. Below, the notice about what the list doesn't cover, with 9 meals, two rows of category buttons and, right at the bottom edge, the table header with the title for fruit and vegetables. No product is visible](/img/forma-2026-12-20-lista-antes.webp)

*Before: with this test data, the first screen doesn't show a single
product.*

### The sketch said one thing, the phone another

With the sketch chosen and the first version built, the phone had a bar with
the total and a link. The sketch had quite a bit more. Diego sent both images
together:

> make the fixed panel at the bottom like the one in the sketch (image 1), it
> has come out like image 2

### Six proposals and no redesign

For this blog the method was the same and the outcome was the opposite. On
Friday, Antigravity prepared three complete directions. On Saturday, in a
Claude thread, Diego wrote:

> These don't convince me either… let's leave the redesign for now

On Sunday he tried again with Antigravity. "I don't like any of the 3", and
he asked for something avant-garde, modern and colourful that looked nothing
like the usual. Out came another three.

![Six thumbnails of this blog's home page in two rows. Top, the first three proposals: an editorial one with serif type on cream paper, a Swiss one with a grid and black borders, and a light one with orange accents. Bottom, the next three: one with a large blue block, a red circle and a lime green hexagon; one that looks like a printed zine, in yellow, blue and pink; and a white one with violet-to-orange gradients](/img/blog-2026-12-20-propuestas.webp)

*Top, Friday's round, rejected. Bottom, Sunday's, still without a verdict.
None of them has touched the blog's code.*

### A site that only failed on the Mac

Putting Skynet in the portfolio needed screenshots, and taking them meant
building its web app on Diego's Mac. It didn't build. On Linux, in CI, it
passed without a complaint.

### Deployed is not finished

On Wednesday, a new piece of text for the portfolio reached production **from
an unmerged branch**. The site was fine, and `main` didn't contain it.

On Saturday the opposite happened in Skynet: the deployment was right, the
web app, the API and the database all responded, and the operation was marked
as incomplete. The checker was what failed. It held a closed list of
providers and didn't know the ones the chat gained last week.

And on Monday, the same idea on this blog: the previous recap was published
and in the sitemap, but **Google didn't recognise either of its two URLs
yet**.

## How we solved it

### The list comes first

The Forma request went out to two agents one minute apart: Antigravity at
08:11 and Claude at 08:12. Each drew three proposals. By 08:23 there was a
winner, Claude's option B: **the list in the wide column and everything else
in a side panel**.

![Forma's shopping list after the redesign, with the same data and the same screen size, its interface in Spanish. On the left, a search box, a button to hide what's already bought, and the list by category, each showing how many products you've bought and its subtotal: salad, tuna, egg whites, salmon, eggs, oats and the top of the sweet potato row. On the right, a panel with €29.23 for this week's shop, 0 of 10 bought, 10 products, 25 portions and a coloured bar with spending by category, whose legend works as a filter. Below it, the notice about what the list doesn't cover starts to show](/img/forma-2026-12-20-lista-despues.webp)

*After: from zero to six whole products on the same screen, with the total
and the size of the shop in view.*

Almost nothing was lost, it just moved. The category buttons disappeared
because the spending legend does that job. "Sort by" went too, a control that
turned out to be decorative.

On the phone, the bar was rebuilt the way the sketch had it: a sheet with the
total, the spending split, the add button, and shortcuts to what's still
uncovered and to the pantry.

<img src="/img/forma-2026-12-20-lista-movil.webp" alt="Forma's shopping list on a 390 px phone, its interface in Spanish. At the top, the search box, the button to hide bought items and the first product, a €1.80 salad. At the bottom, a fixed sheet with €29.23, 10 products, 0 bought and about €126.57 a month, a green add button, the coloured bar of spending by category and two shortcuts: 9 uncovered meals and 5 pantry items. Below it, the floating navigation bar" width="390">

*The bottom sheet, second version: the one that does look like the sketch.*

### The portfolio, screen by screen

The portfolio also started from an approved mockup: a paper-and-ink palette,
a single typeface, and lists with thin rules where there used to be cards.
Then came the part no mockup shows. On the phone, the photo was small and the
text was huge. On an iPad in portrait, the headline ran over the image. Those
adjustments came from looking at the site on each device.

The project pages gained a link to the code and screenshots. And Skynet, at
last, has its own.

![Skynet's page in the portfolio, in its Spanish version, with dark text on a cream background. The subtitle describes development workflows with agents, from the task to the pull request; the status says it is in development, self-hosted, with public code; and there is a button to see the code on GitHub. Below, two screenshots: Skynet's home page and a run in progress with its phases](/img/portfolio-2026-12-20-skynet.webp)

*Showing a private system without opening it up: public code, and screenshots
of the real web app with demo data.*

#### The only technical bit in this post

One folder in Skynet held both `timeline.ts` and `Timeline.tsx`. To Linux
those are two different names. A Mac's disk, by default, is not
case-sensitive, so `import … from './Timeline'` found `timeline.ts` first and
the component "didn't exist".

A rename fixed it. The reusable part is how to look for more cases, from any
system:

```bash
git ls-files \
  | sed -E 's/\.[^./]+$//' | sort -u \
  | tr 'A-Z' 'a-z' | sort | uniq -d
```

It strips extensions, drops exact duplicates and prints the paths that
**differ only in case**. On the commit before the fix it returns exactly that
one; on the next, nothing.

### What's published is what's merged

After Wednesday's deployment, Diego summed it up:

> We should only be able to run deploy.sh once the branch has been merged into
> main

The portfolio's script now refuses to deploy if the branch isn't `main`, if
there are uncommitted changes, or if it doesn't match GitHub. It isn't a
lock, because anyone who wants to can edit it. It's a guardrail against slips.

In Skynet, the checker learned the new providers and still rejects the ones
it doesn't know. And on this blog seven SEO details got fixed. The silliest:
**the main button on the English home page led to the Spanish blog**.

## Who did what

### Claude (Opus 5.5): design and build

- **Forma**: the three proposals, the implementation of the chosen one and the
  mobile fix, all in a single thread.
- **Portfolio**: seven PRs, from the CV text to the redesign, the depth effect
  on the home page, the screenshots and Skynet's page.
- **This blog**: the SEO review and Skynet's card in the projects section.
- **Skynet**: the case clash on macOS and a spacing tweak on the Jobs page
  that was still pending.

### Antigravity (Gemini 4): propose

- **Forma**: another three proposals for the list, in under a minute. None of
  them won.
- **This blog**: both redesign rounds, six proposals, with Neon at its highest
  reasoning level.
- **The recap**: its weekly report now covers every project, not just Skynet.

### ChatGPT and Dot: tidying up the recap itself

No product code. The conversation was about what goes into this recap: project
work only, even when a chat mixes topics.

### Hermes (GPT): deploy and distrust

- **Forma and Skynet**: checked deployments, and the validator fixed with its
  tests.
- **This blog**: the Search Console lookup, and a new check after every
  publication.
- **Home**: a light strip that wasn't following the others. The app flagged a
  different light as unreachable, and that one worked. Restarting only the
  failing device was enough.
- **Server**: the disk hit 93% in the middle of a backup. First it waited;
  then, with permission, it cleared only Docker's cache.

## What didn't go well

- **This blog's redesign is still undecided** after several rounds.
- Forma's mobile sheet needed **a second pass** with the sketch in front of
  it.
- Forma was deployed with **SonarCloud in the red** over the new code, and
  with dependency warnings nobody has analysed.
- Skynet is healthy, but its **access to the GitHub App still needs
  checking**, and there is no record of a visual acceptance of the latest
  changes since they were deployed.
- On Sunday, Safari on the iPhone was showing an **old portfolio**. We don't
  know yet which layer that copy lives in.

## What I'm taking away

- **A sketch gets rejected in a minute; a finished redesign doesn't.** The
  proposals nobody liked went away without ever touching the code.
- **The chosen sketch is the specification.** If the result doesn't look like
  it, it isn't finished.
- **The important thing goes first, even when the rest is useful too.**
- **Building in CI only tells you it builds in CI.**
- **Published, merged, indexed and accepted are four things.** Each needs its
  own check.

Next up: deciding what face this blog will have, dealing with Forma's
warnings, checking Skynet's GitHub integration, and seeing whether Google has
found the posts.

## The week in numbers

<div class="week-stats">

<div class="ws-pulse">
  <span class="ws-pulse-title">Claude's 5-hour windows per day</span>
  <div class="ws-days">
    <div class="ws-day" data-on="0"><span class="ws-bar" style="--v:0;--max:2"></span><b>M</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>T</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>W</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>T</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>F</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:2;--max:2"></span><b>S</b></div>
    <div class="ws-day" data-on="1"><span class="ws-bar" style="--v:1;--max:2"></span><b>S</b></div>
  </div>
  <span class="ws-pulse-foot">10 windows, some inferred from message times · Tuesday 08:12 → Sunday evening · no Claude sessions on Monday · the weekly quota didn't run out: 33% at the highest reading</span>
</div>

<div class="ws-row">
  <span class="ws-i">🔀</span>
  <span class="ws-k">PRs merged</span>
  <span class="ws-v">13</span>
  <span class="ws-meter"><i class="ws-fill" style="width:54%"></i></span>
  <span class="ws-note">54% in the portfolio (7) · this blog 3 · Skynet 2 · Forma 1 · Skynet total 199</span>
</div>

<div class="ws-row">
  <span class="ws-i">📊</span>
  <span class="ws-k">Lines</span>
  <span class="ws-v">+3,473 / −2,227</span>
  <span class="ws-meter"><i class="ws-add" style="width:61%"></i><i class="ws-del" style="width:39%"></i></span>
  <span class="ws-note">Portfolio +1,821 / −1,619 · Forma +1,481 / −557 · this blog +159 / −43 · Skynet +12 / −8 · no migrations</span>
</div>

<div class="ws-row">
  <span class="ws-i">✏️</span>
  <span class="ws-k">Design proposals</span>
  <span class="ws-v">12</span>
  <span class="ws-meter"><i class="ws-fill" style="width:8%"></i></span>
  <span class="ws-note">1 chosen, Forma's · 6 for Forma, between Claude and Antigravity, and 6 for this blog · not counting the portfolio mockup or Claude's proposals for the blog, which aren't on record</span>
</div>

<div class="ws-row">
  <span class="ws-i">🟣</span>
  <span class="ws-k">Claude</span>
  <span class="ws-v">≥37 prompts</span>
  <span class="ws-note">Opus 5.5 · 2 prompts in Forma and 35 across the portfolio, this blog and Skynet · ≈$15 equivalent in the visible cloud sessions, within the subscription</span>
</div>

<div class="ws-row">
  <span class="ws-i">🎨</span>
  <span class="ws-k">Antigravity</span>
  <span class="ws-v">10 prompts</span>
  <span class="ws-note">5 sessions, one of them a subagent's · Gemini 4 Neon and Hydrogen · 170,000 output tokens · 0 PRs · publishes neither cost nor quota</span>
</div>

<div class="ws-row">
  <span class="ws-i">💬</span>
  <span class="ws-k">ChatGPT and Dot</span>
  <span class="ws-v">5 prompts</span>
  <span class="ws-note">2 conversations recovered · partial report, no tokens or windows</span>
</div>

<div class="ws-row">
  <span class="ws-i">🛠️</span>
  <span class="ws-k">Hermes</span>
  <span class="ws-v">57 sessions</span>
  <span class="ws-note">365 tool calls · GPT 5.6 Terra and 6.1 Terra · 7.1 M tokens</span>
</div>

</div>

<blockquote><small>The Forma screenshots were taken locally, on the commits
before and after the redesign, with the repository's own test data, no backend
and no real data. The proposals for this blog are the mockups Antigravity
generated, cropped. Skynet's page is the public portfolio site, and what its
screenshots show is demo data. Claude's prompts are a minimum: only those
visible from the local sessions and the cloud report. Hermes's figures come
from its rolling window from the 13th to the 20th.</small></blockquote>
