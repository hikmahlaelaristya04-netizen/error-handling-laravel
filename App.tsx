import React, { useCallback, useEffect, useState } from "react";
import { LayoutDashboard, FileText, PlusCircle, Layers, Settings, Bell, CircleHelp, LogOut, ChevronRight, ArrowLeft, Search, Home, Save, TriangleAlert, CheckCircle2, X, Menu } from "lucide-react";
import img1 from "container:///mnt/data/src/assets/1f01b69bcd000f28-img-u7536352175084427950-1.jpg";
import img2 from "container:///mnt/data/src/assets/b97408af72cdd807-img-u7536352175084427950-2.jpg";
import img3 from "container:///mnt/data/src/assets/df831d73835b6801-img-u7536352175084427950-3.jpg";
import img4 from "container:///mnt/data/src/assets/93e339a2af0eac8e-img-u7536352175084427950-4.jpg";
import img5 from "container:///mnt/data/src/assets/ee19aa8db959a294-img-u7536352175084427950-5.jpg";
import img6 from "container:///mnt/data/src/assets/e0e832695c6b45c3-img-u7536352175084427950-6.jpg";
import img7 from "container:///mnt/data/src/assets/2fcbc5bc438b670a-img-u7536352175084427950-7.jpg";
import img8 from "container:///mnt/data/src/assets/d42d5051177e834d-img-u7536352175084427950-8.jpg";
import img9 from "container:///mnt/data/src/assets/4b33751b94747cf5-img-u7536352175084427950-9.jpg";
import img10 from "container:///mnt/data/src/assets/43762fe393277710-img-u7536352175084427950-10.jpg";

type Page = "dashboard" | "laporan" | "buat" | "kategori" | "kategori-login" | "kategori-form" | "kategori-transaksi" | "kategori-tampilan" | "kategori-laporan" | "kategori-lainnya" | "pengaturan" | "notfound";

type SavedReport = { id: string; value: any; created_at?: string };

const CATEGORIES = [
  { key: "kategori-login", name: "Login", total: 34, today: 5, desc: "Masalah masuk & autentikasi", color: "#2563eb", icon: "L" },
  { key: "kategori-form", name: "Form", total: 18, today: 2, desc: "Validasi & pengiriman formulir", color: "#7c3aed", icon: "F" },
  { key: "kategori-transaksi", name: "Transaksi", total: 22, today: 7, desc: "Pembayaran & proses transaksi", color: "#f59e0b", icon: "T" },
  { key: "kategori-tampilan", name: "Tampilan", total: 9, today: 1, desc: "Layout & antarmuka", color: "#0891b2", icon: "T" },
  { key: "kategori-laporan", name: "Laporan", total: 12, today: 3, desc: "Ekspor & isi laporan", color: "#16a34a", icon: "L" },
  { key: "kategori-lainnya", name: "Lainnya", total: 7, today: 1, desc: "Error di luar kategori utama", color: "#667085", icon: "•" },
] as const;

const TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  laporan: "Laporan",
  buat: "Buat Laporan",
  kategori: "Kategori Error",
  "kategori-login": "Kategori Error — Login",
  "kategori-form": "Kategori Error — Form",
  "kategori-transaksi": "Kategori Error — Transaksi",
  "kategori-tampilan": "Kategori Error — Tampilan",
  "kategori-laporan": "Kategori Error — Laporan",
  "kategori-lainnya": "Kategori Error — Lainnya",
  pengaturan: "Pengaturan",
  notfound: "404 — Halaman Tidak Ditemukan",
};

const BREADCRUMBS: Record<Page, string> = {
  dashboard: "Beranda / Dashboard",
  laporan: "Beranda / Laporan",
  buat: "Beranda / Buat Laporan",
  kategori: "Beranda / Kategori Error",
  "kategori-login": "Beranda / Kategori Error / Login",
  "kategori-form": "Beranda / Kategori Error / Form",
  "kategori-transaksi": "Beranda / Kategori Error / Transaksi",
  "kategori-tampilan": "Beranda / Kategori Error / Tampilan",
  "kategori-laporan": "Beranda / Kategori Error / Laporan",
  "kategori-lainnya": "Beranda / Kategori Error / Lainnya",
  pengaturan: "Beranda / Pengaturan",
  notfound: "Beranda / 404",
};

