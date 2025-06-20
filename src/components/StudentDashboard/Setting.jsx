import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { FaLock, FaCheckCircle, FaExclamationTriangle, FaEye, FaEyeSlash } from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const Setting = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [setting, setSetting] = useState({
        userId: user?._id,
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [loading, setLoading] = useState(false); // Controls form submission loading
    const [fullScreenLoading, setFullScreenLoading] = useState(false); // Controls full-screen overlay
    const [submitError, setSubmitError] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState(null);

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setSetting({ ...setting, [name]: value });
        if (validationErrors[name]) {
            setValidationErrors(prev => ({ ...prev, [name]: null }));
        }
        if (name === 'newPassword' || name === 'confirmPassword') {
            if (submitError === "New password and confirm password do not match.") {
                setSubmitError(null);
            }
        }
    };

    const validateForm = () => {
        const errors = {};
        if (!setting.oldPassword) {
            errors.oldPassword = "Old password is required.";
        }
        if (!setting.newPassword) {
            errors.newPassword = "New password is required.";
        } else if (setting.newPassword.length < 6) {
            errors.newPassword = "New password must be at least 6 characters long.";
        }
        if (!setting.confirmPassword) {
            errors.confirmPassword = "Confirm password is required.";
        } else if (setting.newPassword !== setting.confirmPassword) {
            errors.confirmPassword = "New password and confirm password do not match.";
            errors.newPassword = errors.newPassword || "New password and confirm password do not match.";
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError(null);
        setSuccessMessage(null);

        if (!validateForm()) return;

        setLoading(true); // Start button loading
        setFullScreenLoading(true); // Start full-screen loading

        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("Authentication token not found. Please log in.");

            const response = await axios.put(
                "${API_BASE_URL}/api/setting/change-password",
                setting,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                setSuccessMessage("Password changed successfully!");
                setSetting({
                    userId: user?._id,
                    oldPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                });
                setValidationErrors({});

                let redirectToPath = "/";
                if (user && user.role) {
                    if (user.role === 'admin') redirectToPath = "/admin-dashboard";
                    else if (user.role === 'student') redirectToPath = "/student-dashboard";
                }

                // Keep full screen loading for a short duration even after success, then navigate
                setTimeout(() => {
                    setFullScreenLoading(false); // Hide full-screen loading
                    navigate(redirectToPath);
                }, 1500);

            } else {
                setSubmitError(response.data.error || "Failed to change password. Please try again.");
                setFullScreenLoading(false); // Hide full-screen loading on error
            }
        } catch (error) {
            console.error("Error changing password:", error);
            if (error.response?.data?.error) {
                setSubmitError(error.response.data.error);
            } else {
                setSubmitError("An unexpected error occurred. Please check your network and try again.");
            }
            setFullScreenLoading(false); // Hide full-screen loading on network error
        } finally {
            setLoading(false); // Always stop button loading
        }
    };

    // --- Full-screen Loading Overlay ---
    if (fullScreenLoading) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-gray-200 bg-opacity-75 z-50">
                <div className="flex flex-col items-center p-8 bg-white rounded-lg shadow-xl">
                    <div className="spinner-teal-blue text-5xl mb-4" style={{ width: '48px', height: '48px', borderWidth: '6px' }}></div>
                    <p className="text-xl font-semibold text-gray-700">Changing Password...</p>
                    <p className="text-sm text-gray-500 mt-2">Please wait while your password is updated.</p>
                </div>
            </div>
        );
    }

    return (
        <div className='max-w-md mx-auto mt-10 bg-white p-8 rounded-xl shadow-2xl border border-gray-100 animate-fade-in'>
            <h2 className='text-3xl font-extrabold text-gray-800 mb-8 text-center flex items-center justify-center gap-3'>
                <FaLock className="text-teal-600" /> Change Password
            </h2>

            <div aria-live="polite" className="sr-only">
                {successMessage && `Success: ${successMessage}`}
                {submitError && `Error: ${submitError}`}
                {Object.values(validationErrors).map((err, i) => err && <span key={i}>{err}</span>)}
            </div>

            {successMessage && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-bounce-in" role="alert">
                    <FaCheckCircle className="text-green-500 text-xl" />
                    <span className="font-semibold">{successMessage}</span>
                </div>
            )}

            {submitError && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-fade-in" role="alert">
                    <FaExclamationTriangle className="text-red-500 text-xl" />
                    <span className="font-semibold">Error:</span> {submitError}
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate className='space-y-6'>

                {/* Old Password */}
                <div>
                    <label htmlFor='oldPassword' className='block text-sm font-medium text-gray-700 mb-1'>
                        Old Password
                    </label>
                    <div className="relative">
                        <input
                            type={showOldPassword ? "text" : "password"}
                            id='oldPassword'
                            name='oldPassword'
                            placeholder='Enter your old password'
                            onChange={handleChange}
                            value={setting.oldPassword}
                            className={`mt-1 w-full p-2 pr-10 border rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150 ${validationErrors.oldPassword ? 'border-red-500' : 'border-gray-300'}`}
                            required
                            disabled={loading}
                            aria-invalid={validationErrors.oldPassword ? "true" : "false"}
                            aria-describedby="old-password-error"
                        />
                        <span
                            className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500"
                            onClick={() => setShowOldPassword(!showOldPassword)}
                            aria-label={showOldPassword ? "Hide password" : "Show password"}
                            tabIndex="0"
                            role="button"
                        >
                            {showOldPassword ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>
                    {validationErrors.oldPassword && (
                        <p id="old-password-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                            <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.oldPassword}
                        </p>
                    )}
                </div>

                {/* New Password */}
                <div>
                    <label htmlFor='newPassword' className='block text-sm font-medium text-gray-700 mb-1'>
                        New Password
                    </label>
                    <div className="relative">
                        <input
                            type={showNewPassword ? "text" : "password"}
                            id='newPassword'
                            name='newPassword'
                            placeholder='Enter your new password'
                            onChange={handleChange}
                            value={setting.newPassword}
                            className={`mt-1 w-full p-2 pr-10 border rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150 ${validationErrors.newPassword ? 'border-red-500' : 'border-gray-300'}`}
                            required
                            disabled={loading}
                            aria-invalid={validationErrors.newPassword ? "true" : "false"}
                            aria-describedby="new-password-error"
                        />
                        <span
                            className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            aria-label={showNewPassword ? "Hide password" : "Show password"}
                            tabIndex="0"
                            role="button"
                        >
                            {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>
                    {validationErrors.newPassword && (
                        <p id="new-password-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                            <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.newPassword}
                        </p>
                    )}
                </div>

                {/* Confirm Password */}
                <div>
                    <label htmlFor='confirmPassword' className='block text-sm font-medium text-gray-700 mb-1'>
                        Confirm Password
                    </label>
                    <div className="relative">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            id='confirmPassword'
                            name='confirmPassword'
                            placeholder='Confirm your new password'
                            onChange={handleChange}
                            value={setting.confirmPassword}
                            className={`mt-1 w-full p-2 pr-10 border rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150 ${validationErrors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
                            required
                            disabled={loading}
                            aria-invalid={validationErrors.confirmPassword ? "true" : "false"}
                            aria-describedby="confirm-password-error"
                        />
                        <span
                            className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-500"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                            tabIndex="0"
                            role="button"
                        >
                            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>
                    {validationErrors.confirmPassword && (
                        <p id="confirm-password-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                            <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.confirmPassword}
                        </p>
                    )}
                </div>

                {/* Submit Button with in-button loading animation */}
                <button
                    type='submit'
                    className='w-full mt-8 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition duration-200 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3'
                    disabled={loading || fullScreenLoading} // Disable if either loading state is active
                >
                    {loading ? (
                        <>
                            <div className="spinner-teal-blue"></div>
                            Updating...
                        </>
                    ) : (
                        <>
                            <FaLock /> Change Password
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default Setting;
