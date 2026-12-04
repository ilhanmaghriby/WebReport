import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";

type UserRole = "user" | "admin";
type RoleFilter = "all" | UserRole;

type User = {
  _id: string;
  username: string;
  role: UserRole;
};

function UserAvatar({ username, role }: { username: string; role: UserRole }) {
  const initial = username ? username.charAt(0).toUpperCase() : "?";
  const colorClasses =
    role === "admin"
      ? "bg-purple-100 text-purple-700 ring-purple-200"
      : "bg-orange-100 text-[#F15A24] ring-orange-200";

  return (
    <div
      className={`h-10 w-10 rounded-full flex items-center justify-center font-semibold text-sm ring-1 shrink-0 ${colorClasses}`}
    >
      {initial}
    </div>
  );
}

function RoleBadge({
  role,
  isUpdating,
  onClick,
}: {
  role: UserRole;
  isUpdating: boolean;
  onClick: () => void;
}) {
  const isAdmin = role === "admin";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isUpdating}
      title={`Klik untuk ubah ke ${isAdmin ? "Pengguna" : "Admin"}`}
      className={`group inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait ${
        isAdmin
          ? "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
          : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
      }`}
    >
      {isUpdating ? (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
      ) : isAdmin ? (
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
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
      ) : (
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
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      )}
      <span>{isAdmin ? "Admin" : "Pengguna"}</span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
        />
      </svg>
    </button>
  );
}

function PasswordToggleButton({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
    >
      {visible ? (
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
            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
          />
        </svg>
      ) : (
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
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          />
        </svg>
      )}
    </button>
  );
}

