import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../api/axios.js';
import ProgressChart from '../../components/ProgressChart.jsx';
import CardioChart from '../../components/CardioChart.jsx';
import { ChevronDown, ChevronUp, Dumbbell, Activity } from 'lucide-react';

const Section = ({ title, icon: Icon, iconColor, data, renderItem, emptyText }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="card">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-center gap-2"
      >
        <Icon size={15} className={iconColor} />
        <span className="text-sm font-semibold">{title}</span>
        <span className="ml-auto text-[#64748B]">
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-[#1E293B] pt-3">
          {data.length
            ? data.map((item) => renderItem(item))
            : <p className="text-xs text-[#64748B]">{emptyText}</p>}
        </div>
      )}
    </div>
  );
};

const Progress = () => {
  const { user } = useAuth();
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [cardioWeekly, setCardioWeekly] = useState([]);
  const [cardioMonthly, setCardioMonthly] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const [res, cardioRes] = await Promise.all([
          api.get(`/progress/user/${user.id}/summary`),
          api.get(`/progress/cardio/user/${user.id}/summary`)
        ]);
        setWeekly(res.data.data.weekly || []);
        setMonthly(res.data.data.monthly || []);
        setCardioWeekly(cardioRes.data.data.weekly || []);
        setCardioMonthly(cardioRes.data.data.monthly || []);
      } catch (err) {
        setError(err.response?.data?.message || 'No se pudo cargar el progreso');
      }
    };
    if (user?.id) fetchProgress();
  }, [user]);

  return (
    <div className="space-y-4 fade-in pb-2">
      <div>
        <p className="text-xs text-[#64748B]">Tu evolución</p>
        <h1 className="text-xl font-bold">Mi Progreso</h1>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-2">
          {error}
        </p>
      )}

      <Section
        title="Fuerza — Esta semana"
        icon={Dumbbell}
        iconColor="text-primary"
        data={weekly}
        emptyText="Sin registros esta semana"
        renderItem={(ex) => (
          <div key={ex.exerciseId}>
            <p className="text-xs font-semibold text-[#94A3B8] mb-1">{ex.exerciseName}</p>
            <ProgressChart data={ex.logs} />
          </div>
        )}
      />

      <Section
        title="Fuerza — Este mes"
        icon={Dumbbell}
        iconColor="text-indigo-400"
        data={monthly}
        emptyText="Sin registros este mes"
        renderItem={(ex) => (
          <div key={ex.exerciseId}>
            <p className="text-xs font-semibold text-[#94A3B8] mb-1">{ex.exerciseName}</p>
            <ProgressChart data={ex.logs} />
          </div>
        )}
      />

      <Section
        title="Cardio — Esta semana"
        icon={Activity}
        iconColor="text-cyan-400"
        data={cardioWeekly}
        emptyText="Sin registros de cardio esta semana"
        renderItem={(c) => (
          <div key={c.type}>
            <p className="text-xs font-semibold text-[#94A3B8] mb-1 capitalize">{c.type}</p>
            <CardioChart data={c.logs} />
          </div>
        )}
      />

      <Section
        title="Cardio — Este mes"
        icon={Activity}
        iconColor="text-teal-400"
        data={cardioMonthly}
        emptyText="Sin registros de cardio este mes"
        renderItem={(c) => (
          <div key={c.type}>
            <p className="text-xs font-semibold text-[#94A3B8] mb-1 capitalize">{c.type}</p>
            <CardioChart data={c.logs} />
          </div>
        )}
      />
    </div>
  );
};

export default Progress;
