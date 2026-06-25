import { Outlet, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';

export default function StudentLayout() {
  const token = localStorage.getItem('studentToken');
  const studentName = localStorage.getItem('studentName') || 'Mahasiswa';
  const location = useLocation();
  const navigate = useNavigate();

  if (!token) return <Navigate to="/student/login" replace />;

  const handleLogout = () => {
    if(confirm('Yakin ingin keluar?')) {
      localStorage.removeItem('studentToken');
      localStorage.removeItem('studentName');
      navigate('/student/login');
    }
  };

  return (
    <div className="flex justify-center bg-slate-900 min-h-screen">
      {/* Pembungkus selebar layar HP */}
      <div className="w-full max-w-md bg-slate-50 min-h-screen flex flex-col relative shadow-2xl overflow-hidden">
        
        {/* Header Top Bar */}
        <header className="bg-green-600 text-white p-4 shadow-md z-10">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-green-200">Selamat datang,</p>
              <h1 className="font-bold text-lg truncate w-48">{studentName}</h1>
            </div>
            <button onClick={handleLogout} className="bg-green-700 hover:bg-green-800 text-xs px-3 py-2 rounded-lg font-bold transition">
              Keluar
            </button>
          </div>
        </header>

        {/* Main Content Area (Scrollable) */}
        <main className="flex-1 overflow-y-auto p-4 pb-24">
          <Outlet />
        </main>

        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 w-full bg-white border-t border-slate-200 flex justify-around p-3 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
          <Link to="/student/home" className={`flex flex-col items-center gap-1 w-16 ${location.pathname === '/student/home' ? 'text-green-600' : 'text-slate-400'}`}>
            <div className="text-2xl">🏠</div>
            <span className="text-[10px] font-bold">Home</span>
          </Link>
          <Link to="/student/scan" className={`flex flex-col items-center gap-1 w-16 -mt-6 ${location.pathname === '/student/scan' ? 'text-green-600' : 'text-slate-400'}`}>
            <div className="bg-green-500 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-lg border-4 border-white">
              📷
            </div>
            <span className="text-[10px] font-bold mt-1">Scan</span>
          </Link>
          <Link to="/student/history" className={`flex flex-col items-center gap-1 w-16 ${location.pathname === '/student/history' ? 'text-green-600' : 'text-slate-400'}`}>
            <div className="text-2xl">📜</div>
            <span className="text-[10px] font-bold">Riwayat</span>
          </Link>
        </nav>

      </div>
    </div>
  );
}