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
        // Replace all messages
        setMessages: (state, action) => {
            state.messages = action.payload;
        },

        // Add a new message
        addMessage: (state, action) => {
            state.messages.push(action.payload);
        },

        // Replace an existing message with updated data
        updateMessage: (state, action) => {
            const updatedMessage = action.payload;

            state.messages = state.messages.map(
                (message) =>
                    message._id === updatedMessage._id
                        ? updatedMessage
                        : message
            );
        },

        // Delete a message completely
        deleteMessage: (state, action) => {
            const messageId = action.payload;

            state.messages = state.messages.filter(
                (message) => message._id !== messageId
            );
        },

        // Set loading state
        setMessageLoading: (state, action) => {
            state.loading = action.payload;
        },

        // Set error
        setMessageError: (state, action) => {
            state.error = action.payload;
        },

        // Clear error
        clearMessageError: (state) => {
            state.error = null;
        },

        // Reset message state
        clearMessages: (state) => {
            state.messages = [];
            state.loading = false;
            state.error = null;
        },

        // Edit an existing message
        editMessage: (state, action) => {
            const editedMessage = action.payload;

            state.messages = state.messages.map(
                (message) =>
                    message._id === editedMessage._id
                        ? editedMessage
                        : message
            );
        },

        // Mark a message as deleted
        // The message remains in the list but its content/data is updated
        removeMessage: (state, action) => {
            const removedMessage = action.payload;

            state.messages = state.messages.map(
                (message) =>
                    message._id === removedMessage._id
                        ? removedMessage
                        : message
            );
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
    editMessage,
    removeMessage,
} = messageSlice.actions;

export default messageSlice.reducer;