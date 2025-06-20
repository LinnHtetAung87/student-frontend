import axios from 'axios';
import React, { useState, useRef } from 'react'; // Import useRef
import { useNavigate } from 'react-router-dom';
import { FaBuilding, FaInfoCircle, FaSpinner, FaExclamationTriangle, FaCheckCircle, FaPlusSquare } from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const AddDepartment = () => {
    const [department, setDepartment] = useState({
        dep_name: '',
        description: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState(null); // General form error (e.g., network)
    const [validationErrors, setValidationErrors] = useState({}); // Specific field validation errors
    const [successMessage, setSuccessMessage] = useState(null);

    const navigate = useNavigate();

    // Refs for input fields to programmatically focus after clearing
    const depNameRef = useRef(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDepartment({ ...department, [name]: value });
        // Clear specific validation error as user types
        if (validationErrors[name]) {
            setValidationErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setFormError(null); // Clear general form errors
        setValidationErrors({}); // Clear all previous validation errors
        setSuccessMessage(null);

        // --- Client-side validation ---
        const errors = {};
        if (!department.dep_name.trim()) {
            errors.dep_name = "Department Name is required.";
        } else if (department.dep_name.trim().length < 3) {
            errors.dep_name = "Department Name must be at least 3 characters.";
        }

        if (department.description.length > 500) {
            errors.description = "Description cannot exceed 500 characters.";
        }

        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            setIsSubmitting(false);
            // Optionally focus on the first error field
            if (errors.dep_name && depNameRef.current) {
                depNameRef.current.focus();
            }
            return;
        }

        try {
            const response = await axios.post('${API_BASE_URL}/api/department/add', department, {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.data.success) {
                setSuccessMessage("Department added successfully!");
                // Clear the form fields after successful submission
                setDepartment({ dep_name: '', description: '' });
                // Focus back on the department name input for quick next entry
                if (depNameRef.current) {
                    depNameRef.current.focus();
                }
                // Navigate after a short delay to allow success message to be seen
                setTimeout(() => {
                    navigate("/admin-dashboard/departments");
                }, 1500);
            } else {
                // If API returns success: false, display its error message as a general form error
                setFormError(response.data.error || "Failed to add department.");
            }
        } catch (err) {
            console.error("Error adding department:", err);
            // Handle different types of errors (network, server-side validation, etc.)
            if (err.response && err.response.data) {
                if (err.response.data.error) {
                    setFormError(err.response.data.error); // General error from backend
                }
                if (err.response.data.errors) { // Example: If backend sends field-specific errors
                    const backendErrors = {};
                    err.response.data.errors.forEach(e => {
                        if (e.param) { // Assuming a structure like { param: 'dep_name', msg: 'Error message' }
                            backendErrors[e.param] = e.msg;
                        }
                    });
                    setValidationErrors(prev => ({ ...prev, ...backendErrors })); // Merge backend validation errors
                }
            } else {
                setFormError("An unexpected network error occurred. Please check your connection and try again.");
            }
        } finally {
            setIsSubmitting(false); // End loading, whether success or fail
        }
    };

    return (
        <div className='max-w-3xl mx-auto mt-10 p-8 bg-white rounded-xl shadow-2xl border border-gray-100 animate-fade-in'>
            <h2 className='text-3xl font-extrabold text-gray-800 mb-8 text-center flex items-center justify-center gap-3'>
                <FaBuilding className="text-teal-600" /> Add New Department
            </h2>

            {/* Live region for accessibility announcements */}
            <div aria-live="polite" className="sr-only">
                {successMessage && `Success: ${successMessage}`}
                {formError && `Error: ${formError}`}
            </div>

            {/* Success Message */}
            {successMessage && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-bounce-in" role="alert">
                    <FaCheckCircle className="text-green-500 text-xl" />
                    <span className="font-semibold">{successMessage}</span>
                </div>
            )}

            {/* General Form Error Message (e.g., network, unauthorized, or generic backend error) */}
            {formError && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-fade-in" role="alert">
                    <FaExclamationTriangle className="text-red-500 text-xl" />
                    <span className="font-semibold">Error:</span> {formError}
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate> {/* noValidate prevents browser's default validation UI */}
                <div className="mb-6">
                    <label htmlFor='dep_name' className='block text-sm font-medium text-gray-700 mb-1'>
                        <FaBuilding className="inline-block mr-2 text-gray-500" /> Department Name
                    </label>
                    <input
                        type='text'
                        id='dep_name'
                        name='dep_name'
                        value={department.dep_name}
                        onChange={handleChange}
                        placeholder='e.g., Computer Science, Electrical Engineering'
                        className={`mt-1 w-full p-3 border rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150 ${validationErrors.dep_name ? 'border-red-500 focus:border-red-500' : 'border-gray-300'}`}
                        required
                        aria-invalid={validationErrors.dep_name ? "true" : "false"}
                        aria-describedby="dep-name-error"
                        disabled={isSubmitting}
                        ref={depNameRef} // Attach ref here
                    />
                    {validationErrors.dep_name && (
                        <p id="dep-name-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                            <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.dep_name}
                        </p>
                    )}
                </div>

                <div className='mb-6'>
                    <label htmlFor='description' className='block text-sm font-medium text-gray-700 mb-1'>
                        <FaInfoCircle className="inline-block mr-2 text-gray-500" /> Description
                    </label>
                    <textarea
                        id='description'
                        name='description'
                        value={department.description}
                        onChange={handleChange}
                        placeholder='A brief description of the department'
                        className={`mt-1 p-3 block w-full border rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150 resize-y min-h-[100px] ${validationErrors.description ? 'border-red-500 focus:border-red-500' : 'border-gray-300'}`}
                        rows="4"
                        aria-invalid={validationErrors.description ? "true" : "false"}
                        aria-describedby="description-error"
                        disabled={isSubmitting}
                    />
                    {validationErrors.description && (
                        <p id="description-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                            <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.description}
                        </p>
                    )}
                </div>

                <button
                    type='submit'
                    className='w-full mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition duration-200 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <FaSpinner className="animate-spin" /> Adding...
                        </>
                    ) : (
                        <>
                            <FaPlusSquare /> Add Department
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default AddDepartment;
