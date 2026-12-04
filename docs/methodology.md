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
