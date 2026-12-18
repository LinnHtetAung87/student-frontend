import { BrowserRouter, Routes, Route, Navigate} from 'react-router-dom'
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import PrivateRoutes from './utils/PrivateRoutes';
import RoleBaseRoutes from './utils/RoleBaseRoutes';
import AdminSummary from './components/dashboard/AdminSummary';
import DepartmentList from './components/department/DepartmentList.jsx';
import AddDepartment from './components/department/AddDepartment.jsx';
import EditDepartment from './components/department/EditDepartment.jsx';

//Studet Route
import List from './components/student/List.jsx';
import Add from './components/student/Add.jsx';
import View from './components/student/View.jsx';
import Edit from './components/student/Edit.jsx';

//Salary
import AddSalary from './components/salary/Add.jsx'
import ViewSalary from './components/salary/View.jsx'
import Summary from './components/StudentDashboard/Summary.jsx';

// Leave
import LeaveList from './components/leave/List.jsx'
import AddLeave from './components/leave/Add.jsx'
import Table from './components/leave/Table.jsx';

//Setting
import Setting from './components/StudentDashboard/Setting.jsx';
import Detail from './components/leave/Detail.jsx';

function App() {

  return (
    
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          <Navigate to="/admin-dashboard" />
        }></Route>
        
        <Route path="/" element={
          <Navigate to="/student-dashboard" />
        }></Route>

        <Route path="/login" element={
          <Login />
        }></Route>

        <Route path="/forgot-password" element={
          <ForgotPassword />
        }></Route>

        <Route path="/reset-password" element={
          <ResetPassword />
        }></Route>

        <Route path="/admin-dashboard" element={
          <PrivateRoutes>
            <RoleBaseRoutes requireRole={["admin"]}>
              <AdminDashboard />
            </RoleBaseRoutes>
          </PrivateRoutes>
        }>
          <Route index element={<AdminSummary />} />
          <Route path="/admin-dashboard/departments" element={<DepartmentList />} />
          <Route path="/admin-dashboard/add-department" element={<AddDepartment />} />
          <Route path="/admin-dashboard/department/:id" element={<EditDepartment />} />

          {/* Student Route */}
          <Route path="/admin-dashboard/students" element={<List />} />
          <Route path="/admin-dashboard/add-student" element={<Add />} />
          <Route path="/admin-dashboard/students/:id" element={<View />} />
          <Route path="/admin-dashboard/students/edit/:id" element={<Edit />} />

          {/* Salary Route */}
          <Route path="/admin-dashboard/salary/add" element={<AddSalary />} />
          <Route path="/admin-dashboard/students/salary/:id" element={<ViewSalary />} />
          
          {/* Leaves Request Route */}
          <Route path="/admin-dashboard/leaves" element={<Table />} />
          <Route path="/admin-dashboard/leaves/:id" element={<Detail />} />
          <Route path="/admin-dashboard/students/leaves/:id" element={<LeaveList />} />
          <Route path="/admin-dashboard/settings" element={<Setting />} />
        </Route>

        <Route path="/student-dashboard" element={
          <PrivateRoutes>
            <RoleBaseRoutes requireRole={["admin", "student"]}>
              <StudentDashboard />
            </RoleBaseRoutes>
          </PrivateRoutes>
        }>
        <Route index element={<Summary />} />
        <Route path="/student-dashboard/profile/:id" element={<View />}></Route>
        <Route path="/student-dashboard/leaves/:id" element={<LeaveList />}></Route>
        <Route path="/student-dashboard/add-leaves" element={<AddLeave />}></Route>
        <Route path="/student-dashboard/salary/:id" element={<ViewSalary />}></Route>
        <Route path="/student-dashboard/settings" element={<Setting />}></Route>
        </Route>
      </Routes>
    </BrowserRouter> 
  )
}

export default App
