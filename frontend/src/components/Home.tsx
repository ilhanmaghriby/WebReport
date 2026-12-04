import React, { useEffect, useMemo, useState } from "react";
import ReportCard from "./Card";
import { motion } from "framer-motion";

interface PrasaranaItem {
  prasarana: string;
  kodeBarang: string;
  lokasi: string;
  latitude?: number;
  longitude?: number;
  images?: string[];
}

interface VerifiedReportApiItem {
  _id: string;
  title: string;
  sektor: string;
  subsektor: string;
  userId?: {
    username?: string;
  };
  prasaranaItems?: PrasaranaItem[];
}

interface ReportData {
  _id: string;
  title: string;
  sektor: string;
  subsektor: string;
  uploadedBy: string;
  prasaranaItems?: PrasaranaItem[];
}

const itemVariants = {
  hidden: { y: 18, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
    },
  },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.7 } },
};

const bounceTransition = {
  y: {
    duration: 0.9,
    repeat: Infinity,
    repeatType: "reverse" as const,
    ease: "easeOut" as const,
  },
};

const Home: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSector, setSelectedSector] = useState("Semua");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/report/verified`,
        );
        const data: unknown = await response.json();

        const items = Array.isArray(data)
          ? (data as VerifiedReportApiItem[])
          : [];

        const doneReports: ReportData[] = items.map((item) => ({
          _id: item._id,
          title: item.title,
          sektor: item.sektor,
          subsektor: item.subsektor,
          uploadedBy: item.userId?.username || "Unknown",
          prasaranaItems: item.prasaranaItems || [],
        }));

        setReportData(doneReports);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const sectors = useMemo(() => {
    const unique = Array.from(
      new Set(reportData.map((r) => r.sektor).filter(Boolean)),
    );
    return ["Semua", ...unique];
  }, [reportData]);

  const totalPrasarana = useMemo(
    () =>
      reportData.reduce(
        (acc, report) => acc + (report.prasaranaItems?.length || 0),
        0,
      ),
    [reportData],
  );

  const filteredReports = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return reportData.filter((report) => {
      const matchesSector =
        selectedSector === "Semua" || report.sektor === selectedSector;
      if (!matchesSector) return false;
      if (!query) return true;
      return (
        report.title.toLowerCase().includes(query) ||
        report.sektor.toLowerCase().includes(query) ||
        report.subsektor.toLowerCase().includes(query) ||
        report.uploadedBy.toLowerCase().includes(query)
      );
    });
  }, [reportData, searchTerm, selectedSector]);

  const scrollToReports = () => {
    document
      .getElementById("laporan-terverifikasi")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="flex-grow">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFE3C2] via-[#FFF4E6] to-white pt-28 pb-16 sm:pt-32 sm:pb-20 md:pt-36 md:pb-24">
        {/* Decorative Background Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-orange-300/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -left-24 h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-amber-200/35 blur-3xl"
        />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-sm border border-orange-200/80 shadow-sm text-xs sm:text-sm font-semibold text-[#F15A24] mb-6"
          >
            <span className="h-2 w-2 rounded-full bg-[#F15A24] animate-pulse" />
            SIAP • BPBD Kabupaten Pidie Jaya
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="font-extrabold text-3xl sm:text-4xl md:text-5xl tracking-tight leading-tight text-gray-900 mb-5"
          >
            Inventarisasi Data Kerusakan Pascabencana{" "}
            <span className="text-[#F15A24]">(SIAP)</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-sm sm:text-base md:text-lg leading-relaxed text-gray-600 max-w-3xl mx-auto mb-8"
          >
            Sistem digital berbasis web yang menjadi platform terpadu untuk
            inventarisasi data kerusakan pascabencana, terintegrasi dengan data{" "}
            <span className="italic font-semibold text-gray-800">
              Kartu Inventaris Barang (KIB)
            </span>{" "}
            melalui kolaborasi OPD teknis di Kabupaten Pidie Jaya.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={scrollToReports}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm sm:text-base font-semibold text-white bg-[#F15A24] hover:bg-orange-600 shadow-md shadow-orange-500/20 transition-all"
            >
              Lihat Laporan Terverifikasi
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
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </motion.div>

          {/* Scroll Down Indicator */}
          <motion.button
            type="button"
            onClick={scrollToReports}
            aria-label="Gulir ke daftar laporan"
            animate={{ y: [0, 8, 0] }}
            transition={bounceTransition}
            className="mt-10 inline-flex items-center justify-center h-10 w-10 rounded-full bg-white/80 border border-gray-200 text-gray-500 hover:text-[#F15A24] hover:border-orange-200 shadow-sm transition-colors"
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
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </motion.button>
        </motion.div>
      </section>

      {/* Content Section */}
      <section
        id="laporan-terverifikasi"
        className="bg-gray-50/70 border-t border-gray-100 py-12 sm:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Ringkasan Cepat */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-8">
            <div className="bg-white rounded-2xl border border-gray-200 px-5 py-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Laporan Terverifikasi
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
                {isLoading ? "—" : reportData.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 px-5 py-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Sektor Tercakup
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#F15A24] mt-1">
                {isLoading ? "—" : Math.max(sectors.length - 1, 0)}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 px-5 py-4 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Item Prasarana
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#2C2F4A] mt-1">
                {isLoading ? "—" : totalPrasarana}
              </p>
            </div>
          </div>

          {/* Header & Search */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                Laporan Kerusakan Terverifikasi
              </h2>
              <p className="text-sm sm:text-base text-gray-500 mt-1">
                Telusuri laporan kerusakan infrastruktur yang telah diverifikasi
                beserta lokasi petanya
              </p>
            </div>

            {!isLoading && reportData.length > 0 && (
              <div className="relative w-full lg:w-80">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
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
                  placeholder="Cari judul, sektor, atau OPD..."
                  className="block w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent"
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
            )}
          </div>

          {/* Sector Filter Pills */}
          {!isLoading && sectors.length > 2 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
              {sectors.map((sector) => {
                const isActive = selectedSector === sector;
                const count =
                  sector === "Semua"
                    ? reportData.length
                    : reportData.filter((r) => r.sektor === sector).length;
                return (
                  <button
                    key={sector}
                    type="button"
                    onClick={() => setSelectedSector(sector)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all border ${
                      isActive
                        ? "bg-[#2C2F4A] text-white border-[#2C2F4A] shadow-sm"
                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <span>{sector}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Loading Skeleton / Empty / Cards Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm animate-pulse"
                >
                  <div className="h-52 sm:h-56 bg-gray-200" />
                  <div className="p-5 space-y-3">
                    <div className="flex gap-2">
                      <div className="h-5 w-20 bg-gray-200 rounded-full" />
                      <div className="h-5 w-24 bg-gray-200 rounded-full" />
                    </div>
                    <div className="h-6 w-4/5 bg-gray-200 rounded-lg" />
                    <div className="h-16 bg-gray-100 rounded-xl" />
                    <div className="pt-3 flex justify-between items-center">
                      <div className="h-4 w-24 bg-gray-200 rounded" />
                      <div className="h-9 w-28 bg-gray-200 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : reportData.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="bg-white rounded-2xl border border-gray-200 p-10 sm:p-14 flex flex-col items-center justify-center text-center shadow-sm"
            >
              <div className="h-16 w-16 rounded-2xl bg-orange-50 text-[#F15A24] flex items-center justify-center mb-4">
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
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">
                Belum ada data yang masuk atau diverifikasi
              </h3>
              <p className="text-sm sm:text-base text-gray-500 max-w-md">
                Saat ini tidak ada laporan kerusakan yang telah diverifikasi.
                Silakan periksa kembali nanti.
              </p>
            </motion.div>
          ) : filteredReports.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center shadow-sm">
              <h3 className="text-lg font-bold text-gray-800">
                Laporan tidak ditemukan
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Tidak ada laporan terverifikasi yang cocok dengan filter atau
                kata kunci Anda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedSector("Semua");
                }}
                className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition-colors"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredReports.map((report) => (
                <ReportCard
                  key={report._id}
                  _id={report._id}
                  title={report.title}
                  sektor={report.sektor}
                  subsektor={report.subsektor}
                  prasaranaItems={report.prasaranaItems}
                  uploadedBy={report.uploadedBy}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default Home;
