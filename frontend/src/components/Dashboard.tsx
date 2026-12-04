import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import SOP from "../assets/SOP.webp";

type ReportStatus = "in_progress" | "done" | "perbaikan" | "ditolak";
type StatusFilter = "all" | ReportStatus;

interface Report {
  _id: string;
  title: string;
  sektor: string;
  subsektor: string;
  status: ReportStatus;
  createdAt: string;
}

function StatusBadge({ status }: { status: ReportStatus }) {
  const statusMap: Record<
    ReportStatus,
    { label: string; classes: string; dotColor: string }
  > = {
    done: {
      label: "Selesai",
      classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dotColor: "bg-emerald-500",
    },
    in_progress: {
      label: "Sedang Diproses",
      classes: "bg-amber-50 text-amber-700 border-amber-200",
      dotColor: "bg-amber-500",
    },
    perbaikan: {
      label: "Perlu Revisi",
      classes: "bg-blue-50 text-blue-700 border-blue-200",
      dotColor: "bg-blue-500",
    },
    ditolak: {
      label: "Ditolak",
      classes: "bg-red-50 text-red-700 border-red-200",
      dotColor: "bg-red-500",
    },
  };

  const config = statusMap[status] ?? {
    label: "Tidak Diketahui",
    classes: "bg-gray-100 text-gray-700 border-gray-200",
    dotColor: "bg-gray-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />
      {config.label}
    </span>
  );
}

