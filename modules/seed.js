/* seed.js — data contoh Wedding/Event planner realistis. */
window.SEED = function (Store, Brain) {
  var DAY = 864e5, now = Date.now();
  function uid(n) { return "s" + n + Math.random().toString(36).slice(2, 5); }
  Brain.set({ bisnis: { nama: "Senja Wedding Organizer", niche: "Wedding & event organizer", produk: ["Paket wedding", "Dekorasi", "Dokumentasi"], target: "pasangan muda", lokasi: "Jakarta" }, voice: { tone: "elegan & hangat", sapaan: "Kak", contoh: "" }, riwayat: [] });

  Store.set("e_klien", [
    { id: uid(1), nama: "Rina & Dito", acara: "Wedding outdoor", tanggal: now + 5 * DAY, nilai: 45000000, sisa: 20000000, status: "dp", t: now - 30 * DAY },
    { id: uid(2), nama: "Sarah & Bagas", acara: "Intimate wedding", tanggal: now + 22 * DAY, nilai: 30000000, sisa: 0, status: "lunas", t: now - 40 * DAY },
    { id: uid(3), nama: "PT Maju Jaya", acara: "Gathering kantor", tanggal: now + 12 * DAY, nilai: 55000000, sisa: 30000000, status: "dp", t: now - 15 * DAY },
    { id: uid(4), nama: "Ulang Tahun Nayla", acara: "Sweet 17", tanggal: now + 40 * DAY, nilai: 18000000, sisa: 18000000, status: "inquiry", t: now - 3 * DAY }
  ]);
  Store.set("e_budget", [
    { id: uid(5), kategori: "Venue", alokasi: 15000000, aktual: 15000000, catatan: "Taman Anggrek" },
    { id: uid(6), kategori: "Katering", alokasi: 12000000, aktual: 11500000, catatan: "300 pax" },
    { id: uid(7), kategori: "Dekorasi", alokasi: 8000000, aktual: 9200000, catatan: "rustic" },
    { id: uid(8), kategori: "Dokumentasi", alokasi: 6000000, aktual: 6000000, catatan: "foto+video" },
    { id: uid(9), kategori: "Busana & MUA", alokasi: 4000000, aktual: 3500000, catatan: "" }
  ]);
  Store.set("e_tamu", [
    { id: uid(10), nama: "Keluarga Besar Pak Andi", grup: "Keluarga", wa: "081211112222", jumlah: 25, meja: "1-3", status: "hadir" },
    { id: uid(11), nama: "Teman Kuliah Rina", grup: "Teman", wa: "081233334444", jumlah: 18, meja: "5", status: "hadir" },
    { id: uid(12), nama: "Rekan Kerja Dito", grup: "Kerja", jumlah: 12, meja: "8", status: "belum" },
    { id: uid(13), nama: "Tetangga Komplek", grup: "Tetangga", jumlah: 20, meja: "", status: "belum" },
    { id: uid(14), nama: "Bos & VIP", grup: "VIP", jumlah: 6, meja: "VIP", status: "hadir" }
  ]);
  Store.set("e_vendor", [
    { id: uid(15), nama: "Anggrek Venue", kategori: "Venue", kontak: "0812xxxx", biaya: 15000000, status: "lunas" },
    { id: uid(16), nama: "Sweet Catering", kategori: "Katering", kontak: "0813xxxx", biaya: 11500000, status: "deal" },
    { id: uid(17), nama: "Rustic Decor", kategori: "Dekorasi", kontak: "0814xxxx", biaya: 9200000, status: "deal" },
    { id: uid(18), nama: "Lens Story", kategori: "Dokumentasi", kontak: "0815xxxx", biaya: 6000000, status: "nego" }
  ]);
  Store.set("e_timeline", [
    { id: uid(19), jam: "07:00", acara: "Persiapan & MUA", pic: "Tim MUA", durasi: 120 },
    { id: uid(20), jam: "09:00", acara: "Akad nikah", pic: "Penghulu + MC", durasi: 60 },
    { id: uid(21), jam: "11:00", acara: "Sesi foto keluarga", pic: "Lens Story", durasi: 45 },
    { id: uid(22), jam: "12:00", acara: "Resepsi & makan siang", pic: "Katering", durasi: 120 },
    { id: uid(23), jam: "14:00", acara: "Hiburan & doorprize", pic: "MC", durasi: 90 }
  ]);
};
