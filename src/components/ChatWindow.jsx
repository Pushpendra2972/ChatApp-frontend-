import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

import socket from "../socket/socket";

import { markMessageAsRead } from "../services/message.service";
import {
    renameGroup,
    addParticipant,
    deleteGroupChat,
} from "../services/chat.service";
import { searchUsers } from "../services/user.serivce";

import {
    updateChat,
    setSelectedChat,
    setTyping,
    updateUserStatus,
    removeChat,
} from "../features/chat/chatSlice";

import {
    addMessage,
    updateMessage,
    editMessage,
    removeMessage,
} from "../features/message/messageSlice";

const ChatWindow = () => {
    const dispatch = useDispatch();

    const { user } = useSelector(
        (state) => state.auth
    );

    const { selectedChat } = useSelector(
        (state) => state.chat
    );

    const [showAddMember, setShowAddMember] =
        useState(false);

    const [search, setSearch] = useState("");
    const [users, setUsers] = useState([]);

    const handleAddParticipant = async (userId) => {
        try {
            const response = await addParticipant({
                chatId: selectedChat._id,
                userId,
            });

            const updatedChat = response.data;

            dispatch(updateChat(updatedChat));
            dispatch(setSelectedChat(updatedChat));

            closeAddMemberPanel();
        } catch (error) {
            console.log(
                error.response?.data?.message
            );
        }
    };

    const handleSearchUser = async () => {
        if (!search.trim()) return;

        try {
            const response = await searchUsers(search);

            setUsers(response.data);
        } catch (error) {
            console.log(
                error.response?.data?.message
            );
        }
    };

    const closeAddMemberPanel = () => {
        setShowAddMember(false);
        setSearch("");
        setUsers([]);
    };

    useEffect(() => {
        if (!selectedChat) {
            localStorage.removeItem("selectedChatId");
        }
    }, [selectedChat]);

    const handleRenameGroup = async () => {
        const newName = prompt(
            "Enter new group name"
        );

        if (!newName?.trim()) return;

        try {
            const response = await renameGroup({
                chatId: selectedChat._id,
                groupName: newName,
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

    const handleDeleteGroup = async () => {
    const confirmed = window.confirm(
        "Are you sure you want to delete this group?"
    );

    if (!confirmed) return;

    try {
        await deleteGroupChat(selectedChat._id);

        dispatch(removeChat(selectedChat._id));
        dispatch(setSelectedChat(null));
    } catch (error) {
        console.log(
            error.response?.data?.message
        );
    }
};

    useEffect(() => {
        if (!selectedChat) return;

        const handleUserStatus = (user) => {
            dispatch(updateUserStatus(user));
        };

        const handleMessageReceived = (message) => {
            if (
                message.chat._id ===
                selectedChat._id
            ) {
                dispatch(addMessage(message));
                markMessageAsRead(message._id);
            }

            dispatch(
                updateChat({
                    ...message.chat,
                    lastMessage: message,
                })
            );
        };

        const handleMessageSeen = (message) => {
            dispatch(updateMessage(message));
        };

        const handleTyping = () => {
            dispatch(setTyping(true));
        };

        const handleStopTyping = () => {
            dispatch(setTyping(false));
        };

        const handleMessageUpdated = (message) => {
            dispatch(editMessage(message));
        };

        const handleMessageDeleted = (message) => {
            dispatch(removeMessage(message));
        };

        socket.emit(
            "join-chat",
            selectedChat._id
        );

        socket.on(
            "message-received",
            handleMessageReceived
        );

        socket.on(
            "message-seen",
            handleMessageSeen
        );

        socket.on(
            "user-status-changed",
            handleUserStatus
        );

        socket.on(
            "typing",
            handleTyping
        );

        socket.on(
            "stop-typing",
            handleStopTyping
        );

        socket.on(
            "message-updated",
            handleMessageUpdated
        );

        socket.on(
            "message-deleted",
            handleMessageDeleted
        );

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
                "user-status-changed",
                handleUserStatus
            );

            socket.off(
                "typing",
                handleTyping
            );

            socket.off(
                "stop-typing",
                handleStopTyping
            );

            socket.off(
                "message-updated",
                handleMessageUpdated
            );

            socket.off(
                "message-deleted",
                handleMessageDeleted
            );
        };
    }, [selectedChat, dispatch]);

    if (!selectedChat) {
        return (
            <main className="flex min-h-0 flex-1 items-center justify-center bg-[#0f0f0f] text-[#888]">
                Select a chat to start messaging
            </main>
        );
    }

    const isGroupAdmin =
        selectedChat.isGroupChat &&
        selectedChat.admin?._id === user._id;

    return (
        <main className="flex min-h-0 h-full flex-col bg-[#0f0f0f]">

            <ChatHeader />

            {/* Admin Controls */}
            {isGroupAdmin && (
                <div className="flex gap-2.5 border-b border-[#292929] px-4 py-2.5">
                    <button
                        onClick={handleRenameGroup}
                        className="rounded bg-blue-600 px-3 py-2 text-sm text-white transition hover:bg-blue-700"
                    >
                        Rename Group
                    </button>

                    <button
                        onClick={() =>
                            setShowAddMember(true)
                        }
                        className="rounded bg-green-600 px-3 py-2 text-sm text-white transition hover:bg-green-700"
                    >
                        Add Member
                    </button>

                    <button
                         onClick={handleDeleteGroup}
                         className="rounded bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                     >
                         Delete Group
                     </button>
                </div>
            )}

            {/* Add Member Panel */}
            {showAddMember && (
                <div className="m-2.5 rounded-lg border border-[#333] bg-[#181818] p-4">

                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Search user..."
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                            className="min-w-0 flex-1 rounded border border-[#333] bg-[#222] px-3 py-2 text-white outline-none focus:border-blue-500"
                        />

                        <button
                            onClick={
                                handleSearchUser
                            }
                            className="rounded bg-blue-600 px-3 py-2 text-sm transition hover:bg-blue-700"
                        >
                            Search
                        </button>

                        <button
                            onClick={
                                closeAddMemberPanel
                            }
                            className="rounded bg-red-600 px-3 py-2 text-sm transition hover:bg-red-700"
                        >
                            Close
                        </button>
                    </div>

                    <hr className="my-3 border-[#333]" />

                    {users.map((user) => (
                        <div
                            key={user._id}
                            className="flex items-center justify-between border-b border-[#292929] py-2"
                        >
                            <div>
                                <b className="text-white">
                                    {user.fullName}
                                </b>

                                <br />

                                <small className="text-[#888]">
                                    @{user.username}
                                </small>
                            </div>

                            <button
                                onClick={() =>
                                    handleAddParticipant(
                                        user._id
                                    )
                                }
                                className="rounded bg-green-600 px-3 py-1.5 text-sm transition hover:bg-green-700"
                            >
                                Add
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Messages */}
            <MessageList />

            {/* Input */}
            <MessageInput />

        </main>
    );
};

export default ChatWindow;