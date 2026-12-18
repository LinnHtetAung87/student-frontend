import React, { useState } from 'react'
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { FaSpinner } from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') || '';
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setLoading(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/api/auth/reset-password`, { token, newPassword });
            setSuccess(response.data.message || 'Password has been reset. You can now log in.');
        } catch (error) {
            if (error.response && error.response.data && error.response.data.error) {
                setError(error.response.data.error);
            } else {
                setError('Server Error. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-teal-600 to-gray-100 py-10 px-4'>
            <h2 className='font-pacific text-3xl text-white mb-6'>Student Management System</h2>
            <div className='bg-white p-6 rounded-lg shadow-md w-full max-w-sm'>
                <h2 className='text-2xl font-bold mb-4 text-center'>Reset Password</h2>
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <strong className="font-bold">Error! </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}
                {success ? (
                    <div>
                        <div className="bg-teal-50 border border-teal-400 text-teal-800 px-4 py-3 rounded relative mb-4" role="alert">
                            <span className="block sm:inline">{success}</span>
                        </div>
                        <p className='text-center text-sm'>
                            <Link to="/login" className='text-teal-600 hover:underline'>Go to Login</Link>
                        </p>
                    </div>
                ) : !token ? (
                    <div>
                        <p className='text-sm text-gray-600 mb-4 text-center'>
                            This reset link is missing its token. Please request a new link.
                        </p>
                        <p className='text-center text-sm'>
                            <Link to="/forgot-password" className='text-teal-600 hover:underline'>Request a new reset link</Link>
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className='space-y-4'>
                        <div>
                            <label htmlFor="newPassword" className='block text-sm font-medium text-gray-700 mb-1'>New Password</label>
                            <input
                                type="password"
                                id="newPassword"
                                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-gray-50 disabled:cursor-not-allowed'
                                placeholder="********"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label htmlFor="confirmPassword" className='block text-sm font-medium text-gray-700 mb-1'>Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-gray-50 disabled:cursor-not-allowed'
                                placeholder="********"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>
                        <button
                            type="submit"
                            className='w-full bg-teal-600 text-white py-2 rounded-md hover:bg-teal-700 transition duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed'
                            disabled={loading}
                        >
                            {loading ? (<><FaSpinner className="animate-spin mr-2" /> Resetting...</>) : 'Reset Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;
