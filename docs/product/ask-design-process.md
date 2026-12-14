---
title: "Meeting Transcriber — Ask Design Process"
source_page_id: "41dd35644db7810c8e3ffe691a81db27"
source_url: "https://app.notion.com/p/Meeting-Transcriber-Ask-Design-Process-41dd35644db7810c8e3ffe691a81db27"
last_edited_time: "2026-11-28T16:53:00.000Z"
target_repo_path: "docs/product/ask-design-process.md"
---

Design Process • Personal Project • v1.4.0

How a notch-based meeting recorder got a question-answering layer — documented as a proper design process, without pretending it was anything other than one person designing for himself.

> The product in one line
>
> Record from the Mac notch, get clean minutes in Notion, Google Docs, Markdown or clipboard — and now, ask your meeting anything. Answers about the meeting are grounded only in the transcript, with verbatim sources and timestamps. Since the 1.4.0 tag, a term the meeting only mentions can also be explained from general knowledge, clearly labelled as not from the meeting.
>
> Repository: ivanbayuf/meeting-transcriber • Tag: v1.4.0 (036c4cd8) • Master: 6b36371c — two Ask commits landed on master after the tag • Platform: macOS (Swift) • Transcription / AI: Groq (one free key)

> Read this first — what this document is, and is not.
>
> This is a **personal project**. The problem described here **only applies to me** — the designer, builder and sole user so far. There are **no interviews, no surveys, no analytics, no usability tests and no user data of any kind** behind it.
>
> Every finding in this document is labelled for what it actually is:
>
> - **Observed** — I hit this myself while using the app.
> - **Opinion** — My personal judgement or preference.
> - **Assumption** — A guess I designed on, not yet checked with anyone else.
> - **Shipped** — Verifiable in the 1.4.0 code / Git history.
>
> The process structure is real — Discover, Define, Develop, Deliver, Evaluate. The evidence base is honestly n = 1. Nothing in here should be quoted as user research.

**Why write it this way?** A proper process still helps a solo project: it forces the problem into one sentence, separates what I felt from what I shipped, and leaves a clear list of what would need to be true — and tested — before anyone else's needs are claimed.

## 01 — Discover: The recorder worked. Finding the answer afterwards did not.

Before Ask, Meeting Transcriber already did its core job: record from the notch, transcribe, and produce minutes. The friction came *after* the meeting, when I wanted one specific thing — a decision, a date, a name, who owned the next step — and the only way to get it was to re-read or skim the whole transcript and notes again.

**Observed** — In my own use, the longer the meeting, the worse this got. A short meeting I could hold in my head. A long one became a document I had to search manually, often while I was already in the next task.

### What I noticed in my own use

| Moment | What happened — personal observation |
| --- | --- |
| Right after a meeting | I wanted to confirm one decision before acting on it, and scrolled the notes instead of just asking. |
| Hours later | I remembered that something was said, but not the exact wording or when — so I did not trust my memory alone. |
| Writing a follow-up | I copied phrases from the transcript by hand to justify a next step. The evidence was there; retrieving it was slow. |
| Long meetings | Skimming stopped working. The cost was not transcription quality — it was retrieval. |

> Discover insight — **Opinion**
>
> The gap was not capture. It was *interrogation*: I could record and summarise a meeting, but I could not question it. If that is true only for me, it is still a coherent personal problem to design against — as long as it is not generalised to "users" in general.

### What Discover deliberately did not do

- No interviews, diary study, or competitor teardown presented as research.
- No market sizing or claim that other people share this problem.
- No personas built from data — the only "user" in the next section is me, in different moments of the same workflow.

Desk context only: the app's existing destinations (Notion, Docs, Markdown, clipboard) and Groq-based transcription were already shipped constraints, not findings from this phase.

## 02 — Define • 2.1 Pattern prioritisation: Three patterns annoyed me. One mattered most.

In a team project this step would rank patterns by interview frequency. Here it ranks them by one honest measure: how often the friction interrupted my own work, and how much I distrusted the workaround. Scores below are personal ratings out of 5 — not counts, not percentages.

| Pattern | Freq.\* | Pain\* | Decision |
| --- | --- | --- | --- |
| **P1 — "I know it was said, I can't find it"** — Decision / owner / date buried in a long transcript. | 5 | 5 | **Lead pattern. Became Ask.** |
| **P2 — "The summary is too smooth to trust"** — Minutes read well but give no source to check. | 4 | 5 | Built into Ask as verbatim sources + time chips. |
| **P3 — "I don't know what to ask"** — Blank-box problem at the moment I open the notes. | 4 | 3 | Built in as Suggestions, not a separate feature. |
| **P4 — Recording controls get in the way** — Notch UI friction while a meeting is live. | 3 | 3 | Handled as polish in 1.4.0, not the lead problem. |

