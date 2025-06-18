import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FaBuilding,
  FaCalendarAlt,
  FaCogs,
  FaMoneyBillWave,
  FaTachometerAlt,
  FaUsers,
} from 'react-icons/fa';

const AdminSidebar = () => {
  const menuItems = [
    { to: '/admin-dashboard', icon: <FaTachometerAlt />, label: 'Dashboard', end: true },
    { to: '/admin-dashboard/students', icon: <FaUsers />, label: 'Students' },
    { to: '/admin-dashboard/departments', icon: <FaBuilding />, label: 'Departments' },
    { to: '/admin-dashboard/leaves', icon: <FaCalendarAlt />, label: 'Leave Requests' },
    { to: '/admin-dashboard/salary/add', icon: <FaMoneyBillWave />, label: 'Salary' },
    { to: '/admin-dashboard/settings', icon: <FaCogs />, label: 'Settings' },
  ];

  return (
    <div className="bg-gray-900 text-white h-screen fixed left-0 top-0 w-64 shadow-lg z-50">
      <div className="bg-teal-600 h-14 flex items-center justify-center text-xl font-bold tracking-wide uppercase">
        Student MS
      </div>

      <nav className="mt-4 space-y-1 px-3">
        {menuItems.map(({ to, icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2 rounded-md transition-all duration-200 text-sm font-medium ${
                isActive ? 'bg-teal-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            {icon}
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default AdminSidebar;
