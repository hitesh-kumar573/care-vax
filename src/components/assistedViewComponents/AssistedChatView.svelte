<script>
	//@ts-nocheck
	import { createEventDispatcher, onMount } from 'svelte';
	import { user, userInput, messages } from '$lib/stores/ChatStores';

	const languages = [
		{ name: 'Assamese', code: 'asm_Beng' },
		{ name: 'Kashmiri (Arabic)', code: 'kas_Arab' },
		{ name: 'Punjabi', code: 'pan_Guru' },
		{ name: 'Bengali', code: 'ben_Beng' },
		{ name: 'Kashmiri (Devanagari)', code: 'kas_Deva' },
		{ name: 'Sanskrit', code: 'san_Deva' },
		{ name: 'Bodo', code: 'brx_Deva' },
		{ name: 'Maithili', code: 'mai_Deva' },
		{ name: 'Santali', code: 'sat_Olck' },
		{ name: 'Dogri', code: 'doi_Deva' },
		{ name: 'Malayalam', code: 'mal_Mlym' },
		{ name: 'Sindhi (Arabic)', code: 'snd_Arab' },
		{ name: 'English', code: 'eng_Latn' },
		{ name: 'Marathi', code: 'mar_Deva' },
		{ name: 'Sindhi (Devanagari)', code: 'snd_Deva' },
		{ name: 'Konkani', code: 'gom_Deva' },
		{ name: 'Manipuri (Bengali)', code: 'mni_Beng' },
		{ name: 'Tamil', code: 'tam_Taml' },
		{ name: 'Gujarati', code: 'guj_Gujr' },
		{ name: 'Manipuri (Meitei)', code: 'mni_Mtei' },
		{ name: 'Telugu', code: 'tel_Telu' },
		{ name: 'Hindi', code: 'hin_Deva' },
		{ name: 'Nepali', code: 'npi_Deva' },
		{ name: 'Urdu', code: 'urd_Arab' },
		{ name: 'Kannada', code: 'kan_Knda' },
		{ name: 'Odia', code: 'ory_Orya' }
	];

	let selectedLanguage = 'eng_Latn'; // default

	const dispatch = createEventDispatcher();

	let chatContainer;

	function autoResize(event) {
		const el = event.target;
		el.style.height = 'auto';
		el.style.height = el.scrollHeight + 'px';
	}

	function scrollToBottom() {
		if (chatContainer) {
			requestAnimationFrame(() => {
				chatContainer.scrollTop = chatContainer.scrollHeight;
			});
		}
	}

	function sendMessage() {
		// your send logic from parent
		console.log('Send message:', $userInput);
		// dispatch('send');
		dispatch('send', { langCode: selectedLanguage });
	}
</script>

<div class="relative flex flex-1 flex-col bg-white dark:bg-gray-900">
	<!-- Chat area -->
	<div
		class="h-auto max-h-[79vh] flex-1 overflow-y-auto p-2 py-2 pt-[12vh]"
		bind:this={chatContainer}
	>
		{#each $messages as msg}
			{#if msg && msg.type === 'typing'}
				<div
					class="my-2 w-fit max-w-[75%] rounded-lg bg-gray-200 p-3 text-sm dark:bg-gray-700 dark:text-white"
				>
					<span class="flex items-center gap-1 space-x-1">
						<span>Thinking</span>
						<span class="typing-dots flex items-center space-x-1">
							<span class="dot"></span>
							<span class="dot"></span>
							<span class="dot"></span>
						</span>
					</span>
				</div>
			{:else}
				<div
					class={`my-2 w-fit max-w-[75%] rounded-lg p-3 text-sm ${
						msg.sender === 'user'
							? 'ml-auto bg-blue-500 text-white'
							: 'bg-gray-200 dark:bg-gray-700 dark:text-white'
					}`}
				>
					{msg.text}
				</div>
			{/if}
		{/each}
	</div>

	<!-- Input area -->
	<div
		class="absolute bottom-0 mb-3 flex w-full flex-col items-center bg-white p-2 dark:bg-gray-900"
	>
		<div
			class="relative flex w-full flex-col items-center justify-between rounded-3xl border border-gray-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-white"
		>
			<div class="w-full">
				<textarea
					bind:value={$userInput}
					rows="1"
					placeholder="Ask something..."
					class="w-full resize-none rounded-t-3xl p-3 focus:ring-0 focus:outline-none active:ring-0 dark:bg-gray-800"
					style="overflow: hidden;"
					on:input={(e) => {
						autoResize(e);
						scrollToBottom();
					}}
					on:keydown={(e) => {
						if (e.key === 'Enter' && !e.shiftKey) {
							e.preventDefault();
							sendMessage();
						}
					}}
				></textarea>
			</div>

			<div class="flex w-full items-center justify-between gap-2 px-4 py-1">
				<div class="flex items-center gap-2">
					<button aria-label="mic button" class="text-gray-500 hover:text-blue-500">
						<i class="fas fa-microphone text-xl"></i>
					</button>

					<!-- Language selector -->
					<select
						bind:value={selectedLanguage}
						class="rounded border w-[25vw] md:w-[10vw] border-gray-400 bg-white px-2 py-1 text-sm dark:bg-gray-800 dark:text-white"
					>
						{#each languages as lang}
							<option value={lang.code}>{lang.name}</option>
						{/each}
					</select>
				</div>

				<button
					on:click={sendMessage}
					aria-label="send message button"
					class="ml-2 rounded-full bg-blue-500 px-3.5 py-2 text-white hover:bg-blue-600 active:bg-blue-600"
				>
					<i class="fas fa-arrow-up"></i>
				</button>
			</div>
		</div>
	</div>
</div>

<style>
	.transition-max-height {
		transition: max-height 0.8s ease-in-out;
	}

	.typing-dots {
		display: flex;
		align-items: center;
		justify-content: start;
		gap: 4px;
	}

	.typing-dots .dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		animation: blink 1.4s infinite both;
	}

	/* Light Mode */
	@media (prefers-color-scheme: light) {
		.typing-dots .dot {
			background-color: #333;
		}
	}

	/* Dark Mode */
	@media (prefers-color-scheme: dark) {
		.typing-dots .dot {
			background-color: white;
		}
	}

	.typing-dots .dot:nth-child(1) {
		animation-delay: 0s;
	}
	.typing-dots .dot:nth-child(2) {
		animation-delay: 0.2s;
	}
	.typing-dots .dot:nth-child(3) {
		animation-delay: 0.4s;
	}

	@keyframes blink {
		0% {
			opacity: 0.2;
			transform: scale(1);
		}
		50% {
			opacity: 1;
			transform: scale(1.3);
		}
		100% {
			opacity: 0.2;
			transform: scale(1);
		}
	}
</style>
