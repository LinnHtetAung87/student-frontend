import React, { useState } from 'react'
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { FaSpinner, FaEye, FaEyeSlash } from 'react-icons/fa'; // Import spinner and eye icons

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null)
    const {login} = useAuth()
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false); // New loading state for form submission
    const [showPassword, setShowPassword] = useState(false); // State for password visibility
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null); // Clear previous errors
        setLoading(true); // Set loading to true on submission
        // alert("Ok")
        try {
            const response = await axios.post(
                `${API_BASE_URL}/api/auth/login`,
                { email, password }
            );
            if (response.data.success) {
                login(response.data.user, response.data.token)
                localStorage.setItem("token", response.data.token)
                if(response.data.user.role === "admin") {
                    navigate('/admin-dashboard')
                } else {
                    navigate("/student-dashboard")
                }
            }
        } catch (error) {
            // console.log("Full error:", error);
            if (error.response && !error.response.data.success) {
                setError(error.response.data.error)
            } else {
                setError("Server Error")
            }
        }
    };

    return (
        <div className='flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-teal-600 to-gray-100 py-10 px-4'>
            <h2 className='font-pacific text-3xl text-white mb-6'>
                Student Management System
            </h2>
            <div className='bg-white p-6 rounded-lg shadow-md w-full max-w-sm'>
                <h2 className='text-2xl font-bold mb-4 text-center'>Login</h2>

                {/* Enhanced Error Display */}
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <strong className="font-bold">Error! </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}
                <form onSubmit={handleSubmit} className='space-y-4'>
                    <div>
                        <label htmlFor="email" className='block text-sm font-medium text-gray-700 mb-1'>Email</label>
                        <input
                            type="email"
                            id="email"
                            className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-gray-50 disabled:cursor-not-allowed'
                            placeholder="Enter Email"
                            onChange={(e) => { setEmail(e.target.value); setError(null); }} // Clear error on type
                            required
                            disabled={loading} // Disable during loading
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className='block text-sm font-medium text-gray-700 mb-1'>Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "password" : "text"}
                                id="password"
                                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10 disabled:bg-gray-50 disabled:cursor-not-allowed'
                                placeholder="********"
                                onChange={(e) => { setPassword(e.target.value); setError(null); }} // Clear error on type
                                required
                                disabled={loading} // Disable during loading
                            />
                            <span
                                className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>
                    </div>
                    {/* Remember Me and Forgot Password */}
                    <div className="mb-4 flex items-center justify-between">
                        <label className='inline-flex items-center text-gray-700'>
                            <input type="checkbox" id="remember" className="mr-2 h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded" disabled={loading} />
                            <span>Remember me</span>
                        </label>
                        <Link to='/forgot-password' className='text-teal-600 hover:underline text-sm'>Forgot password?</Link>
                    </div>
                    <button
                        type="submit"
                        className='w-full bg-teal-600 text-white py-2 rounded-md hover:bg-teal-700 transition duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed'
                        disabled={loading} // Disable button when loading
                    >
                        {loading ? (
                            <>
                                <FaSpinner className="animate-spin mr-2" /> Logging in...
                            </>
                        ) : (
                            'Login'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
