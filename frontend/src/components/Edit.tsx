import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { dataJalan } from "./DataJalan";
import Swal from "sweetalert2";

interface PrasaranaItem {
  prasarana: string;
  kodeBarang: string;
  lokasi: string;
  latitude: number;
  longitude: number;
  totalKerusakanDanKerugian: number;
  kerusakan: {
    berat: boolean;
    sedang: boolean;
    ringan: boolean;
  };
  dataKerusakan: {
    berat: number;
    sedang: number;
    ringan: number;
  };
  nilaiKerusakanKategori: {
    berat: number;
    sedang: number;
    ringan: number;
  };
  luasRataRata: number;
  satuan: string;
  hargaSatuan: number;
  perkiraanKerusakan: number;
  perkiraanKerugian: number;
  keterangan: string;
  images: (string | File)[];
  _id?: string;
}

interface ReportApiPrasaranaItem {
  _id?: string;
  prasarana?: string;
  kodeBarang?: string;
  lokasi?: string;
  latitude?: number | string;
  longitude?: number | string;
  totalKerusakanDanKerugian?: number | string;
  kerusakan?: {
    berat?: boolean;
    sedang?: boolean;
    ringan?: boolean;
  };
  dataKerusakan?: {
    berat?: number | string;
    sedang?: number | string;
    ringan?: number | string;
  };
  nilaiKerusakanKategori?: {
    berat?: number | string;
    sedang?: number | string;
    ringan?: number | string;
  };
  luasRataRata?: number | string;
  satuan?: string;
  hargaSatuan?: number | string;
  perkiraanKerusakan?: number | string;
  perkiraanKerugian?: number | string;
  keterangan?: string;
  images?: (string | File)[];
}

interface InputFieldProps {
  label: string;
  name: string;
  value: string | number;
  onChange?: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  type?: string;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  highlight?: boolean;
}

const initialPrasaranaState: PrasaranaItem = {
  prasarana: "",
  kodeBarang: "",
  lokasi: "",
  latitude: 0,
  longitude: 0,
  totalKerusakanDanKerugian: 0,
  kerusakan: {
    berat: false,
    sedang: false,
    ringan: false,
  },
  dataKerusakan: {
    berat: 0,
    sedang: 0,
    ringan: 0,
  },
  nilaiKerusakanKategori: {
    berat: 0,
    sedang: 0,
    ringan: 0,
  },
  luasRataRata: 0,
  satuan: "",
  hargaSatuan: 0,
  perkiraanKerusakan: 0,
  perkiraanKerugian: 0,
  keterangan: "",
  images: [],
};

const initialFormattedValues = {
  dataBerat: "",
  dataSedang: "",
  dataRingan: "",
  nilaiBerat: "",
  nilaiSedang: "",
  nilaiRingan: "",
  perkiraanKerusakan: "",
  perkiraanKerugian: "",
  totalKerusakanDanKerugian: "",
};

const formatRupiah = (value: string): string => {
  if (!value) return "Rp 0";
  const numberString = value.replace(/[^,\d]/g, "");
  const split = numberString.split(",");
  const sisa = split[0].length % 3;
  let rupiah = split[0].substr(0, sisa);
  const ribuan = split[0].substr(sisa).match(/\d{3}/g);
  if (ribuan) rupiah += (sisa ? "." : "") + ribuan.join(".");
  return split[1] !== undefined ? `Rp ${rupiah},${split[1]}` : `Rp ${rupiah}`;
};

