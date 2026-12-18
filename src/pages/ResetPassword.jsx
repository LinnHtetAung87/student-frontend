import React, { useState } from 'react'
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { FaSpinner, FaEye, FaEyeSlash } from 'react-icons/fa';

import { API_BASE_URL } from '../utils/api';
import { getApiErrorMessage } from '../utils/helpers';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') || '';
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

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
            setError(getApiErrorMessage(error, 'Could not reset your password. The link may have expired - please request a new one.'));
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
                            <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="newPassword"
                                autoComplete="new-password"
                                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-gray-50 disabled:cursor-not-allowed'
                                placeholder="********"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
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
                            <p className='text-xs text-gray-500 mt-1'>At least 6 characters.</p>
                        </div>
                        <div>
                            <label htmlFor="confirmPassword" className='block text-sm font-medium text-gray-700 mb-1'>Confirm Password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                id="confirmPassword"
                                autoComplete="new-password"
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
