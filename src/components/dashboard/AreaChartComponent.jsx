import React from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler,
    Legend,
} from 'chart.js';
// No FaExclamationTriangle, FaInfoCircle needed here as data comes from parent's summary prop

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler,
    Legend
);

const SummaryAreaChartComponent = ({ summary }) => {
    // If summary data is not yet available from parent, return null or a placeholder
    if (!summary || !summary.leaveSummary) {
        return (
            <div className="flex flex-col items-center justify-center h-64 bg-gray-100 text-gray-700 text-lg rounded-lg shadow-md p-4">
                <p>No summary data available for this chart.</p>
                <p className="mt-1 text-sm">Waiting for parent component to provide data.</p>
            </div>
        );
    }

    const { totalStudents, leaveSummary } = summary;

    // Define the labels for the x-axis
    const labels = ['Students', 'Approved Leaves', 'Pending Leaves', 'Rejected Leaves'];

    // Dataset 1: Represents the baseline or one set of values
    const dataValues1 = [
        totalStudents,
        leaveSummary.approved || 0,
        (leaveSummary.approved || 0) + (leaveSummary.pending || 0), // Cumulative for pending
        (leaveSummary.approved || 0) + (leaveSummary.pending || 0) + (leaveSummary.rejected || 0) // Cumulative for rejected
    ];

    const chartDataForArea = {
        labels: labels,
        datasets: [
            {
                label: 'Key Metrics',
                data: [
                    totalStudents,
                    leaveSummary.approved || 0,
                    leaveSummary.pending || 0,
                    leaveSummary.rejected || 0
                ],
                fill: true, // This makes it an area chart, filling to the x-axis
                backgroundColor: 'rgba(75, 192, 192, 0.4)', // Light teal for fill
                borderColor: 'rgba(75, 192, 192, 1)', // Teal for line
                tension: 0.3, // Adds a slight curve to the line
                pointBackgroundColor: 'rgba(75, 192, 192, 1)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(75, 192, 192, 1)',
                pointRadius: 5, // Show points
                pointHoverRadius: 7,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    font: {
                        size: 14,
                        family: 'Inter, sans-serif' // Apply Inter font
                    }
                }
            },
            title: {
                display: true,
                text: 'Student and Leave Metrics Area Chart',
                font: {
                    size: 20,
                    weight: 'bold',
                    family: 'Inter, sans-serif'
                },
                color: '#333'
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                callbacks: {
                    label: function (context) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += context.parsed.y;
                        }
                        return label;
                    }
                }
            },
        },
        scales: {
            x: {
                title: {
                    display: true,
                    text: 'Categories',
                    font: {
                        size: 16,
                        weight: 'bold',
                        family: 'Inter, sans-serif'
                    },
                    color: '#555'
                },
                grid: {
                    display: false,
                },
                ticks: {
                    font: {
                        size: 12,
                        family: 'Inter, sans-serif'
                    }
                }
            },
            y: {
                title: {
                    display: true,
                    text: 'Count',
                    font: {
                        size: 16,
                        weight: 'bold',
                        family: 'Inter, sans-serif'
                    },
                    color: '#555'
                },
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.1)',
                },
                ticks: {
                    font: {
                        size: 12,
                        family: 'Inter, sans-serif'
                    },
                    precision: 0 // Ensure integer ticks for counts
                }
            },
        },
    };

    return (
        <div className="p-6 bg-white rounded-lg shadow-lg mb-12">
            <h3 className="text-3xl text-center font-extrabold text-gray-800 mb-6 border-b pb-3">Dynamic Metrics Area Chart</h3>
            <div className="flex justify-center">
                <div className="w-full h-[400px]"> {/* Adjust height as needed */}
                    <Line data={chartDataForArea} options={options} />
                </div>
            </div>
        </div>
    );
};

export default SummaryAreaChartComponent;
