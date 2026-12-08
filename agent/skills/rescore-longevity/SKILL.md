---
name: rescore-longevity
description: Re-judge every athlete's longevity in one sport against the sport's normal elite career (rubric "Longevity"), in the top-athletes data. Used once by the update-athletes pipeline after the longevity definition changed.
argument-hint: <sport-id>
disable-model-invocation: true
allowed-tools: Read Glob Grep Bash(pnpm data:check *) Bash(pnpm data:validate) Bash(pnpm data:validate *) Edit(./data/athletes/**)
---

# Re-score longevity for one sport

Input: `$ARGUMENTS` is a sport id.

Use the Read, Glob and Grep tools to read files. Shell commands such as `cat` or `grep` are not
allowed and only waste a turn. You work unattended, and you use only the files: no web research.

The rubric's longevity definition changed. It used to be counted in years, so long-career sports
(cricket, baseball) scored higher across the board than short-career ones (swimming,
gymnastics). Longevity now means **how long the athlete stayed at or near the top compared with
a normal elite career in their sport**. Your job is to apply that to **every** athlete in this
sport, not just enough of them to pass a check.

## Read

- `data/rubric.md` → "Longevity": the bands and the table of normal elite careers.
- All of this sport's athletes (Grep `"sport": "$ARGUMENTS"` in `data/athletes/`): their
  `career`, `achievements`, `scores.longevity` and `discipline`.

## Do

1. **Decide this sport's normal elite career** from the rubric table (short, medium or long). If
   the athlete's discipline differs from the rest of the sport (a marathoner in athletics, a
   sprinter), use the discipline's normal career.
2. **For each athlete**, judge from their career and achievements how long they were at or near
   the top, and place them in the band that matches **compared with that normal career**:
   - 95–100: one of the longest elite spans the sport has ever seen;
   - 85–94: clearly longer than normal;
   - 70–84: about normal;
   - 50–69: shorter than normal;
   - < 50: a brief flash.

   Judge each athlete on their own record, not by moving the whole sport up or down. Two
   athletes with similar spans in the same sport get similar values.

3. **Where the value changes**, write a new English rationale that says how their span compares
   with the sport's normal elite career, and **delete the rationale's `sv`** so the translate step
   redoes it. Change nothing else in the file. Where the value is still right, leave the file
   alone.
4. **Anchors are re-judged too.** The anchor table's longevity values (rubric "Anchors") were set
   under the old, year-based definition, so in this run treat the anchor athletes like everyone
   else, **for longevity only**: never change an anchor's other scores. The table is updated from
   the files afterwards.
5. Run `pnpm data:check <slug>` for every file you changed, and
   `pnpm data:check --sport $ARGUMENTS` at the end. Fix what they report until both pass. If the
   balance check fails, re-judge the athletes whose rationales are closest to a band edge first.

## Result

Finish with **one line of JSON and nothing after it**:

```
{"status":"rescored","sport":"<id>","changed":[{"slug":"<slug>","from":88,"to":96}]}
```

On failure:

```
{"status":"failed","reason":"…"}
```
