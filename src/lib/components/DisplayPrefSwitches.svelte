<script lang="ts">
	import { displayPrefs, DISPLAY_PREF_OPTIONS } from '$lib/stores/displayPrefs';

	// Rendered in both the desktop popover and the mobile menu, so the hint ids can't be fixed.
	const uid = $props.id();
</script>

<ul>
	{#each DISPLAY_PREF_OPTIONS as option (option.pref)}
		{@const on = $displayPrefs[option.pref]}
		{@const hintId = `${uid}-${option.pref}`}
		<li>
			<button
				type="button"
				role="switch"
				aria-checked={on}
				aria-label={option.label}
				aria-describedby={hintId}
				onclick={() => displayPrefs.set(option.pref, !on)}
				class="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-gray-50"
			>
				<span class="flex-1">
					<span class="block text-sm font-medium text-gray-700">{option.label}</span>
					<span id={hintId} class="block text-xs text-gray-400">{option.hint}</span>
				</span>
				<span
					class="relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors {on
						? 'bg-amber-500'
						: 'bg-gray-200'}"
					aria-hidden="true"
				>
					<span
						class="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform {on
							? 'translate-x-4'
							: ''}"
					></span>
				</span>
			</button>
		</li>
	{/each}
</ul>
