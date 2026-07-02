import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import { loginUser } from "../services/auth.service";
import { loginSuccess, setLoading } from "../features/auth/authSlice";

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        identifier: "",
        password: "",
    });

    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            dispatch(setLoading(true));

            const userData = {
                password: formData.password,
            };

            if (formData.identifier.includes("@")) {
                userData.email = formData.identifier;
            } else {
                userData.username = formData.identifier;
            }

            const response = await loginUser(userData);

            dispatch(loginSuccess(response.data.user));

            navigate("/");
        } catch (error) {
            console.log(error.response?.data?.message);
            dispatch(setLoading(false));
        }
    };

    return (
        <div>
            <h1>Login</h1>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="identifier"
                    placeholder="Email or Username"
                    value={formData.identifier}
                    onChange={handleChange}
                />

                <br />
                <br />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                />

                <br />
                <br />

                <button type="submit">
                    Login
                </button>
            </form>

            <br />

            <Link to="/register">
                Don't have an account? Register
            </Link>
        </div>
    );
};

export default Login;