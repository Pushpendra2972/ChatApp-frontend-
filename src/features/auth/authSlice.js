import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    user: null,
    isAuthenticated: false,
    loading: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        // Update authentication loading state
        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        // Store user data after successful login
        loginSuccess: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.loading = false;
        },

        // Clear authentication data after logout
        logoutSuccess: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.loading = false;
        },

        // Update the current user's data
        updateUser: (state, action) => {
            state.user = action.payload;
        },
    },
});

export const {
    setLoading,
    loginSuccess,
    logoutSuccess,
    updateUser,
} = authSlice.actions;

export default authSlice.reducer;