// =============================================
// SPOT - API Connection Layer
// Semua fungsi fetch ke backend ada di sini
// =============================================

const BASE_URL = "http://127.0.0.1:8000/api";

// --- Helper: ambil token dari localStorage ---
const getToken = () => localStorage.getItem("spot_token");

// --- Helper: header standar untuk request ---
const authHeaders = () => ({
  "Content-Type": "application/json",
  Accept: "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// =============================================
// AUTH
// =============================================

const Auth = {
  async login(email, password) {
    const res = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("spot_token", data.token);
      localStorage.setItem("spot_user", JSON.stringify(data.user));
    }
    return { ok: res.ok, data };
  },

  async register(name, email, password, role = "User") {
    const res = await fetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ name, email, password, password_confirmation: password, role }),
    });
    const data = await res.json();
    return { ok: res.ok, data };
  },

  async logout() {
    await fetch(`${BASE_URL}/logout`, {
      method: "POST",
      headers: authHeaders(),
    });
    localStorage.removeItem("spot_token");
    localStorage.removeItem("spot_user");
    window.location.href = "index.html";
  },

  getUser() {
    return JSON.parse(localStorage.getItem("spot_user"));
  },

  isLoggedIn() {
    return !!getToken();
  },
};

// =============================================
// DASHBOARD
// =============================================

const Dashboard = {
  async ringkasan() {
    const res = await fetch(`${BASE_URL}/dashboard/ringkasan`, {
      headers: authHeaders(),
    });
    return handleResponse(res);
  },

  async statistik(id_perangkat) {
    const res = await fetch(`${BASE_URL}/dashboard/statistik?id_perangkat=${id_perangkat}`, {
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
};

// =============================================
// POMPA
// =============================================

const Pompa = {
  async status(id_perangkat) {
    const res = await fetch(`${BASE_URL}/pompa/status?id_perangkat=${id_perangkat}`, {
      headers: authHeaders(),
    });
    return handleResponse(res);
  },

  async kontrolManual(id_perangkat, aksi) {
    const res = await fetch(`${BASE_URL}/pompa/manual`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ id_perangkat, aksi }),
    });
    return handleResponse(res);
  },
};

// =============================================
// LAPORAN
// =============================================

const Laporan = {
  async sensor(id_perangkat, dari = null, sampai = null) {
    let url = `${BASE_URL}/laporan/sensor?id_perangkat=${id_perangkat}`;
    if (dari) url += `&dari=${dari}`;
    if (sampai) url += `&sampai=${sampai}`;
    const res = await fetch(url, { headers: authHeaders() });
    return handleResponse(res);
  },

  async pompa(id_perangkat, dari = null, sampai = null) {
    let url = `${BASE_URL}/laporan/pompa?id_perangkat=${id_perangkat}`;
    if (dari) url += `&dari=${dari}`;
    if (sampai) url += `&sampai=${sampai}`;
    const res = await fetch(url, { headers: authHeaders() });
    return handleResponse(res);
  },
};

// =============================================
// NOTIFIKASI
// =============================================

const Notifikasi = {
  async index() {
    const res = await fetch(`${BASE_URL}/notifikasi`, {
      headers: authHeaders(),
    });
    return handleResponse(res);
  },

  async hapus(id) {
    const res = await fetch(`${BASE_URL}/notifikasi/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
};

// =============================================
// PENGATURAN
// =============================================

const Pengaturan = {
  async getPerangkat() {
    const res = await fetch(`${BASE_URL}/pengaturan/perangkat`, {
      headers: authHeaders(),
    });
    return handleResponse(res);
  },

  async getTanaman() {
    const res = await fetch(`${BASE_URL}/pengaturan/tanaman`, {
      headers: authHeaders(),
    });
    return handleResponse(res);
  },

  async getLokasi() {
    const res = await fetch(`${BASE_URL}/pengaturan/lokasi`, {
      headers: authHeaders(),
    });
    return handleResponse(res);
  },

  async updatePerangkat(id, data) {
    const res = await fetch(`${BASE_URL}/pengaturan/perangkat/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
};

// =============================================
// HELPER: handle response & auth check
// =============================================

async function handleResponse(res) {
  if (res.status === 401) {
    // Token expired — redirect ke login
    localStorage.removeItem("spot_token");
    localStorage.removeItem("spot_user");
    window.location.href = "index.html";
    return;
  }
  const data = await res.json();
  return { ok: res.ok, data };
}

// Guard: redirect ke login kalau belum login
function requireAuth() {
  if (!Auth.isLoggedIn()) {
    window.location.href = "index.html";
  }
}
