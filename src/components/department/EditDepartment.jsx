import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaBuilding, FaInfoCircle, FaSpinner, FaExclamationTriangle, FaCheckCircle, FaSave, FaEdit } from 'react-icons/fa'; // Import relevant icons

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const EditDepartment = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [department, setDepartment] = useState({
    dep_name: '',
    description: ''
  });
  const [isLoadingInitial, setIsLoadingInitial] = useState(true); // New: for initial data fetch
  const [isSubmitting, setIsSubmitting] = useState(false); // New: for form submission
  const [fetchError, setFetchError] = useState(null); // New: for initial fetch errors
  const [submitError, setSubmitError] = useState(null); // New: for submission errors
  const [successMessage, setSuccessMessage] = useState(null); // New: for success feedback

  // --- Fetch Department Data on Mount ---
  useEffect(() => {
    const fetchDepartmentData = async () => {
      setIsLoadingInitial(true);
      setFetchError(null); // Clear previous fetch errors
      try {
        const response = await axios.get(`${API_BASE_URL}/api/department/${id}`, {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (response.data.success) {
          setDepartment(response.data.department);
        } else {
          setFetchError(response.data.error || "Department not found.");
        }
      } catch (error) {
        console.error("Error fetching department:", error);
        setFetchError(error.response?.data?.error || "Failed to load department data. Network error or server issue.");
      } finally {
        setIsLoadingInitial(false);
      }
    };
    fetchDepartmentData();
  }, [id]); // Dependency on 'id' ensures re-fetch if ID changes (though unlikely for edit page)

  // --- Handle Form Field Changes ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setDepartment((prevData) => ({ ...prevData, [name]: value }));
  };

  // --- Handle Form Submission ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true); // Start loading for submission
    setSubmitError(null); // Clear previous submission errors
    setSuccessMessage(null); // Clear previous success messages

    // --- Client-side validation ---
    if (!department.dep_name.trim()) {
      setSubmitError("Department Name is required.");
      setIsSubmitting(false);
      return;
    }
    if (department.description.length > 500) { // Example: Max length for description
      setSubmitError("Description cannot exceed 500 characters.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await axios.put(`${API_BASE_URL}/api/department/${id}`, department, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.data.success) {
        setSuccessMessage("Department updated successfully!");
        // Optionally navigate after a short delay to show success message
        setTimeout(() => {
          navigate("/admin-dashboard/departments");
        }, 1500);
      } else {
        setSubmitError(response.data.error || "Failed to update department.");
      }
    } catch (error) {
      console.error("Error updating department:", error);
      setSubmitError(error.response?.data?.error || "An unexpected error occurred during update.");
    } finally {
      setIsSubmitting(false); // End loading, whether success or fail
    }
  };

  // --- Render Logic based on Loading/Error States ---
  if (isLoadingInitial) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="flex flex-col items-center p-8 bg-white rounded-lg shadow-xl">
          <FaSpinner className="animate-spin text-5xl text-blue-500 mb-4" />
          <p className="text-xl font-semibold text-gray-700">Loading department details...</p>
          <p className="text-sm text-gray-500 mt-2">Please wait while we fetch the data.</p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-8 rounded-md shadow-lg text-center flex flex-col items-center gap-4">
          <FaExclamationTriangle className="text-red-500 text-5xl" />
          <h3 className="text-2xl font-bold">Error Loading Department</h3>
          <p className="text-lg">{fetchError}</p>
          <button
            onClick={() => navigate("/admin-dashboard/departments")}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200 shadow"
          >
            Go to Departments List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='max-w-3xl mx-auto mt-10 p-8 bg-white rounded-xl shadow-2xl border border-gray-100 animate-fade-in'>
      <h2 className='text-3xl font-extrabold text-gray-800 mb-8 text-center flex items-center justify-center gap-3'>
        <FaEdit className="text-teal-600" /> Edit Department
      </h2>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-bounce-in">
          <FaCheckCircle className="text-green-500 text-xl" />
          <span className="font-semibold">{successMessage}</span>
        </div>
      )}

      {/* Submission Error Message */}
      {submitError && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 animate-fade-in">
          <FaExclamationTriangle className="text-red-500 text-xl" />
          <span className="font-semibold">Error:</span> {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label htmlFor='dep_name' className='block text-sm font-medium text-gray-700 mb-1'>
            <FaBuilding className="inline-block mr-2 text-gray-500" /> Department Name
          </label>
          <input
            type='text'
            id='dep_name'
            name='dep_name'
            value={department.dep_name || ''} // Ensure controlled component by providing default empty string
            onChange={handleChange}
            placeholder='e.g., Computer Science, Electrical Engineering'
            className='mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150'
            required
            disabled={isSubmitting} // Disable inputs during submission
          />
        </div>

        <div className='mb-6'>
          <label htmlFor='description' className='block text-sm font-medium text-gray-700 mb-1'>
            <FaInfoCircle className="inline-block mr-2 text-gray-500" /> Description
          </label>
          <textarea
            id='description'
            name='description'
            value={department.description || ''} // Ensure controlled component
            onChange={handleChange}
            placeholder='A brief description of the department'
            className='mt-1 p-3 block w-full border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150 resize-y min-h-[100px]'
            rows="4"
            disabled={isSubmitting} // Disable inputs during submission
          />
        </div>

        <button
          type='submit'
          className='w-full mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg transition duration-200 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
          disabled={isSubmitting} // Disable button when submitting
        >
          {isSubmitting ? (
            <>
              <FaSpinner className="animate-spin" /> Updating...
            </>
          ) : (
            <>
              <FaSave /> Update Department
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default EditDepartment;
