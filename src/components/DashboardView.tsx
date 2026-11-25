"use client";

import React from "react";
import {
  Activity,
  Banknote,
  Boxes,
  Receipt,
  Scissors,
  TrendingUp,
  Users,
} from "lucide-react";
import { usePawCare } from "@/context/PawCareContext";
import { formatDateTime, formatRupiah } from "@/lib/format";

export function DashboardView() {
  const { transactions, products, bookings, customers, auditLogs } = usePawCare();

  const totalRevenue = transactions.reduce((s, t) => s + t.total_bayar, 0);
  const retailRevenue = transactions.reduce(
    (s, t) =>
      s +
      t.items.filter((i) => i.tipe === "produk").reduce((a, b) => a + b.subtotal, 0),
    0
  );
  const groomingRevenue = transactions.reduce(
    (s, t) =>
      s +
      t.items.filter((i) => i.tipe === "layanan").reduce((a, b) => a + b.subtotal, 0),
    0
  );
  const totalMix = Math.max(1, retailRevenue + groomingRevenue);
  const retailPct = Math.round((retailRevenue / totalMix) * 100);
  const groomingPct = 100 - retailPct;

  const lowStockCount = products.filter((p) => p.stok <= p.stok_min).length;
  const memberCount = customers.filter((c) => c.is_member).length;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#142F27] text-white rounded-3xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-emerald-200/80 text-xs">
            <span>Total Omzet Tercatat</span>
            <Banknote className="w-4.5 h-4.5 text-[#F4A261]" />
          </div>
          <div className="text-2xl font-extrabold mt-2">{formatRupiah(totalRevenue)}</div>
          <div className="text-[11px] text-emerald-200/70 mt-1">
            Dari {transactions.length} transaksi tervalidasi
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E7E2D8] p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Layanan Grooming</span>
            <Scissors className="w-4.5 h-4.5 text-[#D97736]" />
          </div>
          <div className="text-2xl font-extrabold text-[#1C2420] mt-2">
            {bookings.length} Jadwal
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {bookings.filter((b) => b.status === "selesai").length} selesai • 0% bentrok
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E7E2D8] p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Pelanggan &amp; Member</span>
            <Users className="w-4.5 h-4.5 text-[#1B4D3E]" />
          </div>
          <div className="text-2xl font-extrabold text-[#1C2420] mt-2">
            {customers.length} Akun
          </div>
          <div className="text-[11px] text-emerald-700 font-medium mt-1">
            {memberCount} Member Aktif (Diskon 5%)
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E7E2D8] p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Kesehatan Stok</span>
            <Boxes className="w-4.5 h-4.5 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#1C2420] mt-2">
            {products.length - lowStockCount} / {products.length}
          </div>
          <div className="text-[11px] text-amber-700 font-medium mt-1">
            {lowStockCount} SKU perlu restock segera
          </div>
        </div>
      </div>

      {/* Revenue Split + Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-[#1C2420] flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-[#1B4D3E]" />
                Komposisi Pendapatan (Ritel vs Grooming)
              </h3>
              <p className="text-xs text-slate-500">
                Terhitung otomatis dari seluruh transaksi POS.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="h-4 rounded-full overflow-hidden flex bg-[#F2EFE9]">
              <div
                style={{ width: `${retailPct}%` }}
                className="bg-[#1B4D3E] h-full transition-all"
              />
              <div
                style={{ width: `${groomingPct}%` }}
                className="bg-[#D97736] h-full transition-all"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EFEAE0]">
                <div className="flex items-center gap-2 font-semibold text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1B4D3E]" />
                  Penjualan Produk Ritel ({retailPct}%)
                </div>
                <div className="text-base font-extrabold text-[#1C2420] mt-1">
                  {formatRupiah(retailRevenue)}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EFEAE0]">
                <div className="flex items-center gap-2 font-semibold text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D97736]" />
                  Jasa Grooming ({groomingPct}%)
                </div>
                <div className="text-base font-extrabold text-[#1C2420] mt-1">
                  {formatRupiah(groomingRevenue)}
                </div>
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div className="pt-2 border-t border-[#F0ECE4]">
            <h4 className="font-bold text-sm text-[#1C2420] flex items-center gap-1.5 mb-3">
              <Receipt className="w-4 h-4 text-[#1B4D3E]" />
              Riwayat Transaksi Terbaru
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-500 border-b border-[#EFEAE0]">
                  <tr>
                    <th className="py-2 pr-3">No. Transaksi</th>
                    <th className="py-2 pr-3">Pelanggan</th>
                    <th className="py-2 pr-3">Metode</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F2EC]">
                  {transactions.map((t) => (
                    <tr key={t.kode_transaksi}>
                      <td className="py-2.5 pr-3">
                        <div className="font-mono font-semibold text-[#1B4D3E]">
                          {t.kode_transaksi}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {formatDateTime(t.tanggal_iso)}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-[#1C2420]">
                        {t.nama_pelanggan}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="px-2 py-0.5 rounded-full bg-[#F2EFE9] text-slate-700 font-semibold text-[10px]">
                          {t.metode_pembayaran}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-bold text-[#1C2420]">
                        {formatRupiah(t.total_bayar)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Audit Log Feed (Bab 6.3 Kebijakan Data) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-4">
          <div>
            <h3 className="font-bold text-base text-[#1C2420] flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-[#D97736]" />
              Audit Log Operasional (Real-Time)
            </h3>
            <p className="text-xs text-slate-500">
              Sesuai Kebijakan Data Bab 6.3 EAP untuk akuntabilitas transaksi &amp; perubahan stok.
            </p>
          </div>
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EFEAE0] space-y-1"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#1B4D3E]">{log.modul}</span>
                  <span className="text-slate-400">{formatDateTime(log.waktu_iso)}</span>
                </div>
                <p className="text-xs text-[#1C2420] leading-snug">{log.aksi}</p>
                <div className="text-[10px] text-slate-500">Oleh: {log.aktor}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
