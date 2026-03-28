// ===============================
// DATOS BASE
// ===============================
const defaultNgos = [
  {
    id: "ngo1",
    name: "EcoAcción MX",
    createdAt: "2018-05-10",
    history: "ONG enfocada en reciclaje, reforestación y educación ambiental.",
    volunteersCount: 120,
    positions: "Reforestación, logística, difusión, educación ambiental",
    images: "eco1.jpg, eco2.jpg",
    motivation: "Cuidar el medio ambiente y fortalecer la participación local.",
    place: "Ciudad de México",
    schedules: "Sábados y domingos de 9:00 a 14:00",
    tags: ["#medioambiental", "#local", "#reciclaje"],
    description: "Impulsamos proyectos ambientales con apoyo de personas voluntarias y empresas."
  },
  {
    id: "ngo2",
    name: "Manos Abiertas",
    createdAt: "2016-11-20",
    history: "Trabaja con comunidades vulnerables en alimentación y apoyo social.",
    volunteersCount: 85,
    positions: "Entrega de despensas, acompañamiento, administración",
    images: "manos1.jpg, manos2.jpg",
    motivation: "Conectar ayuda real con personas que la necesitan.",
    place: "Puebla",
    schedules: "Lunes a viernes de 10:00 a 17:00",
    tags: ["#social", "#comunidad", "#ayuda"],
    description: "Buscamos voluntarios y alianzas con empresas para ampliar nuestro impacto."
  }
];

// ===============================
// HELPERS LOCAL STORAGE
// ===============================
function getData(key, fallback) {
  return JSON.parse(localStorage.getItem(key)) || fallback;
}

function setData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function initStorage() {
  if (!localStorage.getItem("users")) setData("users", []);
  if (!localStorage.getItem("ngos")) setData("ngos", defaultNgos);
  if (!localStorage.getItem("requests")) setData("requests", []);
  if (!localStorage.getItem("donations")) setData("donations", []);
  if (!localStorage.getItem("currentUser")) localStorage.setItem("currentUser", "null");
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

function setCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}

// ===============================
// ELEMENTOS
// ===============================
const views = document.querySelectorAll(".view");
const navBtns = document.querySelectorAll(".nav-btn");
const userStatus = document.getElementById("userStatus");
const logoutBtn = document.getElementById("logoutBtn");
const ngoList = document.getElementById("ngoList");
const goAuthBtn = document.getElementById("goAuthBtn");
const goRegisterBtn = document.getElementById("goRegisterBtn");

const tabBtns = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const questionnaireView = document.getElementById("questionnaireView");
const questionnaireTitle = document.getElementById("questionnaireTitle");
const questionnaireForm = document.getElementById("questionnaireForm");

const profileContainer = document.getElementById("profileContainer");
const requestsContainer = document.getElementById("requestsContainer");

const donationInfo = document.getElementById("donationInfo");
const donationForm = document.getElementById("donationForm");
const donationNgoName = document.getElementById("donationNgoName");
const donationAmount = document.getElementById("donationAmount");
const donationMethod = document.getElementById("donationMethod");
const donationHistory = document.getElementById("donationHistory");

const toast = document.getElementById("toast");

// ===============================
// UI
// ===============================
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

function showView(viewId) {
  views.forEach(v => v.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");

  if (viewId === "profileView") renderProfile();
  if (viewId === "requestsView") renderRequests();
  if (viewId === "donationsView") renderDonationHistory();
}

navBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    showView(btn.dataset.view);
  });
});

goAuthBtn.addEventListener("click", () => showView("authView"));
goRegisterBtn.addEventListener("click", () => showView("authView"));

tabBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    tabBtns.forEach(b => b.classList.remove("active"));
    tabContents.forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

