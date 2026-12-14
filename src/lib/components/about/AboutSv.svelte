<!--
	Svensk text för Om-sidan. Prosa med markup, så en komponent per språk i stället för
	översättningsnycklar (som i msvens/chess); routen väljer efter aktuellt språk.
-->
<script lang="ts">
	import Link from '$lib/components/ui/Link.svelte';
</script>

<h1 class="mb-6 text-2xl font-light text-neutral-900 sm:text-3xl dark:text-neutral-200">
	Om Top Athletes
</h1>

<div class="space-y-4 text-neutral-600 dark:text-neutral-400">
	<p>
		Vem är tidernas största idrottare? Listor som svarar på det brukar dölja hur de har resonerat.
		Top Athletes försöker göra tvärtom: en öppen modell där varje faktor syns, och där du själv kan
		ändra vikterna och se hur rankningen rör sig.
	</p>
	<p>
		Modellen ställer två frågor. Hur långt över sina rivaler var idrottaren i sin egen idrott? Och
		hur svårt är det att dominera den idrotten: hur många utövar den, och i hur många länder?
		<Link href="/method">Så fungerar rankningen</Link> förklarar varje reglage och dess standardvärde.
	</p>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">
			Hur datan tas fram
		</h2>
		<p>
			De 500 idrottarna researchas av Claude, Anthropics AI-modell, utan manuell granskning: den
			skriver varje idrottare utifrån egen kunskap, kontrollerad mot Wikipedia och Wikidata. Ett
			andra, oberoende pass granskar varje fil, och varje idrott kalibreras sedan som en helhet.
			Idrotternas siffror (utövare, nationer, pengar) kommer från förbund och undersökningar och är
			märkta som källbelagda eller uppskattade på varje idrotts sida.
		</p>
		<p class="mt-3">
			Det betyder att fel kan förekomma. Hittar du ett, berätta gärna på
			<Link href="/feedback">sidan för synpunkter</Link> (du behöver logga in), eller rapportera det som
			ett <Link href="https://github.com/msvens/top-athletes/issues">issue på GitHub</Link>.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Foton</h2>
		<p>
			Alla foton kommer från <Link href="https://commons.wikimedia.org">Wikimedia Commons</Link> och används
			under sina fria licenser; beskurna versioner behåller originallicensen. Alla fotografer och licenser
			finns på sidan <Link href="/credits">bildkällor</Link>.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Tack, Wikimedia</h2>
		<p>
			Sajten hade inte funnits utan de frivilliga bakom
			<Link href="https://www.wikipedia.org">Wikipedia</Link>,
			<Link href="https://www.wikidata.org">Wikidata</Link> och
			<Link href="https://commons.wikimedia.org">Wikimedia Commons</Link>, och
			<Link href="https://wikimediafoundation.org">Wikimedia Foundation</Link> som håller dem igång. Wikidata
			ger varje idrottare en identitet och grundfakta: födelse, nationalitet, karriär. Wikipedia, på många
			språk, är där varje påstående om en idrottares titlar och rekord kontrolleras innan det hamnar på
			sajten. Och varje foto här är verk av en fotograf eller ett arkiv som valt att dela det fritt på
			Commons.
		</p>
		<p class="mt-3">
			Om du har nytta av Top Athletes, överväg gärna att
			<Link href="https://donate.wikimedia.org">stödja Wikimedia</Link>.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Vem står bakom</h2>
		<p>
			Top Athletes byggs och underhålls av Martin Svensson. Du hittar mig på
			<Link href="https://linkedin.com/in/msvens">LinkedIn</Link>.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Teknik</h2>
		<p class="mb-3">
			Sidan och dess data är öppen källkod:
			<Link href="https://github.com/msvens/top-athletes">msvens/top-athletes</Link>. Den är byggd
			med:
		</p>
		<ul class="ml-2 list-inside list-disc space-y-2">
			<li>
				<Link href="https://svelte.dev/docs/kit">SvelteKit</Link>, som en statisk sida som renderas
				i webbläsaren
			</li>
			<li><Link href="https://svelte.dev">Svelte 5</Link></li>
			<li><Link href="https://www.typescriptlang.org">TypeScript</Link></li>
			<li><Link href="https://tailwindcss.com">Tailwind CSS v4</Link></li>
			<li><Link href="https://heroicons.com">Heroicons</Link></li>
			<li>
				<Link href="https://claude.com/product/claude-code">Claude Code</Link> — researchflödet bakom
				datan
			</li>
			<li><Link href="https://vitest.dev">Vitest</Link> — testerna</li>
		</ul>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Andra projekt</h2>
		<ul class="ml-2 list-inside list-disc space-y-2">
			<li>
				<Link href="https://chess.msvens.com">msvens chess</Link> — svenska schackresultat och spelare
			</li>
			<li><Link href="https://www.mellowtech.org">Mellowtech Photos</Link> — min fotoblogg</li>
			<li><Link href="https://resume.msvens.com">Resume</Link> — mitt fullständiga CV</li>
		</ul>
	</div>
</div>
