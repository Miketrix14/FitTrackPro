import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import { Activity, Dumbbell, BedDouble, TrendingUp, TrendingDown, Minus, RefreshCw } from 'lucide-react';

const TYPE_CONFIG = {
  training: { label: 'Fuerza', color: 'bg-indigo-500/20 text-indigo-400', Icon: Dumbbell },
  cardio: { label: 'Cardio', color: 'bg-cyan-500/20 text-cyan-400', Icon: Activity },
  rest: { label: 'Descanso', color: 'bg-slate-500/20 text-slate-400', Icon: BedDouble }
};

const SIGNAL_CONFIG = {
  deload: { label: 'Descarga', color: 'text-amber-400', Icon: TrendingDown },
  increase: { label: 'Progresar', color: 'text-green-400', Icon: TrendingUp },
  maintain: { label: 'Mantener', color: 'text-blue-400', Icon: Minus },
  start: { label: 'Inicio', color: 'text-slate-400', Icon: Minus }
};

const WeeklyPlan = ({ patientId }) => {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPlan = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/plans/patient/${patientId}/weekly`);
      setPlan(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cargar el plan semanal');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (patientId) fetchPlan();
  }, [patientId]);

  if (loading) return <p className="text-sm text-slate-500 py-4">Generando plan semanal...</p>;
  if (error) return <p className="text-sm text-red-400 py-4">{error}</p>;
  if (!plan) return null;

  const { weekSummary, days, routine } = plan;
  const signal = SIGNAL_CONFIG[weekSummary.intensitySignal] || SIGNAL_CONFIG.maintain;
  const SignalIcon = signal.Icon;

  return (
    <div className="space-y-4">
      {/* Week summary card */}
      <div className="card p-4 space-y-3 hover-lift">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">Plan semanal inteligente</p>
            <h3 className="font-semibold text-slate-800">{routine?.title || 'Sin rutina activa'}</h3>
          </div>
          <button onClick={fetchPlan} className="text-primary hover:opacity-70 transition" title="Regenerar plan">
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Stats row */}
        <div className="flex gap-3">
          <div className="flex-1 bg-indigo-50 rounded-xl p-2 text-center">
            <p className="text-lg font-bold text-indigo-600">{weekSummary.trainingDays}</p>
            <p className="text-xs text-slate-500">Fuerza</p>
          </div>
          <div className="flex-1 bg-cyan-50 rounded-xl p-2 text-center">
            <p className="text-lg font-bold text-cyan-600">{weekSummary.cardioDays}</p>
            <p className="text-xs text-slate-500">Cardio</p>
          </div>
          <div className="flex-1 bg-slate-50 rounded-xl p-2 text-center">
            <p className="text-lg font-bold text-slate-500">{weekSummary.restDays}</p>
            <p className="text-xs text-slate-500">Descanso</p>
          </div>
          {weekSummary.avgRpe && (
            <div className="flex-1 bg-orange-50 rounded-xl p-2 text-center">
              <p className="text-lg font-bold text-orange-500">{weekSummary.avgRpe}</p>
              <p className="text-xs text-slate-500">RPE avg</p>
            </div>
          )}
        </div>

        {/* Intensity signal */}
        <div className="flex items-start gap-2 bg-slate-50 rounded-xl p-3">
          <SignalIcon size={16} className={`mt-0.5 shrink-0 ${signal.color}`} />
          <p className="text-xs text-slate-600">{weekSummary.tip}</p>
        </div>
      </div>

      {/* Day cards */}
      <div className="space-y-2">
        {days.map((day) => {
          const cfg = TYPE_CONFIG[day.type] || TYPE_CONFIG.rest;
          const DayIcon = cfg.Icon;
          return (
            <div
              key={day.date}
              className={`card p-3 hover-lift ${day.isToday ? 'ring-2 ring-primary/30' : ''}`}
            >
              <div className="flex items-start gap-3">
                {/* Day label */}
                <div className="w-10 shrink-0 text-center pt-0.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase">{day.dayOfWeek.slice(0, 3)}</p>
                  {day.isToday && (
                    <span className="text-[10px] bg-primary text-white rounded px-1 mt-0.5 inline-block">HOY</span>
                  )}
                </div>

                {/* Main info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.color}`}>
                      <DayIcon size={11} />
                      {cfg.label}
                    </span>
                    {day.type === 'training' && (
                      <span className="text-xs text-slate-500">· {day.intensity}</span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-slate-800 truncate">{day.focus}</p>
                  {day.exercises.length > 0 && (
                    <p className="text-xs text-slate-400 mt-0.5">
                      {day.exercises.map((e) => `${e.name}${e.sets ? ` ${e.sets}×${e.reps}` : ''}`).join(' · ')}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-1 italic">{day.tip}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklyPlan;
