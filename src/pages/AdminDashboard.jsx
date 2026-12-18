import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AdminSidebar from '../components/dashboard/AdminSidebar';
import Navbar from '../components/dashboard/Navbar';
import { Outlet, useNavigate } from 'react-router-dom';
import { FaSpinner } from 'react-icons/fa';

const AdminDashboard = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (!loading) {
            if (!user) {
                navigate('/login', { replace: true });
            } else if (user.role !== 'admin') {
                navigate('/student-dashboard', { replace: true });
            }
        }
    }, [user, loading, navigate]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
                <div className="flex flex-col items-center">
                    <FaSpinner className="animate-spin text-5xl mb-4 text-teal-500" />
                    <p className="text-xl font-semibold">Loading Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className='flex'>
            <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}
            <div className='flex-1 min-w-0 md:ml-64 bg-gray-100 min-h-screen flex flex-col'>
                <Navbar onMenuClick={() => setSidebarOpen(true)} />
                <div className="p-4 sm:p-6 flex-grow">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
