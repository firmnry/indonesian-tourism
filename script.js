// Data Pilihan Paket Wisata dan Hotel
const dataLayanan = {
    wisata: [
        { nama: "Paket Eksplorasi Raja Ampat", harga: 2500000 },
        { nama: "Paket Tur Candi Borobudur", harga: 450000 },
        { nama: "Paket Sunrise Gunung Bromo", harga: 650000 },
        { nama: "Paket Sailing Labuan Bajo & Komodo", harga: 1850000 },
        { nama: "Paket Wisata Danau Toba & Samosir", harga: 750000 },
        { nama: "Paket Budaya Ubud & Tanah Lot", harga: 550000 }
    ],
    hotel: [
        { nama: "The Apurva Kempinski Bali", harga: 4500000 },
        { nama: "Amanjiwo Resort Borobudur", harga: 6200000 },
        { nama: "Plataran Komodo Resort & Spa", harga: 3800000 },
        { nama: "Hotel Tentrem Yogyakarta", harga: 1950000 }
    ]
};

// Format angka ke mata uang Rupiah
function formatRupiah(angka) {
    return "Rp " + Math.round(angka).toLocaleString("id-ID");
}

// Toggle menu navigasi pada layar mobile
function toggleMenu() {
    const nav = document.getElementById("navMenu");
    if (nav) nav.classList.toggle("show");
}

// Filter kategori pada halaman Kebudayaan
function filterBudaya(kategori, tombol) {
    const items = document.querySelectorAll(".budaya-item");
    const buttons = document.querySelectorAll(".filter-btn");

    buttons.forEach(btn => btn.classList.remove("active"));
    if (tombol) tombol.classList.add("active");

    items.forEach(item => {
        if (kategori === "semua" || item.dataset.kategori === kategori) {
            item.style.display = "flex";
        } else {
            item.style.display = "none";
        }
    });
}

// Redirect dari halaman Wisata atau Hotel ke halaman Transaksi dengan item terpilih
function pilihTransaksiOtomatis(jenis, namaItem, hargaItem) {
    sessionStorage.setItem("prefillTransaksi", JSON.stringify({
        jenis: jenis,
        nama: namaItem,
        harga: hargaItem
    }));
    window.location.href = "transaksi.html";
}

// Memperbarui daftar dropdown item berdasarkan jenis layanan (Wisata / Hotel)
function updatePilihanItem() {
    const jenisSelect = document.getElementById("jenisLayanan");
    const itemSelect = document.getElementById("pilihanItem");
    const labelJumlah = document.getElementById("labelJumlah");

    if (!jenisSelect || !itemSelect) return;

    const jenis = jenisSelect.value;
    labelJumlah.textContent = jenis === "wisata"
        ? "Jumlah Wisatawan (Orang) *"
        : "Durasi Menginap (Malam) *";

    itemSelect.innerHTML = "";
    dataLayanan[jenis].forEach(item => {
        const option = document.createElement("option");
        option.value = item.harga;
        option.textContent = `${item.nama} (${formatRupiah(item.harga)})`;
        option.dataset.nama = item.nama;
        itemSelect.appendChild(option);
    });

    hitungTotal();
}

// Function utama menghitung rincian harga transaksi secara dinamis
function hitungTotal() {
    const itemSelect = document.getElementById("pilihanItem");
    const jumlahInput = document.getElementById("jumlahUnit");
    if (!itemSelect || !jumlahInput) return;

    const hargaSatuan = parseFloat(itemSelect.value) || 0;
    const jumlah = Math.max(1, parseInt(jumlahInput.value) || 1);

    // Hitung layanan tambahan (checkbox)
    let totalAddon = 0;
    document.querySelectorAll(".addon-check:checked").forEach(cb => {
        totalAddon += parseFloat(cb.value);
    });

    const subtotal = (hargaSatuan * jumlah) + totalAddon;

    // Cek kode promo INDONESIA2026 (Diskon 10%)
    const kodePromo = (document.getElementById("kodePromo").value || "").trim().toUpperCase();
    const diskon = kodePromo === "INDONESIA2026" ? subtotal * 0.10 : 0;

    // Pajak & Layanan 11%
    const pajak = (subtotal - diskon) * 0.11;
    const totalAkhir = subtotal - diskon + pajak;

    // Tampilkan ke panel ringkasan
    document.getElementById("tampilHargaSatuan").textContent = formatRupiah(hargaSatuan);
    document.getElementById("tampilKuantitas").textContent = jumlah;
    document.getElementById("tampilAddon").textContent = formatRupiah(totalAddon);
    document.getElementById("tampilSubtotal").textContent = formatRupiah(subtotal);
    document.getElementById("tampilDiskon").textContent = "- " + formatRupiah(diskon);
    document.getElementById("tampilPajak").textContent = formatRupiah(pajak);
    document.getElementById("tampilTotalAkhir").textContent = formatRupiah(totalAkhir);

    return { hargaSatuan, jumlah, totalAddon, subtotal, diskon, pajak, totalAkhir };
}