async function api(action: string, args: any) {
  const res = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || `Gagal memuat (${res.status})`);
  return json.data;
}

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showBell, setShowBell] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Buat Laporan form
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState("API / Backend");
  const [prioritas, setPrioritas] = useState("Tinggi");
  const [cerita, setCerita] = useState("");
  const [langkah, setLangkah] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ saved: number; remaining: number; error: string | null; reloadError: string | null } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const reloadRecords = useCallback(async () => {
    const data = await api("records.list", { collection: "laporan_error" });
    const list = (data?.records || []) as SavedReport[];
    setReports(list);
    return list;
  }, []);

  useEffect(() => {
    reloadRecords().catch((e) => setLoadError(e instanceof Error ? e.message : String(e)));
  }, [reloadRecords]);

  const navigate = (p: Page) => {
    setPage(p);
    setMobileMenu(false);
    setShowBell(false);
    setShowHelp(false);
    setShowLogout(false);
    window.scrollTo({ top: 0 });
  };

  const createRow = async (row: any) => {
    const key = `laporan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await api("records.create", { collection: "laporan_error", value: row, idempotency_key: key });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim() || !cerita.trim()) {
      setResult({ saved: 0, remaining: 1, error: "Lengkapi Judul Error dan Ceritakan Errornya sebelum mengirim.", reloadError: null });
      return;
    }
    const rows = [{ judul: judul.trim(), kategori, prioritas, cerita: cerita.trim(), langkah: langkah.trim(), status: "Baru", createdLabel: "Baru saja" }];
    setBusy(true);
    let saved = 0;
    let error: string | null = null;
    try {
      for (const row of rows) { await createRow(row); saved += 1; }
    } catch (err) { error = err instanceof Error ? err.message : String(err); }
    let reloadError: string | null = null;
    try { await reloadRecords(); } catch (err) { reloadError = err instanceof Error ? err.message : String(err); }
    setResult({ saved, remaining: rows.length - saved, error, reloadError });
    setBusy(false);
    if (!error && saved === 1) {
      setJudul(""); setCerita(""); setLangkah(""); setKategori("API / Backend"); setPrioritas("Tinggi");
    }
  };

  const activeMain = page.startsWith("kategori") ? "kategori" : page === "notfound" ? "dashboard" : page;
  const isDetail = page.startsWith("kategori-");

  const menu = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "laporan", label: "Laporan", icon: FileText },
    { key: "buat", label: "Buat Laporan", icon: PlusCircle },
    { key: "kategori", label: "Kategori Error", icon: Layers },
    { key: "pengaturan", label: "Pengaturan", icon: Settings },
  ] as const;

  const filteredReports = reports.filter((r) => {
    const v = r.value || {};
    const hay = `${v.judul || ""} ${v.kategori || ""} ${v.prioritas || ""}`.toLowerCase();
    return hay.includes(search.toLowerCase());
  });

  const detailMeta: Record<string, { img: string; name: string; total: number; today: number; rows: { title: string; prior: string; status: string }[] }> = {
    "kategori-login": { img: img5, name: "Login", total: 34, today: 5, rows: [
      { title: "Gagal login", prior: "TINGGI", status: "Baru" },
      { title: "Lupa password tidak terkirim", prior: "SEDANG", status: "Baru" },
      { title: "Sesi berakhir tiba-tiba", prior: "SEDANG", status: "Diproses" },
      { title: "OTP tidak muncul", prior: "TINGGI", status: "Baru" },
      { title: "Akun terkunci setelah 3x salah", prior: "RENDAH", status: "Selesai" },
    ]},
    "kategori-form": { img: img6, name: "Form", total: 18, today: 2, rows: [
      { title: "Form tidak tersimpan", prior: "TINGGI", status: "Baru" },
      { title: "Validasi email tidak jalan", prior: "SEDANG", status: "Baru" },
    ]},
    "kategori-transaksi": { img: img4, name: "Transaksi", total: 22, today: 7, rows: [
      { title: "Pembayaran gagal", prior: "TINGGI", status: "Baru" },
      { title: "Nominal tidak sesuai", prior: "TINGGI", status: "Baru" },
      { title: "Transaksi ganda", prior: "TINGGI", status: "Diproses" },
      { title: "Struk tidak muncul", prior: "SEDANG", status: "Baru" },
      { title: "Saldo tidak terpotong", prior: "TINGGI", status: "Baru" },
      { title: "Callback terlambat", prior: "SEDANG", status: "Diproses" },
      { title: "Riwayat transaksi kosong", prior: "RENDAH", status: "Selesai" },
    ]},
    "kategori-tampilan": { img: img1, name: "Tampilan", total: 9, today: 1, rows: [
      { title: "Tombol tertutup di layar kecil", prior: "SEDANG", status: "Baru" },
    ]},
    "kategori-laporan": { img: img7, name: "Laporan", total: 12, today: 3, rows: [
      { title: "Ekspor PDF kosong", prior: "TINGGI", status: "Baru" },
      { title: "Filter tanggal tidak jalan", prior: "SEDANG", status: "Baru" },
      { title: "Total laporan salah", prior: "TINGGI", status: "Diproses" },
    ]},
  };

  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100dvh", background: "var(--surface)" }}>
      <div className="flex min-h-[calc(100dvh-var(--safe-area-inset-top))] flex-col lg:flex-row">
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden w-[272px] shrink-0 flex-col bg-[var(--navy)] text-white lg:flex" aria-label="Menu utama">
          <div className="flex items-center gap-3 px-5 pb-5 pt-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--red)] text-2xl font-extrabold">L</div>
            <div><div className="text-[17px] font-bold leading-tight">Laravel Panel</div><div className="text-xs text-white/60">v2.1.0</div></div>
          </div>
          <div className="px-5 pb-2 text-[11px] font-bold tracking-[0.14em] text-white/45">MENU UTAMA</div>
          <nav className="flex flex-col gap-1 px-3">
            {menu.map((m) => {
              const Icon = m.icon; const active = activeMain === m.key;
              return <button key={m.key} onClick={() => navigate(m.key as Page)} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-[14px] font-semibold ${active ? "bg-[var(--red)] text-white" : "text-white/75 hover:bg-white/10 hover:text-white"}`}><Icon size={19} /> {m.label} {m.key === "laporan" && reports.length > 0 && <span className="ml-auto rounded-full bg-white/20 px-2 py-0.5 text-xs">{reports.length}</span>}</button>;
            })}
            <button onClick={() => navigate("notfound")} className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-[14px] font-semibold text-white/50 hover:bg-white/10 hover:text-white"><TriangleAlert size={19} /> Halaman 404 <span className="ml-auto text-[11px]">Demo</span></button>
          </nav>
          <div className="mt-auto p-4">
            <div className="rounded-2xl bg-white/10 p-3">
              <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--red)] font-bold">A</div><div className="min-w-0"><div className="truncate text-sm font-bold">Admin</div><div className="truncate text-xs text-white/60 [overflow-wrap:anywhere]">Super admin@contoh.com</div></div></div>
              <button onClick={() => setShowLogout(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2.5 text-sm font-semibold hover:bg-white/20"><LogOut size={16} /> Keluar</button>
              {showLogout && !loggedOut && <div className="mt-3 rounded-lg bg-white p-3 text-[var(--ink)]"><p className="text-sm font-semibold">Keluar dari panel?</p><p className="mt-1 text-xs text-[var(--muted)]">Sesi demo akan diakhiri.</p><div className="mt-3 flex gap-2"><button onClick={() => setShowLogout(false)} className="flex-1 rounded-lg border px-2 py-2 text-sm font-semibold">Batal</button><button onClick={() => { setLoggedOut(true); setShowLogout(false); }} className="flex-1 rounded-lg bg-[var(--red)] px-2 py-2 text-sm font-semibold text-white">Ya, Keluar</button></div></div>}
              {loggedOut && <div className="mt-3 rounded-lg bg-white p-3 text-[var(--ink)]"><p className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 size={16} className="text-green-600" /> Anda keluar dari demo.</p><button onClick={() => { setLoggedOut(false); navigate("dashboard"); }} className="mt-2 w-full rounded-lg bg-[var(--navy)] py-2 text-sm font-semibold text-white">Masuk Lagi ke Dashboard</button></div>}
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* MOBILE TOP MENU */}
          <div className="sticky top-[var(--safe-area-inset-top)] z-30 bg-[var(--navy)] text-white lg:hidden" data-safe-area-sticky-top>
            <div className="flex items-center gap-2 px-4 py-3">
              <button onClick={() => setMobileMenu(!mobileMenu)} aria-label="Buka atau tutup menu" className="rounded-lg bg-white/10 p-2"><Menu size={20} /></button>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--red)] text-lg font-extrabold">L</div>
              <div><div className="text-sm font-bold leading-none">Laravel Panel</div><div className="text-[11px] text-white/60">v2.1.0</div></div>
              <button onClick={() => setShowBell(!showBell)} aria-label="Notifikasi" className="relative ml-auto rounded-lg bg-white/10 p-2"><Bell size={18} /><span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--red)] text-[9px] font-bold">3</span></button>
            </div>
            {(mobileMenu || true) && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3">
                {menu.map((m) => { const Icon = m.icon; const active = activeMain === m.key; return <button key={m.key} onClick={() => navigate(m.key as Page)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold ${active ? "bg-[var(--red)] text-white" : "bg-white/10 text-white/80"}`}><Icon size={16} />{m.label}</button>; })}
                <button onClick={() => navigate("notfound")} className="shrink-0 rounded-full bg-white/10 px-4 py-2 text-[13px] font-semibold text-white/80">404</button>
              </div>
            )}
          </div>

          {/* TOP BAR DESKTOP */}
          <header className="sticky top-[var(--safe-area-inset-top)] z-30 hidden border-b border-[var(--line)] bg-white/95 backdrop-blur lg:block" data-safe-area-sticky-top>
            <div className="flex items-center gap-4 px-6 py-4 lg:px-8">
              <div><h1 className="text-[22px] font-extrabold leading-tight">{TITLES[page]}</h1><p className="flex items-center gap-1 text-[13px] text-[var(--muted)]"><Home size={13} /> {BREADCRUMBS[page]}</p></div>
              <div className="ml-auto flex items-center gap-2">
                <label className="hidden items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 xl:flex"><Search size={16} className="text-[var(--muted)]" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari laporan tersimpan…" className="w-44 bg-transparent text-sm outline-none" /></label>
                <button onClick={() => { setShowBell(!showBell); setShowHelp(false); }} aria-label="Notifikasi" className="relative rounded-full border border-[var(--line)] p-2.5 hover:bg-[var(--surface)]"><Bell size={19} /><span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--red)] text-[10px] font-bold text-white">3</span></button>
                <button onClick={() => { setShowHelp(!showHelp); setShowBell(false); }} aria-label="Bantuan" className="rounded-full border border-[var(--line)] p-2.5 hover:bg-[var(--surface)]"><CircleHelp size={19} /></button>
                <div className="flex items-center gap-2 rounded-full border border-[var(--line)] py-1.5 pl-1.5 pr-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--red)] text-sm font-bold text-white">A</span><span className="hidden text-sm font-bold md:block">Admin</span></div>
              </div>
            </div>
            {showBell && <div className="border-t border-[var(--line)] bg-white px-6 py-4 lg:px-8"><p className="text-sm font-bold">Notifikasi</p><ul className="mt-2 space-y-2 text-sm text-[var(--muted)]"><li>• 5 error Login baru hari ini.</li><li>• 7 error Transaksi perlu ditinjau.</li><li>• Laporan “Pembayaran gagal” masih Baru.</li></ul><button onClick={() => { setShowBell(false); navigate("laporan"); }} className="mt-3 text-sm font-bold text-[var(--red)]">Lihat semua laporan →</button></div>}
            {showHelp && <div className="border-t border-[var(--line)] bg-white px-6 py-4 lg:px-8"><p className="text-sm font-bold">Bantuan cepat</p><p className="mt-1 text-sm text-[var(--muted)]">Klik kartu kategori untuk membuka detailnya. Gunakan Buat Laporan untuk menyimpan laporan baru, lalu lihat hasilnya di menu Laporan.</p><button onClick={() => setShowHelp(false)} className="mt-2 rounded-lg border px-3 py-1.5 text-sm font-semibold">Tutup</button></div>}
          </header>

          {/* MOBILE BELL PANEL */}
          {showBell && <div className="mx-4 mt-3 rounded-2xl border border-[var(--line)] bg-white p-4 lg:hidden"><p className="text-sm font-bold">Notifikasi — 3 baru</p><p className="mt-1 text-sm text-[var(--muted)]">5 error Login hari ini • 7 error Transaksi perlu ditinjau.</p><button onClick={() => { setShowBell(false); navigate("laporan"); }} className="mt-3 text-sm font-bold text-[var(--red)]">Lihat Laporan →</button></div>}

          <main className="mx-auto w-full max-w-[1180px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
            <div className="mb-4 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">i</span><p><strong>Demo interaktif</strong> — klik menu di kiri untuk pindah halaman.</p></div>
            {page === "dashboard" && (
              <section>
                <div className="mb-4 grid grid-cols-3 gap-3 sm:gap-4">
                  <div className="rounded-2xl bg-white p-3 shadow-sm sm:p-5"><p className="text-[11px] font-bold tracking-wide text-[var(--muted)] sm:text-xs">BARU</p><p className="text-[26px] font-extrabold leading-none sm:text-4xl">12</p></div>
                  <div className="rounded-2xl bg-white p-3 shadow-sm sm:p-5"><p className="text-[11px] font-bold tracking-wide text-[var(--muted)] sm:text-xs">SELESAI</p><p className="text-[26px] font-extrabold leading-none text-green-600 sm:text-4xl">48</p></div>
                  <div className="rounded-2xl bg-white p-3 shadow-sm sm:p-5"><p className="text-[11px] font-bold tracking-wide text-[var(--muted)] sm:text-xs">TOTAL</p><p className="text-[26px] font-extrabold leading-none sm:text-4xl">60</p></div>
                </div>
                <h2 className="mb-3 text-base font-bold sm:text-lg">Laporan Error Terbaru</h2>
                <img src={img2} alt="Dashboard — Baru 12, Selesai 48, Total 60, Laporan Error Terbaru" className="screenshot" />
                <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => navigate("buat")} className="rounded-full bg-[var(--red)] px-4 py-2.5 text-sm font-bold text-white">+ Buat Laporan</button><button onClick={() => navigate("laporan")} className="rounded-full border bg-white px-4 py-2.5 text-sm font-bold">Lihat Semua Laporan</button><button onClick={() => navigate("kategori")} className="rounded-full border bg-white px-4 py-2.5 text-sm font-bold">Lihat Kategori Error</button></div>
              </section>
            )}

            {page === "laporan" && (
              <section>
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center"><h2 className="text-lg font-bold">Daftar Laporan Error</h2><label className="flex flex-1 items-center gap-2 rounded-full border bg-white px-3 py-2 sm:max-w-xs"><Search size={16} className="text-[var(--muted)]" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari laporan tersimpan…" className="w-full bg-transparent text-sm outline-none" /></label><button onClick={() => navigate("buat")} className="rounded-full bg-[var(--red)] px-4 py-2.5 text-sm font-bold text-white">+ Buat Laporan</button></div>
                <img src={img2} alt="Laporan — tabel Laporan Error Terbaru" className="screenshot" />
                <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3"><h3 className="font-bold">Laporan yang tersimpan</h3><span className="rounded-full bg-[var(--surface)] px-3 py-1 text-xs font-bold">{filteredReports.length} laporan</span></div>
                  {loadError && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Data tersimpan belum bisa dimuat: {loadError}</p>}
                  {filteredReports.length === 0 && !loadError && <p className="mt-3 text-sm text-[var(--muted)]">Belum ada laporan tersimpan. Buat laporan pertama dari menu Buat Laporan.</p>}
                  <ul className="mt-3 divide-y divide-[var(--line)]">
                    {filteredReports.map((r) => { const v = r.value || {}; return <li key={r.id} className="py-3"><p className="font-bold [overflow-wrap:anywhere]">{v.judul || "Laporan tanpa judul"}</p><p className="mt-1 text-sm text-[var(--muted)] [overflow-wrap:anywhere]">{v.kategori || "—"} • Prioritas {v.prioritas || "—"} • {v.status || "Baru"}</p>{v.cerita && <p className="mt-1 text-sm [overflow-wrap:anywhere]">{v.cerita}</p>}</li>; })}
                  </ul>
                </div>
              </section>
            )}

            {page === "buat" && (
              <section className="grid items-start gap-5 lg:grid-cols-[1.1fr_0.9fr]">
                <form onSubmit={handleSubmit} className="rounded-2xl border border-[var(--line)] bg-white p-4 shadow-sm sm:p-6">
                  <h2 className="text-lg font-bold">Form Buat Laporan</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">Laporan tersimpan dan muncul di menu Laporan.</p>
                  <label className="mt-5 block"><span className="mb-1.5 block text-sm font-bold">Judul Error</span><input required value={judul} onChange={(e) => setJudul(e.target.value)} placeholder="Contoh: Gagal login setelah update" className="w-full rounded-xl border border-[var(--line)] px-3 py-3 text-sm outline-none focus:border-[var(--red)]" /></label>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="block"><span className="mb-1.5 block text-sm font-bold">Kategori</span><select value={kategori} onChange={(e) => setKategori(e.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-white px-3 py-3 text-sm outline-none"><option>API / Backend</option><option>Login</option><option>Form</option><option>Transaksi</option><option>Tampilan</option><option>Laporan</option><option>Lainnya</option></select></label>
                    <label className="block"><span className="mb-1.5 block text-sm font-bold">Prioritas</span><select value={prioritas} onChange={(e) => setPrioritas(e.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-white px-3 py-3 text-sm outline-none"><option>Tinggi</option><option>Sedang</option><option>Rendah</option></select></label>
                  </div>
                  <label className="mt-4 block"><span className="mb-1.5 block text-sm font-bold">Ceritakan Errornya</span><textarea required rows={4} value={cerita} onChange={(e) => setCerita(e.target.value)} placeholder="Apa yang terjadi? Kapan mulai muncul?" className="w-full rounded-xl border border-[var(--line)] px-3 py-3 text-sm outline-none focus:border-[var(--red)]" /></label>
                  <label className="mt-4 block"><span className="mb-1.5 block text-sm font-bold">Langkah Mengulang Error</span><textarea rows={3} value={langkah} onChange={(e) => setLangkah(e.target.value)} placeholder="1. Buka halaman… 2. Klik… 3. Error muncul…" className="w-full rounded-xl border border-[var(--line)] px-3 py-3 text-sm outline-none focus:border-[var(--red)]" /></label>
                  <div className="mt-4 rounded-xl bg-[var(--surface)] p-3 text-sm text-[var(--muted)]">Upload screenshot belum tersedia — foto uploads are not available yet.</div>
                  {result && <div className={`mt-4 rounded-xl p-3 text-sm ${result.error ? "bg-red-50 text-red-800" : "bg-green-50 text-green-800"}`}>{result.error ? <>Gagal menyimpan: {result.error} • Tersimpan: {result.saved} • Sisa: {result.remaining}</> : <>Laporan tersimpan: {result.saved}. Sisa: {result.remaining}.</>}{result.reloadError && <div>Data belum dimuat ulang: {result.reloadError}</div>}</div>}
                  <div className="mt-5 flex flex-wrap gap-2"><button type="submit" disabled={busy} className="flex items-center gap-2 rounded-full bg-[var(--red)] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"><Save size={16} /> {busy ? "Mengirim…" : "Kirim Laporan"}</button><button type="button" onClick={() => navigate("laporan")} className="rounded-full border px-5 py-3 text-sm font-bold">Lihat Laporan Tersimpan</button></div>
                </form>
                <div><p className="mb-2 text-sm font-bold text-[var(--muted)]">Tampilan referensi</p><img src={img9} alt="Buat Laporan — formulir Judul Error, Kategori API/Backend, Prioritas Tinggi" className="screenshot" /><button onClick={() => setPreviewOpen(true)} className="mt-3 w-full rounded-full border bg-white py-2.5 text-sm font-bold">Perbesar Referensi</button></div>
              </section>
            )}

            {page === "kategori" && (
              <section>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-bold">Semua Kategori</h2><p className="text-sm text-[var(--muted)]">Klik kartu untuk membuka detail kategori.</p></div><div className="rounded-2xl bg-[var(--navy)] px-4 py-3 text-white"><span className="text-xs text-white/60">TOTAL ERROR</span><p className="text-2xl font-extrabold leading-none">102</p></div></div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {CATEGORIES.map((c) => (
                    <button key={c.key} onClick={() => navigate(c.key as Page)} className="group rounded-2xl border border-[var(--line)] bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--red)] hover:shadow-md">
                      <div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl text-lg font-extrabold text-white" style={{ background: c.color }}>{c.icon}</span><span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-[var(--red)]">Hari ini {c.today}</span></div>
                      <h3 className="mt-4 text-lg font-extrabold">{c.name}</h3><p className="mt-1 text-sm text-[var(--muted)]">{c.desc}</p>
                      <p className="mt-4"><span className="text-3xl font-extrabold">{c.total}</span> <span className="text-sm text-[var(--muted)]">error</span></p>
                      <p className="mt-3 flex items-center gap-1 text-sm font-bold text-[var(--red)]">Buka detail <ChevronRight size={16} /></p>
                    </button>
                  ))}
                </div>
                <p className="mt-4 text-sm font-bold text-[var(--muted)]">Tampilan referensi</p>
                <img src={img10} alt="Kategori Error — Login 34, Form 18, Transaksi 22, Tampilan 9, Laporan 12, Lainnya 7, total 102" className="screenshot mt-2" />
              </section>
            )}

            {isDetail && page !== "kategori-lainnya" && detailMeta[page] && (
              <section>
                <button onClick={() => navigate("kategori")} className="mb-4 flex items-center gap-2 rounded-full border bg-white px-4 py-2.5 text-sm font-bold"><ArrowLeft size={16} /> Kembali ke Kategori Error</button>
                <div className="mb-4 grid grid-cols-3 gap-3"><div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-[11px] font-bold text-[var(--muted)]">TOTAL ERROR</p><p className="text-2xl font-extrabold sm:text-3xl">102</p></div><div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-[11px] font-bold text-[var(--muted)]">{detailMeta[page].name.toUpperCase()}</p><p className="text-2xl font-extrabold sm:text-3xl">{detailMeta[page].total} <span className="text-sm font-semibold text-[var(--muted)]">error</span></p></div><div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-[11px] font-bold text-[var(--muted)]">HARI INI</p><p className="text-2xl font-extrabold text-[var(--red)] sm:text-3xl">{detailMeta[page].today}</p></div></div>
                <img src={detailMeta[page].img} alt={`Kategori ${detailMeta[page].name} — Total Error 102, ${detailMeta[page].name} ${detailMeta[page].total} error, Hari Ini ${detailMeta[page].today}`} className="screenshot" />
                <div className="mt-4 rounded-2xl border bg-white p-4"><h3 className="font-bold">Daftar error {detailMeta[page].name}</h3><ul className="mt-3 divide-y">{detailMeta[page].rows.map((r) => <li key={r.title} className="flex flex-wrap items-center gap-2 py-3 text-sm"><span className="font-bold [overflow-wrap:anywhere]">{r.title}</span><span className="ml-auto rounded-full bg-red-50 px-2 py-1 text-[11px] font-bold text-red-700">{r.prior}</span><span className="rounded-full bg-[var(--surface)] px-2 py-1 text-[11px] font-bold">{r.status}</span></li>)}</ul></div>
              </section>
            )}

            {page === "kategori-lainnya" && (
              <section>
                <button onClick={() => navigate("kategori")} className="mb-4 flex items-center gap-2 rounded-full border bg-white px-4 py-2.5 text-sm font-bold"><ArrowLeft size={16} /> Kembali ke Kategori Error</button>
                <div className="mb-4 grid grid-cols-3 gap-3"><div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-[11px] font-bold text-[var(--muted)]">TOTAL ERROR</p><p className="text-2xl font-extrabold sm:text-3xl">102</p></div><div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-[11px] font-bold text-[var(--muted)]">LAINNYA</p><p className="text-2xl font-extrabold sm:text-3xl">7 <span className="text-sm font-semibold text-[var(--muted)]">error</span></p></div><div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-[11px] font-bold text-[var(--muted)]">HARI INI</p><p className="text-2xl font-extrabold text-[var(--red)] sm:text-3xl">1</p></div></div>
                <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-4 sm:px-5"><h2 className="font-bold">Daftar Error Lainnya</h2><span className="rounded-full bg-[var(--surface)] px-3 py-1 text-xs font-bold">1 baris</span></div>
                  <div className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-4 sm:px-5"><div className="min-w-0"><p className="font-bold [overflow-wrap:anywhere]">Aplikasi lemot</p><p className="mt-1 text-sm text-[var(--muted)]">Performa melambat saat membuka halaman utama.</p></div><div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center"><span className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-green-700">RENDAH</span><span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">Baru</span></div></div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-white p-4"><p className="text-xs font-bold text-[var(--muted)]">KATEGORI</p><p className="mt-1 font-bold">Lainnya</p></div><div className="rounded-2xl bg-white p-4"><p className="text-xs font-bold text-[var(--muted)]">PRIORITAS</p><p className="mt-1 font-bold">Rendah</p></div><div className="rounded-2xl bg-white p-4"><p className="text-xs font-bold text-[var(--muted)]">STATUS</p><p className="mt-1 font-bold">Baru</p></div></div>
              </section>
            )}

            {page === "pengaturan" && (
              <section>
                <img src={img3} alt="Pengaturan — Profil Pengguna, Notifikasi, Keamanan, Tampilan, Simpan Pengaturan" className="screenshot" />
                <div className="mt-4 rounded-2xl border bg-white p-4"><p className="text-sm text-[var(--muted)]">Profil aktif: <strong className="text-[var(--ink)]">Admin</strong> • Super admin@contoh.com</p><button onClick={() => navigate("dashboard")} className="mt-3 rounded-full border px-4 py-2.5 text-sm font-bold">Kembali ke Dashboard</button></div>
              </section>
            )}

            {page === "notfound" && (
              <section className="text-center">
                <img src={img8} alt="404 Halaman Tidak Ditemukan — Kode ERR-404, Total Error 102" className="screenshot" />
                <div className="mt-5 flex flex-wrap justify-center gap-2"><button onClick={() => navigate("dashboard")} className="rounded-full bg-[var(--red)] px-5 py-3 text-sm font-bold text-white">Kembali ke Beranda / Dashboard</button><button onClick={() => navigate("kategori")} className="rounded-full border bg-white px-5 py-3 text-sm font-bold">Lihat Kategori Error</button></div>
                <p className="mt-4 text-sm text-[var(--muted)]">Kode <span className="mono font-bold">ERR-404</span> • Total Error 102</p>
              </section>
            )}

            <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4 text-xs text-[var(--muted)]"><span>Laravel Panel v2.1.0 — Error Handling</span><span>Total Error 102 • Login 34 • Form 18 • Transaksi 22 • Tampilan 9 • Laporan 12 • Lainnya 7</span></footer>
          </main>
        </div>
      </div>

      {previewOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 pt-[max(1rem,var(--safe-area-inset-top))]" role="dialog" aria-modal="true" aria-label="Pratinjau referensi Buat Laporan">
          <div className="flex min-h-full items-center justify-center p-4"><div className="w-full max-w-3xl rounded-2xl bg-white p-3 shadow-2xl"><div className="flex items-center justify-between px-1 pb-2"><p className="font-bold">Referensi — Buat Laporan</p><button onClick={() => setPreviewOpen(false)} aria-label="Tutup pratinjau" className="rounded-full border p-2"><X size={18} /></button></div><img src={img9} alt="Buat Laporan — pratinjau besar" className="w-full rounded-xl" /></div></div>
        </div>
      )}
    </div>
  );
}
