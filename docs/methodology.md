# Athlete GOAT Ranking Engine: Methodology & Iteration Spec

## 1. Objective

Rank the greatest athletes of all time using a multi-factor scoring model that balances individual dominance with the structural competitiveness of their sport and historical era.

---

## 2. Core Scoring Dimensions (Final Model)

Each athlete is evaluated across four weighted dimensions:

1. **Dominance (`D`)**
   - Peak supremacy, championship/medal count, unbeaten streaks, statistical outliers relative to peers, and career longevity.
2. **Global Practitioner Pool (`P`)**
   - Total number of active participants worldwide (amateur + professional). Higher pools increase the statistical difficulty of reaching #1.
3. **International Breadth (`B`)**
   - Number of countries actively competing in the sport at a serious/organized level (e.g., 200+ nations for Football/Track vs. ~12 for Cricket or 1–2 for American Football).
4. **Sport-Level Economic Pull / "Talent-Magnet" (`E`)**
   - A **sport-level** (not athlete-level) multiplier reflecting how much prize money/salary exists in that sport to attract top athletic talent away from other sports.
   - _Rule:_ Keep weight moderate so lucrative niche sports (e.g., Formula 1, Golf) do not override massive global participation sports (e.g., Track & Field, Football).

---

## 3. Modifiers & Scope Constraints

### A. Historical Era Dampening (`H`)

- **Problem:** Modern TV rights created massive financial gaps between sports (post-1970s/1980s). In the 1950s and earlier, prize money was low across almost all sports, meaning athletic talent distributed much more evenly.
- **Rule:** Apply a dampening factor to `E` for pre-1970s/1980s athletes so historical icons (e.g., Paavo Nurmi, Jesse Owens, Emil Zátopek, Larisa Latynina) are not penalized for competing before modern sports commercialization.

### B. Scope Boundary (Open / Able-Bodied Only)

- **Rule:** Exclude Paralympic and adaptive sports from the main dataset. Folding in classification tiers and distinct participation pools introduces apples-to-oranges distortion.

### C. Tiered Output Structure

- Group the Top 100 into four 25-athlete thematic tiers (`1–25`, `26–50`, `51–75`, `76–100`) to make trade-offs legible:
  - **Ranks 1–25:** Universal participation + high economic pull (or pre-TV parity).
  - **Ranks 26–50:** High-stakes commercial champions, cycling/boxing greats, and pre-1970s legends.
  - **Ranks 51–75:** Elite specialists, lucrative narrower-pool legends (Golf, F1), and low-purse Olympic dynasties.
  - **Ranks 76–100:** Regional powerhouses (NFL, NHL, MLB, Cricket, Rugby) and low-purse outliers (Squash, Winter sports).

---

## 4. Abandoned Approaches (Do Not Re-Introduce)

When building the app or prompting an LLM, explicitly avoid these previously tested dead ends:

1. **Raw Individual Career Earnings (Inflation-Adjusted)**
   - _Why abandoned:_ Skewed entirely toward modern commercial leagues (NBA, Golf, Tennis, Boxing, Football) and erased all Olympic/amateur athletes.
2. **Era-Adjusted Individual Earnings (Peer Multiplier)**
   - _Why abandoned:_ While better for historical stars (elevating Pelé and Muhammad Ali), it still completely excluded sports without high-paying pro circuits (Track & Field, Swimming, Wrestling, Gymnastics).
3. **Zero Money Component (Pure Dominance + Participation + Breadth)**
   - _Why abandoned:_ Treated a low-payout sport (e.g., Badminton, Table Tennis) as identically competitive to a high-payout sport of similar size, ignoring how modern prize money acts as a magnet that concentrates elite global athletes into lucrative sports.

