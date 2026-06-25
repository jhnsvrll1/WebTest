import { useState, useEffect } from 'react';

export default function AdminMember() {
  const [periods, setPeriods] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [members, setMembers] = useState([]);
  const [bulkData, setBulkData] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    fetch('/api/master/periods', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => {
        setPeriods(data);
        if (data.length > 0) setSelectedPeriod(data[0].id);
      });
  }, [token]);

  const fetchMembers = () => {
    if (!selectedPeriod) return setMembers([]);
    fetch(`/api/master/members/${selectedPeriod}`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setMembers(data));
  };

  useEffect(() => {
    fetchMembers();
  }, [selectedPeriod]);

  const handleBulkInsert = async (e) => {
    e.preventDefault();
    if (!selectedPeriod) return alert("Pilih periode dulu!");
    if (!bulkData.trim()) return alert("Data teks tidak boleh kosong!");

    setLoading(true);
    const res = await fetch('/api/master/members/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ periodId: selectedPeriod, bulkData })
    });

    setLoading(false);
    if (res.ok) {
      alert("Berhasil mengimpor data member!");
      setBulkData('');
      fetchMembers();
    } else {
      const err = await res.json();
      alert(err.error || "Gagal mengimpor data");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-800">Manage Member</h1>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center gap-4">
        <label className="font-semibold text-gray-700">Pilih Periode:</label>
        <select 
          className="border p-2 rounded focus:outline-blue-500 w-64"
          value={selectedPeriod} 
          onChange={e => setSelectedPeriod(e.target.value)}
        >
          {periods.length === 0 && <option value="">-- Belum ada Periode --</option>}
          {periods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {selectedPeriod && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Form Bulk Insert */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 md:col-span-1 h-fit">
            <h2 className="font-bold text-lg mb-2">Bulk Insert Member</h2>
            <p className="text-xs text-gray-500 mb-4 bg-gray-50 p-2 border rounded">
              Format per baris:<br/>
              <b>NIM, Nama, Email, Nama Club (Opsional)</b><br/>
              Contoh:<br/>
              280001, Shania, shania@binus.ac.id, Web Dev<br/>
              280002, Budi, budi@binus.ac.id
            </p>
            <form onSubmit={handleBulkInsert} className="flex flex-col gap-3">
              <textarea 
                className="border p-2 rounded w-full h-48 focus:outline-blue-500 text-sm whitespace-pre-wrap"
                placeholder="Paste data dari Excel/Notepad di sini..."
                value={bulkData}
                onChange={e => setBulkData(e.target.value)}
                required
              />
              <button 
                type="submit" 
                disabled={loading}
                className={`text-white px-4 py-2 rounded font-bold transition ${loading ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'}`}
              >
                {loading ? 'Memproses...' : 'Import Data'}
              </button>
            </form>
          </div>

          {/* Tabel Member */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden md:col-span-2 h-fit">
            <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
              <h2 className="font-bold text-lg">Daftar Member Periode Ini</h2>
              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
                Total: {members.length}
              </span>
            </div>
            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="sticky top-0 bg-gray-100 shadow-sm">
                  <tr className="text-gray-700">
                    <th className="p-3">NIM</th>
                    <th className="p-3">Nama</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Club</th>
                  </tr>
                </thead>
                <tbody>
                  {members.length === 0 ? (
                    <tr><td colSpan="4" className="p-4 text-center text-gray-500">Belum ada member terdaftar.</td></tr>
                  ) : (
                    members.map((m) => (
                      <tr key={m.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-mono">{m.nimOrCode}</td>
                        <td className="p-3 font-medium">{m.name}</td>
                        <td className="p-3 text-gray-500">{m.email}</td>
                        <td className="p-3">{m.club ? m.club.name : '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}