import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext'; // Assuming AuthContext is correctly imported
import Sidebar from '../components/StudentDashboard/Sidebar'; // This is your Student-specific Sidebar
import Navbar from '../components/dashboard/Navbar'; // Assuming Navbar is common
import { Outlet, useNavigate } from 'react-router-dom';
import { FaSpinner } from 'react-icons/fa'; // For the loading spinner

const StudentDashboard = () => {
    const { user, loading } = useAuth(); // Destructure user and loading state
    const navigate = useNavigate(); // Initialize useNavigate hook

    useEffect(() => {
        // This effect runs whenever 'user' or 'loading' changes
        if (!loading) { // Only act once authentication status is determined
            if (!user) {
                // If not logged in, redirect to login page
                navigate('/login', { replace: true }); // Use replace to prevent going back via browser back button
            } else if (user.role !== 'student') {
                // If logged in but not a student, redirect to a different dashboard or unauthorized page
                console.warn(`User ${user.name} with role '${user.role}' tried to access Student Dashboard.`);
                // Determine appropriate redirect based on role:
                if (user.role === 'admin') {
                    navigate('/admin-dashboard/students', { replace: true });
                } else {
                    // Fallback for other unexpected roles
                    navigate('/dashboard', { replace: true }); // A generic dashboard or unauthorized page
                }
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
                    <p className="text-xl font-semibold">Loading Student Dashboard...</p>
                </div>
            </div>
        );
    }

    // If loading is false and user is null or not student, the useEffect will handle redirection.
    // If we reach here, it means loading is false AND user is a student.
    return (
        <div className='flex'>
            <Sidebar /> {/* This is the Student-specific Sidebar */}
            <div className='flex-1 ml-64 bg-gray-100 min-h-screen flex flex-col'>
                <Navbar /> {/* Common Navbar */}
                <div className="p-6 flex-grow">
                    <Outlet /> {/* This renders the nested student-specific routes */}
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;