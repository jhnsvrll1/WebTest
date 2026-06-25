import { useState, useEffect } from 'react';

export default function AdminPeriode() {
  const [periods, setPeriods] = useState([]);
  const [name, setName] = useState('');
  const token = localStorage.getItem('adminToken');

  const fetchPeriods = () => {
    fetch('/api/master/periods', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setPeriods(data));
  };

  useEffect(() => {
    fetchPeriods();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/master/periods', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name })
    });
    
    if (res.ok) {
      setName('');
      fetchPeriods(); // Refresh tabel
    } else {
      alert("Gagal menambahkan periode");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin menghapus periode ini?")) return;
    
    const res = await fetch(`/api/master/periods/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (res.ok) {
      fetchPeriods();
    } else {
      const errorData = await res.json();
      alert(errorData.error || "Gagal menghapus periode");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-800">Manage Periode</h1>
      
      {/* Form Tambah Periode */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 w-full md:w-1/2">
        <form onSubmit={handleAdd} className="flex flex-col gap-3">
          <label className="font-semibold text-gray-700">Tambah Periode Baru</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              className="border p-2 rounded flex-1 focus:outline-blue-500" 
              placeholder="Contoh: Ganjil 2026/2027"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-bold hover:bg-blue-700">
              Simpan
            </button>
          </div>
        </form>
      </div>

      {/* Tabel Periode */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 text-gray-700 border-b">
              <th className="p-4">Nama Periode</th>
              <th className="p-4 w-24 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {periods.length === 0 ? (
              <tr><td colSpan="2" className="p-4 text-center text-gray-500">Belum ada data periode.</td></tr>
            ) : (
              periods.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{p.name}</td>
                  <td className="p-4 text-center">
                    <button onClick={() => handleDelete(p.id)} className="text-red-500 font-bold hover:text-red-700">
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}