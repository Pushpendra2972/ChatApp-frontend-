import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import { registerUser } from "../services/auth.service";
import { setLoading } from "../features/auth/authSlice";

const Register = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: "",
        username: "",
        email: "",
        password: "",
        avatar: null,
    });

    const handleChange = (event) => {
        const { name, value, files } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: files ? files[0] : value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            dispatch(setLoading(true));

            const registrationData = new FormData();

            registrationData.append(
                "fullName",
                formData.fullName
            );

            registrationData.append(
                "username",
                formData.username
            );

            registrationData.append(
                "email",
                formData.email
            );

            registrationData.append(
                "password",
                formData.password
            );

            if (formData.avatar) {
                registrationData.append(
                    "avatar",
                    formData.avatar
                );
            }

            await registerUser(registrationData);

            navigate("/login");
        } catch (error) {
            console.log(
                error.response?.data?.message
            );

            dispatch(setLoading(false));
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] px-4 py-8 text-white">

            <div className="w-full max-w-md rounded-xl border border-[#292929] bg-[#181818] p-8 shadow-2xl">

                <h1 className="mb-6 text-center text-3xl font-bold">
                    Create Account
                </h1>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4"
                >

                    {/* Full Name */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-gray-300">
                            Full Name
                        </label>

                        <input
                            type="text"
                            name="fullName"
                            placeholder="Enter your full name"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                            className="rounded-lg border border-[#333] bg-[#222] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Username */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-gray-300">
                            Username
                        </label>

                        <input
                            type="text"
                            name="username"
                            placeholder="Choose a username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                            className="rounded-lg border border-[#333] bg-[#222] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-gray-300">
                            Email
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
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
                            placeholder="Create a password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="rounded-lg border border-[#333] bg-[#222] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Avatar */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-gray-300">
                            Profile Picture
                        </label>

                        <input
                            type="file"
                            name="avatar"
                            accept="image/*"
                            onChange={handleChange}
                            className="w-full cursor-pointer rounded-lg border border-[#333] bg-[#222] px-3 py-2 text-sm text-gray-300 file:mr-4 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-white hover:file:bg-blue-700"
                        />
                    </div>

                    {/* Register Button */}
                    <button
                        type="submit"
                        className="mt-2 rounded-lg bg-blue-600 py-3 font-semibold transition hover:bg-blue-700 active:scale-[0.98]"
                    >
                        Register
                    </button>

                </form>

                {/* Login Link */}
                <p className="mt-6 text-center text-sm text-gray-400">
                    Already have an account?{" "}

                    <Link
                        to="/login"
                        className="font-medium text-blue-400 hover:text-blue-300 hover:underline"
                    >
                        Login
                    </Link>
                </p>

            </div>

        </div>
    );
};

export default Register;