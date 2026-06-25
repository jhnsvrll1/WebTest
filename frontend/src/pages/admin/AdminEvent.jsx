import { useState, useEffect } from 'react';
import QRCode from 'react-qr-code';

export default function AdminEvent() {
  const [periods, setPeriods] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  
  // State Form
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', mode: 'ALL', speaker: '', date: '', startTime: '', endTime: '', clubId: '' });
  const [questions, setQuestions] = useState([]);
  
  // State Modal QR
  const [qrModal, setQrModal] = useState({ show: false, eventId: '', eventName: '' });

  const token = localStorage.getItem('adminToken');

  // Load Periode
  useEffect(() => {
    fetch('/api/master/periods', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => { setPeriods(data); if (data.length > 0) setSelectedPeriod(data[0].id); });
  }, [token]);

  // Load Clubs & Events berdasarkan Periode
  const loadData = () => {
    if (!selectedPeriod) return;
    fetch(`/api/master/clubs/${selectedPeriod}`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json()).then(setClubs);
      
    fetch(`/api/admin/events/${selectedPeriod}`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json()).then(setEvents);
  };

  useEffect(() => { loadData(); }, [selectedPeriod]);

  // Tambah baris pertanyaan dinamis
  const addQuestion = () => {
    setQuestions([...questions, { text: '', optA: '', optB: '', optC: '', optD: '', answer: 'a' }]);
  };

  const handleQuestionChange = (index, field, value) => {
    const newQ = [...questions];
    newQ[index][field] = value;
    setQuestions(newQ);
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    
    // Gabungkan Date dan Time menjadi format ISO String untuk PostgreSQL
    const startDateTime = new Date(`${formData.date}T${formData.startTime}`).toISOString();
    const endDateTime = new Date(`${formData.date}T${formData.endTime}`).toISOString();

    const payload = {
      ...formData,
      periodId: selectedPeriod,
      startTime: startDateTime,
      endTime: endDateTime,
      questions: formData.mode === 'ALL' ? questions : []
    };

    const res = await fetch('/api/admin/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      alert("Event berhasil dibuat!");
      setShowForm(false);
      setFormData({ name: '', mode: 'ALL', speaker: '', date: '', startTime: '', endTime: '', clubId: '' });
      setQuestions([]);
      loadData();
    } else {
      alert("Gagal membuat event");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Manage Event</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-bold">
          {showForm ? 'Batal Tambah' : '+ Buat Event Baru'}
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border flex items-center gap-4">
        <label className="font-semibold text-gray-700">Pilih Periode:</label>
        <select className="border p-2 rounded focus:outline-blue-500 w-64" value={selectedPeriod} onChange={e => setSelectedPeriod(e.target.value)}>
          {periods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {/* FORM CREATE EVENT */}
      {showForm && (
        <form onSubmit={handleCreateEvent} className="bg-white p-6 rounded-lg shadow-lg border-t-4 border-blue-600 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-bold mb-1">Nama Event</label><input type="text" required className="border p-2 rounded w-full" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
            <div><label className="block text-sm font-bold mb-1">Speaker (Opsional)</label><input type="text" className="border p-2 rounded w-full" value={formData.speaker} onChange={e => setFormData({...formData, speaker: e.target.value})} /></div>
            <div>
              <label className="block text-sm font-bold mb-1">Mode Event</label>
              <select className="border p-2 rounded w-full" value={formData.mode} onChange={e => setFormData({...formData, mode: e.target.value})}>
                <option value="ALL">ALL (Semua Member, Wajib Ujian)</option>
                <option value="CLUB">CLUB (Spesifik Club, Tanpa Ujian)</option>
              </select>
            </div>
            {formData.mode === 'CLUB' && (
              <div>
                <label className="block text-sm font-bold mb-1">Pilih Club</label>
                <select required className="border p-2 rounded w-full" value={formData.clubId} onChange={e => setFormData({...formData, clubId: e.target.value})}>
                  <option value="">-- Pilih --</option>
                  {clubs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            )}
            <div><label className="block text-sm font-bold mb-1">Tanggal</label><input type="date" required className="border p-2 rounded w-full" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} /></div>
            <div className="flex gap-2">
              <div className="flex-1"><label className="block text-sm font-bold mb-1">Mulai</label><input type="time" required className="border p-2 rounded w-full" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} /></div>
              <div className="flex-1"><label className="block text-sm font-bold mb-1">Selesai</label><input type="time" required className="border p-2 rounded w-full" value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} /></div>
            </div>
          </div>

          {/* DYNAMIC QUESTIONS (Hanya untuk Mode ALL) */}
          {formData.mode === 'ALL' && (
            <div className="mt-4 border-t pt-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-lg">Soal Ujian (Pre/Post Test)</h3>
                <button type="button" onClick={addQuestion} className="bg-gray-200 hover:bg-gray-300 text-sm px-3 py-1 rounded font-bold">+ Tambah Soal</button>
              </div>
              {questions.map((q, i) => (
                <div key={i} className="bg-gray-50 p-4 border rounded mb-3 grid grid-cols-2 gap-2 text-sm">
                  <div className="col-span-2"><input placeholder={`Pertanyaan ${i+1}`} className="w-full border p-2 rounded font-bold" value={q.text} onChange={e => handleQuestionChange(i, 'text', e.target.value)} required/></div>
                  <div><input placeholder="Opsi A" className="w-full border p-2 rounded" value={q.optA} onChange={e => handleQuestionChange(i, 'optA', e.target.value)} required/></div>
                  <div><input placeholder="Opsi B" className="w-full border p-2 rounded" value={q.optB} onChange={e => handleQuestionChange(i, 'optB', e.target.value)} required/></div>
                  <div><input placeholder="Opsi C" className="w-full border p-2 rounded" value={q.optC} onChange={e => handleQuestionChange(i, 'optC', e.target.value)} required/></div>
                  <div><input placeholder="Opsi D" className="w-full border p-2 rounded" value={q.optD} onChange={e => handleQuestionChange(i, 'optD', e.target.value)} required/></div>
                  <div className="col-span-2 flex items-center gap-2 mt-1">
                    <span className="font-bold">Kunci Jawaban:</span>
                    <select className="border p-1 rounded" value={q.answer} onChange={e => handleQuestionChange(i, 'answer', e.target.value)}>
                      <option value="a">A</option><option value="b">B</option><option value="c">C</option><option value="d">D</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button type="submit" className="bg-green-600 text-white font-bold py-3 rounded mt-2 hover:bg-green-700">SIMPAN EVENT</button>
        </form>
      )}

      {/* TABEL EVENTS */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-4">Nama Event</th>
              <th className="p-4">Tanggal & Waktu</th>
              <th className="p-4">Mode</th>
              <th className="p-4 text-center">Presensi</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? <tr><td colSpan="4" className="text-center p-4 text-gray-500">Belum ada event.</td></tr> : events.map(ev => (
              <tr key={ev.id} className="border-b hover:bg-gray-50">
                <td className="p-4 font-bold text-blue-600">{ev.name}</td>
                <td className="p-4">
                  {new Date(ev.date).toLocaleDateString('id-ID')} <br/>
                  <span className="text-gray-500">{new Date(ev.startTime).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})} - {new Date(ev.endTime).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})} WIB</span>
                </td>
                <td className="p-4"><span className={`px-2 py-1 rounded text-xs font-bold ${ev.mode === 'ALL' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'}`}>{ev.mode}</span></td>
                <td className="p-4 text-center">
                  <button onClick={() => setQrModal({show: true, eventId: ev.id, eventName: ev.name})} className="bg-slate-800 text-white px-3 py-1 rounded text-xs font-bold hover:bg-slate-700">Tampilkan QR</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL QR CODE */}
      {qrModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-2xl flex flex-col items-center max-w-sm w-full relative">
            <button onClick={() => setQrModal({show: false, eventId: '', eventName: ''})} className="absolute top-3 right-4 text-gray-500 font-bold text-xl hover:text-red-500">&times;</button>
            <h2 className="text-xl font-bold mb-2 text-center">{qrModal.eventName}</h2>
            <p className="text-sm text-gray-500 mb-6 text-center">Minta mahasiswa untuk scan QR ini saat acara berlangsung</p>
            <div className="p-4 border-4 border-blue-600 rounded-lg inline-block bg-white">
              <QRCode value={qrModal.eventId} size={200} />
            </div>
            <p className="mt-4 text-xs font-mono text-gray-400">ID: {qrModal.eventId}</p>
          </div>
        </div>
      )}
    </div>
  );
}