function updateUserStatus() {
  const user = getCurrentUser();
  if (user) {
    userStatus.textContent = `Sesión iniciada: ${user.email} (${roleLabel(user.role)})`;
    logoutBtn.style.display = "inline-block";
  } else {
    userStatus.textContent = "No has iniciado sesión";
    logoutBtn.style.display = "none";
  }
}

logoutBtn.addEventListener("click", () => {
  setCurrentUser(null);
  updateUserStatus();
  showToast("Sesión cerrada");
  showView("homeView");
});

// ===============================
// RENDER ONGS
// ===============================
function renderNgos() {
  const ngos = getData("ngos", []);
  ngoList.innerHTML = "";

  ngos.forEach(ngo => {
    const card = document.createElement("div");
    card.className = "card ngo-card";

    card.innerHTML = `
      <h3>${ngo.name}</h3>
      <p>${ngo.description || ""}</p>
      <p class="meta"><strong>Lugar:</strong> ${ngo.place || "No especificado"}</p>
      <p class="meta"><strong>Horarios:</strong> ${ngo.schedules || "No especificado"}</p>
      <p class="meta"><strong>Voluntarios:</strong> ${ngo.volunteersCount || 0}</p>
      <div class="tags">
        ${(ngo.tags || []).map(tag => `<span class="tag">${tag}</span>`).join("")}
      </div>
      <div class="card-actions">
        <button class="primary" onclick="handleHelp('${ngo.id}')">Ayudar</button>
        <button class="success" onclick="handleDonate('${ngo.id}')">Donar</button>
        <button class="secondary" onclick="viewNgoProfile('${ngo.id}')">Ver perfil</button>
      </div>
    `;
    ngoList.appendChild(card);
  });
}

window.viewNgoProfile = function (ngoId) {
  const ngos = getData("ngos", []);
  const ngo = ngos.find(n => n.id === ngoId);
  if (!ngo) return;

  profileContainer.innerHTML = `
    <div class="profile-layout">
      <aside class="profile-sidebar">
        <div class="avatar">🏢</div>
        <h2>${ngo.name}</h2>
        <p class="meta">${ngo.description || ""}</p>
        <div class="tags">
          ${(ngo.tags || []).map(tag => `<span class="tag">${tag}</span>`).join("")}
        </div>
      </aside>

      <section class="profile-main">
        <h3>Información de la ONG</h3>
        <div class="list">
          <div class="info-box"><strong>Fecha de creación:</strong> ${ngo.createdAt || "No definida"}</div>
          <div class="info-box"><strong>Historia:</strong> ${ngo.history || "Sin información"}</div>
          <div class="info-box"><strong>Cantidad de voluntarios:</strong> ${ngo.volunteersCount || 0}</div>
          <div class="info-box"><strong>Posiciones disponibles:</strong> ${ngo.positions || "Sin definir"}</div>
          <div class="info-box"><strong>Motivación:</strong> ${ngo.motivation || "Sin definir"}</div>
          <div class="info-box"><strong>Lugar:</strong> ${ngo.place || "Sin definir"}</div>
          <div class="info-box"><strong>Horarios:</strong> ${ngo.schedules || "Sin definir"}</div>
          <div class="info-box"><strong>Imágenes:</strong> ${ngo.images || "Sin imágenes"}</div>
        </div>
      </section>
    </div>
  `;
  showView("profileView");
};

// ===============================
// AUTH
// ===============================
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  const users = getData("users", []);
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    showToast("Correo o contraseña incorrectos");
    return;
  }

  setCurrentUser(user);
  updateUserStatus();
  renderProfile();
  showToast("Bienvenida de nuevo");
  showView("profileView");
  loginForm.reset();
});

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value.trim();
  const role = document.getElementById("registerRole").value;

  if (!role) {
    showToast("Selecciona un tipo de perfil");
    return;
  }

  const users = getData("users", []);
  const exists = users.find(u => u.email === email);

  if (exists) {
    showToast("Ese correo ya está registrado");
    return;
  }

  // Guardamos temporalmente para completar cuestionario
  localStorage.setItem("pendingRegister", JSON.stringify({ email, password, role }));
  buildQuestionnaire(role);
  showView("questionnaireView");
});

