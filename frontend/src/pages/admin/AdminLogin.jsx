import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        localStorage.setItem('adminToken', data.token);
        navigate('/admin/dashboard');
      } else {
        setError(data.error || "Login gagal");
      }
    } catch (err) {
      setError("Gagal terhubung ke server");
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <form onSubmit={handleLogin} className="bg-white p-8 shadow-lg rounded-lg w-96 flex flex-col gap-4 border-t-4 border-blue-600">
        <h2 className="text-2xl font-bold text-center text-gray-800">Login Dosen</h2>
        <p className="text-sm text-gray-500 text-center mb-2">S-Class Management System</p>
        
        {error && <div className="bg-red-100 text-red-600 p-2 rounded text-sm">{error}</div>}
        
        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold">Kode Dosen</label>
          <input 
            className="border p-2 rounded focus:outline-blue-500"
            placeholder="Contoh: D7018" 
            value={username} 
            onChange={e => setUsername(e.target.value)} 
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold">Password</label>
          <input 
            className="border p-2 rounded focus:outline-blue-500"
            type="password" 
            placeholder="Kode dosen diulang 3x" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            required
          />
        </div>

        <button type="submit" className="bg-blue-600 text-white font-bold p-2 rounded hover:bg-blue-700 transition mt-2">
          Login
        </button>
      </form>
    </div>
  );
}