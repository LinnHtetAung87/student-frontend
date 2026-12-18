import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FaSpinner, FaEye, FaEyeSlash } from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import { isValidEmail, getApiErrorMessage } from '../utils/helpers';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(true);
    const [error, setError] = useState(null)
    const { user, loading: authLoading, login } = useAuth()
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const dashboardFor = (role) => (role === 'admin' ? '/admin-dashboard' : '/student-dashboard');

    // Already signed in? Skip the login form.
    useEffect(() => {
        if (!authLoading && user) {
            navigate(dashboardFor(user.role), { replace: true });
        }
    }, [authLoading, user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null);
        if (!isValidEmail(email)) {
            setError('Please enter a valid email address.');
            return;
        }
        if (!password) {
            setError('Please enter your password.');
            return;
        }
        setLoading(true);
        try {
            const response = await axios.post(
                `${API_BASE_URL}/api/auth/login`,
                { email: email.trim().toLowerCase(), password }
            );
            if (response.data.success) {
                login(response.data.user, response.data.token, remember)
                // Return to the page the user originally asked for, if it is
                // an internal path this role is allowed to see.
                const from = location.state?.from;
                const home = dashboardFor(response.data.user.role);
                const target = typeof from === 'string' && from.startsWith(home) ? from : home;
                navigate(target, { replace: true })
            } else {
                setError(response.data.error || response.data.message || 'Login failed. Please try again.')
            }
        } catch (error) {
            setError(getApiErrorMessage(error, 'Login failed. Please try again.'))
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-teal-600 to-gray-100 py-10 px-4'>
            <h2 className='font-pacific text-3xl text-white mb-6 text-center'>
                Student Management System
            </h2>
            <div className='bg-white p-6 rounded-lg shadow-md w-full max-w-sm'>
                <h2 className='text-2xl font-bold mb-4 text-center'>Login</h2>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <strong className="font-bold">Error! </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}
                <form onSubmit={handleSubmit} className='space-y-4' noValidate>
                    <div>
                        <label htmlFor="email" className='block text-sm font-medium text-gray-700 mb-1'>Email</label>
                        <input
                            type="email"
                            id="email"
                            autoComplete="email"
                            className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-gray-50 disabled:cursor-not-allowed'
                            placeholder="Enter Email"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); setError(null); }}
                            required
                            disabled={loading}
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className='block text-sm font-medium text-gray-700 mb-1'>Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                autoComplete="current-password"
                                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 pr-10 disabled:bg-gray-50 disabled:cursor-not-allowed'
                                placeholder="********"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); setError(null); }}
                                required
                                disabled={loading}
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>
                    <div className="mb-4 flex items-center justify-between">
                        <label className='inline-flex items-center text-gray-700'>
                            <input
                                type="checkbox"
                                id="remember"
                                className="mr-2 h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                                checked={remember}
                                onChange={(e) => setRemember(e.target.checked)}
                                disabled={loading}
                            />
                            <span>Remember me</span>
                        </label>
                        <Link to='/forgot-password' className='text-teal-600 hover:underline text-sm'>Forgot password?</Link>
                    </div>
                    <button
                        type="submit"
                        className='w-full bg-teal-600 text-white py-2 rounded-md hover:bg-teal-700 transition duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed'
                        disabled={loading}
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
