import api from "../api/axios";

export const sendMessage = async (chatId, content, attachments = []) => {
    const response = await api.post("/messages", {
        chatId,
        content,
        attachments,
    });

    return response.data;
};

export const getMessages = async (chatId) => {
    const response = await api.get(`/messages/${chatId}`);
    return response.data;
};

export const editMessage = async (messageId, content) => {
    const response = await api.patch(`/messages/${messageId}`, {
        content,
    });

    return response.data;
};

export const deleteMessage = async (messageId) => {
    const response = await api.delete(`/messages/${messageId}`);
    return response.data;
};

export const markMessageAsRead = async (messageId) => {
    const response = await api.patch(`/messages/${messageId}/read`);
    return response.data;
};