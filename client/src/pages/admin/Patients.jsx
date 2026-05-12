import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, X, Trash2, Edit3, ChevronRight, Search } from 'lucide-react';
import api from '../../api/axios.js';

const initForm = { name: '', email: '', password: '', weight: '', height: '', birthDate: '' };

const Avatar = ({ name }) => {
  const initials = name
    ? name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
    : '?';
  return (
    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/80 to-accent/60 flex items-center justify-center text-xs font-bold text-white shrink-0">
      {initials}
    </div>
  );
};

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initForm);
  const [generatedPwd, setGeneratedPwd] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const fetchData = async () => {
    try {
      const res = await api.get('/patients');
      setPatients(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cargar');
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setSelectedPatient(null);
    setForm(initForm);
    setGeneratedPwd('');
    setError('');
    setShowModal(true);
  };

  const openEdit = (p) => {
    setSelectedPatient(p);
    setForm({
      name: p.name,
      email: p.email,
      password: '',
      weight: p?.clinicalData?.weight || '',
      height: p?.clinicalData?.height || '',
      birthDate: p.birthDate ? new Date(p.birthDate).toISOString().slice(0, 10) : ''
    });
    setGeneratedPwd('');
    setError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setGeneratedPwd('');
    try {
      const payload = {
        email: form.email,
        name: form.name,
        password: form.password || undefined,
        birthDate: form.birthDate || undefined,
        clinicalData:
          form.weight || form.height
            ? { weight: Number(form.weight || 0), height: Number(form.height || 0) }
            : undefined
      };
      if (selectedPatient) {
        await api.put(`/patients/${selectedPatient.id}`, payload);
      } else {
        const res = await api.post('/patients', payload);
        setGeneratedPwd(res.data.data.generatedPassword || '');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/patients/${selectedPatient.id}`);
      fetchData();
      setShowConfirmDelete(false);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo eliminar');
    }
  };

  const filtered = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 fade-in pb-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-[#64748B]">Gestión</p>
          <h1 className="text-xl font-bold">Pacientes</h1>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 bg-primary text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-lg shadow-primary/30 hover:opacity-90 transition"
        >
          <PlusCircle size={14} /> Nuevo
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#475569]" />
        <input
          type="text"
          placeholder="Buscar paciente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-dark pl-10"
        />
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-2">
          {error}
        </p>
      )}
      {generatedPwd && (
        <div className="bg-indigo-900/30 border border-indigo-700/50 rounded-xl px-4 py-3">
          <p className="text-xs text-indigo-300">Paciente creado. Contraseña temporal:</p>
          <p className="font-bold text-indigo-200 mt-0.5">{generatedPwd}</p>
        </div>
      )}

      {/* List */}
      <div className="card divide-y divide-[#1E293B]">
        {filtered.map((p) => (
          <div key={p.id} className="flex items-center gap-3 px-4 py-3">
            <Avatar name={p.name} />
            <Link to={`/admin/patients/${p.id}`} className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{p.name}</p>
              <p className="text-xs text-[#64748B] truncate">{p.email}</p>
            </Link>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => openEdit(p)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-primary hover:bg-[#1E293B] transition"
              >
                <Edit3 size={14} />
              </button>
              <button
                onClick={() => { setSelectedPatient(p); setShowConfirmDelete(true); }}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-red-400 hover:bg-[#1E293B] transition"
              >
                <Trash2 size={14} />
              </button>
              <Link
                to={`/admin/patients/${p.id}`}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-primary hover:bg-[#1E293B] transition"
              >
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        ))}
        {!filtered.length && (
          <p className="px-4 py-8 text-sm text-[#64748B] text-center">
            {patients.length ? 'Sin resultados para la búsqueda' : 'Sin pacientes registrados'}
          </p>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end justify-center z-50 px-4 pb-4">
          <div className="card w-full max-w-sm p-5 relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-[#64748B] hover:text-[#F8FAFC]"
            >
              <X size={18} />
            </button>
            <h3 className="text-base font-semibold mb-4">
              {selectedPatient ? 'Editar paciente' : 'Nuevo paciente'}
            </h3>
            <form className="space-y-3" onSubmit={handleSave}>
              <input
                type="text"
                placeholder="Nombre completo"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-dark"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-dark"
                required
              />
              <input
                type="date"
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                className="input-dark"
                required
              />
              <input
                type="text"
                placeholder="Contraseña (vacío = auto-generada)"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-dark"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Peso (kg)"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  className="input-dark"
                />
                <input
                  type="number"
                  placeholder="Altura (cm)"
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: e.target.value })}
                  className="input-dark"
                />
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-ghost flex-1 border border-[#1E293B]"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary flex-1" disabled={saving}>
                  {saving
                    ? selectedPatient ? 'Actualizando...' : 'Creando...'
                    : selectedPatient ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete */}
      {showConfirmDelete && selectedPatient && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="card w-full max-w-sm p-5">
            <h3 className="font-semibold mb-2">Eliminar paciente</h3>
            <p className="text-sm text-[#94A3B8] mb-4">
              ¿Eliminar a <span className="text-white font-medium">{selectedPatient.name}</span>? Esta acción es irreversible.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowConfirmDelete(false)}
                className="btn-ghost flex-1 border border-[#1E293B]"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-red-500 transition"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;