// ===============================
// QUESTIONNAIRES
// ===============================
function buildQuestionnaire(role) {
  questionnaireForm.innerHTML = "";
  questionnaireTitle.textContent = `Cuestionario de ${roleLabel(role)}`;

  const fieldsByRole = {
    participant: [
      { name: "name", label: "Nombre", type: "text" },
      { name: "birthAge", label: "Fecha de nacimiento / edad", type: "text" },
      { name: "residence", label: "Lugar de residencia", type: "text" },
      { name: "education", label: "Escolaridad", type: "text" },
      { name: "experience", label: "Experiencia", type: "textarea" },
      { name: "skills", label: "Habilidades", type: "textarea" },
      { name: "motivation", label: "Motivación", type: "textarea" },
      { name: "availability", label: "Disponibilidad de tiempo", type: "text" },
      { name: "companyAffiliation", label: "Empresa / cargo (opcional)", type: "text" },
      { name: "ngoLinks", label: "Links o afiliación a ONGs", type: "text" }
    ],
    company: [
      { name: "name", label: "Nombre de la empresa", type: "text" },
      { name: "place", label: "Lugar", type: "text" },
      { name: "tags", label: "Etiquetas (separadas por coma)", type: "text" },
      { name: "description", label: "Descripción", type: "textarea" },
      { name: "employeesInApp", label: "Empleados en la app", type: "number" },
      { name: "organizations", label: "Organizaciones vinculadas", type: "text" }
    ],
    ngo: [
      { name: "name", label: "Nombre", type: "text" },
      { name: "createdAt", label: "Fecha de creación", type: "date" },
      { name: "history", label: "Historia", type: "textarea" },
      { name: "volunteersCount", label: "Cantidad de voluntarios", type: "number" },
      { name: "positions", label: "Voluntarios / posiciones disponibles", type: "textarea" },
      { name: "images", label: "Imágenes (texto o links)", type: "text" },
      { name: "motivation", label: "Motivación", type: "textarea" },
      { name: "place", label: "Lugar", type: "text" },
      { name: "schedules", label: "Horarios", type: "text" },
      { name: "tags", label: "Etiquetas (separadas por coma)", type: "text" },
      { name: "description", label: "Descripción breve", type: "textarea" }
    ]
  };

  const fields = fieldsByRole[role] || [];

  fields.forEach(field => {
    const wrapper = document.createElement("label");
    wrapper.textContent = field.label;

    let input;
    if (field.type === "textarea") {
      input = document.createElement("textarea");
    } else {
      input = document.createElement("input");
      input.type = field.type;
    }

    input.name = field.name;
    input.required = field.name !== "companyAffiliation" && field.name !== "ngoLinks";
    wrapper.appendChild(input);
    questionnaireForm.appendChild(wrapper);
  });

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.className = "primary";
  submitBtn.textContent = "Guardar perfil";
  questionnaireForm.appendChild(submitBtn);
}

questionnaireForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const pending = JSON.parse(localStorage.getItem("pendingRegister"));
  if (!pending) {
    showToast("No hay registro pendiente");
    return;
  }

  const formData = new FormData(questionnaireForm);
  const profileData = {};

  for (let [key, value] of formData.entries()) {
    profileData[key] = value;
  }

  const newUser = {
    id: crypto.randomUUID(),
    email: pending.email,
    password: pending.password,
    role: pending.role,
    profile: profileData
  };

  const users = getData("users", []);
  users.push(newUser);
  setData("users", users);

  if (pending.role === "ngo") {
    const ngos = getData("ngos", []);
    ngos.push({
      id: newUser.id,
      name: profileData.name,
      createdAt: profileData.createdAt,
      history: profileData.history,
      volunteersCount: Number(profileData.volunteersCount || 0),
      positions: profileData.positions,
      images: profileData.images,
      motivation: profileData.motivation,
      place: profileData.place,
      schedules: profileData.schedules,
      tags: parseTags(profileData.tags),
      description: profileData.description
    });
    setData("ngos", ngos);
  }

  setCurrentUser(newUser);
  localStorage.removeItem("pendingRegister");

  updateUserStatus();
  renderNgos();
  renderProfile();
  showToast("Perfil creado con éxito");
  questionnaireForm.reset();
  showView("profileView");
});

