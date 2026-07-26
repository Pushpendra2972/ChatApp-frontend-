import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { sendMessage } from "../services/message.service";
import { addMessage } from "../features/message/messageSlice";

import {
    updateChat,
    setSelectedChat,
} from "../features/chat/chatSlice";

import socket from "../socket/socket";

const MessageInput = () => {
    const dispatch = useDispatch();

    const { selectedChat } = useSelector(
        (state) => state.chat
    );

    const fileInputRef = useRef(null);
    const typingTimer = useRef(null);

    const [content, setContent] = useState("");
    const [attachments, setAttachments] = useState([]);
    const [isTyping, setIsTyping] = useState(false);

    const handleTyping = (e) => {
        const message = e.target.value;

        setContent(message);

        if (!selectedChat) {
            return;
        }

        if (!isTyping) {
            setIsTyping(true);

            socket.emit(
                "typing",
                selectedChat._id
            );
        }

        clearTimeout(typingTimer.current);

        typingTimer.current = setTimeout(() => {
            socket.emit(
                "stop-typing",
                selectedChat._id
            );

            setIsTyping(false);
        }, 1500);
    };

    const handleSend = async () => {
        if (!selectedChat) {
            return alert("Select a chat first");
        }

        const hasMessage = content.trim();
        const hasAttachments =
            attachments.length > 0;

        if (!hasMessage && !hasAttachments) {
            return;
        }

        try {
            const response = await sendMessage(
                selectedChat._id,
                content,
                attachments
            );

            const newMessage = response.data;

            const updatedChat = {
                ...selectedChat,
                lastMessage: newMessage,
            };

            dispatch(addMessage(newMessage));
            dispatch(updateChat(updatedChat));
            dispatch(setSelectedChat(updatedChat));

            stopTyping();
            clearInput();

        } catch (error) {
            console.log(
                error.response?.data?.message
            );
        }
    };

    const stopTyping = () => {
        if (!selectedChat) {
            return;
        }

        socket.emit(
            "stop-typing",
            selectedChat._id
        );

        setIsTyping(false);
    };

    const clearInput = () => {
        setContent("");
        setAttachments([]);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleFileChange = (e) => {
        const files = Array.from(
            e.target.files
        );

        setAttachments(files);
    };

    const removeAttachment = (fileToRemove) => {
        const updatedAttachments =
            attachments.filter(
                (file) =>
                    file !== fileToRemove
            );

        setAttachments(updatedAttachments);

        if (
            updatedAttachments.length === 0 &&
            fileInputRef.current
        ) {
            fileInputRef.current.value = "";
        }
    };

    const clearAttachments = () => {
        setAttachments([]);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    return (
        <div className="flex flex-col gap-3 border-t border-gray-800 bg-[#151515] p-3">

            {/* File Input */}
            <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileChange}
                className="text-sm text-gray-400 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-white hover:file:bg-blue-700"
            />

            {/* Attachments */}
            {attachments.length > 0 && (
                <div className="rounded-lg bg-[#202020] p-3 text-sm">

                    {attachments.map((file) => (
                        <div
                            key={file.name}
                            className="mb-2 flex items-center justify-between"
                        >
                            <span className="truncate text-gray-300">
                                📎 {file.name}
                            </span>

                            <button
                                onClick={() =>
                                    removeAttachment(
                                        file
                                    )
                                }
                                className="ml-3 rounded px-2 py-1 hover:bg-red-900"
                            >
                                ❌
                            </button>
                        </div>
                    ))}

                    <button
                        onClick={clearAttachments}
                        className="mt-2 rounded bg-gray-700 px-3 py-1 text-xs hover:bg-gray-600"
                    >
                        Clear All
                    </button>
                </div>
            )}

            {/* Message Input */}
            <div className="flex gap-3">

                <input
                    type="text"
                    placeholder="Type a message..."
                    value={content}
                    onChange={handleTyping}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleSend();
                        }
                    }}
                    className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-[#222] px-3 py-2 text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
                />

                <button
                    onClick={handleSend}
                    className="rounded-lg bg-blue-600 px-5 py-2 font-medium transition hover:bg-blue-700"
                >
                    Send
                </button>

            </div>
        </div>
    );
};

export default MessageInput;