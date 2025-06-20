import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import DataTable from 'react-data-table-component';
import { Link } from 'react-router-dom';
// Import specific icons for clarity and control
import { FaPlus, FaSearch, FaUserGraduate, FaSpinner, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';

// Assuming StudentButtons is correctly imported and provides the action buttons
import { StudentButtons } from "../../utils/StudentHelper";

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const List = () => {
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);

    // Memoize the columns to prevent unnecessary re-renders of DataTable
    // and to include our custom profile image rendering.
    const columns = useMemo(() => [
        {
            name: 'S.No',
            selector: row => row.sno,
            sortable: true,
            width: '70px',
        },
        {
            name: 'Profile',
            cell: row => (
                <img
                    width={40}
                    height={40}
                    className='rounded-full object-cover w-10 h-10 border border-gray-200 shadow-sm' // Added shadow-sm for subtle depth
                    src={row.profileImage} // Already handled fallback in data mapping
                    alt={`Profile of ${row.name}`}
                    onError={(e) => { e.target.src = '/default_avatar.png'; }} // Fallback on image load error
                />
            ),
            width: '80px',
            center: true,
        },
        {
            name: 'Name',
            selector: row => row.name,
            sortable: true,
            minWidth: '150px',
        },
        {
            name: 'Department',
            selector: row => row.dep_name,
            sortable: true,
            minWidth: '150px',
        },
        {
            name: 'Student ID', // Added Student ID column for clarity
            selector: row => row.studentId,
            sortable: true,
            minWidth: '120px',
        },
        {
            name: 'Date of Birth',
            selector: row => row.dob,
            sortable: true,
            minWidth: '120px',
        },
        {
            name: 'Action',
            cell: row => <StudentButtons Id={row._id} onStudentChange={fetchStudents} />, // Pass a callback to re-fetch after action
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            width: '180px',
        },
    ], []); // Dependencies are stable, so useMemo is effective

    // --- Data Fetching Logic ---
    const fetchStudents = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_BASE_URL}/api/student`, {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.data.success) {
                let sno = 1;
                const data = response.data.students.map((student) => ({
                    _id: student._id,
                    sno: sno++,
                    dep_name: student.department?.dep_name ?? 'N/A',
                    name: student.userId?.name ?? 'N/A',
                    studentId: student.studentId ?? 'N/A',
                    dob: student.dob ? new Date(student.dob).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A',
                    profileImage: student.userId?.profileImage ? `http://localhost:5000/${student.userId.profileImage}` : '/default_avatar.png',
                }));
                setStudents(data);
            } else {
                setError(response.data.error || "Failed to fetch student data.");
            }
        } catch (err) {
            console.error("Error fetching students:", err);
            if (err.response && err.response.data && err.response.data.error) {
                setError(err.response.data.error);
            } else {
                setError("An unexpected error occurred while fetching student data.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    // --- Filtering Logic ---
    useEffect(() => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        const filtered = students.filter(student =>
        (student.name?.toLowerCase().includes(lowerCaseSearchTerm) ||
            student.dep_name?.toLowerCase().includes(lowerCaseSearchTerm) ||
            student.studentId?.toLowerCase().includes(lowerCaseSearchTerm))
        );
        setFilteredStudents(filtered);
    }, [searchTerm, students]);

    // Custom loading component for DataTable
    const CustomLoader = () => (
        <div className="flex flex-col items-center justify-center p-8 text-blue-600 bg-gray-50 rounded-b-lg">
            <FaSpinner className="animate-spin text-5xl mb-4" />
            <p className="text-xl font-medium">Loading student data...</p>
            <p className="text-sm text-gray-500 mt-2">This might take a moment.</p>
        </div>
    );

    // Custom no data component for DataTable
    const CustomNoData = () => (
        <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-b-lg">
            <FaInfoCircle className="mx-auto text-5xl mb-4 text-gray-400" />
            <p className="font-medium text-lg">No student records found.</p>
            {searchTerm && <p className="text-sm mt-2">Your search '{searchTerm}' yielded no results. Try a different term or clear the search box.</p>}
            {!searchTerm && students.length === 0 && !loading && !error && (
                <p className="text-sm mt-2">It looks like there are no students in the system yet. Add one to get started!</p>
            )}
        </div>
    );


    return (
        <div className='p-6 bg-gray-100 min-h-screen'>
            <div className="bg-white shadow-xl rounded-xl p-6"> {/* Changed shadow to xl for a more premium look */}
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-3xl font-extrabold text-gray-800 flex items-center gap-3">
                        <FaUserGraduate className="text-blue-600" /> Manage Students
                    </h3>
                    <Link
                        to="/admin-dashboard/add-student"
                        className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2 rounded-lg shadow-md hover:bg-blue-700 transition duration-200 ease-in-out transform hover:scale-105"
                    >
                        <FaPlus /> Add Student
                    </Link>
                </div>

                {/* Error message display */}
                {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6 shadow-sm flex items-center justify-center gap-2 animate-fade-in">
                        <FaExclamationTriangle className="text-red-500 text-xl" />
                        <span className="font-semibold">Error:</span> {error}
                    </div>
                )}

                <div className='flex justify-between items-center mb-4'>
                    <div className="relative w-full md:w-1/3">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type='text'
                            placeholder='Search by Name, Department, or ID...'
                            className='pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200'
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <DataTable
                    columns={columns}
                    data={filteredStudents}
                    progressPending={loading} // Still use this for the built-in spinner
                    pagination
                    highlightOnHover
                    pointerOnHover
                    responsive
                    striped
                    className="rounded-lg overflow-hidden border border-gray-200"
                    // Custom loading and noData components
                    progressComponent={<CustomLoader />}
                    noDataComponent={<CustomNoData />}
                    customStyles={{
                        header: {
                            style: {
                                minHeight: '56px',
                                backgroundColor: '#e2f0fb', // A light blueish tint for header
                                fontSize: '1rem',
                                fontWeight: 'bold',
                                color: '#2c3e50', // Darker text for contrast
                            },
                        },
                        headRow: {
                            style: {
                                borderBottomWidth: '1px',
                                borderBottomColor: '#d1e5f4', // Slightly darker blue border
                            },
                        },
                        headCells: {
                            style: {
                                paddingLeft: '16px',
                                paddingRight: '16px',
                            },
                        },
                        cells: {
                            style: {
                                paddingLeft: '16px',
                                paddingRight: '16px',
                                fontSize: '0.9rem',
                                color: '#34495e', // Darker text for cell content
                            },
                        },
                        rows: {
                            highlightOnHoverStyle: {
                                backgroundColor: '#c8e6f4', // A more pronounced light blue on hover
                                borderBottomColor: '#c8e6f4',
                                borderRadius: '4px',
                                outline: '1px solid #7bc8e9', // A clear outline on hover
                                color: '#000',
                            },
                        },
                        pagination: {
                            style: {
                                borderTopWidth: '1px',
                                borderTopColor: '#e5e7eb',
                                backgroundColor: '#f8f8f8', // Light background for pagination
                            },
                        },
                    }}
                />
            </div>
        </div>
    );
};

export default List;
