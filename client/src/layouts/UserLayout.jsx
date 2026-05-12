import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LogOut, CalendarCheck, Activity, CalendarRange, Sparkles } from 'lucide-react';

const UserLayout = () => {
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
            <p className="text-[10px] text-[#64748B] uppercase tracking-wider">
              {user?.name?.split(' ')[0] || 'Paciente'}
            </p>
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
      <nav className="bg-[#0A0F1A] border-t border-[#1E293B] grid grid-cols-4 shrink-0">
        <NavLink
          to="/app/routine"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold tracking-wider transition ${
              isActive ? 'text-primary' : 'text-[#64748B] hover:text-[#F8FAFC]'
            }`
          }
        >
          <CalendarCheck size={20} />
          RUTINA
        </NavLink>
        <NavLink
          to="/app/progress"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold tracking-wider transition ${
              isActive ? 'text-primary' : 'text-[#64748B] hover:text-[#F8FAFC]'
            }`
          }
        >
          <Activity size={20} />
          PROGRESO
        </NavLink>
        <NavLink
          to="/app/plan"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold tracking-wider transition ${
              isActive ? 'text-primary' : 'text-[#64748B] hover:text-[#F8FAFC]'
            }`
          }
        >
          <Sparkles size={20} />
          PLAN
        </NavLink>
        <NavLink
          to="/app/appointments"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold tracking-wider transition ${
              isActive ? 'text-primary' : 'text-[#64748B] hover:text-[#F8FAFC]'
            }`
          }
        >
          <CalendarRange size={20} />
          CITAS
        </NavLink>
      </nav>
    </div>
  );
};

export default UserLayout;