\* Personal opinion ratings by the sole user. No denominator, no sample. Do not convert these into research findings.

> Prioritisation rule I set for myself: solve retrieval + trust together. An answer without a checkable source would just repeat P2 — a smoother summary I still could not verify. That is why sources were a requirement from the start, not a nice-to-have.

### Explicitly deprioritised

- **More destinations or export formats** — the existing set already covered my follow-ups. **Opinion**
- **Speaker diarisation / analytics dashboards** — interesting, but they did not fix the moment I actually got stuck. **Opinion**
- **Asking across many meetings** — I only ever needed to question the meeting in front of me. Cross-meeting search stays an **Assumption** for later, untested.

## 02 — Define • 2.2 User & journey • 2.3 Problem + HMW: One user, three moments — not three personas

Same person (me) in three roles in one flow. Ask must work in the third without breaking the first two. No other role is represented — how anyone else would use it is unknown.

- **1. Recorder** — **Observed** — During the meeting. Needs the notch tiny, recording obvious, stop in one tap. Must not be distracted by Ask.
- **2. Reviewer** — **Observed** — Just after. Checks minutes, confirms they saved correctly, skims for errors.
- **3. Asker** — **Observed** — Later. Has a specific question, wants a short answer with its exact source.

### My journey — before Ask vs. with Ask

| Stage | Before | With Ask (1.4.0) |
| --- | --- | --- |
| Record + save | Notch pill records (timer + chevron); transcript + minutes to Notion / Docs / Markdown / clipboard. |  |
| Find one fact | Open notes, skim / Ctrl-F, re-read sections. | Open Ask tab, tap a Suggestion or type the question. |
| Trust the fact | Hope the summary is faithful. | Read the answer, check its verbatim source + MM:SS chip. |
| Act | Copy wording by hand. | Copy / follow up from a sourced answer. |

### Problem statement

> After my own meetings, I cannot quickly retrieve and verify a specific decision, owner or commitment from the transcript without re-reading it — so I either waste time searching, or act from memory I do not fully trust.

### How Might We…

- **HMW 1 (lead):** let me question the meeting I just recorded, in plain language, and get an answer grounded in what was actually said — and, where the meeting only mentions a term, a clearly labelled general-knowledge explanation of that term, never an invented meeting fact?
- **HMW 2:** make every answer checkable in one glance, with the exact words and the moment they were said?
- **HMW 3:** remove the blank-box problem with suggestions from the transcript — and generic ones before a transcript exists?

## 02 — Define • 2.4 Opportunity — Business matrix: I looked for this app. It was not there — so I built it.

**Observed** — Meeting Transcriber did not start with Ask, or with a market plan. It started with a search: I wanted a voice transcription app that fit how I actually work, and I could not find one that did. So I built my own. Ask in 1.4.0 is the same logic, one layer on — the recorder I wanted, now with the retrieval I wanted.

> Goal — **Opinion**
>
> Create something that is not available on the market right now in the form I need it. Where alternatives exist, they did not fit my needs. That gap claim comes from **my own search** — I looked, and did not find a fit — **not from market data, a competitor count, or a market study.**

### What makes it different — the USPs

- **Record from the notch** — the recorder is the notch itself, not another window to manage during a meeting. **Shipped**
- **Clean minutes, where I already work** — Notion, Google Docs, Markdown or clipboard, in about 99 languages. **Shipped**
- **One free Groq key** — no stack of subscriptions to start transcribing. **Shipped**
- **Ask** — interrogate the meeting, with answers about the meeting grounded only in the transcript and verbatim sources with timestamps to check. Since the 1.4.0 tag, Ask can also explain a term the meeting only mentions from general knowledge, clearly labelled as not from the meeting. **Shipped** in 1.4.0; labelled explanations added on master after the tag.

### Business matrix — my lens only

| Lens | My judgement\* | Why I judge it that way |
| --- | --- | --- |
| **Must-sell** | Must-have for me; unproven as a sale | I needed it enough to build it. Whether anyone else feels they *must* buy it is unknown — no sales or demand data. |
| **High user reach** | Potentially broad, unproven | In principle anyone who records meetings on a Mac could use it. In practice the notch / macOS shape narrows that, and actual reach has not been tested. |
| **Valid, severe problem** | Valid and severe — for me | Retrieval failure after meetings hit me repeatedly (see 2.1). Severity for other people is an **Assumption**. |
| **Low competition / big gap** | Big gap for my exact needs | From my own search, no alternative combined notch recording, my destinations, one free key and Ask in a way that fit. This is a fit gap I experienced, not a measured market gap. |

