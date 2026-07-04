/* ==========================================================
   BayarKita — data.js
   Seluruh data di file ini adalah data SIMULASI (dummy).
   Tidak terhubung ke sistem PLN/PDAM/kampus/provider yang nyata.
   ========================================================== */

const billData = {
  pln: {
    "112233445566": { name: "Dita Ramadhani", info: "Jl. Melati No. 12, Tangerang", period: "Juni 2026", amount: 245000, fine: 0, due: "2026-07-20" },
    "223344556677": { name: "Budi Santoso", info: "Jl. Kenanga No. 5, Tangerang", period: "Juni 2026", amount: 512000, fine: 15000, due: "2026-07-15" },
    "334455667788": { name: "Siti Nurhaliza", info: "Jl. Anggrek No. 8, Serpong", period: "Juni 2026", amount: 189000, fine: 0, due: "2026-07-22" },
    "445566778899": { name: "Ahmad Fauzi", info: "Jl. Mawar No. 21, BSD", period: "Juni 2026", amount: 730000, fine: 25000, due: "2026-07-10" },
    "556677889900": { name: "Rina Wijaya", info: "Jl. Dahlia No. 3, Ciputat", period: "Juni 2026", amount: 302500, fine: 0, due: "2026-07-25" }
  },
  pdam: {
    "88112233": { name: "Dita Ramadhani", info: "Jl. Melati No. 12, Tangerang", period: "Juni 2026", amount: 87000, fine: 0, due: "2026-07-18" },
    "88223344": { name: "Yusuf Prasetyo", info: "Jl. Cempaka No. 9, Tangerang", period: "Juni 2026", amount: 112000, fine: 5000, due: "2026-07-12" },
    "88334455": { name: "Lestari Handayani", info: "Jl. Flamboyan No. 14, Serpong", period: "Juni 2026", amount: 65500, fine: 0, due: "2026-07-28" }
  },
  internet: {
    "IN0012345": { name: "Dita Ramadhani", info: "Paket Home 30 Mbps", period: "Juli 2026", amount: 305000, fine: 0, due: "2026-07-15" },
    "IN0023456": { name: "Reza Pratama", info: "Paket Home 50 Mbps", period: "Juli 2026", amount: 425000, fine: 20000, due: "2026-07-08" },
    "IN0034567": { name: "Nadia Kusuma", info: "Paket Home 20 Mbps", period: "Juli 2026", amount: 250000, fine: 0, due: "2026-07-20" }
  },
  seminar: {
    "SEM2026-001": { name: "Webinar UI/UX Fundamentals", info: "Peserta: Dita Ramadhani", period: "12 Juli 2026", amount: 150000, fine: 0, due: "2026-07-11" },
    "SEM2026-002": { name: "Workshop Data Science Batch 4", info: "Peserta: Umum", period: "18 Juli 2026", amount: 275000, fine: 0, due: "2026-07-17" },
    "SEM2026-003": { name: "Seminar Nasional Teknologi", info: "Peserta: Mahasiswa", period: "25 Juli 2026", amount: 75000, fine: 0, due: "2026-07-24" }
  },
  spp: {
    "202310001": {
      name: "Dita Ramadhani",
      prodi: "Teknik Informatika",
      semester: "Ganjil 2025/2026",
      items: [
        { no: 1, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2500000, status: "unpaid" },
        { no: 2, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2500000, status: "unpaid" },
        { no: 3, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2500000, status: "paid" },
        { no: 4, desc: "Biaya Praktikum Lab RPL", amount: 450000, status: "unpaid" },
        { no: 5, desc: "Biaya Sertifikasi Kompetensi", amount: 350000, status: "unpaid" },
        { no: 6, desc: "Biaya Kemahasiswaan &amp; Almamater", amount: 200000, status: "paid" },
        { no: 7, desc: "Dana Pengembangan Fasilitas", amount: 300000, status: "unpaid" }
      ]
    },
    "202210045": {
      name: "Ahmad Fauzi",
      prodi: "Sistem Informasi",
      semester: "Ganjil 2025/2026",
      items: [
        { no: 1, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2200000, status: "paid" },
        { no: 2, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2200000, status: "unpaid" },
        { no: 3, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2200000, status: "unpaid" },
        { no: 4, desc: "Biaya Praktikum Basis Data", amount: 300000, status: "unpaid" },
        { no: 5, desc: "Biaya Ujian Komprehensif", amount: 400000, status: "unpaid" },
        { no: 6, desc: "Biaya Kemahasiswaan &amp; Almamater", amount: 200000, status: "unpaid" }
      ]
    },
    "202410078": {
      name: "Nadia Kusuma",
      prodi: "Desain Komunikasi Visual",
      semester: "Ganjil 2025/2026",
      items: [
        { no: 1, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2800000, status: "unpaid" },
        { no: 2, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2800000, status: "unpaid" },
        { no: 3, desc: "Biaya Praktikum Studio Desain", amount: 500000, status: "unpaid" },
        { no: 4, desc: "Biaya Kemahasiswaan &amp; Almamater", amount: 200000, status: "paid" },
        { no: 5, desc: "Dana Pengembangan Fasilitas", amount: 300000, status: "unpaid" },
        { no: 6, desc: "Biaya Sertifikasi Kompetensi", amount: 350000, status: "unpaid" }
      ]
    }
  },
  billCodes: {
    "986248962486438": { desc: "Tagihan UTS", semester: "20252", status: "Belum Lunas", amount: 500000, name: "Dita Ramadhani" },
    "986248962486439": { desc: "Tagihan UAS", semester: "20252", status: "Lunas", amount: 500000, name: "Dita Ramadhani" },
    "774411552266337": { desc: "Tagihan Praktikum", semester: "20252", status: "Belum Lunas", amount: 350000, name: "Ahmad Fauzi" }
  }
};