// ===============================
// PROFILE
// ===============================
function renderProfile() {
  const user = getCurrentUser();

  if (!user) {
    profileContainer.innerHTML = `
      <div class="card">
        <h2>No has iniciado sesión</h2>
        <p>Para ver tu perfil debes iniciar sesión o registrarte.</p>
        <button class="primary" onclick="showAuthFromProfile()">Ir a autenticación</button>
      </div>
    `;
    return;
  }

  const p = user.profile || {};

  if (user.role === "participant") {
    profileContainer.innerHTML = `
      <div class="profile-layout">
        <aside class="profile-sidebar">
          <div class="avatar">👤</div>
          <h2>${p.name || "Sin nombre"}</h2>
          <p class="meta">${user.email}</p>
          <div class="info-box"><strong>Edad / nacimiento:</strong> ${p.birthAge || "-"}</div>
          <div class="info-box"><strong>Residencia:</strong> ${p.residence || "-"}</div>
          <div class="info-box"><strong>Escolaridad:</strong> ${p.education || "-"}</div>
        </aside>

        <section class="profile-main">
          <h3>Perfil de participante</h3>
          <div class="list">
            <div class="info-box"><strong>Experiencia:</strong> ${p.experience || "-"}</div>
            <div class="info-box"><strong>Habilidades:</strong> ${p.skills || "-"}</div>
            <div class="info-box"><strong>Motivación:</strong> ${p.motivation || "-"}</div>
            <div class="info-box"><strong>Disponibilidad:</strong> ${p.availability || "-"}</div>
            <div class="info-box"><strong>Empresa / cargo:</strong> ${p.companyAffiliation || "No especificado"}</div>
            <div class="info-box"><strong>Links / afiliación a ONGs:</strong> ${p.ngoLinks || "No especificado"}</div>
          </div>
        </section>
      </div>
    `;
  }

  if (user.role === "company") {
    const tags = parseTags(p.tags || "");
    profileContainer.innerHTML = `
      <div class="profile-layout">
        <aside class="profile-sidebar">
          <div class="avatar">🏢</div>
          <h2>${p.name || "Empresa sin nombre"}</h2>
          <p class="meta">${user.email}</p>
          <div class="tags">
            ${tags.map(tag => `<span class="tag">${tag}</span>`).join("")}
          </div>
        </aside>

        <section class="profile-main">
          <h3>Perfil de empresa</h3>
          <div class="list">
            <div class="info-box"><strong>Lugar:</strong> ${p.place || "-"}</div>
            <div class="info-box"><strong>Descripción:</strong> ${p.description || "-"}</div>
            <div class="info-box"><strong>Empleados en la app:</strong> ${p.employeesInApp || 0}</div>
            <div class="info-box"><strong>Organizaciones vinculadas:</strong> ${p.organizations || "Ninguna"}</div>
          </div>
        </section>
      </div>
    `;
  }

  if (user.role === "ngo") {
    const tags = parseTags(p.tags || "");
    profileContainer.innerHTML = `
      <div class="profile-layout">
        <aside class="profile-sidebar">
          <div class="avatar">🌍</div>
          <h2>${p.name || "ONG sin nombre"}</h2>
          <p class="meta">${user.email}</p>
          <div class="tags">
            ${tags.map(tag => `<span class="tag">${tag}</span>`).join("")}
          </div>
        </aside>

        <section class="profile-main">
          <h3>Perfil de ONG</h3>
          <div class="list">
            <div class="info-box"><strong>Fecha de creación:</strong> ${p.createdAt || "-"}</div>
            <div class="info-box"><strong>Historia:</strong> ${p.history || "-"}</div>
            <div class="info-box"><strong>Cantidad de voluntarios:</strong> ${p.volunteersCount || 0}</div>
            <div class="info-box"><strong>Posiciones disponibles:</strong> ${p.positions || "-"}</div>
            <div class="info-box"><strong>Imágenes:</strong> ${p.images || "-"}</div>
            <div class="info-box"><strong>Motivación:</strong> ${p.motivation || "-"}</div>
            <div class="info-box"><strong>Lugar:</strong> ${p.place || "-"}</div>
            <div class="info-box"><strong>Horarios:</strong> ${p.schedules || "-"}</div>
            <div class="info-box"><strong>Descripción:</strong> ${p.description || "-"}</div>
          </div>
        </section>
      </div>
    `;
  }
}

