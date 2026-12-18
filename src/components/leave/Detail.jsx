import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

import { API_BASE_URL, getToken } from '../../utils/api';
const Detail = () => {
    const { id } = useParams();
    const [leave, setLeave] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [fetchError, setFetchError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchLeave = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/leave/detail/${id}`, {
                    headers: {
                        "Authorization": `Bearer ${getToken()}`
                    }
                });
                if (response.data.success) {
                    setLeave(response.data.leave);
                } else {
                    setFetchError(response.data.error || response.data.message || 'Leave request not found.');
                }
            } catch (error) {
                setFetchError(error.response?.data?.error || error.response?.data?.message || "Server Error. Please try again later.");
            } finally {
                setFetching(false);
            }
        };
        fetchLeave();
    }, [id]);

    const changeStatus = async (id, status) => {
        setLoading(true);
        try {
            const response = await axios.put(
                `${API_BASE_URL}/api/leave/${id}`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${getToken()}`,
                    },
                }
            );
            if (response.data.success) {
                setMessage(`Leave has been ${status.toLowerCase()}. Redirecting...`);
                setTimeout(() => navigate('/admin-dashboard/leaves'), 1500);
            }
        } catch (error) {
            setMessage(error.response?.data?.error || error.response?.data?.message || "Something went wrong while updating the status.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {leave ? (
                <div className="max-w-4xl mx-auto mt-12 bg-white p-10 rounded-xl shadow-lg transition-all duration-300">
                    <h2 className="text-3xl font-extrabold mb-6 text-center text-gray-800">Leave Detail</h2>

                    {message && (
                        <div className="text-center mb-4 text-sm text-white bg-blue-500 py-2 rounded transition duration-300">
                            {message}
                        </div>
                    )}

                    <div className="flex flex-col md:flex-row gap-10 items-center md:items-start">
                        <div className="flex-shrink-0">
                            <img
                                src={leave.studentId?.userId?.profileImage || "/default_avatar.svg"}
                                onError={(e) => { if (!e.target.src.endsWith("/default_avatar.svg")) e.target.src = "/default_avatar.svg"; }}
                                className="rounded-xl border w-48 h-48 sm:w-64 sm:h-64 object-cover shadow-md"
                                alt="Profile"
                            />

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-gray-700 w-full">
                            <Field label="Name" value={leave.studentId?.userId?.name || 'N/A'} />
                            <Field label="Student ID" value={leave.studentId?.studentId || 'N/A'} />
                            <Field label="Leave Type" value={leave.leaveType} />
                            <Field label="Reason" value={leave.reason} />
                            <Field label="Department" value={leave.studentId?.department?.dep_name || 'N/A'} />
                            <Field label="Start Date" value={new Date(leave.startDate).toLocaleDateString()} />
                            <Field label="End Date" value={new Date(leave.endDate).toLocaleDateString()} />

                            <div>
                                <p className="text-sm text-gray-500">{leave.status === "Pending" ? "Action" : "Status"}</p>
                                {leave.status === "Pending" ? (
                                    <div className='flex space-x-2 mt-1'>
                                        <button
                                            disabled={loading}
                                            className={`px-3 py-1 rounded ${loading ? 'bg-teal-200' : 'bg-teal-400 hover:bg-teal-500'} text-white transition`}
                                            onClick={() => changeStatus(leave._id, "Approved")}
                                        >
                                            {loading ? "Processing..." : "Approve"}
                                        </button>
                                        <button
                                            disabled={loading}
                                            className={`px-3 py-1 rounded ${loading ? 'bg-red-200' : 'bg-red-400 hover:bg-red-500'} text-white transition`}
                                            onClick={() => changeStatus(leave._id, "Rejected")}
                                        >
                                            {loading ? "Processing..." : "Reject"}
                                        </button>
                                    </div>
                                ) : (
                                    <p className="text-lg font-semibold capitalize mt-1">{leave.status}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ) : fetching ? (
                <div className="text-center mt-10 text-gray-500 text-lg font-medium">Loading Leave data...</div>
            ) : (
                <div className="max-w-xl mx-auto mt-12 bg-red-100 border-l-4 border-red-500 text-red-700 p-6 rounded-md shadow text-center">
                    <p className="font-semibold mb-3">{fetchError || 'Leave request not found.'}</p>
                    <button
                        onClick={() => navigate('/admin-dashboard/leaves')}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                        Back to Leave Requests
                    </button>
                </div>
            )}
        </>
    );
};

// ✅ Reusable Field Component
const Field = ({ label, value }) => (
    <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
    </div>
);

export default Detail;
