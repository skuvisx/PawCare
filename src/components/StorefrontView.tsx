"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  PawPrint,
  Search,
  Scissors,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { usePawCare } from "@/context/PawCareContext";
import { GROOMING_SLOTS, TODAY_STR } from "@/data/seed";
import { formatRupiah } from "@/lib/format";

export function StorefrontView() {
  const {
    products,
    services,
    employees,
    customers,
    pets,
    bookings,
    isSlotTaken,
    createBooking,
    setActiveTab,
    role,
  } = usePawCare();

  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Booking form state (mirrors Lampiran A)
  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [noTelepon, setNoTelepon] = useState("");
  const [namaHewan, setNamaHewan] = useState("");
  const [jenisHewan, setJenisHewan] = useState<"Kucing" | "Anjing" | "Lainnya">("Kucing");
  const [ras, setRas] = useState("");
  const [usia, setUsia] = useState("");
  const [beratKg, setBeratKg] = useState("4");
  const [catatanHewan, setCatatanHewan] = useState("");
  const [kodeLayanan, setKodeLayanan] = useState(services[4]?.kode_layanan || "SRV-05");
  const [kodeGroomer, setKodeGroomer] = useState("AUTO");
  const [tanggal, setTanggal] = useState(TODAY_STR);
  const [jam, setJam] = useState("16:00");
  const [bookingFeedback, setBookingFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Member lookup
  const [memberQuery, setMemberQuery] = useState("Sinta");

  const groomers = employees.filter((e) => e.jabatan === "Groomer" && e.status_aktif);
  const selectedService = services.find((s) => s.kode_layanan === kodeLayanan);

  const filteredProducts = products.filter((p) => {
    const matchCat = categoryFilter === "Semua" || p.kategori === categoryFilter;
    const matchSearch =
      p.nama_produk.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.kategori.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const matchedCustomer = memberQuery.trim()
    ? customers.find(
        (c) =>
          c.nama.toLowerCase().includes(memberQuery.toLowerCase()) ||
          c.no_telepon.includes(memberQuery)
      )
    : undefined;
  const matchedPets = matchedCustomer
    ? pets.filter((p) => p.kode_pelanggan === matchedCustomer.kode_pelanggan)
    : [];
  const matchedBookings = matchedCustomer
    ? bookings.filter((b) => b.kode_pelanggan === matchedCustomer.kode_pelanggan)
    : [];

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createBooking({
      nama_pelanggan: namaPelanggan,
      no_telepon: noTelepon,
      nama_hewan: namaHewan,
      jenis_hewan: jenisHewan,
      ras,
      usia,
      berat_kg: parseFloat(beratKg) || 3.5,
      catatan_hewan: catatanHewan,
      kode_layanan: kodeLayanan,
      kode_groomer: kodeGroomer,
      tanggal,
      jam,
    });

    if (!res.ok) {
      setBookingFeedback({ type: "err", text: res.error || "Gagal membuat booking." });
      return;
    }

    setBookingFeedback({
      type: "ok",
      text: `Booking berhasil! Kode ${res.booking?.kode_booking} untuk ${res.booking?.nama_hewan} dengan ${res.booking?.nama_groomer} pada ${tanggal} pukul ${jam}.`,
    });
    setNamaPelanggan("");
    setNoTelepon("");
    setNamaHewan("");
    setRas("");
    setUsia("");
    setCatatanHewan("");
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#142F27] via-[#1B4D3E] to-[#235E4C] text-white p-6 sm:p-10 shadow-sm">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-medium text-emerald-100">
            <MapPin className="w-3.5 h-3.5 text-[#F4A261]" />
            Jl. Pluit Raya, Penjaringan, Jakarta Utara
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Perawatan Hewan &amp; Pet Shop Terintegrasi di Kawasan Pluit
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
            Pesan jadwal grooming tanpa takut bentrok, pantau ketersediaan stok pakan secara
            real-time, dan kumpulkan poin member otomatis di setiap transaksi.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="#booking-form"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D97736] hover:bg-[#C36527] text-white font-semibold text-sm transition shadow-sm"
            >
              <Scissors className="w-4 h-4" />
              Booking Grooming Sekarang
            </a>
            {role !== "pelanggan" && (
              <button
                onClick={() => setActiveTab("pos")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition"
              >
                Buka Kasir (POS)
              </button>
            )}
          </div>
        </div>

        {/* Quick stats strip */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-white/15">
          <div>
            <div className="text-xl sm:text-2xl font-bold">{products.length} SKU</div>
            <div className="text-xs text-emerald-200/80">Produk Ritel Terdata</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold">{services.length} Paket</div>
            <div className="text-xs text-emerald-200/80">Layanan Grooming</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold">Diskon 5%</div>
            <div className="text-xs text-emerald-200/80">Otomatis Khusus Member</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold">0% Bentrok</div>
            <div className="text-xs text-emerald-200/80">Validasi Slot Groomer</div>
          </div>
        </div>
      </section>

      {/* Services Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1C2420]">
              Layanan Grooming PawCare Pluit
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Ditangani groomer berpengalaman dengan catatan alergi &amp; preferensi khusus per hewan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {services.map((srv) => {
            const active = kodeLayanan === srv.kode_layanan;
            return (
              <button
                key={srv.kode_layanan}
                type="button"
                onClick={() => {
                  setKodeLayanan(srv.kode_layanan);
                  document.getElementById("booking-form")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`text-left p-4 rounded-2xl border transition flex flex-col justify-between ${
                  active
                    ? "bg-[#1B4D3E]/5 border-[#1B4D3E] ring-1 ring-[#1B4D3E]"
                    : "bg-white border-[#E7E2D8] hover:border-[#1B4D3E]/40"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-mono font-semibold text-[#1B4D3E] bg-[#1B4D3E]/10 px-2 py-0.5 rounded-md">
                      {srv.durasi_estimasi} mnt
                    </span>
                    <Sparkles className="w-4 h-4 text-[#D97736]" />
                  </div>
                  <h3 className="font-bold text-sm text-[#1C2420] leading-snug">
                    {srv.nama_layanan}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{srv.deskripsi}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F0ECE4] flex items-center justify-between">
                  <span className="font-bold text-sm text-[#1B4D3E]">
                    {formatRupiah(srv.harga)}
                  </span>
                  <span className="text-[11px] font-semibold text-[#D97736]">Pilih &rarr;</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two Column: Online Booking Form (Lampiran A) + Member Lookup */}
      <section id="booking-form" className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmitBooking}
          className="xl:col-span-7 bg-white rounded-3xl border border-[#E7E2D8] p-5 sm:p-7 shadow-xs space-y-5"
        >
          <div className="border-b border-[#F0ECE4] pb-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D97736]">
              Formulir Booking Online (Lampiran A EAP)
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-[#1C2420] mt-0.5">
              Reservasi Jadwal Grooming
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Sistem otomatis mengecek ketersediaan slot groomer agar tidak terjadi jadwal bentrok.
            </p>
          </div>

          {bookingFeedback && (
            <div
              className={`p-3.5 rounded-2xl text-xs sm:text-sm flex items-start gap-2.5 ${
                bookingFeedback.type === "ok"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                  : "bg-red-50 border border-red-200 text-red-900"
              }`}
            >
              {bookingFeedback.type === "ok" ? (
                <CheckCircle2 className="w-4.5 h-4.5 shrink-0 text-emerald-600 mt-0.5" />
              ) : (
                <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-600 mt-0.5" />
              )}
              <span>{bookingFeedback.text}</span>
            </div>
          )}

          {/* A. Jadwal & Groomer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Booking
              </label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                required
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm bg-[#FAF8F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pilih Groomer
              </label>
              <select
                value={kodeGroomer}
                onChange={(e) => setKodeGroomer(e.target.value)}
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm bg-[#FAF8F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              >
                <option value="AUTO">Bebas Pilih (Otomatis)</option>
                {groomers.map((g) => (
                  <option key={g.kode_karyawan} value={g.kode_karyawan}>
                    {g.nama}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Paket Layanan
              </label>
              <select
                value={kodeLayanan}
                onChange={(e) => setKodeLayanan(e.target.value)}
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm bg-[#FAF8F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              >
                {services.map((s) => (
                  <option key={s.kode_layanan} value={s.kode_layanan}>
                    {s.nama_layanan} ({formatRupiah(s.harga)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Slot Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Pilih Jam Tersedia ({tanggal})
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {GROOMING_SLOTS.map((slot) => {
                const taken =
                  kodeGroomer === "AUTO"
                    ? groomers.every((g) => isSlotTaken(g.kode_karyawan, tanggal, slot))
                    : isSlotTaken(kodeGroomer, tanggal, slot);
                const selected = jam === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={taken}
                    onClick={() => setJam(slot)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition ${
                      taken
                        ? "bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed"
                        : selected
                        ? "bg-[#1B4D3E] text-white border-[#1B4D3E]"
                        : "bg-white text-slate-700 border-[#DCD6CA] hover:border-[#1B4D3E]"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* B. Data Pelanggan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Pelanggan *
              </label>
              <input
                type="text"
                placeholder="Contoh: Ibu Sinta"
                value={namaPelanggan}
                onChange={(e) => setNamaPelanggan(e.target.value)}
                required
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                No. WhatsApp / Telepon *
              </label>
              <input
                type="tel"
                placeholder="0812-xxxx-xxxx"
                value={noTelepon}
                onChange={(e) => setNoTelepon(e.target.value)}
                required
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              />
            </div>
          </div>

          {/* C. Data Hewan */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Hewan *
              </label>
              <input
                type="text"
                placeholder="Mochi"
                value={namaHewan}
                onChange={(e) => setNamaHewan(e.target.value)}
                required
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis</label>
              <select
                value={jenisHewan}
                onChange={(e) =>
                  setJenisHewan(e.target.value as "Kucing" | "Anjing" | "Lainnya")
                }
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              >
                <option value="Kucing">Kucing</option>
                <option value="Anjing">Anjing</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ras</label>
              <input
                type="text"
                placeholder="Persia / Poodle"
                value={ras}
                onChange={(e) => setRas(e.target.value)}
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Berat (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                value={beratKg}
                onChange={(e) => setBeratKg(e.target.value)}
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Riwayat Alergi / Perilaku Khusus
            </label>
            <input
              type="text"
              placeholder="Misal: Sensitif sampo wangi, takut suara hair dryer, dll."
              value={catatanHewan}
              onChange={(e) => setCatatanHewan(e.target.value)}
              className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F0ECE4]">
            <div className="text-xs text-slate-600">
              Estimasi:{" "}
              <strong className="text-[#1B4D3E] text-sm">
                {selectedService ? formatRupiah(selectedService.harga) : "-"}
              </strong>{" "}
              ({selectedService?.durasi_estimasi || 60} menit)
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#13382D] text-white font-semibold text-sm transition shadow-xs"
            >
              Konfirmasi Booking Grooming
            </button>
          </div>
        </form>

        {/* Member Lookup Card */}
        <div className="xl:col-span-5 bg-white rounded-3xl border border-[#E7E2D8] p-5 sm:p-7 shadow-xs space-y-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1B4D3E]">
              Cek Poin &amp; Riwayat Hewan
            </span>
            <h2 className="text-lg font-bold text-[#1C2420] mt-0.5">
              Portal Member PawCare
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Cari berdasarkan nama atau nomor WhatsApp (coba: &quot;Sinta&quot; atau &quot;Kevin&quot;).
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={memberQuery}
              onChange={(e) => setMemberQuery(e.target.value)}
              placeholder="Cari nama member atau no. HP..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCD6CA] text-sm bg-[#FAF8F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
            />
          </div>

          {matchedCustomer ? (
            <div className="space-y-4 pt-1">
              <div className="p-4 rounded-2xl bg-[#142F27] text-white flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-emerald-300" />
                    <span className="font-bold text-sm">{matchedCustomer.nama}</span>
                    {matchedCustomer.is_member && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D97736] font-semibold">
                        MEMBER 5%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-emerald-200/80 mt-1">{matchedCustomer.no_telepon}</p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-extrabold text-[#F4A261] flex items-center justify-end gap-1">
                    <Award className="w-4 h-4" />
                    {matchedCustomer.total_poin}
                  </div>
                  <div className="text-[10px] text-emerald-200/70">Poin Loyalitas</div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Profil Hewan Peliharaan ({matchedPets.length})
                </h3>
                <div className="space-y-2">
                  {matchedPets.map((pet) => (
                    <div
                      key={pet.kode_hewan}
                      className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE5DC]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#1C2420] flex items-center gap-1.5">
                          <PawPrint className="w-3.5 h-3.5 text-[#D97736]" />
                          {pet.nama_hewan}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {pet.jenis} • {pet.ras} • {pet.berat_kg} kg
                        </span>
                      </div>
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200/70 rounded-lg px-2.5 py-1.5 mt-2">
                        <strong>Catatan:</strong> {pet.catatan_khusus}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Riwayat Grooming ({matchedBookings.length})
                </h3>
                <div className="space-y-1.5">
                  {matchedBookings.slice(0, 3).map((b) => (
                    <div
                      key={b.kode_booking}
                      className="flex items-center justify-between text-xs p-2.5 rounded-xl border border-[#EAE5DC]"
                    >
                      <div>
                        <div className="font-semibold text-[#1C2420]">{b.nama_layanan}</div>
                        <div className="text-slate-500 flex items-center gap-2 mt-0.5">
                          <Calendar className="w-3 h-3" /> {b.tanggal}
                          <Clock className="w-3 h-3" /> {b.jam} • {b.nama_groomer}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {b.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-500 bg-[#FAF8F5] rounded-2xl border border-dashed border-[#DCD6CA]">
              Data pelanggan tidak ditemukan.
            </div>
          )}
        </div>
      </section>

      {/* Product Catalog */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1C2420]">
              Katalog Produk Ritel (Stok Real-Time)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Tersinkronisasi langsung dengan Sistem Kasir (POS) &amp; Modul Inventaris Gudang.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk..."
                className="pl-9 pr-3 py-1.5 rounded-xl border border-[#DCD6CA] bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
              />
            </div>
            {["Semua", "Pakan", "Obat & Vitamin", "Perlengkapan", "Aksesoris"].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  categoryFilter === cat
                    ? "bg-[#1B4D3E] text-white"
                    : "bg-white text-slate-600 border border-[#E7E2D8] hover:border-[#1B4D3E]/40"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
          {filteredProducts.map((p) => {
            const low = p.stok <= p.stok_min;
            return (
              <div
                key={p.kode_produk}
                className="bg-white rounded-2xl border border-[#E7E2D8] p-4 flex flex-col justify-between hover:shadow-xs transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F2EFE9] text-slate-700">
                      {p.kategori}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.stok === 0
                          ? "bg-red-100 text-red-700"
                          : low
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      Stok: {p.stok} {p.satuan}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#1C2420] leading-snug">
                    {p.nama_produk}
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400 mt-1">{p.kode_produk}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F0ECE4] flex items-center justify-between">
                  <span className="font-extrabold text-sm text-[#1B4D3E]">
                    {formatRupiah(p.harga_jual)}
                  </span>
                  {role !== "pelanggan" && (
                    <button
                      onClick={() => setActiveTab("pos")}
                      className="text-[11px] font-semibold text-[#D97736] hover:underline"
                    >
                      Ke POS &rarr;
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