window.showAuthFromProfile = function () {
  showView("authView");
};

// ===============================
// HELP / DONATE
// ===============================
window.handleHelp = function (ngoId) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    showToast("Debes iniciar sesión o registrarte para ayudar");
    showView("authView");
    return;
  }

  if (currentUser.role === "ngo") {
    showToast("Una ONG no puede aplicarse a sí misma");
    return;
  }

  const ngos = getData("ngos", []);
  const ngo = ngos.find(n => n.id === ngoId);
  if (!ngo) return;

  const requests = getData("requests", []);
  const request = {
    id: crypto.randomUUID(),
    ngoId,
    ngoName: ngo.name,
    senderId: currentUser.id,
    senderEmail: currentUser.email,
    senderRole: currentUser.role,
    senderName: currentUser.profile?.name || currentUser.email,
    senderProfile: currentUser.profile,
    status: "Pendiente",
    chatOpened: false,
    createdAt: new Date().toLocaleString()
  };

  requests.push(request);
  setData("requests", requests);

  showToast(`Solicitud enviada a ${ngo.name}`);
  showView("requestsView");
  renderRequests();
};

window.handleDonate = function (ngoId) {
  const ngos = getData("ngos", []);
  const ngo = ngos.find(n => n.id === ngoId);
  if (!ngo) return;

  donationInfo.innerHTML = `<p>Vas a donar a <strong>${ngo.name}</strong>.</p>`;
  donationNgoName.value = ngo.name;
  donationForm.classList.remove("hidden");

  showView("donationsView");
};

// ===============================
// REQUESTS / CHAT SIMULADO
// ===============================
function renderRequests() {
  const currentUser = getCurrentUser();
  const requests = getData("requests", []);
  requestsContainer.innerHTML = "";

  if (!currentUser) {
    requestsContainer.innerHTML = `
      <p>Debes iniciar sesión para ver solicitudes.</p>
    `;
    return;
  }

  let filtered = [];

  if (currentUser.role === "ngo") {
    filtered = requests.filter(r => r.ngoId === currentUser.id);
  } else {
    filtered = requests.filter(r => r.senderId === currentUser.id);
  }

  if (filtered.length === 0) {
    requestsContainer.innerHTML = `<p>No hay solicitudes aún.</p>`;
    return;
  }

  filtered.forEach(req => {
    const div = document.createElement("div");
    div.className = "request-item";

    div.innerHTML = `
      <p><strong>ONG:</strong> ${req.ngoName}</p>
      <p><strong>Solicitante:</strong> ${req.senderName} (${roleLabel(req.senderRole)})</p>
      <p><strong>Estado:</strong> ${req.status}</p>
      <p><strong>Fecha:</strong> ${req.createdAt}</p>
      <p><strong>Perfil enviado:</strong> ${resumeProfile(req.senderProfile)}</p>
    `;

    if (currentUser.role === "ngo" && req.status === "Pendiente") {
      const actions = document.createElement("div");
      actions.className = "card-actions";
      actions.innerHTML = `
        <button class="success" onclick="acceptRequest('${req.id}')">Aceptar</button>
        <button class="danger" onclick="rejectRequest('${req.id}')">Rechazar</button>
      `;
      div.appendChild(actions);
    }

    if (req.chatOpened) {
      const chatBox = document.createElement("div");
      chatBox.className = "info-box";
      chatBox.innerHTML = `
        <strong>Chat habilitado:</strong>
        <p>La ONG aceptó la solicitud. Aquí después puedes integrar un chat real con backend.</p>
      `;
      div.appendChild(chatBox);
    }

    requestsContainer.appendChild(div);
  });
}

