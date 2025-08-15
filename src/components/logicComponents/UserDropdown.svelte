<script>
	//@ts-nocheck
	import { goto } from '$app/navigation';
	import { onMount, onDestroy } from 'svelte';
	import { user } from '$lib/stores/ChatStores';
	import { onClickOutside } from '$lib/stores/onClickOutside';

	// export let showDropdown;
	let showDropdown = false;
	let dropdownRef;
	let dropdownAction;

	function toggleDropdown(event) {
		event.stopPropagation(); // prevent from being counted as outside click
		showDropdown = !showDropdown;

		if (showDropdown) {
			// Attach outside click handler
			dropdownAction = onClickOutside(dropdownRef, () => {
				showDropdown = false;
				dropdownAction?.destroy?.();
				dropdownAction = null;
			});
		} else {
			// Cleanup if dropdown is closed
			dropdownAction?.destroy?.();
			dropdownAction = null;
		}
	}

	onDestroy(() => {
		dropdownAction?.destroy?.();
	});

	onMount(() => {
		dropdownAction = onClickOutside(dropdownRef, () => {
			showDropdown = false;
		});
	});

	function logout() {
		let userId = localStorage.getItem('user_id');
		console.log('Logging out user with ID:', userId);

		if (userId) {
			// localStorage.removeItem(`chats-${userId}`);
			localStorage.removeItem('user_id');
		}

		user.set({ id: null, name: null, email: null, token: null });
		showDropdown = false;
		goto('/login');
	}

	$: username = ($user.name || $user.email || $user.id || '').replace(/^\+91/, '');
</script>

<div class="relative" bind:this={dropdownRef}>
	<button
		on:click={(e) => toggleDropdown(e)}
		class="cursor-pointer rounded-md bg-blue-500 px-2 py-2 text-sm text-white hover:bg-blue-600 active:bg-blue-600 active:text-white"
	>
		<!-- <span class="flex max-w-[92px] items-center justify-between gap-1 truncate">
			<i class="fas fa-user text-xs text-white"></i>
			<span>{username}</span>
		</span> -->

		<span class="flex max-w-[90px] items-center justify-between gap-1 truncate">
			<i class="fas fa-user text-xs text-white"></i>
			<span class="truncate">{username}</span>
		</span>
	</button>

	{#if showDropdown}
		<div
			class="absolute right-0 z-50 mt-2 w-52 max-w-[90vw] overflow-hidden rounded-md border border-gray-200 bg-white shadow-xl dark:border-gray-600 dark:bg-gray-700"
		>
			<div class="px-4 py-2 text-sm text-gray-800 dark:text-white">
				{#if username}
					<p class="truncate text-gray-500 dark:text-gray-300">{username}</p>
				{/if}
			</div>

			<hr class="border-gray-200 dark:border-gray-600" />

			<button
				on:click={logout}
				class="w-full cursor-pointer px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-600/20"
			>
				Logout
			</button>
		</div>
	{/if}
</div>
