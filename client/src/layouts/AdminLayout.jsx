import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users2, CalendarCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const AdminLayout = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="bg-[#0D1117] text-[#F8FAFC] flex flex-col min-h-screen max-w-md mx-auto">
      {/* Header */}
      <header className="px-4 py-3 flex items-center justify-between bg-[#141C2B] border-b border-[#1E293B] shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-primary/20">
            FT
          </div>
          <div>
            <p className="text-[10px] text-[#64748B] uppercase tracking-wider">Admin</p>
            <p className="text-sm font-semibold leading-none">FitTrack Pro</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-red-400 hover:text-red-300 text-xs transition"
        >
          <LogOut size={14} /> Salir
        </button>
      </header>

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-4">
        <Outlet />
      </main>

      {/* Bottom Nav */}
      <nav className="bg-[#0A0F1A] border-t border-[#1E293B] grid grid-cols-3 shrink-0">
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold tracking-wider transition ${
              isActive ? 'text-primary' : 'text-[#64748B] hover:text-[#F8FAFC]'
            }`
          }
        >
          <LayoutDashboard size={20} />
          INICIO
        </NavLink>
        <NavLink
          to="/admin/patients"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold tracking-wider transition ${
              isActive ? 'text-primary' : 'text-[#64748B] hover:text-[#F8FAFC]'
            }`
          }
        >
          <Users2 size={20} />
          PACIENTES
        </NavLink>
        <NavLink
          to="/admin/appointments"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold tracking-wider transition ${
              isActive ? 'text-primary' : 'text-[#64748B] hover:text-[#F8FAFC]'
            }`
          }
        >
          <CalendarCheck size={20} />
          AGENDA
        </NavLink>
      </nav>
    </div>
  );
};

export default AdminLayout;
