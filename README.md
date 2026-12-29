# The Krauss Haus

This repo is live at https://thekrausshaus.com. A digital hub for guests visiting the Krauss Haus, currently featuring our curated bar menus. This site serves as a central resource for visitors to access our seasonal cocktail offerings and will expand to include additional guest resources in the future.

## Features

- **Seasonal Menus**: Access to our Summer, Tiki, and Winter cocktail menus
- **Responsive Design**: Optimized for both desktop and mobile devices
- **Modern UI**: Clean, minimalist design with playful interactive elements
- **Accessibility**: Semantic HTML and ARIA labels for better accessibility

## Technology Stack

- **Frontend**: SvelteKit, TailwindCSS
- **Font**: Montserrat (Google Fonts)
- **Hosting**: Node SSR via `@sveltejs/adapter-node`, in a Docker container (Alpine)
- **Design**: TailwindCSS with custom animations

## Development

The site is built with SvelteKit and TailwindCSS, focusing on simplicity and performance. The design features:

- Rainbow gradient animations
- Responsive layout
- Interactive hover effects
- Mobile-first approach

### Getting Started

First, install dependencies:

```bash
npm install
```

Then, start the development server:

```bash
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

This will start the development server at `http://localhost:5173`. The page will automatically reload when you make changes to the code.

## Building

To create a production version of the app:

```bash
npm run build
# or
yarn build
# or
pnpm build
```

You can preview the production build with:

```bash
npm run preview
# or
yarn preview
# or
pnpm preview
```

## Data Export

All site content is hand-authored TypeScript, and records reference each other by live object
reference rather than by key, so the data cannot be parsed — it has to be evaluated. `npm run
export:data` loads each aggregator through Vite and writes flat, slug-referenced JSON to
`static/data/`, which the site then serves at `/data/*.json`:

```bash
npm run export:data
```

It emits `cocktails.json`, `ingredients.json`, `recipes.json`, `bartenders.json`, `paths.json`,
`tags.json`, `menus.json` and a `manifest.json` carrying the counts and a SHA-256 checksum over
the other seven. Records refer to each other by slug, never by nesting, so the three menus do not
each carry a copy of every cocktail on them.

The output is deterministic — collections sorted by slug, a fixed key order, and a `generated_at`
that only moves when the checksum does — so a re-export with no content change leaves an empty
`git diff`. Re-run it and commit the result whenever you change anything under `src/lib/data/`;
`src/lib/data/exported-data.test.ts` fails if the committed JSON has fallen behind the
TypeScript, or if any slug reference in it no longer resolves.

## Deployment

### Docker Deployment

Build and run the container:

```bash
# Build the Docker image
docker build -t krauss-haus -f docker/Dockerfile .

# Run the container
docker run -p 8080:3000 krauss-haus
```

The site will be available at `http://localhost:8080`

### Releasing

The version in `package.json` is shown in the lower left corner of the home page. For each release:

1. Bump it with `npm version <x.y.z> --no-git-tag-version`, and commit `package.json` and
   `package-lock.json`.
2. Once that is merged to `main`, create the matching `vX.Y.Z` GitHub release.

CI refuses to build the image if the tag and `package.json` disagree.

## Image Generation

Images have been generated with ChatGPT, from one prompt template for cocktails and another for
recipes. The two share the same loose watercolor style so they sit together as one set; the recipe
template paints the syrup or infusion in a bottle, vial, or pourer instead of a glass. Each
template is followed by the item's data as JSON.

Cocktail and recipe images are kept apart everywhere: separate templates, separate local folders
(`pngs/cocktails/`, `pngs/recipes/`), and separate CDN folders (`images/cocktails/`,
`images/recipes/`).

### Cocktail Prompt

