<!--
	The not-found page, prerendered to /404/index.html. nginx serves it for unknown paths with
	`error_page 404 /404/index.html;` (see README). Both languages, since the path can't tell
	us which one the visitor wanted.
-->
<svelte:head>
	<title>Not found · Top Athletes</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="mx-auto max-w-md p-8 text-center">
	<h1 class="text-2xl font-bold">404</h1>
	<p class="mt-3">This page doesn't exist. · Sidan finns inte.</p>
	<p class="mt-4">
		<a class="underline" href="/en/">To the ranking</a> ·
		<a class="underline" href="/sv/">Till rankningen</a>
	</p>
</main>
