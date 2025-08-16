import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import DataTable from 'react-data-table-component';
import { useAuth } from '../../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const List = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filterText, setFilterText] = useState('');
    const { id } = useParams();

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/api/leave/${id}/${user.role}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
            });
            if (response.data.success) {
                console.log('Fetched Leaves:', response.data);
                setLeaves(response.data.leaves);
            }
            
        } catch (error) {
            if (error.response && !error.response.data.success) {
                alert(error.response.data.message || 'An error occurred while fetching leaves.');
            } else {
                alert('Network error or unexpected issue.');
            }
            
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

            <div className='flex justify-between items-center mb-4'>
                <input
                    type='text'
                    placeholder='Search by Leave Type, Description, or Status'
                    className='px-4 py-0.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500'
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
