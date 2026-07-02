import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_SOCKET_URI, {
    withCredentials: true,
    autoConnect: false,
});

export default socket;