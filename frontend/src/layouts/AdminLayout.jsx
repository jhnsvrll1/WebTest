import { Outlet, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';

export default function AdminLayout() {
  const token = localStorage.getItem('adminToken');
  const navigate = useNavigate();
  const location = useLocation();

  // Jika tidak ada token, paksa kembali ke halaman login
  if (!token) return <Navigate to="/admin/login" replace />;

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard' },
    { name: 'Manage Periode', path: '/admin/periode' },
    { name: 'Manage Club', path: '/admin/club' },
    { name: 'Manage Member', path: '/admin/member' },
    { name: 'Manage Event', path: '/admin/event' },
  ];

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl">
        <div className="p-6 text-xl font-bold border-b border-slate-700 tracking-wider">
          S-CLASS ADMIN
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path}
              className={`p-3 rounded transition ${location.pathname.startsWith(item.path) ? 'bg-blue-600 font-bold' : 'hover:bg-slate-800'}`}
            >
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700">
          <button onClick={handleLogout} className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition font-bold">
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet /> {/* Di sinilah halaman-halaman anak (Dashboard, Club, dll) akan di-render */}
      </main>
    </div>
  );
}