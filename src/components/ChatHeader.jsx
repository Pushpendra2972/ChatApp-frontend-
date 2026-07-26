import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { removeParticipant } from "../services/chat.service";

import {
    updateChat,
    setSelectedChat,
} from "../features/chat/chatSlice";

const ChatHeader = () => {
    const dispatch = useDispatch();

    const { selectedChat, isTyping } = useSelector(
        (state) => state.chat
    );

    const { user } = useSelector(
        (state) => state.auth
    );

    const [showMembers, setShowMembers] =
        useState(false);

    if (!selectedChat) {
        return (
            <header className="border-b border-[#292929] px-4 py-4 text-[#888]">
                Select a chat to start messaging
            </header>
        );
    }

    const otherUser = selectedChat.isGroupChat
        ? null
        : selectedChat.participants.find(
              (participant) =>
                  participant._id !== user._id
          );

    const isGroupAdmin =
        selectedChat.isGroupChat &&
        selectedChat.admin?._id === user._id;

    const formatLastSeen = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleString([], {
            hour: "2-digit",
            minute: "2-digit",
            day: "numeric",
            month: "short",
        });
    };

    const handleRemoveParticipant = async (userId) => {
        try {
            const response = await removeParticipant({
                chatId: selectedChat._id,
                userId,
            });

            const updatedChat = response.data;

            dispatch(updateChat(updatedChat));
            dispatch(setSelectedChat(updatedChat));
        } catch (error) {
            console.log(
                error.response?.data?.message
            );
        }
    };

    const toggleMembers = () => {
        if (!selectedChat.isGroupChat) return;

        setShowMembers(
            (previous) => !previous
        );
    };

    return (
        <header className="border-b border-[#292929] bg-[#181818]">

            {/* Chat Information */}
            <div
                onClick={toggleMembers}
                className={`p-4 ${
                    selectedChat.isGroupChat
                        ? "cursor-pointer"
                        : "cursor-default"
                }`}
            >
                <h3 className="mb-1 text-lg font-semibold text-white">
                    {selectedChat.isGroupChat
                        ? `👥 ${selectedChat.groupName}`
                        : `👤 ${otherUser?.fullName}`}
                </h3>

                {selectedChat.isGroupChat ? (
                    <small className="text-[#888]">
                        {selectedChat.participants.length}{" "}
                        members{" "}
                        {showMembers ? "▲" : "▼"}
                    </small>
                ) : (
                    <small
                        className={
                            isTyping ||
                            otherUser?.isOnline
                                ? "text-green-400"
                                : "text-[#888]"
                        }
                    >
                        {isTyping
                            ? "Typing..."
                            : otherUser?.isOnline
                            ? "🟢 Online"
                            : `Last seen ${formatLastSeen(
                                  otherUser?.lastSeen
                              )}`}
                    </small>
                )}
            </div>

            {/* Group Members */}
            {showMembers &&
                selectedChat.isGroupChat && (
                    <div className="border-t border-[#292929] bg-[#111] px-4 py-3">
                        {selectedChat.participants.map(
                            (participant) => {
                                const isAdmin =
                                    participant._id ===
                                    selectedChat.admin?._id;

                                const canRemove =
                                    isGroupAdmin &&
                                    participant._id !==
                                        user._id;

                                return (
                                    <div
                                        key={
                                            participant._id
                                        }
                                        className="flex items-center justify-between py-2"
                                    >
                                        <span className="text-sm text-white">
                                            {
                                                participant.fullName
                                            }

                                            {isAdmin &&
                                                " 👑"}
                                        </span>

                                        {canRemove && (
                                            <button
                                                onClick={() =>
                                                    handleRemoveParticipant(
                                                        participant._id
                                                    )
                                                }
                                                className="rounded bg-red-600 px-2 py-1 text-xs text-white transition hover:bg-red-700"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                );
                            }
                        )}
                    </div>
                )}
        </header>
    );
};

export default ChatHeader;