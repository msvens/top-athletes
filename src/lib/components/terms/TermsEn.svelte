<!--
	English text of the terms of service. Prose with markup, so a component per language, like
	Privacy and About.
-->
<script lang="ts">
	import Link from '$lib/components/ui/Link.svelte';
</script>

<h1 class="mb-6 text-2xl font-light text-neutral-900 sm:text-3xl dark:text-neutral-200">
	Terms of service
</h1>

<div class="space-y-4 text-neutral-600 dark:text-neutral-400">
	<p>
		Top Athletes is a free, non-commercial hobby site. Reading it needs no account. These terms
		apply when you sign in to vote or send feedback.
	</p>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">The ranking</h2>
		<p>
			The ranking is an opinion, made by an open model from researched data. The data is checked
			against public sources but can contain mistakes, and nothing on the site is a statement of
			fact about any athlete. <Link href="/method">How it works</Link> explains the model.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Your account</h2>
		<p>
			You sign in with Google or with a code sent to your email. One account per person. You can
			delete your account, and everything you sent with it, at any time on
			<Link href="/account">your account page</Link>.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">What you write</h2>
		<ul class="list-disc space-y-1 pl-5">
			<li>
				Votes need a reason. Reasons are shown to signed-in visitors without your name; reports are
				only seen by you and the site's owner.
			</li>
			<li>
				Write about the athletes and the ranking: no insults, harassment, spam, advertising, or
				personal information about others.
			</li>
			<li>
				By sending a vote or a report you let the site show and use it as described here (for
				example to re-check an athlete). You can withdraw a vote or delete your account at any time.
			</li>
			<li>
				Votes and reports are input, never a lever: they don't change a score or a rank by
				themselves.
			</li>
		</ul>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Moderation</h2>
		<p>
			The owner may hide or delete anything that breaks these terms, and block or delete accounts
			that abuse the site, without notice. Limits on how much one account can send each day keep
			things fair.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">No warranty</h2>
		<p>
			The site is provided as is, without any warranty, and may change or stop at any time. To the
			extent the law allows, its owner is not liable for any loss from using it.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">
			Changes and contact
		</h2>
		<p>
			These terms may be updated; the version on this page applies. Questions: open an
			<Link href="https://github.com/msvens/top-athletes/issues">issue on GitHub</Link>, or use the
			<Link href="/feedback">feedback page</Link>. How your data is handled is described in the
			<Link href="/privacy">privacy policy</Link>.
		</p>
	</div>
</div>
