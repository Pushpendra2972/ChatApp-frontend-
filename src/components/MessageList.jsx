import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    getMessages,
    markMessageAsRead,
} from "../services/message.service.js";

import {
    setMessages,
    setMessageLoading,
    setMessageError,
} from "../features/message/messageSlice";

const MessageList = () => {
    const dispatch = useDispatch();

    const bottomRef = useRef(null);

    const { messages, loading } = useSelector(
        (state) => state.message
    );

    const { user } = useSelector(
        (state) => state.auth
    );

    const { selectedChat } = useSelector(
        (state) => state.chat
    );

    useEffect(() => {
        if (!selectedChat) return;
            console.log("FETCHING CHAT:", selectedChat._id);

        const fetchMessages = async () => {
            try {
                dispatch(setMessageLoading(true));

                const response = await getMessages(
                    selectedChat._id
                );

                dispatch(setMessages(response.data));
            } catch (error) {
                dispatch(
                    setMessageError(
                        error.response?.data?.message
                    )
                );
            } finally {
                dispatch(setMessageLoading(false));
            }
        };

        fetchMessages();
    }, [selectedChat, dispatch]);

    const markedMessages = useRef(new Set());

useEffect(() => {
    bottomRef.current?.scrollIntoView({
        behavior: "smooth",
    });

    messages.forEach((message) => {
        const alreadyMarked =
            markedMessages.current.has(message._id);

        const isUnread =
            message.sender._id !== user._id &&
            !message.readBy?.includes(user._id);

        if (isUnread && !alreadyMarked) {
            markedMessages.current.add(message._id);

            markMessageAsRead(message._id).catch(
                console.error
            );
        }
    });
}, [messages, user._id]);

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

    if (loading) {
        return <h3>Loading Messages...</h3>;
    }

    if (messages.length === 0) {
        return (
            <div
                style={{
                    flex: 1,
                    padding: "20px",
                }}
            >
                No messages yet
            </div>
        );
    }

    return (
        <div
            style={{
                flex: 1,
                padding: "20px",
                height: "75vh",
                overflowY: "auto",
            }}
        >
            {messages.map((message) => {
                const isMe =
                    message.sender._id === user._id;

                return (
                    <div
                        key={message._id}
                        style={{
                            display: "flex",
                            justifyContent: isMe
                                ? "flex-end"
                                : "flex-start",
                            marginBottom: "10px",
                        }}
                    >
                        <div
                            style={{
                                maxWidth: "60%",
                                padding: "10px",
                                borderRadius: "10px",
                                background: isMe
                                    ? "#DCF8C6"
                                    : "#F1F0F0",
                            }}
                        >
                            <b>{message.sender.fullName}</b>

                            <br />

                            {message.isDeleted
                                ? "This message was deleted"
                                : message.content}

                            {message.isEdited && (
                                <small> (edited)</small>
                            )}

                            {isMe && (
                                <div
                                    style={{
                                        fontSize: "12px",
                                        textAlign: "right",
                                        marginTop: "4px",
                                        color: "#666",
                                    }}
                                >
                                    {message.readBy?.length > 1
                                        ? "✓✓ Seen"
                                        : "✓ Sent"}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}

            <div ref={bottomRef}></div>
        </div>
    );
};

export default MessageList;