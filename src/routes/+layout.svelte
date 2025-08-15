<script>
	//@ts-nocheck
	import '../app.css';
	//import '@fortawesome/fontawesome-free/css/all.min.css';
	import { onDestroy, onMount } from 'svelte';

	onMount(async () => {
		console.log("application is started")
		// const userId = Number(localStorage.getItem('user_id'));
		// const token = localStorage.getItem(`token-${userId}`);

		// if (!userId) return;
	});
</script>

<div class="flex min-h-screen flex-col bg-gray-900">
	<main class="relative h-full bg-gray-900">
		<slot />
	</main>
</div>