import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { FaUserGraduate, FaIdCard, FaEnvelope, FaBuilding, FaCalendarAlt, FaVenusMars, FaHeart, FaSpinner } from 'react-icons/fa'; // Import icons

const View = () => {
    const { id } = useParams();
    const [student, setStudent] = useState(null);
    const [statusMessage, setStatusMessage] = useState(''); // Renamed for clarity (not just "message")
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStudent = async () => {
            setLoading(true); // Start loading
            setStatusMessage(''); // Clear previous messages
            try {
                const response = await axios.get(`http://localhost:5000/api/student/${id}`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                });

                if (response.data.success) {
                    setStudent(response.data.student);
                } else {
                    setStatusMessage(response.data.error || "Student not found.");
                    setStudent(null); // Ensure student is null on failure
                }
            } catch (error) {
                console.error("Error fetching student data:", error);
                setStatusMessage(error.response?.data?.error || "Failed to load student profile. Please try again.");
                setStudent(null); // Ensure student is null on error
            } finally {
                setLoading(false); // End loading
            }
        };

        fetchStudent();
    }, [id]); // Re-fetch if ID changes

    // Helper function to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'Not Provided';
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long', // Full month name
                day: 'numeric',
            });
        } catch (e) {
            console.error("Invalid date string for DOB:", dateString);
            return 'Invalid Date';
        }
    };

    // Helper function to capitalize text, safely handling null/undefined
    const capitalize = (text) => {
        if (!text) return 'Not Provided';
        return text.charAt(0).toUpperCase() + text.slice(1);
    };

    return (
        <div className="max-w-5xl mx-auto mt-12 p-6 sm:p-10 bg-gradient-to-br from-white to-gray-50 shadow-2xl rounded-3xl animate-fade-in">
            <h2 className="text-4xl font-extrabold text-center text-gray-800 mb-10 flex items-center justify-center gap-3">
                <FaUserGraduate className="text-blue-600" /> Student Profile
            </h2>

            {/* Status Message Display */}
            {statusMessage && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-sm flex items-center justify-center gap-2 animate-fade-in">
                    <span className="font-semibold">Error:</span> {statusMessage}
                </div>
            )}

            {/* Loading State */}
            {loading ? (
                <div className="flex flex-col items-center justify-center h-64">
                    <FaSpinner className="animate-spin text-5xl text-blue-500 mb-4" />
                    <p className="text-xl text-gray-600">Loading student data...</p>
                </div>
            ) : student ? (
                // Student Profile Display
                <div className="flex flex-col lg:flex-row items-center gap-10">
                    <div className="relative flex-shrink-0">
                        <img
                            src={student.userId?.profileImage ? `http://localhost:5000/${student.userId.profileImage}` : '/default_avatar.png'} // More robust fallback
                            alt={`${student.userId?.name || 'Student'}'s profile`}
                            className="w-72 h-72 object-cover rounded-3xl border-4 border-blue-200 shadow-xl hover:shadow-2xl hover:scale-105 transition duration-300 transform"
                            onError={(e) => (e.target.src = '/default_avatar.png')} // Fallback if image fails to load
                        />
                        <div className="absolute bottom-4 right-4 bg-blue-100 text-blue-800 text-base font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
                            <FaIdCard className="text-lg" /> ID: {student.studentId || 'N/A'}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 w-full text-gray-700">
                        <DetailField label="Full Name" value={student.userId?.name} icon={<FaUserGraduate className="text-blue-500" />} />
                        <DetailField label="Email" value={student.userId?.email} icon={<FaEnvelope className="text-green-500" />} />
                        <DetailField label="Department" value={student.department?.dep_name} icon={<FaBuilding className="text-purple-500" />} />
                        <DetailField label="Date of Birth" value={formatDate(student.dob)} icon={<FaCalendarAlt className="text-red-500" />} />
                        <DetailField label="Gender" value={capitalize(student.gender)} icon={<FaVenusMars className="text-pink-500" />} />
                        <DetailField label="Marital Status" value={capitalize(student.maritalStatus)} icon={<FaHeart className="text-red-400" />} />
                        {/* Add more fields as needed, e.g., Phone, Address etc. */}
                    </div>
                </div>
            ) : null}
        </div>
    );
};

// ---
// 💠 Reusable Detail Field Component
// ---
const DetailField = ({ label, value, icon }) => (
    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl shadow-sm border border-gray-100 hover:bg-gray-100 transition duration-200">
        <div className="flex-shrink-0 mt-1">{icon}</div>
        <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-500 tracking-wide uppercase">{label}</span>
            <span className="text-lg font-bold text-gray-800 mt-1">
                {value || 'Not Provided'} {/* Default 'Not Provided' if value is falsy */}
            </span>
        </div>
    </div>
);

export default View;

// ---
// 📌 Helper Functions
// ---
// This capitalize function is now integrated directly into the component or kept external based on preference.
// Note: It's often good practice to define helper functions that don't depend on component state outside the component
// or memoize them if they are re-created on every render and used heavily.