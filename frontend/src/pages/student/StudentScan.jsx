import { useState } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';

export default function StudentScan() {
  const [eventId, setEventId] = useState('');
  const [action, setAction] = useState('CLOCK_IN'); // 'CLOCK_IN' atau 'CLOCK_OUT'
  const [mode, setMode] = useState('ONSITE');       // 'ONSITE' atau 'ONLINE'
  const [loading, setLoading] = useState(false);
  const [useCamera, setUseCamera] = useState(true);

  const token = localStorage.getItem('studentToken');

  const handleScan = (detectedCodes) => {
    if (detectedCodes && detectedCodes.length > 0) {
      setEventId(detectedCodes[0].rawValue);
      setUseCamera(false); // Matikan kamera setelah berhasil scan
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!eventId) return alert("QR Code belum terdeteksi!");

    setLoading(true);
    const endpoint = action === 'CLOCK_IN' ? '/api/student/clockin' : '/api/student/clockout';
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ eventId, mode })
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        alert(data.message || `Berhasil ${action}!`);
        setEventId(''); // Reset form
        setUseCamera(true);
      } else {
        alert(data.error || `Gagal ${action}`);
      }
    } catch (err) {
      setLoading(false);
      alert("Gagal terhubung ke server");
    }
  };

  return (
    <div className="space-y-4 animate-fade-in flex flex-col items-center">
      <h2 className="text-2xl font-bold text-slate-800 w-full text-center mb-2">Presensi Event</h2>

      {/* Area Kamera Scanner */}
      <div className="w-full max-w-sm bg-black rounded-2xl overflow-hidden shadow-lg relative aspect-square flex items-center justify-center border-4 border-slate-200">
        {useCamera ? (
          <Scanner 
            onScan={handleScan} 
            onError={(err) => console.log(err)}
            components={{ tracker: true, audio: false }}
          />
        ) : (
          <div className="text-white text-center p-6">
            <div className="text-5xl mb-2">✅</div>
            <p className="font-bold">Kode Terbaca!</p>
            <p className="text-xs text-green-400 font-mono mt-2 break-all">{eventId}</p>
            <button onClick={() => { setEventId(''); setUseCamera(true); }} className="mt-4 text-sm bg-slate-700 px-3 py-1 rounded-full hover:bg-slate-600">
              Scan Ulang
            </button>
          </div>
        )}
      </div>

      <button onClick={() => setUseCamera(!useCamera)} className="text-xs text-slate-500 font-semibold underline">
        {useCamera ? 'Kamera bermasalah? Input kode manual' : 'Gunakan Kamera'}
      </button>

      {/* Form Konfirmasi Presensi */}
      <form onSubmit={handleSubmit} className="w-full bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-4">
        {!useCamera && (
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">ID Event (Dari QR)</label>
            <input 
              type="text" 
              className="w-full border p-2 rounded-lg font-mono text-sm focus:outline-green-500 bg-slate-50"
              value={eventId}
              onChange={e => setEventId(e.target.value)}
              required
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Aktivitas</label>
            <select className="w-full border p-2 rounded-lg text-sm font-semibold" value={action} onChange={e => setAction(e.target.value)}>
              <option value="CLOCK_IN">Masuk (Clock-In)</option>
              <option value="CLOCK_OUT">Keluar (Clock-Out)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Mode Hadir</label>
            <select className="w-full border p-2 rounded-lg text-sm font-semibold" value={mode} onChange={e => setMode(e.target.value)}>
              <option value="ONSITE">Onsite</option>
              <option value="ONLINE">Online</option>
            </select>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading || !eventId}
          className={`w-full text-white font-bold p-3 rounded-lg shadow-md transition ${loading || !eventId ? 'bg-slate-400' : 'bg-green-600 hover:bg-green-700 active:scale-95'}`}
        >
          {loading ? 'Memproses...' : 'Kirim Presensi'}
        </button>
      </form>
    </div>
  );
}