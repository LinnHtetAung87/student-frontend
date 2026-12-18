import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    FaCalendarAlt,
    FaCogs,
    FaLock,
    FaMoneyBillWave,
    FaTachometerAlt,
    FaTimes,
    FaUsers,
    FaSpinner,
} from 'react-icons/fa';
import { useAuth } from "../../context/AuthContext.jsx";

const Sidebar = ({ open = false, onClose }) => {
    const { user, loading: authLoading } = useAuth();

    // user may be null while auth is loading or after logout: never dereference it blindly.
    const menuItems = [
        { to: '/student-dashboard', icon: <FaTachometerAlt />, label: 'Dashboard', end: true },
        ...(user?._id ? [
            { to: `/student-dashboard/profile/${user._id}`, icon: <FaUsers />, label: 'My Profile' },
            { to: `/student-dashboard/salary/${user._id}`, icon: <FaMoneyBillWave />, label: 'Salary' },
            { to: `/student-dashboard/leaves/${user._id}`, icon: <FaCalendarAlt />, label: 'Leaves' },
        ] : []),
        { to: '/student-dashboard/settings', icon: <FaCogs />, label: 'Settings' },
        { to: '/student-dashboard/change-password', icon: <FaLock />, label: 'Change Password' },
    ];

    return (
        <div className={`bg-gray-900 text-white h-screen fixed left-0 top-0 w-64 shadow-lg z-50 flex flex-col transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
            <div className="bg-teal-600 h-14 flex items-center justify-center text-xl font-bold tracking-wide uppercase relative">
                Student MS
                <button
                    type="button"
                    className="md:hidden absolute right-3 p-1 rounded hover:bg-teal-700"
                    onClick={onClose}
                    aria-label="Close menu"
                >
                    <FaTimes />
                </button>
            </div>

            <nav className="mt-4 space-y-1 px-3 flex-grow">
                {authLoading ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 text-lg">
                        <FaSpinner className="animate-spin text-4xl mb-3" />
                        Loading Menu...
                    </div>
                ) : user ? (
                    menuItems.map(({ to, icon, label, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-2 rounded-md transition-all duration-200 text-sm font-medium ${isActive ? 'bg-teal-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`
                            }
                        >
                            {icon}
                            <span>{label}</span>
                        </NavLink>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm p-4 text-center">
                        Please log in to view student options.
                    </div>
                )}
            </nav>

            <div className="p-4 text-xs text-gray-500 text-center border-t border-gray-800">
                &copy; {new Date().getFullYear()} Student MS
            </div>
        </div>
    );
};

export default Sidebar;
