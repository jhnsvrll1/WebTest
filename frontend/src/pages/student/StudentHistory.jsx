import { useState, useEffect } from 'react';

export default function StudentHistory() {
  const [activeTab, setActiveTab] = useState('history'); // 'history' atau 'test'
  const [data, setData] = useState({ attendance: [], tests: [] });
  const token = localStorage.getItem('studentToken');

  useEffect(() => {
    fetch('/api/student/history', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(setData);
  }, [token]);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Tab Switcher */}
      <div className="flex bg-slate-200 p-1 rounded-lg">
        <button className={`flex-1 py-2 font-bold rounded-md ${activeTab === 'history' ? 'bg-white shadow' : ''}`} onClick={() => setActiveTab('history')}>Riwayat</button>
        <button className={`flex-1 py-2 font-bold rounded-md ${activeTab === 'test' ? 'bg-white shadow' : ''}`} onClick={() => setActiveTab('test')}>Ujian</button>
      </div>

      {activeTab === 'history' ? (
        <div className="space-y-3">
          {data.attendance.map(a => (
            <div key={a.id} className="bg-white p-4 rounded-xl border flex justify-between items-center">
              <div>
                <p className="font-bold">{a.event.name}</p>
                <p className="text-xs text-slate-500">{new Date(a.timestamp).toLocaleString()}</p>
              </div>
              <span className={`px-2 py-1 rounded text-[10px] font-bold ${a.type === 'CLOCK_IN' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{a.type}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center p-10 text-slate-400">Fitur ujian akan aktif jika event sedang berlangsung.</div>
      )}
    </div>
  );
}