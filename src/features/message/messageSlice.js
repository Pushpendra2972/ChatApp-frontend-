import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    messages: [],

    loading: false,
    error: null,
};

const messageSlice = createSlice({
    name: "message",

    initialState,

    reducers: {
        setMessages: (state, action) => {
            state.messages = action.payload;
        },

        addMessage: (state, action) => {
            state.messages.push(action.payload);
        },

        updateMessage: (state, action) => {
            state.messages = state.messages.map((message) =>
                message._id === action.payload._id
                    ? action.payload
                    : message
            );
        },

        deleteMessage: (state, action) => {
            state.messages = state.messages.filter(
                (message) => message._id !== action.payload
            );
        },

        setMessageLoading: (state, action) => {
            state.loading = action.payload;
        },

        setMessageError: (state, action) => {
            state.error = action.payload;
        },

        clearMessageError: (state) => {
            state.error = null;
        },

        clearMessages: (state) => {
            state.messages = [];
            state.loading = false;
            state.error = null;
        },
    },
});

export const {
    setMessages,
    addMessage,
    updateMessage,
    deleteMessage,
    setMessageLoading,
    setMessageError,
    clearMessageError,
    clearMessages,
} = messageSlice.actions;

export default messageSlice.reducer;