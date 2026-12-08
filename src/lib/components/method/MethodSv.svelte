<script lang="ts">
	import { DEFAULT_SETTINGS as S } from '$lib/model/settings';

	let { sportsHref }: { sportsHref: string } = $props();

	const pct = (x: number) => `${Math.round(x * 100)} %`;
	const w = S.weights;
</script>

<h2>Idén</h2>
<p>
	För att jämföra en sprinter med en fotbollsspelare behövs två frågor. Hur långt över alla andra i
	sin egen idrott var idrottaren? Och hur svårt är det att dominera den idrotten: hur många utövar
	den, och i hur många länder? Rankningen multiplicerar de två.
</p>

<h2>Formeln</h2>
<p>
	Varje idrottare får ett <strong>dominanspoäng</strong> inom sin egen idrott. Det är bara toppen av skalan
	som verkligen räknas: poängen sträcks ut så att skillnaden mellan 97 och 90 blir mycket större än mellan
	77 och 70. Storhet handlar om de som sticker ut.
</p>
<p>
	Den poängen multipliceras sedan med <strong>idrottens räckvidd</strong>. Den bästa någonsin i den
	största globala idrotten behåller hela poängen; samma dominans i en liten, smal idrott behåller
	mindre, ned till ungefär hälften. Idrotten sätter ett tak; den ger inte alla sina idrottare samma
	bonus.
</p>
<pre>idrottare = stretch(dominans)       stretch(x) = 100 × ((x − 50) / 50)²
poäng     = idrottare × idrottens multiplikator</pre>
<p>Varje idrotts multiplikator finns på <a href={sportsHref}>idrottssidan</a>.</p>

<h2>Reglagen</h2>
<dl>
	<dt>Dominans (standardvikt {w.D})</dt>
	<dd>
		Hur långt över sina rivaler idrottaren var, alltid bedömt inom den egna idrotten och det egna
		könet. Den väger samman två poäng från idrottarens researchfil: <strong>topp</strong>, hur
		dominant idrottaren var när den var som bäst (titlar i förhållande till de chanser idrotten ger,
		marginal till rivalerna, inbördes möten), och <strong>uthållighet</strong>, hur länge den höll
		sig i toppen jämfört med en normal elitkarriär i idrotten (tio år är extraordinärt i gymnastik
		och vanligt i cricket).
	</dd>

	<dt>Topp eller uthållighet (standard {pct(S.peakBalance)} topp)</dt>
	<dd>
		Hur de två vägs samman. En lång karriär ska räknas, men inte lika mycket som att vara bäst: med
		standardvärdet väger LeBron James 20 säsonger i toppen precis tyngre än Michael Jordans högre
		topp. Dra mot topp så går Jordan förbi.
	</dd>

	<dt>Antal utövare (standardvikt {w.P})</dt>
	<dd>
		Hur många som utövar idrotten i världen, på en logaritmisk skala från 100 000 (0) till 250
		miljoner (100). Att bli bäst bland många är svårare än bland få.
	</dd>

	<dt>Global spridning (standardvikt {w.B})</dt>
	<dd>
		Hur många nationer som tävlar på VM, av omkring 200. En idrott som utövas på allvar överallt är
		svårare att dominera än en som utövas i en handfull länder.
	</dd>

	<dt>Pengar (standardvikt {w.E}: avstängd)</dt>
	<dd>
		Vad idrotten betalar sina bästa (ungefär den 50:e bäst betalda, aldrig idrottarens egna
		inkomster). Pengar lockar talang från andra idrotter, men knappast någon väljer idrott som barn
		efter prispengarna, så det är ett reglage att dra i snarare än en del av den publicerade
		rankningen.
	</dd>

	<dt>Kulturell betydelse (standardvikt {w.C}: avstängd)</dt>
	<dd>
		Hur långt utanför sin idrott idrottaren betydde något: Muhammad Ali, Jesse Owens. Avstängd som
		standard eftersom den mäter berömmelse snarare än idrottslig storhet.
	</dd>

	<dt>Epokjustering (av/på, standard {S.eraCorrection ? 'på' : 'av'})</dt>
	<dd>
		Före tv-eran betalade idrotterna ungefär lika, så pengar samlade inte talangen. Justeringen drar
		en gammal karriärs pengapoäng mot mitten av alla idrotter. Den påverkar bara pengar, så den gör
		ingenting så länge pengar är avstängt.
	</dd>

	<dt>Konkurrensdjup (av/på, standard {S.fieldDepth ? 'på' : 'av'})</dt>
	<dd>
		Räknar ned antal utövare och spridning för epoker med tunn konkurrens: få nationer, segregation,
		amatörregler, bojkotter. Avstängd som standard eftersom den motverkar epokjusteringen; slå på
		den för att vara strängare mot tidiga karriärer.
	</dd>

	<dt>Regionala idrotter (med)</dt>
	<dd>
		Idrotter som utövas på allvar i bara några länder (amerikansk fotboll, baseboll, cricket,
		ishockey) kan filtreras bort helt.
	</dd>
