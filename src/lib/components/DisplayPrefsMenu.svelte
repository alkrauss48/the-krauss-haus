<script lang="ts">
	import { fly } from 'svelte/transition';
	import { anyDisplayPrefOn } from '$lib/stores/displayPrefs';
	import DisplayPrefSwitches from '$lib/components/DisplayPrefSwitches.svelte';

	let {
		open = $bindable(false),
		onopen
	}: {
		open?: boolean;
		/** Lets the nav put away whatever else it has open. */
		onopen?: () => void;
	} = $props();

	let root: HTMLElement;
	let trigger: HTMLButtonElement;

	function toggle() {
		open = !open;
		if (open) onopen?.();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) {
			open = false;
			trigger.focus();
		}
	}

	function handlePointerdown(event: PointerEvent) {
		if (open && !root.contains(event.target as Node)) open = false;
	}
</script>

<svelte:window onkeydown={handleKeydown} onpointerdown={handlePointerdown} />

<!--
	Desktop only: a fourth round button crowds the phone header, so there the switches live at the
	bottom of the mobile menu instead.
-->
<div bind:this={root} class="relative hidden md:block">
	<button
		bind:this={trigger}
		type="button"
		onclick={toggle}
		aria-label="Display options"
		title="Display options"
		aria-expanded={open}
		aria-controls={open ? 'display-prefs-menu' : undefined}
		class="relative cursor-pointer p-2 rounded-full bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all border border-gray-200/60 hover:bg-white {open
			? 'text-amber-600'
			: 'text-gray-500 hover:text-amber-600'}"
	>
		<svg
			class="h-5 w-5"
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
			stroke="currentColor"
			stroke-width="2"
			aria-hidden="true"
		>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"
			/>
		</svg>
		<!-- So a guest who switched something on can find the way back to switch it off. -->
		{#if $anyDisplayPrefOn}
			<span
				class="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white"
				aria-hidden="true"
			></span>
		{/if}
	</button>

	{#if open}
		<div
			id="display-prefs-menu"
			role="group"
			aria-labelledby="display-prefs-heading"
			class="absolute right-0 top-full mt-2 w-72 rounded-xl border border-gray-200 bg-white p-2 shadow-lg"
			transition:fly={{ y: -4, duration: 150 }}
		>
			<p
				id="display-prefs-heading"
				class="px-3 pt-1 pb-1 text-xs font-semibold uppercase tracking-wider text-gray-400"
			>
				Show on drinks
			</p>
			<DisplayPrefSwitches />
		</div>
	{/if}
</div>
