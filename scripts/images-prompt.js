#!/usr/bin/env node
/**
 * Builds a ChatGPT image-generation prompt for a single cocktail or recipe.
 *
 * The prompt template is read from the "Image Generation" section of README.md (its "Cocktail
 * Prompt" or "Recipe Prompt" subsection), and the selected item's fully resolved data
 * (ingredients, tags, bartender, recipe category, etc.) is appended as JSON.
 *
 * Usage:
 *   npm run images:prompt                       # cocktails, interactive type-to-search picker
 *   npm run images:prompt -- mai-tai            # skip the picker by passing a slug/title
 *   npm run images:prompt:recipe                # the same, for recipes
 *   npm run images:prompt:recipe -- grenadine
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const README = path.join(ROOT, 'README.md');
const MAX_RESULTS = 10;

/** Everything the picker draws goes to stderr so stdout stays pipeable. */
const ui = (text) => process.stderr.write(text);

function fail(message) {
	ui(`\n${message}\n`);
	process.exit(1);
}

/**
 * Everything that differs between a cocktail prompt and a recipe prompt. Cocktails and recipes
 * keep separate templates, data folders and (see scripts/images.sh) image folders throughout.
 */
const KINDS = {
	cocktails: {
		noun: 'cocktail',
		dir: 'src/lib/data/cocktails',
		titleField: 'title',
		heading: 'Cocktail Prompt',
		dataHeading: 'Cocktail Data',
		example: 'mai-tai',
		load: loadCocktail
	},
	recipes: {
		noun: 'recipe',
		dir: 'src/lib/data/recipes',
		titleField: 'name',
		heading: 'Recipe Prompt',
		dataHeading: 'Recipe Data',
		example: 'grenadine',
		load: loadRecipe
	}
};

/**
 * Pulls the first fenced code block under the given "###" heading of the README's
 * "## Image Generation" section.
 */
