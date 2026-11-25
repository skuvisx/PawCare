"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  MessageCircle,
  PawPrint,
  Scissors,
  User,
} from "lucide-react";
import { usePawCare } from "@/context/PawCareContext";
import { formatRupiah } from "@/lib/format";
import { Booking, BookingStatus } from "@/types/pawcare";

const STATUS_STYLE: Record<BookingStatus, string> = {
  booked: "bg-blue-50 text-blue-700 border-blue-200",
  checkin: "bg-purple-50 text-purple-700 border-purple-200",
  grooming: "bg-amber-50 text-amber-800 border-amber-200",
  selesai: "bg-emerald-50 text-emerald-700 border-emerald-200",
  batal: "bg-slate-100 text-slate-500 border-slate-200",
};

export function GroomingView() {
  const { bookings, employees, updateBookingStatus, setActiveTab, role } = usePawCare();
  const [filterGroomer, setFilterGroomer] = useState("ALL");
  const [waPreview, setWaPreview] = useState<Booking | null>(null);

  const groomers = employees.filter((e) => e.jabatan === "Groomer");
  const filtered = bookings.filter(
    (b) => filterGroomer === "ALL" || b.kode_groomer === filterGroomer
  );

  const stats = {
    booked: bookings.filter((b) => b.status === "booked").length,
    inProgress: bookings.filter((b) => b.status === "checkin" || b.status === "grooming").length,
    done: bookings.filter((b) => b.status === "selesai").length,
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E7E2D8] p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Menunggu Check-In</div>
            <div className="text-2xl font-extrabold text-[#1C2420] mt-0.5">{stats.booked}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <CalendarClock className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E7E2D8] p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Sedang Ditangani</div>
            <div className="text-2xl font-extrabold text-[#D97736] mt-0.5">{stats.inProgress}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Scissors className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E7E2D8] p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Selesai Hari Ini</div>
            <div className="text-2xl font-extrabold text-[#1B4D3E] mt-0.5">{stats.done}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilterGroomer("ALL")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterGroomer === "ALL"
                ? "bg-[#1B4D3E] text-white"
                : "bg-white border border-[#E7E2D8] text-slate-600"
            }`}
          >
            Semua Groomer ({bookings.length})
          </button>
          {groomers.map((g) => (
            <button
              key={g.kode_karyawan}
              onClick={() => setFilterGroomer(g.kode_karyawan)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                filterGroomer === g.kode_karyawan
                  ? "bg-[#1B4D3E] text-white"
                  : "bg-white border border-[#E7E2D8] text-slate-600"
              }`}
            >
              {g.nama} ({bookings.filter((b) => b.kode_groomer === g.kode_karyawan).length})
            </button>
          ))}
        </div>

        {role !== "groomer" && (
          <button
            onClick={() => setActiveTab("storefront")}
            className="px-4 py-2 rounded-xl bg-[#D97736] hover:bg-[#C36527] text-white text-xs font-semibold"
          >
            + Booking Baru
          </button>
        )}
      </div>

      {/* Booking Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((b) => (
          <div
            key={b.kode_booking}
            className="bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-3.5 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#1B4D3E]">
                    {b.kode_booking}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                      STATUS_STYLE[b.status]
                    }`}
                  >
                    {b.status}
                  </span>
                  {b.sudah_dibayar && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                      LUNAS
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base text-[#1C2420] mt-1 flex items-center gap-1.5">
                  <PawPrint className="w-4 h-4 text-[#D97736]" />
                  {b.nama_hewan}{" "}
                  <span className="text-xs font-normal text-slate-500">({b.jenis_hewan})</span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {b.nama_layanan} • <strong>{formatRupiah(b.harga_layanan)}</strong>
                </p>
              </div>
              <div className="text-right text-xs">
                <div className="font-bold text-[#1C2420] flex items-center justify-end gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#1B4D3E]" /> {b.jam}
                </div>
                <div className="text-slate-500">{b.tanggal}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-[#FAF8F5] rounded-2xl p-3 border border-[#EFEAE0]">
              <div className="flex items-center gap-1.5 text-slate-700">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  Pemilik: <strong>{b.nama_pelanggan}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <Scissors className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  Groomer: <strong>{b.nama_groomer}</strong>
                </span>
              </div>
            </div>

            {/* Allergy / Special Note */}
            <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/70 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <span>
                <strong>Catatan Hewan:</strong> {b.catatan_hewan}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F0ECE4]">
              <div className="flex flex-wrap gap-1.5">
                {b.status === "booked" && (
                  <button
                    onClick={() => updateBookingStatus(b.kode_booking, "checkin")}
                    className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold"
                  >
                    Check-In Hewan
                  </button>
                )}
                {b.status === "checkin" && (
                  <button
                    onClick={() => updateBookingStatus(b.kode_booking, "grooming")}
                    className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                  >
                    Mulai Grooming
                  </button>
                )}
                {b.status === "grooming" && (
                  <button
                    onClick={() => updateBookingStatus(b.kode_booking, "selesai")}
                    className="px-3 py-1.5 rounded-xl bg-[#1B4D3E] hover:bg-[#13382D] text-white text-xs font-semibold"
                  >
                    Tandai Selesai
                  </button>
                )}
                {b.status !== "selesai" && b.status !== "batal" && (
                  <button
                    onClick={() => updateBookingStatus(b.kode_booking, "batal")}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-medium"
                  >
                    Batalkan
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {b.status === "selesai" && (
                  <button
                    onClick={() => setWaPreview(b)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5 hover:bg-emerald-100"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Notif WA
                  </button>
                )}
                {b.status === "selesai" && !b.sudah_dibayar && role !== "groomer" && (
                  <button
                    onClick={() => setActiveTab("pos")}
                    className="px-3 py-1.5 rounded-xl bg-[#D97736] text-white text-xs font-semibold hover:bg-[#C36527]"
                  >
                    Bayar di POS &rarr;
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* WhatsApp Notification Preview Modal (Outbound Logistics Value Chain) */}
      {waPreview && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-base text-[#1C2420] flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              Template Notifikasi WhatsApp Otomatis
            </h3>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs leading-relaxed text-emerald-950 whitespace-pre-line">
              {`Halo ${waPreview.nama_pelanggan}!\n\nLayanan ${waPreview.nama_layanan} untuk ${waPreview.nama_hewan} (${waPreview.kode_booking}) di PawCare Pluit sudah SELESAI ditangani oleh ${waPreview.nama_groomer}.\n\nAnabul sudah wangi, bersih, dan siap dijemput di Jl. Pluit Raya. Terima kasih!`}
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setWaPreview(null)}
                className="px-4 py-2 rounded-xl bg-[#1B4D3E] text-white text-xs font-semibold"
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
