import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import DataTable from 'react-data-table-component';
import { FaSpinner, FaExclamationTriangle, FaSearch, FaFilter, FaCheckCircle, FaTimesCircle, FaClock, FaBuilding, FaUser, FaInfoCircle, FaCalendarAlt, FaStar } from 'react-icons/fa'; // Import more icons
import { columns, LeaveButtons } from '../../utils/LeaveHelper'; // Ensure LeaveButtons and columns are imported

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const Table = () => {
    // State to hold all fetched leaves
    const [leaves, setLeaves] = useState([]);
    // State for search input
    const [searchTerm, setSearchTerm] = useState('');
    // State for status filter, defaulting to 'All'
    const [filterStatus, setFilterStatus] = useState('All');
    // State to indicate initial data fetching status (full screen loader)
    const [loadingInitial, setLoadingInitial] = useState(true);
    // State for any error messages during fetch
    const [fetchError, setFetchError] = useState(null);
    // State to reset pagination when filters change
    const [resetPaginationToggle, setResetPaginationToggle] = useState(false);

    // --- Custom Loading Component for DataTable ---
    const CustomLoader = () => (
        <div className="flex flex-col items-center justify-center py-6">
            <FaSpinner className="animate-spin text-4xl text-teal-500 mb-3" />
            <p className="text-gray-600">Loading leave data...</p>
        </div>
    );

    const fetchLeaves = async () => {
        setLoadingInitial(true); // Start initial loading
        setFetchError(null);     // Clear previous errors
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error("Authentication token not found. Please log in.");
            }

            const response = await axios.get(`${API_BASE_URL}/api/leave`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.data.success) {
                let sno = 1;
                const data = response.data.leaves.filter((leave) => leave.studentId).map((leave) => {
                    const startDate = new Date(leave.startDate);
                    const endDate = new Date(leave.endDate);
                    // Calculate days correctly including both start and end dates
                    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

                    return {
                        _id: leave._id,
                        sno: sno++,
                        studentId: leave.studentId.studentId,
                        name: leave.studentId.userId.name,
                        leaveType: leave.leaveType,
                        // Use optional chaining and nullish coalescing for safety
                        department: leave.studentId.department?.dep_name ?? 'N/A',
                        days: diffDays,
                        status: leave.status,
                        action: (<LeaveButtons Id={leave._id} />), // Pass the Id prop correctly
                    };
                });
                setLeaves(data);
            } else {
                setFetchError(response.data.error || "Failed to fetch leaves.");
            }
        } catch (err) {
            console.error("Error fetching leaves:", err);
            if (err.response && err.response.data && err.response.data.error) {
                setFetchError(err.response.data.error);
            } else {
                setFetchError("An unexpected network error occurred. Please try again.");
            }
        } finally {
            setLoadingInitial(false); // End initial loading
        }
    };

    // Effect to fetch leaves on component mount
    useEffect(() => {
        fetchLeaves();
    }, []); // Empty dependency array means this runs once on mount

    // --- Memoized Columns (from LeaveHelper, but added enhanced cell rendering here for demonstration) ---
    // You might want to move these enhanced 'cell' renderings into your LeaveHelper.js `columns` definition
    // for better separation of concerns, but I'm showing them here to demonstrate enhanced UI.
    const memoizedColumns = useMemo(() => [
        {
            name: 'SNO',
            selector: (row) => row.sno,
            sortable: true,
            width: '80px',
        },
        {
            name: 'STUDENT ID',
            selector: (row) => row.studentId,
            sortable: true,
            width: '120px',
            cell: row => (
                <div className="flex items-center gap-1">
                    <FaStar className="text-yellow-500 text-xs" /> {row.studentId}
                </div>
            )
        },
        {
            name: 'NAME',
            selector: (row) => row.name,
            sortable: true,
            width: '150px',
            cell: row => (
                <div className="flex items-center gap-1">
                    <FaUser className="text-blue-500 text-sm" /> {row.name}
                </div>
            )
        },
        {
            name: 'DEPARTMENT',
            selector: (row) => row.department,
            sortable: true,
            width: '150px',
            cell: row => (
                <div className="flex items-center gap-1">
                    <FaBuilding className="text-green-500 text-sm" /> {row.department}
                </div>
            )
        },
        {
            name: 'LEAVE TYPE',
            selector: (row) => row.leaveType,
            sortable: true,
            width: '150px',
            cell: row => (
                <div className="flex items-center gap-1">
                    <FaInfoCircle className="text-purple-500 text-sm" /> {row.leaveType}
                </div>
            )
        },
        {
            name: 'DAYS',
            selector: (row) => row.days,
            sortable: true,
            width: '100px',
            cell: row => (
                <div className="flex items-center gap-1">
                    <FaClock className="text-orange-500 text-sm" /> {row.days}
                </div>
            )
        },
        {
            name: 'STATUS',
            selector: (row) => row.status,
            sortable: true,
            width: '120px',
            cell: row => (
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${row.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        row.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                    }`}>
                    {row.status}
                </span>
            )
        },
        {
            name: 'ACTION',
            selector: (row) => row.action,
            center: true,
            width: '180px', // Adjusted width to fit buttons
        }
    ], []);


    // Effect to filter leaves whenever 'leaves', 'searchTerm', or 'filterStatus' changes
    const filteredLeaves = useMemo(() => {
        let currentFilteredLeaves = leaves;

        // Apply search filter
        if (searchTerm) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            currentFilteredLeaves = currentFilteredLeaves.filter(
                (leave) =>
                    leave.department.toLowerCase().includes(lowerCaseSearchTerm) ||
                    leave.name.toLowerCase().includes(lowerCaseSearchTerm) ||
                    leave.studentId.toLowerCase().includes(lowerCaseSearchTerm) ||
                    leave.leaveType.toLowerCase().includes(lowerCaseSearchTerm) ||
                    leave.status.toLowerCase().includes(lowerCaseSearchTerm) // Also search by status text
            );
        }

        // Apply status filter
        if (filterStatus !== 'All') {
            currentFilteredLeaves = currentFilteredLeaves.filter(
                (leave) => leave.status.toLowerCase() === filterStatus.toLowerCase()
            );
        }

        return currentFilteredLeaves;
    }, [leaves, searchTerm, filterStatus]);

    // Reset pagination when searchTerm or filterStatus changes
    useEffect(() => {
        setResetPaginationToggle(prev => !prev);
    }, [searchTerm, filterStatus]);

    // --- Render Logic ---

    // Initial loading screen
    if (loadingInitial) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
                <FaSpinner className="animate-spin text-6xl text-teal-600 mb-5" />
                <p className="text-2xl font-semibold text-gray-700">Loading leave data, please wait...</p>
                <p className="text-md text-gray-500 mt-2">Fetching the latest leave requests for you.</p>
            </div>
        );
    }

    // Error display screen (after initial load attempt)
    if (fetchError) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-8 rounded-lg shadow-xl text-center flex flex-col items-center gap-5">
                    <FaExclamationTriangle className="text-red-500 text-6xl" />
                    <h3 className="text-3xl font-bold">Error Loading Data</h3>
                    <p className="text-lg leading-relaxed">{fetchError}</p>
                    <button
                        onClick={fetchLeaves} // Retry button
                        className="mt-6 px-8 py-3 bg-red-600 text-white font-bold rounded-lg shadow-md hover:bg-red-700 transition duration-300 transform hover:scale-105 flex items-center gap-2"
                    >
                        <FaSpinner className={loadingInitial ? "animate-spin" : "hidden"} />
                        Retry Loading Data
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className='p-6 bg-white rounded-xl shadow-lg animate-fade-in'>
            <h3 className='text-3xl font-extrabold text-gray-800 mb-8 text-center flex items-center justify-center gap-3'>
                <FaCalendarAlt className="text-teal-600" /> All Leave Requests
            </h3>

            <div className='flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0 md:space-x-4'>
                <div className="relative flex-grow md:w-auto w-full">
                    <input
                        type='text'
                        placeholder='Search by ID, Name, Department, Type, or Status...'
                        className='pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-teal-500 transition duration-150 text-gray-700'
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Search leave requests"
                    />
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
                <div className='flex space-x-3 w-full md:w-auto justify-center'>
                    {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
                        <button
                            key={status}
                            className={`px-5 py-2 rounded-lg text-white font-medium transition-all duration-300 shadow-sm flex items-center gap-2
                                ${filterStatus === status
                                    ? 'bg-teal-600 hover:bg-teal-700 ring-2 ring-teal-300' // Active state
                                    : 'bg-gray-500 hover:bg-gray-600' // Inactive state
                                }`}
                            onClick={() => setFilterStatus(status)}
                        >
                            {status === 'All' && <FaFilter />}
                            {status === 'Pending' && <FaClock />}
                            {status === 'Approved' && <FaCheckCircle />}
                            {status === 'Rejected' && <FaTimesCircle />}
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            <DataTable
                columns={memoizedColumns} // Using memoized columns with enhanced cell rendering
                data={filteredLeaves}
                pagination
                paginationResetDefaultPage={resetPaginationToggle} // Reset pagination on filter/search change
                highlightOnHover
                pointerOnHover
                striped
                responsive
                progressPending={loadingInitial} // Show main loader if initial data is still loading
                progressComponent={<CustomLoader />} // Use custom loading component
                noDataComponent={
                    <div className="p-8 text-center text-gray-500 flex flex-col items-center">
                        <FaInfoCircle className="text-5xl text-gray-400 mb-4" />
                        {searchTerm || filterStatus !== 'All' ?
                            <p className="text-lg">No leave requests found matching your current filters.</p> :
                            <p className="text-lg">No leave requests available to display.</p>
                        }
                    </div>
                }
                className="border border-gray-200 rounded-md shadow-md overflow-hidden"
                fixedHeader
                fixedHeaderScrollHeight="600px"
                customStyles={{
                    headCells: {
                        style: {
                            backgroundColor: '#e0f7fa', // Light teal background for header
                            fontWeight: 'bold',
                            fontSize: '15px',
                            color: '#004d40', // Dark teal text
                            padding: '12px 15px',
                        },
                    },
                    cells: {
                        style: {
                            padding: '10px 15px',
                        },
                    },
                    rows: {
                        highlightOnHoverStyle: {
                            backgroundColor: '#e0f2f7', // Lighter blue hover
                            borderBottomColor: '#b2ebf2',
                            outline: '1px solid #80deea', // Cyan-300 outline
                        },
                    },
                }}
            />
        </div>
    );
};

export default Table;
