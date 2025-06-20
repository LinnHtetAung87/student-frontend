import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
export const columns = [
  {
    name: 'S.No',
    selector: (row) => row.sno,
    width: '70px'
  },

  {
    name: 'Name',
    selector: (row) => row.name,
    sortable: true,
    width: '130px'
  },

  {
    name: 'Image',
    selector: (row) => row.profileImage,
    sortable: false,
    width: '90px'
  },
  {
    name: 'Department',
    selector: (row) => row.dep_name,
    sortable: true,
    width: '120px'
  },
  {
    name: 'DOB',
    selector: (row) => row.dob,
    sortable: true,
    width: '150px'
  },
  {
    name: 'Action',
    selector: (row) => row.action,
    center: true,
  }
];


// Modified fetchDepartments to throw errors
export const fetchDepartments = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/department`, {
      headers: {
        "Authorization": `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (response.data.success) {
      return response.data.departments;
    } else {
      // Throw an error if success is false, with the backend's message
      throw new Error(response.data.error || "Failed to fetch departments from API.");
    }
  } catch (error) {
    console.error("Error in fetchDepartments helper:", error);
    // Re-throw a more user-friendly error message
    throw new Error(error.response?.data?.error || "Network error or server issue fetching departments.");
  }
};

// Modified getStudents to throw errors
export const getStudents = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/student/department/${id}`, {
      headers: {
        "Authorization": `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (response.data.success) {
      return response.data.students;
    } else {
      // Throw an error if success is false, with the backend's message
      throw new Error(response.data.error || "Failed to fetch students from API.");
    }
  } catch (error) {
    console.error("Error in getStudents helper:", error);
    // Re-throw a more user-friendly error message
    throw new Error(error.response?.data?.error || "Network error or server issue fetching students.");
  }
};



export const StudentButtons = ({ Id }) => {
  const navigate = useNavigate()


  return (
    <div className="flex items-center justify-center space-x-3">
      <button className="px-3 py-1 bg-teal-600 text-white rounded text-sm hover:bg-teal-700 transition" onClick={() => navigate(`/admin-dashboard/students/${Id}`)}>View</button>
      <button className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition" onClick={() => navigate(`/admin-dashboard/students/edit/${Id}`)}>Edit</button>
      <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition" onClick={() => navigate(`/admin-dashboard/students/salary/${Id}`)}>Salary</button>
      <button className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition" onClick={() => navigate(`/admin-dashboard/students/leaves/${Id}`)}>Leave</button>
    </div>
  )
};
