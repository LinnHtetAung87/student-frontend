import React from 'react';
import { Radar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
} from 'chart.js';

// Register necessary Chart.js components for Radar chart
ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

/**
 * RadarChartComponent
 * A React component that displays a dynamic Radar Chart using react-chartjs-2.
 * It visualizes key summary metrics.
 *
 * @param {object} props - The component props.
 * @param {object} props.summary - The summary data containing various metrics.
 * Expected structure for chart: {
 * totalStudents: number,
 * totalDepartments: number,
 * totalSalary: number, // Although not directly in labels, useful for general scale context
 * leaveSummary: {
 * approved: number,
 * pending: number,
 * rejected: number,
 * appliedFor: number // For max scale calculation if needed
 * }
 * }
 */
const RadarChartComponent = ({ summary }) => {
    // If summary data is not available, return a placeholder message.
    if (!summary) {
        return (
            <div className="flex items-center justify-center h-full text-gray-500">
                No data available for the Radar Chart.
            </div>
        );
    }

    // Destructure necessary data from summary
    const { totalStudents, totalDepartments, leaveSummary } = summary;

    // Define labels for the radar chart axes
    const labels = [
        'Total Students',
        'Total Departments',
        'Leave Approved',
        'Leave Pending',
        'Leave Rejected'
    ];

    // Map summary data to chart values
    const dataValues = [
        totalStudents,
        totalDepartments,
        leaveSummary?.approved || 0, // Use 0 if data is undefined
        leaveSummary?.pending || 0,
        leaveSummary?.rejected || 0
    ];

    // Determine the maximum value among all data points to set an appropriate scale.
    // Add a buffer (+5 or +10) to ensure points aren't exactly on the edge.
    const suggestedMax = Math.max(...dataValues) + 5;

    // Data object for the Chart.js Radar chart
    const data = {
        labels, // The labels (categories) for each spoke of the radar
        datasets: [
            {
                label: 'Summary Overview', // Label for the dataset in the legend
                data: dataValues, // The actual data points for each label
                backgroundColor: 'rgba(59, 130, 246, 0.2)', // Fill color for the radar area (Tailwind blue-500 with transparency)
                borderColor: 'rgba(59, 130, 246, 1)',      // Border color for the radar line
                pointBackgroundColor: 'rgba(59, 130, 246, 1)', // Color of individual data points
                pointBorderColor: '#fff',                  // Border color of data points
                pointHoverBackgroundColor: '#fff',         // Hover background color for data points
                pointHoverBorderColor: 'rgba(59, 130, 246, 1)', // Hover border color for data points
            },
        ],
    };

    // Options for the Chart.js Radar chart
    const options = {
        responsive: true, // Chart responds to parent container resizing
        maintainAspectRatio: false, // Allows flexible sizing
        scales: {
            r: {
                suggestedMin: 0, // Start the scale from 0
                suggestedMax: suggestedMax, // Dynamically calculated max for the scale
                ticks: {
                    stepSize: Math.max(1, Math.floor(suggestedMax / 5)), // Step size for ticks, at least 1
                    backdropColor: 'transparent', // Make tick backgrounds transparent
                    color: '#6b7280', // Color of the tick labels (gray-500)
                },
                grid: {
                    color: '#e5e7eb', // Color of grid lines (gray-200)
                },
                angleLines: {
                    color: '#e5e7eb', // Color of angle lines (spokes)
                },
                pointLabels: {
                    font: {
                        size: 14, // Font size for the labels on the radar axes
                        weight: 'bold', // Make labels bold
                    },
                    color: '#374151', // Color of the point labels (gray-700)
                }
            }
        },
        plugins: {
            legend: {
                position: 'top', // Position the legend at the top
                labels: {
                    color: '#4b5563', // Color of legend text (gray-700)
                    font: {
                        size: 14,
                        weight: 'bold'
                    }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.7)', // Tooltip background color
                titleColor: '#fff', // Tooltip title color
                bodyColor: '#fff', // Tooltip body text color
                borderColor: '#6b7280', // Tooltip border color
                borderWidth: 1, // Tooltip border width
                cornerRadius: 4, // Tooltip border radius
            }
        },
        elements: {
            line: {
                borderWidth: 2 // Line width for the radar
            },
            point: {
                radius: 4, // Radius of data points
                hoverRadius: 6 // Hover radius of data points
            }
        }
    };

    return (
        <div className="w-full h-full p-4"> {/* Ensure the parent div provides dimensions */}
            <h3 className="text-2xl font-bold mb-4 text-center text-gray-800">Key Metrics Distribution</h3>
            <Radar data={data} options={options} />
        </div>
    );
};

export default RadarChartComponent;
