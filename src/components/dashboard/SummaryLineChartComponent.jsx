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
    Legend,
} from 'chart.js';

// Register Chart.js components required for a Line Chart
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const SummaryLineChartComponent = ({ summary }) => {
    // Check if summary data is available. If not, render a placeholder.
    if (!summary || !summary.leaveSummary) {
        return (
            <div className="flex flex-col items-center justify-center h-64 bg-gray-100 text-gray-700 text-lg rounded-lg shadow-md p-4">
                <p>No summary data available for the Line Chart.</p>
                <p className="mt-1 text-sm">Waiting for parent component to provide data.</p>
            </div>
        );
    }

    const { totalStudents, totalDepartments, leaveSummary } = summary;

    // Define the labels for the x-axis, representing different metrics
    const labels = [
        'Total Students',
        'Total Departments',
        'Approved Leaves',
        'Pending Leaves',
        'Rejected Leaves'
    ];

    // Define the data values for the y-axis
    const dataValues = [
        totalStudents,
        totalDepartments,
        leaveSummary.approved || 0,
        leaveSummary.pending || 0,
        leaveSummary.rejected || 0
    ];

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Overall Metrics',
                data: dataValues,
                borderColor: 'rgba(54, 162, 235, 1)', // Blue color for the line
                backgroundColor: 'rgba(54, 162, 235, 0.2)', // Light blue for any fill (though fill: false by default for line)
                tension: 0.4, // Smooth the line curve
                pointBackgroundColor: 'rgba(54, 162, 235, 1)', // Blue points
                pointBorderColor: '#fff', // White border around points
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(54, 162, 235, 1)',
                pointRadius: 6, // Larger points for visibility
                pointHoverRadius: 8,
                fill: false, // Set to false for a standard line chart (no fill under the line)
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false, // Allow chart to take container's dimensions
        plugins: {
            legend: {
                position: 'top', // Position the legend at the top
                labels: {
                    font: {
                        size: 14,
                        family: 'Inter, sans-serif' // Consistent font
                    }
                }
            },
            title: {
                display: true,
                text: 'Student and Department Metrics Line Chart', // Chart title
                font: {
                    size: 20,
                    weight: 'bold',
                    family: 'Inter, sans-serif'
                },
                color: '#333'
            },
            tooltip: {
                mode: 'index',
                intersect: false, // Show tooltip for all items at the same x-coordinate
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
                    text: 'Metrics Category', // X-axis label
                    font: {
                        size: 16,
                        weight: 'bold',
                        family: 'Inter, sans-serif'
                    },
                    color: '#555'
                },
                grid: {
                    display: false, // Hide vertical grid lines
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
                    text: 'Count', // Y-axis label
                    font: {
                        size: 16,
                        weight: 'bold',
                        family: 'Inter, sans-serif'
                    },
                    color: '#555'
                },
                beginAtZero: true, // Start Y-axis from zero
                grid: {
                    color: 'rgba(0, 0, 0, 0.1)', // Light horizontal grid lines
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
            <h3 className="text-3xl text-center font-extrabold text-gray-800 mb-6 border-b pb-3">Dynamic Metrics Line Chart</h3>
            <div className="flex justify-center">
                <div className="w-full h-[400px]"> {/* Set a fixed height for the chart container */}
                    <Line data={data} options={options} />
                </div>
            </div>
        </div>
    );
};

export default SummaryLineChartComponent;
