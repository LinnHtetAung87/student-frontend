import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaCalendarAlt, FaPaperPlane, FaSpinner, FaExclamationTriangle, FaCheckCircle, FaInfoCircle, FaClipboardList } from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const AddLeaveRequest = () => {
  const { user, loading: authLoading } = useAuth(); // Renamed auth context's loading to authLoading

  const [leave, setLeave] = useState({
    userId: '', // Initialize as empty, set in useEffect
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false); // For in-button spinner
  const [showFullScreenLoading, setShowFullScreenLoading] = useState(false); // New state for full-screen overlay
  const [submitError, setSubmitError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState(null);
  const navigate = useNavigate();
  const leaveTypeRef = useRef(null);
  const startDateRef = useRef(null);
  const [hideSuccessMessage, setHideSuccessMessage] = useState(false);
  const [hideSubmitError, setHideSubmitError] = useState(false);

  useEffect(() => {
    if (user && user._id) {
      setLeave(prev => ({ ...prev, userId: user._id }));
    }
  }, [user]);

  // Effect for success message visibility and animation
  useEffect(() => {
    if (successMessage) {
      setHideSuccessMessage(false); // Ensure it's visible before starting timer
      const timer = setTimeout(() => {
        setHideSuccessMessage(true); // Trigger fade-out animation
        const removeTimer = setTimeout(() => setSuccessMessage(null), 500); // Remove from DOM after fade-out
        return () => clearTimeout(removeTimer);
      }, 3000); // Display for 3 seconds before fading out
      return () => {
        clearTimeout(timer);
        setHideSuccessMessage(false); // Reset on unmount or message change
      };
    }
  }, [successMessage]);

  // Effect for submit error visibility and animation
  useEffect(() => {
    if (submitError) {
      setHideSubmitError(false); // Ensure it's visible before starting timer
      const timer = setTimeout(() => {
        setHideSubmitError(true); // Trigger fade-out animation
        const removeTimer = setTimeout(() => setSubmitError(null), 500); // Remove from DOM after fade-out
        return () => clearTimeout(removeTimer);
      }, 5000); // Display for 5 seconds before fading out
      return () => {
        clearTimeout(timer);
        setHideSubmitError(false); // Reset on unmount or message change
      };
    }
  }, [submitError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLeave((prevState) => ({ ...prevState, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: null }));
    }
    if (name === 'startDate' || name === 'endDate') {
      setValidationErrors(prev => ({ ...prev, dateRange: null, pastDate: null }));
    }
  };

  const validateForm = () => {
    const errors = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!leave.leaveType) {
      errors.leaveType = "Leave Type is required.";
    }
    if (!leave.startDate) {
      errors.startDate = "Start Date is required.";
    }
    if (!leave.endDate) {
      errors.endDate = "End Date is required.";
    }

    if (leave.startDate && leave.endDate) {
      const startDateObj = new Date(leave.startDate + 'T00:00:00'); // Add time to avoid timezone issues
      const endDateObj = new Date(leave.endDate + 'T00:00:00'); // Add time to avoid timezone issues

      if (startDateObj > endDateObj) {
        errors.dateRange = "Start Date cannot be after End Date.";
      }
      if (startDateObj < today || endDateObj < today) {
        errors.pastDate = "Leave dates cannot be in the past.";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);

    if (!user || !user._id) {
      setSubmitError("User data not loaded. Please try logging in again.");
      return;
    }

    const isValid = validateForm();
    if (!isValid) {
      if (validationErrors.leaveType && leaveTypeRef.current) {
        leaveTypeRef.current.focus();
      } else if (validationErrors.startDate && startDateRef.current) {
        startDateRef.current.focus();
      }
      return;
    }

    setIsSubmitting(true); // Start button loading
    setShowFullScreenLoading(true); // Start full-screen loading

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const leaveDataToSend = { ...leave, userId: user._id };

      const response = await axios.post(
        `${API_BASE_URL}/api/leave/add`, leaveDataToSend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setSuccessMessage("Leave request submitted successfully!");
        setLeave({
          userId: user._id,
          leaveType: '',
          startDate: '',
          endDate: '',
          reason: ''
        });
        setValidationErrors({});
        // Give time for success message animation before redirecting and hiding full screen loader
        setTimeout(() => {
          setShowFullScreenLoading(false);
          navigate(`/student-dashboard/leaves/${user._id}`);
        }, 1500);
      } else {
        setSubmitError(response.data.error || "Failed to submit leave request.");
        setShowFullScreenLoading(false); // Hide full-screen loading on error
      }
    } catch (error) {
      console.error("Error submitting leave request:", error);
      if (error.response && error.response.data && error.response.data.error) {
        setSubmitError(error.response.data.error);
      } else {
        setSubmitError("An unexpected error occurred. Please check your network and try again.");
      }
      setShowFullScreenLoading(false); // Hide full-screen loading on network error
    } finally {
      setIsSubmitting(false); // Always stop button loading
    }
  };

  if (authLoading) { // Only check authLoading here
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-gray-200 bg-opacity-75 z-50 animate-fade-in">
        <div className="flex flex-col items-center p-8 bg-white rounded-lg shadow-xl">
          {/* Using the teal-blue spinner for consistency */}
          <div className="spinner-teal-blue spinner-lg text-5xl mb-4"></div>
          <p className="text-xl font-semibold text-gray-700">Loading user data...</p>
          <p className="text-sm text-gray-500 mt-2">Please wait while we prepare the form.</p>
        </div>
      </div>
    );
  }

  if (!user || !user._id) {
    return (
      <div className='max-w-4xl mx-auto mt-10 bg-white p-8 rounded-xl shadow-2xl border border-gray-100 flex justify-center items-center h-64 text-red-700 animate-fade-in'>
        <FaExclamationTriangle className="text-red-500 text-4xl mr-3" />
        <p className="text-lg">User not logged in or data unavailable. Please log in.</p>
        <button onClick={() => navigate('/login')} className="ml-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Login</button>
      </div>
    );
  }

  if (showFullScreenLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-gray-200 bg-opacity-75 z-50 animate-fade-in">
        <div className="flex flex-col items-center p-8 bg-white rounded-lg shadow-xl">
          <div className="spinner-teal-blue spinner-lg text-5xl mb-4"></div>
          <p className="text-xl font-semibold text-gray-700">Submitting Leave Request...</p>
          <p className="text-sm text-gray-500 mt-2">Please wait while your request is processed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className='max-w-4xl mx-auto mt-10 bg-white p-8 rounded-xl shadow-2xl border border-gray-100 animate-fade-in relative'>
      <h2 className='text-3xl font-extrabold text-gray-800 mb-8 text-center flex items-center justify-center gap-3'>
        <FaCalendarAlt className="text-teal-600" /> Request for Leave
      </h2>
      <div aria-live="polite" className="sr-only">
        {successMessage && `Success: ${successMessage}`}
        {submitError && `Error: ${submitError}`}
      </div>
      {successMessage && (
        <div className={`bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 ${hideSuccessMessage ? 'animate-fade-out' : 'animate-bounce-in'}`} role="alert">
          <FaCheckCircle className="text-green-500 text-xl" />
          <span className="font-semibold">{successMessage}</span>
        </div>
      )}
      {submitError && (
        <div className={`bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2 ${hideSubmitError ? 'animate-fade-out' : 'animate-fade-in'}`} role="alert">
          <FaExclamationTriangle className="text-red-500 text-xl" />
          <span className="font-semibold">Error:</span> {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className='flex flex-col space-y-6'>
        <div>
          <label htmlFor='leaveType' className='block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2'>
            <FaClipboardList className="text-gray-500" /> Leave Type
          </label>
          <select
            id='leaveType'
            name='leaveType'
            onChange={handleChange}
            value={leave.leaveType}
            className={`mt-1 p-2 block w-full border rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150 ${validationErrors.leaveType ? 'border-red-500' : 'border-gray-300'}`}
            required
            disabled={isSubmitting} // Disable when button spinner is active
            aria-invalid={validationErrors.leaveType ? "true" : "false"}
            aria-describedby="leave-type-error"
            ref={leaveTypeRef}
          >
            <option value=''>Select Leave Type</option>
            <option value='Sick Leave'>Sick Leave</option>
            <option value='Casual Leave'>Casual Leave</option>
            <option value='Maternity Leave'>Maternity Leave</option>
            <option value='Annual Leave'>Annual Leave</option>
            <option value='Other'>Other</option>
          </select>
          {validationErrors.leaveType && (
            <p id="leave-type-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
              <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.leaveType}
            </p>
          )}
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div>
            <label htmlFor='startDate' className='block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2'>
              <FaCalendarAlt className="text-gray-500" /> From Date
            </label>
            <input
              type='date'
              id='startDate'
              name='startDate'
              onChange={handleChange}
              value={leave.startDate}
              className={`mt-1 p-2 block w-full border rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150 ${validationErrors.startDate || validationErrors.dateRange || validationErrors.pastDate ? 'border-red-500' : 'border-gray-300'}`}
              required
              disabled={isSubmitting}
              aria-invalid={validationErrors.startDate || validationErrors.dateRange || validationErrors.pastDate ? "true" : "false"}
              aria-describedby="start-date-error date-range-error past-date-error"
              ref={startDateRef}
            />
            {validationErrors.startDate && (
              <p id="start-date-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.startDate}
              </p>
            )}
          </div>

          <div>
            <label htmlFor='endDate' className='block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2'>
              <FaCalendarAlt className="text-gray-500" /> To Date
            </label>
            <input
              type='date'
              id='endDate'
              name='endDate'
              onChange={handleChange}
              value={leave.endDate}
              className={`mt-1 p-2 block w-full border rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150 ${validationErrors.endDate || validationErrors.dateRange || validationErrors.pastDate ? 'border-red-500' : 'border-gray-300'}`}
              required
              disabled={isSubmitting}
              aria-invalid={validationErrors.endDate || validationErrors.dateRange || validationErrors.pastDate ? "true" : "false"}
              aria-describedby="end-date-error date-range-error past-date-error"
            />
            {validationErrors.endDate && (
              <p id="end-date-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.endDate}
              </p>
            )}
          </div>
          {(validationErrors.dateRange || validationErrors.pastDate) && (
            <div className="col-span-full">
              <p id="date-range-error" className="text-red-600 text-sm mt-1 flex items-center gap-1">
                <FaExclamationTriangle className="text-red-500 text-xs" /> {validationErrors.dateRange || validationErrors.pastDate}
              </p>
            </div>
          )}
        </div>
        <div>
          <label htmlFor='reason' className='block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2'>
            <FaInfoCircle className="text-gray-500" /> Reason
          </label>
          <textarea
            id='reason'
            name='reason'
            onChange={handleChange}
            value={leave.reason}
            placeholder='Briefly describe the reason for your leave (optional)'
            rows="4"
            className='mt-1 p-2 block w-full border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 transition duration-150'
            disabled={isSubmitting}
          ></textarea>
        </div>
        <button
          type='submit'
          className='mt-6 w-full bg-teal-600 text-white py-3 px-4 rounded-lg hover:bg-teal-700 font-bold shadow-lg transition duration-200 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
          disabled={isSubmitting} // Disable when button spinner is active
        >
          {isSubmitting ? (
            <>
              <div className="spinner-teal-blue"></div> {/* Use the smaller spinner here */}
              Submitting Request...
            </>
          ) : (
            <>
              <FaPaperPlane /> Submit Request
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default AddLeaveRequest;
