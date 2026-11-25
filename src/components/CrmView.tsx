"use client";

import React, { useState } from "react";
import { Award, PawPrint, Plus, Search, UserPlus, X } from "lucide-react";
import { usePawCare } from "@/context/PawCareContext";

export function CrmView() {
  const { customers, pets, bookings, addCustomerAndPet } = usePawCare();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  // Form states
  const [nama, setNama] = useState("");
  const [telp, setTelp] = useState("");
  const [alamat, setAlamat] = useState("");
  const [isMember, setIsMember] = useState(true);
  const [namaHewan, setNamaHewan] = useState("");
  const [jenis, setJenis] = useState<"Kucing" | "Anjing" | "Lainnya">("Kucing");
  const [ras, setRas] = useState("");
  const [usia, setUsia] = useState("");
  const [berat, setBerat] = useState("4");
  const [catatan, setCatatan] = useState("");

  const filtered = customers.filter(
    (c) =>
      c.nama.toLowerCase().includes(search.toLowerCase()) ||
      c.no_telepon.includes(search) ||
      pets.some(
        (p) =>
          p.kode_pelanggan === c.kode_pelanggan &&
          p.nama_hewan.toLowerCase().includes(search.toLowerCase())
      )
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !namaHewan.trim()) return;
    addCustomerAndPet({
      nama,
      no_telepon: telp,
      alamat,
      is_member: isMember,
      nama_hewan: namaHewan,
      jenis,
      ras,
      usia,
      berat_kg: parseFloat(berat) || 3.5,
      catatan_khusus: catatan,
    });
    setModalOpen(false);
    setNama("");
    setTelp("");
    setAlamat("");
    setNamaHewan("");
    setRas("");
    setUsia("");
    setCatatan("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pelanggan, no. WA, atau nama hewan..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#DCD6CA] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          />
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#1B4D3E] hover:bg-[#13382D] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Pelanggan &amp; Hewan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((c) => {
          const custPets = pets.filter((p) => p.kode_pelanggan === c.kode_pelanggan);
          const custBookings = bookings.filter((b) => b.kode_pelanggan === c.kode_pelanggan);
          return (
            <div
              key={c.kode_pelanggan}
              className="bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-400">
                      {c.kode_pelanggan}
                    </span>
                    {c.is_member && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D97736]/15 text-[#D97736]">
                        MEMBER 5%
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-base text-[#1C2420] mt-0.5">{c.nama}</h3>
                  <p className="text-xs text-slate-500">
                    {c.no_telepon} • {c.alamat}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-[#142F27] text-white text-xs font-bold">
                    <Award className="w-3.5 h-3.5 text-[#F4A261]" />
                    {c.total_poin} Poin
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {custBookings.length} riwayat grooming
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {custPets.map((pet) => (
                  <div
                    key={pet.kode_hewan}
                    className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EFEAE0]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1C2420] flex items-center gap-1.5">
                        <PawPrint className="w-3.5 h-3.5 text-[#D97736]" />
                        {pet.nama_hewan}
                      </span>
                      <span className="text-slate-500">
                        {pet.jenis} • {pet.ras} • {pet.usia} • {pet.berat_kg} kg
                      </span>
                    </div>
                    <p className="text-xs text-amber-900 bg-amber-50/80 border border-amber-200/70 rounded-xl px-2.5 py-1.5 mt-2">
                      <strong>Alergi / Catatan:</strong> {pet.catatan_khusus}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Customer & Pet Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#F0ECE4] pb-3">
              <h3 className="font-bold text-base text-[#1C2420] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#1B4D3E]" />
                Registrasi Pelanggan &amp; Hewan Peliharaan
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Pelanggan *
                </label>
                <input
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  No. WhatsApp *
                </label>
                <input
                  required
                  value={telp}
                  onChange={(e) => setTelp(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Alamat</label>
              <input
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Jl. Pluit..."
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#1B4D3E]">
              <input
                type="checkbox"
                checked={isMember}
                onChange={(e) => setIsMember(e.target.checked)}
                className="rounded"
              />
              Aktifkan Membership PawCare (Diskon 5% + Bonus 10 Poin Awal)
            </label>

            <div className="pt-2 border-t border-[#F0ECE4] grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Hewan *
                </label>
                <input
                  required
                  value={namaHewan}
                  onChange={(e) => setNamaHewan(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Jenis</label>
                <select
                  value={jenis}
                  onChange={(e) => setJenis(e.target.value as "Kucing" | "Anjing" | "Lainnya")}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
                >
                  <option value="Kucing">Kucing</option>
                  <option value="Anjing">Anjing</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Ras</label>
                <input
                  value={ras}
                  onChange={(e) => setRas(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Berat (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={berat}
                  onChange={(e) => setBerat(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Catatan Alergi / Perilaku Khusus
              </label>
              <input
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Misal: Alergi sampo tertentu..."
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#DCD6CA] text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#1B4D3E] text-white text-xs font-semibold"
              >
                Simpan Data
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
