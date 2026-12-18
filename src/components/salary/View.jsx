import React, { useEffect, useState } from 'react';
import { useParams } from "react-router-dom";
import axios from 'axios';
import DataTable from 'react-data-table-component';
import { FaSearch, FaDollarSign, FaCalendarAlt } from 'react-icons/fa'; // Added icons
import { useAuth } from '../../context/AuthContext';

import { API_BASE_URL, getToken } from '../../utils/api';
import { getApiErrorMessage } from '../../utils/helpers';
const View = () => {
    const { id } = useParams();
    const [salaries, setSalaries] = useState([]);
    const [filteredSalaries, setFilteredSalaries] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true); // New: Loading state
    const [error, setError] = useState(null);     // New: Error state
    const {user} = useAuth();

    const fetchSalaries = async () => {
        setLoading(true); // Set loading to true before fetching
        setError(null);   // Clear any previous errors
        try {
            const response = await axios.get(`${API_BASE_URL}/api/salary/${id}/${user?.role || 'student'}`, {
                headers: {
                    Authorization: `Bearer ${getToken()}`,
                }
            });
            if (response.data.success) {
                setSalaries(response.data.salary || []);
                // No need to set filteredSalaries here, useEffect will handle it
            } else {
                // If API returns success:false, display its message
                setError(response.data.error || response.data.message || "Failed to fetch salary data.");
            }
        } catch (err) {
            setError(getApiErrorMessage(err, "An unexpected error occurred while fetching salary data."));
        } finally {
            setLoading(false); // Set loading to false after fetch completes
        }
    };

    useEffect(() => {
        if (user) fetchSalaries();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, user]);

    useEffect(() => {
        const lowerCaseSearch = search.toLowerCase();
        const filtered = salaries.filter(item =>
            // Safely access studentId.studentId
            item.studentId?.studentId?.toLowerCase().includes(lowerCaseSearch) ||
            item.studentId?.userId?.name?.toLowerCase().includes(lowerCaseSearch) // Allow search by student name too
        );
        setFilteredSalaries(filtered);
    }, [search, salaries]); // Re-filter whenever search term or original salaries change

    const formatCurrency = (amount) => {
        // Ensure amount is a number before parsing
        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount)) {
            return '$ 0'; // Handle non-numeric values gracefully
        }
        return `$ ${numericAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A'; // Handle null/undefined dates
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', {
                year: 'numeric', month: 'short', day: 'numeric'
            });
        } catch (e) {
            console.error("Invalid date string:", dateStr, e);
            return 'Invalid Date'; // Handle malformed date strings
        }
    };

    const columns = [
        {
            name: 'SNO',
            selector: (_, index) => index + 1,
            sortable: true,
            width: '80px',
        },
        {
            name: 'Student ID',
            selector: row => row.studentId?.studentId || 'N/A',
            sortable: true,
        },
        
        {
            name: 'Basic Salary',
            selector: row => formatCurrency(row.basicSalary),
            sortable: true,
            right: true, // Align numbers to the right
        },
        {
            name: 'Allowance',
            selector: row => formatCurrency(row.allowances),
            sortable: true,
            right: true,
        },
        {
            name: 'Deduction',
            selector: row => formatCurrency(row.deductions),
            sortable: true,
            right: true,
        },
        {
            name: 'Net Salary',
            selector: row => formatCurrency(row.netSalary),
            sortable: true,
            right: true,
        },
        {
            name: 'Pay Date',
            selector: row => formatDate(row.payDate),
            sortable: true,
        },
    ];

    return (
        <div className="p-2 sm:p-6 max-w-6xl mx-auto">
            <div className="bg-white shadow-xl rounded-lg p-6 border border-gray-200">
                <h2 className="text-3xl font-extrabold text-center mb-6 text-gray-800 flex items-center justify-center gap-3">
                    <FaDollarSign className="text-green-500" /> Salary History
                </h2>

                {/* Loading and Error Feedback */}
                {loading && (
                    <div className="text-center py-8 text-blue-600">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                        Loading salary data...
                    </div>
                )}

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                        <strong className="font-bold">Error! </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}

                {!loading && !error && (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                            <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 text-center">
                                <p className="text-sm text-gray-500">Salary Records</p>
                                <p className="text-2xl font-bold text-teal-700">{filteredSalaries.length}</p>
                            </div>
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                                <p className="text-sm text-gray-500">Total Net Salary</p>
                                <p className="text-2xl font-bold text-green-700">{formatCurrency(filteredSalaries.reduce((sum, s) => sum + (parseFloat(s.netSalary) || 0), 0))}</p>
                            </div>
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                                <p className="text-sm text-gray-500">Average Net Salary</p>
                                <p className="text-2xl font-bold text-blue-700">{formatCurrency(filteredSalaries.length ? filteredSalaries.reduce((sum, s) => sum + (parseFloat(s.netSalary) || 0), 0) / filteredSalaries.length : 0)}</p>
                            </div>
                        </div>
                        <div className="flex items-center mb-4 relative w-full sm:w-1/2 lg:w-1/3">
                            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by Student ID or Name..."
                                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <DataTable
                            columns={columns}
                            data={filteredSalaries}
                            pagination
                            highlightOnHover
                            pointerOnHover // Adds pointer cursor on hover for clickable rows (if you add an onClick)
                            striped
                            responsive
                            fixedHeader
                            fixedHeaderScrollHeight="400px"
                            className="rounded-lg overflow-hidden border border-gray-200" // Added rounded corners and border to table
                            noDataComponent={
                                <div className="p-6 text-center text-gray-500">
                                    <FaCalendarAlt className="mx-auto text-5xl mb-3 text-gray-400" />
                                    <p className="font-medium">No salary records found matching your criteria.</p>
                                    {search && <p className="text-sm mt-1">Try a different search term or clear the filter.</p>}
                                </div>
                            }
                            // Custom styles for better look
                            customStyles={{
                                header: {
                                    style: {
                                        minHeight: '56px',
                                        backgroundColor: '#f8f8f8', // Light gray background for header
                                        fontSize: '1rem',
                                        fontWeight: 'bold',
                                        color: '#333',
                                    },
                                },
                                headRow: {
                                    style: {
                                        borderBottomWidth: '1px',
                                        borderBottomColor: '#e5e7eb', // border-gray-200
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
                                    },
                                },
                                rows: {
                                    highlightOnHoverStyle: {
                                        backgroundColor: '#e6f7ff', // Light blue on hover
                                        borderBottomColor: '#e6f7ff',
                                        borderRadius: '4px',
                                        outline: '1px solid #99d6ff',
                                        color: '#000',
                                    },
                                },
                                pagination: {
                                    style: {
                                        borderTopWidth: '1px',
                                        borderTopColor: '#e5e7eb', // border-gray-200
                                    },
                                },
                            }}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default View;
