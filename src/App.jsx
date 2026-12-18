import React, { Suspense } from 'react'
import lazy from './utils/lazyWithRetry'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { FaSpinner } from 'react-icons/fa'
import PrivateRoutes from './utils/PrivateRoutes';
import RoleBaseRoutes from './utils/RoleBaseRoutes';

// Route-level code splitting: each page loads on demand instead of one big bundle.
const Login = lazy(() => import("./pages/Login"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const AdminSummary = lazy(() => import('./components/dashboard/AdminSummary'));
const DepartmentList = lazy(() => import('./components/department/DepartmentList.jsx'));
const AddDepartment = lazy(() => import('./components/department/AddDepartment.jsx'));
const EditDepartment = lazy(() => import('./components/department/EditDepartment.jsx'));

// Student routes
const List = lazy(() => import('./components/student/List.jsx'));
const Add = lazy(() => import('./components/student/Add.jsx'));
const View = lazy(() => import('./components/student/View.jsx'));
const Edit = lazy(() => import('./components/student/Edit.jsx'));

// Salary
const AddSalary = lazy(() => import('./components/salary/Add.jsx'));
const ViewSalary = lazy(() => import('./components/salary/View.jsx'));
const Summary = lazy(() => import('./components/StudentDashboard/Summary.jsx'));

// Leave
const LeaveList = lazy(() => import('./components/leave/List.jsx'));
const AddLeave = lazy(() => import('./components/leave/Add.jsx'));
const Table = lazy(() => import('./components/leave/Table.jsx'));
const Detail = lazy(() => import('./components/leave/Detail.jsx'));

// Settings / change password
const Setting = lazy(() => import('./components/StudentDashboard/Setting.jsx'));

const PageLoader = () => (
  <div className="flex flex-col items-center justify-center min-h-[50vh] py-16">
    <FaSpinner className="animate-spin text-4xl text-teal-600 mb-3" />
    <p className="text-gray-600">Loading...</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Root: guards send guests to /login and students to their dashboard. */}
          <Route path="/" element={<Navigate to="/admin-dashboard" replace />} />

          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Standalone change-password page (also reachable via Settings in each dashboard). */}
          <Route path="/change-password" element={
            <PrivateRoutes>
              <div className="min-h-screen bg-gray-100 px-4 py-6">
                <Setting />
              </div>
            </PrivateRoutes>
          } />

          <Route path="/admin-dashboard" element={
            <PrivateRoutes>
              <RoleBaseRoutes requireRole={["admin"]}>
                <AdminDashboard />
              </RoleBaseRoutes>
            </PrivateRoutes>
          }>
            <Route index element={<AdminSummary />} />
            <Route path="departments" element={<DepartmentList />} />
            <Route path="add-department" element={<AddDepartment />} />
            <Route path="department/:id" element={<EditDepartment />} />

            {/* Student routes */}
            <Route path="students" element={<List />} />
            <Route path="add-student" element={<Add />} />
            <Route path="students/:id" element={<View />} />
            <Route path="students/edit/:id" element={<Edit />} />

            {/* Salary routes */}
            <Route path="salary/add" element={<AddSalary />} />
            <Route path="students/salary/:id" element={<ViewSalary />} />

            {/* Leave request routes */}
            <Route path="leaves" element={<Table />} />
            <Route path="leaves/:id" element={<Detail />} />
            <Route path="students/leaves/:id" element={<LeaveList />} />
            <Route path="settings" element={<Setting />} />
            <Route path="change-password" element={<Setting />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/student-dashboard" element={
            <PrivateRoutes>
              <RoleBaseRoutes requireRole={["admin", "student"]}>
                <StudentDashboard />
              </RoleBaseRoutes>
            </PrivateRoutes>
          }>
            <Route index element={<Summary />} />
            <Route path="profile/:id" element={<View />} />
            <Route path="leaves/:id" element={<LeaveList />} />
            <Route path="add-leaves" element={<AddLeave />} />
            <Route path="salary/:id" element={<ViewSalary />} />
            <Route path="settings" element={<Setting />} />
            <Route path="change-password" element={<Setting />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
