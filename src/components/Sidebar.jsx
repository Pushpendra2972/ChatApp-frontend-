import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    getChats,
    createOrAccessChat,
    createGroupChat,
} from "../services/chat.service.js";

import { searchUsers } from "../services/user.serivce.js";

import {
    setChats,
    addChat,
    setSelectedChat,
    setChatLoading,
    setChatError,
} from "../features/chat/chatSlice";

import ChatItem from "./ChatItem";

const Sidebar = () => {
    const dispatch = useDispatch();

    const { chats, loading } = useSelector(
        (state) => state.chat
    );

    const [search, setSearch] = useState("");
    const [users, setUsers] = useState([]);

    const [showGroupForm, setShowGroupForm] =
        useState(false);

    const [groupName, setGroupName] = useState("");
    const [selectedUsers, setSelectedUsers] =
        useState([]);

    useEffect(() => {
        fetchChats();
    }, []);

    const fetchChats = async () => {
        try {
            dispatch(setChatLoading(true));

            const response = await getChats();
            const chats = response.data;

            dispatch(setChats(chats));
            restoreSelectedChat(chats);
        } catch (error) {
            dispatch(
                setChatError(
                    error.response?.data?.message
                )
            );
        } finally {
            dispatch(setChatLoading(false));
        }
    };

    const restoreSelectedChat = (chats) => {
        const selectedChatId =
            localStorage.getItem("selectedChatId");

        if (!selectedChatId) return;

        const selectedChat = chats.find(
            (chat) => chat._id === selectedChatId
        );

        if (selectedChat) {
            dispatch(setSelectedChat(selectedChat));
        } else {
            localStorage.removeItem("selectedChatId");
        }
    };

    const handleSearch = async () => {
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

    const clearSearch = () => {
        setUsers([]);
        setSearch("");
    };

    const handleCreateChat = async (userId) => {
        try {
            const response =
                await createOrAccessChat(userId);

            dispatch(addChat(response.data));

            dispatch(
                setSelectedChat(response.data)
            );

            clearSearch();
        } catch (error) {
            console.log(
                error.response?.data?.message
            );
        }
    };

    const toggleUserSelection = (userId) => {
        setSelectedUsers((previousUsers) =>
            previousUsers.includes(userId)
                ? previousUsers.filter(
                      (id) => id !== userId
                  )
                : [...previousUsers, userId]
        );
    };

    const resetGroupForm = () => {
        setShowGroupForm(false);
        setGroupName("");
        setSelectedUsers([]);
        clearSearch();
    };

    const handleCreateGroup = async () => {
        if (!groupName.trim()) {
            return alert("Enter group name");
        }

        if (selectedUsers.length < 2) {
            return alert(
                "Select at least 2 members"
            );
        }

        try {
            const response = await createGroupChat({
                groupName,
                participants: selectedUsers,
            });

            dispatch(addChat(response.data));

            dispatch(
                setSelectedChat(response.data)
            );

            resetGroupForm();
        } catch (error) {
            console.log(
                error.response?.data?.message
            );
        }
    };

    if (loading) {
        return (
            <aside className="flex h-screen w-80 flex-col border-r border-zinc-800 bg-[#151515] text-white">
                <p className="p-5 text-zinc-400">
                    Loading chats...
                </p>
            </aside>
        );
    }

    return (
        <aside className="flex h-screen w-80 flex-col border-r border-zinc-800 bg-[#151515] text-white">

            {/* Sidebar Header */}
            <div className="border-b border-zinc-800 p-5">

                <h2 className="mb-4 text-2xl font-semibold">
                    Chats
                </h2>

                <div className="flex gap-2">

                    <input
                        type="text"
                        placeholder="Search user..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        className="min-w-0 flex-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-white outline-none placeholder:text-zinc-500 focus:border-blue-500"
                    />

                    <button
                        onClick={handleSearch}
                        className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium transition hover:bg-blue-700"
                    >
                        Search
                    </button>

                </div>

                <button
                    onClick={() =>
                        setShowGroupForm(true)
                    }
                    className="mt-4 w-full rounded-md bg-zinc-800 py-2.5 text-sm font-medium transition hover:bg-zinc-700"
                >
                    + Create Group
                </button>

            </div>

            {/* Search Results */}
            {users.length > 0 && (
                <div className="border-b border-zinc-800 p-2">

                    {users.map((user) => (
                        <div
                            key={user._id}
                            className="rounded-md p-2.5 transition hover:bg-zinc-800"
                        >
                            {showGroupForm ? (
                                <label className="flex cursor-pointer items-center gap-2">

                                    <input
                                        type="checkbox"
                                        checked={selectedUsers.includes(
                                            user._id
                                        )}
                                        onChange={() =>
                                            toggleUserSelection(
                                                user._id
                                            )
                                        }
                                        className="h-4 w-4 accent-blue-600"
                                    />

                                    <span>
                                        {user.fullName}
                                    </span>

                                </label>
                            ) : (
                                <div
                                    onClick={() =>
                                        handleCreateChat(
                                            user._id
                                        )
                                    }
                                    className="flex cursor-pointer flex-col gap-1"
                                >
                                    <strong>
                                        {user.fullName}
                                    </strong>

                                    <small className="text-sm text-zinc-400">
                                        @{user.username}
                                    </small>
                                </div>
                            )}
                        </div>
                    ))}

                </div>
            )}

            {/* Create Group Form */}
            {showGroupForm && (
                <div className="border-b border-zinc-800 p-3">

                    <input
                        type="text"
                        placeholder="Group Name"
                        value={groupName}
                        onChange={(e) =>
                            setGroupName(
                                e.target.value
                            )
                        }
                        className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-white outline-none placeholder:text-zinc-500 focus:border-blue-500"
                    />

                    <div className="mt-2.5 flex gap-2">

                        <button
                            onClick={
                                handleCreateGroup
                            }
                            className="flex-1 rounded-md bg-green-600 py-2 text-sm font-medium transition hover:bg-green-700"
                        >
                            Create
                        </button>

                        <button
                            onClick={resetGroupForm}
                            className="flex-1 rounded-md bg-red-600 py-2 text-sm font-medium transition hover:bg-red-700"
                        >
                            Cancel
                        </button>

                    </div>

                </div>
            )}

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto">

                {chats.map((chat) => (
                    <ChatItem
                        key={chat._id}
                        chat={chat}
                    />
                ))}

            </div>

        </aside>
    );
};

export default Sidebar;