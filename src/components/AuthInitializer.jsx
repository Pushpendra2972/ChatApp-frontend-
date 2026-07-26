import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

import { getCurrentUser } from "../services/auth.service";
import {
    loginSuccess,
    logoutSuccess,
} from "../features/auth/authSlice";

import socket from "../socket/socket";

const AuthInitializer = ({ children }) => {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                // Restore the logged-in user from the server
                const response = await getCurrentUser();
                const user = response.data;

                dispatch(loginSuccess(user));

                // Connect the user to Socket.IO
                socket.connect();
                socket.emit("setup", user._id);
            } catch (error) {
                // User is not authenticated
                dispatch(logoutSuccess());

                socket.disconnect();
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();

        // Disconnect socket when the component unmounts
        return () => {
            socket.disconnect();
        };
    }, [dispatch]);

    if (loading) {
        return <h2>Loading...</h2>;
    }

    return children;
};

export default AuthInitializer;