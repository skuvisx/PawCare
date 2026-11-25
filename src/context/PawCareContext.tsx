"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AuditLog,
  Booking,
  BookingStatus,
  Customer,
  Employee,
  GroomingService,
  NavTab,
  Pet,
  Product,
  PurchaseOrder,
  RiskItem,
  Supplier,
  Transaction,
  TransactionItem,
  UserRole,
} from "@/types/pawcare";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMERS,
  INITIAL_EMPLOYEES,
  INITIAL_PETS,
  INITIAL_POS_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RISKS,
  INITIAL_SERVICES,
  INITIAL_SUPPLIERS,
  INITIAL_TRANSACTIONS,
  TODAY_STR,
} from "@/data/seed";

const STORAGE_KEY = "pawcare_pluit_state_v1";

export const ROLE_PERMISSIONS: Record<UserRole, NavTab[]> = {
  pelanggan: ["storefront"],
  kasir: ["storefront", "pos", "grooming", "crm"],
  groomer: ["grooming", "crm"],
  gudang: ["inventory"],
  pemilik: ["storefront", "pos", "grooming", "inventory", "crm", "dashboard", "mpti"],
};

export const ROLE_META: Record<
  UserRole,
  { label: string; userName: string; badge: string }
> = {
  pemilik: { label: "Pemilik / Manajer", userName: "Putra & Dylan", badge: "Akses Penuh" },
  kasir: { label: "Kasir / CS", userName: "Rani Wijaya", badge: "POS & Booking" },
  groomer: { label: "Groomer", userName: "Budi Santoso", badge: "Jadwal Grooming" },
  gudang: { label: "Staf Gudang", userName: "Dedi Kurniawan", badge: "Stok & PO" },
  pelanggan: { label: "Pelanggan", userName: "Ibu Sinta (Member)", badge: "Portal Publik" },
};

