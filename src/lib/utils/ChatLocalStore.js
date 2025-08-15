//@ts-nocheck

const getUserId = () => localStorage.getItem('user_id') || 'guest';

const getChatKey = () => `chats-${getUserId()}`;

export function getChats() {
	const raw = localStorage.getItem(getChatKey());
	return raw ? JSON.parse(raw) : [];
}

export function saveChats(chats) {
	localStorage.setItem(getChatKey(), JSON.stringify(chats));
}

export function createNewChat() {
	const id = `chat-${Date.now()}`;
	const newChat = {
		id,
		title: 'New Chat',
		createdAt: new Date().toISOString(),
		messages: []
	};

	const chats = getChats();
	chats.unshift(newChat);
	saveChats(chats);

	return newChat;
}

export function getMessages(chatId) {
	const chats = getChats();
	const chat = chats.find((c) => c.id === chatId);
	return chat?.messages || [];
}

export function addMessage(chatId, message) {
	const chats = getChats();
	const updated = chats.map((chat) =>
		chat.id === chatId ? { ...chat, messages: [...(chat.messages || []), message] } : chat
	);
	saveChats(updated);
}

export function updateBotMessage(chatId, loadingMsgId, botResponse) {
	const chats = getChats();
	const updated = chats.map((chat) => {
		if (chat.id === chatId) {
			const msgs = (chat.messages || []).map((msg) =>
				msg.id === loadingMsgId ? botResponse : msg
			);
			return { ...chat, messages: msgs };
		}
		return chat;
	});
	saveChats(updated);
}

export function deleteChat(chatId) {
	const chats = getChats()
	console.log('chats:', chats);
	// Don't delete if only one chat remains
	if (chats.length <= 1) {
		return;
	}
	const updatedChats = chats.filter((c) => c.id !== chatId);
	saveChats(updatedChats);
}

export function setChats(chats) {
	saveChats(chats);
}

export function getChatById(chatId) {
	return getChats().find((c) => c.id === chatId);
}

export function updateChatTitle(id, newTitle) {
	const chats = getChats();
	const updatedChats = chats.map((chat) => (chat.id === id ? { ...chat, title: newTitle } : chat));
	saveChats(updatedChats);
}