export default function DataAuth() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);

  // Add User Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<UserRole>("user");
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [addError, setAddError] = useState("");
  const [isAddingUser, setIsAddingUser] = useState(false);

  // Change Password Modal state
  const [passwordModalUser, setPasswordModalUser] = useState<User | null>(null);
  const [updatedPassword, setUpdatedPassword] = useState("");
  const [showUpdatedPassword, setShowUpdatedPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const getTokenHeader = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error(
            "Token tidak ditemukan. Silakan login terlebih dahulu."
          );
        }

        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/users`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || "Gagal mengambil data pengguna");
        }

        const data = await res.json();
        setUsers(data);
      } catch (err: unknown) {
        console.error("Gagal mengambil data pengguna", err);
        const message =
          err instanceof Error ? err.message : "Gagal memuat data pengguna";
        Swal.fire({
          icon: "error",
          title: "Kesalahan",
          text: message,
          confirmButtonColor: "#F15A24",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (isAddModalOpen && !isAddingUser) {
        setIsAddModalOpen(false);
      }
      if (passwordModalUser && !isUpdatingPassword) {
        setPasswordModalUser(null);
      }
    };

    if (isAddModalOpen || passwordModalUser) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isAddModalOpen, isAddingUser, passwordModalUser, isUpdatingPassword]);

  const roleCounts = useMemo(() => {
    const adminCount = users.filter((u) => u.role === "admin").length;
    const userCount = users.filter((u) => u.role === "user").length;
    return {
      all: users.length,
      admin: adminCount,
      user: userCount,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return users.filter((user) => {
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      if (!matchesRole) return false;
      if (!query) return true;
      const roleLabel = user.role === "admin" ? "admin" : "pengguna user";
      return (
        user.username.toLowerCase().includes(query) ||
        roleLabel.includes(query)
      );
    });
  }, [users, searchTerm, roleFilter]);

  const openAddModal = () => {
    setNewUsername("");
    setNewPassword("");
    setNewRole("user");
    setShowAddPassword(false);
    setAddError("");
    setIsAddModalOpen(true);
  };

  const handleAddUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUsername = newUsername.trim();

    if (!trimmedUsername || !newPassword) {
      setAddError("Username dan kata sandi wajib diisi.");
      return;
    }

    if (newPassword.length < 6) {
      setAddError("Kata sandi minimal 6 karakter.");
      return;
    }

    try {
      setIsAddingUser(true);
      setAddError("");

      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/auth/register`,
        {
          method: "POST",
          headers: getTokenHeader(),
          body: JSON.stringify({
            username: trimmedUsername,
            password: newPassword,
            role: newRole,
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || "Gagal menambahkan pengguna");
      }

      const newUser = await res.json();
      setUsers((prev) => [...prev, newUser]);
      setIsAddModalOpen(false);

      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Pengguna berhasil ditambahkan",
        confirmButtonColor: "#F15A24",
      });
    } catch (error: unknown) {
      console.error(error);
      const message =
        error instanceof Error && error.message
          ? error.message === "Username already exists"
            ? "Username sudah digunakan. Pilih username lain."
            : error.message
          : "Tidak dapat menambahkan pengguna baru";
      setAddError(message);
    } finally {
      setIsAddingUser(false);
    }
  };

  const openPasswordModal = (user: User) => {
    setPasswordModalUser(user);
    setUpdatedPassword("");
    setShowUpdatedPassword(false);
    setPasswordError("");
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordModalUser) return;

    if (!updatedPassword || updatedPassword.length < 6) {
      setPasswordError("Kata sandi baru minimal 6 karakter.");
      return;
    }

    try {
      setIsUpdatingPassword(true);
      setPasswordError("");

      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/users/${passwordModalUser._id}/password`,
        {
          method: "PUT",
          headers: getTokenHeader(),
          body: JSON.stringify({ password: updatedPassword }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || "Gagal memperbarui kata sandi");
      }

      setPasswordModalUser(null);

      Swal.fire({
        icon: "success",
        title: "Berhasil Diperbarui",
        text: "Kata sandi berhasil diperbarui",
        confirmButtonColor: "#F15A24",
      });
    } catch (error: unknown) {
      console.error(error);
      setPasswordError(
        error instanceof Error ? error.message : "Gagal mengubah kata sandi"
      );
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteUser = async (user: User) => {
    const result = await Swal.fire({
      title: `Hapus pengguna "${user.username}"?`,
      text: "Tindakan ini tidak dapat dibatalkan!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#DC2626",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/users/${user._id}`,
        {
          method: "DELETE",
          headers: getTokenHeader(),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || "Gagal menghapus pengguna");
      }

      setUsers((prev) => prev.filter((item) => item._id !== user._id));

      Swal.fire({
        icon: "success",
        title: "Berhasil Dihapus!",
        text: "Pengguna telah dihapus.",
        confirmButtonColor: "#F15A24",
      });
    } catch (error: unknown) {
      console.error(error);
      const message =
        error instanceof Error && error.message === "You cannot delete yourself"
          ? "Anda tidak dapat menghapus akun Anda sendiri."
          : "Gagal menghapus pengguna";
      Swal.fire({
        icon: "error",
        title: "Kesalahan",
        text: message,
        confirmButtonColor: "#F15A24",
      });
    }
  };

  const handleChangeRole = async (userId: string, currentRole: UserRole) => {
    const newRole: UserRole = currentRole === "user" ? "admin" : "user";

    try {
      setUpdatingRoleId(userId);
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/users/${userId}/role`,
        {
          method: "PUT",
          headers: getTokenHeader(),
          body: JSON.stringify({ role: newRole }),
        }
      );

      if (!res.ok) throw new Error("Gagal memperbarui peran");

      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId ? { ...user, role: newRole } : user
        )
      );

      Swal.fire({
        icon: "success",
        title: "Peran Diperbarui",
        text: `Peran pengguna diubah menjadi ${
          newRole === "admin" ? "Admin" : "Pengguna"
        }`,
        confirmButtonColor: "#F15A24",
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Gagal Memperbarui",
        text: "Gagal mengubah peran pengguna",
        confirmButtonColor: "#F15A24",
      });
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const hasActiveFilter = searchTerm.trim() !== "" || roleFilter !== "all";

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-gray-50/70 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Page Header */}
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
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                Manajemen Akun Pengguna
              </h1>
              <p className="text-sm md:text-base text-gray-500 mt-1">
                Kelola akun terdaftar, atur hak akses peran, dan perbarui kata
                sandi pengguna
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto lg:justify-end">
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
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#F15A24] hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#F15A24] transition-colors shadow-sm whitespace-nowrap flex-1 sm:flex-initial"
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
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                />
              </svg>
              Tambah Pengguna
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Total Akun
              </p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {loading ? "—" : roleCounts.all}
              </p>
            </div>
            <div className="h-11 w-11 rounded-lg bg-orange-50 text-[#F15A24] flex items-center justify-center">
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
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Administrator
              </p>
              <p className="text-2xl font-bold text-purple-700 mt-1">
                {loading ? "—" : roleCounts.admin}
              </p>
            </div>
            <div className="h-11 w-11 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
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
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Pengguna Biasa
              </p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">
                {loading ? "—" : roleCounts.user}
              </p>
            </div>
            <div className="h-11 w-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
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
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Toolbar: Filter Pills & Search */}
          <div className="p-4 sm:px-6 border-b border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: "all", label: "Semua", count: roleCounts.all },
                  { key: "admin", label: "Admin", count: roleCounts.admin },
                  { key: "user", label: "Pengguna", count: roleCounts.user },
                ] as const
              ).map((tab) => {
                const active = roleFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRoleFilter(tab.key)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                      active
                        ? "bg-[#2E3B4E] text-white shadow-sm"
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

            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-72">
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
                  placeholder="Cari username atau peran..."
                  className="block w-full pl-9 pr-9 py-2 text-sm border border-gray-300 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent transition-colors"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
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
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="flex flex-col items-center gap-3">
                <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-[#F15A24] border-r-transparent" />
                <span className="text-sm font-medium text-gray-500">
                  Memuat data pengguna...
                </span>
              </div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto h-14 w-14 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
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
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h3 className="mt-4 text-base font-semibold text-gray-900">
                {users.length === 0
                  ? "Belum ada pengguna terdaftar"
                  : "Pengguna tidak ditemukan"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {users.length === 0
                  ? "Tambahkan akun pengguna baru untuk mulai mengelola akses."
                  : "Tidak ada akun yang cocok dengan pencarian atau filter peran Anda."}
              </p>
              {hasActiveFilter ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setRoleFilter("all");
                  }}
                  className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  Reset Filter
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#F15A24] text-white hover:bg-orange-600 transition-colors"
                >
                  Tambah Pengguna Pertama
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50/80">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-14">
                        No
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Pengguna
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Peran Akses
                      </th>
                      <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {filteredUsers.map((user, index) => (
                      <tr
                        key={user._id}
                        className="hover:bg-orange-50/30 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 font-medium">
                          {index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              username={user.username}
                              role={user.role}
                            />
                            <div>
                              <div className="text-sm font-semibold text-gray-900">
                                {user.username}
                              </div>
                              <div className="text-xs text-gray-500">
                                {user.role === "admin"
                                  ? "Akses penuh pengelola sistem"
                                  : "Akses pelapor standar"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <RoleBadge
                            role={user.role}
                            isUpdating={updatingRoleId === user._id}
                            onClick={() =>
                              handleChangeRole(user._id, user.role)
                            }
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openPasswordModal(user)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#F15A24] bg-orange-50 border border-orange-200 hover:bg-[#F15A24] hover:text-white hover:border-[#F15A24] focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#F15A24] transition-colors"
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
                                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                                />
                              </svg>
                              Ubah Kata Sandi
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(user)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 border border-red-200 hover:bg-red-600 hover:text-white hover:border-red-600 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-red-500 transition-colors"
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
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredUsers.map((user) => (
                  <div key={user._id} className="p-4 space-y-3 bg-white">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar
                          username={user.username}
                          role={user.role}
                        />
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-gray-900 truncate">
                            {user.username}
                          </h3>
                          <p className="text-xs text-gray-500">
                            {user.role === "admin"
                              ? "Administrator"
                              : "Pengguna Biasa"}
                          </p>
                        </div>
                      </div>
                      <RoleBadge
                        role={user.role}
                        isUpdating={updatingRoleId === user._id}
                        onClick={() => handleChangeRole(user._id, user.role)}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openPasswordModal(user)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#F15A24] bg-orange-50 border border-orange-200 hover:bg-[#F15A24] hover:text-white transition-colors"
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
                            d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                          />
                        </svg>
                        Ubah Sandi
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(user)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-600 bg-red-50 border border-red-200 hover:bg-red-600 hover:text-white transition-colors"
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
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer info bar */}
              <div className="px-4 sm:px-6 py-3 bg-gray-50/70 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-gray-500">
                <span>
                  Menampilkan{" "}
                  <span className="font-semibold text-gray-700">
                    {filteredUsers.length}
                  </span>{" "}
                  dari{" "}
                  <span className="font-semibold text-gray-700">
                    {users.length}
                  </span>{" "}
                  akun pengguna
                </span>
                <span>
                  Tip: Klik lencana peran untuk mengganti antara Admin dan
                  Pengguna
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal Tambah Pengguna Baru */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => !isAddingUser && setIsAddModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/60">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-orange-100 text-[#F15A24] flex items-center justify-center">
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
                      d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                    />
                  </svg>
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">
                    Tambah Pengguna Baru
                  </h2>
                  <p className="text-xs text-gray-500">
                    Buat akun untuk akses sistem SIAP
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isAddingUser}
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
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
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="p-6 space-y-4">
              {addError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {addError}
                </div>
              )}

              <div>
                <label
                  htmlFor="add-username"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Username
                </label>
                <input
                  id="add-username"
                  type="text"
                  autoFocus
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="block w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent transition-shadow"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="add-password"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="add-password"
                    type={showAddPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    minLength={6}
                    className="block w-full pl-3.5 pr-10 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent transition-shadow"
                    required
                  />
                  <PasswordToggleButton
                    visible={showAddPassword}
                    onToggle={() => setShowAddPassword((prev) => !prev)}
                  />
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-gray-700 mb-1.5">
                  Peran Akses
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      {
                        value: "user",
                        title: "Pengguna",
                        desc: "Pelapor standar",
                      },
                      {
                        value: "admin",
                        title: "Admin",
                        desc: "Akses penuh sistem",
                      },
                    ] as const
                  ).map((option) => {
                    const selected = newRole === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setNewRole(option.value)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selected
                            ? "border-[#F15A24] bg-orange-50/70 ring-1 ring-[#F15A24]"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-sm font-semibold ${
                              selected ? "text-[#F15A24]" : "text-gray-900"
                            }`}
                          >
                            {option.title}
                          </span>
                          <span
                            className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                              selected
                                ? "border-[#F15A24] bg-[#F15A24]"
                                : "border-gray-300"
                            }`}
                          >
                            {selected && (
                              <span className="h-1.5 w-1.5 rounded-full bg-white" />
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {option.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isAddingUser}
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isAddingUser}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#F15A24] hover:bg-orange-600 disabled:opacity-60 transition-colors shadow-sm"
                >
                  {isAddingUser && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
                  )}
                  {isAddingUser ? "Menyimpan..." : "Simpan Pengguna"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ubah Kata Sandi */}
      {passwordModalUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => !isUpdatingPassword && setPasswordModalUser(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/60">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-orange-100 text-[#F15A24] flex items-center justify-center">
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
                      d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                    />
                  </svg>
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">
                    Ubah Kata Sandi
                  </h2>
                  <p className="text-xs text-gray-500">
                    Akun:{" "}
                    <span className="font-semibold text-gray-700">
                      {passwordModalUser.username}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isUpdatingPassword}
                onClick={() => setPasswordModalUser(null)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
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
              </button>
            </div>

            <form
              onSubmit={handleChangePasswordSubmit}
              className="p-6 space-y-4"
            >
              {passwordError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {passwordError}
                </div>
              )}

              <div>
                <label
                  htmlFor="new-user-password"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Kata Sandi Baru
                </label>
                <div className="relative">
                  <input
                    id="new-user-password"
                    type={showUpdatedPassword ? "text" : "password"}
                    autoFocus
                    value={updatedPassword}
                    onChange={(e) => setUpdatedPassword(e.target.value)}
                    placeholder="Masukkan kata sandi baru (min 6 karakter)"
                    minLength={6}
                    autoCapitalize="off"
                    autoCorrect="off"
                    className="block w-full pl-3.5 pr-10 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent transition-shadow"
                    required
                  />
                  <PasswordToggleButton
                    visible={showUpdatedPassword}
                    onToggle={() => setShowUpdatedPassword((prev) => !prev)}
                  />
                </div>
                <p className="mt-1.5 text-xs text-gray-500">
                  Gunakan minimal 6 karakter agar pengguna dapat masuk ke sistem.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isUpdatingPassword}
                  onClick={() => setPasswordModalUser(null)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#F15A24] hover:bg-orange-600 disabled:opacity-60 transition-colors shadow-sm"
                >
                  {isUpdatingPassword && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
                  )}
                  {isUpdatingPassword ? "Memperbarui..." : "Perbarui Kata Sandi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
