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
        setChats: (state, action) => {
            state.chats = action.payload;
        },

        addChat: (state, action) => {
            const exists = state.chats.find(
                (chat) => chat._id === action.payload._id
            );

            if (!exists) {
                state.chats.unshift(action.payload);
            }
        },

        updateChat: (state, action) => {
            state.chats = state.chats.map((chat) =>
                chat._id === action.payload._id
                    ? action.payload
                    : chat
            );

            if (
                state.selectedChat &&
                state.selectedChat._id === action.payload._id
            ) {
                state.selectedChat = action.payload;
            }
        },

        removeChat: (state, action) => {
            state.chats = state.chats.filter(
                (chat) => chat._id !== action.payload
            );

            if (
                state.selectedChat &&
                state.selectedChat._id === action.payload
            ) {
                state.selectedChat = null;
            }
        },

        setSelectedChat: (state, action) => {
            state.selectedChat = action.payload;
        },

        setChatLoading: (state, action) => {
            state.loading = action.payload;
        },

        setChatError: (state, action) => {
            state.error = action.payload;
        },

        clearChatError: (state) => {
            state.error = null;
        },

        clearChats: (state) => {
            state.chats = [];
            state.selectedChat = null;
            state.loading = false;
            state.error = null;
        },
        setTyping: (state, action) => {
            state.isTyping = action.payload;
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

    setChatLoading,
    setChatError,
    clearChatError,
    clearChats,
} = chatSlice.actions;

export default chatSlice.reducer;