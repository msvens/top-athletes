# Research rubric

The contract for every number in `data/`. Whoever researches an athlete or a sport (a person or
Claude Code) scores against this file, so that a 90 means the same thing in every sport and
every batch. When the rubric changes, re-check the anchor athletes first.

## Scope

- Open, able-bodied competition only: no Paralympic or adaptive sports.
- Competitors only: no coaches or administrators, and no mind sports.
- **Every athlete must have an English Wikipedia article.** Anyone who could plausibly rank among
  the all-time top 500 has one, so no article means not a candidate. `pnpm data:check --network`
  enforces this.

## Identity and file names

- `id` is the athlete's Wikidata QID.
- `slug` (= the file name) is the common English name in lowercase kebab-case, transliterated to
  ASCII: é→e, ö/ø→o, å→a, æ→ae, ß→ss. Never just drop a letter: `marit-bjorgen`, not
  `marit-bjrgen`.
- Mononyms keep their single name (`pele`, `marta`).
- `countries`: the IOC codes the athlete competed for, **oldest first**. The ranking shows only the
  last one; the athlete page shows them all (`URS`, `RUS`; `NGR`, `USA`).
- `career`: the years at the **elite level** of the sport: first and last season competing for
  the top titles. Senior tours, exhibitions, legends events, comebacks below the elite level and
  club play after the international career has ended don't count. `end` is null only if the
  athlete still competes at that level.