// Function memproses pengiriman formulir transaksi wisatawan
function prosesTransaksi(event) {
    event.preventDefault();

    const nama = document.getElementById("namaPemesan").value.trim();
    const email = document.getElementById("emailPemesan").value.trim();
    const telepon = document.getElementById("teleponPemesan").value.trim();
    const tanggal = document.getElementById("tanggalKunjungan").value;
    const metode = document.getElementById("metodeBayar").value;
    const itemSelect = document.getElementById("pilihanItem");
    const namaItem = itemSelect.options[itemSelect.selectedIndex].dataset.nama;
    const rincian = hitungTotal();

    const kodeBooking = "IDN-" + Math.floor(100000 + Math.random() * 900000);

    // Tampilkan E-Ticket / Bukti Transaksi
    const hasilBox = document.getElementById("hasilTransaksi");
    const detailStruk = document.getElementById("detailStruk");

    detailStruk.innerHTML = `
        <p><strong>Kode Booking:</strong> ${kodeBooking}</p>
        <p><strong>Nama Pemesan:</strong> ${nama}</p>
        <p><strong>Kontak:</strong> ${email} | ${telepon}</p>
        <p><strong>Pesanan:</strong> ${namaItem} (${rincian.jumlah} unit)</p>
        <p><strong>Tanggal:</strong> ${tanggal}</p>
        <p><strong>Metode Bayar:</strong> ${metode}</p>
        <p><strong>Total Pembayaran:</strong> ${formatRupiah(rincian.totalAkhir)}</p>
    `;
    hasilBox.classList.remove("hidden");

    // Simpan ke riwayat localStorage
    const riwayat = JSON.parse(localStorage.getItem("riwayatIndonesianTourism") || "[]");
    riwayat.unshift({
        kode: kodeBooking,
        nama: nama,
        pesanan: `${namaItem} (${rincian.jumlah}x)`,
        tanggal: tanggal,
        total: formatRupiah(rincian.totalAkhir),
        status: "Terkonfirmasi"
    });
    localStorage.setItem("riwayatIndonesianTourism", JSON.stringify(riwayat));

    renderRiwayat();
    hasilBox.scrollIntoView({ behavior: "smooth" });
}

// Render tabel riwayat transaksi
function renderRiwayat() {
    const tbody = document.getElementById("tabelRiwayatBody");
    if (!tbody) return;

    const riwayat = JSON.parse(localStorage.getItem("riwayatIndonesianTourism") || "[]");
    if (riwayat.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center">Belum ada data transaksi.</td></tr>`;
        return;
    }

    tbody.innerHTML = riwayat.map(item => `
        <tr>
            <td><strong>${item.kode}</strong></td>
            <td>${item.nama}</td>
            <td>${item.pesanan}</td>
            <td>${item.tanggal}</td>
            <td>${item.total}</td>
            <td><span class="receipt-badge">${item.status}</span></td>
        </tr>
    `).join("");
}

function hapusRiwayat() {
    localStorage.removeItem("riwayatIndonesianTourism");
    renderRiwayat();
}

// Inisialisasi saat halaman Transaksi dimuat
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("jenisLayanan")) {
        const prefill = JSON.parse(sessionStorage.getItem("prefillTransaksi") || "null");
        if (prefill) {
            document.getElementById("jenisLayanan").value = prefill.jenis;
            updatePilihanItem();
            document.getElementById("pilihanItem").value = prefill.harga;
            sessionStorage.removeItem("prefillTransaksi");
        } else {
            updatePilihanItem();
        }
        hitungTotal();
        renderRiwayat();
    }
});