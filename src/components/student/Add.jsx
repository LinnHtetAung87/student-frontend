import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle, FaUserPlus, FaSpinner, FaExclamationTriangle, FaCheckCircle, FaBuilding, FaEnvelope, FaIdCard, FaCalendarAlt, FaVenusMars, FaHeart, FaBriefcase, FaDollarSign, FaLock, FaUserTag, FaImage } from 'react-icons/fa'; // Import relevant icons

// Assuming fetchDepartments is correctly imported from StudentHelper
import { fetchDepartments } from '../../utils/StudentHelper';

import { API_BASE_URL, getToken } from '../../utils/api';
import { isValidEmail, getApiErrorMessage } from '../../utils/helpers';
const Add = () => {
    const [departments, setDepartments] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        studentId: '', // Changed from employeeId to studentId
        dob: '',
        gender: '',
        maritalStatus: '',
        designation: '',
        salary: '', // Changed to string for input type="number"
        department: '',
        password: '',
        role: 'student', // Default role for new students
        image: null,
    });
    const [isLoadingDepartments, setIsLoadingDepartments] = useState(true); // New: for initial department fetch
    const [isSubmitting, setIsSubmitting] = useState(false); // New: for form submission
    const [error, setError] = useState(null); // New: for displaying errors
    const [successMessage, setSuccessMessage] = useState(null); // New: for success feedback

    const navigate = useNavigate();

    // --- Fetch Departments on Mount ---
    useEffect(() => {
        const getDepartments = async () => {
            setIsLoadingDepartments(true);
            setError(null); // Clear previous errors
            try {
                const fetchedDepartments = await fetchDepartments();
                setDepartments(fetchedDepartments);
            } catch (err) {
                console.error("Error fetching departments:", err);
                setError("Failed to load departments. Please refresh the page.");
            } finally {
                setIsLoadingDepartments(false);
            }
        };
        getDepartments();
    }, []);

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === "image") {
            setFormData((prevData) => ({ ...prevData, [name]: files[0] }));
        } else {
            setFormData((prevData) => ({ ...prevData, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null); // Clear previous errors on submission
        setSuccessMessage(null); // Clear previous success messages

        // --- Client-side validation ---
        const requiredFields = ['name', 'email', 'studentId', 'dob', 'gender', 'maritalStatus', 'department', 'password', 'role'];
        for (const field of requiredFields) {
            if (!formData[field]) {
                setError(`Please fill in the '${field}' field.`);
                setIsSubmitting(false);
                return;
            }
        }
        if (!isValidEmail(formData.email)) {
            setError("Please enter a valid email address.");
            setIsSubmitting(false);
            return;
        }
        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters long.");
            setIsSubmitting(false);
            return;
        }
        if (formData.dob && new Date(formData.dob) > new Date()) {
            setError("Date of birth cannot be in the future.");
            setIsSubmitting(false);
            return;
        }
        if (formData.salary && (isNaN(Number(formData.salary)) || Number(formData.salary) < 0)) {
            setError("Salary must be a non-negative number.");
            setIsSubmitting(false);
            return;
        }
        if (formData.image) {
            if (!formData.image.type?.startsWith('image/')) {
                setError("Profile image must be an image file.");
                setIsSubmitting(false);
                return;
            }
            if (formData.image.size > 2 * 1024 * 1024) {
                setError("Profile image must be 2 MB or smaller.");
                setIsSubmitting(false);
                return;
            }
        }

        const dataToSend = new FormData();
        Object.keys(formData).forEach((key) => {
            const value = formData[key];
            // Skip empty optionals; appending a null image would send the string "null".
            if (value === null || value === undefined || value === '') return;
            dataToSend.append(key, value);
        });

        try {
            const response = await axios.post(`${API_BASE_URL}/api/student/add`, dataToSend, {
                headers: {
                    "Authorization": `Bearer ${getToken()}`,
                    "Content-Type": "multipart/form-data" // Important for FormData
                }
            });

            if (response.data.success) {
                setSuccessMessage("Student added successfully!");
                // Clear form data after successful submission
                setFormData({
                    name: '', email: '', studentId: '', dob: '', gender: '',
                    maritalStatus: '', designation: '', salary: '', department: '',
                    password: '', role: 'student', image: null,
                });
                // Optionally navigate after a short delay to show success message
                setTimeout(() => {
                    navigate("/admin-dashboard/students");
                }, 1500);
            } else {
                setError(response.data.error || "Failed to add student.");
            }
        } catch (err) {
            console.error("Error adding student:", err);
            setError(getApiErrorMessage(err, "An unexpected error occurred during student registration."));
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoadingDepartments) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="flex flex-col items-center p-8 bg-white rounded-lg shadow-xl">
                    <FaSpinner className="animate-spin text-5xl text-blue-500 mb-4" />
                    <p className="text-xl font-semibold text-gray-700">Loading Student Registration...</p>
                    <p className="text-sm text-gray-500 mt-2">Please wait while we fetch necessary data.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto mt-10 p-8 bg-white rounded-xl shadow-2xl border border-gray-100 animate-fade-in">
            <h2 className="text-3xl font-extrabold text-gray-800 mb-8 text-center flex items-center justify-center gap-3">
                <FaUserPlus className="text-blue-600" /> Register New Student
            </h2>

            {/* Success Message */}
            {successMessage && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-bounce-in">
                    <FaCheckCircle className="text-green-500 text-xl" />
                    <span className="font-semibold">{successMessage}</span>
                </div>
            )}

            {/* Error Message */}
            {error && (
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
                            <FaUserCircle className="inline-block mr-2 text-gray-500" /> Full Name
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Student's full name"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            required
                        />
                    </div>

                    {/* Email */}
                    <div className="relative">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaEnvelope className="inline-block mr-2 text-blue-400" /> Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="student@example.com"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            required
                        />
                    </div>

                    {/* Student ID */}
                    <div className="relative">
                        <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaIdCard className="inline-block mr-2 text-purple-500" /> Student ID
                        </label>
                        <input
                            type="text"
                            id="studentId"
                            name="studentId"
                            value={formData.studentId}
                            onChange={handleChange}
                            placeholder="e.g., S12345"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            required
                        />
                    </div>

                    {/* Date of Birth */}
                    <div className="relative">
                        <label htmlFor="dob" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaCalendarAlt className="inline-block mr-2 text-orange-500" /> Date of Birth
                        </label>
                        <input
                            type="date"
                            id="dob"
                            name="dob"
                            value={formData.dob}
                            onChange={handleChange}
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            required
                        />
                    </div>

                    {/* Gender */}
                    <div className="relative">
                        <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaVenusMars className="inline-block mr-2 text-pink-500" /> Gender
                        </label>
                        <select
                            id="gender"
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 bg-white"
                            required
                        >
                            <option value="">Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    {/* Marital Status */}
                    <div className="relative">
                        <label htmlFor="maritalStatus" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaHeart className="inline-block mr-2 text-red-400" /> Marital Status
                        </label>
                        <select
                            id="maritalStatus"
                            name="maritalStatus"
                            value={formData.maritalStatus}
                            onChange={handleChange}
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 bg-white"
                            required
                        >
                            <option value="">Select Status</option>
                            <option value="single">Single</option>
                            <option value="married">Married</option>
                            <option value="divorced">Divorced</option>
                            <option value="widowed">Widowed</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    {/* Designation */}
                    <div className="relative">
                        <label htmlFor="designation" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaBriefcase className="inline-block mr-2 text-gray-600" /> Designation
                        </label>
                        <input
                            type="text"
                            id="designation"
                            name="designation"
                            value={formData.designation}
                            onChange={handleChange}
                            placeholder="e.g., Undergraduate, Postgraduate"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                        />
                    </div>

                    {/* Salary / Stipend */}
                    <div className="relative">
                        <label htmlFor="salary" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaDollarSign className="inline-block mr-2 text-green-500" /> Scholarship/Stipend
                        </label>
                        <input
                            type="number"
                            id="salary"
                            name="salary"
                            value={formData.salary}
                            onChange={handleChange}
                            placeholder="e.g., 15000"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            min="0"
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
                            value={formData.department}
                            onChange={handleChange}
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

                    {/* Password */}
                    <div className="relative">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaLock className="inline-block mr-2 text-gray-500" /> Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="********"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                            required
                        />
                    </div>

                    {/* Role */}
                    <div className="relative">
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaUserTag className="inline-block mr-2 text-green-600" /> User Role
                        </label>
                        <select
                            id="role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 bg-white"
                            required
                        >
                            <option value="">Select Role</option>
                            <option value="admin">Admin</option>
                            <option value="student">Student</option>
                        </select>
                    </div>

                    {/* Upload Image */}
                    <div className='relative md:col-span-2'> {/* Image upload spans full width */}
                        <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
                            <FaImage className="inline-block mr-2 text-indigo-500" /> Profile Image (Optional)
                        </label>
                        <input
                            type="file"
                            id="image"
                            name="image"
                            onChange={handleChange}
                            accept="image/*"
                            className="mt-1 w-full p-3 border border-gray-300 rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition duration-150"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full mt-10 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition duration-200 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    disabled={isSubmitting} // Disable button during submission
                >
                    {isSubmitting ? (
                        <>
                            <FaSpinner className="animate-spin" /> Adding Student...
                        </>
                    ) : (
                        "Add Student"
                    )}
                </button>
            </form>
        </div>
    );
};

export default Add;
