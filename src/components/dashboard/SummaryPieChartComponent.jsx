import React from 'react';
import { Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement, // Required for Pie and Doughnut charts
    Tooltip,
    Legend,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const SummaryPieChartComponent = ({ summary }) => {
    // Ensure summary and leaveSummary are available before proceeding
    if (!summary || !summary.leaveSummary) {
        return (
            <div className="flex flex-col items-center justify-center h-64 bg-gray-100 text-gray-700 text-lg rounded-lg shadow-md p-4">
                <p>No summary data available for the Pie Chart.</p>
                <p className="mt-1 text-sm">Waiting for parent component to provide data.</p>
            </div>
        );
    }

    const { leaveSummary } = summary;

    // Data for the Pie Chart based on leave summary
    const labels = ['Approved', 'Pending', 'Rejected'];
    const dataValues = [
        leaveSummary.approved || 0,
        leaveSummary.pending || 0,
        leaveSummary.rejected || 0
    ];

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Leave Status',
                data: dataValues,
                backgroundColor: [
                    'rgba(76, 175, 80, 0.7)', // Green for Approved
                    'rgba(255, 193, 7, 0.7)',  // Amber for Pending
                    'rgba(244, 67, 54, 0.7)',  // Red for Rejected
                ],
                borderColor: [
                    'rgba(76, 175, 80, 1)',
                    'rgba(255, 193, 7, 1)',
                    'rgba(244, 67, 54, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false, // Allows the chart to fill the container
        plugins: {
            legend: {
                position: 'right', // Position legend to the right
                labels: {
                    font: {
                        size: 14,
                        family: 'Inter, sans-serif'
                    }
                }
            },
            title: {
                display: true,
                text: 'Leave Status Distribution',
                font: {
                    size: 20,
                    weight: 'bold',
                    family: 'Inter, sans-serif'
                },
                color: '#333'
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        const label = context.label || '';
                        const value = context.parsed || 0;
                        const total = context.dataset.data.reduce((acc, curr) => acc + curr, 0);
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                        return `${label}: ${value} (${percentage}%)`;
                    }
                }
            }
        },
        animation: {
            animateRotate: true,
            animateScale: true
        }
    };

    return (
        <div className="p-6 bg-white rounded-lg shadow-lg mb-12">
            <h3 className="text-3xl text-center font-extrabold text-gray-800 mb-6 border-b pb-3">Leave Status Pie Chart</h3>
            <div className="flex justify-center">
                <div className="w-full md:w-[500px] lg:w-[600px] xl:w-[700px] h-[400px]"> {/* Adjusted size for better pie chart display */}
                    <Pie data={data} options={options} />
                </div>
            </div>
        </div>
    );
};

export default SummaryPieChartComponent;