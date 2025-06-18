import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext'; // Corrected path based on previous examples
import AdminSidebar from '../components/dashboard/AdminSidebar';
import Navbar from '../components/dashboard/Navbar';
import { Outlet, useNavigate } from 'react-router-dom'; // Import useNavigate
import { FaSpinner } from 'react-icons/fa'; // For the loading spinner

const AdminDashboard = () => {
    const { user, loading } = useAuth(); // Destructure user and loading state
    const navigate = useNavigate(); // Initialize useNavigate hook

    useEffect(() => {
        // This effect runs whenever 'user' or 'loading' changes
        if (!loading) { // Only act once authentication status is determined
            if (!user) {
                // If not logged in, redirect to login page
                navigate('/login', { replace: true }); // Use replace to prevent going back to dashboard via browser back button
            } else if (user.role !== 'admin') {
                // If logged in but not an admin, redirect to a different dashboard or unauthorized page
                // You might have a generic dashboard like '/dashboard' or a specific '/student-dashboard'
                console.warn(`User ${user.name} with role '${user.role}' tried to access Admin Dashboard.`);
                navigate('/dashboard', { replace: true }); // Or '/student-dashboard', '/unauthorized'
            }
        }
    }, [user, loading, navigate]); // Dependencies for the useEffect hook

    // Render different content based on loading and user status
    if (loading) {
        // Show a full-page loading spinner while authentication is in progress
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
                <div className="flex flex-col items-center">
                    <FaSpinner className="animate-spin text-5xl mb-4 text-teal-500" />
                    <p className="text-xl font-semibold">Loading Dashboard...</p>
                </div>
            </div>
        );
    }

    // If loading is false and user is null or not admin, the useEffect will handle redirection.
    // If we reach here, it means loading is false AND user is an admin.
    return (
        <div className='flex'>
            <AdminSidebar />
            <div className='flex-1 ml-64 bg-gray-100 min-h-screen flex flex-col'> {/* Use min-h-screen and flex-col for better layout */}
                <Navbar />
                <div className="p-6 flex-grow"> {/* Added padding and flex-grow for Outlet content */}
                    <Outlet /> {/* This renders the nested routes */}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;