"use client";

import React, { useState } from "react";
import {
  AlertOctagon,
  Calculator,
  Grid3X3,
  MessageSquare,
  Plus,
  Users2,
} from "lucide-react";
import {
  EAP_GANTT_PHASES,
  RACI_MATRIX,
  STAKEHOLDER_GRID,
  VALUE_CHAIN_DATA,
  ZACHMAN_COLUMNS,
  ZACHMAN_ROWS,
} from "@/data/seed";
import { usePawCare } from "@/context/PawCareContext";
import { formatRupiah } from "@/lib/format";

type SubTab = "zachman" | "monev" | "sdm" | "risk" | "stakeholder";

export function MptiControlView() {
  const { employees, risks, addRiskItem, toggleRiskStatus } = usePawCare();
  const [subTab, setSubTab] = useState<SubTab>("zachman");

  // Zachman selected cell
  const [selectedCell, setSelectedCell] = useState<{
    rowIdx: number;
    colKey: (typeof ZACHMAN_COLUMNS)[number]["key"];
  }>({ rowIdx: 0, colKey: "what" });

  // Interactive Earned Value Analysis (Materi 8)
  const [pv, setPv] = useState(25000000);
  const [ev, setEv] = useState(23500000);
  const [ac, setAc] = useState(22000000);

  const cv = ev - ac;
  const sv = ev - pv;
  const cpi = ac > 0 ? ev / ac : 0;
  const spi = pv > 0 ? ev / pv : 0;

  // Risk form (Materi 11)
  const [newRiskText, setNewRiskText] = useState("");
  const [newP, setNewP] = useState(3);
  const [newI, setNewI] = useState(3);
  const [newStrategy, setNewStrategy] = useState("");
  const [newOwner, setNewOwner] = useState("Pemilik Usaha");

  const activeRow = ZACHMAN_ROWS[selectedCell.rowIdx];
  const activeCol = ZACHMAN_COLUMNS.find((c) => c.key === selectedCell.colKey)!;

  const handleAddRisk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiskText.trim()) return;
    addRiskItem({
      risiko: newRiskText.trim(),
      probabilitas: newP,
      dampak: newI,
      strategi: newStrategy.trim() || "Mitigate: Evaluasi & pantau berkala.",
      owner: newOwner,
      status: "Aktif",
    });
    setNewRiskText("");
    setNewStrategy("");
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-[#E7E2D8] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97736]">
            TIC02 — Manajemen Proyek TI • Universitas Bunda Mulia
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2420] mt-0.5">
            Pusat Arsitektur Enterprise (Zachman 6×6) &amp; Pengendalian Proyek
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Integrasi EAP PawCare Pluit dengan Zachman Framework serta Materi 8–13 (Monev/EVA,
            SDM/PHRM, Komunikasi, Risk Register, dan Stakeholder Grid).
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "zachman", label: "Zachman 6×6 & Value Chain", icon: Grid3X3 },
          { id: "monev", label: "Monev, Gantt & EVA (M8)", icon: Calculator },
          { id: "sdm", label: "SDM & RACI (M9)", icon: Users2 },
          { id: "risk", label: "Risk Register (M11)", icon: AlertOctagon },
          { id: "stakeholder", label: "Stakeholder & Kom. (M10/13)", icon: MessageSquare },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id as SubTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                active
                  ? "bg-[#1B4D3E] text-white shadow-xs"
                  : "bg-white border border-[#E7E2D8] text-slate-600 hover:border-[#1B4D3E]/40"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ZACHMAN 6x6 + VALUE CHAIN */}
      {subTab === "zachman" && (
        <div className="space-y-6">
          {/* Selected Cell Detail Inspector */}
          <div className="bg-[#142F27] text-white rounded-3xl p-5 sm:p-6 space-y-2 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-[#D97736] font-bold">
                Baris {activeRow.row}: {activeRow.perspektif} ({activeRow.aktor})
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 font-semibold">
                Kolom: {activeCol.label}
              </span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-emerald-50 pt-1">
              {activeRow.cells[selectedCell.colKey]}
            </p>
            <p className="text-[11px] text-emerald-200/70">
              Klik sel mana pun pada matriks 6×6 di bawah untuk memeriksa detail artefak Zachman
              PawCare Pluit.
            </p>
          </div>

          {/* 6x6 Interactive Matrix */}
          <div className="bg-white rounded-3xl border border-[#E7E2D8] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[920px]">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-[#E7E2D8]">
                    <th className="p-3 text-xs font-bold text-slate-700 w-40 border-r border-[#E7E2D8]">
                      Perspektif (Baris)
                    </th>
                    {ZACHMAN_COLUMNS.map((col) => (
                      <th
                        key={col.key}
                        className="p-3 text-xs font-bold text-[#1B4D3E] border-r last:border-r-0 border-[#E7E2D8]"
                      >
                        <div>{col.label}</div>
                        <div className="text-[10px] font-normal text-slate-500">{col.subtitle}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5DC]">
                  {ZACHMAN_ROWS.map((row, rowIdx) => (
                    <tr key={row.row}>
                      <td className="p-3 bg-[#FAF8F5]/70 border-r border-[#E7E2D8] align-top">
                        <div className="text-xs font-bold text-[#1C2420]">
                          {row.row}. {row.perspektif}
                        </div>
                        <div className="text-[10px] text-[#D97736] font-semibold mt-0.5">
                          {row.aktor}
                        </div>
                      </td>
                      {ZACHMAN_COLUMNS.map((col) => {
                        const isSelected =
                          selectedCell.rowIdx === rowIdx && selectedCell.colKey === col.key;
                        return (
                          <td
                            key={col.key}
                            onClick={() => setSelectedCell({ rowIdx, colKey: col.key })}
                            className={`p-2.5 align-top border-r last:border-r-0 border-[#EAE5DC] cursor-pointer transition text-[11px] leading-snug ${
                              isSelected
                                ? "bg-[#1B4D3E]/10 ring-2 ring-inset ring-[#1B4D3E] font-medium text-[#142F27]"
                                : "hover:bg-[#FAF8F5] text-slate-600"
                            }`}
                          >
                            <div className="line-clamp-3">{row.cells[col.key]}</div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Value Chain Porter */}
          <div className="bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#1C2420]">
                Analisis Rantai Nilai (Value Chain Porter — Bab 4)
              </h3>
              <p className="text-xs text-slate-500">
                Fondasi pemetaan Arsitektur Bisnis sebelum di-breakdown ke matriks Zachman.
              </p>
            </div>
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Aktivitas Pendukung (Support Activities)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {VALUE_CHAIN_DATA.support.map((s) => (
                  <div
                    key={s.nama}
                    className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E2D8] space-y-1"
                  >
                    <div className="font-bold text-xs text-[#1B4D3E]">{s.nama}</div>
                    <p className="text-[11px] text-slate-600 leading-snug">{s.deskripsi}</p>
                    <div className="text-[10px] font-semibold text-[#D97736] pt-1">
                      TI: {s.ti}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 pt-2">
                Aktivitas Utama (Primary Activities)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {VALUE_CHAIN_DATA.primary.map((p) => (
                  <div
                    key={p.nama}
                    className="p-3.5 rounded-2xl bg-[#1B4D3E]/5 border border-[#1B4D3E]/20 space-y-1"
                  >
                    <div className="font-bold text-xs text-[#142F27]">{p.nama}</div>
                    <p className="text-[11px] text-slate-600 leading-snug">{p.deskripsi}</p>
                    <div className="text-[10px] font-semibold text-[#1B4D3E] pt-1">
                      TI: {p.ti}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MONEV, GANTT & EVA (MATERI 8) */}
      {subTab === "monev" && (
        <div className="space-y-6">
          {/* Gantt Chart */}
          <div className="bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#1C2420]">
                Gantt Chart Roadmap Implementasi EAP (18 Minggu)
              </h3>
              <p className="text-xs text-slate-500">
                Sesuai Bab 9.1 Roadmap EAP &amp; Materi 8 (Monitoring &amp; Evaluasi Proyek).
              </p>
            </div>
            <div className="space-y-3">
              {EAP_GANTT_PHASES.map((p) => (
                <div key={p.fase} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1C2420]">{p.fase}</span>
                    <span className="text-slate-500">
                      Minggu {p.mingguMulai}–{p.mingguMulai + p.durasi - 1} •{" "}
                      <strong className="text-[#1B4D3E]">{p.progres}%</strong> ({p.status})
                    </span>
                  </div>
                  <div className="h-5 rounded-full bg-[#F2EFE9] relative overflow-hidden">
                    <div
                      style={{
                        marginLeft: `${((p.mingguMulai - 1) / 18) * 100}%`,
                        width: `${(p.durasi / 18) * 100}%`,
                      }}
                      className="h-full rounded-full bg-[#1B4D3E]/20 relative overflow-hidden"
                    >
                      <div
                        style={{ width: `${p.progres}%` }}
                        className="h-full bg-[#1B4D3E] rounded-full"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Earned Value Analysis (EVA) */}
          <div className="bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#1C2420]">
                Kalkulator Earned Value Analysis (EVA — Materi 8)
              </h3>
              <p className="text-xs text-slate-500">
                Ubah nilai PV, EV, dan AC untuk menguji status efisiensi biaya (CPI) dan jadwal
                (SPI) proyek PawCare Pluit.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Planned Value (PV)
                </label>
                <input
                  type="number"
                  step={500000}
                  value={pv}
                  onChange={(e) => setPv(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Earned Value (EV)
                </label>
                <input
                  type="number"
                  step={500000}
                  value={ev}
                  onChange={(e) => setEv(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Actual Cost (AC)
                </label>
                <input
                  type="number"
                  step={500000}
                  value={ac}
                  onChange={(e) => setAc(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E2D8]">
                <div className="text-[11px] text-slate-500">Cost Variance (EV - AC)</div>
                <div
                  className={`text-base font-extrabold mt-1 ${
                    cv >= 0 ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  {formatRupiah(cv)}
                </div>
                <div className="text-[10px] text-slate-500">
                  {cv >= 0 ? "Hemat biaya (Under Budget)" : "Over Budget"}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E2D8]">
                <div className="text-[11px] text-slate-500">Schedule Variance (EV - PV)</div>
                <div
                  className={`text-base font-extrabold mt-1 ${
                    sv >= 0 ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {formatRupiah(sv)}
                </div>
                <div className="text-[10px] text-slate-500">
                  {sv >= 0 ? "Tepat/Lebih Cepat" : "Sedikit Tertinggal"}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E2D8]">
                <div className="text-[11px] text-slate-500">CPI (EV / AC)</div>
                <div className="text-base font-extrabold text-[#1B4D3E] mt-1">
                  {cpi.toFixed(2)}
                </div>
                <div className="text-[10px] text-slate-500">
                  {cpi >= 1 ? "Efisien (>= 1.0)" : "Perlu Kontrol Biaya"}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E2D8]">
                <div className="text-[11px] text-slate-500">SPI (EV / PV)</div>
                <div className="text-base font-extrabold text-[#D97736] mt-1">
                  {spi.toFixed(2)}
                </div>
                <div className="text-[10px] text-slate-500">
                  {spi >= 1 ? "Sesuai Jadwal" : "Perlu Akselerasi"}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SDM & RACI (MATERI 9) */}
      {subTab === "sdm" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employees.map((e) => (
              <div
                key={e.kode_karyawan}
                className="bg-white rounded-2xl border border-[#E7E2D8] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400">{e.kode_karyawan}</span>
                    <h4 className="font-bold text-sm text-[#1C2420]">{e.nama}</h4>
                    <span className="inline-block text-[11px] font-semibold text-[#1B4D3E] bg-[#1B4D3E]/10 px-2 py-0.5 rounded-md mt-1">
                      {e.jabatan}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-[#D97736]">{e.performa_skor}%</div>
                    <div className="text-[10px] text-slate-400">Kinerja</div>
                  </div>
                </div>
                <div className="text-xs text-slate-600 pt-2 border-t border-[#F0ECE4]">
                  Shift: <strong>{e.jadwal_shift}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-3 overflow-x-auto">
            <h3 className="font-bold text-base text-[#1C2420]">
              RACI Matrix Operasional (Kolom WHO Zachman &amp; PHRM Materi 9)
            </h3>
            <table className="w-full text-left text-xs min-w-[600px]">
              <thead className="bg-[#FAF8F5] border-b border-[#E7E2D8]">
                <tr>
                  <th className="p-3">Aktivitas Utama</th>
                  <th className="p-3 text-center">Pemilik</th>
                  <th className="p-3 text-center">Kasir / CS</th>
                  <th className="p-3 text-center">Groomer</th>
                  <th className="p-3 text-center">Gudang</th>
                  <th className="p-3 text-center">Pelanggan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE4]">
                {RACI_MATRIX.map((r) => (
                  <tr key={r.aktivitas}>
                    <td className="p-3 font-semibold text-[#1C2420]">{r.aktivitas}</td>
                    {[r.pemilik, r.kasir, r.groomer, r.gudang, r.pelanggan].map((val, idx) => (
                      <td key={idx} className="p-3 text-center font-mono font-bold text-[#1B4D3E]">
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[11px] text-slate-500">
              R = Responsible • A = Accountable • C = Consulted • I = Informed
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: RISK REGISTER (MATERI 11) */}
      {subTab === "risk" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E7E2D8] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[760px]">
                <thead className="bg-[#FAF8F5] border-b border-[#E7E2D8] text-slate-600">
                  <tr>
                    <th className="p-3.5">Kode</th>
                    <th className="p-3.5">Risiko Proyek</th>
                    <th className="p-3.5 text-center">P × I</th>
                    <th className="p-3.5">Kategori</th>
                    <th className="p-3.5">Strategi Mitigasi</th>
                    <th className="p-3.5">Owner</th>
                    <th className="p-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE4]">
                  {risks.map((r) => {
                    const score = r.probabilitas * r.dampak;
                    const level = score >= 10 ? "High" : score >= 6 ? "Medium" : "Low";
                    return (
                      <tr key={r.kode} className="hover:bg-[#FAF8F5]/60">
                        <td className="p-3.5 font-mono font-bold text-[#1B4D3E]">{r.kode}</td>
                        <td className="p-3.5 font-semibold text-[#1C2420]">{r.risiko}</td>
                        <td className="p-3.5 text-center font-mono font-bold">
                          {r.probabilitas}×{r.dampak} = {score}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              level === "High"
                                ? "bg-red-100 text-red-800"
                                : level === "Medium"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {level}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-600 max-w-xs">{r.strategi}</td>
                        <td className="p-3.5 text-slate-700">{r.owner}</td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => toggleRiskStatus(r.kode)}
                            className="px-2.5 py-1 rounded-lg border border-[#DCD6CA] text-[11px] font-semibold hover:bg-slate-50"
                          >
                            {r.status}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Risk Form */}
          <form
            onSubmit={handleAddRisk}
            className="bg-white rounded-3xl border border-[#E7E2D8] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Tambah Risiko Baru
              </label>
              <input
                value={newRiskText}
                onChange={(e) => setNewRiskText(e.target.value)}
                placeholder="Deskripsi risiko..."
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-xs sm:text-sm"
              />
            </div>
            <div className="md:col-span-2 grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">P (1–5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={newP}
                  onChange={(e) => setNewP(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DCD6CA] px-2.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">I (1–5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={newI}
                  onChange={(e) => setNewI(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DCD6CA] px-2.5 py-2 text-sm"
                />
              </div>
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Strategi Mitigasi
              </label>
              <input
                value={newStrategy}
                onChange={(e) => setNewStrategy(e.target.value)}
                placeholder="Rencana mitigasi..."
                className="w-full rounded-xl border border-[#DCD6CA] px-3 py-2 text-xs sm:text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1B4D3E] text-white text-xs font-semibold flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Simpan Risiko
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: STAKEHOLDER & KOMUNIKASI (MATERI 10 & 13) */}
      {subTab === "stakeholder" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STAKEHOLDER_GRID.map((q) => (
            <div
              key={q.kuadran}
              className="bg-white rounded-3xl border border-[#E7E2D8] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-[#1C2420]">{q.kuadran}</h3>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F2EFE9] text-slate-700">
                  {q.sub}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {q.pihak.map((p) => (
                  <span
                    key={p}
                    className="text-xs font-semibold px-3 py-1 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E]"
                  >
                    {p}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-[#F0ECE4]">
                <strong>Strategi Engagement:</strong> {q.strategi}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
