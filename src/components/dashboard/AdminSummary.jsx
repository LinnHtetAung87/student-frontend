// AdminSummary.jsx
import React, { useEffect, useState } from 'react';
import SummaryCard from './SummaryCard';
import axios from 'axios';
import {
  FaUsers, FaBuilding, FaMoneyBillWave,
  FaFileAlt, FaCheckCircle, FaHourglassHalf, FaTimesCircle,
  FaExclamationTriangle, FaInfoCircle
} from 'react-icons/fa';
import RadarChartComponent from './RadarChartComponent';
import SummaryAreaChartComponent from './AreaChartComponent'; // Ensure this is correctly imported
import SummaryPieChartComponent from './SummaryPieChartComponent'; // Correct import for Pie Chart
import SummaryLineChartComponent from './SummaryLineChartComponent'; // <--- Import the new Line Chart component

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
        const response = await axios.get(`${API_BASE_URL}/api/dashboard/summary`, {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem('token')}`
          }
        });
        setSummary(response.data);
      } catch (err) {
        console.error("Error fetching summary:", err);
        if (err.response) {
          setError(err.response.data.error || "Failed to fetch summary data.");
        } else {
          setError("Network error. Please check your connection.");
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
      <div className="loader-container flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="spinner-base spinner-lg animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
        <p className="loader-text mt-4 text-lg text-gray-700">Loading dashboard insights...</p>
      </div>
    );
  }

  // Display error message if fetching failed
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-red-100 text-red-700 text-lg p-6 rounded-lg shadow-md">
        <FaExclamationTriangle className="text-5xl mb-4" />
        <p>Error: {error}</p>
        <p className="mt-2">Please try refreshing the page.</p>
      </div>
    );
  }

  // If summary is null but not loading and no error, it means data couldn't be loaded (edge case)
  if (!summary) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100 text-gray-700 text-lg p-6 rounded-lg shadow-md">
        <FaInfoCircle className="text-5xl mb-4" />
        <p>No dashboard data available.</p>
        <p className="mt-2">It seems like there was an issue loading the information.</p>
      </div>
    );
  }

  // Destructure summary data for easier access
  const { totalStudents, totalDepartments, totalSalary, leaveSummary } = summary;

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-inter"> {/* Added font-inter */}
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
      <div className="mt-12 p-6 bg-white rounded-lg shadow-lg">
        <h3 className="text-3xl text-center font-extrabold text-gray-800 mb-6 border-b pb-3">Radar Chart</h3>
        <div className="flex justify-center">
          <div className="w-full md:w-[600px] lg:w-[700px] xl:w-[800px] h-[800px]">
            <RadarChartComponent summary={summary} />
          </div>
        </div>
      </div>
      {/* New Area Chart Section */}
      <SummaryAreaChartComponent summary={summary} /> {/* <--- Pass the summary prop */}

      {/* New Pie Chart Section */}
      <SummaryPieChartComponent summary={summary} /> {/* <--- Add the new Pie Chart component */}

      {/* New Line Chart Section */}
      <SummaryLineChartComponent summary={summary} /> {/* <--- Add the new Line Chart component */}
    </div>
  );
};
export default AdminSummary;