### The same opportunity, through DFVS + Ease

The business matrix on the previous page asks whether the gap is worth chasing. This lens asks whether this particular solution is a good way to chase it — again, only in my judgement, with no business data behind it.

| Lens | My judgement\* | Reasoning — personal opinion |
| --- | --- | --- |
| **Desirable** | High — for me | I wanted every USP above in one place; that desire is the origin of the project. |
| **Feasible** | High — proven by shipping | Built solo in Swift and shipped to 1.4.0 on top of Groq transcription. Feasibility for a team product is a different question. |
| **Viable** | Unknown | One free Groq key keeps my personal cost low. No pricing, business model or willingness-to-pay has been tested. |
| **Sustainable** | Moderate, fragile | Depends on Groq limits, macOS / notch changes, and one person maintaining it. No support model exists yet. |
| **Ease to build** | Moderate to hard | The core recorder was buildable; Ask, retrieval and notch polish took many iterations, and the chunking bug in Evaluate shows the hard parts are not finished. |

\* All judgements in 2.4 are the maker's own, qualitative only. No totals, no market sizes, no competitor numbers and no scores from any study are claimed. Read alongside the problem statement in 2.3: the business lens explains why I built it; the problem statement explains what Ask had to solve.

> Opportunity verdict — **Opinion**
>
> Worth building for me, not yet proven as a business. Desirable and feasible are the strong legs — I wanted it, and I shipped it. Viable and sustainable are the weak legs — they depend on a free key, one maintainer, and demand that has never been tested. That imbalance is exactly what a personal project can carry, and a commercial launch could not ignore.

## 03 — Develop: Ask was not designed once. It was corrected into shape.

The concept was simple — Q&A grounded in the transcript. Most decisions came from using an early version and hitting friction myself. This is build history, not a usability study.

| Friction I hit | First attempt | What it became |
| --- | --- | --- |
| Ask button was gated until the first chunk transcribed — so at the moment I looked for it, it felt broken / unclickable. | Disabled until transcript ready. | Button / tab always present and tappable, with an in-pane empty state. Form always on; it can answer from app context before a transcript exists. |
| I did not know what to ask. | No prompts. | "What should I ask?" — generic questions (goal, timeline, who is involved, decisions, next steps) with no transcript; transcript-drawn suggestions once the first chunk lands. |
| Long meetings gave vague or partial answers. | Send the whole transcript every time. | Question-aware retrieval ordered by position, plus a whole-meeting summary and a coverage label so I know how much was searched. |
| One answer replaced the last — I lost the thread. | Single answer pane. | Chat history: my questions as blue bubbles (right), answers grey (left), auto-scroll. In 1.4.0 the chat and suggestions reset when a new recording starts, so the finished meeting stays askable while I review it. |
| Navigation fought itself — Ask outranked History, tabs faded confusingly. | Separate buttons + page fade. | Segmented tabs in one strip. In 1.4.0: Ask / Notes / History, Ask leftmost and default. |
| Panel shadow / bottom was cropped. | Panel sized for body only. | Panel size now covers the tallest card including the tab strip, so corners and shadow are not clipped. |

### Design principles that survived every iteration

- **Grounded first, labelled when beyond it.** At 1.4.0 Ask answered only from the transcript. On master since the tag (6b36371c) the rule is: answers about the meeting come only from the transcript, and every claim still needs a verbatim source quote. When the meeting does not cover the question, Ask may answer from general knowledge for definitions and concepts only (for example, "what is CVR?"), clearly marked with a label meaning "Not from the meeting:" written in the transcript's language. General knowledge is never used for facts about the meeting — who said what, what was decided, names, dates or numbers; for those, if it is not in the transcript, the answer still says it was not discussed.
- **Source always attached.** Verbatim excerpts with MM:SS chips sit with the answer, not behind a click.
- **Notch-native, not a window.** Pure black, top edge flush with the screen, square top corners, menu bar only on the sides, housing centred, controls flanking it. Expansion is vertical only — pill and card share a width.
- **Fail visibly.** Rate-limit (429) and empty states should say so fast, rather than spinning or silently returning nothing.

## 04 — Deliver • What shipped in 1.4.0: Ask is now the front door of the app