- **Red line:** a career over 25 years is almost always mis-dated, and `pnpm data:check` flags it.
  Shorten it, or, if the athlete really was elite that long (Ronnie O'Sullivan, Isabell Werth), add
  `career.note`: one sentence (≤25 words) saying why.
- **Age check** (`pnpm data:check --network`, birth year from Wikidata): a career starting before
  12 is impossible, and one ending after 45 needs `career.note` (Nicklaus won the 1986 Masters at
  46; most such spans are veteran or senior events). A career can't end after the athlete died.

## Summary

Every athlete has a `summary`, shown on their page. Research writes it in English; the translate
step adds the Swedish. It is **lever-neutral**: it says only what does not change when a visitor
moves the ranking's sliders. In one or two sentences:

1. **What the athlete did, relative to their rivals**: the one or two achievements that best show
   their dominance (titles, records, margins, streaks).
2. **Where that puts them among their sport's all-time greats** ("the most decorated swimmer in
   history", "the benchmark every sprinter is measured against").

Never explain the rank through the sport: no player pool, global reach, nations, money, prize
money, the TV era or cultural impact as what lifts or holds them back. Those depend on the
visitor's settings, so the athlete page computes them (`pnpm data:check` flags such words).

Rules:

- No rank positions ("rises to #3"): the ranking moves.
- Plain language for a general reader, at most ~35 words per language.
- Example: "23 Olympic golds, the most of any athlete, and world records across four strokes. No
  swimmer has come close to his peak in Beijing 2008."

## Career story

Every athlete has a `story`: their career in **our own words**, 120–200 words, shown on their page
under "Career". The summary is the tl;dr; the story is the career a reader would want told. Research
writes it in English; the translate step adds the Swedish.

**Our words, Wikipedia's facts.** The athlete's English Wikipedia article is the source of facts,
never of sentences. Read it, close it, then write. No sentence is copied or lightly reworded, and the
order and framing are ours. Every fact must be confirmed by the article (or a source it cites):
dates, scores, titles, records, opponents. If the article doesn't support a claim, leave it out.

What it tells, in order, in plain prose (no lists, no headings):

1. **The start:** where they came from and how they broke through.
2. **The peak:** the titles, records and defining moments, with concrete details (the year, the
   opponent, the margin) rather than adjectives.
3. **Rivals and setbacks:** who pushed them, injuries, defeats, bans, comebacks.
4. **The end:** how the career closed, or, for an active athlete, where it stands now (present
   tense for active careers, past tense otherwise).

Rules, as for the summary:

- **Lever-neutral:** never the sport's player pool, reach, nations or money as what makes them
  great, and no prize money or earnings (`pnpm data:check` flags such words).
- **No rank positions** and no claims about this site's ranking ("ranks #3", "the greatest of all
  time"). What others have called them is fine when the article says it ("named Sportsman of the
  Century by the IOC").
- **Plain language** for a general reader, 120–200 words (the check allows 110–220).
- No private life beyond what shaped the career (a war, a ban, a serious illness).

## Athlete scores (0–100, each with a one-sentence rationale)

Each rationale is **one short sentence (≤25 words)**. Research writes it in English; the translate
step adds the Swedish.

All athlete scores are **relative to the athlete's own sport and gender**. How big, global or
rich the sport is belongs to the sport values (P/B/E), never to these scores. A 99 in squash and
a 99 in football both mean "nobody in this sport's history was more dominant".

### Peak

Supremacy at their best, typically over the best 3–5 seasons.

| Band   | Meaning                                                                                                              |
| ------ | -------------------------------------------------------------------------------------------------------------------- |
| 98–100 | Statistical outlier, the undisputed peak in the sport's history. The gap to the next-best peak is itself remarkable. |
| 94–97  | In any serious "best peak ever" conversation for the sport                                                           |
| 89–93  | Clearly dominant era-defining peak: the best in the world by a margin for several years                              |
| 82–88  | World #1 / multiple major titles, but shared the top with rivals                                                     |
| 70–81  | Elite: major champion, consistently top 5 in the world                                                               |
| < 70   | Very good but not era-defining (rarely belongs in this dataset)                                                      |

**Sports with many events** (athletics, swimming, gymnastics, wrestling…): judge peak within the
athlete's event, **but keep the bands scarce across the sport.**

- The best ever in one event is typically 90–95, within the scarcity caps below.
- 97+ is for the handful whose dominance stands out across the whole sport (Bolt, Phelps, Biles,
  Karelin).
- A sport with a dozen athletes at 95+ has been scored too generously.

**Scarcity (checked by `pnpm data:check --sport <id>`).** Peak is the athlete's standing among
the sport's **all-time** greats, so the top bands stay rare however many of the sport's athletes
are in the dataset. Per sport × gender with _n_ athletes:

| Peak | At most                  | Multi-event sports (`multiEvent` in `sports.json`) |
| ---- | ------------------------ | -------------------------------------------------- |
| 97+  | 2                        | 2                                                  |
| 94+  | 3, or 15% of _n_ if more | 3, or 35% of _n_ if more                           |
| 90+  | 5, or 30% of _n_ if more | 5, or 60% of _n_ if more                           |

In a multi-event sport (athletics, swimming, boxing, wrestling…) each event or weight class is
almost a sport of its own: the best ever in an event (the 800 m, the shot put, heavyweight)
belongs at 90–95, and 97+ stays for the handful who stand out across the whole sport.

Everyone else is below 90, however good. A Ballon d'Or winner who shared his era with greater
players is in the 80s. The ranking model stretches the top of the scale, so one point of peak
near the top matters far more than one point lower down: be stingy.

Evidence, in order of weight:

1. Titles relative to the sport's opportunities (majors, world titles, Olympic golds).
2. Margin over contemporaries (records, unbeaten streaks, statistical gaps).
3. Head-to-head against the best of the era.

### Longevity

How long they stayed at or near the top, **compared with a normal elite career in their sport**.
This is not career length: ten years at the top is extraordinary in gymnastics and ordinary in
cricket.

| Band   | Meaning                                                        |
| ------ | -------------------------------------------------------------- |
| 95–100 | One of the longest elite spans the sport has ever seen         |
| 85–94  | Clearly longer at the top than the sport's normal elite career |
| 70–84  | About a normal elite career for the sport                      |
| 50–69  | Shorter than normal (injury, early retirement, a short peak)   |
| < 50   | A brief flash                                                  |

A normal elite career, in years at or near the top:

| Careers | Years | Sports                                                                             |
| ------- | ----- | ---------------------------------------------------------------------------------- |
| Short   | 4–8   | gymnastics, swimming, figure skating, diving, sprinting                            |
| Medium  | 6–10  | most of athletics, alpine and cross-country skiing, cycling, boxing, combat sports |
| Long    | 10–15 | football, basketball, ice hockey, baseball, cricket, golf, tennis, motorsport      |

So Phelps (16 years, five Olympic Games) is at the very top of swimming's scale, while 16 years
is a long but not unusual career for a great cricketer.

**Balance (checked by `pnpm data:check --sport <id>`):** in each sport × gender with at least 6
athletes, the average longevity must be 80–88. A sport averaging above that is scoring its normal
long careers as exceptional; below it, it is scoring its normal short careers as short.

### Field depth

How deep the competition was in their era, compared with the sport's modern field (100 = a fully
global, fully professional/open modern field).

Lower it for:

- few nations competing seriously at the time
- excluded populations (racial segregation, amateur-only rules shutting out professionals)
- split fields (pre-Open-era tennis, rival boxing bodies with no unification)
- boycotts that removed the main rivals
- a sport that was in its infancy

The rationale describes the competition only, never money: field depth doesn't measure what the
sport paid.

| Band   | Meaning                                                                              |
| ------ | ------------------------------------------------------------------------------------ |
| 90–100 | Modern global field                                                                  |
| 75–89  | Strong but somewhat narrower (e.g. the 1970s–80s Cold War blocs, some boycott years) |
| 55–74  | Clearly thinner: mid-century, a few dominant nations, partial exclusion              |
| 35–54  | Early era: small international field, significant exclusion (e.g. pre-1947 MLB)      |
| < 35   | Pioneer era, very small field                                                        |

