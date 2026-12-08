<script lang="ts">
	import { DEFAULT_SETTINGS as S } from '$lib/model/settings';

	let { sportsHref }: { sportsHref: string } = $props();

	const pct = (x: number) => `${Math.round(x * 100)}%`;
	const w = S.weights;
</script>

<h2>The idea</h2>
<p>
	Comparing a sprinter with a footballer needs two questions. How far above everyone else in their
	own sport was the athlete? And how hard is that sport to dominate: how many people play it, and in
	how many countries? The ranking multiplies the two.
</p>

<h2>The formula</h2>
<p>
	Each athlete gets a <strong>dominance</strong> score within their own sport. Only the top end of the
	scale really counts: the score is stretched so that the gap between a 97 and a 90 is far bigger than
	between a 77 and a 70. Greatness is about outliers.
</p>
<p>
	That score is then multiplied by the <strong>sport's reach</strong>. The best ever in the biggest
	global sport keeps the whole score; the same dominance in a small, narrow sport keeps less, down
	to about half. The sport sets a ceiling; it does not hand every athlete in it the same bonus.
</p>
<pre>athlete = stretch(dominance)       stretch(x) = 100 × ((x − 50) / 50)²
score   = athlete × sport multiplier</pre>
<p>
	Every sport's multiplier is on the <a href={sportsHref}>sports page</a>.
</p>

<h2>The levers</h2>
<dl>
	<dt>Dominance (default weight {w.D})</dt>
	<dd>
		How far above their rivals the athlete was, always judged within their own sport and gender. It
		blends two scores from the athlete's research file:
		<strong>peak</strong>, how dominant they were at their best (titles won against the chances
		their sport offers, margin over rivals, head-to-head), and <strong>longevity</strong>, how long
		they stayed at the top compared with a normal elite career in their sport (ten years is
		extraordinary in gymnastics and ordinary in cricket).
	</dd>

	<dt>Peak vs longevity (default {pct(S.peakBalance)} peak)</dt>
	<dd>
		How the two are blended. A long career should count, but not as much as being the best: at the
		default, LeBron James's 20 seasons at the top just outweigh Michael Jordan's higher peak. Slide
		it towards peak and Jordan passes him.
	</dd>

	<dt>Player pool (default weight {w.P})</dt>
	<dd>
		How many people play the sport worldwide, on a log scale from 100,000 (0) to 250 million (100).
		Being the best of many is harder than being the best of few.
	</dd>

	<dt>Global reach (default weight {w.B})</dt>
	<dd>
		How many nations compete at the world championship, out of about 200. A sport played seriously
		everywhere is harder to dominate than one played in a handful of countries.
	</dd>

	<dt>Money (default weight {w.E}: off)</dt>
	<dd>
		What the sport pays its top athletes (the ~50th best-paid, never the athlete's own earnings).
		Money pulls talent in from other sports, but hardly anyone picks a sport as a child for its
		prize money, so it is a lever to pull rather than part of the published ranking.
	</dd>

	<dt>Cultural impact (default weight {w.C}: off)</dt>
	<dd>
		How far beyond their sport the athlete mattered: Muhammad Ali, Jesse Owens. Off by default,
		because it measures fame rather than sporting greatness.
	</dd>

	<dt>Era correction (a switch, default {S.eraCorrection ? 'on' : 'off'})</dt>
	<dd>
		Before the television era, sports paid much the same, so money didn't concentrate talent. The
		correction pulls an old career's money score towards the middle of all sports. It acts only on
		money, so it changes nothing while money is off.
	</dd>

	<dt>Field depth (a switch, default {S.fieldDepth ? 'on' : 'off'})</dt>
	<dd>
		Discounts the player pool and reach of eras with thin competition: few nations, segregation,
		amateur rules, boycotts. Off by default because it works against the era correction; switch it
		on to be stricter with early careers.
	</dd>

	<dt>Regional sports (included)</dt>
	<dd>
		Sports played seriously in only a few countries (American football, baseball, cricket, ice
		hockey) can be filtered out entirely.
	</dd>
</dl>

<h2>Keeping 500 athletes on one scale</h2>
<p>
	Scores are written against a rubric with fixed anchor athletes in each sport (Bolt, Messi,
	Phelps…). Peak is scarce by rule: in each sport and gender at most two athletes can have 97 or
	more, and only a capped share can reach 90. In sports with many events or weight classes
	(athletics, swimming, boxing…) the share is wider, so the best ever in each event can rank high. A
	career counts only its years at the elite level, and anything longer than 25 years, or ending
	after 45, has to be explained.
</p>
<p>
	Because the scores are judgements, totals that show the same are a tie: tied athletes share a rank
	(T2, as on golf leaderboards), and their order comes from the default ranking, never from the
	alphabet.
</p>

<h2>Presets</h2>
<p>
	The presets above the sliders are ready-made lenses: <em>Pure dominance</em> (only how far above
	their rivals each athlete was), <em>Peak performers</em> (only their best years),
	<em>Deepest fields</em> (field depth on, so early eras with thin competition count for less),
	<em>Biggest stage</em> (more weight on sports the whole world plays), <em>Icons</em> (cultural
	impact turned up) and <em>Money and fame</em> (money and cultural impact on). Pick one and adjust from
	there. A lever that acts through one that is off (field depth with player pool and reach off, the era
	correction with money off) says it has no effect.
</p>

<h2>What is left out</h2>
<ul>
	<li>
		Paralympic and adaptive sports: their classification system can't be compared fairly with open
		sport.
	</li>
	<li>Athletes' own earnings: they measure the market, not the athlete.</li>
	<li>
		Audience: how many people watch or follow a sport. No source measures it the same way across
		sports. Global figures are the rights holders' own "cumulative reach" (anyone who saw a minute),
		national ratings cover one country each, and an audience number would mostly measure the
		populations of India (cricket) and China (snooker, table tennis). Much of it is in the model
		anyway: media money follows viewers, so the money lever reflects it, and reach counts nations,
		not people. Golf, for example, has a modest, mostly American and British audience but pays its
		top players well, which the money lever credits. Motorsport's following is genuinely broader
		than its number of drivers and nations suggest.
	</li>
	<li>Anyone without an English Wikipedia article: not a plausible all-time great.</li>
</ul>

<h2>Where the data comes from</h2>
<p>
	The athletes are researched by Claude, unattended, from its own knowledge checked against
	Wikipedia and Wikidata. A second, independent pass verifies every file, and each sport is then
	calibrated as a set. Sport values are marked as sourced or estimated. Everything is open on
	<a href="https://github.com/msvens/top-athletes" rel="noopener">GitHub</a>; corrections are
	welcome as issues.
</p>
