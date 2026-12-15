<!--
	English text of the privacy page. Prose with markup, so a component per language, like About.
-->
<script lang="ts">
	import Link from '$lib/components/ui/Link.svelte';
</script>

<h1 class="mb-6 text-2xl font-light text-neutral-900 sm:text-3xl dark:text-neutral-200">Privacy</h1>

<div class="space-y-4 text-neutral-600 dark:text-neutral-400">
	<p>
		You can read everything on Top Athletes without an account. You only sign in to send feedback,
		and this page says what that stores.
	</p>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">What we store</h2>
		<ul class="list-disc space-y-1 pl-5">
			<li>Your email address and name (from Google, or the email you signed in with).</li>
			<li>If you sign in with Google: your Google account ID, so we know it is you next time.</li>
			<li>The reports you send, and their status. Only you and the site's owner see them.</li>
			<li>
				Your votes on whether an athlete should rank higher or lower, with your reason. The reason
				is shown to signed-in visitors, <strong>without your name</strong>; the number of votes is
				only shown as a label such as "Debated".
			</li>
			<li>
				Your sessions: when you signed in, and the IP address and browser that did, to keep the
				account safe and to limit abuse.
			</li>
		</ul>
		<p class="mt-3">
			Nothing else. No tracking, no advertising, nothing is sold or shared. Sign-in codes are sent
			through Gmail.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">
			Signing in with Google
		</h2>
		<p>
			If you sign in with Google, Google shares your name, email address and Google account ID with
			us. We use them only to sign you in and to show your own account to you; we don't ask for
			anything else, and we never sell or share them. Top Athletes' use and transfer of information
			received from Google APIs adheres to the
			<Link href="https://developers.google.com/terms/api-services-user-data-policy">
				Google API Services User Data Policy
			</Link>, including the Limited Use requirements.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Why</h2>
		<p>
			To know who sent a report, to let you follow what happened to it, and to stop spam: every
			report belongs to an account, and an account that abuses the site can be blocked.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Removing it</h2>
		<p>
			On <Link href="/account">your account page</Link> you can delete your account. That deletes your
			email, name, sessions and every report and vote you sent, at once and for good. You can also withdraw
			a single vote there.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Questions</h2>
		<p>
			Open an <Link href="https://github.com/msvens/top-athletes/issues">issue on GitHub</Link>, or
			send them through the feedback page.
		</p>
	</div>
</div>
