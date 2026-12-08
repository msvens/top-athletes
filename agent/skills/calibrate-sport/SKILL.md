---
name: calibrate-sport
description: Make the athlete scores within one sport consistent with each other and with the rubric anchors in the top-athletes data. Used by the update-athletes pipeline after new athletes are added.
argument-hint: <sport-id>
disable-model-invocation: true
allowed-tools: Read Glob Grep Bash(pnpm data:wikidata *) Bash(pnpm data:check *) Bash(pnpm data:validate) Bash(pnpm data:validate *) Edit(./data/athletes/**)
---

# Calibrate one sport

Input: `$ARGUMENTS` is a sport id.

Use the Read, Glob and Grep tools to read files. Shell commands such as `cat` or `grep` are not allowed and only waste a turn.

Different agents researched this sport's athletes one at a time, so their scores drift. Your job
is to make them **consistent as a set**. You work unattended. Use only the files: no web
research. Use the Read, Glob and Grep tools; shell commands such as `cat` are not allowed.

## Read

- `data/rubric.md`: the bands and the anchor table.
- All of this sport's athletes (Grep `"sport": "$ARGUMENTS"` in `data/athletes/`), with their
  scores and rationales.
- The anchors in this sport. If there are none, use the anchors of the most similar sport for
  scale.

## Check and fix

For each score (`peak`, `longevity`, `fieldDepth`, `culturalImpact`):

1. **Sort the athletes by that score.** Would an informed expert in this sport agree with the
   order? Fix the clear inversions, e.g. a two-time world champion scored above a ten-time one
   for peak.
2. **Bands:** does each value sit in the rubric band its rationale describes? A sport should not
   have five athletes at 98–100 peak, because that band means "the undisputed best ever".
3. **Field depth:** same era, same sport and similar exclusions should give similar values.
4. **Multi-event sports** (`multiEvent: true` in `data/sports.json`: athletics, swimming,
   boxing…): judge peak **within the athlete's event or weight class**. The best ever in an
   event belongs at 90–95 (rubric "Scarcity"). Restore event greats who were cut below 90 by
   the old, stricter caps; keep 97+ for the handful who stand out across the whole sport.
5. **Longevity is relative to the sport** (rubric "Longevity"): score each athlete's span at the
   top against a normal elite career in this sport, not in years. If `pnpm data:check --sport`
   reports the average outside 80–88, re-judge every athlete's longevity on that basis, starting
   with those whose rationale describes a normal career for the sport, until it passes.
6. **Scarcity:** run `pnpm data:check --sport $ARGUMENTS` first. It lists every band with too
   many athletes for each gender. Bring each band within its cap by lowering the athletes with
   the weakest claim to it (titles relative to opportunities, margin over rivals), until the
   command passes. Rank peak by standing among the sport's all-time greats, not by how good the
   athlete was in absolute terms.
7. **Anchors are fixed points.** Never change an anchor athlete's file; move the others around
   them.

When you change a value, update its English rationale to match and **delete its `sv`**, so the
translate step redoes it. Keep the changes minimal:
calibrate, don't re-research. Run `pnpm data:check <slug>` for every file you changed, and
`pnpm data:check --sport $ARGUMENTS` again at the end: it must pass.

## Result

Finish with **one line of JSON and nothing after it**:

```
{"status":"calibrated","sport":"<id>","changed":[{"slug":"<slug>","field":"peak","from":95,"to":90}]}
```
