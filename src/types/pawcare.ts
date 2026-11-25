export type UserRole = "pelanggan" | "kasir" | "groomer" | "gudang" | "pemilik";

export type NavTab =
  | "storefront"
  | "pos"
  | "grooming"
  | "inventory"
  | "crm"
  | "dashboard"
  | "mpti";

export interface Customer {
  kode_pelanggan: string;
  nama: string;
  no_telepon: string;
  alamat: string;
  tanggal_daftar: string;
  total_poin: number;
  is_member: boolean;
}

export interface Pet {
  kode_hewan: string;
  kode_pelanggan: string;
  nama_hewan: string;
  jenis: "Kucing" | "Anjing" | "Lainnya";
  ras: string;
  usia: string;
  berat_kg: number;
  catatan_khusus: string;
}

export interface Product {
  kode_produk: string;
  nama_produk: string;
  kategori: "Pakan" | "Aksesoris" | "Obat & Vitamin" | "Perlengkapan";
  satuan: string;
  harga_jual: number;
  stok: number;
  stok_min: number;
  tanggal_kedaluwarsa?: string;
  kode_supplier: string;
}

export interface GroomingService {
  kode_layanan: string;
  nama_layanan: string;
  deskripsi: string;
  durasi_estimasi: number; // menit
  harga: number;
}

export interface Employee {
  kode_karyawan: string;
  nama: string;
  jabatan: "Pemilik" | "Kasir" | "Groomer" | "Gudang" | "Kebersihan";
  jadwal_shift: string;
  status_aktif: boolean;
  performa_skor: number; // 0-100
}

export type BookingStatus =
  | "booked"
  | "checkin"
  | "grooming"
  | "selesai"
  | "batal";

export interface Booking {
  kode_booking: string;
  kode_pelanggan: string;
  nama_pelanggan: string;
  no_telepon: string;
  kode_hewan: string;
  nama_hewan: string;
  jenis_hewan: "Kucing" | "Anjing" | "Lainnya";
  catatan_hewan: string;
  kode_layanan: string;
  nama_layanan: string;
  harga_layanan: number;
  durasi_menit: number;
  kode_groomer: string;
  nama_groomer: string;
  tanggal: string; // YYYY-MM-DD
  jam: string; // HH:mm
  status: BookingStatus;
  sudah_dibayar: boolean;
}

export interface TransactionItem {
  tipe: "produk" | "layanan";
  kode: string;
  nama: string;
  harga: number;
  qty: number;
  subtotal: number;
  kode_booking?: string;
}

export interface Transaction {
  kode_transaksi: string;
  tanggal_iso: string;
  kode_pelanggan?: string;
  nama_pelanggan: string;
  is_member: boolean;
  kode_kasir: string;
  nama_kasir: string;
  items: TransactionItem[];
  subtotal: number;
  diskon_member: number;
  total_bayar: number;
  metode_pembayaran: "QRIS" | "Tunai" | "Transfer" | "Debit";
  poin_diperoleh: number;
  synced: boolean;
}

export interface Supplier {
  kode_supplier: string;
  nama_supplier: string;
  kontak: string;
  kategori_produk: string;
  sla_tepat_waktu: number; // persen
  rating: number; // 1-5
}

export interface PurchaseOrder {
  kode_po: string;
  tanggal: string;
  kode_supplier: string;
  nama_supplier: string;
  kode_produk: string;
  nama_produk: string;
  qty: number;
  harga_beli_satuan: number;
  total_biaya: number;
  status: "diproses" | "diterima";
}

export interface AuditLog {
  id: string;
  waktu_iso: string;
  aktor: string;
  modul: string;
  aksi: string;
}

export interface RiskItem {
  kode: string;
  risiko: string;
  probabilitas: number; // 1-5
  dampak: number; // 1-5
  strategi: string;
  owner: string;
  status: "Aktif" | "Terkendali" | "Selesai";
}
