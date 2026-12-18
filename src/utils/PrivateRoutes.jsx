import React from "react";
import { useAuth } from '../context/AuthContext';
import { Navigate, useLocation } from "react-router-dom";
import { FaSpinner } from 'react-icons/fa';

const PrivateRoutes = ({ children }) => {
    const { user, loading } = useAuth()
    const location = useLocation()
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
                <FaSpinner className="animate-spin text-4xl text-teal-600 mb-3" />
                <p className="text-gray-600">Checking your session...</p>
            </div>
        )
    }
    // Remember where the user was headed so login can send them back there.
    return user ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

export default PrivateRoutes