export default function Dashboard() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFlowButton, setShowFlowButton] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const navigate = useNavigate();

  useEffect(() => {
    // Selalu tampilkan alert setiap masuk / refresh halaman
    Swal.fire({
      title: "Selamat Datang di Dashboard",
      text: "Di sini Anda dapat melihat semua laporan yang telah Anda kirimkan dan statusnya.",
      icon: "info",
      confirmButtonText: "Mengerti",
      confirmButtonColor: "#F15A24",
    }).then(() => {
      // Tampilkan tombol alur setelah alert ditutup
      setShowFlowButton(true);
    });

    const fetchReports = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/report/user`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data: unknown = await res.json();
        setReports(Array.isArray(data) ? (data as Report[]) : []);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch reports", err);
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const showUsageFlow = () => {
    Swal.fire({
      title: "Alur Pemakaian Dashboard",
      html: `
        <div class="text-center">
          <img 
            src="${SOP}" 
            alt="Alur Pemakaian Dashboard" 
            class="mx-auto mb-4 max-w-full h-auto"
            style="max-height: 400px;"
          />
        </div>
      `,
      showConfirmButton: true,
      confirmButtonText: "Tutup",
      confirmButtonColor: "#F15A24",
      width: 800,
    });
  };

  const handleEditClick = (report: Report) => {
    if (report.status === "perbaikan") {
      navigate(`/edit/${report._id}`);
    } else {
      Swal.fire({
        icon: "info",
        title: "Tidak Bisa Diedit",
        text: "Anda hanya bisa mengedit laporan yang memerlukan revisi.",
        confirmButtonColor: "#F15A24",
      });
    }
  };

  const statusCounts = useMemo(
    () => ({
      total: reports.length,
      done: reports.filter((r) => r.status === "done").length,
      in_progress: reports.filter((r) => r.status === "in_progress").length,
      perbaikan: reports.filter((r) => r.status === "perbaikan").length,
      ditolak: reports.filter((r) => r.status === "ditolak").length,
    }),
    [reports]
  );

  const filteredReports = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return reports.filter((report) => {
      const matchesStatus =
        statusFilter === "all" || report.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        report.title.toLowerCase().includes(query) ||
        report.sektor.toLowerCase().includes(query) ||
        report.subsektor.toLowerCase().includes(query)
      );
    });
  }, [reports, searchTerm, statusFilter]);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const hasActiveFilter = searchTerm.trim() !== "" || statusFilter !== "all";

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gray-50/70 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div className="flex items-start gap-3.5">
            <div className="hidden sm:flex h-12 w-12 rounded-xl bg-orange-100 text-[#F15A24] items-center justify-center shrink-0 border border-orange-200">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                Laporan Saya
              </h1>
              <p className="text-sm md:text-base text-gray-500 mt-1">
                Pantau perkembangan verifikasi dan kelola laporan kerusakan yang
                telah Anda kirim
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto lg:justify-end">
            {showFlowButton && (
              <button
                type="button"
                onClick={showUsageFlow}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#1E3A8A] hover:bg-[#1E40AF] text-white transition-all shadow-sm hover:shadow whitespace-nowrap flex-1 sm:flex-initial"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                SOP
              </button>
            )}

            <Link to="/" className="flex-1 sm:flex-initial">
              <button
                type="button"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-all shadow-sm whitespace-nowrap"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
                Beranda
              </button>
            </Link>

            <Link to="/upload" className="w-full sm:w-auto">
              <button
                type="button"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#F15A24] hover:bg-orange-600 text-white transition-all shadow-sm hover:shadow whitespace-nowrap"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Tambah Laporan Baru
              </button>
            </Link>
          </div>
        </div>

        {/* Ringkasan Statistik */}
        {reports.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between col-span-2 sm:col-span-1">
              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Total Laporan
                </h3>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {statusCounts.total}
                </p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-orange-50 text-[#F15A24] flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Selesai
                </h3>
                <p className="mt-1 text-2xl font-bold text-emerald-600">
                  {statusCounts.done}
                </p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Diproses
                </h3>
                <p className="mt-1 text-2xl font-bold text-amber-600">
                  {statusCounts.in_progress}
                </p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Perlu Revisi
                </h3>
                <p className="mt-1 text-2xl font-bold text-blue-600">
                  {statusCounts.perbaikan}
                </p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Ditolak
                </h3>
                <p className="mt-1 text-2xl font-bold text-red-600">
                  {statusCounts.ditolak}
                </p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Toolbar Filter & Pencarian */}
          {!loading && reports.length > 0 && (
            <div className="p-4 sm:px-6 border-b border-gray-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-white">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                {(
                  [
                    { key: "all", label: "Semua", count: statusCounts.total },
                    { key: "done", label: "Selesai", count: statusCounts.done },
                    {
                      key: "in_progress",
                      label: "Sedang Diproses",
                      count: statusCounts.in_progress,
                    },
                    {
                      key: "perbaikan",
                      label: "Perlu Revisi",
                      count: statusCounts.perbaikan,
                    },
                    {
                      key: "ditolak",
                      label: "Ditolak",
                      count: statusCounts.ditolak,
                    },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                        active
                          ? "bg-[#2C2F4A] text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200/80"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-white text-gray-700"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-4 w-4 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari judul, sektor, subsektor..."
                  className="block w-full pl-9 pr-9 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent transition-colors"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Hapus pencarian"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="flex flex-col items-center gap-3">
                <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-[#F15A24] border-r-transparent" />
                <span className="text-sm font-medium text-gray-500">
                  Memuat laporan Anda...
                </span>
              </div>
            </div>
          ) : reports.length === 0 ? (
            <div className="p-10 sm:p-14 text-center">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-orange-50 text-[#F15A24] flex items-center justify-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.6}
                    d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                Belum ada laporan
              </h3>
              <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                Anda belum mengirimkan laporan apapun. Mulai buat laporan baru
                untuk mencatat kerusakan pascabencana.
              </p>
              <Link
                to="/upload"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#F15A24] text-white hover:bg-orange-600 transition shadow-sm"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Kirim Laporan Pertama Anda
              </Link>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="p-10 text-center">
              <h3 className="text-base font-bold text-gray-800">
                Laporan tidak ditemukan
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Tidak ada laporan yang cocok dengan filter status atau kata
                kunci pencarian Anda.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                  }}
                  className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  Reset Filter
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50/80">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Waktu Unggah
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Judul Laporan
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Sektor
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Sub Sektor
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {filteredReports.map((report) => {
                      const canEdit = report.status === "perbaikan";
                      return (
                        <tr
                          key={report._id}
                          className="hover:bg-orange-50/30 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                            {formatDate(report.createdAt)}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-gray-900 max-w-xs">
                            <span className="line-clamp-2">{report.title}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
                              {report.sektor}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {report.subsektor}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <StatusBadge status={report.status} />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              type="button"
                              onClick={() => handleEditClick(report)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 border rounded-lg text-xs font-semibold transition-colors ${
                                canEdit
                                  ? "bg-blue-600 text-white hover:bg-blue-700 border-transparent shadow-sm"
                                  : "bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed hover:bg-gray-200/70"
                              }`}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-3.5 w-3.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                              Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredReports.map((report) => {
                  const canEdit = report.status === "perbaikan";
                  return (
                    <div key={report._id} className="p-4 space-y-3 bg-white">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-gray-900 line-clamp-2">
                            {report.title}
                          </h3>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDate(report.createdAt)}
                          </p>
                        </div>
                        <div className="shrink-0">
                          <StatusBadge status={report.status} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 bg-gray-50 rounded-lg p-3 text-xs">
                        <div>
                          <span className="text-gray-400 block">Sektor</span>
                          <span className="font-medium text-gray-800">
                            {report.sektor}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400 block">
                            Sub Sektor
                          </span>
                          <span className="font-medium text-gray-800">
                            {report.subsektor}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleEditClick(report)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 border rounded-lg text-xs font-semibold transition-colors ${
                          canEdit
                            ? "bg-blue-600 text-white hover:bg-blue-700 border-transparent shadow-sm"
                            : "bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed"
                        }`}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3.5 w-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                        Edit Laporan
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Footer Info Bar */}
              <div className="px-4 sm:px-6 py-3 bg-gray-50/70 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-gray-500">
                <span>
                  Menampilkan{" "}
                  <span className="font-semibold text-gray-700">
                    {filteredReports.length}
                  </span>{" "}
                  dari{" "}
                  <span className="font-semibold text-gray-700">
                    {reports.length}
                  </span>{" "}
                  laporan
                </span>
                <span>
                  Catatan: Hanya laporan berstatus{" "}
                  <span className="font-semibold text-blue-700">
                    Perlu Revisi
                  </span>{" "}
                  yang dapat diedit
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
