// ===== Helpers & Seed Data =====
function $(sel, ctx = document) {
  return ctx.querySelector(sel);
}
function $all(sel, ctx = document) {
  return Array.from(ctx.querySelectorAll(sel));
}
function toast(msg) {
  alert(msg);
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

function requireAuth() {
  const u = JSON.parse(localStorage.getItem("user") || "null");
  if (!u) {
    location.href = "index.html";
    return null;
  }
  return u;
}
function signOut() {
  localStorage.removeItem("user");
  location.href = "index.html";
}
function formatDateTime(s) {
  const d = new Date(s);
  return d.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

var dataBahanAjar = [
  {
    kodeBarang: "EKMA4216",
    namaBarang: "Manajemen Keuangan",
    jenisBarang: "BMP",
    edisi: "2024",
    stok: 12,
    kodeLokasi: "BOG",
    cover: "assets/manajemen_keuangan.jpg",
  },
  {
    kodeBarang: "MSIM4201",
    namaBarang: "Pengantar Komunikasi",
    jenisBarang: "BMP",
    edisi: "2023",
    stok: 8,
    kodeLokasi: "TGR",
    cover: "assets/pengantar_komunikasi.jpg",
  },
];

var dataTracking = {
  2023001234: {
    nomorDO: "2023001234",
    nama: "Fatha Ghani Al Rauf",
    ekspedisi: "JNE",
    tanggalKirim: "2025-10-01",
    paket: "10 Buku BMP",
    total: "Rp 150.000",
    status: "Dalam Perjalanan",
    perjalanan: [
      {
        waktu: "2025-10-01T10:00:00",
        keterangan: "Paket diterima di gudang pusat",
      },
      { waktu: "2025-10-02T15:30:00", keterangan: "Dikirim ke UPBJJ Bogor" },
    ],
  },
};

const USERS_KEY = "sitta_users";

// default seed (kalau localStorage kosong)
const defaultUsers = [
  {
    id: 1,
    nama: "Rina Putri",
    email: "rina@ut.ac.id",
    password: "rina123",
    role: "UPBJJ-UT",
    lokasi: "Bogor",
  },
  {
    id: 2,
    nama: "Budi Santoso",
    email: "budi@ut.ac.id",
    password: "budi123",
    role: "Fakultas",
    lokasi: "Tangerang",
  },
];

// load dari localStorage atau pakai default
let dataPengguna = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY) || "null");
    return Array.isArray(saved) ? saved : defaultUsers.slice();
  } catch {
    return defaultUsers.slice();
  }
})();

function saveUsers() {
  localStorage.setItem(USERS_KEY, JSON.stringify(dataPengguna));
}

// ===== Page Bootstraps =====
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;

  if (page === "login") {
    initLogin();
  }
  if (page === "dashboard") {
    initDashboard();
  }
  if (page === "tracking") {
    initTracking();
  }
  if (page === "stok") {
    initStok();
  }
});

// ====== Login Page ======
function initLogin() {
  const mLupa = $("#modalLupa");
  const mDaftar = $("#modalDaftar");
  $("#btnLupa").onclick = () => mLupa.classList.add("active");
  $("#btnDaftar").onclick = () => mDaftar.classList.add("active");
  $all("[data-close]").forEach(
    (b) =>
      (b.onclick = (e) => e.target.closest(".modal").classList.remove("active"))
  );
  // Toggle password visibility
  const passInput = $("#password");
  const toggle = $("#togglePass");
  toggle.onclick = () => {
    const isHidden = passInput.type === "password";
    passInput.type = isHidden ? "text" : "password";
    toggle.textContent = isHidden ? "🙈" : "👁";
  };

  $("#formLogin").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = e.target.email.value.trim().toLowerCase();
    const password = e.target.password.value;

    const user = (dataPengguna || []).find(
      (u) => u.email.toLowerCase() === email && u.password === password
    );

    if (!user) {
      toast("Email/password yang Anda masukkan salah.");
      return;
    }
    localStorage.setItem("user", JSON.stringify(user));
    location.href = "dashboard.html";
  });

  // Lupa password
  $("#btnKirimReset").onclick = () => {
    const email = $("#resetEmail").value.trim();
    if (!email) {
      toast("Masukkan email Anda.");
      return;
    }
    const exist = (dataPengguna || []).some(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    toast(exist ? "Tautan reset telah dikirim." : "Email tidak ditemukan.");
    mLupa.classList.remove("active");
  };

  // Daftar
  $("#formDaftar").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const obj = Object.fromEntries(form.entries());

    const email = String(obj.email || "")
      .trim()
      .toLowerCase();
    const password = String(obj.password || "");
    if (!email || !password) {
      toast("Email dan password wajib diisi.");
      return;
    }
    if (dataPengguna.some((u) => u.email.toLowerCase() === email)) {
      toast("Email sudah terdaftar.");
      return;
    }

    const userBaru = {
      id: Date.now(),
      nama: obj.nama?.trim() || "Pengguna Baru",
      email,
      password,
      role: obj.role || "UPBJJ-UT",
      lokasi: obj.lokasi?.trim() || "-",
    };

    dataPengguna.push(userBaru);
    saveUsers(); // persist ke localStorage agar tidak hilang saat refresh

    toast("Registrasi berhasil. Silakan login memakai email & password baru.");
    e.target.reset();
    $("#modalDaftar").classList.remove("active");
  });
}