window.acceptRequest = function (requestId) {
  const requests = getData("requests", []);
  const req = requests.find(r => r.id === requestId);
  if (!req) return;

  req.status = "Aceptada";
  req.chatOpened = true;
  setData("requests", requests);
  renderRequests();
  showToast("Solicitud aceptada y chat habilitado");
};

window.rejectRequest = function (requestId) {
  const requests = getData("requests", []);
  const req = requests.find(r => r.id === requestId);
  if (!req) return;

  req.status = "Rechazada";
  req.chatOpened = false;
  setData("requests", requests);
  renderRequests();
  showToast("Solicitud rechazada");
};

// ===============================
// DONATIONS
// ===============================
donationForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const currentUser = getCurrentUser();
  const ngoName = donationNgoName.value.trim();
  const amount = Number(donationAmount.value);
  const method = donationMethod.value;

  if (!ngoName || !amount || !method) {
    showToast("Completa todos los datos");
    return;
  }

  const donations = getData("donations", []);
  donations.push({
    id: crypto.randomUUID(),
    ngoName,
    amount,
    method,
    donor: currentUser ? currentUser.email : "Anónimo",
    createdAt: new Date().toLocaleString()
  });

  setData("donations", donations);
  donationForm.reset();
  donationNgoName.value = ngoName;
  renderDonationHistory();
  showToast("Donación registrada correctamente");
});

function renderDonationHistory() {
  const donations = getData("donations", []);
  donationHistory.innerHTML = "<hr><h3>Historial de donaciones</h3>";

  if (donations.length === 0) {
    donationHistory.innerHTML += "<p>No hay donaciones registradas.</p>";
    return;
  }

  donations.slice().reverse().forEach(d => {
    const div = document.createElement("div");
    div.className = "donation-item";
    div.innerHTML = `
      <p><strong>ONG:</strong> ${d.ngoName}</p>
      <p><strong>Monto:</strong> $${d.amount}</p>
      <p><strong>Método:</strong> ${d.method}</p>
      <p><strong>Donante:</strong> ${d.donor}</p>
      <p><strong>Fecha:</strong> ${d.createdAt}</p>
    `;
    donationHistory.appendChild(div);
  });
}

// ===============================
// UTILS
// ===============================
function roleLabel(role) {
  const labels = {
    participant: "Voluntario / Participante",
    company: "Empresa",
    ngo: "ONG"
  };
  return labels[role] || role;
}

function parseTags(text) {
  if (Array.isArray(text)) return text;
  return text
    .split(",")
    .map(t => t.trim())
    .filter(Boolean)
    .map(t => t.startsWith("#") ? t : `#${t}`);
}

function resumeProfile(profile = {}) {
  const values = Object.entries(profile)
    .slice(0, 4)
    .map(([k, v]) => `${k}: ${v}`)
    .join(" | ");
  return values || "Sin información";
}

// ===============================
// INIT
// ===============================
initStorage();
renderNgos();
updateUserStatus();
renderDonationHistory();
showView("homeView");
