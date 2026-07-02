import axios from "axios";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URI,
    withCredentials: true,
});

// for new access token 
let isRefreshing = false;

let failedQueue = [];

const processQueue = (error) => {

    failedQueue.forEach(({ resolve, reject }) => {

        if (error) {
            reject(error);
        } else {
            resolve();
        }

    });

    failedQueue = [];

};

axiosInstance.interceptors.response.use(

    (response) => response,

    async (error) => {

        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            error.response?.data?.message === "jwt expired" &&
            !originalRequest._retry
        ) {

            originalRequest._retry = true;

            if (isRefreshing) {

                return new Promise((resolve, reject) => {

                    failedQueue.push({ resolve, reject });

                }).then(() => axiosInstance(originalRequest));

            }

            isRefreshing = true;

            try {

                await axiosInstance.post("/users/refresh-token");

                processQueue();

                return axiosInstance(originalRequest);

            } catch (refreshError) {

                processQueue(refreshError);

                window.location.href = "/login";

                return Promise.reject(refreshError);

            } finally {

                isRefreshing = false;

            }

        }

        return Promise.reject(error);

    }

);

export default axiosInstance;