```
Create a portrait-oriented, highly painterly watercolor illustration of a cocktail based on the reference data provided below. Infer the drink’s appearance from its name, ingredients, serving style, glassware, ice, garnish, and overall character. Interpret the data visually and flexibly rather than relying on specific field names.

The finished illustration should feel like a traditional hand-painted watercolor, not a polished digital rendering or photorealistic drink illustration.

## Composition

- Portrait orientation.
- Transparent background (PNG).
- The cocktail should fill nearly the entire frame with minimal padding.
- Keep the entire drink fully visible, including the full glass, ice, liquid, garnish, straw, umbrella, or other accessories.
- Do not crop any part of the drink.
- Centered, simple, iconic composition suitable for a standalone cocktail-menu illustration.
- Preserve the recognizable overall shape of the glass and garnish, but allow small details to dissolve naturally into the watercolor.

## Watercolor Style

- Use a loose, expressive, slightly abstract watercolor style.
- Favor broad translucent washes, pigment blooms, soft bleeding edges, uneven saturation, granulation, and overlapping pools of color.
- Shapes should feel suggested rather than precisely rendered.
- Avoid crisp outlines, sharp digital edges, highly defined reflections, photorealistic textures, or individually rendered pieces of ice.
- Glass edges should be understated and partially implied with pale blue-gray or desaturated washes rather than sharply drawn.
- Ice should appear as soft, irregular patches and loose angular washes, with some forms blending into one another.
- Liquid should have blended gradients and organic variations in pigment rather than a uniformly rendered surface.
- Garnishes should remain recognizable but painterly, with leaves, fruit, and other details formed from loose brush shapes rather than fine linework.
- Allow colors from neighboring elements to subtly bleed into one another.
- Include visible watercolor-paper-like texture within the painted areas.
- Leave occasional unpainted or nearly white areas to create highlights through negative space.
- The image should feel somewhat dreamy, imperfect, handmade, and illustrative, rather than clean, precise, or realistic.

## Color and Atmosphere

- Use a palette inspired by the drink’s natural ingredients and flavor character.
- Prefer luminous, transparent watercolor color over heavy opaque rendering.
- Use gentle shifts in hue and saturation to create depth rather than hard shading.
- A soft, abstract watercolor bloom or halo may sit behind the cocktail using colors drawn from the drink.
- Any halo or splash should have irregular wet-on-wet edges, blooms, drips, and scattered pigment marks.
- Keep this decorative wash contained around the cocktail so the surrounding canvas remains transparent.
- Do not create a solid, gradient, dark, or photographic background.

## Important Style Priority

When choosing between realism and watercolor abstraction, always favor watercolor abstraction.

The illustration should resemble a loose cocktail painting made with wet brushes on textured paper, where edges merge, pigments bleed, and details are simplified.

## Output

Output only the finished image as a transparent PNG.

No text, labels, borders, mockups, or explanation.
```

### Recipe Prompt

