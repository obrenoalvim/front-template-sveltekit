<script lang="ts">
	import { page } from '$app/state';
	import { locales, localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import * as m from '#lib/paraglide/messages.js';

	const localeLabels: Record<string, string> = { en: 'EN', pt: 'PT' };
</script>

<label class="flex items-center gap-1 text-sm">
	<span class="sr-only">{m.language_label()}</span>
	<select
		class="rounded-md border border-input bg-background px-2 py-1 text-sm"
		value={getLocale()}
		onchange={(e) => {
			const locale = e.currentTarget.value as (typeof locales)[number];
			window.location.href = localizeHref(page.url.pathname + page.url.search, { locale });
		}}
	>
		{#each locales as locale (locale)}
			<option value={locale}>{localeLabels[locale] ?? locale}</option>
		{/each}
	</select>
</label>