</dl>

<h2>500 idrottare på samma skala</h2>
<p>
	Poängen sätts efter en bedömningsmall med fasta referensidrottare i varje idrott (Bolt, Messi,
	Phelps …). Topp är knappt med flit: i varje idrott och kön kan högst två idrottare ha 97 eller
	mer, och bara en begränsad andel kan nå 90. I idrotter med många grenar eller viktklasser
	(friidrott, simning, boxning …) är andelen större, så den bästa någonsin i varje gren kan rankas
	högt. En karriär räknar bara åren på elitnivå, och allt längre än 25 år, eller som slutar efter 45
	års ålder, måste motiveras.
</p>
<p>
	Eftersom poängen är bedömningar räknas summor som visas lika som delad placering: de delar
	placering (T2, som på golftavlor), och ordningen mellan dem kommer från standardrankningen, aldrig
	från alfabetet.
</p>

<h2>Förval</h2>
<p>
	Förvalen ovanför reglagen är färdiga perspektiv: <em>Ren dominans</em> (bara hur långt över sina
	rivaler varje idrottare var), <em>Toppformen</em> (bara deras bästa år),
	<em>Djupast konkurrens</em>
	(konkurrensdjup på, så tidiga epoker med tunn konkurrens räknas lägre), <em>Största scenen</em>
	(mer vikt på idrotter som hela världen utövar), <em>Ikoner</em> (kulturell betydelse uppskruvad)
	och <em>Pengar och berömmelse</em> (pengar och kulturell betydelse på). Välj ett och justera därifrån.
	Ett reglage som verkar genom ett som är avstängt (konkurrensdjup när antal utövare och spridning är
	av, epokjusteringen när pengar är av) visar att det inte påverkar.
</p>

<h2>Vad som inte är med</h2>
<ul>
	<li>
		Paralympiska och anpassade idrotter: deras klassningssystem går inte att jämföra rättvist med
		öppen idrott.
	</li>
	<li>Idrottarnas egna inkomster: de mäter marknaden, inte idrottaren.</li>
	<li>
		Publik: hur många som tittar på eller följer en idrott. Ingen källa mäter det på samma sätt för
		alla idrotter. Globala siffror är rättighetsinnehavarnas egna ”kumulativa räckvidd” (alla som
		såg en minut), nationella tittarsiffror gäller ett land i taget, och ett publiktal skulle mest
		mäta befolkningen i Indien (cricket) och Kina (snooker, bordtennis). Mycket av det finns ändå i
		modellen: mediepengar följer tittarna, så pengareglaget speglar det, och spridning räknar
		nationer, inte människor. Golf har till exempel en måttlig publik, mest i USA och
		Storbritannien, men betalar sina toppspelare bra, vilket pengareglaget belönar. Motorsportens
		publik är verkligen bredare än antalet förare och nationer antyder.
	</li>
	<li>Den som saknar en engelsk Wikipedia-artikel: knappast en av tidernas största.</li>
</ul>

<h2>Var datan kommer ifrån</h2>
<p>
	Idrottarna researchas av Claude, utan manuell granskning, utifrån egen kunskap som kontrolleras
	mot Wikipedia och Wikidata. Ett andra, oberoende pass granskar varje fil, och varje idrott
	kalibreras sedan som en helhet. Idrotternas värden är märkta som källbelagda eller uppskattade.
	Allt är öppet på <a href="https://github.com/msvens/top-athletes" rel="noopener">GitHub</a>;
	rättelser tas gärna emot som issues.
</p>
