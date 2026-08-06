import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getCurrentUser } from "../services/auth.service";
import {
    loginSuccess,
    logoutSuccess,
} from "../features/auth/authSlice";
import {
    addChat,
    updateChat,
    removeChat,
} from "../features/chat/chatSlice";

import socket from "../socket/socket";

const AuthInitializer = ({ children }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const [loading, setLoading] = useState(true);
    const socketInitialized = useRef(false);

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                // Restore the logged-in user from the server
                const response = await getCurrentUser();
                const user = response.data;

                dispatch(loginSuccess(user));
            } catch (error) {
                // User is not authenticated
                dispatch(logoutSuccess());
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, [dispatch]);

    useEffect(() => {
        if (!socketInitialized.current) {
            socket.on("group-created", (chat) => {
                dispatch(addChat(chat));
            });

            socket.on("group-updated", (chat) => {
                dispatch(updateChat(chat));
            });

            socket.on("group-removed", (chatId) => {
                dispatch(removeChat(chatId));
            });

            socketInitialized.current = true;
        }

        return () => {
            socket.off("group-created");
            socket.off("group-updated");
            socket.off("group-removed");
        };
    }, [dispatch]);

    useEffect(() => {
        if (!user) {
            socket.disconnect();
            return;
        }

        if (!socket.connected) {
            socket.connect();
            socket.once("connect", () => {
                socket.emit("setup", user._id);
            });
        } else {
            socket.emit("setup", user._id);
        }
    }, [user]);

    if (loading) {
        return <h2>Loading...</h2>;
    }

    return children;
};

export default AuthInitializer;