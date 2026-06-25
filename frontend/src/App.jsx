import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// Admin Imports
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPeriode from './pages/admin/AdminPeriode';
import AdminClub from './pages/admin/AdminClub';
import AdminMember from './pages/admin/AdminMember';
import AdminEvent from './pages/admin/AdminEvent';

// Student Imports (Baru)
import StudentLogin from './pages/student/StudentLogin';
import StudentLayout from './layouts/StudentLayout';
import StudentHome from './pages/student/StudentHome';
import StudentScan from './pages/student/StudentScan';
import StudentHistory from './pages/student/StudentHistory'; 
function App() {
  return (
    <Router>
      <Routes>
        {/* Ubah redirect root menjadi halaman login mahasiswa karena ini aplikasi utama */}
        <Route path="/" element={<Navigate to="/student/login" replace />} />

{/* --- ROUTES MAHASISWA --- */}
        <Route path="/student/login" element={<StudentLogin />} />

        <Route path="/student" element={<StudentLayout />}>
          <Route path="home" element={<StudentHome />} />
          <Route path="scan" element={<StudentScan />} />
          <Route path="history" element={<StudentHistory />} />
        </Route>

        {/* --- ROUTES ADMIN --- */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="periode" element={<AdminPeriode />} />
          <Route path="club" element={<AdminClub />} />
          <Route path="member" element={<AdminMember />} />
          <Route path="event" element={<AdminEvent />} />
        </Route>

      </Routes>
    </Router>
  );
}

export default App;