import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

import socket from "../socket/socket";
import { markMessageAsRead } from "../services/message.service";

import {
    addMessage,
    updateMessage,
} from "../features/message/messageSlice";

import {
    updateChat,
    setTyping,
} from "../features/chat/chatSlice";

const ChatWindow = () => {
    const dispatch = useDispatch();

    const { selectedChat } = useSelector(
        (state) => state.chat
    );

    useEffect(() => {
        if (!selectedChat) return;

        socket.emit("join-chat", selectedChat._id);

        // ==========================
        // New Message
        // ==========================
        const handleMessageReceived = (message) => {
            if (message.chat._id === selectedChat._id) {
                dispatch(addMessage(message));

                console.log("READ API:", message._id);

            }

            dispatch(
                updateChat({
                    ...message.chat,
                    lastMessage: message,
                })
            );
        };

        // ==========================
        // Message Seen
        // ==========================
        const handleMessageSeen = (message) => {
            console.log("MESSAGE SEEN:", message._id);
            dispatch(updateMessage(message));
        };

        // ==========================
        // Typing
        // ==========================
        const handleTyping = () => {
            dispatch(setTyping(true));
        };

        const handleStopTyping = () => {
            dispatch(setTyping(false));
        };

        // ==========================
        // Register Listeners
        // ==========================
        socket.on(
            "message-received",
            handleMessageReceived
        );

        socket.on(
            "message-seen",
            handleMessageSeen
        );

        socket.on("typing", handleTyping);

        socket.on(
            "stop-typing",
            handleStopTyping
        );

        // ==========================
        // Cleanup
        // ==========================
        return () => {
            socket.emit(
                "leave-chat",
                selectedChat._id
            );

            socket.off(
                "message-received",
                handleMessageReceived
            );

            socket.off(
                "message-seen",
                handleMessageSeen
            );

            socket.off(
                "typing",
                handleTyping
            );

            socket.off(
                "stop-typing",
                handleStopTyping
            );
        };
    }, [selectedChat, dispatch]);

    if (!selectedChat) {
        return (
            <div
                style={{
                    flex: 1,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                Select a chat
            </div>
        );
    }

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                height: "100vh",
            }}
        >
            <ChatHeader />
            <MessageList />
            <MessageInput />
        </div>
    );
};

export default ChatWindow;