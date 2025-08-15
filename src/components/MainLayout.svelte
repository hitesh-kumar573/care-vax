<script>
	//@ts-nocheck
	import { onMount } from 'svelte';
	import MobileView from './MobileView.svelte';
	import { user } from '$lib/stores/ChatStores';

	// Optional – sync localStorage and store if user refreshes
	// onMount(() => {
	// 	const userId = localStorage.getItem('user_id');
	// 	console.log('userid from main layout:', userId);

	// 	if (userId) {
	// 		user.set({
	// 			id: userId,
	// 			name: localStorage.getItem(`user_name-${userId}`),
	// 			email: localStorage.getItem(`user_email-${userId}`),
	// 			token: localStorage.getItem(`token-${userId}`)
	// 		});
	// 	}
	// });
</script>

<MobileView />