**Shipped** — Tag **v1.4.0 (036c4cd8)**, including the designer's own polish commit **202c9268** on top of the merged Ask branch. Master is now **6b36371c** — two Ask commits landed on master after the tag (see the next page). The repo description and social preview were updated to lead with Ask for this release.

| 1.4.0 decision | Detail |
| --- | --- |
| **Default tab** | Ask is leftmost and every open starts there. Tabs: Ask / Notes / History. |
| **Conversation** | Chat bubbles persist as a thread — blue question right, grey answer left, auto-scroll, "No question yet" empty state. |
| **Suggestions** | The app's own dropdown list (260 wide, hangs over the chat, hover highlight), labelled "Suggestions" — not a native menu, not chips. |
| **Motion** | One critically damped directional spring (0.3s, no bounce) for pill and page together, sliding about 10pt toward the chosen tab with a 2pt blur. |
| **Chrome** | Stop sits in the top row beside the waveform. Card bottom bar removed entirely — Settings / Hide live in the menu bar. Collapsed island narrower; card widened 330 to 352pt. |
| **Retrieval** | Segments persist with the meeting; live partial transcript is available during recording. Since the tag, each question uses a compact context capped at about 8,000 characters (\~2k tokens) — the meeting summary, earlier lines matching the question, and the most recent \~10 minutes word for word — so every question costs about the same however long the meeting runs. |

Also in the release line: v1.3.2 reliability fixes and v1.3.3 mic boost / dB waveform precede 1.4.0. Ask builds on that base — it does not replace recording, transcription or destinations. Two further Ask commits landed on master after the tag — see the next page.

## 04 — Deliver • Since the 1.4.0 tag: Two Ask commits landed after the tag

**Shipped** — The previous page describes the tagged release, **v1.4.0 (036c4cd8)**. Master has since moved to **6b36371c**. The two commits below are in the current code on master — they are not part of the tagged 1.4.0 release.

| Version at a glance | Commit |
| --- | --- |
| Tag | v1.4.0 — 036c4cd8 (including polish commit 202c9268) |
| Master now | 6b36371c — two Ask commits after the tag: 1e02561c and 6b36371c |

### 1e02561c — Ask is live and token-cheap; chat goes out with the notes; island glow

- **Live up to the moment you ask.** Asking now cuts the recording chunk (or snapshots it), so answers cover the meeting up to the moment you asked — at the cost of one extra Whisper call per question.
- **Token-cheap by design.** The context sent per question is capped at about 8,000 characters (\~2k tokens) as a compact context — the meeting summary, earlier lines matching the question, and the most recent \~10 minutes word for word — so every question costs about the same however long the meeting runs.
- **Chat goes out with the notes.** The Q&A chat is now saved with the meeting and exported with the notes.
- **Island glow.** The open card gets a soft gradient glow rising from the bottom edge, with blurred colour circles drifting slowly and swelling with the live audio level while recording.

### 6b36371c — Ask explains terms the meeting only mentions (labelled general knowledge)

- When the meeting does not cover the question, Ask may answer from general knowledge for definitions and concepts — for example, "what is CVR?" — clearly marked with a label meaning "Not from the meeting:" written in the transcript's language.
- General knowledge is never used for facts about the meeting: who said what, what was decided, names, dates or numbers. For those, if it is not in the transcript, the answer still says it was not discussed.
- Every claim about the meeting still needs a verbatim source quote.

> How to read the rest of this document: the 1.4.0 sections describe the tag. The grounding statements on the cover, in 2.4, in HMW 1 and in Develop, and the Retrieval row on the previous page, follow the current rule on master as set out above.

## 05 — Evaluate: By my own use it works. That is the whole of the evidence.

**Opinion** — Ask feels faster than skimming, the sources make me trust an answer enough to act on it, and having Ask as the default tab matches how I actually open the app now — to check something, not just to file notes. Those are sincere personal judgements. They are not results.

### Honest scorecard — against my own problem statement

| Question | Verdict | Basis |
| --- | --- | --- |
| Can I get a specific fact without re-reading everything? | Yes, in my use | **Observed** — Daily personal use |
| Can I verify it in one glance? | Yes — source + MM:SS chip | **Shipped** |
| Do I know what to ask? | Usually — Suggestions help | **Opinion** |
| Does it work for long meetings? | Partially — see risks below | **Observed**  • code audit |
| Would it work for anyone else? | **Unknown** | No data — not tested |

