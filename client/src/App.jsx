import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import UserLayout from './layouts/UserLayout.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import PatientDetails from './pages/admin/PatientDetails.jsx';
import Appointments from './pages/admin/Appointments.jsx';
import Patients from './pages/admin/Patients.jsx';
import MyRoutine from './pages/patient/MyRoutine.jsx';
import Progress from './pages/patient/Progress.jsx';
import UserAppointments from './pages/patient/Appointments.jsx';
import WeeklyPlanPage from './pages/patient/WeeklyPlanPage.jsx';
import { useAuth } from './context/AuthContext.jsx';

const ProtectedRoute = ({ roles, children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-[#0D1117] text-[#64748B]">
      Cargando...
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['ADMIN']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="patients" element={<Patients />} />
        <Route path="patients/:id" element={<PatientDetails />} />
        <Route path="appointments" element={<Appointments />} />
      </Route>

      <Route
        path="/app"
        element={
          <ProtectedRoute roles={['PATIENT']}>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<MyRoutine />} />
        <Route path="routine" element={<MyRoutine />} />
        <Route path="progress" element={<Progress />} />
        <Route path="appointments" element={<UserAppointments />} />
        <Route path="plan" element={<WeeklyPlanPage />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
