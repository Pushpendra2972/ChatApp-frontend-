import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { logoutUser } from "../services/auth.service";

import { logoutSuccess } from "../features/auth/authSlice";
import { clearChats } from "../features/chat/chatSlice";
import { clearMessages } from "../features/message/messageSlice";

import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

import socket from "../socket/socket";

const Home = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logoutUser();

            socket.disconnect();
            localStorage.removeItem("selectedChatId");

            dispatch(logoutSuccess());
            dispatch(clearChats());
            dispatch(clearMessages());

            navigate("/login");
        } catch (error) {
            console.log(
                error.response?.data?.message
            );
        }
    };

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#0f0f0f] text-white">

            {/* Left Sidebar */}
            <Sidebar />

            {/* Right Side */}
            <main className="flex min-w-0 flex-1 flex-col">

                {/* Top Header */}
                <header className="flex h-16 shrink-0 items-center justify-end border-b border-[#292929] px-4">

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-600 px-4 py-2 font-medium transition hover:bg-red-700"
                    >
                        Logout
                    </button>

                </header>

                {/* Chat Area */}
                <div className="min-h-0 flex-1">
                    <ChatWindow />
                </div>

            </main>

        </div>
    );
};

export default Home;