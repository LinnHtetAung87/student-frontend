import React, { useEffect, useState } from 'react';
import SummaryCard from './SummaryCard';
import axios from 'axios';
import {
  FaUsers, FaBuilding, FaMoneyBillWave,
  FaFileAlt, FaCheckCircle, FaHourglassHalf, FaTimesCircle,
  FaExclamationTriangle, FaInfoCircle // Ensure these are imported
} from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const AdminSummary = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get('${API_BASE_URL}/api/dashboard/summary', {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem('token')}`
          }
        });
        setSummary(response.data);
      } catch (err) {
        console.error("Error fetching summary:", err);
        if (err.response) {
          setError(err.response.data.error || "Failed to fetch summary data.");
          // You might still want to alert for immediate feedback, or just show the error message.
          alert(err.response.data.error || "Failed to fetch summary data.");
        } else {
          setError("Network error. Please check your connection.");
          alert("Network error. Please check your connection.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  // Full-page loading overlay with animation
  if (loading) {
    return (
      <div className="loader-container">
        {/* Use the new spinner classes here */}
        <div className="spinner-base spinner-lg"></div>
        <p className="loader-text">Loading dashboard insights...</p>
      </div>
    );
  }

  // Display error message if fetching failed
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-red-100 text-red-700 text-lg">
        <FaExclamationTriangle className="text-5xl mb-4" />
        <p>Error: {error}</p>
        <p className="mt-2">Please try refreshing the page.</p>
      </div>
    );
  }

  // If summary is null but not loading and no error, it means data couldn't be loaded (edge case)
  if (!summary) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100 text-gray-700 text-lg">
        <FaInfoCircle className="text-5xl mb-4" />
        <p>No dashboard data available.</p>
        <p className="mt-2">It seems like there was an issue loading the information.</p>
      </div>
    );
  }

  // Destructure summary data for easier access
  const { totalStudents, totalDepartments, totalSalary, leaveSummary } = summary;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h3 className="text-3xl font-extrabold text-gray-800 mb-2 border-b pb-2">Dashboard Overview</h3>
      <p className="text-gray-600 mb-8">Quick insights into your Student management system</p>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <SummaryCard
          icon={<FaUsers size={24} />}
          text="Total Students"
          number={totalStudents}
          color="bg-teal-600"
        />
        <SummaryCard
          icon={<FaBuilding size={24} />}
          text="Total Departments"
          number={totalDepartments}
          color="bg-yellow-600"
        />
        <SummaryCard
          icon={<FaMoneyBillWave size={24} />}
          text="Total Monthly Pay"
          number={totalSalary}
          color="bg-red-600"
        />
        <SummaryCard
          icon={<FaFileAlt size={24} />}
          text="Students Applied for Leave"
          number={leaveSummary.appliedFor}
          color="bg-blue-600"
        />
      </div>

      <div className="mt-12 p-6 bg-white rounded-lg shadow-lg">
        <h3 className="text-3xl text-center font-extrabold text-gray-800 mb-6 border-b pb-3">Leave Details</h3>
        {/* Leave Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SummaryCard
            icon={<FaFileAlt size={24} />}
            text="Total Leave Requests"
            number={leaveSummary.approved + leaveSummary.rejected + leaveSummary.pending}
            color="bg-purple-600"
          />
          <SummaryCard
            icon={<FaCheckCircle size={24} />}
            text="Leave Approved"
            number={leaveSummary.approved}
            color="bg-green-600"
          />
          <SummaryCard
            icon={<FaHourglassHalf size={24} />}
            text="Leave Pending"
            number={leaveSummary.pending}
            color="bg-yellow-500"
          />
          <SummaryCard
            icon={<FaTimesCircle size={24} />}
            text="Leave Rejected"
            number={leaveSummary.rejected}
            color="bg-red-600"
          />
        </div>
      </div>
    </div>
  );
};

export default AdminSummary;
