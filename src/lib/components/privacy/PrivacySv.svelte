<!--
	Swedish text of the privacy page. Prose with markup, so a component per language, like About.
-->
<script lang="ts">
	import Link from '$lib/components/ui/Link.svelte';
</script>

<h1 class="mb-6 text-2xl font-light text-neutral-900 sm:text-3xl dark:text-neutral-200">
	Integritet
</h1>

<div class="space-y-4 text-neutral-600 dark:text-neutral-400">
	<p>
		Allt på Top Athletes går att läsa utan konto. Du loggar bara in för att skicka synpunkter, och
		den här sidan berättar vad det sparar.
	</p>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Vad vi sparar</h2>
		<ul class="list-disc space-y-1 pl-5">
			<li>Din e-postadress och ditt namn (från Google, eller e-posten du loggade in med).</li>
			<li>
				Om du loggar in med Google: ditt Google-konto-id, så att vi känner igen dig nästa gång.
			</li>
			<li>Rapporterna du skickar och deras status. Bara du och sidans ägare ser dem.</li>
			<li>
				Dina röster om att en idrottare borde rankas högre eller lägre, med din motivering.
				Motiveringen visas för inloggade besökare, <strong>utan ditt namn</strong>; antalet röster
				visas bara som en etikett som "Omdebatterad".
			</li>
			<li>
				Dina inloggningar: när du loggade in, och från vilken IP-adress och webbläsare, för att
				hålla kontot säkert och begränsa missbruk.
			</li>
		</ul>
		<p class="mt-3">
			Inget annat. Ingen spårning, ingen reklam, inget säljs eller delas. Inloggningskoder skickas
			via Gmail.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">
			Logga in med Google
		</h2>
		<p>
			Om du loggar in med Google delar Google ditt namn, din e-postadress och ditt Google-konto-id
			med oss. Vi använder dem bara för att logga in dig och visa ditt eget konto för dig; vi ber
			inte om något annat, och vi säljer eller delar dem aldrig. Top Athletes användning och
			överföring av information från Googles API:er följer
			<Link href="https://developers.google.com/terms/api-services-user-data-policy">
				Google API Services User Data Policy
			</Link>, inklusive kraven på begränsad användning (Limited Use).
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Varför</h2>
		<p>
			För att veta vem som skickade en rapport, låta dig följa vad som hände med den och stoppa
			spam: varje rapport hör till ett konto, och ett konto som missbrukar sidan kan stängas av.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Ta bort det</h2>
		<p>
			På <Link href="/account">din kontosida</Link> kan du radera ditt konto. Det raderar din e-post,
			ditt namn, dina inloggningar och alla rapporter och röster du har skickat, direkt och för gott.
			Du kan också ta tillbaka en enskild röst där.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Frågor</h2>
		<p>
			Skapa ett <Link href="https://github.com/msvens/top-athletes/issues">ärende på GitHub</Link>,
			eller skicka dem via sidan för synpunkter.
		</p>
	</div>
</div>
