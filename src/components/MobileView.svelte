<script>
	//@ts-nocheck
	import {
		messages,
		chats,
		savedPosts,
		userInput,
		activeChatId,
		chatIdCounter,
		failedNotificationVisible,
		failedNotificationMessage,
		showMobileDrawer,
		user,
		isMobileView
	} from '$lib/stores/ChatStores';

	import FailedNotification from './FailedNotification.svelte';
	import { goto } from '$app/navigation';
	import { fly } from 'svelte/transition';
	import { onDestroy, onMount, tick } from 'svelte';
	import { get } from 'svelte/store';
	import AssistedChatView from './assistedViewComponents/AssistedChatView.svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import UserDropdown from './logicComponents/UserDropdown.svelte';
	import { theme } from '$lib/stores/themeStore';

	import flatpickr from 'flatpickr';
	import 'flatpickr/dist/flatpickr.min.css';

	import {
		getChats,
		saveChats,
		getMessages,
		addMessage,
		updateBotMessage,
		createNewChat,
		updateChatTitle,
		deleteChat
	} from '$lib/utils/ChatLocalStore';
	import NurseView from './classicalViewComponents/NurseView.svelte';

	let calendarWrapper;
	let calendarRef;

	function handleClickOutside(event) {
		if (calendarWrapper && !calendarWrapper.contains(event.target)) {
			document.activeElement.blur(); // Close focus
		}
	}

	onMount(() => {
		if (browser) {
			document.addEventListener('click', handleClickOutside);
		}
	});

	onDestroy(() => {
		if (browser) {
			document.removeEventListener('click', handleClickOutside);
		}
	});

	function formatDateToLocal(date) {
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, '0');
		const day = String(date.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	}

	// Toggle function
	const toggleTheme = () => {
		theme.set(get(theme) === 'dark' ? 'light' : 'dark');
	};

	$: currentPath = $page.url.pathname;

	const baseUrl = import.meta.env.VITE_API_BASE_URL;

	let chatContainer;
	let showDropdown = false;
	let isChatLoading = true; // loading state

	let dropdownPosition = 'bottom'; // 'top' or 'bottom'
	let menuChatId = null; // to track which chat's menu is open
	let renamingChatId = null;
	let newTitle = '';

	async function fetchMessagesForChat(chatId) {
		try {
			const msgs = getMessages(chatId); // from localStorage
			return msgs || [];
		} catch (e) {
			console.error('Error in fetchMessagesForChat (local):', e);
			return [];
		}
	}

	onMount(async () => {
		await handleChatsFlow();
	});

	async function initializeNewChat() {
		const newChat = createNewChat(); // adds to localStorage

		const welcomeMessage = {
			id: `msg-${Date.now()}`,
			sender: 'bot',
			type: 'info',
			text: 'How can I assist you today?',
			isSystem: true // we'll use this to skip in checks
		};

		addMessage(newChat.id, welcomeMessage);

		chats.update((c) => [newChat, ...c]);
		await selectChat(newChat.id);

		await tick();
		// scrollToBottom();
		setTimeout(() => {
			scrollToBottom();
		}, 50);

		return newChat;
	}

	async function selectChat(id) {
		try {
			const allChats = getChats();
			const foundChat = allChats.find((chat) => chat.id === id);

			if (foundChat) {
				const msgs = getMessages(id);
				chats.set(allChats);
				activeChatId.set(id);
				messages.set(msgs);

				await tick();
				// scrollToBottom();
				setTimeout(() => {
					scrollToBottom();
				}, 50);
			} else {
				console.warn('Chat not found in localStorage for ID:', id);
			}
		} catch (error) {
			console.error('Error selecting local chat:', error);
		}
	}

	async function handleChatsFlow() {
		isChatLoading = true;

		const allChats = getChats(); // from localStorage

		console.log('all chats:', allChats);

		if (!allChats || allChats.length === 0) {
			const newChat = await initializeNewChat();
			isChatLoading = false;
			await tick();
			// scrollToBottom();
			setTimeout(() => {
				scrollToBottom();
			}, 50);
			return;
		}

		let emptyChatId = null;

		for (const chat of allChats) {
			const msgs = getMessages(chat.id);
			// const hasUserMsg = msgs.some((m) => m.sender === 'user');
			const filteredMsgs = msgs.filter((m) => !m.isSystem);
			const hasUserMsg = filteredMsgs.some((m) => m.sender === 'user');

			if (!hasUserMsg) {
				emptyChatId = chat.id;
				break;
			}
		}

		if (emptyChatId) {
			await selectChat(emptyChatId);
		} else {
			// const newChat = await initializeNewChat();
			// activeChatId.set(newChat.id);
			// messages.set(newChat.messages);

			// Select the most recent chat if all have messages
			const latestChat = allChats[0];
			if (latestChat) {
				await selectChat(latestChat.id);
			}

			await tick();
			// scrollToBottom();
			setTimeout(() => {
				scrollToBottom();
			}, 50);
		}

		isChatLoading = false;
	}

	async function sendMessage(langCode = 'eng_Latn') {
		const userId = localStorage.getItem('user_id');
		if (!userId) return; // guest mode: ignore

		let currentUserInput;
		userInput.subscribe((v) => (currentUserInput = v))();
		if (!currentUserInput.trim()) return;

		let chatId;
		activeChatId.subscribe((v) => (chatId = v))();
		if (!chatId) return;

		const userMsg = {
			id: `msg-${Date.now()}`,
			sender: 'user',
			text: currentUserInput.trim()
		};

		const msgs = getMessages(chatId);
		const isFirstUserMessage = !msgs.some((msg) => msg.sender === 'user');

		// Add user message to localStorage and UI
		addMessage(chatId, userMsg);
		messages.update((m) => [...m, userMsg]);
		userInput.set('');

		// Auto update chat title on first message
		if (isFirstUserMessage) {
			const trimmed = userMsg.text.trim().slice(0, 30);
			updateChatTitle(chatId, trimmed);
			chats.set(getChats()); // refresh UI state
		}

		// Add placeholder loading bot message
		const loadingMsg = {
			id: `msg-${Date.now() + 1}`,
			sender: 'bot',
			type: 'typing',
			text: '...'
		};
		addMessage(chatId, loadingMsg);
		messages.update((m) => [...m, loadingMsg]);
		await tick();
		scrollToBottom();

		let payload = {
			message: userMsg.text,
			history: [],
			src_lang_code: langCode,
			tgt_lang_code: langCode
		};
		console.log('payload:', payload);
		try {
			const res = await fetch('http://122.176.148.138:8000/chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});

			if (!res.ok) throw new Error('API error');
			const data = await res.json();
			console.log('data:', data);

			const botReply = {
				id: loadingMsg.id,
				sender: 'bot',
				type: 'text',
				text: data.reply || 'No response.'
			};

			updateBotMessage(chatId, loadingMsg.id, botReply);
			messages.update((m) => m.map((msg) => (msg.id === loadingMsg.id ? botReply : msg)));
		} catch (err) {
			console.error('Error in sendMessage:', err);
			const errorMsg = {
				id: loadingMsg.id,
				sender: 'bot',
				type: 'text',
				text: 'Error fetching reply.'
			};
			updateBotMessage(chatId, loadingMsg.id, errorMsg);
			messages.update((m) => m.map((msg) => (msg.id === loadingMsg.id ? errorMsg : msg)));
		}

		await tick();
		scrollToBottom();
	}

	function scrollToBottom() {
		if (chatContainer) {
			chatContainer.scrollTop = chatContainer.scrollHeight;
		}
	}

	function autoResize(e) {
		const textarea = e.target;
		textarea.style.height = 'auto';
		textarea.style.height = `${textarea.scrollHeight}px`;
	}
</script>

<!-- <FailedNotification /> -->
<FailedNotification message={$failedNotificationMessage} visible={$failedNotificationVisible} />

<div class="flex w-full justify-center overflow-y-hidden rounded-none md:rounded-lg bg-gray-100 dark:bg-gray-700">
	<!-- <div class="flex min-h-[100dvh] flex-col font-sans md:hidden"> -->
	<div
		class="flex min-h-[100dvh] w-full flex-col overflow-y-hidden font-sans md:mx-auto md:w-[50%] md:bg-white md:shadow-[0_0_20px_5px_rgba(0,0,0,0.2)] md:dark:bg-gray-900 rounded-b-none md:rounded-b-xl"
	>
		<!-- HEADER: Calendar + Toggle + Tabs -->
		<div class="fixed top-0 right-0 left-0 z-10 bg-gray-100 dark:bg-gray-800 md:dark:bg-gray-700">
			<div
				class="mx-auto w-full md:w-[50%] md:rounded-t-2xl shadow-[0_0_20px_5px_rgba(0,0,0,0.2)] md:dark:bg-gray-800 md:bg-gray-200"
			>
				<!-- Top Row: Calendar + View Toggle + User Menu -->
				<div class="flex items-center justify-between p-4">
					<div>
						<img src="/icons/Carer_Logo.png" alt="Logo" class="h-8 w-auto md:h-9" />
					</div>

					<!-- Right Side: View Toggle + Login/Profile -->
					<div class="mr-4 flex items-center gap-2">
						<!-- Inside your top nav -->
						{#if $user.id}
							<UserDropdown {showDropdown} />
						{:else}
							<button
								on:click={() => goto('/login')}
								class="cursor-pointer rounded-md bg-blue-500 px-1 py-2 text-sm text-white"
							>
								<i class="fas fa-user text-white"></i> Login
							</button>
						{/if}
					</div>
				</div>
			</div>
		</div>

		<!-- CLASSICAL VIEW -->
		{#if $isMobileView === 'classical'}
			<div class="pb-4 md:pb-0 h-[81dvh] flex-1 overflow-y-auto bg-gray-100 dark:bg-gray-900">
				<NurseView />
			</div>
		{/if}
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

	/* .typing-dots .dot {
		width: 6px;
		height: 6px;
		background-color: white;
		border-radius: 50%;
		animation: blink 1.4s infinite both;
		opacity: 0.6;
	} */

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
