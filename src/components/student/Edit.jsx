import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { FaUserEdit, FaSpinner, FaExclamationTriangle, FaCheckCircle, FaBuilding, FaHeart, FaBriefcase, FaDollarSign, FaUserCircle } from 'react-icons/fa'; // Import relevant icons

// Assuming fetchDepartments is correctly imported from StudentHelper
import { fetchDepartments } from '../../utils/StudentHelper';

import { API_BASE_URL, getToken } from '../../utils/api';
const Edit = () => {
    const [student, setStudent] = useState({
        name: '',
        maritalStatus: '',
        designation: '',
        salary: '', // Initialize as empty string to handle numeric input gracefully
        department: '',
    });
    const [departments, setDepartments] = useState([]); // Initialize as empty array
    const [isLoadingInitialData, setIsLoadingInitialData] = useState(true); // New: for initial fetch
    const [isSubmitting, setIsSubmitting] = useState(false); // New: for form submission
    const [error, setError] = useState(null); // New: for displaying errors
    const [successMessage, setSuccessMessage] = useState(null); // New: for success feedback

    const navigate = useNavigate();
    const { id } = useParams();

    // --- Fetch Departments on Mount ---
    useEffect(() => {
        const getDepartments = async () => {
            try {
                const fetchedDepartments = await fetchDepartments();
                setDepartments(fetchedDepartments);
            } catch (err) {
                console.error("Error fetching departments:", err);
                setError("Failed to load departments. Please refresh the page.");
            }
        };
        getDepartments();
    }, []);

    // --- Fetch Student Data on Mount or ID Change ---
    useEffect(() => {
        const fetchStudent = async () => {
            setIsLoadingInitialData(true);
            setError(null); // Clear previous errors
            try {
                const response = await axios.get(`${API_BASE_URL}/api/student/${id}`, {
                    headers: {
                        "Authorization": `Bearer ${getToken()}`
                    }
                });

                if (response.data.success) {
                    const fetchedStudent = response.data.student;
                    setStudent({
                        name: fetchedStudent.userId?.name || '',
                        maritalStatus: fetchedStudent.maritalStatus || '',
                        // Ensure salary is a number, or handle as string for input type="number"
                        salary: fetchedStudent.salary !== undefined ? String(fetchedStudent.salary) : '',
                        designation: fetchedStudent.designation || '',
                        department: fetchedStudent.department?._id || '', // Set department ID
                    });
                } else {
                    setError(response.data.error || "Student not found.");
                }
            } catch (err) {
                console.error("Error fetching student:", err);
                setError(err.response?.data?.error || "Failed to load student data. Please check the ID.");
            } finally {
                setIsLoadingInitialData(false);
            }
        };

        if (id) { // Only fetch if ID is available
            fetchStudent();
        } else {
            setError("Student ID not provided.");
            setIsLoadingInitialData(false);
        }
    }, [id]); // Dependency on ID

    const handleChange = (e) => {
        const { name, value } = e.target;
        setStudent((prevData) => ({ ...prevData, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null); // Clear previous errors on submission
        setSuccessMessage(null); // Clear previous success messages

        // Basic validation (can be enhanced)
        if (!student.name.trim() || !student.maritalStatus || !student.department) {
            setError("Please fill in all required fields (Name, Marital Status, Department).");
            setIsSubmitting(false);
            return;
        }
        if (student.salary !== '' && (isNaN(Number(student.salary)) || Number(student.salary) < 0)) {
            setError("Salary must be a non-negative number.");
            setIsSubmitting(false);
            return;
        }

        try {
            const response = await axios.put(`${API_BASE_URL}/api/student/${id}`, student, {
                headers: {
                    "Authorization": `Bearer ${getToken()}`
                }
            });

            if (response.data.success) {
                setSuccessMessage("Student updated successfully!");
                // Optionally navigate after a short delay to show success message
                setTimeout(() => {
                    navigate("/admin-dashboard/students");
                }, 1500);
            } else {
                setError(response.data.error || "Failed to update student.");
            }
        } catch (err) {
            console.error("Error updating student:", err);
            setError(err.response?.data?.error || "An unexpected error occurred during update.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoadingInitialData) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="flex flex-col items-center p-8 bg-white rounded-lg shadow-xl">
                    <FaSpinner className="animate-spin text-5xl text-blue-500 mb-4" />
                    <p className="text-xl font-semibold text-gray-700">Loading student details...</p>
                    <p className="text-sm text-gray-500 mt-2">Please wait while we fetch the data.</p>
                </div>
            </div>
        );
    }

    // Display an error if initial data loading failed and there's no student data
    if (error && !student.name && !isLoadingInitialData) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="flex flex-col items-center p-8 bg-red-50 rounded-lg shadow-xl border border-red-200">
                    <FaExclamationTriangle className="text-5xl text-red-500 mb-4" />
                    <p className="text-xl font-semibold text-red-800">Error Loading Student</p>
                    <p className="text-md text-red-600 text-center mt-2">{error}</p>
                    <button
                        onClick={() => navigate('/admin-dashboard/students')}
                        className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200"
                    >
                        Go back to Student List
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto mt-10 p-8 bg-white rounded-xl shadow-2xl border border-gray-100 animate-fade-in">
            <h2 className="text-3xl font-extrabold text-gray-800 mb-8 text-center flex items-center justify-center gap-3">
                <FaUserEdit className="text-blue-600" /> Edit Student Details
            </h2>

            {/* Success Message */}
            {successMessage && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-bounce-in">
                    <FaCheckCircle className="text-green-500 text-xl" />
                    <span className="font-semibold">{successMessage}</span>
                </div>
            )}

            {/* Error Message for form submission or client-side validation */}
            {error && !isLoadingInitialData && ( // Only show if it's not the initial loading error
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-fade-in">
                    <FaExclamationTriangle className="text-red-500 text-xl" />
                    <span className="font-semibold">Error:</span> {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    {/* Name */}
                    <div className="relative">
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaUserCircle className="inline-block mr-2 text-gray-500" /> Name
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={student.name}
                            onChange={handleChange}
                            placeholder="Student's Full Name"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            required
                        />
                    </div>

                    {/* Marital Status */}
                    <div className="relative">
                        <label htmlFor="maritalStatus" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaHeart className="inline-block mr-2 text-red-400" /> Marital Status
                        </label>
                        <select
                            id="maritalStatus"
                            name="maritalStatus"
                            onChange={handleChange}
                            value={student.maritalStatus}
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 bg-white"
                            required
                        >
                            <option value="">Select Status</option>
                            <option value="single">Single</option>
                            <option value="married">Married</option>
                            <option value="divorced">Divorced</option> {/* Added divorced */}
                            <option value="widowed">Widowed</option> {/* Added widowed */}
                            <option value="other">Other</option>
                        </select>
                    </div>

                    {/* Designation (assuming this is part of student data) */}
                    <div className="relative">
                        <label htmlFor="designation" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaBriefcase className="inline-block mr-2 text-purple-500" /> Designation
                        </label>
                        <input
                            type="text"
                            id="designation"
                            name="designation"
                            onChange={handleChange}
                            value={student.designation}
                            placeholder="e.g., Undergraduate, Postgraduate"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                        />
                    </div>

                    {/* Salary (assuming this is relevant for a student profile, consider renaming if it's more like scholarship/stipend) */}
                    <div className="relative">
                        <label htmlFor="salary" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaDollarSign className="inline-block mr-2 text-green-500" /> Scholarship/Stipend
                        </label>
                        <input
                            type="number"
                            id="salary"
                            name="salary"
                            onChange={handleChange}
                            value={student.salary}
                            placeholder="e.g., 15000"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            min="0" // Ensure non-negative
                        />
                    </div>

                    {/* Department (spans full width on small screens, half on medium+) */}
                    <div className='md:col-span-2 relative'>
                        <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaBuilding className="inline-block mr-2 text-teal-600" /> Department
                        </label>
                        <select
                            id="department"
                            name="department"
                            onChange={handleChange}
                            value={student.department}
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 bg-white"
                            required
                        >
                            <option value="">Select Department</option>
                            {departments.length > 0 ? (
                                departments.map(dep => (
                                    <option key={dep._id} value={dep._id}>
                                        {dep.dep_name}
                                    </option>
                                ))
                            ) : (
                                <option disabled>No departments available</option>
                            )}
                        </select>
                    </div>

                </div>

                <button
                    type="submit"
                    className="w-full mt-10 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition duration-200 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    disabled={isSubmitting} // Disable button during submission
                >
                    {isSubmitting ? (
                        <>
                            <FaSpinner className="animate-spin" /> Updating...
                        </>
                    ) : (
                        "Update Student"
                    )}
                </button>
            </form>
        </div>
    );
};

export default Edit;
