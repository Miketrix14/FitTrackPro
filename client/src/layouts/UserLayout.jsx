import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LogOut, CalendarCheck, Activity, CalendarRange, Sparkles } from 'lucide-react';

const UserLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-slate-50 flex flex-col">
      <header className="p-4 flex items-center justify-between bg-white/5 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 bg-gradient-to-br from-primary to-accent text-white flex items-center justify-center rounded-2xl text-sm font-bold shadow-lg shadow-primary/20">
            FT
          </div>
          <div>
            <p className="text-xs text-slate-300">Mis rutinas</p>
            <p className="font-semibold text-lg text-white">FitTrack Pro</p>
          </div>
        </div>
        <button onClick={handleLogout} className="text-red-300 hover:text-red-200 flex items-center gap-1 text-sm transition">
          <LogOut size={16} /> Salir
        </button>
      </header>

      <main className="flex-1 p-4 bg-gradient-to-b from-white/5 to-white/0">
        <Outlet />
      </main>

      <nav className="border-t border-white/10 bg-white/5 backdrop-blur-xl grid grid-cols-4">
        <NavLink
          to="/app/routine"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 text-sm transition ${
              isActive ? 'text-primary' : 'text-slate-300 hover:text-white'
            }`
          }
        >
          <CalendarCheck size={18} />
          <span>Rutina</span>
        </NavLink>
        <NavLink
          to="/app/progress"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 text-sm transition ${
              isActive ? 'text-primary' : 'text-slate-300 hover:text-white'
            }`
          }
        >
          <Activity size={18} />
          <span>Progreso</span>
        </NavLink>
        <NavLink
          to="/app/plan"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 text-sm transition ${
              isActive ? 'text-primary' : 'text-slate-300 hover:text-white'
            }`
          }
        >
          <Sparkles size={18} />
          <span>Plan</span>
        </NavLink>
        <NavLink
          to="/app/appointments"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-3 text-sm transition ${
              isActive ? 'text-primary' : 'text-slate-300 hover:text-white'
            }`
          }
        >
          <CalendarRange size={18} />
          <span>Citas</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default UserLayout;
