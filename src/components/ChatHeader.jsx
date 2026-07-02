import { useSelector } from "react-redux";

const ChatHeader = () => {
    const { selectedChat, isTyping } = useSelector(
        (state) => state.chat
    );

    const { user } = useSelector(
        (state) => state.auth
    );

    if (!selectedChat) {
        return (
            <div
                style={{
                    padding: "15px",
                    borderBottom: "1px solid #ccc",
                }}
            >
                Select a chat to start messaging
            </div>
        );
    }

    const otherUser = selectedChat.isGroupChat
        ? null
        : selectedChat.participants.find(
              (participant) =>
                  participant._id !== user._id
          );

    const formatLastSeen = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleString([], {
            hour: "2-digit",
            minute: "2-digit",
            day: "numeric",
            month: "short",
        });
    };

    return (
        <div
            style={{
                padding: "15px",
                borderBottom: "1px solid #ccc",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
            }}
        >
            <div>
                <h3>
                    {selectedChat.isGroupChat
                        ? selectedChat.groupName
                        : otherUser?.fullName}
                </h3>

                {selectedChat.isGroupChat ? (
                    <small>
                        {selectedChat.participants.length} members
                    </small>
                ) : (
                    <small>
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
        </div>
    );
};

export default ChatHeader;