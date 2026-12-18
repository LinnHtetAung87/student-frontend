import React, { useState } from 'react'
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FaSpinner } from 'react-icons/fa';

import { API_BASE_URL } from '../utils/api';
import { isValidEmail } from '../utils/helpers';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        if (!isValidEmail(email)) {
            setMessage('Please enter a valid email address.');
            return;
        }
        setLoading(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/api/auth/forgot-password`, { email: email.trim().toLowerCase() });
            setMessage(response.data.message || 'If an account with that email exists, a password reset link has been sent.');
        } catch {
            setMessage('If an account with that email exists, a password reset link has been sent.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-teal-600 to-gray-100 py-10 px-4'>
            <h2 className='font-pacific text-3xl text-white mb-6'>Student Management System</h2>
            <div className='bg-white p-6 rounded-lg shadow-md w-full max-w-sm'>
                <h2 className='text-2xl font-bold mb-4 text-center'>Forgot Password</h2>
                <p className='text-sm text-gray-600 mb-4 text-center'>
                    Enter your account email and we will send you a link to reset your password.
                </p>
                {message && (
                    <div className="bg-teal-50 border border-teal-400 text-teal-800 px-4 py-3 rounded relative mb-4" role="alert">
                        <span className="block sm:inline">{message}</span>
                    </div>
                )}
                <form onSubmit={handleSubmit} className='space-y-4'>
                    <div>
                        <label htmlFor="email" className='block text-sm font-medium text-gray-700 mb-1'>Email</label>
                        <input
                            type="email"
                            id="email"
                            autoComplete="email"
                            className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-gray-50 disabled:cursor-not-allowed'
                            placeholder="Enter Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>
                    <button
                        type="submit"
                        className='w-full bg-teal-600 text-white py-2 rounded-md hover:bg-teal-700 transition duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed'
                        disabled={loading}
                    >
                        {loading ? (<><FaSpinner className="animate-spin mr-2" /> Sending...</>) : 'Send Reset Link'}
                    </button>
                </form>
                <p className='text-center text-sm mt-4'>
                    <Link to="/login" className='text-teal-600 hover:underline'>Back to Login</Link>
                </p>
            </div>
        </div>
    );
};

export default ForgotPassword;
