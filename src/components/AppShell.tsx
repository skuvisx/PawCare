"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Boxes,
  CalendarClock,
  Layers,
  Menu,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { ROLE_META, ROLE_PERMISSIONS, usePawCare } from "@/context/PawCareContext";
import { NavTab, UserRole } from "@/types/pawcare";

interface NavItem {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "storefront",
    label: "Portal & Booking",
    shortLabel: "Portal",
    icon: Store,
    description: "Katalog produk & booking online",
  },
  {
    id: "pos",
    label: "Kasir (POS)",
    shortLabel: "Kasir",
    icon: ShoppingBag,
    description: "Transaksi ritel, grooming & struk",
  },
  {
    id: "grooming",
    label: "Jadwal Grooming",
    shortLabel: "Grooming",
    icon: CalendarClock,
    description: "Antrean groomer anti-bentrok",
  },
  {
    id: "inventory",
    label: "Stok & Pengadaan",
    shortLabel: "Stok",
    icon: Boxes,
    description: "Inventaris, kedaluwarsa & PO",
  },
  {
    id: "crm",
    label: "Pelanggan & Hewan",
    shortLabel: "CRM",
    icon: Users,
    description: "Profil hewan, alergi & poin",
  },
  {
    id: "dashboard",
    label: "Laporan Pemilik",
    shortLabel: "Laporan",
    icon: BarChart3,
    description: "Omzet harian, tren & audit log",
  },
  {
    id: "mpti",
    label: "Zachman & MPTI",
    shortLabel: "Zachman",
    icon: Layers,
    description: "Matriks 6x6, EVA, SDM & Risk",
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    role,
    setRole,
    activeTab,
    setActiveTab,
    isOffline,
    setIsOffline,
    pendingSyncCount,
    syncOfflineTransactions,
    products,
    bookings,
    resetDemoData,
  } = usePawCare();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  const allowedTabs = ROLE_PERMISSIONS[role];
  const visibleNav = NAV_ITEMS.filter((n) => allowedTabs.includes(n.id));
  const lowStockCount = products.filter((p) => p.stok <= p.stok_min).length;
  const activeGroomingCount = bookings.filter(
    (b) => b.status === "booked" || b.status === "checkin" || b.status === "grooming"
  ).length;

  const handleSync = () => {
    const synced = syncOfflineTransactions();
    if (synced > 0) {
      setSyncToast(`${synced} transaksi offline berhasil disinkronkan ke cloud.`);
      setTimeout(() => setSyncToast(null), 3500);
    } else {
      setIsOffline(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF8F5]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 bg-[#142F27] text-white border-r border-white/10 z-30 no-print">
        <div className="px-6 py-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md shrink-0 overflow-hidden ring-2 ring-white/20">
            <img
              src="/images/pawcare-logo.jpg"
              alt="Logo PawCare Pluit"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-base tracking-tight leading-tight">
              PawCare Pluit
            </h1>
            <p className="text-[11px] text-emerald-200/80 truncate">
              Pet Shop &amp; Grooming • Jakarta Utara
            </p>
          </div>
        </div>

        {/* Role Selector (RBAC Zachman WHO) */}
        <div className="px-4 py-4 border-b border-white/10">
          <label className="text-[10px] uppercase tracking-wider font-semibold text-emerald-200/70 flex items-center gap-1.5 mb-1.5 px-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#D97736]" />
            Peran Aktif (RBAC)
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full bg-white/10 hover:bg-white/15 text-white text-sm rounded-xl px-3 py-2 border border-white/15 focus:outline-none focus:ring-2 focus:ring-[#D97736] cursor-pointer"
          >
            {(Object.keys(ROLE_META) as UserRole[]).map((r) => (
              <option key={r} value={r} className="text-slate-900 bg-white">
                {ROLE_META[r].label} — {ROLE_META[r].userName}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-emerald-100/60 mt-1.5 px-1">
            Akses: {ROLE_META[role].badge}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all ${
                  active
                    ? "bg-white text-[#142F27] shadow-sm font-semibold"
                    : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  className={`w-4.5 h-4.5 shrink-0 ${
                    active ? "text-[#D97736]" : "text-emerald-200/70"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm leading-tight truncate">{item.label}</div>
                  <div
                    className={`text-[11px] truncate ${
                      active ? "text-slate-500 font-normal" : "text-emerald-200/50"
                    }`}
                  >
                    {item.description}
                  </div>
                </div>
                {item.id === "inventory" && lowStockCount > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white">
                    {lowStockCount}
                  </span>
                )}
                {item.id === "grooming" && activeGroomingCount > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                    {activeGroomingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Info */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          <div className="flex items-center justify-between text-xs bg-white/5 rounded-xl px-3 py-2 border border-white/10">
            <span className="flex items-center gap-1.5 text-emerald-100/80">
              {isOffline ? (
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              )}
              {isOffline ? "Mode Offline POS" : "Cloud Terhubung"}
            </span>
            <button
              onClick={() => setIsOffline(!isOffline)}
              className="text-[11px] font-semibold underline text-amber-300 hover:text-amber-200"
            >
              {isOffline ? "Online-kan" : "Simulasi Offline"}
            </button>
          </div>
          <button
            onClick={resetDemoData}
            className="w-full flex items-center justify-center gap-1.5 text-[11px] text-emerald-200/60 hover:text-white py-1.5 rounded-lg hover:bg-white/5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Data Demo
          </button>
          <p className="text-[10px] text-center text-emerald-200/40">
            EAP & Zachman • TIC02 MPTI UBM
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        {/* Top Header Bar (Mobile + Desktop) */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-[#E7E2D8] px-4 lg:px-8 py-3 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden w-9 h-9 rounded-xl bg-white border border-[#E7E2D8] p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
              <img
                src="/images/pawcare-logo.jpg"
                alt="Logo PawCare Pluit"
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-sm sm:text-base text-[#1C2420] truncate">
                  {NAV_ITEMS.find((n) => n.id === activeTab)?.label || "PawCare Pluit"}
                </h2>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#1B4D3E]/10 text-[#1B4D3E]">
                  {ROLE_META[role].label}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                Jl. Pluit Raya, Penjaringan, Jakarta Utara • Jam Operasional 09:00–20:00 WIB
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pendingSyncCount > 0 && (
              <button
                onClick={handleSync}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-semibold hover:bg-amber-200 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Sync ({pendingSyncCount})
              </button>
            )}

            <button
              onClick={() => setIsOffline(!isOffline)}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                isOffline
                  ? "bg-amber-50 border-amber-300 text-amber-800"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
              title="Toggle simulasi mode offline POS (Bab 7 & 8 EAP)"
            >
              {isOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              {isOffline ? "Offline" : "Online"}
            </button>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E7E2D8] bg-white text-slate-700 hover:bg-slate-50"
              aria-label="Buka menu peran dan pengaturan"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Sync Toast */}
        {syncToast && (
          <div className="mx-4 lg:mx-8 mt-3 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-medium flex items-center justify-between shadow-sm">
            <span>{syncToast}</span>
            <button onClick={() => setSyncToast(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Offline Banner */}
        {isOffline && (
          <div className="mx-4 lg:mx-8 mt-3 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                <strong>Mode Offline Aktif:</strong> Transaksi POS tetap berjalan dan disimpan lokal
                untuk disinkronkan saat koneksi kembali stabil.
              </span>
            </span>
            <button
              onClick={handleSync}
              className="px-3 py-1 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700"
            >
              Pulihkan & Sync
            </button>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 px-4 lg:px-8 py-5 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (Android Friendly) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#E7E2D8] z-30 px-1 py-1.5 flex items-center justify-around no-print">
        {visibleNav.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl min-w-[56px] transition ${
                active ? "text-[#1B4D3E] font-semibold" : "text-slate-500"
              }`}
            >
              <div
                className={`p-1.5 rounded-lg mb-0.5 ${
                  active ? "bg-[#1B4D3E]/10 text-[#1B4D3E]" : ""
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
              </div>
              <span className="text-[10px] leading-none truncate max-w-[64px]">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
        {visibleNav.length > 5 && (
          <button
            onClick={() => setMobileMenuOpen(true)}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl min-w-[56px] ${
              !visibleNav.slice(0, 5).some((n) => n.id === activeTab)
                ? "text-[#1B4D3E] font-semibold"
                : "text-slate-500"
            }`}
          >
            <div className="p-1.5 rounded-lg mb-0.5">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <span className="text-[10px] leading-none">Lainnya</span>
          </button>
        )}
      </nav>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/45 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="relative ml-auto w-[85%] max-w-xs bg-[#142F27] text-white h-full flex flex-col shadow-2xl"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white p-0.5 flex items-center justify-center overflow-hidden">
                    <img
                      src="/images/pawcare-logo.jpg"
                      alt="Logo PawCare Pluit"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <div>
                    <div className="font-bold text-sm">PawCare Pluit</div>
                    <div className="text-[11px] text-emerald-200/70">Menu &amp; Kontrol Akses</div>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

            <div className="p-4 border-b border-white/10">
              <label className="text-[10px] uppercase tracking-wider text-emerald-200/70 block mb-1.5">
                Ganti Peran (RBAC)
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full bg-white/10 text-white text-sm rounded-xl px-3 py-2 border border-white/15"
              >
                {(Object.keys(ROLE_META) as UserRole[]).map((r) => (
                  <option key={r} value={r} className="text-slate-900 bg-white">
                    {ROLE_META[r].label} ({ROLE_META[r].userName})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left ${
                      active
                        ? "bg-white text-[#142F27] font-semibold"
                        : "text-emerald-100/80 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5 shrink-0" />
                    <span className="text-sm">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-4 border-t border-white/10 space-y-2">
              <button
                onClick={() => setIsOffline(!isOffline)}
                className="w-full py-2 px-3 rounded-xl bg-white/10 text-xs font-medium flex items-center justify-center gap-2"
              >
                {isOffline ? <WifiOff className="w-4 h-4 text-amber-300" /> : <Wifi className="w-4 h-4 text-emerald-300" />}
                {isOffline ? "Matikan Mode Offline" : "Simulasi Mode Offline POS"}
              </button>
              <button
                onClick={() => {
                  resetDemoData();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 px-3 rounded-xl border border-white/15 text-xs text-emerald-100/80 flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Data Demo
              </button>
            </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