/* Prefix (3-digit) -> nama provider & warna brand simulasi */
const providerPrefixMap = {
  "811": "telkomsel", "812": "telkomsel", "813": "telkomsel", "821": "telkomsel", "822": "telkomsel", "823": "telkomsel", "851": "telkomsel", "852": "telkomsel", "853": "telkomsel",
  "817": "xl", "818": "xl", "819": "xl", "859": "xl", "877": "xl", "878": "xl",
  "855": "indosat", "856": "indosat", "857": "indosat", "858": "indosat",
  "895": "tri", "896": "tri", "897": "tri", "898": "tri", "899": "tri",
  "881": "smartfren", "882": "smartfren", "883": "smartfren", "884": "smartfren", "885": "smartfren", "886": "smartfren", "887": "smartfren", "888": "smartfren", "889": "smartfren",
  "831": "axis", "832": "axis", "833": "axis", "838": "axis"
};

const providers = [
  { id: "telkomsel", name: "Telkomsel", color: "#E4002B" },
  { id: "xl", name: "XL Axiata", color: "#1F4EAD" },
  { id: "indosat", name: "Indosat", color: "#FDB913", dark: true },
  { id: "tri", name: "Tri (3)", color: "#6E2A8E" },
  { id: "smartfren", name: "Smartfren", color: "#E4002B" },
  { id: "axis", name: "Axis", color: "#7E3FF2" }
];

const pulsaNominals = [10000, 25000, 50000, 100000, 200000];

const paketDataOptions = {
  telkomsel: [ { desc: "1GB / 7 Hari", price: 15000 }, { desc: "5GB / 30 Hari", price: 55000 }, { desc: "10GB / 30 Hari", price: 90000 } ],
  xl: [ { desc: "2GB / 7 Hari", price: 20000 }, { desc: "6GB / 30 Hari", price: 58000 }, { desc: "12GB / 30 Hari", price: 95000 } ],
  indosat: [ { desc: "1.5GB / 7 Hari", price: 18000 }, { desc: "5GB / 30 Hari", price: 50000 }, { desc: "13GB / 30 Hari", price: 88000 } ],
  tri: [ { desc: "2GB / 7 Hari", price: 12000 }, { desc: "7GB / 30 Hari", price: 45000 }, { desc: "15GB / 30 Hari", price: 80000 } ],
  smartfren: [ { desc: "3GB / 7 Hari", price: 17000 }, { desc: "8GB / 30 Hari", price: 52000 }, { desc: "18GB / 30 Hari", price: 92000 } ],
  axis: [ { desc: "1GB / 7 Hari", price: 11000 }, { desc: "5GB / 30 Hari", price: 40000 }, { desc: "10GB / 30 Hari", price: 75000 } ]
};

const banks = ["BCA", "BNI", "Mandiri", "BRI", "Permata"];

const tellerLocations = [
  { name: "Alfamart Jl. Melati Raya", addr: "Jl. Melati Raya No. 10, Tangerang (buka 24 jam)" },
  { name: "Indomaret Jl. Kenanga", addr: "Jl. Kenanga No. 2, Tangerang (06.00–23.00)" },
  { name: "Kantor Pos Tangerang Kota", addr: "Jl. Sudirman No. 45, Tangerang (08.00–16.00)" }
];

const catMeta = {
  pln: { label: "Listrik (PLN)", idLabel: "ID Pelanggan PLN", placeholder: "Contoh: 112233445566", color: "#F2B84B", icon: "fa-bolt" },
  pdam: { label: "PDAM", idLabel: "Nomor Pelanggan PDAM", placeholder: "Contoh: 88112233", color: "#4AA3D9", icon: "fa-droplet" },
  internet: { label: "Internet", idLabel: "ID Pelanggan Internet", placeholder: "Contoh: IN0012345", color: "#8B6FE3", icon: "fa-wifi" },
  seminar: { label: "Seminar / Event", idLabel: "Kode Referensi Seminar", placeholder: "Contoh: SEM2026-001", color: "#E36F9E", icon: "fa-ticket" }
};
