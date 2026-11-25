"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Minus,
  Plus,
  Truck,
} from "lucide-react";
import { usePawCare } from "@/context/PawCareContext";
import { daysUntil, formatRupiah } from "@/lib/format";

export function InventoryView() {
  const {
    products,
    suppliers,
    purchaseOrders,
    adjustStock,
    createPurchaseOrder,
    receivePurchaseOrder,
  } = usePawCare();

  const [tab, setTab] = useState<"stok" | "po" | "supplier">("stok");
  const [poProduct, setPoProduct] = useState(products[2]?.kode_produk || "PRD-003");
  const [poQty, setPoQty] = useState("15");
  const [poHarga, setPoHarga] = useState("32000");

  const lowStock = products.filter((p) => p.stok <= p.stok_min);
  const nearExpiry = products.filter((p) => {
    const d = daysUntil(p.tanggal_kedaluwarsa);
    return d !== null && d <= 45;
  });

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.kode_produk === poProduct);
    if (!prod) return;
    createPurchaseOrder(
      prod.kode_supplier,
      prod.kode_produk,
      Math.max(1, parseInt(poQty, 10) || 10),
      Math.max(1000, parseInt(poHarga, 10) || Math.round(prod.harga_jual * 0.7))
    );
    setTab("po");
  };

  return (
    <div className="space-y-6">
      {/* Alerts Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E7E2D8] p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Total SKU Aktif</div>
            <div className="text-2xl font-extrabold text-[#1C2420] mt-0.5">{products.length}</div>
          </div>
          <Boxes className="w-8 h-8 text-[#1B4D3E]/70" />
        </div>
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-amber-800 font-semibold">Stok Menipis (&le; Min)</div>
            <div className="text-2xl font-extrabold text-amber-900 mt-0.5">{lowStock.length} SKU</div>
          </div>
          <AlertTriangle className="w-8 h-8 text-amber-600" />
        </div>
        <div className="bg-red-50 rounded-2xl border border-red-200 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-red-800 font-semibold">Mendekati Kedaluwarsa</div>
            <div className="text-2xl font-extrabold text-red-900 mt-0.5">{nearExpiry.length} SKU</div>
          </div>
          <ClipboardList className="w-8 h-8 text-red-600" />
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-xl bg-[#EFEAE0] p-1">
        {[
          { id: "stok", label: "Stok & Kedaluwarsa" },
          { id: "po", label: `Purchase Order (${purchaseOrders.length})` },
          { id: "supplier", label: `Supplier & SLA (${suppliers.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as "stok" | "po" | "supplier")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              tab === t.id ? "bg-white text-[#1B4D3E] shadow-xs" : "text-slate-600"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "stok" && (
        <div className="bg-white rounded-3xl border border-[#E7E2D8] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FAF8F5] border-b border-[#E7E2D8] text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produk</th>
                  <th className="px-4 py-3 font-semibold">Kategori</th>
                  <th className="px-4 py-3 font-semibold">Harga Jual</th>
                  <th className="px-4 py-3 font-semibold">Stok</th>
                  <th className="px-4 py-3 font-semibold">Kedaluwarsa</th>
                  <th className="px-4 py-3 font-semibold text-right">Stok Opname</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE4]">
                {products.map((p) => {
                  const low = p.stok <= p.stok_min;
                  const expDays = daysUntil(p.tanggal_kedaluwarsa);
                  const expWarn = expDays !== null && expDays <= 45;
                  return (
                    <tr key={p.kode_produk} className="hover:bg-[#FAF8F5]/60">
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#1C2420]">{p.nama_produk}</div>
                        <div className="text-[11px] font-mono text-slate-400">{p.kode_produk}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{p.kategori}</td>
                      <td className="px-4 py-3 font-semibold text-[#1B4D3E]">
                        {formatRupiah(p.harga_jual)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            low
                              ? "bg-amber-100 text-amber-900"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {p.stok} {p.satuan}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {p.tanggal_kedaluwarsa ? (
                          <span
                            className={`text-xs font-medium ${
                              expWarn ? "text-red-700 font-bold" : "text-slate-600"
                            }`}
                          >
                            {p.tanggal_kedaluwarsa}
                            {expWarn && expDays !== null ? ` (${expDays} hari)` : ""}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">Non-Exp</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => adjustStock(p.kode_produk, -1, "Koreksi Opname (-)")}
                            className="p-1.5 rounded-lg border border-[#DCD6CA] hover:bg-slate-100"
                            title="Kurangi 1"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => adjustStock(p.kode_produk, 5, "Restock Cepat (+5)")}
                            className="px-2.5 py-1.5 rounded-lg bg-[#1B4D3E] text-white text-xs font-semibold hover:bg-[#13382D] flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> 5
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "po" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreatePO}
            className="lg:col-span-5 bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-4 h-fit"
          >
            <h3 className="font-bold text-base text-[#1C2420] flex items-center gap-2">
              <Truck className="w-4.5 h-4.5 text-[#D97736]" />
              Buat Purchase Order (Procurement)
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Pilih Produk untuk Restock
              </label>
              <select
                value={poProduct}
                onChange={(e) => {
                  const p = products.find((x) => x.kode_produk === e.target.value);
                  setPoProduct(e.target.value);
                  if (p) setPoHarga(String(Math.round(p.harga_jual * 0.72)));
                }}
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm bg-[#FAF8F5]"
              >
                {products.map((p) => (
                  <option key={p.kode_produk} value={p.kode_produk}>
                    {p.nama_produk} (Stok saat ini: {p.stok})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Jumlah Pesan
                </label>
                <input
                  type="number"
                  min="1"
                  value={poQty}
                  onChange={(e) => setPoQty(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Harga Beli / Unit (Rp)
                </label>
                <input
                  type="number"
                  min="1000"
                  step="500"
                  value={poHarga}
                  onChange={(e) => setPoHarga(e.target.value)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#13382D] text-white text-sm font-semibold"
            >
              Terbitkan Purchase Order
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {purchaseOrders.map((po) => (
              <div
                key={po.kode_po}
                className="bg-white rounded-2xl border border-[#E7E2D8] p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1B4D3E]">{po.kode_po}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        po.status === "diterima"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {po.status}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[#1C2420] mt-0.5">
                    {po.nama_produk} × {po.qty}
                  </div>
                  <div className="text-xs text-slate-500">
                    {po.nama_supplier} • {po.tanggal} • Total:{" "}
                    <strong>{formatRupiah(po.total_biaya)}</strong>
                  </div>
                </div>
                {po.status === "diproses" ? (
                  <button
                    onClick={() => receivePurchaseOrder(po.kode_po)}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Terima Barang (+Stok)
                  </button>
                ) : (
                  <span className="text-xs text-emerald-700 font-semibold">Stok Masuk ✓</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "supplier" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {suppliers.map((s) => (
            <div
              key={s.kode_supplier}
              className="bg-white rounded-2xl border border-[#E7E2D8] p-5 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-mono text-slate-400">{s.kode_supplier}</span>
                  <h3 className="font-bold text-base text-[#1C2420]">{s.nama_supplier}</h3>
                  <p className="text-xs text-slate-500">{s.kategori_produk}</p>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold">
                  SLA {s.sla_tepat_waktu}%
                </span>
              </div>
              <div className="text-xs text-slate-600 pt-2 border-t border-[#F0ECE4] flex items-center justify-between">
                <span>Kontak: {s.kontak}</span>
                <span className="font-bold text-[#D97736]">★ {s.rating} / 5.0</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
