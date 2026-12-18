import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaBuilding, FaUser, FaMoneyBillWave, FaDollarSign, FaMinusCircle, FaCalendarAlt, FaSpinner, FaExclamationTriangle, FaCheckCircle, FaPlusSquare } from 'react-icons/fa'; // Import relevant icons

// Assuming these helper functions are in src/utils/StudentHelper.js
import { fetchDepartments, getStudents } from '../../utils/StudentHelper';

import { API_BASE_URL, getToken } from '../../utils/api';
const AddSalary = () => {
    const [salary, setSalary] = useState({
        studentId: '', // Changed from null to empty string for select default
        basicSalary: '', // Changed to empty string for initial input
        allowances: '',
        deductions: '',
        payDate: ''
    });

    const [departments, setDepartments] = useState([]);
    const [students, setStudents] = useState([]);

    const [isLoadingInitial, setIsLoadingInitial] = useState(true); // For initial departments fetch
    const [isFetchingStudents, setIsFetchingStudents] = useState(false); // For students fetch after department change
    const [isSubmitting, setIsSubmitting] = useState(false); // For form submission

    const [fetchError, setFetchError] = useState(null); // For errors during initial data fetches
    const [submitError, setSubmitError] = useState(null); // For errors during form submission
    const [validationErrors, setValidationErrors] = useState({}); // For client-side validation errors
    const [successMessage, setSuccessMessage] = useState(null); // For success feedback

    const navigate = useNavigate();

    // Refs for input fields to programmatically focus after clearing
    const departmentSelectRef = useRef(null);

    // --- Initial Data Fetch: Departments ---
    useEffect(() => {
        const loadInitialData = async () => {
            setIsLoadingInitial(true);
            setFetchError(null); // Clear previous errors
            try {
                const depList = await fetchDepartments();
                setDepartments(depList);
                // Optionally, if there's a default department, select it and load students
                if (depList && depList.length > 0) {
                    // You might want to pre-select the first department or based on some other logic
                    // setSalary(prev => ({ ...prev, departmentId: depList[0]._id }));
                    // const initialStudents = await getStudents(depList[0]._id);
                    // setStudents(initialStudents);
                }
            } catch (err) {
                console.error("Error loading initial data:", err);
                setFetchError(err.message || "Failed to load initial data (departments).");
            } finally {
                setIsLoadingInitial(false);
            }
        };
        loadInitialData();
    }, []); // Runs once on component mount

    // --- Handle Department Change and Fetch Students ---
    const handleDepartmentChange = async (e) => {
        const departmentId = e.target.value;
        setSalary(prev => ({ ...prev, studentId: '', departmentId: departmentId })); // Reset student when department changes
        setStudents([]); // Clear current students
        setValidationErrors(prev => ({ ...prev, departmentId: null, studentId: null })); // Clear errors for these fields

        if (!departmentId) {
            return; // No department selected, no students to fetch
        }

        setIsFetchingStudents(true);
        setFetchError(null); // Clear previous errors
        try {
            const studentList = await getStudents(departmentId);
            setStudents(studentList);
            if (studentList.length === 0) {
                setValidationErrors(prev => ({ ...prev, studentId: "No students found for the selected department." }));
            }
        } catch (err) {
            setValidationErrors(prev => ({ ...prev, studentId: err.message || "Failed to load students for this department." }));
        } finally {
            setIsFetchingStudents(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setSalary((prev) => ({ ...prev, [name]: value }));
        // Clear specific validation error as user types
        if (validationErrors[name]) {
            setValidationErrors(prev => ({ ...prev, [name]: null }));
        }
        // Clear general fetch error if it was "no students found" when user picks department
        if (name === "studentId" && fetchError === "No students found for the selected department.") {
            setFetchError(null);
        }
    };

    // --- Form Submission ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitError(null); // Clear general submission error
        setValidationErrors({}); // Clear all previous validation errors
        setSuccessMessage(null);

        // Client-side validation
        const errors = {};
        if (!salary.departmentId) errors.departmentId = "Please select a department.";
        if (!salary.studentId) errors.studentId = "Please select a student.";
        if (salary.basicSalary === '' || isNaN(salary.basicSalary) || parseFloat(salary.basicSalary) < 0) {
            errors.basicSalary = "Basic Salary must be a non-negative number.";
        }
        if (salary.allowances === '' || isNaN(salary.allowances) || parseFloat(salary.allowances) < 0) {
            errors.allowances = "Allowances must be a non-negative number.";
        }
        if (salary.deductions === '' || isNaN(salary.deductions) || parseFloat(salary.deductions) < 0) {
            errors.deductions = "Deductions must be a non-negative number.";
        }
        if (!salary.payDate) errors.payDate = "Pay Date is required.";

        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            setIsSubmitting(false);
            // Optionally focus on the first error field for better UX
            if (errors.departmentId && departmentSelectRef.current) {
                departmentSelectRef.current.focus();
            }
            return;
        }

        try {
            // Ensure numbers are sent as numbers, not strings
            const dataToSend = {
                ...salary,
                basicSalary: parseFloat(salary.basicSalary),
                allowances: parseFloat(salary.allowances),
                deductions: parseFloat(salary.deductions),
            };

            const response = await axios.post(`${API_BASE_URL}/api/salary/add`, dataToSend, {
                headers: {
                    Authorization: `Bearer ${getToken()}`
                }
            });

            if (response.data.success) {
                setSuccessMessage("Salary added successfully!");
                // Clear the form fields after successful submission
                setSalary({
                    studentId: '',
                    basicSalary: '',
                    allowances: '',
                    deductions: '',
                    payDate: ''
                });
                setStudents([]);
                // Optionally, you might want to re-load initial data if the form is meant for continuous entry
                // loadInitialData();
                // Focus back on the department select
                if (departmentSelectRef.current) {
                    departmentSelectRef.current.focus();
                }

                // Navigate after a short delay
                setTimeout(() => {
                    navigate('/admin-dashboard/students'); // Or navigate to a salary list page
                }, 1500);
            } else {
                setSubmitError(response.data.error || "Failed to add salary.");
            }
        } catch (error) {
            console.error("Error adding salary:", error);
            if (error.response && error.response.data && error.response.data.error) {
                setSubmitError(error.response.data.error); } else {
    setSubmitError("An unexpected error occurred. Please check your network and try again.");
}
        } finally {
    setIsSubmitting(false);
}
    };

// --- Render Logic ---
if (isLoadingInitial) {
    return (
        <div className="flex justify-center items-center h-screen bg-gray-50">
            <div className="flex flex-col items-center p-8 bg-white rounded-lg shadow-xl">
                <FaSpinner className="animate-spin text-5xl text-blue-500 mb-4" />
                <p className="text-xl font-semibold text-gray-700">Loading departments...</p>
                <p className="text-sm text-gray-500 mt-2">Please wait while we fetch initial data.</p>
            </div>
        </div>
    );
}

if (fetchError && !isFetchingStudents) { // Only show global fetch error if not currently fetching students
    return (
        <div className="flex justify-center items-center h-screen bg-gray-50">
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-8 rounded-md shadow-lg text-center flex flex-col items-center gap-4">
                <FaExclamationTriangle className="text-red-500 text-5xl" />
                <h3 className="text-2xl font-bold">Error Loading Data</h3>
                <p className="text-lg">{fetchError}</p>
                <button
                    onClick={async () => {
                        // Retry fetching initial data
                        setIsLoadingInitial(true);
                        setFetchError(null);
                        try {
                            const depList = await fetchDepartments();
                            setDepartments(depList);
                        } catch (err) {
                            setFetchError(err.message || "Failed to retry loading departments.");
                        } finally {
                            setIsLoadingInitial(false);
                        }
                    }}
                    className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200 shadow"
                >
                    Retry
                </button>
                <button
                    onClick={() => navigate('/admin-dashboard/students')} // Or home/dashboard
                    className="mt-2 px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition duration-200"
                >
                    Go Back
                </button>
            </div>
        </div>
    );
}

return (
    <div className="max-w-3xl mx-auto mt-10 p-8 bg-white rounded-xl shadow-2xl border border-gray-100 animate-fade-in">
        <h2 className="text-3xl font-extrabold text-gray-800 mb-8 text-center flex items-center justify-center gap-3">
            <FaMoneyBillWave className="text-blue-600" /> Add New Salary
        </h2>

        {/* Live region for accessibility announcements */}
        <div aria-live="polite" className="sr-only">
            {successMessage && `Success: ${successMessage}`}
            {submitError && `Error: ${submitError}`}
            {fetchError && `Error: ${fetchError}`}
        </div>

        {/* Success Message */}
        {successMessage && (
            <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-bounce-in" role="alert">
                <FaCheckCircle className="text-green-500 text-xl" />
                <span className="font-semibold">{successMessage}</span>
            </div>
        )}

        {/* General Submission Error Message */}
        {submitError && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-fade-in" role="alert">
                <FaExclamationTriangle className="text-red-500 text-xl" />
                <span className="font-semibold">Error:</span> {submitError}
            </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6" noValidate>
            {/* Department */}
            <div>
                <label htmlFor="departmentId" className="block text-sm font-medium text-gray-700 mb-1">
                    <FaBuilding className="inline-block mr-2 text-gray-500" /> Department
                </label>
                <select
                    id="departmentId"
                    name="departmentId" // Changed name to match potential backend expectation
                    onChange={handleDepartmentChange}
                    value={salary.departmentId} // Controlled component
                    className={`mt-1 block w-full border p-2 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 ${validationErrors.departmentId ? 'border-red-500' : 'border-gray-300'}`}
                    required
                    aria-invalid={validationErrors.departmentId ? "true" : "false"}
                    aria-describedby="department-error"
                    disabled={isSubmitting || isFetchingStudents}
                    ref={departmentSelectRef}
                >
                    <option value="">Select Department</option>
                    {departments.length > 0 ? (
                        departments.map(dep => (
                            <option key={dep._id} value={dep._id}>{dep.dep_name}</option>
                        ))
                    ) : (
                        <option value="" disabled>No departments available</option>
                    )}
                </select>
                {validationErrors.departmentId && (
                    <p id="department-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.departmentId}
                    </p>
                )}
            </div>

            {/* Student */}
            <div>
                <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-1">
                    <FaUser className="inline-block mr-2 text-gray-500" /> Student
                </label>
                <div className="relative"> {/* For loading spinner */}
                    <select
                        id="studentId"
                        name="studentId"
                        onChange={handleChange}
                        value={salary.studentId} // Controlled component
                        className={`mt-1 block w-full border p-2 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 ${validationErrors.studentId ? 'border-red-500' : 'border-gray-300'}`}
                        required
                        aria-invalid={validationErrors.studentId ? "true" : "false"}
                        aria-describedby="student-error"
                        disabled={isSubmitting || !salary.departmentId || isFetchingStudents || students.length === 0}
                    >
                        <option value="">
                            {isFetchingStudents ? "Loading Students..." :
                                !salary.departmentId ? "Select Department First" :
                                    "Select Student"}
                        </option>
                        {!isFetchingStudents && students.length > 0 && (
                            students.map(stu => (
                                <option key={stu._id} value={stu._id}>{stu.firstName} {stu.lastName} ({stu.studentId})</option>
                            ))
                        )}
                        {!isFetchingStudents && salary.departmentId && students.length === 0 && (
                            <option value="" disabled>No students in this department</option>
                        )}
                    </select>
                    {isFetchingStudents && (
                        <FaSpinner className="animate-spin absolute right-3 top-1/2 -translate-y-1/2 text-blue-500" />
                    )}
                </div>
                {validationErrors.studentId && (
                    <p id="student-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.studentId}
                    </p>
                )}
                {fetchError && salary.departmentId && fetchError.includes("No students found") && (
                    <p className="text-yellow-600 text-sm mt-1 flex items-center gap-1">
                        <FaInfoCircle className="text-yellow-500 text-xs" /> {fetchError}
                    </p>
                )}
            </div>

            {/* Basic Salary */}
            <div>
                <label htmlFor="basicSalary" className="block text-sm font-medium text-gray-700 mb-1">
                    <FaDollarSign className="inline-block mr-2 text-gray-500" /> Basic Salary
                </label>
                <input
                    type="number"
                    id="basicSalary"
                    name="basicSalary"
                    onChange={handleChange}
                    value={salary.basicSalary} // Controlled component
                    className={`mt-1 block w-full border p-2 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 ${validationErrors.basicSalary ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="e.g., 50000"
                    required
                    aria-invalid={validationErrors.basicSalary ? "true" : "false"}
                    aria-describedby="basic-salary-error"
                    disabled={isSubmitting}
                />
                {validationErrors.basicSalary && (
                    <p id="basic-salary-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.basicSalary}
                    </p>
                )}
            </div>

            {/* Allowances */}
            <div>
                <label htmlFor="allowances" className="block text-sm font-medium text-gray-700 mb-1">
                    <FaPlusSquare className="inline-block mr-2 text-gray-500" /> Allowances
                </label>
                <input
                    type="number"
                    id="allowances"
                    name="allowances"
                    onChange={handleChange}
                    value={salary.allowances} // Controlled component
                    className={`mt-1 block w-full border p-2 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 ${validationErrors.allowances ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="e.g., 10000"
                    required
                    aria-invalid={validationErrors.allowances ? "true" : "false"}
                    aria-describedby="allowances-error"
                    disabled={isSubmitting}
                />
                {validationErrors.allowances && (
                    <p id="allowances-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.allowances}
                    </p>
                )}
            </div>

            {/* Deductions */}
            <div>
                <label htmlFor="deductions" className="block text-sm font-medium text-gray-700 mb-1">
                    <FaMinusCircle className="inline-block mr-2 text-gray-500" /> Deductions
                </label>
                <input
                    type="number"
                    id="deductions"
                    name="deductions"
                    onChange={handleChange}
                    value={salary.deductions} // Controlled component
                    className={`mt-1 block w-full border p-2 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 ${validationErrors.deductions ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="e.g., 2000"
                    required
                    aria-invalid={validationErrors.deductions ? "true" : "false"}
                    aria-describedby="deductions-error"
                    disabled={isSubmitting}
                />
                {validationErrors.deductions && (
                    <p id="deductions-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.deductions}
                    </p>
                )}
            </div>

            {/* Pay Date */}
            <div>
                <label htmlFor="payDate" className="block text-sm font-medium text-gray-700 mb-1">
                    <FaCalendarAlt className="inline-block mr-2 text-gray-500" /> Pay Date
                </label>
                <input
                    type="date"
                    id="payDate"
                    name="payDate"
                    onChange={handleChange}
                    value={salary.payDate} // Controlled component
                    className={`mt-1 block w-full border p-2 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 ${validationErrors.payDate ? 'border-red-500' : 'border-gray-300'}`}
                    required
                    aria-invalid={validationErrors.payDate ? "true" : "false"}
                    aria-describedby="pay-date-error"
                    disabled={isSubmitting}
                />
                {validationErrors.payDate && (
                    <p id="pay-date-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.payDate}
                    </p>
                )}
            </div>

            {/* Net salary preview */}
            <div className="col-span-1 md:col-span-2 bg-teal-50 border border-teal-200 rounded-lg p-4 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Net Salary Preview</span>
                <span className="text-xl font-bold text-teal-700">
                    $ {((parseFloat(salary.basicSalary) || 0) + (parseFloat(salary.allowances) || 0) - (parseFloat(salary.deductions) || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
            </div>

            {/* Submit */}
            <div className="col-span-1 md:col-span-2">
                <button
                    type="submit"
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition duration-200 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    disabled={isSubmitting || isLoadingInitial || isFetchingStudents}
                >
                    {isSubmitting ? (
                        <>
                            <FaSpinner className="animate-spin" /> Adding Salary...
                        </>
                    ) : (
                        <>
                            <FaPlusSquare /> Add Salary
                        </>
                    )}
                </button>
            </div>
        </form>
    </div>
);
};

export default AddSalary;