4. **Audience size per sport (viewers, followers, fans)** — researched 2026-12, not added.
   - _Why not:_ no source measures it with one method across ~50 sports.
     - **Fan counts are the rights holders' own.** FIFA's "3.5bn" is anyone who saw any World Cup
       coverage; FIBA's "3.3bn" is a commissioned projection; cricket's "2.5bn" is unsourced.
     - **Event audiences don't compare.** Global figures are cumulative reach (one minute counts,
       live + delayed + highlights; the Tour de France "3.5bn" is debunked, ~150M in Europe).
       National ratings (Nielsen, BARB, BARC) are real but cover one country each, and free vs pay
       TV changes them severalfold (Wimbledon final 2025: 8.8M BBC peak vs 2.9M US average).
       Season series, two-week events and one-off finals can't be normalised.
     - **Cross-country surveys** (YouGov Global Fan Profiles, Nielsen Fan Insights) are paid, not
       citable, and sample few, mostly online markets (Nielsen 2024 put cricket last of 17).
     - **Social media** measures stars more than sports, misses China and includes bought followers.
     - **Population would dominate:** India (cricket) and China (snooker, table tennis, badminton).
   - _Already covered in part:_ media money follows viewers, so E reflects audience and its value;
     B measures geographic breadth without one large country dominating.
   - _Worked examples:_ golf's audience is modest and narrow (Masters 2025 final round 12.7M US
     average; Ryder Cup 2025 Sunday 3.2M US; below a PDC darts final in the UK); its "bigness" is
     money, which E credits. F1's audience is genuinely large and global (Nielsen for F1 2025: 76M
     average per Grand Prix, a commissioned figure), roughly level with tennis; motorsport's P and B
     understate it.
   - _Sources:_ fifa.com (2022 commercial report), icc-cricket.com (2023 World Cup broadcast
     release; 2018 fan research), FIBA/Nielsen Fan Insights 2023, Nielsen Sports Japan 2024 (17
     sports, 21 countries), YouGov Global Sport whitepaper 2022, Nielsen Super Bowl LIX 2025, Golf
     Digest (Masters 2025), Front Office Sports (Ryder Cup 2025), IBC (Wimbledon 2025), Escape
     Collective (Tour de France), Advanced Television (PDC 2025), WST (snooker in China 2025).

---

## 5. App Design Recommendations (Interactive Sliders)

To let users explore how rankings shift, expose the following parameters in the UI:

- **Sliders (0–100% weight):**
  - `Dominance (Peak vs. Longevity)`
  - `Global Participation & Country Reach`
  - `Sport Economic Pull (Talent-Magnet)`
  - `Era Dampening (Pre-1980 Protection)`
- **Toggles:**
  - `Include/Exclude Regional Leagues (NFL, NHL, MLB, Cricket)`
  - `Filter by Era / Active vs. Retired / Sport Category`

---

## 6. Current implementation (2026-12)

The original spec above has been turned into a concrete model. Summary (full details in
`PLAN.md` → "Scoring model"; research rules in `data/rubric.md`):

- **Dominance is split** into **Peak** and **Longevity** (per athlete). A balance slider blends
  them.
- **P, B and E are sport × gender values**, stored as raw, sourced numbers and turned into 0–100
  by fixed formulas:
  - practitioners → P (log scale)
  - nations entering the world championship → B
  - competition earnings of the ~50th-best-paid athlete → E (log scale)
- The **era correction** (§3A) pulls a pre-TV-era career's E toward the median E of all
  sports. It moves today's rich sports down and poor sports up for old careers, and never
  multiplies E down.
- **Field depth** (new, per athlete, default off) discounts P and B when the field of the
  athlete's era was thin: few nations, segregation, amateur rules, boycotts.
- **Cultural impact** (new, per athlete, default weight 0) is an opt-in axis for "transcended
  the sport".
- **The score is multiplicative:** the athlete's dominance (stretched, so outliers count) is
  scaled by the sport's reach. Money (E) has weight 0 by default and is an opt-in lever.
- The 25-athlete thematic tiers (§3C) are not hard-coded. They are expected to emerge from the
  default weights.
