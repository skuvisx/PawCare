"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Printer,
  Scissors,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { usePawCare } from "@/context/PawCareContext";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { Transaction, TransactionItem } from "@/types/pawcare";

export function PosView() {
  const { products, services, bookings, customers, checkoutPOS, isOffline } = usePawCare();

  const [sourceTab, setSourceTab] = useState<"produk" | "booking" | "layanan">("produk");
  const [search, setSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("PLG-001");
  const [metode, setMetode] = useState<"QRIS" | "Tunai" | "Transfer" | "Debit">("QRIS");
  const [cart, setCart] = useState<TransactionItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Transaction | null>(null);

  const selectedCustomer = customers.find((c) => c.kode_pelanggan === selectedCustomerId);
  const unpaidBookings = bookings.filter((b) => !b.sudah_dibayar && b.status !== "batal");

  const filteredProducts = products.filter(
    (p) =>
      p.nama_produk.toLowerCase().includes(search.toLowerCase()) ||
      p.kode_produk.toLowerCase().includes(search.toLowerCase())
  );

  const addProductToCart = (kode_produk: string) => {
    setErrorMsg(null);
    const prod = products.find((p) => p.kode_produk === kode_produk);
    if (!prod || prod.stok <= 0) {
      setErrorMsg("Stok produk habis.");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.tipe === "produk" && i.kode === kode_produk);
      if (existing) {
        if (existing.qty + 1 > prod.stok) {
          setErrorMsg(`Stok ${prod.nama_produk} hanya tersisa ${prod.stok} ${prod.satuan}.`);
          return prev;
        }
        return prev.map((i) =>
          i.tipe === "produk" && i.kode === kode_produk
            ? { ...i, qty: i.qty + 1, subtotal: (i.qty + 1) * i.harga }
            : i
        );
      }
      return [
        ...prev,
        {
          tipe: "produk",
          kode: prod.kode_produk,
          nama: prod.nama_produk,
          harga: prod.harga_jual,
          qty: 1,
          subtotal: prod.harga_jual,
        },
      ];
    });
  };

  const addBookingToCart = (kode_booking: string) => {
    setErrorMsg(null);
    const b = bookings.find((x) => x.kode_booking === kode_booking);
    if (!b) return;
    if (cart.some((i) => i.kode_booking === kode_booking)) {
      setErrorMsg("Booking ini sudah masuk di keranjang.");
      return;
    }
    if (b.kode_pelanggan) {
      setSelectedCustomerId(b.kode_pelanggan);
    }
    setCart((prev) => [
      ...prev,
      {
        tipe: "layanan",
        kode: b.kode_layanan,
        nama: `${b.nama_layanan} (${b.nama_hewan})`,
        harga: b.harga_layanan,
        qty: 1,
        subtotal: b.harga_layanan,
        kode_booking: b.kode_booking,
      },
    ]);
  };

  const addServiceDirectToCart = (kode_layanan: string) => {
    setErrorMsg(null);
    const srv = services.find((s) => s.kode_layanan === kode_layanan);
    if (!srv) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.tipe === "layanan" && i.kode === kode_layanan && !i.kode_booking);
      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, qty: i.qty + 1, subtotal: (i.qty + 1) * i.harga } : i
        );
      }
      return [
        ...prev,
        {
          tipe: "layanan",
          kode: srv.kode_layanan,
          nama: srv.nama_layanan,
          harga: srv.harga,
          qty: 1,
          subtotal: srv.harga,
        },
      ];
    });
  };

  const updateQty = (idx: number, delta: number) => {
    setErrorMsg(null);
    setCart((prev) =>
      prev
        .map((item, i) => {
          if (i !== idx) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          if (item.tipe === "produk") {
            const prod = products.find((p) => p.kode_produk === item.kode);
            if (prod && nextQty > prod.stok) {
              setErrorMsg(`Maksimal stok ${prod.nama_produk}: ${prod.stok}`);
              return item;
            }
          }
          return { ...item, qty: nextQty, subtotal: nextQty * item.harga };
        })
        .filter(Boolean) as TransactionItem[]
    );
  };

  const subtotal = cart.reduce((s, i) => s + i.subtotal, 0);
  const diskon = selectedCustomer?.is_member ? Math.round(subtotal * 0.05) : 0;
  const total = subtotal - diskon;
  const estPoin = Math.floor(total / 10000);

  const handleCheckout = () => {
    const res = checkoutPOS({
      kode_pelanggan: selectedCustomer?.kode_pelanggan,
      nama_pelanggan: selectedCustomer?.nama || "Pelanggan Umum",
      is_member: Boolean(selectedCustomer?.is_member),
      items: cart,
      metode_pembayaran: metode,
    });
    if (!res.ok) {
      setErrorMsg(res.error || "Transaksi gagal.");
      return;
    }
    setCart([]);
    setErrorMsg(null);
    if (res.transaction) setReceipt(res.transaction);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Catalog / Booking Picker */}
      <div className="xl:col-span-7 space-y-4">
        <div className="bg-white rounded-3xl border border-[#E7E2D8] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-[#F2EFE9] p-1">
              <button
                onClick={() => setSourceTab("produk")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  sourceTab === "produk" ? "bg-white text-[#1B4D3E] shadow-xs" : "text-slate-600"
                }`}
              >
                Produk Ritel ({products.length})
              </button>
              <button
                onClick={() => setSourceTab("booking")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  sourceTab === "booking" ? "bg-white text-[#1B4D3E] shadow-xs" : "text-slate-600"
                }`}
              >
                Tarik Booking ({unpaidBookings.length})
              </button>
              <button
                onClick={() => setSourceTab("layanan")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  sourceTab === "layanan" ? "bg-white text-[#1B4D3E] shadow-xs" : "text-slate-600"
                }`}
              >
                Jasa Walk-In
              </button>
            </div>

            {sourceTab === "produk" && (
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama / kode produk..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-[#DCD6CA] text-xs sm:text-sm bg-[#FAF8F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                />
              </div>
            )}
          </div>

          {sourceTab === "produk" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredProducts.map((p) => (
                <button
                  key={p.kode_produk}
                  disabled={p.stok <= 0}
                  onClick={() => addProductToCart(p.kode_produk)}
                  className={`text-left p-3.5 rounded-2xl border transition flex flex-col justify-between ${
                    p.stok <= 0
                      ? "bg-slate-50 border-slate-200 opacity-50 cursor-not-allowed"
                      : "bg-[#FAF8F5]/60 hover:bg-white border-[#E7E2D8] hover:border-[#1B4D3E]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-mono text-slate-400">{p.kode_produk}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.stok <= p.stok_min
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        Stok {p.stok}
                      </span>
                    </div>
                    <div className="font-bold text-xs sm:text-sm text-[#1C2420] leading-snug">
                      {p.nama_produk}
                    </div>
                  </div>
                  <div className="mt-3 pt-2 border-t border-[#EAE5DC] flex items-center justify-between">
                    <span className="font-extrabold text-xs sm:text-sm text-[#1B4D3E]">
                      {formatRupiah(p.harga_jual)}
                    </span>
                    <span className="w-6 h-6 rounded-lg bg-[#1B4D3E] text-white flex items-center justify-center">
                      <Plus className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {sourceTab === "booking" && (
            <div className="space-y-2.5">
              {unpaidBookings.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  Semua booking grooming saat ini sudah dibayar.
                </div>
              ) : (
                unpaidBookings.map((b) => (
                  <div
                    key={b.kode_booking}
                    className="p-3.5 rounded-2xl border border-[#E7E2D8] bg-[#FAF8F5]/60 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#1B4D3E]">
                          {b.kode_booking}
                        </span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          {b.status}
                        </span>
                      </div>
                      <div className="font-bold text-sm text-[#1C2420] mt-0.5">
                        {b.nama_layanan} — {b.nama_hewan} ({b.jenis_hewan})
                      </div>
                      <div className="text-xs text-slate-500">
                        Pelanggan: {b.nama_pelanggan} • Groomer: {b.nama_groomer} ({b.jam})
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm text-[#1B4D3E]">
                        {formatRupiah(b.harga_layanan)}
                      </span>
                      <button
                        onClick={() => addBookingToCart(b.kode_booking)}
                        className="px-3.5 py-2 rounded-xl bg-[#D97736] hover:bg-[#C36527] text-white text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Scissors className="w-3.5 h-3.5" />
                        Masukkan Tagihan
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {sourceTab === "layanan" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {services.map((s) => (
                <button
                  key={s.kode_layanan}
                  onClick={() => addServiceDirectToCart(s.kode_layanan)}
                  className="text-left p-4 rounded-2xl border border-[#E7E2D8] hover:border-[#1B4D3E] bg-[#FAF8F5]/60 hover:bg-white transition flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-sm text-[#1C2420]">{s.nama_layanan}</div>
                    <div className="text-xs text-slate-500">{s.durasi_estimasi} menit</div>
                  </div>
                  <span className="font-extrabold text-sm text-[#1B4D3E]">
                    {formatRupiah(s.harga)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart & Checkout */}
      <div className="xl:col-span-5 bg-white rounded-3xl border border-[#E7E2D8] p-5 shadow-xs space-y-4 sticky top-20">
        <div className="flex items-center justify-between border-b border-[#F0ECE4] pb-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#1B4D3E]" />
            <h2 className="font-bold text-base text-[#1C2420]">Keranjang Kasir (POS)</h2>
          </div>
          {cart.length > 0 && (
            <button
              onClick={() => setCart([])}
              className="text-xs text-red-600 hover:underline flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Kosongkan
            </button>
          )}
        </div>

        {/* Customer Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Pelanggan / Member
          </label>
          <select
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm bg-[#FAF8F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
          >
            <option value="">Pelanggan Umum (Non-Member)</option>
            {customers.map((c) => (
              <option key={c.kode_pelanggan} value={c.kode_pelanggan}>
                {c.nama} {c.is_member ? "★ Member (Diskon 5%)" : "(Reguler)"} — {c.total_poin} poin
              </option>
            ))}
          </select>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errorMsg}
          </div>
        )}

        {/* Cart Items */}
        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {cart.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-[#DCD6CA] rounded-2xl">
              Klik produk atau tarik booking grooming di sebelah kiri untuk memulai transaksi.
            </div>
          ) : (
            cart.map((item, idx) => (
              <div
                key={`${item.kode}-${item.kode_booking || idx}`}
                className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EAE5DC] flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#1C2420] truncate">{item.nama}</div>
                  <div className="text-[11px] text-slate-500">
                    {formatRupiah(item.harga)} × {item.qty}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => updateQty(idx, -1)}
                    className="w-7 h-7 rounded-lg bg-white border border-[#DCD6CA] flex items-center justify-center hover:bg-slate-50"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
                  <button
                    onClick={() => updateQty(idx, 1)}
                    disabled={Boolean(item.kode_booking)}
                    className="w-7 h-7 rounded-lg bg-white border border-[#DCD6CA] flex items-center justify-center hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-right min-w-[78px] font-bold text-xs text-[#1B4D3E]">
                  {formatRupiah(item.subtotal)}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Payment Method */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Metode Pembayaran
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(["QRIS", "Tunai", "Transfer", "Debit"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetode(m)}
                className={`py-2 rounded-xl text-xs font-semibold border transition ${
                  metode === m
                    ? "bg-[#1B4D3E] text-white border-[#1B4D3E]"
                    : "bg-white text-slate-700 border-[#DCD6CA] hover:border-[#1B4D3E]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="pt-3 border-t border-[#F0ECE4] space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatRupiah(subtotal)}</span>
          </div>
          {diskon > 0 && (
            <div className="flex justify-between text-emerald-700 font-medium">
              <span>Diskon Member (5%)</span>
              <span>- {formatRupiah(diskon)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-extrabold text-[#1C2420] pt-1">
            <span>TOTAL BAYAR</span>
            <span className="text-[#1B4D3E]">{formatRupiah(total)}</span>
          </div>
          {selectedCustomer && total > 0 && (
            <div className="text-[11px] text-[#D97736] font-semibold text-right">
              Estimasi Poin Diperoleh: +{estPoin} poin
            </div>
          )}
        </div>

        <button
          disabled={cart.length === 0}
          onClick={handleCheckout}
          className="w-full py-3 rounded-2xl bg-[#1B4D3E] hover:bg-[#13382D] disabled:bg-slate-300 text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-xs"
        >
          <CreditCard className="w-4 h-4" />
          {isOffline ? "Simpan Transaksi (Mode Offline)" : "Bayar & Cetak Struk"}
        </button>
      </div>

      {/* Receipt Modal (Lampiran B) */}
      {receipt && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between no-print">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-sm">
                <CheckCircle2 className="w-4.5 h-4.5" />
                Transaksi Berhasil
              </span>
              <button
                onClick={() => setReceipt(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Thermal Receipt Style */}
            <div className="font-mono text-xs bg-[#FAF8F5] border border-[#E7E2D8] rounded-2xl p-5 space-y-2 text-[#1C2420]">
              <div className="text-center border-b border-dashed border-slate-400 pb-3">
                <div className="font-bold text-sm">PAWCARE PLUIT</div>
                <div>Pet Shop &amp; Grooming</div>
                <div>Jl. Pluit Raya No. XX, Jakarta Utara</div>
                <div>Telp: 021-XXXXXXX | IG: @pawcare.pluit</div>
              </div>
              <div className="space-y-0.5 border-b border-dashed border-slate-400 pb-2">
                <div className="flex justify-between">
                  <span>No. Transaksi</span>
                  <span>{receipt.kode_transaksi}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tanggal / Jam</span>
                  <span>{formatDateTime(receipt.tanggal_iso)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kasir</span>
                  <span>{receipt.nama_kasir}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pelanggan</span>
                  <span>
                    {receipt.nama_pelanggan} {receipt.is_member ? "(Member)" : ""}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5 border-b border-dashed border-slate-400 pb-2">
                {receipt.items.map((it, idx) => (
                  <div key={idx}>
                    <div className="font-semibold">{it.nama}</div>
                    <div className="flex justify-between text-slate-600">
                      <span>
                        {it.qty} x {formatRupiah(it.harga)}
                      </span>
                      <span>{formatRupiah(it.subtotal)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-1 border-b border-dashed border-slate-400 pb-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatRupiah(receipt.subtotal)}</span>
                </div>
                {receipt.diskon_member > 0 && (
                  <div className="flex justify-between">
                    <span>Diskon Member (5%)</span>
                    <span>-{formatRupiah(receipt.diskon_member)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm pt-1">
                  <span>TOTAL</span>
                  <span>{formatRupiah(receipt.total_bayar)}</span>
                </div>
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span>Metode Pembayaran</span>
                  <span>{receipt.metode_pembayaran}</span>
                </div>
                <div className="flex justify-between">
                  <span>Poin Loyalitas</span>
                  <span>+{receipt.poin_diperoleh} poin</span>
                </div>
                <div className="flex justify-between">
                  <span>Status Sync</span>
                  <span>{receipt.synced ? "Tersinkron Cloud" : "Antre Offline"}</span>
                </div>
              </div>
              <div className="text-center pt-2 text-[11px] text-slate-500">
                Terima kasih atas kunjungan Anda!
                <br />
                Simpan struk ini sebagai bukti transaksi yang sah.
              </div>
            </div>

            <div className="flex gap-2 no-print">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-[#1B4D3E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#13382D]"
              >
                <Printer className="w-4 h-4" />
                Cetak Struk
              </button>
              <button
                onClick={() => setReceipt(null)}
                className="px-5 py-2.5 rounded-xl border border-[#DCD6CA] text-xs font-semibold hover:bg-slate-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