interface PersistedState {
  products: Product[];
  services: GroomingService[];
  employees: Employee[];
  customers: Customer[];
  pets: Pet[];
  bookings: Booking[];
  transactions: Transaction[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  auditLogs: AuditLog[];
  risks: RiskItem[];
}

interface CreateBookingInput {
  nama_pelanggan: string;
  no_telepon: string;
  kode_pelanggan?: string;
  nama_hewan: string;
  jenis_hewan: "Kucing" | "Anjing" | "Lainnya";
  ras?: string;
  usia?: string;
  berat_kg?: number;
  catatan_hewan: string;
  kode_layanan: string;
  kode_groomer: string;
  tanggal: string;
  jam: string;
}

interface CheckoutInput {
  kode_pelanggan?: string;
  nama_pelanggan: string;
  is_member: boolean;
  items: TransactionItem[];
  metode_pembayaran: "QRIS" | "Tunai" | "Transfer" | "Debit";
}

interface PawCareContextValue extends PersistedState {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  isOffline: boolean;
  setIsOffline: (v: boolean) => void;
  pendingSyncCount: number;
  syncOfflineTransactions: () => number;
  isSlotTaken: (groomerId: string, tanggal: string, jam: string) => boolean;
  createBooking: (
    input: CreateBookingInput
  ) => { ok: boolean; error?: string; booking?: Booking };
  updateBookingStatus: (kode_booking: string, status: BookingStatus) => void;
  checkoutPOS: (
    input: CheckoutInput
  ) => { ok: boolean; error?: string; transaction?: Transaction };
  adjustStock: (kode_produk: string, delta: number, alasan?: string) => void;
  createPurchaseOrder: (
    kode_supplier: string,
    kode_produk: string,
    qty: number,
    harga_beli_satuan: number
  ) => void;
  receivePurchaseOrder: (kode_po: string) => void;
  addCustomerAndPet: (data: {
    nama: string;
    no_telepon: string;
    alamat: string;
    is_member: boolean;
    nama_hewan: string;
    jenis: "Kucing" | "Anjing" | "Lainnya";
    ras: string;
    usia: string;
    berat_kg: number;
    catatan_khusus: string;
  }) => void;
  addRiskItem: (risk: Omit<RiskItem, "kode">) => void;
  toggleRiskStatus: (kode: string) => void;
  resetDemoData: () => void;
}

const DEFAULT_STATE: PersistedState = {
  products: INITIAL_PRODUCTS,
  services: INITIAL_SERVICES,
  employees: INITIAL_EMPLOYEES,
  customers: INITIAL_CUSTOMERS,
  pets: INITIAL_PETS,
  bookings: INITIAL_BOOKINGS,
  transactions: INITIAL_TRANSACTIONS,
  suppliers: INITIAL_SUPPLIERS,
  purchaseOrders: INITIAL_POS_ORDERS,
  auditLogs: INITIAL_AUDIT_LOGS,
  risks: INITIAL_RISKS,
};

const PawCareContext = createContext<PawCareContextValue | null>(null);

export function PawCareProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [role, setRoleState] = useState<UserRole>("pemilik");
  const [activeTab, setActiveTabState] = useState<NavTab>("storefront");
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PersistedState>;
        setState({
          ...DEFAULT_STATE,
          ...parsed,
        });
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota error
    }
  }, [state, hydrated]);

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    const allowed = ROLE_PERMISSIONS[newRole];
    if (!allowed.includes(activeTab)) {
      setActiveTabState(allowed[0]);
    }
  };

  const setActiveTab = (tab: NavTab) => {
    const allowed = ROLE_PERMISSIONS[role];
    if (allowed.includes(tab)) {
      setActiveTabState(tab);
    }
  };

  const appendLog = (prev: AuditLog[], modul: string, aksi: string): AuditLog[] => {
    const actor = `${ROLE_META[role].userName} (${ROLE_META[role].label})`;
    return [
      {
        id: `AUD-${Date.now()}`,
        waktu_iso: new Date().toISOString(),
        aktor: actor,
        modul,
        aksi,
      },
      ...prev,
    ].slice(0, 60);
  };

  const isSlotTaken = (groomerId: string, tanggal: string, jam: string) => {
    return state.bookings.some(
      (b) =>
        b.kode_groomer === groomerId &&
        b.tanggal === tanggal &&
        b.jam === jam &&
        b.status !== "batal"
    );
  };

  const createBooking = (input: CreateBookingInput) => {
    if (!input.nama_pelanggan.trim() || !input.no_telepon.trim() || !input.nama_hewan.trim()) {
      return { ok: false, error: "Nama pelanggan, No. WhatsApp, dan nama hewan wajib diisi." };
    }

    const groomers = state.employees.filter((e) => e.jabatan === "Groomer" && e.status_aktif);
    let selectedGroomer = groomers.find((g) => g.kode_karyawan === input.kode_groomer);

    if (input.kode_groomer === "AUTO") {
      selectedGroomer = groomers.find(
        (g) => !isSlotTaken(g.kode_karyawan, input.tanggal, input.jam)
      );
      if (!selectedGroomer) {
        return {
          ok: false,
          error: `Semua groomer sudah penuh pada ${input.tanggal} pukul ${input.jam}. Silakan pilih jam lain.`,
        };
      }
    } else if (selectedGroomer) {
      if (isSlotTaken(selectedGroomer.kode_karyawan, input.tanggal, input.jam)) {
        return {
          ok: false,
          error: `Jadwal bentrok! ${selectedGroomer.nama} sudah terisi pada ${input.tanggal} pukul ${input.jam}.`,
        };
      }
    } else {
      return { ok: false, error: "Groomer tidak ditemukan." };
    }

    const service = state.services.find((s) => s.kode_layanan === input.kode_layanan);
    if (!service) {
      return { ok: false, error: "Layanan grooming tidak valid." };
    }

    const nextNum = String(state.bookings.length + 1).padStart(4, "0");
    const kodeBooking = `BG-2026-${nextNum}`;

    // Match existing customer or create new
    let customerId = input.kode_pelanggan;
    let newCustomers = [...state.customers];
    let newPets = [...state.pets];

    const existingCust = state.customers.find(
      (c) =>
        c.kode_pelanggan === input.kode_pelanggan ||
        c.no_telepon.replace(/\D/g, "") === input.no_telepon.replace(/\D/g, "")
    );

    if (existingCust) {
      customerId = existingCust.kode_pelanggan;
    } else {
      customerId = `PLG-${String(state.customers.length + 1).padStart(3, "0")}`;
      newCustomers = [
        {
          kode_pelanggan: customerId,
          nama: input.nama_pelanggan.trim(),
          no_telepon: input.no_telepon.trim(),
          alamat: "Area Pluit, Jakarta Utara",
          tanggal_daftar: TODAY_STR,
          total_poin: 0,
          is_member: false,
        },
        ...newCustomers,
      ];
    }

    const existingPet = newPets.find(
      (p) =>
        p.kode_pelanggan === customerId &&
        p.nama_hewan.toLowerCase() === input.nama_hewan.trim().toLowerCase()
    );
    const petId = existingPet
      ? existingPet.kode_hewan
      : `HWN-${String(newPets.length + 1).padStart(3, "0")}`;

    if (!existingPet) {
      newPets = [
        {
          kode_hewan: petId,
          kode_pelanggan: customerId,
          nama_hewan: input.nama_hewan.trim(),
          jenis: input.jenis_hewan,
          ras: input.ras?.trim() || "Campuran",
          usia: input.usia?.trim() || "-",
          berat_kg: input.berat_kg || 3.5,
          catatan_khusus: input.catatan_hewan.trim() || "Tidak ada catatan khusus.",
        },
        ...newPets,
      ];
    }

    const newBooking: Booking = {
      kode_booking: kodeBooking,
      kode_pelanggan: customerId,
      nama_pelanggan: input.nama_pelanggan.trim(),
      no_telepon: input.no_telepon.trim(),
      kode_hewan: petId,
      nama_hewan: input.nama_hewan.trim(),
      jenis_hewan: input.jenis_hewan,
      catatan_hewan: input.catatan_hewan.trim() || "Tidak ada catatan khusus.",
      kode_layanan: service.kode_layanan,
      nama_layanan: service.nama_layanan,
      harga_layanan: service.harga,
      durasi_menit: service.durasi_estimasi,
      kode_groomer: selectedGroomer.kode_karyawan,
      nama_groomer: selectedGroomer.nama,
      tanggal: input.tanggal,
      jam: input.jam,
      status: "booked",
      sudah_dibayar: false,
    };

    setState((prev) => ({
      ...prev,
      customers: newCustomers,
      pets: newPets,
      bookings: [newBooking, ...prev.bookings],
      auditLogs: appendLog(
        prev.auditLogs,
        "Booking",
        `Booking baru ${kodeBooking} (${newBooking.nama_hewan} - ${service.nama_layanan}) dengan ${selectedGroomer.nama} pukul ${input.jam}.`
      ),
    }));

    return { ok: true, booking: newBooking };
  };

  const updateBookingStatus = (kode_booking: string, status: BookingStatus) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.kode_booking === kode_booking ? { ...b, status } : b
      ),
      auditLogs: appendLog(
        prev.auditLogs,
        "Grooming",
        `Status booking ${kode_booking} diperbarui menjadi "${status.toUpperCase()}".`
      ),
    }));
  };

  const checkoutPOS = (input: CheckoutInput) => {
    if (input.items.length === 0) {
      return { ok: false, error: "Keranjang belanja masih kosong." };
    }

    // Validate stock for all product items
    for (const item of input.items) {
      if (item.tipe === "produk") {
        const prod = state.products.find((p) => p.kode_produk === item.kode);
        if (!prod) return { ok: false, error: `Produk ${item.nama} tidak ditemukan.` };
        if (item.qty <= 0) return { ok: false, error: "Jumlah item tidak boleh nol atau negatif." };
        if (prod.stok < item.qty) {
          return {
            ok: false,
            error: `Stok ${prod.nama_produk} tidak cukup (tersisa ${prod.stok} ${prod.satuan}).`,
          };
        }
      }
    }

    const subtotal = input.items.reduce((acc, it) => acc + it.subtotal, 0);
    const diskon_member = input.is_member ? Math.round(subtotal * 0.05) : 0;
    const total_bayar = subtotal - diskon_member;
    const poin_diperoleh = Math.floor(total_bayar / 10000);

    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
    const seq = String(143 + state.transactions.length).padStart(4, "0");
    const kodeTransaksi = `TRX-${ymd}-${seq}`;

    const newTrx: Transaction = {
      kode_transaksi: kodeTransaksi,
      tanggal_iso: now.toISOString(),
      kode_pelanggan: input.kode_pelanggan,
      nama_pelanggan: input.nama_pelanggan || "Pelanggan Umum",
      is_member: input.is_member,
      kode_kasir: role === "kasir" ? "KRY-02" : "KRY-01",
      nama_kasir: role === "kasir" ? "Rani Wijaya" : ROLE_META[role].userName,
      items: input.items,
      subtotal,
      diskon_member,
      total_bayar,
      metode_pembayaran: input.metode_pembayaran,
      poin_diperoleh,
      synced: !isOffline,
    };

    const paidBookingCodes = new Set(
      input.items.filter((i) => i.kode_booking).map((i) => i.kode_booking as string)
    );

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        const bought = input.items
          .filter((i) => i.tipe === "produk" && i.kode === p.kode_produk)
          .reduce((s, i) => s + i.qty, 0);
        return bought > 0 ? { ...p, stok: Math.max(0, p.stok - bought) } : p;
      }),
      customers: prev.customers.map((c) =>
        c.kode_pelanggan === input.kode_pelanggan
          ? { ...c, total_poin: c.total_poin + poin_diperoleh }
          : c
      ),
      bookings: prev.bookings.map((b) =>
        paidBookingCodes.has(b.kode_booking) ? { ...b, sudah_dibayar: true, status: "selesai" } : b
      ),
      transactions: [newTrx, ...prev.transactions],
      auditLogs: appendLog(
        prev.auditLogs,
        "POS",
        `Transaksi ${kodeTransaksi} (${input.metode_pembayaran}) total Rp ${total_bayar.toLocaleString("id-ID")}${isOffline ? " [Mode Offline - Antre Sync]" : ""}.`
      ),
    }));

    return { ok: true, transaction: newTrx };
  };

  const pendingSyncCount = state.transactions.filter((t) => !t.synced).length;

  const syncOfflineTransactions = () => {
    const count = state.transactions.filter((t) => !t.synced).length;
    if (count === 0) return 0;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) => ({ ...t, synced: true })),
      auditLogs: appendLog(
        prev.auditLogs,
        "Sinkronisasi",
        `Berhasil menyinkronkan ${count} transaksi mode offline ke Cloud Database.`
      ),
    }));
    setIsOffline(false);
    return count;
  };

  const adjustStock = (kode_produk: string, delta: number, alasan = "Penyesuaian Stok Opname") => {
    const prod = state.products.find((p) => p.kode_produk === kode_produk);
    if (!prod) return;
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.kode_produk === kode_produk ? { ...p, stok: Math.max(0, p.stok + delta) } : p
      ),
      auditLogs: appendLog(
        prev.auditLogs,
        "Inventaris",
        `${alasan}: ${prod.nama_produk} (${delta >= 0 ? `+${delta}` : delta} ${prod.satuan}).`
      ),
    }));
  };

  const createPurchaseOrder = (
    kode_supplier: string,
    kode_produk: string,
    qty: number,
    harga_beli_satuan: number
  ) => {
    const sup = state.suppliers.find((s) => s.kode_supplier === kode_supplier);
    const prod = state.products.find((p) => p.kode_produk === kode_produk);
    if (!sup || !prod || qty <= 0) return;

    const kode_po = `PO-2026-${String(13 + state.purchaseOrders.length).padStart(4, "0")}`;
    const po: PurchaseOrder = {
      kode_po,
      tanggal: TODAY_STR,
      kode_supplier: sup.kode_supplier,
      nama_supplier: sup.nama_supplier,
      kode_produk: prod.kode_produk,
      nama_produk: prod.nama_produk,
      qty,
      harga_beli_satuan,
      total_biaya: qty * harga_beli_satuan,
      status: "diproses",
    };

    setState((prev) => ({
      ...prev,
      purchaseOrders: [po, ...prev.purchaseOrders],
      auditLogs: appendLog(
        prev.auditLogs,
        "Procurement",
        `Membuat Purchase Order ${kode_po} ke ${sup.nama_supplier} (${qty} ${prod.satuan} ${prod.nama_produk}).`
      ),
    }));
  };

  const receivePurchaseOrder = (kode_po: string) => {
    const po = state.purchaseOrders.find((p) => p.kode_po === kode_po);
    if (!po || po.status === "diterima") return;

    setState((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map((p) =>
        p.kode_po === kode_po ? { ...p, status: "diterima" } : p
      ),
      products: prev.products.map((prod) =>
        prod.kode_produk === po.kode_produk ? { ...prod, stok: prod.stok + po.qty } : prod
      ),
      auditLogs: appendLog(
        prev.auditLogs,
        "Procurement",
        `Menerima barang ${kode_po}: stok ${po.nama_produk} bertambah +${po.qty}.`
      ),
    }));
  };

  const addCustomerAndPet: PawCareContextValue["addCustomerAndPet"] = (data) => {
    const custId = `PLG-${String(state.customers.length + 1).padStart(3, "0")}`;
    const petId = `HWN-${String(state.pets.length + 1).padStart(3, "0")}`;

    const newCustomer: Customer = {
      kode_pelanggan: custId,
      nama: data.nama.trim(),
      no_telepon: data.no_telepon.trim(),
      alamat: data.alamat.trim() || "Kawasan Pluit, Jakarta Utara",
      tanggal_daftar: TODAY_STR,
      total_poin: data.is_member ? 10 : 0,
      is_member: data.is_member,
    };

    const newPet: Pet = {
      kode_hewan: petId,
      kode_pelanggan: custId,
      nama_hewan: data.nama_hewan.trim(),
      jenis: data.jenis,
      ras: data.ras.trim() || "Campuran",
      usia: data.usia.trim() || "1 tahun",
      berat_kg: data.berat_kg || 3,
      catatan_khusus: data.catatan_khusus.trim() || "Tidak ada alergi.",
    };

    setState((prev) => ({
      ...prev,
      customers: [newCustomer, ...prev.customers],
      pets: [newPet, ...prev.pets],
      auditLogs: appendLog(
        prev.auditLogs,
        "CRM",
        `Mendaftarkan pelanggan ${newCustomer.nama} & hewan ${newPet.nama_hewan} (${newPet.jenis}).`
      ),
    }));
  };

  const addRiskItem = (risk: Omit<RiskItem, "kode">) => {
    const kode = `R-${String(state.risks.length + 1).padStart(2, "0")}`;
    setState((prev) => ({
      ...prev,
      risks: [{ ...risk, kode }, ...prev.risks],
      auditLogs: appendLog(prev.auditLogs, "MPTI Risk", `Menambahkan risiko baru ${kode}: ${risk.risiko}`),
    }));
  };

  const toggleRiskStatus = (kode: string) => {
    setState((prev) => ({
      ...prev,
      risks: prev.risks.map((r) => {
        if (r.kode !== kode) return r;
        const next: RiskItem["status"] =
          r.status === "Aktif" ? "Terkendali" : r.status === "Terkendali" ? "Selesai" : "Aktif";
        return { ...r, status: next };
      }),
    }));
  };

  const resetDemoData = () => {
    setState(DEFAULT_STATE);
    setIsOffline(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <PawCareContext.Provider
      value={{
        ...state,
        role,
        setRole,
        activeTab,
        setActiveTab,
        isOffline,
        setIsOffline,
        pendingSyncCount,
        syncOfflineTransactions,
        isSlotTaken,
        createBooking,
        updateBookingStatus,
        checkoutPOS,
        adjustStock,
        createPurchaseOrder,
        receivePurchaseOrder,
        addCustomerAndPet,
        addRiskItem,
        toggleRiskStatus,
        resetDemoData,
      }}
    >
      {children}
    </PawCareContext.Provider>
  );
}

export function usePawCare() {
  const ctx = useContext(PawCareContext);
  if (!ctx) throw new Error("usePawCare must be used inside PawCareProvider");
  return ctx;
}