export default function Edit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState({
    title: "",
    sektor: "",
    subsektor: "",
    sarana: "",
    prasaranaItems: [] as PrasaranaItem[],
    keterangan: "",
  });

  const [isFetching, setIsFetching] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [currentPrasarana, setCurrentPrasarana] = useState<PrasaranaItem>(
    initialPrasaranaState
  );

  const [formattedValues, setFormattedValues] = useState(initialFormattedValues);

  const [imagePreviews, setImagePreviews] = useState<
    { file: File | string; url: string }[]
  >([]);

  const [showImagePreviews, setShowImagePreviews] = useState<
    Record<number, boolean>
  >({});

  const subsektorOptions: Record<string, string[]> = {
    PERMUKIMAN: ["Perumahan", "Pras Lingk"],
    INFRASTRUKTUR: [
      "Transportasi",
      "Energi",
      "Pos dan Telekomunikasi",
      "Air dan Sanitasi",
      "Sumber Daya Air",
    ],
    "EKONOMI PRODUKTIF": [
      "Pertanian, Perkebunan dan Peternakan",
      "Perikanan",
      "Pariwisata",
    ],
    SOSIAL: ["Kesehatan", "Pendidikan", "Agama", "Lembaga"],
    "LINTAS SEKTOR": [
      "Pemerintahan",
      "Keuangan dan Perbankan",
      "Ketertiban dan Keamanan (TNI/POLRI)",
      "Lingkungan Hidup",
    ],
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsFetching(true);
        const res = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/report/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (!res.ok) throw new Error("Gagal mengambil data");

        const result = await res.json();

        const convertToNumber = (value: number | string | undefined) =>
          typeof value === "string" ? parseFloat(value) || 0 : value ?? 0;

        const prasaranaItems: PrasaranaItem[] = (
          (result.prasaranaItems || []) as ReportApiPrasaranaItem[]
        ).map((item) => ({
          _id: item._id,
          prasarana: item.prasarana || "",
          kodeBarang: item.kodeBarang || "",
          lokasi: item.lokasi || "",
          latitude: convertToNumber(item.latitude),
          longitude: convertToNumber(item.longitude),
          totalKerusakanDanKerugian: convertToNumber(
            item.totalKerusakanDanKerugian
          ),
          kerusakan: {
            berat: Boolean(item.kerusakan?.berat),
            sedang: Boolean(item.kerusakan?.sedang),
            ringan: Boolean(item.kerusakan?.ringan),
          },
          dataKerusakan: {
            berat: convertToNumber(item.dataKerusakan?.berat || 0),
            sedang: convertToNumber(item.dataKerusakan?.sedang || 0),
            ringan: convertToNumber(item.dataKerusakan?.ringan || 0),
          },
          nilaiKerusakanKategori: {
            berat: convertToNumber(item.nilaiKerusakanKategori?.berat || 0),
            sedang: convertToNumber(item.nilaiKerusakanKategori?.sedang || 0),
            ringan: convertToNumber(item.nilaiKerusakanKategori?.ringan || 0),
          },
          luasRataRata: convertToNumber(item.luasRataRata),
          satuan: item.satuan || "",
          hargaSatuan: convertToNumber(item.hargaSatuan),
          perkiraanKerusakan: convertToNumber(item.perkiraanKerusakan),
          perkiraanKerugian: convertToNumber(item.perkiraanKerugian),
          keterangan: item.keterangan || "",
          images: item.images || [],
        }));

        setData({
          title: result.title || "",
          sektor: result.sektor || "",
          subsektor: result.subsektor || "",
          sarana: result.sarana || "",
          prasaranaItems,
          keterangan: result.keterangan || "",
        });

        const initialPreviewState: Record<number, boolean> = {};
        prasaranaItems.forEach((_, index: number) => {
          initialPreviewState[index] = false;
        });
        setShowImagePreviews(initialPreviewState);
      } catch (error) {
        console.error("Gagal mengambil data:", error);
        Swal.fire({
          title: "Gagal!",
          text: "Tidak dapat mengambil data.",
          icon: "error",
          confirmButtonColor: "#F15A24",
        });
      } finally {
        setIsFetching(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  useEffect(() => {
    if (data.sarana === "Transportasi Darat" && currentPrasarana.prasarana) {
      const matched = dataJalan.find(
        (item) => item.judul === currentPrasarana.prasarana
      );
      if (matched) {
        setCurrentPrasarana((prev) => ({
          ...prev,
          kodeBarang: matched.kode,
        }));
      }
    } else {
      setCurrentPrasarana((prev) => ({
        ...prev,
        kodeBarang: "",
      }));
    }
  }, [data.sarana, currentPrasarana.prasarana]);

  useEffect(() => {
    const perkiraanKerusakan =
      currentPrasarana.nilaiKerusakanKategori.berat +
      currentPrasarana.nilaiKerusakanKategori.sedang +
      currentPrasarana.nilaiKerusakanKategori.ringan;

    const total = perkiraanKerusakan + currentPrasarana.perkiraanKerugian;

    setCurrentPrasarana((prev) => ({
      ...prev,
      perkiraanKerusakan,
      totalKerusakanDanKerugian: total,
    }));

    setFormattedValues((prev) => ({
      ...prev,
      perkiraanKerusakan: formatRupiah(String(perkiraanKerusakan)),
      totalKerusakanDanKerugian: formatRupiah(String(total)),
    }));
  }, [
    currentPrasarana.nilaiKerusakanKategori.berat,
    currentPrasarana.nilaiKerusakanKategori.sedang,
    currentPrasarana.nilaiKerusakanKategori.ringan,
    currentPrasarana.dataKerusakan.berat,
    currentPrasarana.dataKerusakan.sedang,
    currentPrasarana.dataKerusakan.ringan,
    currentPrasarana.perkiraanKerugian,
  ]);

  const resetCurrentPrasarana = () => {
    setCurrentPrasarana(initialPrasaranaState);
    setFormattedValues(initialFormattedValues);
  };

  const updateFormattedValues = (item: PrasaranaItem) => {
    setFormattedValues({
      dataBerat: item.dataKerusakan.berat.toString(),
      dataSedang: item.dataKerusakan.sedang.toString(),
      dataRingan: item.dataKerusakan.ringan.toString(),
      nilaiBerat: formatRupiah(item.nilaiKerusakanKategori.berat.toString()),
      nilaiSedang: formatRupiah(item.nilaiKerusakanKategori.sedang.toString()),
      nilaiRingan: formatRupiah(item.nilaiKerusakanKategori.ringan.toString()),
      perkiraanKerusakan: formatRupiah(item.perkiraanKerusakan.toString()),
      perkiraanKerugian: formatRupiah(item.perkiraanKerugian.toString()),
      totalKerusakanDanKerugian: formatRupiah(
        item.totalKerusakanDanKerugian.toString()
      ),
    });
  };

  const addOrUpdatePrasarana = () => {
    if (!currentPrasarana.prasarana) {
      Swal.fire({
        title: "Peringatan",
        text: "Prasarana harus diisi",
        icon: "warning",
        confirmButtonColor: "#F15A24",
      });
      return;
    }

    const total =
      currentPrasarana.perkiraanKerusakan + currentPrasarana.perkiraanKerugian;

    const prasaranaWithTotal = {
      ...currentPrasarana,
      totalKerusakanDanKerugian: total,
    };

    if (editingIndex !== null && editingIndex < data.prasaranaItems.length) {
      setData((prev) => ({
        ...prev,
        prasaranaItems: prev.prasaranaItems.map((item, index) =>
          index === editingIndex ? prasaranaWithTotal : item
        ),
      }));
    } else {
      setData((prev) => ({
        ...prev,
        prasaranaItems: [...prev.prasaranaItems, prasaranaWithTotal],
      }));
    }

    resetCurrentPrasarana();
    setEditingIndex(null);
    setImagePreviews([]);
  };

  const removePrasarana = (index: number) => {
    Swal.fire({
      title: "Apakah Anda yakin?",
      text: "Data prasarana akan dihapus permanen!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#F15A24",
      cancelButtonColor: "#6B7280",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    }).then((result) => {
      if (result.isConfirmed) {
        setData((prev) => ({
          ...prev,
          prasaranaItems: prev.prasaranaItems.filter((_, i) => i !== index),
        }));

        setShowImagePreviews((prev) => {
          const newState = { ...prev };
          delete newState[index];
          const updatedState: Record<number, boolean> = {};
          Object.keys(newState).forEach((key, i) => {
            updatedState[i] = newState[Number(key)];
          });
          return updatedState;
        });

        if (editingIndex === index) {
          resetCurrentPrasarana();
          setEditingIndex(null);
        } else if (editingIndex !== null && editingIndex > index) {
          setEditingIndex(editingIndex - 1);
        }

        Swal.fire({
          title: "Dihapus!",
          text: "Data prasarana telah dihapus.",
          icon: "success",
          confirmButtonColor: "#F15A24",
        });
      }
    });
  };

  const toggleImagePreviews = (index: number) => {
    setShowImagePreviews((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const editPrasarana = (index: number) => {
    const itemToEdit = data.prasaranaItems[index];
    setCurrentPrasarana(itemToEdit);
    setEditingIndex(index);
    updateFormattedValues(itemToEdit);

    const previews = itemToEdit.images.map((img) => {
      if (typeof img === "string") {
        return {
          file: img,
          url: `${import.meta.env.VITE_BACKEND_URL}/${img.replace(/\\/g, "/")}`,
        };
      } else {
        return {
          file: img,
          url: URL.createObjectURL(img),
        };
      }
    });
    setImagePreviews(previews);
  };

  const cancelEdit = () => {
    resetCurrentPrasarana();
    setEditingIndex(null);
    setImagePreviews([]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const isEmpty =
      !data.title ||
      !data.sektor ||
      !data.subsektor ||
      !data.sarana ||
      data.prasaranaItems.length === 0;

    if (isEmpty) {
      Swal.fire({
        title: "Gagal",
        text: "Semua field wajib diisi dan minimal 1 prasarana ditambahkan.",
        icon: "error",
        confirmButtonColor: "#F15A24",
      });
      return;
    }

    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("sektor", data.sektor);
    formData.append("subsektor", data.subsektor);
    formData.append("sarana", data.sarana);
    formData.append("keterangan", data.keterangan);

    formData.append("prasaranaItems", JSON.stringify(data.prasaranaItems));

    data.prasaranaItems.forEach((item, index) => {
      item.images.forEach((img, i) => {
        if (img instanceof File) {
          formData.append(`prasarana_${index}_img_${i}`, img);
        }
      });
    });

    try {
      setIsSubmitting(true);
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/report/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: formData,
        }
      );

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Gagal mengupdate data");
      }

      Swal.fire({
        title: "Berhasil!",
        text: "Data berhasil diupdate.",
        icon: "success",
        confirmButtonColor: "#F15A24",
      }).then(() => navigate("/dashboard"));
    } catch (err) {
      console.error("Error:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Gagal mengupdate data.";
      Swal.fire({
        title: "Gagal!",
        text: errorMessage,
        icon: "error",
        confirmButtonColor: "#F15A24",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const target = e.target as
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement;
    const { name, value, type } = target;
    const checked =
      type === "checkbox" ? (target as HTMLInputElement).checked : undefined;

    if (name.startsWith("prasarana.")) {
      const fieldName = name.split(".")[1];
      setCurrentPrasarana((prev) => ({
        ...prev,
        [fieldName]: value,
      }));
      return;
    }

    if (["berat", "sedang", "ringan"].includes(name)) {
      setCurrentPrasarana((prev) => ({
        ...prev,
        kerusakan: {
          ...prev.kerusakan,
          [name]: checked,
        },
      }));
      return;
    }

    if (["nilaiBerat", "nilaiSedang", "nilaiRingan"].includes(name)) {
      const rawValue = value.replace(/[^0-9]/g, "");
      const numericValue = Number(rawValue);
      const kategori = name.replace("nilai", "").toLowerCase();

      setCurrentPrasarana((prev) => ({
        ...prev,
        nilaiKerusakanKategori: {
          ...prev.nilaiKerusakanKategori,
          [kategori]: numericValue,
        },
      }));

      setFormattedValues((prev) => ({
        ...prev,
        [name]: formatRupiah(value),
      }));
      return;
    }

    if (["dataBerat", "dataSedang", "dataRingan"].includes(name)) {
      const kategori = name.replace("data", "").toLowerCase();
      const numericValue = Number(value);

      setCurrentPrasarana((prev) => ({
        ...prev,
        dataKerusakan: {
          ...prev.dataKerusakan,
          [kategori]: numericValue,
        },
      }));
      return;
    }

    if (name === "perkiraanKerugian") {
      const rawValue = value.replace(/[^0-9]/g, "");
      const numericValue = Number(rawValue);

      setCurrentPrasarana((prev) => ({
        ...prev,
        perkiraanKerugian: numericValue,
      }));

      setFormattedValues((prev) => ({
        ...prev,
        perkiraanKerugian: formatRupiah(value),
      }));
      return;
    }

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const validFiles = Array.from(files).filter(
      (file) => file.size <= 1024 * 1024
    );

    if (validFiles.length !== files.length) {
      Swal.fire({
        icon: "error",
        title: "Ukuran gambar terlalu besar",
        text: "Beberapa gambar melebihi batas 1MB dan tidak diunggah.",
        confirmButtonColor: "#F15A24",
      });
    }

    setCurrentPrasarana((prev) => ({
      ...prev,
      images: [...prev.images, ...validFiles],
    }));

    const newPreviews = validFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setImagePreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeImage = (index: number) => {
    setCurrentPrasarana((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const getSaranaOptions = (): string[] => {
    if (data.sektor === "PERMUKIMAN" && data.subsektor === "Perumahan") {
      return ["Perumahan"];
    }
    if (data.sektor === "INFRASTRUKTUR") {
      if (data.subsektor === "Transportasi") return ["Transportasi Darat"];
      if (data.subsektor === "Energi") return ["Ketenagalistrikan"];
      if (data.subsektor === "Air dan Sanitasi") return ["Sarana Air Bersih"];
    }
    if (data.sektor === "EKONOMI PRODUKTIF") {
      if (data.subsektor === "Pertanian, Perkebunan dan Peternakan")
        return ["Pertanian", "Peternakan"];
    }
    return [];
  };

  const getPrasaranaOptions = (): string[] => {
    if (data.sektor === "PERMUKIMAN" && data.subsektor === "Perumahan") {
      return ["Rumah Permanen", "Rumah Semi Permanen", "Rumah Non Permanen"];
    }

    if (data.sektor === "INFRASTRUKTUR" && data.subsektor === "Transportasi") {
      return dataJalan.map((item) => item.judul);
    }

    return [];
  };

  const severityConfig = [
    {
      key: "berat" as const,
      label: "Berat",
      activeClasses: "bg-red-50 border-red-300 text-red-700 ring-1 ring-red-200",
      dotClass: "bg-red-500",
    },
    {
      key: "sedang" as const,
      label: "Sedang",
      activeClasses:
        "bg-amber-50 border-amber-300 text-amber-700 ring-1 ring-amber-200",
      dotClass: "bg-amber-500",
    },
    {
      key: "ringan" as const,
      label: "Ringan",
      activeClasses:
        "bg-emerald-50 border-emerald-300 text-emerald-700 ring-1 ring-emerald-200",
      dotClass: "bg-emerald-500",
    },
  ];

  const selectClass =
    "w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent transition-all disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF4E6] via-[#F8FAFC] to-[#EEF2F7] py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* Top Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-start gap-3.5">
            <Link
              to="/dashboard"
              aria-label="Kembali ke Dashboard"
              className="mt-0.5 h-10 w-10 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-[#F15A24] hover:border-orange-200 flex items-center justify-center shadow-sm transition-colors shrink-0"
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
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                  Revisi Laporan Kerusakan
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-200">
                  Mode Revisi
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Perbarui informasi laporan, edit data prasarana, serta lengkapi
                dokumentasi foto
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-xl bg-white border border-orange-200/80 shadow-sm text-xs sm:text-sm font-semibold text-gray-700">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F15A24]" />
            <span>{data.prasaranaItems.length} Item Prasarana</span>
          </div>
        </div>

        {isFetching ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-16 flex flex-col items-center justify-center gap-3">
            <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-[#F15A24] border-r-transparent" />
            <span className="text-sm font-medium text-gray-500">
              Memuat data laporan untuk direvisi...
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Card 1: Detail Laporan */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200/90 overflow-hidden">
              <SectionHeader
                step={1}
                title="Detail Laporan"
                subtitle="Periksa dan perbarui judul serta klasifikasi sektor, sub sektor, dan sarana"
              />

              <div className="p-5 sm:p-6 space-y-5">
                <InputField
                  label="Judul Laporan"
                  name="title"
                  value={data.title}
                  onChange={handleChange}
                  placeholder="Masukkan judul laporan"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                  {/* Sektor Dropdown */}
                  <div>
                    <label
                      htmlFor="sektor"
                      className="block text-sm font-semibold text-gray-700 mb-1.5"
                    >
                      Sektor
                    </label>
                    <select
                      id="sektor"
                      name="sektor"
                      value={data.sektor}
                      onChange={(e) =>
                        setData((prev) => ({ ...prev, sektor: e.target.value }))
                      }
                      className={selectClass}
                    >
                      <option value="">-- Pilih Sektor --</option>
                      <option value="PERMUKIMAN">PERMUKIMAN</option>
                      <option value="INFRASTRUKTUR">INFRASTRUKTUR</option>
                      <option value="EKONOMI PRODUKTIF">
                        EKONOMI PRODUKTIF
                      </option>
                      <option value="SOSIAL">SOSIAL</option>
                      <option value="LINTAS SEKTOR">LINTAS SEKTOR</option>
                    </select>
                  </div>

                  {/* Sub Sektor Dropdown */}
                  <div>
                    <label
                      htmlFor="subsektor"
                      className="block text-sm font-semibold text-gray-700 mb-1.5"
                    >
                      Sub Sektor
                    </label>
                    <select
                      id="subsektor"
                      name="subsektor"
                      value={data.subsektor}
                      onChange={(e) => {
                        setData((prev) => ({
                          ...prev,
                          subsektor: e.target.value,
                          sarana: "",
                          prasaranaItems: [],
                        }));
                        resetCurrentPrasarana();
                        setEditingIndex(null);
                      }}
                      className={selectClass}
                      disabled={!data.sektor}
                    >
                      <option value="">-- Pilih Sub Sektor --</option>
                      {(subsektorOptions[data.sektor] || []).map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Sarana Section */}
                  <div>
                    {getSaranaOptions().length > 0 ? (
                      <div>
                        <label
                          htmlFor="sarana"
                          className="block text-sm font-semibold text-gray-700 mb-1.5"
                        >
                          Sarana
                        </label>
                        <select
                          id="sarana"
                          name="sarana"
                          value={data.sarana}
                          onChange={(e) => {
                            setData((prev) => ({
                              ...prev,
                              sarana: e.target.value,
                              prasaranaItems: [],
                            }));
                            resetCurrentPrasarana();
                            setEditingIndex(null);
                          }}
                          className={selectClass}
                        >
                          <option value="">-- Pilih Sarana --</option>
                          {getSaranaOptions().map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <InputField
                        label="Sarana"
                        name="sarana"
                        value={data.sarana}
                        onChange={handleChange}
                        placeholder="Masukkan nama sarana"
                      />
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Card 2: Daftar Prasarana */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-200/90 overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-[#F15A24] text-white text-sm font-bold flex items-center justify-center shrink-0 shadow-sm">
                    2
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-gray-900">
                      Daftar Prasarana ({data.prasaranaItems.length})
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Klik Edit untuk merevisi item prasarana atau tambahkan
                      item baru
                    </p>
                  </div>
                </div>

                {editingIndex === null && (
                  <button
                    type="button"
                    onClick={() => {
                      resetCurrentPrasarana();
                      setImagePreviews([]);
                      setEditingIndex(data.prasaranaItems.length);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#2C2F4A] hover:bg-[#1f2238] text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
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
                    Tambah Prasarana Baru
                  </button>
                )}
              </div>

              <div className="p-5 sm:p-6">
                {data.prasaranaItems.length > 0 ? (
                  <div className="space-y-4">
                    {data.prasaranaItems.map((item, index) => {
                      const isBeingEdited = editingIndex === index;
                      return (
                        <div
                          key={index}
                          className={`border p-4 rounded-xl transition-all ${
                            isBeingEdited
                              ? "border-blue-400 bg-blue-50/50 ring-1 ring-blue-200"
                              : "border-gray-200 bg-gray-50/50 hover:border-orange-200"
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="h-6 w-6 rounded-full bg-orange-100 text-[#F15A24] text-xs font-bold flex items-center justify-center shrink-0">
                                {index + 1}
                              </span>
                              <h3 className="font-bold text-gray-900 text-sm sm:text-base truncate">
                                {item.prasarana}
                              </h3>
                              {isBeingEdited && (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-700">
                                  Sedang Diedit
                                </span>
                              )}
                            </div>

                            {!isBeingEdited && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => editPrasarana(index)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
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
                                <button
                                  type="button"
                                  onClick={() => removePrasarana(index)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-600 hover:text-white transition-colors"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-3.5 w-3.5"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  Hapus
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
                            <div className="bg-white p-2.5 rounded-lg border border-gray-100">
                              <span className="block text-[11px] font-medium uppercase tracking-wider text-gray-400">
                                Kode Barang
                              </span>
                              <span className="font-semibold text-gray-800">
                                {item.kodeBarang || "-"}
                              </span>
                            </div>
                            <div className="bg-white p-2.5 rounded-lg border border-gray-100">
                              <span className="block text-[11px] font-medium uppercase tracking-wider text-gray-400">
                                Lokasi
                              </span>
                              <span className="font-medium text-gray-800">
                                {item.lokasi || "-"}
                              </span>
                            </div>
                            <div className="bg-white p-2.5 rounded-lg border border-gray-100">
                              <span className="block text-[11px] font-medium uppercase tracking-wider text-gray-400">
                                Dokumentasi
                              </span>
                              <span className="font-medium text-gray-700">
                                {item.images.length} foto tersimpan
                              </span>
                            </div>
                            <div className="bg-orange-50/70 p-2.5 rounded-lg border border-orange-100">
                              <span className="block text-[11px] font-medium uppercase tracking-wider text-[#F15A24]">
                                Total Kerusakan & Kerugian
                              </span>
                              <span className="font-bold text-gray-900">
                                {formatRupiah(
                                  item.totalKerusakanDanKerugian.toString()
                                )}
                              </span>
                            </div>
                          </div>

                          {/* Toggle Image Previews Button */}
                          {item.images.length > 0 && (
                            <div className="mt-3">
                              <button
                                type="button"
                                onClick={() => toggleImagePreviews(index)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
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
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                                {showImagePreviews[index]
                                  ? "Sembunyikan Gambar"
                                  : `Tampilkan Gambar (${item.images.length})`}
                              </button>
                            </div>
                          )}

                          {/* Image Previews */}
                          {showImagePreviews[index] && item.images.length > 0 && (
                            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                              {item.images.map((img, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-xl overflow-hidden border border-gray-200 bg-gray-100"
                                >
                                  <img
                                    src={
                                      typeof img === "string"
                                        ? `${
                                            import.meta.env.VITE_BACKEND_URL
                                          }/${img.replace(/\\/g, "/")}`
                                        : URL.createObjectURL(img)
                                    }
                                    alt={`preview-${idx}`}
                                    className="w-full h-24 object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-10 text-sm text-gray-500 border border-dashed border-gray-300 rounded-xl bg-gray-50/50">
                    Belum ada prasarana yang ditambahkan. Klik{" "}
                    <span className="font-semibold text-gray-700">
                      Tambah Prasarana Baru
                    </span>{" "}
                    untuk menambahkan item.
                  </div>
                )}
              </div>
            </section>

            {/* Card 3: Edit/Create Prasarana Form */}
            {editingIndex !== null && (
              <section className="bg-white rounded-2xl shadow-md border-2 border-orange-200 overflow-hidden">
                <SectionHeader
                  step={3}
                  title={
                    editingIndex >= data.prasaranaItems.length
                      ? "Tambah Prasarana Baru"
                      : `Edit Prasarana #${editingIndex + 1}`
                  }
                  subtitle="Perbarui rincian item prasarana, nilai kerusakan, dan foto dokumentasi"
                />

                <div className="p-5 sm:p-6 space-y-6">
                  {/* Identitas & Lokasi */}
                  <div className="bg-gray-50/70 rounded-xl border border-gray-200/80 p-4 sm:p-5 space-y-4">
                    <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                      Identitas & Lokasi Barang
                    </h3>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        Prasarana
                      </label>
                      {(data.sektor === "INFRASTRUKTUR" &&
                        (data.subsektor === "Energi" ||
                          data.subsektor === "Air dan Sanitasi")) ||
                      (data.sektor === "EKONOMI PRODUKTIF" &&
                        (data.sarana === "Pertanian" ||
                          data.sarana === "Peternakan")) ||
                      getPrasaranaOptions().length === 0 ? (
                        <input
                          type="text"
                          value={currentPrasarana.prasarana}
                          onChange={(e) =>
                            setCurrentPrasarana((prev) => ({
                              ...prev,
                              prasarana: e.target.value,
                            }))
                          }
                          placeholder="Masukkan nama prasarana"
                          className={selectClass}
                        />
                      ) : (
                        <select
                          value={currentPrasarana.prasarana}
                          onChange={(e) =>
                            setCurrentPrasarana((prev) => ({
                              ...prev,
                              prasarana: e.target.value,
                            }))
                          }
                          className={selectClass}
                        >
                          <option value="">-- Pilih Prasarana --</option>
                          {data.sarana === "Transportasi Darat"
                            ? [...dataJalan]
                                .sort((a, b) => a.judul.localeCompare(b.judul))
                                .map((item) => (
                                  <option key={item.kode} value={item.judul}>
                                    {item.judul}
                                  </option>
                                ))
                            : getPrasaranaOptions().map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                        </select>
                      )}
                    </div>

                    {data.sarana === "Transportasi Darat" &&
                      currentPrasarana.prasarana && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                              Kode Barang
                            </label>
                            <input
                              type="text"
                              readOnly
                              value={currentPrasarana.kodeBarang}
                              className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm bg-gray-100 text-gray-600 cursor-not-allowed"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                              Pilih Lokasi Barang
                            </label>
                            <select
                              value={currentPrasarana.lokasi}
                              onChange={(e) =>
                                setCurrentPrasarana((prev) => ({
                                  ...prev,
                                  lokasi: e.target.value,
                                }))
                              }
                              className={selectClass}
                            >
                              <option value="">-- Pilih Lokasi --</option>
                              {(() => {
                                const lokasiList =
                                  dataJalan.find(
                                    (item) =>
                                      item.judul === currentPrasarana.prasarana
                                  )?.lokasiBarang || [];

                                return lokasiList
                                  .slice()
                                  .sort((a, b) => a.localeCompare(b))
                                  .map((lokasiBarang, idx) => (
                                    <option key={idx} value={lokasiBarang}>
                                      {lokasiBarang}
                                    </option>
                                  ));
                              })()}
                            </select>
                          </div>
                        </div>
                      )}

                    {data.sarana && data.sarana !== "Transportasi Darat" && (
                      <InputField
                        label="Lokasi"
                        name="prasarana.lokasi"
                        value={currentPrasarana.lokasi}
                        onChange={handleChange}
                        placeholder="Masukkan lokasi barang"
                      />
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputField
                        label="Latitude"
                        name="prasarana.latitude"
                        type="number"
                        value={currentPrasarana.latitude}
                        onChange={handleChange}
                      />

                      <InputField
                        label="Longitude"
                        name="prasarana.longitude"
                        type="number"
                        value={currentPrasarana.longitude}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  {/* Data Kerusakan */}
                  <div className="bg-gray-50/70 rounded-xl border border-gray-200/80 p-4 sm:p-5 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                        Data Kerusakan
                      </h3>
                      <span className="text-xs text-gray-500">
                        Pilih tingkat kerusakan untuk memperbarui nilai
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Tingkat Kerusakan
                        </label>
                        <div className="grid grid-cols-3 gap-2.5">
                          {severityConfig.map((level) => {
                            const isChecked =
                              currentPrasarana.kerusakan[level.key];
                            return (
                              <label
                                key={level.key}
                                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer transition-all ${
                                  isChecked
                                    ? level.activeClasses
                                    : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  name={level.key}
                                  checked={isChecked}
                                  onChange={handleChange}
                                  className="h-4 w-4 text-[#F15A24] focus:ring-[#F15A24] border-gray-300 rounded"
                                />
                                <span
                                  className={`h-2 w-2 rounded-full hidden sm:inline-block ${level.dotClass}`}
                                />
                                <span>{level.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <InputField
                        label="Satuan"
                        name="prasarana.satuan"
                        value={currentPrasarana.satuan}
                        onChange={handleChange}
                      />
                    </div>

                    {(currentPrasarana.kerusakan.berat ||
                      currentPrasarana.kerusakan.sedang ||
                      currentPrasarana.kerusakan.ringan) && (
                      <div className="space-y-3 pt-1">
                        {currentPrasarana.kerusakan.berat && (
                          <div className="bg-white rounded-xl border border-red-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField
                              label="Data Kerusakan Berat"
                              name="dataBerat"
                              value={currentPrasarana.dataKerusakan.berat}
                              onChange={handleChange}
                            />
                            <InputField
                              label="Nilai Kerusakan Berat (Rp)"
                              name="nilaiBerat"
                              value={formattedValues.nilaiBerat}
                              onChange={handleChange}
                            />
                          </div>
                        )}

                        {currentPrasarana.kerusakan.sedang && (
                          <div className="bg-white rounded-xl border border-amber-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField
                              label="Data Kerusakan Sedang"
                              name="dataSedang"
                              value={currentPrasarana.dataKerusakan.sedang}
                              onChange={handleChange}
                            />
                            <InputField
                              label="Nilai Kerusakan Sedang (Rp)"
                              name="nilaiSedang"
                              value={formattedValues.nilaiSedang}
                              onChange={handleChange}
                            />
                          </div>
                        )}

                        {currentPrasarana.kerusakan.ringan && (
                          <div className="bg-white rounded-xl border border-emerald-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InputField
                              label="Data Kerusakan Ringan"
                              name="dataRingan"
                              value={currentPrasarana.dataKerusakan.ringan}
                              onChange={handleChange}
                            />
                            <InputField
                              label="Nilai Kerusakan Ringan (Rp)"
                              name="nilaiRingan"
                              value={formattedValues.nilaiRingan}
                              onChange={handleChange}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Detail Barang & Estimasi */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="bg-gray-50/70 rounded-xl border border-gray-200/80 p-4 sm:p-5 space-y-4">
                      <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                        Detail Barang
                      </h3>
                      <InputField
                        label="Luas/Jumlah Rata-Rata"
                        name="prasarana.luasRataRata"
                        type="number"
                        value={currentPrasarana.luasRataRata}
                        onChange={handleChange}
                      />
                      <InputField
                        label="Harga Satuan"
                        name="prasarana.hargaSatuan"
                        type="number"
                        value={currentPrasarana.hargaSatuan}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="bg-orange-50/40 rounded-xl border border-orange-200/80 p-4 sm:p-5 space-y-4">
                      <h3 className="text-sm font-bold text-[#F15A24] uppercase tracking-wider">
                        Perkiraan Kerusakan & Kerugian
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField
                          label="Perkiraan Kerusakan (Rp)"
                          name="perkiraanKerusakan"
                          value={formattedValues.perkiraanKerusakan}
                          readOnly
                        />
                        <InputField
                          label="Perkiraan Kerugian (Rp)"
                          name="perkiraanKerugian"
                          value={formattedValues.perkiraanKerugian}
                          onChange={handleChange}
                        />
                      </div>
                      <InputField
                        label="Total Kerusakan dan Kerugian (Rp)"
                        name="totalKerusakanDanKerugian"
                        value={formatRupiah(
                          currentPrasarana.totalKerusakanDanKerugian.toString()
                        )}
                        disabled
                        highlight
                      />
                    </div>
                  </div>

                  {/* Keterangan */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Keterangan
                    </label>
                    <textarea
                      name="prasarana.keterangan"
                      value={currentPrasarana.keterangan}
                      onChange={(e) => handleChange(e)}
                      rows={3}
                      className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent transition-all"
                      placeholder="Masukkan keterangan tambahan..."
                    />
                  </div>

                  {/* Image Upload Section */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-sm font-semibold text-gray-700">
                        Dokumentasi Foto (boleh lebih dari satu)
                      </label>
                      {imagePreviews.length > 0 && (
                        <span className="text-xs font-semibold text-[#F15A24]">
                          {imagePreviews.length} foto
                        </span>
                      )}
                    </div>

                    <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-orange-200 border-dashed rounded-2xl cursor-pointer bg-orange-50/25 hover:bg-orange-50/60 hover:border-[#F15A24] transition-all">
                      <div className="flex flex-col items-center justify-center px-4 text-center">
                        <div className="h-10 w-10 rounded-xl bg-orange-100 text-[#F15A24] flex items-center justify-center mb-2">
                          <svg
                            className="w-5 h-5"
                            aria-hidden="true"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 20 16"
                          >
                            <path
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                            />
                          </svg>
                        </div>
                        <p className="text-sm font-semibold text-gray-700">
                          Klik untuk unggah foto tambahan
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          PNG, JPG, JPEG • Maksimal 1MB per file
                        </p>
                      </div>
                      <input
                        type="file"
                        name="images"
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>

                    {imagePreviews.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {imagePreviews.map((preview, idx) => (
                          <div
                            key={idx}
                            className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-100 shadow-sm"
                          >
                            <img
                              src={preview.url}
                              alt={`preview-${idx}`}
                              className="w-full h-32 object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  "https://via.placeholder.com/150";
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              aria-label="Hapus foto"
                              className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow-md transition-colors"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-3.5 w-3.5"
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
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm font-semibold transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={addOrUpdatePrasarana}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors shadow-sm"
                    >
                      {editingIndex >= data.prasaranaItems.length
                        ? "Tambahkan"
                        : "Update Prasarana"}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Form Actions */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-xs sm:text-sm text-gray-500">
                Total{" "}
                <span className="font-bold text-gray-800">
                  {data.prasaranaItems.length}
                </span>{" "}
                item prasarana pada laporan revisi ini.
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Link to="/dashboard" className="flex-1 sm:flex-initial">
                  <button
                    type="button"
                    className="w-full px-5 py-2.5 border border-gray-300 rounded-xl shadow-sm text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                  >
                    Kembali
                  </button>
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 border border-transparent rounded-xl shadow-md shadow-orange-500/20 text-sm font-semibold bg-[#F15A24] text-white hover:bg-orange-600 disabled:opacity-60 transition-all"
                >
                  {isSubmitting && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
                  )}
                  {isSubmitting ? "Memperbarui..." : "Update Laporan"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

const SectionHeader = ({
  step,
  title,
  subtitle,
}: {
  step: number;
  title: string;
  subtitle?: string;
}) => (
  <div className="px-5 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/70 flex items-center gap-3">
    <div className="h-8 w-8 rounded-lg bg-[#F15A24] text-white text-sm font-bold flex items-center justify-center shrink-0 shadow-sm">
      {step}
    </div>
    <div>
      <h2 className="text-base sm:text-lg font-bold text-gray-900">{title}</h2>
      {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
    </div>
  </div>
);

const InputField = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  disabled = false,
  readOnly = false,
  placeholder = "",
  highlight = false,
}: InputFieldProps) => (
  <div>
    <label
      htmlFor={name}
      className="block text-sm font-semibold text-gray-700 mb-1.5"
    >
      {label}
    </label>
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      disabled={disabled}
      readOnly={readOnly}
      placeholder={placeholder}
      className={`w-full border rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#F15A24] focus:border-transparent ${
        highlight
          ? "bg-orange-100/70 border-orange-300 font-bold text-gray-900"
          : disabled
          ? "bg-gray-100 border-gray-200 text-gray-600 font-medium cursor-not-allowed"
          : readOnly
          ? "bg-gray-50 border-gray-300 text-gray-700 cursor-not-allowed"
          : "bg-white border-gray-300 text-gray-900"
      }`}
    />
  </div>
);
