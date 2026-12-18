<script lang="ts">
	import type { Cocktail } from '$lib/types/cocktails';
	import { showAlcohol, showVolume } from '$lib/stores/displayPrefs';
	import {
		formatAbv,
		formatShots,
		formatVolume,
		getCocktailStrength,
		SHOT_ABV,
		SHOT_OZ
	} from '$lib/utils/strength';

	let { cocktail, compact = false }: { cocktail: Cocktail; compact?: boolean } = $props();

	const strength = $derived(getCocktailStrength(cocktail));
	const measurable = $derived(strength.abv !== null);
	const nonAlcoholic = $derived(strength.alcoholOz === 0 && strength.unknownAbv.length === 0);
	// A topper poured to taste isn't in the volume, so the volume is a floor and the ABV a ceiling.
	const topped = $derived(strength.unmeasuredToppers.length > 0);
	const visible = $derived(measurable && ($showAlcohol || $showVolume));

	function list(names: string[]): string {
		const lower = names.map((name) => name.toLowerCase());
		return lower.length < 2
			? lower.join('')
			: `${lower.slice(0, -1).join(', ')} and ${lower[lower.length - 1]}`;
	}
</script>

{#if visible && compact}
	<p class="text-xs mt-2 flex flex-wrap gap-x-2">
		{#if $showAlcohol}
			{#if nonAlcoholic}
				<span class="text-sky-700">Non-alcoholic</span>
			{:else}
				<span class="text-rose-700">{topped ? '≤' : ''}{formatAbv(strength.abv!)}</span>
				<span class="text-rose-700">{formatShots(strength.shots)}</span>
			{/if}
		{/if}
		{#if $showVolume}
			<span class="text-sky-700">
				{formatVolume(strength.volumeOz)}{topped ? '+' : ''}{cocktail.servings ? ' / serving' : ''}
			</span>
		{/if}
	</p>
{:else if visible}
	<div class="mt-4">
		<dl class="flex flex-wrap gap-x-8 gap-y-3">
			{#if $showAlcohol}
				{#if nonAlcoholic}
					<div>
						<dt class="text-xs uppercase tracking-wide text-gray-500">Alcohol</dt>
						<dd class="text-sm font-medium text-sky-700">Non-alcoholic</dd>
					</div>
				{:else}
					<div>
						<dt class="text-xs uppercase tracking-wide text-gray-500">Strength</dt>
						<dd class="text-sm font-medium text-rose-700">
							{topped ? 'Up to ' : ''}{formatAbv(strength.abv!)}
						</dd>
					</div>
					<div>
						<dt class="text-xs uppercase tracking-wide text-gray-500">
							Shots <span class="ml-1 normal-case tracking-normal"
								>({SHOT_OZ}oz at {SHOT_ABV}%)</span
							>
						</dt>
						<dd class="text-sm font-medium text-rose-700">
							{formatShots(strength.shots)}{cocktail.servings ? ' per serving' : ''}
						</dd>
					</div>
				{/if}
			{/if}
			{#if $showVolume}
				<div>
					<dt class="text-xs uppercase tracking-wide text-gray-500">Volume</dt>
					<dd class="text-sm font-medium text-sky-700">
						{formatVolume(strength.volumeOz)}{topped ? ' + topper' : ''}{cocktail.servings
							? ' per serving'
							: ''}
					</dd>
				</div>
			{/if}
		</dl>
		<!-- A set volume is the house's own figure, so there's no estimate to explain. -->
		{#if !strength.volumeSet || strength.unknownAbv.length > 0}
			<p class="mt-2 text-xs text-gray-500 leading-relaxed">
				{#if !strength.volumeSet}
					Estimated.
					{#if strength.waterOz > 0}
						Counts about {formatVolume(strength.waterOz)} of melted ice{strength.topperOz > 0 ||
						topped
							? ', with the bubbly part left undiluted'
							: ''}.
					{:else if cocktail.method}
						No melted ice counted.
					{/if}
				{/if}
				{#if topped}
					Leaves out the {list(strength.unmeasuredToppers)}, poured to taste, which makes it bigger
					and weaker.
				{/if}
				{#if strength.unknownAbv.length > 0}
					Leaves the {list(strength.unknownAbv)} out of the alcohol, as we don't know its ABV.
				{/if}
			</p>
		{/if}
	</div>
{/if}
