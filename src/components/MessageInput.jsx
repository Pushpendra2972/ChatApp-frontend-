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

    const [content, setContent] = useState("");
    const [typing, setTyping] = useState(false);

    const typingTimer = useRef(null);

    const handleTyping = (e) => {
        setContent(e.target.value);

        if (!selectedChat) return;

        if (!typing) {
            setTyping(true);
            socket.emit("typing", selectedChat._id);
        }

        clearTimeout(typingTimer.current);

        typingTimer.current = setTimeout(() => {
            socket.emit(
                "stop-typing",
                selectedChat._id
            );

            setTyping(false);
        }, 1500);
    };

    const handleSend = async () => {
        if (!selectedChat) {
            return alert("Select a chat first");
        }

        if (!content.trim()) {
            return;
        }

        try {
            const response = await sendMessage(
                selectedChat._id,
                content
            );

            dispatch(addMessage(response.data));

            const updatedChat = {
                ...selectedChat,
                lastMessage: response.data,
            };

            dispatch(updateChat(updatedChat));
            dispatch(setSelectedChat(updatedChat));


            socket.emit(
                "stop-typing",
                selectedChat._id
            );

            setTyping(false);
            setContent("");
        } catch (error) {
            console.log(
                error.response?.data?.message
            );
        }
    };

    return (
        <div
            style={{
                display: "flex",
                gap: "10px",
                padding: "10px",
                borderTop: "1px solid #ccc",
            }}
        >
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
                style={{
                    flex: 1,
                    padding: "10px",
                }}
            />

            <button onClick={handleSend}>
                Send
            </button>
        </div>
    );
};

export default MessageInput;