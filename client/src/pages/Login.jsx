import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Dumbbell } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') navigate('/admin');
      else navigate('/app');
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1117] flex flex-col items-center justify-center px-6">
      {/* Logo */}
      <div className="flex flex-col items-center mb-10">
        <div className="h-20 w-20 bg-gradient-to-br from-primary to-accent rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/40 mb-4">
          <Dumbbell size={36} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">FitTrack Pro</h1>
        <p className="text-sm text-[#64748B] mt-1">Tu entrenamiento, tu progreso</p>
      </div>

      {/* Form */}
      <div className="w-full max-w-sm space-y-4">
        <div>
          <label className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-widest">
            Email
          </label>
          <div className="relative mt-1.5">
            <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#475569]" />
            <input
              type="email"
              className="input-dark pl-10"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-widest">
            Contraseña
          </label>
          <div className="relative mt-1.5">
            <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#475569]" />
            <input
              type="password"
              className="input-dark pl-10"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-400 bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          onClick={handleSubmit}
          className="btn-primary w-full mt-2"
          disabled={loading}
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>
      </div>
    </div>
  );
};

export default Login;