function readPromptTemplate(heading) {
	const readme = fs.readFileSync(README, 'utf8');
	const section = readme.split(/^##\s+Image Generation\s*$/m)[1];

	if (!section) {
		fail('Could not find an "## Image Generation" section in README.md.');
	}

	const subsection = section.split(new RegExp(`^###\\s+${heading}\\s*$`, 'm'))[1];

	if (!subsection) {
		fail(`Could not find a "### ${heading}" heading in the README's "Image Generation" section.`);
	}

	const block = subsection.match(/^```[^\n]*\n([\s\S]*?)^```\s*$/m);

	if (!block) {
		fail(`Could not find a fenced prompt block under the README's "### ${heading}" heading.`);
	}

	return block[1].trim();
}

/**
 * Lists every data file of a kind with the title (or recipe name) declared inside it, for
 * searching and display.
 */
function readItems(kind) {
	const dir = path.join(ROOT, kind.dir);

	return fs
		.readdirSync(dir)
		.filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
		.map((file) => {
			const slug = file.replace(/\.ts$/, '');
			const contents = fs.readFileSync(path.join(dir, file), 'utf8');
			// Titles containing an apostrophe are written with double quotes, so match either.
			const title = contents.match(
				new RegExp(`^\\t${kind.titleField}: (?:'([^']*)'|"([^"]*)")`, 'm')
			);

			return {
				slug,
				file,
				title: title ? (title[1] ?? title[2]) : slug
			};
		})
		.sort((a, b) => a.title.localeCompare(b.title));
}

/**
 * Scores an item against a query: exact and prefix matches beat substrings, which beat
 * subsequence ("fuzzy") matches. Returns null when the query doesn't match at all.
 */
function score(query, item) {
	const needle = query.toLowerCase();
	const haystack = `${item.title} ${item.slug}`.toLowerCase();

	if (!needle) return 0;
	if (item.title.toLowerCase() === needle || item.slug === needle) return 0;

	const index = haystack.indexOf(needle);

	if (index === 0) return 1;
	if (index > 0) return 2 + index / 100;

	// Subsequence match, e.g. "mtai" -> "Mai Tai". Prefer matches that sit on word boundaries and
	// span less of the name.
	let cursor = 0;
	let start = -1;
	let boundaries = 0;

	for (const char of needle) {
		const at = haystack.indexOf(char, cursor);

		if (at === -1) return null;
		if (start === -1) start = at;
		if (at === 0 || /[\s-]/.test(haystack[at - 1])) boundaries += 1;

		cursor = at + 1;
	}

	return 100 - boundaries * 10 + (cursor - start) / 100;
}

function search(items, query) {
	return (
		items
			.map((item) => ({ item, rank: score(query, item) }))
			.filter((result) => result.rank !== null)
			// Equal ranks favor the shorter name, so "Mai Tai" beats "Aulani Tropical Mai Tai".
			.sort((a, b) => a.rank - b.rank || a.item.title.length - b.item.title.length)
			.map((result) => result.item)
	);
}

/**
 * Type-to-search picker. Resolves with the chosen item, or exits on ctrl-c / escape.
 */
function pick(kind, items) {
	if (!process.stdin.isTTY) {
		fail(`No TTY available. Pass a ${kind.noun} slug instead: ${command(kind)} -- ${kind.example}`);
	}

	return new Promise((resolve) => {
		let query = '';
		let selected = 0;
		let lines = 0;

		const render = () => {
			if (lines > 0) ui(`\x1b[${lines}A\x1b[0J`);

			const matches = search(items, query);
			const visible = matches.slice(0, MAX_RESULTS);
			const out = [
				`\x1b[1mSearch ${kind.noun}s\x1b[0m (↑/↓ to move, enter to select, esc to quit)`
			];

			out.push(`> ${query}`);

			if (visible.length === 0) {
				out.push('  \x1b[2mno matches\x1b[0m');
			}

			visible.forEach((item, index) => {
				const marker = index === selected ? '\x1b[36m❯\x1b[0m' : ' ';
				const title = index === selected ? `\x1b[36m${item.title}\x1b[0m` : item.title;

				out.push(`${marker} ${title} \x1b[2m(${item.slug})\x1b[0m`);
			});

			if (matches.length > visible.length) {
				out.push(`  \x1b[2m…and ${matches.length - visible.length} more\x1b[0m`);
			}

			lines = out.length;
			ui(`${out.join('\n')}\n`);

			return visible;
		};

		const stop = () => {
			process.stdin.setRawMode(false);
			process.stdin.pause();
			process.stdin.removeListener('keypress', onKeypress);
		};

		const onKeypress = (char, key) => {
			const visible = search(items, query).slice(0, MAX_RESULTS);

			if (key.name === 'return' || key.name === 'enter') {
				if (!visible[selected]) return;

				stop();
				render();

				return resolve(visible[selected]);
			}

			if ((key.ctrl && key.name === 'c') || key.name === 'escape') {
				stop();
				ui('\nCancelled.\n');

				return process.exit(130);
			}

			if (key.name === 'up') {
				selected = Math.max(0, selected - 1);
			} else if (key.name === 'down') {
				selected = Math.min(Math.max(visible.length - 1, 0), selected + 1);
			} else if (key.name === 'backspace') {
				query = query.slice(0, -1);
				selected = 0;
			} else if (char && !key.ctrl && !key.meta && char >= ' ') {
				query += char;
				selected = 0;
			} else {
				return;
			}

			render();
		};

		readline.emitKeypressEvents(process.stdin);
		process.stdin.setRawMode(true);
		process.stdin.resume();
		process.stdin.on('keypress', onKeypress);
		render();
	});
}

/** The npm script that builds prompts for a kind, for messages. */
function command(kind) {
	return kind.noun === 'recipe' ? 'npm run images:prompt:recipe' : 'npm run images:prompt';
}

/**
 * Loads modules through Vite so `$lib` imports, enums, and shared ingredient/tag objects all
 * resolve into plain objects.
 */
async function withVite(callback) {
	// Vite and its deps log straight to the console; keep that off stdout.
	const log = console.log;
	console.log = (...args) => console.error(...args);

	try {
		const { createServer } = await import('vite');
		const server = await createServer({
			root: ROOT,
			configFile: false,
			logLevel: 'silent',
			server: { middlewareMode: true, hmr: false },
			resolve: { alias: { $lib: path.join(ROOT, 'src/lib') } }
		});

		try {
			return await callback((id) => server.ssrLoadModule(id));
		} finally {
			await server.close();
		}
	} finally {
		console.log = log;
	}
}

/**
 * Drops the CDN paths of the image we're about to replace, which would only mislead an image
 * generator.
 */
function withoutImages(record) {
	const data = { ...record };

	delete data.imagePath;
	delete data.thumbnailImagePath;

	return data;
}

async function loadCocktail(item) {
	return withVite(async (load) => {
		const cocktail = (await load(`/src/lib/data/cocktails/${item.file}`)).default;

		if (!cocktail) return null;

		const data = withoutImages(cocktail);

		// Tags carry UI colors for their category; the label is all the illustrator needs.
		if (data.tags) data.tags = data.tags.map((tag) => tag.label);

		return data;
	});
}

/**
 * Recipes are loaded through the aggregator rather than their own file, so the prompt can say
 * which category (Syrups, Infusions, Other) the recipe sits in. That steers the choice of vessel.
 */
async function loadRecipe(item) {
	return withVite(async (load) => {
		const { recipesBySlug, RECIPE_CATEGORIES } = await load('/src/lib/data/all-recipes.ts');
		const recipe = recipesBySlug.get(item.slug);

		if (!recipe) return null;

		const category = RECIPE_CATEGORIES.find((c) => c.recipes.includes(recipe));

		return { ...withoutImages(recipe), category: category?.label ?? null };
	});
}

const args = process.argv.slice(2);
// The npm scripts pass the kind first. Anything else is the search, for cocktails.
const kind = KINDS[args[0]] ? KINDS[args.shift()] : KINDS.cocktails;
const items = readItems(kind);
const requested = args.join(' ').trim();
let item;

if (requested) {
	item = search(items, requested)[0];

	if (!item) fail(`No ${kind.noun} matched "${requested}".`);
} else {
	item = await pick(kind, items);
}

ui(`\nBuilding prompt for \x1b[1m${item.title}\x1b[0m…\n`);

const data = await kind.load(item);

if (!data) fail(`Could not load the ${kind.noun} in ${kind.dir}/${item.file}.`);

const prompt = `${readPromptTemplate(kind.heading)}

## ${kind.dataHeading}

\`\`\`json
${JSON.stringify(data, null, 2)}
\`\`\`
`;

process.stdout.write(prompt);

// When stdout is a terminal there's nothing downstream to pipe into, so copy it for them.
if (process.stdout.isTTY && spawnSync('pbcopy', { input: prompt }).status === 0) {
	ui('\n\x1b[32mCopied to clipboard.\x1b[0m Paste it into ChatGPT.\n');
} else {
	ui('\nDone.\n');
}
