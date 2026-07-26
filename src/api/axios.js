import axios from "axios";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URI,
    withCredentials: true,
});

// Token refresh state
let isRefreshing = false;
let failedQueue = [];

// Resolve or reject requests waiting for token refresh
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

        const isTokenExpired =
            error.response?.status === 401 &&
            error.response?.data?.message === "jwt expired";

        if (
            !isTokenExpired ||
            originalRequest._retry
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        // If token refresh is already in progress,
        // wait until it completes
        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({
                    resolve,
                    reject,
                });
            }).then(() => {
                return axiosInstance(originalRequest);
            });
        }

        isRefreshing = true;

        try {
            // Request a new access token
            await axiosInstance.post(
                "/users/refresh-token"
            );

            // Retry all waiting requests
            processQueue();

            // Retry the original request
            return axiosInstance(originalRequest);
        } catch (refreshError) {
            // Reject all waiting requests
            processQueue(refreshError);

            // Redirect user to login
            window.location.href = "/login";

            return Promise.reject(refreshError);
        } finally {
            isRefreshing = false;
        }
    }
);

export default axiosInstance;