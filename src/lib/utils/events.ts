/**
 * True when a click on a link asks the browser to do something other than follow it in
 * place: cmd/ctrl-click (new tab), shift-click (new window), alt-click (download), or any
 * button but the primary one. Handlers that intercept link clicks should bail out on these
 * and leave the event alone, so the browser's default still happens.
 */
export function isModifiedClick(event: MouseEvent): boolean {
	return (
		event.defaultPrevented ||
		event.button !== 0 ||
		event.metaKey ||
		event.ctrlKey ||
		event.shiftKey ||
		event.altKey
	);
}
