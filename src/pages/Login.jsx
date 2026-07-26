import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import { loginUser } from "../services/auth.service";

import {
    loginSuccess,
    setLoading,
} from "../features/auth/authSlice";

import socket from "../socket/socket";

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        identifier: "",
        password: "",
    });

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            dispatch(setLoading(true));

            const loginData = {
                password: formData.password,
            };

            if (formData.identifier.includes("@")) {
                loginData.email = formData.identifier;
            } else {
                loginData.username =
                    formData.identifier;
            }

            const response = await loginUser(loginData);

            const loggedInUser =
                response.data.user;

            dispatch(loginSuccess(loggedInUser));

            const handleSocketSetup = () => {
                socket.emit(
                    "setup",
                    loggedInUser._id
                );

                navigate("/");
            };

            if (!socket.connected) {
                socket.connect();

                socket.once(
                    "connect",
                    handleSocketSetup
                );
            } else {
                handleSocketSetup();
            }
        } catch (error) {
            console.log(
                error.response?.data?.message
            );

            dispatch(setLoading(false));
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4 text-white">

            <div className="w-full max-w-md rounded-xl border border-[#292929] bg-[#181818] p-8 shadow-2xl">

                <h1 className="mb-6 text-center text-3xl font-bold">
                    Login
                </h1>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5"
                >

                    {/* Email / Username */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-gray-300">
                            Email or Username
                        </label>

                        <input
                            type="text"
                            name="identifier"
                            placeholder="Enter email or username"
                            value={formData.identifier}
                            onChange={handleChange}
                            required
                            className="rounded-lg border border-[#333] bg-[#222] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Password */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-gray-300">
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Enter password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="rounded-lg border border-[#333] bg-[#222] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Login Button */}
                    <button
                        type="submit"
                        className="rounded-lg bg-blue-600 py-3 font-semibold transition hover:bg-blue-700 active:scale-[0.98]"
                    >
                        Login
                    </button>

                </form>

                {/* Register Link */}
                <p className="mt-6 text-center text-sm text-gray-400">
                    Don't have an account?{" "}

                    <Link
                        to="/register"
                        className="font-medium text-blue-400 hover:text-blue-300 hover:underline"
                    >
                        Register
                    </Link>
                </p>

            </div>

        </div>
    );
};

export default Login;