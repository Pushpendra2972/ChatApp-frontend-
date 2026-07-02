import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
    getChats,
    createOrAccessChat,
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

    useEffect(() => {
        const fetchChats = async () => {
            try {
                dispatch(setChatLoading(true));

                const response = await getChats();

                dispatch(setChats(response.data));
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

        fetchChats();
    }, [dispatch]);

    const handleSearch = async () => {
        if (!search.trim()) return;

        try {
            const response = await searchUsers(search);

            setUsers(response.data);
        } catch (error) {
            console.log(error.response?.data?.message);
        }
    };

    const handleCreateChat = async (userId) => {
        try {
            const response = await createOrAccessChat(userId);

            dispatch(addChat(response.data));
            dispatch(setSelectedChat(response.data));

            setUsers([]);
            setSearch("");
        } catch (error) {
            console.log(error.response?.data?.message);
        }
    };

    if (loading) {
        return <h2>Loading Chats...</h2>;
    }

    return (
        <div
            style={{
                width: "300px",
                borderRight: "1px solid gray",
                padding: "10px",
            }}
        >
            <h2>Chats</h2>

            <input
                type="text"
                placeholder="Search user..."
                value={search}
                onChange={(e) =>
                    setSearch(e.target.value)
                }
            />

            <button onClick={handleSearch}>
                Search
            </button>

            <br />
            <br />

            {users.map((user) => (
                <div
                    key={user._id}
                    onClick={() =>
                        handleCreateChat(user._id)
                    }
                    style={{
                        cursor: "pointer",
                        padding: "8px",
                        borderBottom:
                            "1px solid lightgray",
                    }}
                >
                    <b>{user.fullName}</b>

                    <br />

                    @{user.username}
                </div>
            ))}

            <hr />

            {chats.map((chat) => (
                <ChatItem
                    key={chat._id}
                    chat={chat}
                />
            ))}
        </div>
    );
};

export default Sidebar;