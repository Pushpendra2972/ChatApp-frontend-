import api from "../api/axios";

export const loginUser = async (userData) => {
    const response = await api.post("/users/login", userData);
    return response.data;
};

export const logoutUser = async () => {
    const response = await api.post("/users/logout");
    return response.data;
};

export const getCurrentUser = async () => {
    const response = await api.get("/users/current-user");
    return response.data;
};

export const registerUser = async (data) => {
    const response = await api.post("/users/register", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });

    return response.data;
};