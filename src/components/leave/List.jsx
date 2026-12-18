import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import DataTable from 'react-data-table-component';
import { useAuth } from '../../context/AuthContext';

import { API_BASE_URL, getToken } from '../../utils/api';
const List = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filterText, setFilterText] = useState('');
    const [error, setError] = useState(null);
    const { id } = useParams();

    const fetchLeaves = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_BASE_URL}/api/leave/${id}/${user.role}`, {
                headers: {
                    Authorization: `Bearer ${getToken()}`,
                },
            });
            if (response.data.success) {
                setLeaves(response.data.leaves || []);
            } else {
                setError(response.data.error || response.data.message || 'Failed to fetch leaves.');
            }
        } catch (error) {
            setError(error.response?.data?.error || error.response?.data?.message || 'Network error or unexpected issue. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && user._id) {
            fetchLeaves();
        } else if (!user && !loading) {
            setLoading(false);
        }
    }, [user, id]);

    const columns = useMemo(
        () => [
            {
                name: 'SNO',
                selector: (row, index) => index + 1,
                sortable: true,
                width: '80px',
            },
            {
                name: 'LEAVE TYPE',
                selector: row => row.leaveType,
                sortable: true,
            },
            {
                name: 'FROM',
                selector: row => new Date(row.startDate).toLocaleDateString(),
                sortable: true,
            },
            {
                name: 'TO',
                selector: row => new Date(row.endDate).toLocaleDateString(),
                sortable: true,
            },
            {
                name: 'DESCRIPTION',
                selector: row => row.reason,
                sortable: true,
                grow: 2,
            },
            {
                name: 'STATUS',
                selector: row => row.status,
                sortable: true,
                cell: row => (
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        row.status === 'Approved' ? 'bg-green-100 text-green-700'
                        : row.status === 'Rejected' ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                        {row.status || 'Pending'}
                    </span>
                ),
            },
        ],
        []
    );

    const filteredLeaves = leaves
        ? leaves.filter(leave =>
            (leave.leaveType && leave.leaveType.toLowerCase().includes(filterText.toLowerCase())) ||
            (leave.reason && leave.reason.toLowerCase().includes(filterText.toLowerCase())) ||
            (leave.status && leave.status.toLowerCase().includes(filterText.toLowerCase()))
        )
        : [];

    return (
        <div className='relative p-6'>
            {/* ✅ Loading Overlay */}
            {loading && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-20 flex items-center justify-center transition-all duration-300">
                    <div className="flex flex-col items-center bg-white px-6 py-4 rounded-lg shadow-lg border border-gray-200">
                        <div className="h-10 w-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                        <p className="text-teal-700 font-medium text-sm">Loading leave records...</p>
                    </div>
                </div>
            )}

            <div className='text-center mb-4'>
                <h3 className='text-2xl font-bold'>Manage Leaves</h3>
            </div>

            {error && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-4 flex items-center justify-center gap-2" role="alert">
                    <span className="font-semibold">Error:</span> {error}
                    <button onClick={fetchLeaves} className="ml-2 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm">Retry</button>
                </div>
            )}

            <div className='flex flex-wrap gap-3 justify-between items-center mb-4'>
                <input
                    type='text'
                    placeholder='Search by Leave Type, Description, or Status'
                    className='px-4 py-1.5 border rounded-md w-full sm:w-auto focus:outline-none focus:ring-2 focus:ring-teal-500'
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                />
                {user?.role === "student" && (
                    <Link
                        to='/student-dashboard/add-leaves'
                        className='px-4 py-1 bg-teal-600 rounded text-white hover:bg-teal-700 transition duration-200'
                    >
                        Add New Leave
                    </Link>
                )}
            </div>

            <DataTable
                columns={columns}
                data={filteredLeaves}
                pagination
                highlightOnHover
                pointerOnHover
                progressPending={false} // We're handling loading manually
                noDataComponent="No leave records to display"
                className="border border-gray-200 rounded-md shadow-sm"
            />
        </div>
    );
};

export default List;
