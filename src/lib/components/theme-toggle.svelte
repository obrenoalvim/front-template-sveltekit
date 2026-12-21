<script lang="ts">
	import { toggleMode, mode } from 'mode-watcher';
	import * as m from '#lib/paraglide/messages.js';
	import { Button } from '#lib/components/ui/index.ts';
</script>

<Button variant="ghost" size="sm" onclick={toggleMode} aria-label={m.theme_toggle()}>
	{mode.current === 'dark' ? '🌙' : '☀️'}
</Button>
