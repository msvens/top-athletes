<!--
	Swedish text of the terms of service. Prose with markup, so a component per language, like
	Privacy and About.
-->
<script lang="ts">
	import Link from '$lib/components/ui/Link.svelte';
</script>

<h1 class="mb-6 text-2xl font-light text-neutral-900 sm:text-3xl dark:text-neutral-200">
	Användarvillkor
</h1>

<div class="space-y-4 text-neutral-600 dark:text-neutral-400">
	<p>
		Top Athletes är en gratis hobbysajt utan kommersiellt syfte. Det behövs inget konto för att läsa
		den. Villkoren gäller när du loggar in för att rösta eller skicka synpunkter.
	</p>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Rankningen</h2>
		<p>
			Rankningen är en åsikt, gjord av en öppen modell utifrån researchade data. Uppgifterna
			kontrolleras mot offentliga källor men kan innehålla fel, och inget på sajten är ett
			faktapåstående om någon idrottare. <Link href="/method">Så fungerar det</Link> förklarar modellen.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Ditt konto</h2>
		<p>
			Du loggar in med Google eller med en kod som skickas till din e-post. Ett konto per person. Du
			kan när som helst radera ditt konto, och allt du skickat med det, på
			<Link href="/account">din kontosida</Link>.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Det du skriver</h2>
		<ul class="list-disc space-y-1 pl-5">
			<li>
				En röst kräver en motivering. Motiveringar visas för inloggade besökare utan ditt namn;
				rapporter ser bara du och sajtens ägare.
			</li>
			<li>
				Skriv om idrottarna och rankningen: inga förolämpningar, trakasserier, spam, reklam eller
				personuppgifter om andra.
			</li>
			<li>
				När du skickar en röst eller en rapport får sajten visa och använda den som beskrivs här
				(till exempel för att kontrollera en idrottare igen). Du kan när som helst ta tillbaka en
				röst eller radera ditt konto.
			</li>
			<li>
				Röster och rapporter är underlag, aldrig en spak: de ändrar inte i sig någon poäng eller
				placering.
			</li>
		</ul>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Moderering</h2>
		<p>
			Ägaren kan dölja eller radera sådant som bryter mot villkoren, och stänga av eller radera
			konton som missbrukar sajten, utan förvarning. Gränser för hur mycket ett konto kan skicka per
			dag håller det rättvist.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Inga garantier</h2>
		<p>
			Sajten tillhandahålls i befintligt skick, utan garantier, och kan ändras eller upphöra när som
			helst. I den mån lagen tillåter ansvarar ägaren inte för förluster som uppstår av att använda
			den.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">
			Ändringar och kontakt
		</h2>
		<p>
			Villkoren kan uppdateras; versionen på den här sidan gäller. Frågor: skapa ett
			<Link href="https://github.com/msvens/top-athletes/issues">ärende på GitHub</Link>, eller
			använd
			<Link href="/feedback">sidan för synpunkter</Link>. Hur dina uppgifter hanteras beskrivs i
			<Link href="/privacy">integritetspolicyn</Link>.
		</p>
	</div>
</div>
