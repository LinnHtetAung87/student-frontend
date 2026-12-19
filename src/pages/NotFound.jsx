import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaExclamationTriangle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const NotFound = () => {
    const { user } = useAuth();
    useEffect(() => {
        document.title = '404 - Page Not Found | Student Job Tracker';
    }, []);
    const homePath = !user ? '/login' : user.role === 'admin' ? '/admin-dashboard' : '/student-dashboard';
    return (
        <div className='flex flex-col items-center justify-center min-h-[60vh] px-4 py-16 text-center'>
            <FaExclamationTriangle className='text-6xl text-teal-600 mb-4' />
            <h2 className='text-4xl font-extrabold text-gray-800 mb-2'>404</h2>
            <p className='text-gray-600 mb-6'>Sorry, the page you are looking for does not exist.</p>
            <Link
                to={homePath}
                className='bg-teal-600 text-white px-6 py-2 rounded-md hover:bg-teal-700 transition duration-300'
            >
                Go to {user ? 'Dashboard' : 'Login'}
            </Link>
        </div>
    );
};

export default NotFound;
