import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const [periods, setPeriods] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [selectedEvent, setSelectedEvent] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('adminToken');

  // 1. Fetch Daftar Periode saat halaman dibuka
  useEffect(() => {
    fetch('/api/master/periods', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.ok ? res.json() : [])
    .then(data => {
      if (data.length > 0) {
        setPeriods(data);
        setSelectedPeriod(data[0].id);
      }
    });
  }, [token]);

  // 2. Fetch Daftar Event jika Periode dipilih
  useEffect(() => {
    if (!selectedPeriod) return;
    fetch(`/api/admin/events/${selectedPeriod}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.ok ? res.json() : [])
    .then(data => {
      setEvents(data);
      if (data.length > 0) setSelectedEvent(data[0].id);
      else setSelectedEvent('');
    });
  }, [selectedPeriod, token]);

  // 3. Fetch Data Analitik Dashboard jika Event dipilih
  useEffect(() => {
    if (!selectedPeriod || !selectedEvent) {
      setData(null);
      return;
    }
    setLoading(true);
    fetch(`/api/admin/dashboard?periodId=${selectedPeriod}&eventId=${selectedEvent}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.ok ? res.json() : null)
    .then(resData => {
      setData(resData);
      setLoading(false);
    });
  }, [selectedPeriod, selectedEvent, token]);

  // Konfigurasi Warna Pie Chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28DFF', '#FF6666'];

  // Mapping Data API ke format Recharts
  const testChartData = data ? [
    { name: 'Pre-Test', Lulus: data.tests.preTest.lulus, Gagal: data.tests.preTest.tidakLulus },
    { name: 'Post-Test', Lulus: data.tests.postTest.lulus, Gagal: data.tests.postTest.tidakLulus }
  ] : [];

  const feedbackChartData = data?.feedback?.distribution?.map((f, index) => ({
    name: `Bintang ${f.rating}`,
    value: f._count.rating,
    color: COLORS[index % COLORS.length]
  })) || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard Analitik</h1>

      {/* Filter Dropdown */}
      <div className="flex gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-gray-600 mb-1">Periode</label>
          <select 
            className="border p-2 rounded focus:outline-blue-500 min-w-50"
            value={selectedPeriod} 
            onChange={e => setSelectedPeriod(e.target.value)}
          >
            <option value="">-- Pilih Periode --</option>
            {periods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-gray-600 mb-1">Event</label>
          <select 
            className="border p-2 rounded focus:outline-blue-500 min-w-50"
            value={selectedEvent} 
            onChange={e => setSelectedEvent(e.target.value)}
          >
            <option value="">-- Pilih Event --</option>
            {events.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
      </div>

      {/* Tampilan Kondisional Berdasarkan Data */}
      {!selectedPeriod || !selectedEvent ? (
         <div className="bg-white p-10 text-center text-gray-500 rounded-lg shadow-sm border border-gray-200">
           📭 Belum ada data Periode atau Event. Silakan buat terlebih dahulu di menu <b>Manage Periode</b> dan <b>Manage Event</b>.
         </div>
      ) : loading ? (
         <div className="bg-white p-10 text-center text-blue-600 font-bold rounded-lg shadow-sm border animate-pulse">
           ⚙️ Memuat kalkulasi data analitik...
         </div>
      ) : data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Card 1: Data Kehadiran */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex flex-col items-center justify-center">
            <h2 className="text-xl font-bold mb-4 text-gray-700">Statistik Kehadiran</h2>
            <div className="flex gap-12 text-center">
              <div>
                <p className="text-6xl font-black text-green-500">{data.attendance.hadir}</p>
                <p className="text-gray-500 mt-2 font-medium">Hadir (Clock-In)</p>
              </div>
              <div>
                <p className="text-6xl font-black text-red-500">{data.attendance.tidakHadir}</p>
                <p className="text-gray-500 mt-2 font-medium">Tidak Hadir</p>
              </div>
            </div>
          </div>

          {/* Card 2: Pie Chart Feedback */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-1 text-gray-700">Distribusi Feedback</h2>
            <p className="text-sm font-semibold text-amber-500 mb-4">Rata-rata: ⭐ {data.feedback.average} / 6.0</p>
            <div className="h-64">
              {feedbackChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={feedbackChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {feedbackChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">Belum ada feedback masuk</div>
              )}
            </div>
          </div>

          {/* Card 3: Bar Chart Kelulusan Pre/Post Test */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 md:col-span-2">
            <h2 className="text-xl font-bold mb-4 text-gray-700">Tingkat Kelulusan Ujian (KKM: 70)</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={testChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip cursor={{fill: '#f3f4f6'}} />
                  <Legend />
                  <Bar dataKey="Lulus" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={60} />
                  <Bar dataKey="Gagal" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={60} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      ) : null}
    </div>
  );
}