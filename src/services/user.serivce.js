import api from "../api/axios";

export const searchUsers = async (search) => {
    const response = await api.get(`/users/search?search=${search}`);
    return response.data;
};