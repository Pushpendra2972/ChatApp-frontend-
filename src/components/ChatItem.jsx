import { useDispatch, useSelector } from "react-redux";

import { setSelectedChat } from "../features/chat/chatSlice";

const ChatItem = ({ chat }) => {
    const dispatch = useDispatch();

    const { user } = useSelector(
        (state) => state.auth
    );

    const { selectedChat } = useSelector(
        (state) => state.chat
    );

    const isSelected =
        selectedChat?._id === chat._id;

    const otherUser = chat.isGroupChat
        ? null
        : chat.participants.find(
              (participant) =>
                  participant._id !== user?._id
          );

    const getChatName = () => {
        if (chat.isGroupChat) {
            return chat.groupName;
        }

        return otherUser?.fullName;
    };

    const getLastMessage = () => {
        if (!chat.lastMessage) {
            return "No messages yet";
        }

        const { sender, content } =
            chat.lastMessage;

        if (!sender) {
            return content;
        }

        const senderName =
            sender._id === user._id
                ? "You"
                : sender.fullName;

        const messageContent =
            content || "📎 Attachment";

        return `${senderName}: ${messageContent}`;
    };

    const handleSelectChat = () => {
        localStorage.setItem(
            "selectedChatId",
            chat._id
        );

        dispatch(setSelectedChat(chat));
    };

    return (
        <div
            onClick={handleSelectChat}
            className={`
                cursor-pointer
                border-b border-[#292929]
                px-[18px] py-[14px]
                transition-colors duration-200
                ${
                    isSelected
                        ? "bg-[#263b5c]"
                        : "bg-[#151515] hover:bg-[#1f1f1f]"
                }
            `}
        >
            <div className="mb-1.5 flex items-center gap-2.5 font-semibold text-white">

                <span className="text-xl">
                    {chat.isGroupChat
                        ? "👥"
                        : "👤"}
                </span>

                <span>
                    {getChatName()}
                </span>

            </div>

            <p className="m-0 overflow-hidden text-ellipsis whitespace-nowrap text-[13px] text-zinc-400">
                {getLastMessage()}
            </p>
        </div>
    );
};

export default ChatItem;