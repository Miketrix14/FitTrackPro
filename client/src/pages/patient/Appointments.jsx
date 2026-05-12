import { useEffect, useState } from 'react';
import api from '../../api/axios.js';
import { CalendarRange, Clock, CheckCircle2 } from 'lucide-react';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await api.get('/appointments');
        setAppointments(res.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'No se pudo cargar citas');
      }
    };
    fetchAppointments();
  }, []);

  const fmtDate = (d) =>
    new Date(d).toLocaleString('es', {
      weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
    });

  const pending = appointments.filter((a) => a.status === 'PENDING');
  const done = appointments.filter((a) => a.status === 'DONE');

  return (
    <div className="space-y-5 fade-in pb-2">
      <div>
        <p className="text-xs text-[#64748B]">Tus citas</p>
        <h1 className="text-xl font-bold">Mis Citas</h1>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-2">
          {error}
        </p>
      )}

      {/* Pending */}
      <div className="card">
        <div className="px-4 py-3 flex items-center gap-2 border-b border-[#1E293B]">
          <Clock size={15} className="text-amber-400" />
          <h2 className="text-sm font-semibold">Próximas</h2>
          <span className="ml-auto badge-amber">{pending.length}</span>
        </div>
        <div className="divide-y divide-[#1E293B]">
          {pending.map((a) => (
            <div key={a.id} className="px-4 py-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm">{a.title}</p>
                  <p className="text-xs text-[#64748B] mt-0.5 capitalize">{fmtDate(a.date)}</p>
                  {a.notes && <p className="text-xs text-[#475569] mt-1">{a.notes}</p>}
                </div>
                <span className="badge-amber shrink-0">Pendiente</span>
              </div>
            </div>
          ))}
          {!pending.length && (
            <div className="px-4 py-8 flex flex-col items-center gap-2 text-[#64748B]">
              <CalendarRange size={32} className="opacity-40" />
              <p className="text-sm">Sin citas próximas</p>
            </div>
          )}
        </div>
      </div>

      {/* Done */}
      {done.length > 0 && (
        <div className="card">
          <div className="px-4 py-3 flex items-center gap-2 border-b border-[#1E293B]">
            <CheckCircle2 size={15} className="text-[#22C55E]" />
            <h2 className="text-sm font-semibold">Realizadas</h2>
            <span className="ml-auto badge-green">{done.length}</span>
          </div>
          <div className="divide-y divide-[#1E293B]">
            {done.map((a) => (
              <div key={a.id} className="px-4 py-3">
                <p className="font-medium text-sm text-[#94A3B8]">{a.title}</p>
                <p className="text-xs text-[#475569] mt-0.5 capitalize">{fmtDate(a.date)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
