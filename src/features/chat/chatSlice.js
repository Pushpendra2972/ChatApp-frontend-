import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    chats: [],
    selectedChat: null,
    isTyping: false,
    loading: false,
    error: null,
};

const chatSlice = createSlice({
    name: "chat",
    initialState,

    reducers: {
        // Replace all chats and sort them by latest activity
        setChats: (state, action) => {
            state.chats = [...action.payload].sort(
                (chatA, chatB) =>
                    new Date(
                        chatB.lastMessage?.createdAt || 0
                    ) -
                    new Date(
                        chatA.lastMessage?.createdAt || 0
                    )
            );
        },

        // Add a new chat if it does not already exist
        addChat: (state, action) => {
            const newChat = action.payload;

            const chatExists = state.chats.some(
                (chat) => chat._id === newChat._id
            );

            if (!chatExists) {
                state.chats.unshift(newChat);
            }
        },

        // Update a chat after group changes or new messages
        updateChat: (state, action) => {
            const updatedChat = action.payload;

            const existingChat = state.chats.find(
                (chat) => chat._id === updatedChat._id
            );

            // Remove the chat if the current user is no longer a participant
            if (existingChat && state.selectedChat) {
                const currentUserId =
                    state.selectedChat.participants.find(
                        (participant) =>
                            existingChat.participants.some(
                                (user) =>
                                    user._id === participant._id
                            )
                    )?._id;

                const isCurrentUserStillParticipant =
                    updatedChat.participants.some(
                        (participant) =>
                            participant._id === currentUserId
                    );

                if (
                    currentUserId &&
                    !isCurrentUserStillParticipant
                ) {
                    state.chats = state.chats.filter(
                        (chat) => chat._id !== updatedChat._id
                    );

                    if (
                        state.selectedChat._id ===
                        updatedChat._id
                    ) {
                        state.selectedChat = null;
                    }

                    return;
                }
            }

            // Remove the old version of the chat
            state.chats = state.chats.filter(
                (chat) => chat._id !== updatedChat._id
            );

            // Add the updated chat to the top
            state.chats.unshift(updatedChat);

            // Update the currently open chat
            if (
                state.selectedChat?._id === updatedChat._id
            ) {
                state.selectedChat = updatedChat;
            }
        },

        // Remove a chat completely
        removeChat: (state, action) => {
            const chatId = action.payload;

            state.chats = state.chats.filter(
                (chat) => chat._id !== chatId
            );

            if (state.selectedChat?._id === chatId) {
                state.selectedChat = null;
            }
        },

        // Select a chat
        setSelectedChat: (state, action) => {
            state.selectedChat = action.payload;
        },

        // Set chat loading state
        setChatLoading: (state, action) => {
            state.loading = action.payload;
        },

        // Set chat error
        setChatError: (state, action) => {
            state.error = action.payload;
        },

        // Clear chat error
        clearChatError: (state) => {
            state.error = null;
        },

        // Reset the complete chat state
        clearChats: (state) => {
            state.chats = [];
            state.selectedChat = null;
            state.loading = false;
            state.error = null;
        },

        // Update typing indicator
        setTyping: (state, action) => {
            state.isTyping = action.payload;
        },

        // Update a user's online status in all chats
        updateUserStatus: (state, action) => {
            const { _id, isOnline, lastSeen } =
                action.payload;

            const updateUser = (user) =>
                user._id === _id
                    ? {
                          ...user,
                          isOnline,
                          lastSeen,
                      }
                    : user;

            state.chats.forEach((chat) => {
                chat.participants =
                    chat.participants.map(updateUser);
            });

            if (state.selectedChat) {
                state.selectedChat.participants =
                    state.selectedChat.participants.map(
                        updateUser
                    );
            }
        },
    },
});

export const {
    setChats,
    addChat,
    updateChat,
    removeChat,
    setSelectedChat,
    setTyping,
    updateUserStatus,
    setChatLoading,
    setChatError,
    clearChatError,
    clearChats,
} = chatSlice.actions;

export default chatSlice.reducer;