### Cultural impact

How far beyond the sport the athlete's significance reached: social change, global recognition,
changing how the sport is played or seen.

| Band   | Meaning                                                                     |
| ------ | --------------------------------------------------------------------------- |
| 95–100 | A world-historical figure beyond sport (Ali, Owens, Pelé)                   |
| 80–94  | Globally famous far outside the sport; changed the sport's reach or culture |
| 60–79  | A household name in their region/era; defining figure within the sport      |
| 40–59  | Famous within the sport's audience                                          |
| < 40   | Respected mainly by specialists                                             |

## Sport values (per sport × gender, raw numbers)

Each value is `{ value, basis, sources, confidence }`. `basis` (`{ "en": "…" }`, English only; the
translate step adds `sv`) says what was counted and how the
number was reached. `confidence` is one of:

- `sourced`: the sources state this number (an entry list, a census).
- `derived`: calculated from cited figures, and the basis shows how (national registrations added
  up, a share applied to a sourced total).
- `estimate`: an informed judgement with little hard data behind it.

- **practitioners**: people who take part in the sport **in an organized setting**: club or
  federation members, league and tournament players, school and university teams, entrants in
  registered events. It measures how many people are seriously trying to get good at the sport,
  so it is counted the same way for every sport.
  - Counts: registered players, club members, licensed competitors, race or event entrants.
  - Doesn't count: casual or pub play, leisure swimming, jogging, recreational rounds and
    sessions without competition.
  - Exception: where informal play is the real route to the elite (street football, pick-up
    basketball), regular informal players count too, **for both genders of that sport**. Say so
    in `basis`.
  - Source preference: federation registration figures → national surveys of organized
    participation, extrapolated → credible estimates. Federation marketing claims ("450 million
    players") count only as an upper bound.
- **nations**: the number of nations whose athletes or teams **entered** the latest world
  championship (or the sport's equivalent top global event), **including qualifying**.
  Where the top level has no national entries (F1 grids are set by teams), use the world
  championship of the sport's main feeder discipline (karting for motorsport), not a multi-event
  showcase that adds up unrelated disciplines.
- **earnings**: annual competition income (prize money and salary, not endorsements) of roughly
  the **50th-best-paid athlete** in the sport × gender, in current USD. This is the "talent
  magnet": what an elite athlete can realistically earn, not the size of the market.

The formulas that turn these into 0–100 scores are in `src/lib/model/sportScores.ts`.

## Anchors

Fixed reference points. A new athlete's scores should be explainable relative to the nearest
anchor in their sport, or in a sport with a similar structure. Change an anchor only on purpose,
and re-check that sport when you do.

| Athlete           | Sport                        | Peak | Longevity | Field depth | Cultural impact |
| ----------------- | ---------------------------- | ---- | --------- | ----------- | --------------- |
| Lionel Messi      | Football                     | 97   | 97        | 100         | 90              |
| Pelé              | Football                     | 97   | 82        | 70          | 98              |
| Marta             | Football (women)             | 93   | 93        | 80          | 72              |
| Usain Bolt        | Athletics                    | 99   | 86        | 98          | 92              |
| Eliud Kipchoge    | Athletics                    | 96   | 96        | 98          | 75              |
| Paavo Nurmi       | Athletics                    | 97   | 90        | 45          | 70              |
| Michael Phelps    | Swimming                     | 99   | 97        | 95          | 85              |
| Katie Ledecky     | Swimming (women)             | 98   | 95        | 92          | 60              |
| Michael Jordan    | Basketball                   | 98   | 82        | 90          | 98              |
| Serena Williams   | Tennis (women)               | 96   | 96        | 95          | 92              |
| Roger Federer     | Tennis                       | 95   | 95        | 100         | 90              |
| Muhammad Ali      | Boxing                       | 95   | 85        | 85          | 100             |
| Don Bradman       | Cricket                      | 100  | 86        | 60          | 80              |
| Wayne Gretzky     | Ice hockey                   | 99   | 90        | 85          | 75              |
| Larisa Latynina   | Gymnastics (women)           | 94   | 92        | 70          | 55              |
| Simone Biles      | Gymnastics (women)           | 99   | 97        | 95          | 85              |
| Aleksandr Karelin | Wrestling                    | 99   | 95        | 85          | 55              |
| Marit Bjørgen     | Cross-country skiing (women) | 95   | 97        | 95          | 50              |
| Babe Ruth         | Baseball                     | 99   | 88        | 45          | 92              |
| Tom Brady         | American football            | 92   | 100       | 95          | 80              |
| Lewis Hamilton    | Motorsport                   | 94   | 95        | 98          | 82              |
| Ma Long           | Table tennis                 | 98   | 95        | 92          | 55              |
