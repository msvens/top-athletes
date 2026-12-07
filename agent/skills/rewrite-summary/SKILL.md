---
name: rewrite-summary
description: Rewrite athlete summaries (and money-mentioning field-depth rationales) in the top-athletes data so they are lever-neutral, from the files alone. Used by update-athletes --rewrite-texts.
argument-hint: <slug> [<slug> …]
disable-model-invocation: true
allowed-tools: Read Glob Grep Edit(./data/athletes/**) Bash(pnpm data:check *)
---

# Rewrite summaries to be lever-neutral

Input: `$ARGUMENTS` is one or more slugs separated by spaces. Each file is
`data/athletes/<slug>.json`.

Use the Read, Glob and Grep tools to read files. Shell commands such as `cat` are not allowed.
Run each `pnpm data:check` as its own plain Bash call.

You work unattended. **No research**: everything you need is in the file (achievements, score
rationales, career). Web pages are not needed. Write English only.

## Read once

`data/rubric.md`, sections "Summary" and "Field depth".

## Per athlete

1. **Rewrite `summary.en`** (one or two sentences, at most ~35 words) so it is lever-neutral:
   - what the athlete did relative to their rivals: the one or two achievements that best show
     their dominance;
   - where that puts them among their sport's all-time greats.
   - Never the sport's player pool, reach, nations, money, the TV era or cultural impact as what
     lifts or holds them back. Keep the facts the old summary got right; drop the sport talk.
   - Use only facts that are in the file. No rank positions.
2. If `scores.fieldDepth.rationale.en` mentions money, **rewrite it** to describe only the
   competition (nations, exclusion, amateur rules, boycotts), one sentence, ≤25 words. Keep the
   score.
3. **Delete the `sv`** of every text you changed, so the translate step redoes it. Change nothing
   else.
4. Run `pnpm data:check <slug>` and fix what it reports.

## Result

Finish with **one line of JSON and nothing after it**:

```
{"status":"rewritten","slugs":["<slug>", …]}
```
