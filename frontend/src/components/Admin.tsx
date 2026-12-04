import { useEffect, useMemo, useState, useRef, type JSX } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { exportToExcel } from "./exportToExcel";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { createPortal } from "react-dom";

type StatusType = "done" | "in_progress" | "perbaikan" | "ditolak";
type StatusFilter = "all" | StatusType;

interface AdminReportApiItem {
  _id: string;
  title: string;
  sektor: string;
  subsektor: string;
  totalKerusakanDanKerugian: number;
  createdAt: string;
  userId?: {
    _id: string;
    username: string;
  };
  status: StatusType;
}

interface ReportDetailPrasaranaItem {
  images?: string[];
}

interface ReportDetailResponse {
  title?: string;
  prasaranaItems?: ReportDetailPrasaranaItem[];
}

type Member = {
  id: string;
  title: string;
  sektor: string;
  subsektor: string;
  totalKerusakanDanKerugian: number;
  createdAt: string;
  userId?: {
    _id: string;
    username: string;
  };
  status: StatusType;
};

function StatusBadge({ status }: { status: StatusType }) {
  const badgeMap: Record<
    StatusType,
    { text: string; classes: string; icon: JSX.Element }
  > = {
    done: {
      text: "Selesai",
      classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-3.5 w-3.5 mr-1"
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
      ),
    },
    in_progress: {
      text: "Sedang Diproses",
      classes: "bg-amber-50 text-amber-700 border-amber-200",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-3.5 w-3.5 mr-1"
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
      ),
    },
    perbaikan: {
      text: "Butuh Revisi",
      classes: "bg-blue-50 text-blue-700 border-blue-200",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-3.5 w-3.5 mr-1"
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
      ),
    },
    ditolak: {
      text: "Ditolak",
      classes: "bg-red-50 text-red-700 border-red-200",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-3.5 w-3.5 mr-1"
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
      ),
    },
  };

  const badge = badgeMap[status] ?? {
    text: "Tidak Diketahui",
    classes: "bg-gray-100 text-gray-700 border-gray-200",
    icon: <span className="h-2 w-2 rounded-full bg-gray-400 mr-1.5" />,
  };

  return (
    <span
      className={`${badge.classes} border px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center whitespace-nowrap`}
    >
      {badge.icon}
      {badge.text}
    </span>
  );
}

