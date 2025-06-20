import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const Detail = () => {
    const { id } = useParams();
    const [leave, setLeave] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchLeave = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/leave/detail/${id}`, {
                    headers: {
                        "Authorization": `Bearer ${localStorage.getItem('token')}`
                    }
                });
                if (response.data.success) {
                    setLeave(response.data.leave);
                }
            } catch (error) {
                if (error.response && !error.response.data.success) {
                    setMessage(error.response.data.error);
                } else {
                    setMessage("Server Error. Please try again later.");
                }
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
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                    },
                }
            );
            if (response.data.success) {
                setMessage(`Leave has been ${status.toLowerCase()}. Redirecting...`);
                setTimeout(() => navigate('/admin-dashboard/leaves'), 1500);
            }
        } catch (error) {
            if (error.response && !error.response.data.success) {
                setMessage(error.response.data.error);
            } else {
                setMessage("Something went wrong while updating the status.");
            }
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
                                src={leave.studentId.userId.profileImage || "/default_avatar.png"}
                                onError={(e) => (e.target.src = "/default_avatar.png")}
                                className="rounded-xl border w-64 h-64 object-cover shadow-md"
                                alt="Profile"
                            />

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-gray-700 w-full">
                            <Field label="Name" value={leave.studentId.userId.name} />
                            <Field label="Student ID" value={leave.studentId.studentId} />
                            <Field label="Leave Type" value={leave.leaveType} />
                            <Field label="Reason" value={leave.reason} />
                            <Field label="Department" value={leave.studentId.department?.dep_name} />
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
            ) : (
                <div className="text-center mt-10 text-gray-500 text-lg font-medium">Loading Leave data...</div>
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
