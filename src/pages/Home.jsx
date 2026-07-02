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

            dispatch(logoutSuccess());
            dispatch(clearChats());
            dispatch(clearMessages());

            navigate("/login");
        } catch (error) {
            console.log(error.response?.data?.message);
        }
    };

    return (
        <div
            style={{
                display: "flex",
                height: "100vh",
            }}
        >
            <Sidebar />

            <div
                style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <button
                    onClick={handleLogout}
                    style={{
                        alignSelf: "flex-end",
                        margin: "10px",
                    }}
                >
                    Logout
                </button>

                <ChatWindow />
            </div>
        </div>
    );
};

export default Home;