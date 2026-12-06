---
name: translate
description: Add Swedish translations to the English texts of a batch of athlete files in the top-athletes data. Used by the update-athletes pipeline after research and verification.
argument-hint: <slug> [<slug> …]
disable-model-invocation: true
allowed-tools: Read Glob Grep Edit(./data/athletes/**) Bash(pnpm data:check *)
---

# Translate a batch of athlete files to Swedish

Input: `$ARGUMENTS` is one or more slugs separated by spaces. Each file is
`data/athletes/<slug>.json`.

Use the Read and Edit tools. Shell commands such as `cat` are not allowed.

You work unattended. **No research:** translate only.

## Do

1. **Read a few already-translated anchor files** to match tone and terms, e.g.
   `data/athletes/lionel-messi.json` and `michael-phelps.json`.
2. **For every text object that has `en` but no `sv`**, add `sv`. That covers `summary`,
   `discipline`, `career.note`, each `scores.*.rationale` and each `achievements[].text`.
   - **Natural, idiomatic Swedish**, written for a Swedish sports reader. Don't translate word for
     word.
   - Use Swedish sports terms: VM, OS, OS-guld, världsrekord, mästare, säsong, landslag, dubbel,
     sjukamp…
   - Numbers use a Swedish format (9,58; 1 000).
   - Names of people, clubs and competitions stay as they are ("Ballon d'Or", "Champions League").
   - Keep the meaning exactly. Don't add or drop facts.
3. **Never change any `en` text, score or other field.**
4. Run `pnpm data:check <slugs…>` and fix anything it reports about the Swedish.

## Result

Finish with **one line of JSON and nothing after it**:

```
{"status":"translated","slugs":["<slug>", …]}
```
