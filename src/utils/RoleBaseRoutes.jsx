import React from "react";
import { useAuth } from '../context/AuthContext'
import { Navigate } from "react-router-dom";

const RoleBaseRoutes = ({ children, requireRole }) => {
    const { user, loading } = useAuth()
    if (loading) {
        return <div className="flex items-center justify-center min-h-screen text-gray-600">Loading ...</div>
    }
    if (!user) {
        return <Navigate to="/login" replace />
    }
    if (!requireRole.includes(user.role)) {
        // Send each role to its own dashboard instead of a dead end.
        return <Navigate to={user.role === 'admin' ? '/admin-dashboard' : '/student-dashboard'} replace />
    }
    return children
}

export default RoleBaseRoutes