// Komponen Dropdown Portal untuk Desktop
function DropdownPortal({
  isOpen,
  onClose,
  onAction,
  position,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAction: (action: string) => void;
  position: { top: number; left: number };
}) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !dropdownRef.current) return;

    const dropdown = dropdownRef.current;
    const viewportHeight = window.innerHeight;
    const dropdownHeight = dropdown.offsetHeight;
    const dropdownBottom = position.top + dropdownHeight;

    // Jika dropdown akan terpotong di bawah
    if (dropdownBottom > viewportHeight) {
      const adjustedTop = Math.max(
        10,
        position.top - (dropdownBottom - viewportHeight) - 10
      );
      dropdown.style.top = `${adjustedTop}px`;
      dropdown.style.left = `${position.left}px`;
    } else {
      dropdown.style.top = `${position.top}px`;
      dropdown.style.left = `${position.left}px`;
    }
  }, [isOpen, position]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div
        ref={dropdownRef}
        className="absolute bg-white rounded-xl shadow-xl border border-gray-200 focus:outline-none w-56 overflow-hidden"
        style={{
          top: position.top,
          left: position.left,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-3.5 py-2 bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
          Ubah Status Laporan
        </div>
        <div className="py-1">
          <button
            type="button"
            onClick={() => onAction("done")}
            className="flex items-center px-3.5 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 w-full text-left transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-2.5"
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
            Tandai Selesai
          </button>
          <button
            type="button"
            onClick={() => onAction("in_progress")}
            className="flex items-center px-3.5 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50 w-full text-left transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-2.5"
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
            Tandai Sedang Diproses
          </button>
          <button
            type="button"
            onClick={() => onAction("perbaikan")}
            className="flex items-center px-3.5 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 w-full text-left transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-2.5"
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
            Minta Revisi
          </button>
          <button
            type="button"
            onClick={() => onAction("ditolak")}
            className="flex items-center px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-50 w-full text-left transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-2.5"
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
            Tolak Laporan
          </button>
          <div className="border-t border-gray-100 my-1" />
          <button
            type="button"
            onClick={() => onAction("delete")}
            className="flex items-center px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 w-full text-left transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-2.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Hapus Laporan
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function Admin() {
  const [members, setMembers] = useState<Member[]>([]);
  const [dropdownIdx, setDropdownIdx] = useState<number | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error(
            "Token tidak ditemukan. Silakan login terlebih dahulu."
          );
        }

        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/report`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data: unknown = await res.json();
        const rawList = Array.isArray(data)
          ? (data as AdminReportApiItem[])
          : [];

        const formatted: Member[] = rawList.map((item) => ({
          id: item._id,
          title: item.title,
          sektor: item.sektor,
          subsektor: item.subsektor,
          createdAt: item.createdAt,
          totalKerusakanDanKerugian: item.totalKerusakanDanKerugian,
          userId: item.userId,
          status: item.status,
        }));

        // SORT BY CREATED AT DESC (TERBARU DI ATAS)
        const sorted = formatted.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        setMembers(sorted);
      } catch (err) {
        console.error("Gagal mengambil data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (dropdownIdx !== null) {
        setDropdownIdx(null);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [dropdownIdx]);

  const statusCounts = useMemo(
    () => ({
      total: members.length,
      done: members.filter((m) => m.status === "done").length,
      in_progress: members.filter((m) => m.status === "in_progress").length,
      perbaikan: members.filter((m) => m.status === "perbaikan").length,
      ditolak: members.filter((m) => m.status === "ditolak").length,
    }),
    [members]
  );

  const filteredMembers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return members.filter((member) => {
      const matchesStatus =
        statusFilter === "all" || member.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        member.title.toLowerCase().includes(query) ||
        (member.userId?.username?.toLowerCase().includes(query) ?? false) ||
        member.sektor.toLowerCase().includes(query) ||
        member.subsektor.toLowerCase().includes(query)
      );
    });
  }, [members, searchTerm, statusFilter]);

  const handleDownloadImagesAsZip = async (id: string, title: string) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/report/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) throw new Error("Gagal mengambil data laporan.");
      const detail = (await res.json()) as ReportDetailResponse;

      const allImages: string[] =
        detail.prasaranaItems?.flatMap((item) => item.images || []) || [];

      if (allImages.length === 0) {
        Swal.fire(
          "Tidak Ada Gambar",
          "Laporan ini tidak memiliki gambar.",
          "info"
        );
        return;
      }

      const zip = new JSZip();
      const folder = zip.folder("gambar")!;

      for (const relativeUrl of allImages) {
        const fullUrl = `${import.meta.env.VITE_BACKEND_URL}/${relativeUrl}`;
        const filename = relativeUrl.split("/").pop() || "gambar.jpg";

        const imageRes = await fetch(fullUrl);
        const blob = await imageRes.blob();

        folder.file(filename, blob);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, `${title || "laporan"}_gambar.zip`);
    } catch (error) {
      console.error(error);
      Swal.fire("Gagal", "Tidak dapat mengunduh gambar.", "error");
    }
  };

  const handleChangeProgress = async (idx: number, value: StatusType) => {
    const member = filteredMembers[idx];
    if (!member) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/report/${member.id}/verify`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: value }),
        }
      );

      if (!res.ok) throw new Error("Gagal memperbarui status");

      const updated = (await res.json()) as { status: StatusType };

      setMembers((prev) =>
        prev.map((m) =>
          m.id === member.id ? { ...m, status: updated.status } : m
        )
      );
      setDropdownIdx(null);

      Swal.fire({
        icon: "success",
        title: "Status Berhasil Diperbarui",
        confirmButtonColor: "#F15A24",
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Gagal Memperbarui",
        text: "Status laporan gagal diperbarui.",
        confirmButtonColor: "#F15A24",
      });
    }
  };

  useEffect(() => {
    const close = () => setDropdownIdx(null);
    if (dropdownIdx !== null) {
      window.addEventListener("click", close);
      return () => window.removeEventListener("click", close);
    }
  }, [dropdownIdx]);

  const handleDelete = async (idx: number) => {
    const member = filteredMembers[idx];
    if (!member) return;

    const result = await Swal.fire({
      title: "Hapus laporan ini?",
      text: "Tindakan ini tidak dapat dibatalkan!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#F15A24",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/report/${member.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "DELETE",
        }
      );

      if (!res.ok) throw new Error("Gagal menghapus laporan");

      setMembers((prev) => prev.filter((m) => m.id !== member.id));

      Swal.fire("Berhasil!", "Laporan berhasil dihapus.", "success");
    } catch (error) {
      console.error(error);
      Swal.fire("Gagal!", "Terjadi kesalahan saat menghapus laporan.", "error");
    }
  };

  const handleViewClick = async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/report/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const detail = await res.json();

      const title = detail?.title || "Laporan_Kerusakan";
      await exportToExcel([detail], title);
    } catch (err) {
      console.error("Gagal mengambil data:", err);
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: "Gagal mengambil detail laporan.",
        confirmButtonColor: "#F15A24",
      });
    }
  };

  const handleDropdownClick = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const dropdownWidth = 224; // w-56 = 14rem = 224px

    let leftPosition = rect.right - dropdownWidth;

    if (leftPosition < 10) {
      leftPosition = 10;
    }

    if (leftPosition + dropdownWidth > viewportWidth - 10) {
      leftPosition = viewportWidth - dropdownWidth - 10;
    }

    setDropdownPosition({
      top: rect.bottom + 8,
      left: leftPosition,
    });
    setDropdownIdx(idx === dropdownIdx ? null : idx);
  };

  const handleDropdownAction = (idx: number, action: string) => {
    switch (action) {
      case "done":
        handleChangeProgress(idx, "done");
        break;
      case "in_progress":
        handleChangeProgress(idx, "in_progress");
        break;
      case "perbaikan":
        handleChangeProgress(idx, "perbaikan");
        break;
      case "ditolak":
        handleChangeProgress(idx, "ditolak");
        break;
      case "delete":
        handleDelete(idx);
        break;
    }
    setDropdownIdx(null);
  };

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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                Manajemen Laporan
              </h1>
              <p className="text-sm md:text-base text-gray-500 mt-1">
                Kelola, verifikasi, dan ekspor seluruh laporan kerusakan yang
                masuk dari OPD
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto lg:justify-end">
            <Link
              to="/admin/auth"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#2C2F4A] hover:bg-[#1f2238] text-white transition-colors shadow-sm whitespace-nowrap flex-1 sm:flex-initial"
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
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              Manajemen Pengguna
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap flex-1 sm:flex-initial"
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
            </Link>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between col-span-2 sm:col-span-1">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Total Laporan
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {loading ? "—" : statusCounts.total}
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
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Selesai
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-600">
                {loading ? "—" : statusCounts.done}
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
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Diproses
              </p>
              <p className="mt-1 text-2xl font-bold text-amber-600">
                {loading ? "—" : statusCounts.in_progress}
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
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Butuh Revisi
              </p>
              <p className="mt-1 text-2xl font-bold text-blue-600">
                {loading ? "—" : statusCounts.perbaikan}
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
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Ditolak
              </p>
              <p className="mt-1 text-2xl font-bold text-red-600">
                {loading ? "—" : statusCounts.ditolak}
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

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Toolbar Filter & Pencarian */}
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
                    label: "Butuh Revisi",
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
                    onClick={() => {
                      setDropdownIdx(null);
                      setStatusFilter(tab.key);
                    }}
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
                      {loading ? 0 : tab.count}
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
                placeholder="Cari judul, pengirim, sektor..."
                className="block w-full pl-9 pr-9 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent transition-colors"
                value={searchTerm}
                onChange={(e) => {
                  setDropdownIdx(null);
                  setSearchTerm(e.target.value);
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setDropdownIdx(null);
                    setSearchTerm("");
                  }}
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

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="flex flex-col items-center gap-3">
                <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-[#F15A24] border-r-transparent" />
                <span className="text-sm font-medium text-gray-500">
                  Memuat laporan...
                </span>
              </div>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-7 w-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="mt-4 text-base font-bold text-gray-800">
                Tidak ada laporan ditemukan
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {members.length === 0
                  ? "Belum ada laporan yang dikirimkan."
                  : "Coba ubah kata kunci pencarian atau filter status."}
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setDropdownIdx(null);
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
            <div className="w-full">
              {/* Desktop View - Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50/80">
                    <tr>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Waktu Unggah
                      </th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Pengirim
                      </th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Judul Laporan
                      </th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Sektor & Sub Sektor
                      </th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {filteredMembers.map((m, idx) => {
                      const sender = m.userId?.username || "-";
                      return (
                        <tr
                          key={m.id}
                          className="hover:bg-orange-50/30 transition-colors"
                        >
                          <td className="px-5 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                            {formatDate(m.createdAt)}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <div className="h-8 w-8 rounded-full bg-orange-100 text-[#F15A24] flex items-center justify-center text-xs font-bold shrink-0">
                                {sender !== "-"
                                  ? sender.charAt(0).toUpperCase()
                                  : "?"}
                              </div>
                              <span className="text-sm font-semibold text-gray-900">
                                {sender}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-sm font-medium text-gray-900 max-w-xs">
                            <span className="line-clamp-2">{m.title}</span>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="text-xs font-semibold text-gray-800">
                              {m.sektor}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              {m.subsektor}
                            </div>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <StatusBadge status={m.status} />
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleViewClick(m.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm text-white bg-[#F15A24] hover:bg-orange-600 focus:outline-none transition-colors"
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
                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                  />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                  />
                                </svg>
                                Lihat
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownloadImagesAsZip(m.id, m.title)
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm text-white bg-[#1E3A8A] hover:bg-[#1E40AF] focus:outline-none transition-colors"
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
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                  />
                                </svg>
                                Unduh Gambar
                              </button>

                              <button
                                type="button"
                                aria-label="Menu aksi laporan"
                                className={`inline-flex items-center p-1.5 border border-gray-300 rounded-lg shadow-sm text-sm font-medium ${
                                  dropdownIdx === idx
                                    ? "bg-gray-100 border-gray-400"
                                    : "bg-white"
                                } text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors`}
                                onClick={(e) => handleDropdownClick(e, idx)}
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
                                    d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                                  />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile View - Cards */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredMembers.map((m, idx) => (
                  <div key={m.id} className="p-4 space-y-3 bg-white">
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 text-sm line-clamp-2">
                          {m.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          Pengirim:{" "}
                          <span className="font-semibold text-gray-700">
                            {m.userId?.username || "-"}
                          </span>
                        </p>
                      </div>
                      <div className="shrink-0">
                        <StatusBadge status={m.status} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-gray-50 rounded-lg p-3 text-xs">
                      <div>
                        <span className="text-gray-400 block">Sektor</span>
                        <span className="font-medium text-gray-800">
                          {m.sektor}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Sub Sektor</span>
                        <span className="font-medium text-gray-800">
                          {m.subsektor}
                        </span>
                      </div>
                      <div className="col-span-2 pt-1 border-t border-gray-200/70">
                        <span className="text-gray-400">Waktu Unggah: </span>
                        <span className="font-medium text-gray-700">
                          {formatDate(m.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleViewClick(m.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg shadow-sm text-white bg-[#F15A24] hover:bg-orange-600 focus:outline-none transition-colors"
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
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        Lihat
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadImagesAsZip(m.id, m.title)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg shadow-sm text-white bg-[#1E3A8A] hover:bg-[#1E40AF] focus:outline-none transition-colors"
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
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                          />
                        </svg>
                        Unduh Gambar
                      </button>

                      <div className="relative inline-block text-left">
                        <button
                          type="button"
                          aria-label="Menu aksi laporan"
                          className={`inline-flex items-center p-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium ${
                            dropdownIdx === idx ? "bg-gray-100" : "bg-white"
                          } text-gray-700 hover:bg-gray-50 focus:outline-none`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setDropdownIdx(idx === dropdownIdx ? null : idx);
                          }}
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
                              d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                            />
                          </svg>
                        </button>

                        {dropdownIdx === idx && (
                          <div
                            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden"
                            onClick={() => setDropdownIdx(null)}
                          >
                            <div
                              className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl overflow-hidden"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="py-3 px-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/70">
                                <h3 className="font-bold text-sm text-gray-900">
                                  Pilih Aksi Laporan
                                </h3>
                                <button
                                  type="button"
                                  onClick={() => setDropdownIdx(null)}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200/70"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </button>
                              </div>
                              <div className="py-1 overflow-y-auto max-h-96">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleChangeProgress(idx, "done");
                                    setDropdownIdx(null);
                                  }}
                                  className="flex items-center px-4 py-3 text-sm font-medium text-emerald-700 hover:bg-emerald-50 w-full text-left"
                                  role="menuitem"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-3"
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
                                  Tandai Selesai
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleChangeProgress(idx, "in_progress");
                                    setDropdownIdx(null);
                                  }}
                                  className="flex items-center px-4 py-3 text-sm font-medium text-amber-700 hover:bg-amber-50 w-full text-left"
                                  role="menuitem"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-3"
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
                                  Tandai Sedang Diproses
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleChangeProgress(idx, "perbaikan");
                                    setDropdownIdx(null);
                                  }}
                                  className="flex items-center px-4 py-3 text-sm font-medium text-blue-700 hover:bg-blue-50 w-full text-left"
                                  role="menuitem"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-3"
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
                                  Minta Revisi
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleChangeProgress(idx, "ditolak");
                                    setDropdownIdx(null);
                                  }}
                                  className="flex items-center px-4 py-3 text-sm font-medium text-red-700 hover:bg-red-50 w-full text-left"
                                  role="menuitem"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-3"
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
                                  Tolak Laporan
                                </button>
                                <div className="border-t border-gray-200 my-1" />
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(idx);
                                    setDropdownIdx(null);
                                  }}
                                  className="flex items-center px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 w-full text-left"
                                  role="menuitem"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 mr-3"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                  </svg>
                                  Hapus Laporan
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer Info Bar */}
              <div className="px-4 sm:px-6 py-3 bg-gray-50/70 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-gray-500">
                <span>
                  Menampilkan{" "}
                  <span className="font-semibold text-gray-700">
                    {filteredMembers.length}
                  </span>{" "}
                  dari{" "}
                  <span className="font-semibold text-gray-700">
                    {members.length}
                  </span>{" "}
                  laporan
                </span>
                <span>
                  Gunakan menu{" "}
                  <span className="font-semibold text-gray-700">⋮</span> untuk
                  mengubah status verifikasi atau menghapus laporan
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Portal untuk Desktop Dropdown */}
      {isDesktop && (
        <DropdownPortal
          isOpen={dropdownIdx !== null}
          onClose={() => setDropdownIdx(null)}
          onAction={(action) => handleDropdownAction(dropdownIdx!, action)}
          position={dropdownPosition}
        />
      )}
    </div>
  );
}
