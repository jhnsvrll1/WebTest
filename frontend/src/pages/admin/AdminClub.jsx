import { useState, useEffect } from 'react';

export default function AdminClub() {
  const [periods, setPeriods] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [clubName, setClubName] = useState('');
  
  const token = localStorage.getItem('adminToken');

  // Ambil data periode untuk dropdown
  useEffect(() => {
    fetch('/api/master/periods', { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => {
        setPeriods(data);
        if (data.length > 0) setSelectedPeriod(data[0].id);
      });
  }, [token]);

  // Ambil data club BERDASARKAN periode yang dipilih
  const fetchClubs = () => {
    if (!selectedPeriod) return setClubs([]);
    fetch(`/api/master/clubs/${selectedPeriod}`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setClubs(data));
  };

  useEffect(() => {
    fetchClubs();
  }, [selectedPeriod]); // Akan dijalankan ulang setiap kali selectedPeriod berubah

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!selectedPeriod) return alert("Pilih periode terlebih dahulu!");

    const res = await fetch('/api/master/clubs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name: clubName, periodId: selectedPeriod })
    });
    
    if (res.ok) {
      setClubName('');
      fetchClubs();
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin menghapus club ini?")) return;
    
    const res = await fetch(`/api/master/clubs/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (res.ok) {
      fetchClubs();
    } else {
      const errorData = await res.json();
      alert(errorData.error || "Gagal menghapus club");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-800">Manage Club</h1>

      {/* Filter Periode */}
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
        <>
          {/* Form Tambah Club */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 w-full md:w-1/2">
            <form onSubmit={handleAdd} className="flex flex-col gap-3">
              <label className="font-semibold text-gray-700">Tambah Club Baru</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  className="border p-2 rounded flex-1 focus:outline-blue-500" 
                  placeholder="Contoh: Web Development"
                  value={clubName}
                  onChange={e => setClubName(e.target.value)}
                  required
                />
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-bold hover:bg-blue-700">
                  Simpan
                </button>
              </div>
            </form>
          </div>

          {/* Tabel Club */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 border-b">
                  <th className="p-4">Nama Club</th>
                  <th className="p-4 w-24 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {clubs.length === 0 ? (
                  <tr><td colSpan="2" className="p-4 text-center text-gray-500">Belum ada data club di periode ini.</td></tr>
                ) : (
                  clubs.map((c) => (
                    <tr key={c.id} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-medium">{c.name}</td>
                      <td className="p-4 text-center">
                        <button onClick={() => handleDelete(c.id)} className="text-red-500 font-bold hover:text-red-700">
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}