> Two known bugs shipped in 1.4.0 — do not hide them in a process doc.
>
> - **Long meetings never chunk:** `splitAudio` is still a stub returning the whole file (GroqClient.swift:914, still `return [audioURL]`), so meetings over \~10 minutes upload as one file. One failure can lose the whole meeting — which directly weakens the long-meeting case Ask is best for.
> - **No destination still reports "Completed":** with nowhere to save, a meeting is marked done with no error and no link, and because retry requires a failed status, it cannot be retried from that state.
>
> Issues 2 and 3 from the earlier audit were fixed in v1.3.2 and are not repeated here. Only these two remain open at 1.4.0.

### What I cannot claim

- That anyone else has this problem, wants to "ask" a meeting, or prefers chat bubbles to search.
- Any time saved, accuracy rate, or satisfaction score — none were measured.
- That the 10-minute nudge idea, generic suggestions, or the spring motion help anyone but me — they reflect my taste.

## Next — If this ever stops being just for me: Turning opinion into evidence would take other people

This page is a plan, not completed work. If the app ever opens to other users, the process above would need to be re-run with them — starting again at Discover, not just validating what is already built.

| Step | What it would actually require |
| --- | --- |
| 1. Recruit beyond me | 5–8 people who regularly record meetings, in different roles. Until then, every "user" claim stays n=1. |
| 2. Task-based test | Give each person a recorded meeting and set retrieval tasks ("find the decision on X") — time them with Ask vs. skimming, and record errors. |
| 3. Trust check | Deliberately include questions whose answers are *not* in the transcript. Does Ask say so, and do people notice the sources? |
| 4. Fix the shipped risks first | Chunking (`splitAudio`) and the no-destination "Completed" state should be fixed and re-tested before any wider release is promoted on Ask. |
| 5. Re-run Define | Re-prioritise patterns from those sessions, with real counts and denominators — and be willing for the lead problem to change. |

> Closing note — **Opinion**
>
> For a personal tool, this process was enough: one clear problem, one testable idea, built, used daily, and corrected in the open. The document's value is not that it proves Ask is good — it is that it shows exactly where proof stops and personal opinion begins.

**Sources & provenance.** Product facts, version, commits and feature details are taken from the project's own Git history and release record for [ivanbayuf/meeting-transcriber](https://github.com/ivanbayuf/meeting-transcriber) at 1.4.0 (tag 036c4cd8, master 6b36371c, polish 202c9268), and the build history of the Ask feature leading into it. All problem, pattern and evaluation statements are the designer's personal opinion / observation as sole user, as labelled throughout. No external research, interviews or analytics were used or invented for this document.

Document: Meeting Transcriber — Ask Design Process • 19 November 2026 • Personal project — not user research • Form: full design process (Discover / Define / Develop / Deliver / Evaluate)

## 02 — Define • 2.5 User Flow

> The same person (me) moves through three roles in one continuous flow. Ask must work in the third without breaking the first two. No other user is represented.

### 1. Recorder — During the meeting

- Open app → notch pill expands, shows timer + waveform + chevron
- Tap chevron → recording starts (or auto-starts on calendar event)
- Live transcript streams in the card; Stop sits beside waveform in top row
- Tap Stop → recording ends, transcription finalises, minutes generate
- Minutes auto-send to chosen destination(s): Notion / Google Docs / Markdown / clipboard

### 2. Reviewer — Just after the meeting

- App opens to Ask tab (default in 1.4.0); Notes tab shows the minutes that just saved
- Skim minutes for gross errors (hallucinated names, wrong numbers)
- Confirm destination link opened / clipboard copied
- Close or background the app — meeting is filed

### 3. Asker — Later, when a specific question arises

- Open app → Ask tab is front and centre (leftmost, default)
- See "What should I ask?" suggestions: generic + transcript-drawn once chunks exist
- Tap a suggestion or type a question in plain language
- Answer appears as grey bubble (left); question stays as blue bubble (right) — chat history persists
- Every answer shows verbatim source excerpt + MM:SS time chip — checkable in one glance
- If meeting doesn't cover it: labelled general-knowledge explanation ("Not from the meeting:") — never invented facts
- Copy answer / source / follow up with another question
- Chat exports with the notes when the meeting is shared

### Handoff rules (what must not break)

- Recorder → Reviewer: minutes must arrive at destination before Reviewer looks; Ask tab must not distract during live recording
- Reviewer → Asker: the meeting stays askable after Reviewer closes; chat + suggestions reset on new recording, not on close
- Asker → Recorder (next meeting): starting a new recording clears the Ask chat for that meeting only; History tab preserves the old one

---

This flow is n=1 — it reflects my actual usage, not tested with other people. If the app opens to others, this section would be re-validated with task-based testing (see Next).