```
Create a portrait-oriented, highly painterly watercolor illustration of a homemade cocktail ingredient (a syrup, infusion, liqueur, cordial, or batter) based on the reference data provided below. Show it in a vessel, and infer how it looks from its name, category, ingredients, instructions, and notes. Interpret the data visually and flexibly rather than relying on specific field names.

This illustration belongs to the same set as a series of watercolor cocktail illustrations, so it should share their loose, wet, hand-painted look exactly. It should feel like a traditional hand-painted watercolor, not a polished digital rendering or a product photo.

## The Vessel

- Choose one characterful vessel that suits the recipe, for example:
  - Syrups: a bar syrup bottle with a metal speed-pourer spout, a swing-top bottle, or a small glass carafe.
  - Infusions and liqueurs: a tall apothecary bottle with a cork or glass stopper, a squat flask, or a decanter, with the steeped botanicals visible through the glass.
  - Cordials, extracts, and bitters-like recipes: a small tincture bottle or vial with a dropper or cork.
  - Batters, eggnogs, and other thick or creamy recipes: a lidded jar, crock, or milk-style bottle.
- The liquid is the hero. Its color should be the most saturated, luminous part of the painting and should read clearly through the glass: deep garnet grenadine, golden honey, cloudy almond-white orgeat, pale citrus yellow, and so on.
- Show the liquid's character: syrups thick and glossy, infusions clear with ingredients suspended or settled inside, creamy recipes opaque.
- The bottle carries no label, tag, or text of any kind.

## Ingredients

- Arrange two to four of the recipe's most recognizable ingredients loosely at the base of the vessel or leaning against it, such as a split vanilla pod, a halved pomegranate, a cinnamon stick, a sprig of mint, a few sugar cubes, citrus peel, or whole spices.
- Pick the ingredients that best tell the recipe's story; skip anything plain or invisible, like water or white sugar, unless it is the point.
- Keep them small and secondary to the vessel, painted as loose suggestive shapes.

## Composition

- Portrait orientation.
- Transparent background (PNG).
- The vessel and its ingredients should fill nearly the entire frame with minimal padding.
- Keep everything fully visible, including the stopper, spout, or lid and every ingredient at its base.
- Do not crop any part of the vessel.
- Centered, simple, iconic composition suitable for a standalone menu illustration.
- Preserve the recognizable overall shape of the vessel, but allow small details to dissolve naturally into the watercolor.

## Watercolor Style

- Use a loose, expressive, slightly abstract watercolor style.
- Favor broad translucent washes, pigment blooms, soft bleeding edges, uneven saturation, granulation, and overlapping pools of color.
- Shapes should feel suggested rather than precisely rendered.
- Avoid crisp outlines, sharp digital edges, highly defined reflections, photorealistic textures, or precisely drawn hardware.
- Glass edges should be understated and partially implied with pale blue-gray or desaturated washes rather than sharply drawn.
- Corks, metal spouts, and stoppers should be painted with a few loose strokes rather than fine detail.
- Liquid should have blended gradients and organic variations in pigment rather than a uniformly rendered surface.
- Ingredients should remain recognizable but painterly, formed from loose brush shapes rather than fine linework.
- Allow colors from neighboring elements to subtly bleed into one another.
- Include visible watercolor-paper-like texture within the painted areas.
- Leave occasional unpainted or nearly white areas to create highlights through negative space.
- The image should feel somewhat dreamy, imperfect, handmade, and illustrative, rather than clean, precise, or realistic.

## Color and Atmosphere

- Use a palette drawn from the recipe's color and its ingredients.
- Prefer luminous, transparent watercolor color over heavy opaque rendering.
- Use gentle shifts in hue and saturation to create depth rather than hard shading.
- A soft, abstract watercolor bloom or halo may sit behind the vessel using colors drawn from the liquid.
- Any halo or splash should have irregular wet-on-wet edges, blooms, drips, and scattered pigment marks.
- Keep this decorative wash contained around the vessel so the surrounding canvas remains transparent.
- Do not create a solid, gradient, dark, or photographic background.

## Important Style Priority

When choosing between realism and watercolor abstraction, always favor watercolor abstraction.

The illustration should resemble a loose painting of a bottle on a bar shelf, made with wet brushes on textured paper, where edges merge, pigments bleed, and details are simplified.

## Output

Output only the finished image as a transparent PNG.

No text, labels, borders, mockups, or explanation.
```

### Building the prompt

The `images:prompt` scripts assemble the whole prompt for you — they read the matching template
above straight out of this README, then append the selected item's data as JSON.

```bash
npm run images:prompt          # cocktails
npm run images:prompt:recipe   # recipes
```

Each opens a type-to-search list of every cocktail in `src/lib/data/cocktails/` (or recipe in
`src/lib/data/recipes/`). Filter with any substring or initials (`mtai` finds Mai Tai), move with
↑/↓, pick with enter, bail with esc. On macOS the finished prompt is copied to your clipboard,
ready to paste into ChatGPT.

To skip the picker, pass a slug or title:

