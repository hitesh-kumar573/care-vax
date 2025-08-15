//@ts-nocheck
import { writable } from 'svelte/store';

export const theme = writable('dark');

// Only run this on the client
if (typeof window !== 'undefined') {
	const saved = localStorage.getItem('theme') || 'dark';
	theme.set(saved);

	theme.subscribe((value) => {
		localStorage.setItem('theme', value);

		if (value === 'dark') {
			document.documentElement.classList.add('dark');
		} else {
			document.documentElement.classList.remove('dark');
		}
	});
}
