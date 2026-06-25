import { useState, useEffect } from 'react';

export default function StudentHome() {
  const [events, setEvents] = useState({ ongoing: [], upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/student/events', { 
      headers: { 'Authorization': `Bearer ${localStorage.getItem('studentToken')}` } 
    })
    .then(res => res.json())
    .then(data => {
      setEvents(data);
      setLoading(false);
    })
    .catch(err => {
      console.error("Gagal memuat event:", err);
      setLoading(false);
    });
  }, []);

  // Helper untuk format tanggal dan rentang jam
  const formatDateTime = (startTime, endTime) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    const date = start.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const timeStart = start.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const timeEnd = end.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    
    return `${date} | ${timeStart} - ${timeEnd} WIB`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Kartu Sambutan */}
      <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-black mb-1">Halo! 👋</h2>
          <p className="text-sm text-green-100 mb-4">Siap untuk belajar hal baru hari ini?</p>
        </div>
        <div className="absolute -bottom-10 -right-10 text-9xl opacity-10">🎓</div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-slate-500 text-sm font-bold animate-pulse">Memuat event...</div>
      ) : (
        <>
          <h3 className="font-bold text-slate-700 uppercase tracking-widest text-sm">EVENTS</h3>
          
          {/* Ongoing */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-green-600 uppercase tracking-wider">Sedang Berlangsung</h4>
            {events.ongoing.length === 0 ? <p className="text-xs text-slate-400 italic">Tidak ada event aktif.</p> :
              events.ongoing.map(ev => (
                <div key={ev.id} className="bg-green-50 p-3 rounded-lg border border-green-200 text-sm">
                  <p className="font-bold text-green-800">{ev.name}</p>
                  <p className="text-[10px] text-green-600 font-medium">{formatDateTime(ev.startTime, ev.endTime)}</p>
                </div>
              ))}
          </div>

          {/* Upcoming */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wider">Akan Datang</h4>
            {events.upcoming.length === 0 ? <p className="text-xs text-slate-400 italic">Belum ada jadwal event.</p> :
              events.upcoming.map(ev => (
                <div key={ev.id} className="bg-blue-50 p-3 rounded-lg border border-blue-200 text-sm">
                  <p className="font-bold text-blue-800">{ev.name}</p>
                  <p className="text-[10px] text-blue-600 font-medium">{formatDateTime(ev.startTime, ev.endTime)}</p>
                </div>
              ))}
          </div>
          
          {/* Past */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider">Riwayat</h4>
            {events.past.length === 0 ? <p className="text-xs text-slate-400 italic">Belum ada riwayat event.</p> :
              events.past.map(ev => (
                <div key={ev.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-sm">
                  <p className="font-bold text-slate-700">{ev.name}</p>
                  <p className="text-[10px] text-slate-500 font-medium">{formatDateTime(ev.startTime, ev.endTime)}</p>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  );
}