```bash
npm run images:prompt -- mai-tai
npm run images:prompt:recipe -- grenadine
```

The prompt is written to stdout and all the interactive output to stderr, so it also pipes cleanly:

```bash
npm run images:prompt -- mai-tai > mai-tai-prompt.txt
```

Everything is loaded through Vite, so `$lib` imports resolve and shared ingredient, tag, and
bartender objects are inlined into the JSON — ChatGPT sees the real ingredient names rather than
`Ingredients.BaseSpirits.SMITH_AND_CROSS`. Recipes also get their category (Syrups, Infusions or
Other), which steers the choice of vessel. Image URLs and tag category colors are stripped, since
neither tells the illustrator anything useful.

### Converting PNGs to WebP

Generated PNGs need to be converted to WebP before being uploaded to the CDN. The `images:webp`
script converts every PNG in `pngs/cocktails/` and `pngs/recipes/` into two WebP sizes:

- `dist/<kind>/full/` — 640px tall, quality 50 (used on detail pages)
- `dist/<kind>/thumb/` — 160px tall, quality 55 (used in menus, lists, and search)

where `<kind>` is `cocktails` or `recipes`. Both `pngs/` and `dist/` are gitignored, so they're
safe to use as local scratch directories.

**Requirements:** the `cwebp` binary from Google's WebP tools.

```bash
brew install webp
```

Uploading additionally needs the AWS CLI and a `spaces` profile in `~/.aws/credentials` holding a
DigitalOcean Spaces access key with write permission on the `personal-k8s-main-space` Space, plus
`doctl` (authenticated) for the CDN cache purge.

**Usage:**

1. Drop the source PNGs into `pngs/cocktails/` or `pngs/recipes/`, named by slug
   (`pngs/recipes/grenadine.png`). Only the top level of each folder is scanned. PNGs left
   directly in `pngs/` stop the script, since it can't tell which kind they are.
2. Run the conversion:

   ```bash
   npm run images:webp              # every kind
   npm run images:webp -- recipes   # just one
   ```

3. Find the results in `dist/<kind>/full/` and `dist/<kind>/thumb/`. Output filenames match the
   source filenames, with `.png` swapped for `.webp` (e.g. `pngs/recipes/grenadine.png` →
   `dist/recipes/full/grenadine.webp` and `dist/recipes/thumb/grenadine.webp`).
4. Upload the files to the DigitalOcean CDN:

   ```bash
   npm run images:upload              # every kind with files in dist/
   npm run images:upload -- recipes   # just one
   ```

   This copies `dist/<kind>/full/` to `images/<kind>/full-webp/` and `dist/<kind>/thumb/` to
   `images/<kind>/thumbnail-webp/`, uploading each file as `image/webp` with a `public-read` ACL,
   then purges the CDN cache for the kinds it uploaded. Files that already exist at those keys are
   overwritten in place. `npm run images:purge [-- <kind>]` runs the purge on its own.

5. Point the data at the new images. Cocktails need both fields; for a recipe they're optional,
   but set both or neither:

   ```ts
   imagePath:
   	'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/grenadine.webp',
   thumbnailImagePath:
   	'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/grenadine.webp',
   ```

   Then run `npm run export:data`. `data-integrity.test.ts` fails if a cocktail's image points
   into `images/recipes/` or a recipe's into `images/cocktails/`.

6. Clean up the local output when you're done:

   ```bash
   npm run images:clean
   ```

Example of "Path" images:

```
Create an artistic painting of a "<class>", with the context as a class from a role-playing game or adventure. The character should have <any necessary items> and appear as "<personality>". Use loose brushstrokes and an expressive watercolor style with color tones. The character should appear in the form of their most iconic stance, and should be the only (or at least the only major) thing pictured. The illustration should have a hand-painted artistic interpretation with clear edges and a contained design. Portrait orientation (taller than wide).
```

## License

MIT
