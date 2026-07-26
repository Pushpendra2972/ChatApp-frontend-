import api from "../api/axios";

export const sendMessage = async (
    chatId,
    content,
    attachments = []
) => {
    const formData = new FormData();

    formData.append("chatId", chatId);
    formData.append("content", content);

    attachments.forEach((file) => {
        formData.append("attachments", file);
    });

    const response = await api.post(
        "/messages",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );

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