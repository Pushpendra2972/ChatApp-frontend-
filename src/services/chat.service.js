import api from "../api/axios";

export const getChats = async () => {
    const response = await api.get("/chats");
    return response.data;
};

export const createOrAccessChat = async (userId) => {
    const response = await api.post("/chats", { userId });
    return response.data;
};

export const createGroupChat = async (data) => {
    const response = await api.post("/chats/group", data);
    return response.data;
};

export const renameGroup = async (data) => {
    const response = await api.patch("/chats/rename", data);
    return response.data;
};

export const addParticipant = async (data) => {
    const response = await api.patch("/chats/add", data);
    return response.data;
};

export const removeParticipant = async (data) => {
    const response = await api.patch("/chats/remove", data);
    return response.data;
};

// export const deleteGroupChat = async (chatId) => {
//     const response = await api.delete(
//         "/chats/delete-group",
//         {
//             data: {
//                 chatId,
//             },
//         }
//     );

//     return response.data;
// };
