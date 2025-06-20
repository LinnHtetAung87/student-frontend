import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import DataTable from 'react-data-table-component';
import { FaPlus, FaSearch, FaBuilding, FaSpinner, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa'; // Import relevant icons

// Assume these are correctly defined in DepartmentHelper.js
// Example:
// export const columns = [
//     { name: 'S.No', selector: row => row.sno, sortable: true, width: '80px' },
//     { name: 'Department Name', selector: row => row.dep_name, sortable: true },
//     { name: 'Description', selector: row => row.description, sortable: true, grow: 2 },
//     { name: 'Action', selector: row => row.action, ignoreRowClick: true, allowOverflow: true, button: true },
// ];

// export const DepartmentButtons = ({ Id, onDepartmentDelete }) => (
//     <div className="flex space-x-2">
//         <Link to={`/admin-dashboard/edit-department/${Id}`} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-3 rounded text-xs">
//             Edit
//         </Link>
//         <button onClick={() => onDepartmentDelete(Id)} className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-xs">
//             Delete
//         </button>
//     </div>
// );

import { columns, DepartmentButtons } from "../../utils/DepartmentHelper"; // Keep your existing import

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true); // Renamed from deploading for clarity
  const [error, setError] = useState(null); // New state for error messages
  const [deletedId, setDeletedId] = useState(null); // To give feedback on deletion

  // Function to handle department deletion from the UI state (optimistic update)
  const onDepartmentDelete = (id) => {
    // Optimistic update: remove immediately from UI
    setDepartments(prevDeps => prevDeps.filter(dep => dep._id !== id));
    setDeletedId(id); // Set the ID of the deleted item for a brief success message
    setTimeout(() => setDeletedId(null), 3000); // Clear message after 3 seconds
  };

  // Consolidated fetchDepartments function
  const fetchDepartmentsData = async () => {
    setIsLoading(true);
    setError(null); // Clear previous errors
    try {
      const response = await axios.get(`${API_BASE_URL}/api/department`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.data.success) {
        let sno = 1;
        const formattedData = response.data.departments.map((dep) => ({
          _id: dep._id,
          sno: sno++,
          dep_name: dep.dep_name,
          description: dep.description,
          action: (<DepartmentButtons Id={dep._id} onDepartmentDelete={handleDelete} />) // Use handleDelete directly
        }));
        setDepartments(formattedData);
      } else {
        setError(response.data.error || "Failed to fetch departments.");
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
      setError(err.response?.data?.error || "Network error or server unavailable.");
    } finally {
      setIsLoading(false);
    }
  };

  // Effect hook to fetch data on component mount
  useEffect(() => {
    fetchDepartmentsData();
  }, []); // Empty dependency array means this runs once on mount

  // Handle actual deletion via API call
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this department? This action cannot be undone.')) {
      try {
        const response = await axios.delete(`${API_BASE_URL}/api/departments/${id}`, {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (response.data.success) {
          onDepartmentDelete(id); // Call the optimistic update
        } else {
          setError(response.data.error || "Failed to delete department.");
          // If optimistic update was done, maybe re-fetch or re-add the item if server failed
          fetchDepartmentsData(); // Re-fetch to ensure state is in sync
        }
      } catch (err) {
        console.error('Failed to delete:', err);
        setError(err.response?.data?.error || "Error deleting department.");
        fetchDepartmentsData(); // Re-fetch to ensure state is in sync
      }
    }
  };

  // Memoize filteredDepartments to prevent unnecessary re-renders
  const filteredDepartments = useMemo(() => {
    return departments.filter(dep =>
      dep.dep_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dep.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [departments, searchTerm]);

  const customStyles = {
    headCells: {
      style: {
        fontWeight: 'bold',
        fontSize: '14px',
        backgroundColor: '#f3f4f6', // Light gray header
      },
    },
    rows: {
      highlightOnHoverStyle: {
        backgroundColor: '#e6f7ff', // Light blue on hover
        borderBottomColor: '#FFFFFF',
        borderRadius: '5px',
        outline: '1px solid #88d4ff',
      },
    },
    pagination: {
      style: {
        marginTop: '20px',
        borderTop: '1px solid #e5e7eb',
        paddingTop: '10px',
      },
    },
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-xl p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
          <h3 className="text-3xl font-extrabold text-gray-800 flex items-center gap-3 mb-4 sm:mb-0">
            <FaBuilding className="text-teal-600" /> Manage Departments
          </h3>
          <Link
            to="/admin-dashboard/add-department"
            className="bg-teal-600 text-white px-5 py-2 rounded-lg hover:bg-teal-700 transition duration-300 ease-in-out transform hover:scale-105 flex items-center gap-2 shadow-md"
          >
            <FaPlus /> Add Department
          </Link>
        </div>

        {/* Search Bar */}
        <div className='mb-6 flex items-center border border-gray-300 rounded-md shadow-sm overflow-hidden'>
          <FaSearch className="ml-4 text-gray-400" />
          <input
            type='text'
            placeholder='Search by Department Name or Description...'
            className='flex-1 px-4 py-2 outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition duration-200'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 bg-gray-100 rounded-lg shadow-inner">
            <FaSpinner className="animate-spin text-5xl text-blue-500 mb-4" />
            <p className="text-xl font-semibold text-gray-700">Loading departments...</p>
            <p className="text-sm text-gray-500 mt-2">Please wait while we fetch the data.</p>
          </div>
        ) : error ? (
          /* Error State */
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-md flex items-center gap-2">
            <FaExclamationTriangle className="text-red-500 text-xl" />
            <span className="font-semibold">Error:</span> {error}
            <button
              onClick={fetchDepartmentsData}
              className="ml-auto px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition duration-200"
            >
              Retry
            </button>
          </div>
        ) : (
          /* Data Table or No Data Message */
          <>
            {deletedId && (
              <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-3 rounded-md mb-4 shadow-md flex items-center gap-2 animate-bounce-in">
                <FaInfoCircle className="text-yellow-500 text-lg" />
                <span className="font-medium">Department successfully deleted!</span>
              </div>
            )}
            {filteredDepartments.length > 0 ? (
              <div className='mt-5 border border-gray-200 rounded-lg overflow-hidden shadow-sm'>
                <DataTable
                  columns={columns}
                  data={filteredDepartments}
                  pagination
                  highlightOnHover
                  responsive
                  striped
                  customStyles={customStyles}
                  noDataComponent={
                    <div className="p-4 text-center text-gray-500">
                      No matching departments found.
                    </div>
                  }
                />
              </div>
            ) : (
              <div className="p-10 text-center text-gray-600 bg-gray-100 rounded-lg shadow-inner flex flex-col items-center">
                <FaInfoCircle className="text-5xl text-blue-400 mb-4" />
                <p className="text-lg font-semibold">No Departments Found</p>
                <p className="text-sm text-gray-500 mt-2">
                  {searchTerm ? "Your search did not match any departments." : "It looks like there are no departments added yet."}
                </p>
                {!searchTerm && (
                  <Link
                    to="/admin-dashboard/add-department"
                    className="mt-6 bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600 transition duration-300 ease-in-out flex items-center gap-2"
                  >
                    <FaPlus /> Add First Department
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default DepartmentList;
