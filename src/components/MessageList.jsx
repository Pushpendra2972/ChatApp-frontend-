import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    getMessages,
    markMessageAsRead,
    editMessage,
    deleteMessage,
} from "../services/message.service";

import {
    setMessages,
    setMessageLoading,
    setMessageError,
} from "../features/message/messageSlice";

const MessageList = () => {
    const dispatch = useDispatch();

    const bottomRef = useRef(null);
    const markedMessages = useRef(new Set());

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
        if (!selectedChat?._id) return;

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
    }, [selectedChat?._id, dispatch]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        });

        messages.forEach((message) => {
            const isOwnMessage =
                message.sender._id === user._id;

            const isUnread =
                !isOwnMessage &&
                !message.readBy?.includes(user._id);

            const alreadyMarked =
                markedMessages.current.has(message._id);

            if (isUnread && !alreadyMarked) {
                markedMessages.current.add(message._id);

                markMessageAsRead(message._id).catch(
                    console.error
                );
            }
        });
    }, [messages, user._id]);

    const handleEditMessage = async (message) => {
        const newContent = prompt(
            "Edit message",
            message.content
        );

        if (
            !newContent ||
            newContent === message.content
        ) {
            return;
        }

        try {
            await editMessage(
                message._id,
                newContent
            );
        } catch (error) {
            console.log(error);
        }
    };

    const handleDeleteMessage = async (messageId) => {
        const confirmed = window.confirm(
            "Delete this message?"
        );

        if (!confirmed) return;

        try {
            await deleteMessage(messageId);
        } catch (error) {
            console.log(error);
        }
    };

    const renderAttachment = (file) => {
        if (file.type === "image") {
            return (
                <img
                    key={file.public_id}
                    src={file.url}
                    alt="Attachment"
                    className="mt-2 w-[200px] rounded-lg"
                />
            );
        }

        if (file.type === "video") {
            return (
                <video
                    key={file.public_id}
                    controls
                    className="mt-2 w-[250px]"
                >
                    <source src={file.url} />
                </video>
            );
        }

        if (file.type === "audio") {
            return (
                <audio
                    key={file.public_id}
                    controls
                    src={file.url}
                    className="mt-2 w-full"
                />
            );
        }

        return (
            <div
                key={file.public_id}
                className="mt-2"
            >
                📄{" "}
                <a
                    href={file.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-400 underline"
                >
                    File
                </a>
            </div>
        );
    };

    if (!selectedChat) {
        return (
            <div className="flex flex-1 items-center justify-center">
                Select a chat
            </div>
        );
    }

    if (loading) {
        return (
            <h3 className="p-5">
                Loading Messages...
            </h3>
        );
    }

    if (messages.length === 0) {
        return (
            <div className="flex-1 p-5">
                No messages yet
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto p-5">
            {messages.map((message) => {
                const isOwnMessage =
                    message.sender._id === user._id;

                return (
                    <div
                        key={message._id}
                        className={`mb-2.5 flex ${
                            isOwnMessage
                                ? "justify-end"
                                : "justify-start"
                        }`}
                    >
                        <div
                            className={`max-w-[60%] rounded-xl p-2.5 ${
                                isOwnMessage
                                    ? "bg-green-200 text-black"
                                    : "bg-gray-200 text-black"
                            }`}
                        >
                            <b>
                                {isOwnMessage
                                    ? "You"
                                    : message.sender.fullName}
                            </b>

                            {message.isDeleted ? (
                                <div>
                                    This message was deleted
                                </div>
                            ) : (
                                <>
                                    {message.content && (
                                        <div>
                                            {message.content}
                                        </div>
                                    )}

                                    {message.attachments?.map(
                                        renderAttachment
                                    )}

                                    {message.isEdited && (
                                        <small>
                                            {" "}
                                            (edited)
                                        </small>
                                    )}

                                    {isOwnMessage && (
                                        <div className="mt-2 flex gap-2">
                                            <button
                                                onClick={() =>
                                                    handleEditMessage(
                                                        message
                                                    )
                                                }
                                                className="rounded bg-blue-500 px-2 py-1 text-sm text-white hover:bg-blue-600"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleDeleteMessage(
                                                        message._id
                                                    )
                                                }
                                                className="rounded bg-red-500 px-2 py-1 text-sm text-white hover:bg-red-600"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}

                            {isOwnMessage && (
                                <div className="mt-1 text-right text-xs text-gray-600">
                                    {message.readBy?.length > 1
                                        ? "✓✓ Seen"
                                        : "✓ Sent"}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}

            <div ref={bottomRef} />
        </div>
    );
};

export default MessageList;