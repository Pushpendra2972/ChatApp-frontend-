import { useDispatch, useSelector } from "react-redux";

import { setSelectedChat } from "../features/chat/chatSlice";

const ChatItem = ({ chat }) => {
    const dispatch = useDispatch();

    const { user } = useSelector((state) => state.auth);
    const { selectedChat } = useSelector((state) => state.chat);

    const otherUser = chat.isGroupChat
        ? null
        : chat.participants.find(
              (participant) => participant._id !== user?._id
          );

    const handleSelectChat = () => {
        dispatch(setSelectedChat(chat));
    };

    return (
        <div
            onClick={handleSelectChat}
            style={{
                padding: "10px",
                borderBottom: "1px solid #ccc",
                cursor: "pointer",
                background:
                    selectedChat?._id === chat._id
                        ? "#e6f3ff"
                        : "white",
            }}
        >
            <strong>
                {chat.isGroupChat
                    ? chat.groupName
                    : otherUser?.fullName}
            </strong>

            <br />

            <small>
                {chat.lastMessage?.content ||
                    "No messages yet"}
            </small>
        </div>
    );
};

export default ChatItem;