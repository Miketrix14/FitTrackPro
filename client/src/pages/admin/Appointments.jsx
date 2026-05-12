import { useEffect, useState } from 'react';
import api from '../../api/axios.js';
import { PlusCircle, CheckCircle2, Clock, ChevronDown, ChevronUp } from 'lucide-react';

const Appointments = () => {
  const [patients, setPatients] = useState([]);
  const [pending, setPending] = useState([]);
  const [done, setDone] = useState([]);
  const [form, setForm] = useState({ userId: '', title: '', date: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDone, setShowDone] = useState(false);

  const fetchData = async () => {
    try {
      const [patientsRes, apptRes] = await Promise.all([
        api.get('/patients'),
        api.get('/appointments')
      ]);
      setPatients(patientsRes.data.data || []);
      const all = apptRes.data.data || [];
      setPending(all.filter((a) => a.status === 'PENDING'));
      setDone(all.filter((a) => a.status === 'DONE'));
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cargar la información');
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/appointments', form);
      setForm({ userId: '', title: '', date: '', notes: '' });
      setShowForm(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo crear la cita');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkDone = async (id) => {
    try {
      await api.put(`/appointments/${id}/status`, { status: 'DONE' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo actualizar');
    }
  };

  const fmtDate = (d) =>
    new Date(d).toLocaleString('es', {
      weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    });

  return (
    <div className="space-y-4 fade-in pb-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-[#64748B]">Administración</p>
          <h1 className="text-xl font-bold">Agenda</h1>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1.5 bg-primary text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-lg shadow-primary/30 hover:opacity-90 transition"
        >
          <PlusCircle size={14} /> Agendar
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-2">
          {error}
        </p>
      )}

      {/* Create form */}
      {showForm && (
        <div className="card p-4 space-y-3 fade-in">
          <h2 className="text-sm font-semibold">Nueva cita</h2>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <select
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              className="input-dark"
              required
            >
              <option value="">Selecciona paciente</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Título de la cita"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-dark"
              required
            />
            <input
              type="datetime-local"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="input-dark"
              required
            />
            <textarea
              placeholder="Notas (opcional)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input-dark resize-none"
              rows={2}
            />
            <button type="submit" className="btn-primary w-full" disabled={saving}>
              {saving ? 'Guardando...' : 'Agendar cita'}
            </button>
          </form>
        </div>
      )}

      {/* Pending */}
      <div className="card">
        <div className="px-4 py-3 flex items-center gap-2 border-b border-[#1E293B]">
          <Clock size={15} className="text-amber-400" />
          <h2 className="text-sm font-semibold">Pendientes</h2>
          <span className="ml-auto badge-amber">{pending.length}</span>
        </div>
        <div className="divide-y divide-[#1E293B]">
          {pending.map((a) => (
            <div key={a.id} className="px-4 py-3 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{a.title}</p>
                  <p className="text-xs text-[#64748B]">
                    {fmtDate(a.date)} · {a.user?.name || ''}
                  </p>
                  {a.notes && <p className="text-xs text-[#475569] mt-0.5">{a.notes}</p>}
                </div>
                <button
                  onClick={() => handleMarkDone(a.id)}
                  className="shrink-0 flex items-center gap-1 text-xs text-[#64748B] hover:text-[#22C55E] border border-[#1E293B] hover:border-[#22C55E]/40 rounded-lg px-2 py-1 transition"
                >
                  <CheckCircle2 size={13} /> Realizada
                </button>
              </div>
            </div>
          ))}
          {!pending.length && (
            <p className="px-4 py-4 text-sm text-[#64748B] text-center">Sin citas pendientes</p>
          )}
        </div>
      </div>

      {/* Done (collapsible) */}
      <div className="card">
        <button
          onClick={() => setShowDone((v) => !v)}
          className="w-full px-4 py-3 flex items-center gap-2 border-b border-[#1E293B]"
        >
          <CheckCircle2 size={15} className="text-[#22C55E]" />
          <h2 className="text-sm font-semibold">Realizadas</h2>
          <span className="ml-auto flex items-center gap-1 text-[#64748B]">
            <span className="badge-green">{done.length}</span>
            {showDone ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </button>
        {showDone && (
          <div className="divide-y divide-[#1E293B]">
            {done.map((a) => (
              <div key={a.id} className="px-4 py-3">
                <p className="font-medium text-sm">{a.title}</p>
                <p className="text-xs text-[#64748B]">
                  {fmtDate(a.date)} · {a.user?.name || ''}
                </p>
                {a.notes && <p className="text-xs text-[#475569] mt-0.5">{a.notes}</p>}
              </div>
            ))}
            {!done.length && (
              <p className="px-4 py-4 text-sm text-[#64748B] text-center">Sin citas realizadas</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Appointments;
