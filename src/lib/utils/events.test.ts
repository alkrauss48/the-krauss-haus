import { describe, expect, it } from 'vitest';
import { isModifiedClick } from './events';

function click(init: Partial<MouseEvent> = {}): MouseEvent {
	return {
		defaultPrevented: false,
		button: 0,
		metaKey: false,
		ctrlKey: false,
		shiftKey: false,
		altKey: false,
		...init
	} as MouseEvent;
}

describe('isModifiedClick', () => {
	it('is false for a plain primary click', () => {
		expect(isModifiedClick(click())).toBe(false);
	});

	it.each([
		['cmd', { metaKey: true }],
		['ctrl', { ctrlKey: true }],
		['shift', { shiftKey: true }],
		['alt', { altKey: true }],
		['middle button', { button: 1 }],
		['already handled', { defaultPrevented: true }]
	])('is true for a %s click', (_, init) => {
		expect(isModifiedClick(click(init))).toBe(true);
	});
});
