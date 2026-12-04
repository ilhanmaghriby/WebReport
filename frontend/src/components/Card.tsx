import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import MapViewer from "./MapViewer";
import Swal from "sweetalert2";

interface ReportCardProps {
  _id: string;
  title: string;
  sektor: string;
  subsektor: string;
  uploadedBy: string;
  prasaranaItems?: {
    prasarana: string;
    kodeBarang: string;
    lokasi: string;
    latitude?: number;
    longitude?: number;
    images?: string[];
  }[];
}

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
    },
  },
};

const imageVariants = {
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: 0.35 } },
  exit: { opacity: 0 },
};

const ReportCard: React.FC<ReportCardProps> = ({
  title,
  sektor,
  subsektor,
  uploadedBy,
  prasaranaItems = [],
}) => {
  const [showMap, setShowMap] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Gabungkan semua gambar dari prasaranaItems
  const allImages: string[] = prasaranaItems.flatMap(
    (item) => item.images || []
  );

  // Ambil lokasi valid dari setiap prasarana
  const validLocationsCount = prasaranaItems.filter((item) => {
    if (
      item.latitude === undefined ||
      item.latitude === null ||
      item.longitude === undefined ||
      item.longitude === null
    ) {
      return false;
    }
    const lat = Number(item.latitude);
    const lng = Number(item.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0);
  }).length;

  const firstLocation = prasaranaItems.find((item) => item.lokasi)?.lokasi;

  const handleImageClick = () => {
    if (allImages.length <= 1) return;
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex(
      (prev) => (prev - 1 + allImages.length) % allImages.length
    );
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const handleOpenMap = () => {
    if (validLocationsCount === 0) {
      Swal.fire({
        icon: "warning",
        title: "Koordinat Tidak Tersedia",
        text: "Koordinat tidak tersedia untuk laporan ini.",
        confirmButtonColor: "#F15A24",
      });
    } else {
      setShowMap(true);
    }
  };

  useEffect(() => {
    if (!showMap) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMap(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showMap]);

  return (
    <>
      <motion.article
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        whileHover={{ y: -4 }}
        className="group bg-white rounded-2xl border border-gray-200/90 shadow-sm hover:shadow-xl hover:border-orange-200/80 transition-all duration-300 flex flex-col overflow-hidden h-full"
      >
        {/* Thumbnail / Galeri Foto */}
        <div className="relative h-52 sm:h-56 w-full bg-gray-100 overflow-hidden shrink-0">
          {allImages.length > 0 ? (
            <>
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImageIndex}
                  src={`${import.meta.env.VITE_BACKEND_URL}/${
                    allImages[currentImageIndex]
                  }`}
                  alt={title}
                  variants={imageVariants}
                  initial="initial"
                  animate="enter"
                  exit="exit"
                  className={`w-full h-full object-cover ${
                    allImages.length > 1 ? "cursor-pointer" : ""
                  } group-hover:scale-105 transition-transform duration-500`}
                  onClick={handleImageClick}
                />
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gradient-to-br from-gray-100 to-gray-200/80">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 mb-1.5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.3}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="text-xs font-medium text-gray-500">
                Belum ada dokumentasi foto
              </span>
            </div>
          )}

          {/* Badge Terverifikasi */}
          <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-600/90 text-white shadow-sm backdrop-blur-sm">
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
                strokeWidth={2.2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            Terverifikasi
          </div>

          {/* Kontrol Galeri jika > 1 gambar */}
          {allImages.length > 1 && (
            <>
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Foto sebelumnya"
                  className="h-7 w-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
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
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Foto berikutnya"
                  className="h-7 w-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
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
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
              <div className="absolute bottom-3 right-3 bg-black/60 text-white px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-sm">
                {currentImageIndex + 1} / {allImages.length}
              </div>
            </>
          )}
        </div>

        {/* Konten Card */}
        <div className="p-5 flex-1 flex flex-col">
          {/* Badges Sektor & Sub Sektor */}
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-50 text-[#F15A24] border border-orange-200/80">
              {sektor}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/80">
              {subsektor}
            </span>
          </div>

          {/* Judul */}
          <h3 className="text-lg font-bold text-gray-900 leading-snug line-clamp-2 mb-4 group-hover:text-[#F15A24] transition-colors">
            {title}
          </h3>

          {/* Info Ringkas */}
          <div className="mt-auto bg-gray-50/90 rounded-xl p-3.5 border border-gray-100 space-y-2 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-gray-500 shrink-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-gray-400"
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
                Pengunggah
              </span>
              <span className="font-semibold text-gray-800 truncate">
                {uploadedBy}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-gray-500 shrink-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
                Prasarana
              </span>
              <span className="font-medium text-gray-700 truncate">
                {prasaranaItems.length} item
                {firstLocation ? ` • ${firstLocation}` : ""}
              </span>
            </div>
          </div>

          {/* Footer Aksi */}
          <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between gap-3">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                validLocationsCount > 0 ? "text-emerald-700" : "text-gray-400"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  validLocationsCount > 0 ? "bg-emerald-500" : "bg-gray-300"
                }`}
              />
              {validLocationsCount > 0
                ? `${validLocationsCount} titik koordinat`
                : "Tanpa koordinat"}
            </span>

            <motion.button
              type="button"
              onClick={handleOpenMap}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[#2C2F4A] text-[#2C2F4A] hover:bg-[#2C2F4A] hover:text-white transition-colors"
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
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              Lihat Peta
            </motion.button>
          </div>
        </div>
      </motion.article>

      {/* Modal Map */}
      {showMap && (
        <div
          className="fixed inset-0 bg-black/55 flex justify-center items-center z-50 backdrop-blur-sm p-4"
          onClick={() => setShowMap(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-4xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between gap-4 bg-gray-50/70">
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  Peta Lokasi Kerusakan
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 truncate mt-0.5">
                  {title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMap(false)}
                aria-label="Tutup peta"
                className="text-gray-400 hover:text-gray-700 transition-colors p-1.5 rounded-lg hover:bg-gray-200/70 shrink-0"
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
            <div className="p-4 sm:p-5">
              <div className="h-[400px] w-full rounded-xl overflow-hidden border border-gray-200">
                <MapViewer prasaranaItems={prasaranaItems} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ReportCard;