// ====== Dashboard ======
function initDashboard() {
  const user = requireAuth();
  if (user) {
    $("#greet").textContent = getGreeting() + ", " + user.nama + "!";
    $("#userBox").innerHTML =
      '<div class="badge" style="margin-bottom: 10px">' +
      user.role +
      " • " +
      user.lokasi +
      '</div> <button class="btn ghost" onclick="signOut()">Keluar</button>';
  }
}

// ====== Tracking ======
function initTracking() {
  requireAuth();
  const el = $("#result");

  function renderTracking(t) {
    const perjalanan = (t.perjalanan || [])
      .map(
        (p) =>
          `<tr><td>${formatDateTime(p.waktu)}</td><td>${p.keterangan}</td></tr>`
      )
      .join("");

    const map = {
      Dikirim: 40,
      "Dalam Perjalanan": 70,
      Selesai: 100,
      "Selesai Antar": 100,
    };
    const prog =
      map[t.status] ?? (t.perjalanan?.length ? t.perjalanan.length * 20 : 20);

    el.innerHTML = `
      <h2>${t.nama}</h2>
      <p>DO Number: ${t.nomorDO} — <span class="badge">${t.status}</span></p>
      <div class="progress" style="margin:10px 0 16px"><div class="bar" style="width:${prog}%"></div></div>
      <div class="row">
        <div class="col">
          <div class="card">
            <h3>Detail</h3>
            <p class="small">Ekspedisi: <strong>${t.ekspedisi}</strong><br>Tanggal kirim: <strong>${t.tanggalKirim}</strong><br>Paket: <strong>${t.paket}</strong><br>Total: <strong>${t.total}</strong></p>
          </div>
        </div>
        <div class="col" style="flex:2 1 380px">
          <div class="card">
            <h3>Riwayat Perjalanan</h3>
            <table class="table">
              <thead><tr><th>Waktu</th><th>Keterangan</th></tr></thead>
              <tbody>${perjalanan || '<tr><td colspan="2">Belum ada riwayat.</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    el.style.display = "";
  }

  $("#f").addEventListener("submit", (e) => {
    e.preventDefault();
    const no = e.target.do.value.trim();
    const tr = dataTracking[no];
    if (!tr) {
      toast("Nomor DO tidak ditemukan.");
      el.style.display = "none";
      return;
    }
    renderTracking(tr);
  });
}

// ====== Stok ======
function initStok() {
  requireAuth();
  let list = Array.from(dataBahanAjar || []);
  const tbody = $("#tbl tbody");
  const empty = $("#empty");

  function render() {
    tbody.innerHTML = list
      .map(
        (x) => `
      <tr>
        <td><img class="cover" src="${x.cover || "assets/logo-ut.png"}" alt=""></td>
        <td><div>${x.kodeBarang}</div><div class="small">${x.kodeLokasi}</div></td>
        <td>${x.namaBarang}</td>
        <td>${x.jenisBarang}</td>
        <td>${x.edisi}</td>
        <td>${x.stok}</td>
        <td>${x.kodeLokasi}</td>
      </tr>
    `
      )
      .join("");
    empty.style.display = list.length ? "none" : "";
  }
  render();

  $("#fAdd").addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    data.stok = Number(data.stok || 0);
    list.push(data);
    render();
    e.target.reset();
    toast("Baris stok baru ditambahkan.");
  });
}
