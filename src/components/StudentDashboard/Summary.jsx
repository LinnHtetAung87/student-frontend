import React from 'react';
import { FaUser, FaSpinner, FaExclamationCircle } from 'react-icons/fa'; // Import new icons
import { useAuth } from '../../context/AuthContext'; // Ensure this path is correct based on your previous messages

const SummaryCard = () => {
    // Destructure both user and loading from the AuthContext
    const { user, loading } = useAuth();

    return (
        <div className='p-6'>
            <div className="flex items-center rounded-lg shadow-md bg-white p-4 space-x-4 hover:shadow-lg transition duration-200 min-h-[120px]"> {/* Added min-h for consistent height during loading */}
                {loading ? (
                    // 1. Loading State: Show spinner while authentication context is loading
                    <div className="flex flex-grow items-center justify-center py-4">
                        <FaSpinner className="animate-spin text-teal-600 text-3xl" />
                        <p className="ml-3 text-gray-500">Loading user data...</p>
                    </div>
                ) : user ? (
                    // 2. Success State: User data is available
                    <>
                        <div className={`text-3xl flex justify-center items-center text-white w-14 h-14 rounded-full bg-teal-600`}>
                            <FaUser />
                        </div>
                        <div className='pl-4 py-1'>
                            <p className="text-sm text-gray-500">Welcome Back</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {user.name || user.username || 'User'} {/* Fallback for name */}
                            </p>
                        </div>
                    </>
                ) : (
                    // 3. Not Logged In / Error State: User is null after loading
                    <div className="flex flex-grow items-center justify-center py-4 text-red-600">
                        <FaExclamationCircle className="text-3xl" />
                        <p className="ml-3 text-gray-500">User data not available.</p>
                        {/* Optionally, you could add a link to log in here */}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SummaryCard;