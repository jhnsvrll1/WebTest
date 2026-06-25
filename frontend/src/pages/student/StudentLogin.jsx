import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function StudentLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/student/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      setLoading(false);
      
      if (res.ok) {
        localStorage.setItem('studentToken', data.token);
        localStorage.setItem('studentName', data.name);
        navigate('/student/home');
      } else {
        setError(data.error || "Login gagal");
      }
    } catch (err) {
      setLoading(false);
      setError("Gagal terhubung ke server");
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 shadow-xl rounded-2xl w-full max-w-sm border-t-4 border-green-500">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">S-CLASS</h2>
          <p className="text-sm text-slate-500 font-medium">Student Portal</p>
        </div>
        
        {error && <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded mb-4 text-sm font-medium">{error}</div>}
        
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Email Mahasiswa</label>
            <input 
              type="email"
              className="w-full border-2 border-slate-200 p-3 rounded-lg focus:outline-none focus:border-green-500 transition"
              placeholder="contoh@binus.ac.id" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Password (NIM)</label>
            <input 
              type="password" 
              className="w-full border-2 border-slate-200 p-3 rounded-lg focus:outline-none focus:border-green-500 transition font-mono"
              placeholder="Masukkan NIM" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full text-white font-bold p-3 rounded-lg mt-2 transition shadow-lg ${loading ? 'bg-green-400' : 'bg-green-600 hover:bg-green-700 active:scale-95'}`}
          >
            {loading ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/admin/login" className="text-xs text-slate-400 hover:text-slate-600 font-medium transition">
            Login sebagai Dosen / Admin
          </Link>
        </div>
      </div>
    </div>
  );
}