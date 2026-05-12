import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/Tabs.jsx';
import api from '../../api/axios.js';
import { ArrowLeft, Plus, Stethoscope, TimerReset } from 'lucide-react';
import ProgressChart from '../../components/ProgressChart.jsx';
import CardioChart from '../../components/CardioChart.jsx';
import WeeklyPlan from '../../components/WeeklyPlan.jsx';

const WEEK_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const defaultExercise = { day: 'Lunes', name: '', reps: '', sets: '', videoUrl: '', tips: '' };

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [recordForm, setRecordForm] = useState({
    weight: '', height: '', injuries: '', goals: '', consideracionesImportantes: '', fechaFicha: ''
  });
  const [routineInfo, setRoutineInfo] = useState({
    title: '', restMinutes: '', startDate: '', endDate: '', exercises: [{ ...defaultExercise }]
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [cardioWeekly, setCardioWeekly] = useState([]);
  const [cardioMonthly, setCardioMonthly] = useState([]);

  const fetchPatient = async () => {
    try {
      const res = await api.get(`/patients/${id}`);
      setPatient(res.data.data);
    } catch (err) {
      setMessage(err.response?.data?.message || 'No se pudo cargar el paciente');
    }
  };

  const fetchProgress = async () => {
    try {
      const [res, cardioRes] = await Promise.all([
        api.get(`/progress/user/${id}/summary`),
        api.get(`/progress/cardio/user/${id}/summary`)
      ]);
      setWeekly(res.data.data.weekly || []);
      setMonthly(res.data.data.monthly || []);
      setCardioWeekly(cardioRes.data.data.weekly || []);
      setCardioMonthly(cardioRes.data.data.monthly || []);
    } catch (err) {
      setMessage(err.response?.data?.message || 'No se pudo cargar progreso');
    }
  };

  const fetchRoutines = async () => {
    try {
      const res = await api.get(`/routines/patient/${id}`);
      setRoutines(res.data.data || []);
    } catch (err) {
      setMessage(err.response?.data?.message || 'No se pudieron cargar las rutinas');
    }
  };

  const fetchClinicalRecords = async () => {
    try {
      const res = await api.get(`/patients/${id}/clinical-records`);
      setRecords(res.data.data || []);
    } catch (err) {
      setMessage(err.response?.data?.message || 'No se pudo cargar el historial');
    }
  };

  useEffect(() => {
    fetchPatient();
    fetchRoutines();
    fetchClinicalRecords();
    fetchProgress();
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setDate(today.getDate() + 28);
    setRoutineInfo((r) => ({
      ...r,
      startDate: today.toISOString().slice(0, 10),
      endDate: nextMonth.toISOString().slice(0, 10)
    }));
    setRecordForm((prev) => ({ ...prev, fechaFicha: today.toISOString().slice(0, 10) }));
  }, [id]);

  const handleClinicalRecordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await api.post(`/patients/${id}/clinical-records`, recordForm);
      setMessage('Ficha guardada correctamente');
      fetchClinicalRecords();
    } catch (err) {
      setMessage(err.response?.data?.message || 'No se pudo guardar la ficha');
    } finally {
      setLoading(false);
    }
  };

  const handleExerciseChange = (index, field, value) => {
    setRoutineInfo((prev) => {
      const updated = [...prev.exercises];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, exercises: updated };
    });
  };

  const addExercise = () =>
    setRoutineInfo((prev) => ({ ...prev, exercises: [...prev.exercises, { ...defaultExercise }] }));

  const handleFileChange = (index, file) => {
    if (!file) { handleExerciseChange(index, 'mediaUrl', ''); return; }
    const reader = new FileReader();
    reader.onloadend = () => handleExerciseChange(index, 'mediaUrl', reader.result);
    reader.readAsDataURL(file);
  };

  const handleRoutineSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const payload = {
        userId: Number(id),
        title: routineInfo.title,
        restMinutes: routineInfo.restMinutes ? Number(routineInfo.restMinutes) : undefined,
        startDate: routineInfo.startDate,
        endDate: routineInfo.endDate,
        exercises: routineInfo.exercises.map((ex) => ({
          day: ex.day,
          name: ex.name,
          reps: ex.reps,
          sets: ex.sets ? Number(ex.sets) : undefined,
          mediaUrl: ex.mediaUrl,
          videoUrl: ex.videoUrl,
          tips: ex.tips
        }))
      };
      await api.post('/routines', payload);
      setMessage('Rutina asignada correctamente');
      fetchRoutines();
    } catch (err) {
      setMessage(err.response?.data?.message || 'No se pudo crear la rutina');
    } finally {
      setLoading(false);
    }
  };

  const initials = patient?.name
    ? patient.name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
    : '?';

  return (
    <div className="space-y-4 fade-in pb-2">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl bg-[#141C2B] border border-[#1E293B] text-[#94A3B8] hover:text-white transition"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="h-10 w-10 bg-gradient-to-br from-primary/80 to-accent/60 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <h1 className="font-bold text-base leading-tight truncate">{patient?.name || 'Paciente'}</h1>
          <p className="text-xs text-[#64748B] truncate">{patient?.email}</p>
        </div>
      </div>

      {message && (
        <p className="text-sm text-indigo-300 bg-indigo-900/20 border border-indigo-700/40 rounded-xl px-4 py-2">
          {message}
        </p>
      )}

      <Tabs defaultValue="clinical">
        <TabsList>
          <TabsTrigger value="clinical">Ficha</TabsTrigger>
          <TabsTrigger value="routine">Rutina</TabsTrigger>
          <TabsTrigger value="progress">Progreso</TabsTrigger>
          <TabsTrigger value="plan">Plan</TabsTrigger>
        </TabsList>

        {/* ── Ficha clínica ── */}
        <TabsContent value="clinical">
          <div className="space-y-4">
            <div className="card p-4 space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Stethoscope size={15} className="text-primary" /> Nueva ficha clínica
              </h3>
              <form className="space-y-3" onSubmit={handleClinicalRecordSubmit}>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    placeholder="Peso (kg)"
                    value={recordForm.weight}
                    onChange={(e) => setRecordForm({ ...recordForm, weight: e.target.value })}
                    className="input-dark"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Altura (cm)"
                    value={recordForm.height}
                    onChange={(e) => setRecordForm({ ...recordForm, height: e.target.value })}
                    className="input-dark"
                    required
                  />
                </div>
                <input
                  type="date"
                  value={recordForm.fechaFicha}
                  onChange={(e) => setRecordForm({ ...recordForm, fechaFicha: e.target.value })}
                  className="input-dark"
                  required
                />
                <textarea
                  placeholder="Objetivos"
                  value={recordForm.goals}
                  onChange={(e) => setRecordForm({ ...recordForm, goals: e.target.value })}
                  className="input-dark resize-none"
                  rows={2}
                />
                <textarea
                  placeholder="Lesiones"
                  value={recordForm.injuries}
                  onChange={(e) => setRecordForm({ ...recordForm, injuries: e.target.value })}
                  className="input-dark resize-none"
                  rows={2}
                />
                <textarea
                  placeholder="Consideraciones importantes"
                  value={recordForm.consideracionesImportantes}
                  onChange={(e) => setRecordForm({ ...recordForm, consideracionesImportantes: e.target.value })}
                  className="input-dark resize-none"
                  rows={2}
                />
                <button type="submit" className="btn-primary w-full" disabled={loading}>
                  {loading ? 'Guardando...' : 'Guardar ficha'}
                </button>
              </form>
            </div>

            <div className="card p-4">
              <h3 className="text-sm font-semibold mb-3">Historial de fichas</h3>
              <div className="space-y-2">
                {records.map((rec) => (
                  <div key={rec.id} className="bg-[#0D1117] border border-[#1E293B] rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-[#94A3B8]">
                        {new Date(rec.fechaFicha).toLocaleDateString('es')}
                      </span>
                      <span className="text-xs text-[#64748B]">
                        {rec.weight} kg · {rec.height} cm
                      </span>
                    </div>
                    {rec.injuries && <p className="text-xs text-[#64748B]">Lesiones: {rec.injuries}</p>}
                    {rec.goals && <p className="text-xs text-[#64748B]">Objetivos: {rec.goals}</p>}
                    {rec.consideracionesImportantes && (
                      <p className="text-xs text-[#64748B]">Notas: {rec.consideracionesImportantes}</p>
                    )}
                  </div>
                ))}
                {!records.length && (
                  <p className="text-sm text-[#64748B] text-center py-4">Sin fichas previas</p>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ── Rutina ── */}
        <TabsContent value="routine">
          <div className="space-y-4">
            <div className="card p-4 space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <TimerReset size={15} className="text-primary" /> Asignar rutina
              </h3>
              <form className="space-y-3" onSubmit={handleRoutineSubmit}>
                <input
                  type="text"
                  placeholder="Título (Volumen, Definición...)"
                  value={routineInfo.title}
                  onChange={(e) => setRoutineInfo({ ...routineInfo, title: e.target.value })}
                  className="input-dark"
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={routineInfo.startDate}
                    onChange={(e) => setRoutineInfo({ ...routineInfo, startDate: e.target.value })}
                    className="input-dark"
                    required
                  />
                  <input
                    type="date"
                    value={routineInfo.endDate}
                    onChange={(e) => setRoutineInfo({ ...routineInfo, endDate: e.target.value })}
                    className="input-dark"
                    required
                  />
                </div>
                <input
                  type="number"
                  placeholder="Descanso entre sets (min)"
                  value={routineInfo.restMinutes}
                  onChange={(e) => setRoutineInfo({ ...routineInfo, restMinutes: e.target.value })}
                  className="input-dark"
                />

                <div className="space-y-2">
                  {routineInfo.exercises.map((ex, idx) => (
                    <div key={idx} className="bg-[#0D1117] border border-[#1E293B] rounded-xl p-3 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={ex.day}
                          onChange={(e) => handleExerciseChange(idx, 'day', e.target.value)}
                          className="input-dark text-sm"
                        >
                          {WEEK_DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <input
                          type="text"
                          placeholder="Ejercicio"
                          value={ex.name}
                          onChange={(e) => handleExerciseChange(idx, 'name', e.target.value)}
                          className="input-dark text-sm"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Reps"
                          value={ex.reps}
                          onChange={(e) => handleExerciseChange(idx, 'reps', e.target.value)}
                          className="input-dark text-sm"
                          required
                        />
                        <input
                          type="number"
                          placeholder="Series"
                          value={ex.sets}
                          onChange={(e) => handleExerciseChange(idx, 'sets', e.target.value)}
                          className="input-dark text-sm"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Video URL"
                        value={ex.videoUrl}
                        onChange={(e) => handleExerciseChange(idx, 'videoUrl', e.target.value)}
                        className="input-dark text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Tips"
                        value={ex.tips}
                        onChange={(e) => handleExerciseChange(idx, 'tips', e.target.value)}
                        className="input-dark text-sm"
                      />
                      <div>
                        <label className="text-xs text-[#64748B] mb-1 block">Media</label>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          onChange={(e) => handleFileChange(idx, e.target.files?.[0])}
                          className="text-xs text-[#94A3B8]"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addExercise}
                    className="flex items-center gap-1.5 text-primary text-sm hover:underline"
                  >
                    <Plus size={14} /> Agregar ejercicio
                  </button>
                </div>

                <button type="submit" className="btn-primary w-full" disabled={loading}>
                  {loading ? 'Asignando...' : 'Asignar rutina'}
                </button>
              </form>
            </div>

            {routines.length > 0 && (
              <div className="card p-4 space-y-3">
                <h3 className="text-sm font-semibold">Rutinas asignadas</h3>
                {routines.map((r) => (
                  <div key={r.id} className="bg-[#0D1117] border border-[#1E293B] rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-sm">{r.title || 'Rutina'}</p>
                      {r.restMinutes && (
                        <span className="text-xs text-[#64748B]">{r.restMinutes} min descanso</span>
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] mb-2">
                      {new Date(r.startDate).toLocaleDateString('es')} –{' '}
                      {new Date(r.endDate).toLocaleDateString('es')}
                    </p>
                    {Object.entries(
                      r.exercises.reduce((acc, ex) => {
                        acc[ex.day] = acc[ex.day] ? [...acc[ex.day], ex] : [ex];
                        return acc;
                      }, {})
                    ).map(([day, exs]) => (
                      <div key={day} className="mb-2 last:mb-0">
                        <p className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-1">
                          {day}
                        </p>
                        <ul className="text-xs text-[#64748B] space-y-0.5 pl-3">
                          {exs.map((ex) => (
                            <li key={ex.id}>
                              {ex.name} · {ex.reps}
                              {ex.sets ? ` · ${ex.sets} series` : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* ── Plan semanal ── */}
        <TabsContent value="plan">
          <WeeklyPlan patientId={id} />
        </TabsContent>

        {/* ── Progreso ── */}
        <TabsContent value="progress">
          <div className="space-y-4">
            <div className="card p-4 space-y-3">
              <h3 className="text-sm font-semibold">Fuerza — Semanal</h3>
              {weekly.length ? weekly.map((ex) => (
                <div key={ex.exerciseId}>
                  <p className="text-xs font-semibold text-[#94A3B8] mb-1">{ex.exerciseName}</p>
                  <ProgressChart data={ex.logs} />
                </div>
              )) : <p className="text-xs text-[#64748B]">Sin datos.</p>}
            </div>

            <div className="card p-4 space-y-3">
              <h3 className="text-sm font-semibold">Fuerza — Mensual</h3>
              {monthly.length ? monthly.map((ex) => (
                <div key={ex.exerciseId}>
                  <p className="text-xs font-semibold text-[#94A3B8] mb-1">{ex.exerciseName}</p>
                  <ProgressChart data={ex.logs} />
                </div>
              )) : <p className="text-xs text-[#64748B]">Sin datos.</p>}
            </div>

            <div className="card p-4 space-y-3">
              <h3 className="text-sm font-semibold">Cardio — Semanal</h3>
              {cardioWeekly.length ? cardioWeekly.map((c) => (
                <div key={c.type}>
                  <p className="text-xs font-semibold text-[#94A3B8] mb-1 capitalize">{c.type}</p>
                  <CardioChart data={c.logs} />
                </div>
              )) : <p className="text-xs text-[#64748B]">Sin datos.</p>}
            </div>

            <div className="card p-4 space-y-3">
              <h3 className="text-sm font-semibold">Cardio — Mensual</h3>
              {cardioMonthly.length ? cardioMonthly.map((c) => (
                <div key={c.type}>
                  <p className="text-xs font-semibold text-[#94A3B8] mb-1 capitalize">{c.type}</p>
                  <CardioChart data={c.logs} />
                </div>
              )) : <p className="text-xs text-[#64748B]">Sin datos.</p>}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PatientDetails;
