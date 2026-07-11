<script lang="ts">
	import { toggleMode, mode } from 'mode-watcher';
	import { Button } from '$lib/components/ui';
</script>

<Button variant="ghost" size="sm" onclick={toggleMode} aria-label="Toggle theme">
	{mode.current === 'dark' ? '🌙' : '☀️'}
</Button>
