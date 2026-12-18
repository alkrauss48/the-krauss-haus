#!/usr/bin/env bash
#
# Converts, uploads and purges the site's illustrations. Cocktail and recipe images are kept
# apart at every step, keyed by "kind":
#
#   pngs/<kind>/*.png  ->  dist/<kind>/full/*.webp   ->  images/<kind>/full-webp/       (CDN)
#                      ->  dist/<kind>/thumb/*.webp  ->  images/<kind>/thumbnail-webp/  (CDN)
#
# Usage:
#   scripts/images.sh webp   [cocktails|recipes]   # PNG -> WebP, both sizes
#   scripts/images.sh upload [cocktails|recipes]   # dist -> CDN, then purge what was uploaded
#   scripts/images.sh purge  [cocktails|recipes]   # flush the CDN cache
#
# Leave the kind off to act on every kind that has files to act on.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
KINDS=(cocktails recipes)

BUCKET='s3://personal-k8s-main-space/thekrausshaus.com/images'
CDN_PREFIX='thekrausshaus.com/images'
SPACES_ENDPOINT='https://nyc3.digitaloceanspaces.com'
CDN_ID='89a05d25-4652-4ee2-a350-dee2ea51fe56'

# Shared cwebp flags; only the height and quality differ between the two sizes.
CWEBP_FLAGS='-m 6 -sharp_yuv -af -sns 80 -f 70 -pass 8 -alpha_filter best -alpha_q 70 -quiet'

cd "$ROOT"

fail() {
	echo "$1" >&2
	exit 1
}

kinds_for() {
	if [ -z "${1:-}" ]; then
		echo "${KINDS[@]}"
		return
	fi

	case "$1" in
		cocktail | cocktails) echo cocktails ;;
		recipe | recipes) echo recipes ;;
		*) fail "Unknown kind \"$1\". Use one of: ${KINDS[*]}." ;;
	esac
}

has_files() {
	compgen -G "$1" > /dev/null
}

webp() {
	# PNGs dropped straight into pngs/ predate the per-kind folders. Say so rather than skip them.
	if has_files 'pngs/*.png'; then
		echo 'Found PNGs at the top level of pngs/. Move each into pngs/cocktails/ or pngs/recipes/:' >&2
		ls pngs/*.png >&2
		exit 1
	fi

	local converted=0

	for kind in "$@"; do
		if ! has_files "pngs/$kind/*.png"; then
			continue
		fi

		mkdir -p "dist/$kind/full" "dist/$kind/thumb"
		echo "Converting pngs/$kind/ -> dist/$kind/"

		find "pngs/$kind" -maxdepth 1 -name '*.png' -print0 |
			xargs -0 -n 1 -P "$(getconf _NPROCESSORS_ONLN)" sh -c '
				name=$(basename "$1" .png)
				cwebp -q 50 -resize 0 640 '"$CWEBP_FLAGS"' "$1" -o "dist/$0/full/$name.webp"
				cwebp -q 55 -resize 0 160 '"$CWEBP_FLAGS"' "$1" -o "dist/$0/thumb/$name.webp"
			' "$kind"

		converted=1
	done

	if [ "$converted" -eq 0 ]; then
		fail 'No PNGs found. Put them in pngs/cocktails/ or pngs/recipes/.'
	fi
}

s3_cp() {
	aws s3 cp "$1" "$2" --recursive --exclude '*' --include '*.webp' --content-type image/webp \
		--acl public-read --endpoint-url "$SPACES_ENDPOINT" --profile spaces
}

# Flushes the CDN cache for each kind named.
purge_kinds() {
	local files=()

	for kind in "$@"; do
		files+=(--files "$CDN_PREFIX/$kind/full-webp/*" --files "$CDN_PREFIX/$kind/thumbnail-webp/*")
	done

	echo "Purging the CDN cache for: $*"
	doctl compute cdn flush "$CDN_ID" "${files[@]}"
}

upload() {
	local uploaded=()

	for kind in "$@"; do
		if ! has_files "dist/$kind/full/*.webp"; then
			continue
		fi

		echo "Uploading dist/$kind/ -> images/$kind/"
		s3_cp "dist/$kind/full/" "$BUCKET/$kind/full-webp/"
		s3_cp "dist/$kind/thumb/" "$BUCKET/$kind/thumbnail-webp/"
		uploaded+=("$kind")
	done

	if [ "${#uploaded[@]}" -eq 0 ]; then
		fail 'Nothing to upload. Run npm run images:webp first.'
	fi

	purge_kinds "${uploaded[@]}"
}

# Resolved here rather than inside each loop: a failure in `for x in $(...)` would not stop the script.
kinds="$(kinds_for "${2:-}")"

# shellcheck disable=SC2086 # $kinds is a space-separated word list on purpose.
case "${1:-}" in
	webp) webp $kinds ;;
	upload) upload $kinds ;;
	purge) purge_kinds $kinds ;;
	*) fail 'Usage: scripts/images.sh <webp|upload|purge> [cocktails|recipes]' ;;
esac
