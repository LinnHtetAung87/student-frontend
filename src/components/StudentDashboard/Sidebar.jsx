import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    FaBuilding,
    FaCalendarAlt, // Added for potential future use or consistency
    FaCogs,
    FaMoneyBillWave,
    FaTachometerAlt,
    FaUsers,
    FaSpinner, // For loading indicator
} from 'react-icons/fa';
import { useAuth } from "../../context/AuthContext.jsx"; // Assuming this hook provides loading state

const Sidebar = () => {
    const { user, loading: authLoading } = useAuth(); // Destructure user and loading state from AuthContext

    // Define menu items. Paths depending on user._id will be dynamically generated.
    const baseMenuItems = [
        { to: '/student-dashboard', icon: <FaTachometerAlt />, label: 'Dashboard', end: true, authRequired: false },
        // Profile and Salary links depend on user._id, so they'll be added conditionally
        { to: `/student-dashboard/leaves/${user._id}`, icon: <FaBuilding />, label: 'Leaves', authRequired: false },
        { to: '/student-dashboard/settings', icon: <FaCogs />, label: 'Settings', authRequired: false },
    ];

    // Filter and map menu items based on authentication status and user data availability
    const menuItems = React.useMemo(() => {
        if (authLoading) {
            // If auth context is still loading, return an empty array or a skeleton placeholder
            return []; // Or provide a skeleton loading menu if needed
        }

        const dynamicItems = [];
        if (user && user._id) {
            dynamicItems.push(
                { to: `/student-dashboard/profile/${user._id}`, icon: <FaUsers />, label: 'My Profile', authRequired: true },
                { to: `/student-dashboard/salary/${user._id}`, icon: <FaMoneyBillWave />, label: 'Salary', authRequired: true }
            );
        }

        // Combine base items with dynamic items, ensuring order if necessary
        return [
            baseMenuItems[0], // Dashboard
            ...(user && user._id ? dynamicItems : []), // Dynamically add profile and salary if user is loaded
            baseMenuItems[1], // Leaves
            baseMenuItems[2], // Settings
        ].filter(item => !item.authRequired || (item.authRequired && user && user._id)); // Ensure auth-required items only show if user is present
    }, [user, authLoading]); // Re-calculate menu items if user or authLoading changes


    return (
        <div className="bg-gray-900 text-white h-screen fixed left-0 top-0 w-64 shadow-lg z-50 flex flex-col">
            <div className="bg-teal-600 h-14 flex items-center justify-center text-xl font-bold tracking-wide uppercase">
                Student MS
            </div>

            <nav className="mt-4 space-y-1 px-3 flex-grow"> {/* flex-grow to push content down if needed */}
                {authLoading ? (
                    // Show a loading indicator when auth context is still loading
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 text-lg">
                        <FaSpinner className="animate-spin text-4xl mb-3" />
                        Loading Menu...
                    </div>
                ) : user ? (
                    // Render menu items if user is loaded
                    menuItems.map(({ to, icon, label, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-2 rounded-md transition-all duration-200 text-sm font-medium ${isActive ? 'bg-teal-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`
                            }
                        >
                            {icon}
                            <span>{label}</span>
                        </NavLink>
                    ))
                ) : (
                    // Optionally, show a message if no user is logged in and not loading
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm p-4 text-center">
                        Please log in to view student options.
                        {/* Could also conditionally render a login/home link here */}
                    </div>
                )}
            </nav>

            {/* Optional: Add a footer or branding here */}
            <div className="p-4 text-xs text-gray-500 text-center border-t border-gray-800">
                &copy; 2025 Student MS
            </div>
        </div>
    );
};

export default Sidebar;