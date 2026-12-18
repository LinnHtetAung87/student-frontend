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
    return (
        <div className="flex space-x-3">
            <button className="px-3 py-1 bg-teal-600 text-white rounded hover:bg-teal-700" onClick={() => navigate(`/admin-dashboard/department/${Id}`)}>Edit</button>
            <button className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700" onClick={() => onDepartmentDelete(Id)}>Delete</button>
        </div>
    )
  }
