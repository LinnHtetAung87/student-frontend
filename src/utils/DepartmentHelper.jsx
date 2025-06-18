// ... (inside DepartmentList component)
import axios from 'axios';
import React from 'react';
import { useNavigate } from "react-router-dom"

export const columns = [
    {
      name: 'S.No',
      selector: row => row.sno,
      width: '80px'
    },
    {
      name: 'Department Name',
      selector: row => row.dep_name,
      sortable: true,
    },
    {
      name: 'Department Description',
      selector: row => row.description,
      sortable: true,
    },
    {
      name: 'Action',
      selector: row => row.action,
      width: '200px',
      center: true,
    }
  ];
  
  export const DepartmentButtons = ({ Id, onDepartmentDelete }) => {
    const navigate = useNavigate()
    const handleDelete = async (id) => {
      const confirm = window.confirm("Do You Want To Delete ???")
      if (confirm) {
        try {
          const response = await axios.delete(`https://student-backend-beryl.vercel.app/api/department/${id}`, {
            headers: {
              "Authorization" : `Bearer ${localStorage.getItem('token')}`
            }
          });
          if (response.data.success) {
            onDepartmentDelete()
          }
        } catch (error) {
            if(error.response && !error.response.data.success) {
              alert(error.response.data.error)
          } 
        }
      }
    };

    return (
        <div className="flex space-x-3">
            <button className="px-3 py-1 bg-teal-600 text-white" onClick={() => navigate(`/admin-dashboard/department/${Id}`)}>Edit</button>
            <button className="px-3 py-1 bg-red-600 text-white" onClick={() => handleDelete(Id)}>Delete</button>
        </div>
    )
  }
