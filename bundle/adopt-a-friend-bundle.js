/* ============================================================
   ADOPT A FRIEND — index.js
   Funcionalidades:
     1. GIT FLOW  → estructura en 3 archivos separados (Index.html, index.css, index.js)
     2. VISTAS    → Login, Registro, Catálogo, Formulario adopción,
                    Mis Solicitudes, Asistente IA, Tablero Kanban
     3. PERSISTENCIA → localStorage (usuarios, sesión, solicitudes, tareas)
     4. IA        → Asistente con lógica basada en reglas + API Anthropic
     5. TABLERO   → Kanban drag & drop con 4 columnas
   ============================================================ */

'use strict';

// ============================================================
// DATOS INICIALES — Mascotas de ejemplo
// ============================================================
const PETS_DEFAULT = [
  { id: 1, name: 'Toby',   age: '2 años',  breed: 'Raza Mestizo (Border Collie)', type: 'Perro', emoji: '🐕', img: null, desc: 'Busca familia. Muy activo y cariñoso.' },
  { id: 2, name: 'Mora',   age: '4 años',  breed: 'Raza Común Europeo',           type: 'Gato',  emoji: '🐱', img: null, desc: 'Busca familia. Tranquila y sociable.' },
  { id: 3, name: 'Copito', age: '1 año',   breed: 'Raza Belier',                  type: 'Otro',  emoji: '🐹', img: null, desc: 'Busca familia. Pequeño y adorable.' },
  { id: 4, name: 'Lola',   age: '3 años',  breed: 'Raza Shih Tzu',               type: 'Perro', emoji: '🐩', img: null, desc: 'Busca familia. Muy juguetona.' },
  { id: 5, name: 'Simba',  age: '5 años',  breed: 'Raza Siamés',                 type: 'Gato',  emoji: '🐈', img: null, desc: 'Busca familia. Independiente y elegante.' },
  { id: 6, name: 'Rocky',  age: '2 años',  breed: 'Raza Labrador',               type: 'Perro', emoji: '🦮', img: null, desc: 'Busca familia. Ideal para familias con niños.' },
];

const TASKS_DEFAULT = [
  { id: 't1', title: 'Revisar solicitudes nuevas',  desc: 'Ver las solicitudes del día',          col: 'pendiente' },
  { id: 't2', title: 'Entrevista adoptante Toby',   desc: 'Llamada programada para el lunes',     col: 'revision'  },
  { id: 't3', title: 'Aprobación Lola — García',    desc: 'Documentos verificados',               col: 'aprobado'  },
  { id: 't4', title: 'Entrega Simba — Rodríguez',   desc: 'Completada el 10/02/2026',             col: 'finalizado'},
];

// ============================================================
// ESTADO GLOBAL
// ============================================================
let currentUser  = null;
let currentPet   = null;   // mascota seleccionada para adopción
let activeFilter = 'Todos';
let draggedCardId = null;

// ============================================================
// PERSISTENCIA — helpers localStorage
// ============================================================
function lsGet(key, def = null) {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? JSON.parse(v) : def;
  } catch { return def; }
}
function lsSet(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

function getUsers()    { return lsGet('aaf_users',    {}); }
function saveUsers(u)  { lsSet('aaf_users', u); }
function getSession()  { return lsGet('aaf_session',  null); }
function saveSession(s){ lsSet('aaf_session', s); }
function getRequests() { return lsGet('aaf_requests', []); }
function saveRequests(r){ lsSet('aaf_requests', r); }
function getTasks()    { return lsGet('aaf_tasks',    TASKS_DEFAULT); }
function saveTasks(t)  { lsSet('aaf_tasks', t); }

// ============================================================
// INICIALIZACIÓN
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const session = getSession();
  if (session) {
    currentUser = session;
    enterApp();
  }
  // si no hay sesión, la vista login ya está activa por defecto
});

// ============================================================
// NAVEGACIÓN DE VISTAS (login / register / app)
// ============================================================
function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function enterApp() {
  showView('view-app');
  document.getElementById('topbar-user-name').textContent = `${currentUser.name} 👤`;
  switchTab('catalog');
  renderStats();
}

// ============================================================
// AUTH — LOGIN
// ============================================================
function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pw    = document.getElementById('login-pw').value;
  const errEl = document.getElementById('login-error');
  errEl.style.display = 'none';

  if (!email || !pw) { showErr(errEl, 'Completa todos los campos.'); return; }

  const users = getUsers();
  const user  = users[email];
  if (!user || user.password !== btoa(pw)) {
    showErr(errEl, 'Correo o contraseña incorrectos.');
    return;
  }
  currentUser = { email, name: user.name };
  saveSession(currentUser);
  enterApp();
}

// ============================================================
// AUTH — REGISTER
// ============================================================
function doRegister() {
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pw    = document.getElementById('reg-pw').value;
  const errEl = document.getElementById('reg-error');
  errEl.style.display = 'none';

  if (!name || !email || !pw) { showErr(errEl, 'Completa todos los campos.'); return; }
  if (pw.length < 6)          { showErr(errEl, 'La contraseña debe tener mínimo 6 caracteres.'); return; }

  const users = getUsers();
  if (users[email])           { showErr(errEl, 'Ya existe una cuenta con ese correo.'); return; }

  users[email] = { name, password: btoa(pw) };
  saveUsers(users);
  currentUser = { email, name };
  saveSession(currentUser);
  enterApp();
  showToast(`¡Bienvenido/a, ${name}! 🐾`);
}

// ============================================================
// AUTH — LOGOUT
// ============================================================
function doLogout() {
  currentUser = null;
  saveSession(null);
  showView('view-login');
  document.getElementById('login-email').value = '';
  document.getElementById('login-pw').value    = '';
}

// ============================================================
// UI HELPERS
// ============================================================
function showErr(el, msg) { el.textContent = msg; el.style.display = 'block'; }

function togglePw(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (inp.type === 'password') { inp.type = 'text'; btn.textContent = '🙈'; }
  else                         { inp.type = 'password'; btn.textContent = '👁'; }
}

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

function closeModal() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
}

// ============================================================
// TAB NAVIGATION (dentro del app shell)
// ============================================================
function switchTab(tab) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  document.getElementById(`tab-${tab}`).classList.add('active');
  const navBtn = document.getElementById(`nav-${tab}`);
  if (navBtn) navBtn.classList.add('active');

  // Render dinámico según tab
  if (tab === 'catalog')  renderCatalog();
  if (tab === 'requests') renderRequests();
  if (tab === 'board')    renderKanban();
}

// ============================================================
// STATS
// ============================================================
function renderStats() {
  const reqs    = getRequests().filter(r => r.userEmail === currentUser.email);
  const adopted = reqs.filter(r => r.status === 'done').length;
  document.getElementById('total-pets').textContent     = PETS_DEFAULT.length;
  document.getElementById('total-requests').textContent = reqs.length;
  document.getElementById('total-adopted').textContent  = adopted;
}

// ============================================================
// CATALOG
// ============================================================
let currentFilterType = 'Todos';
let searchQuery       = '';

function setFilter(type, btn) {
  currentFilterType = type;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderCatalog();
}

function filterPets() {
  searchQuery = document.getElementById('search-input').value.toLowerCase();
  renderCatalog();
}

function renderCatalog() {
  const grid = document.getElementById('pets-grid');
  let pets   = PETS_DEFAULT;

  if (currentFilterType !== 'Todos') pets = pets.filter(p => p.type === currentFilterType);
  if (searchQuery)  pets = pets.filter(p =>
    p.name.toLowerCase().includes(searchQuery) ||
    p.breed.toLowerCase().includes(searchQuery)
  );

  if (pets.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <span class="big">🔍</span>No hay mascotas con ese criterio.</div>`;
    return;
  }

  grid.innerHTML = pets.map(p => `
    <div class="pet-card" onclick="openPetDetail(${p.id})">
      <div class="pet-card-img">${petImgHtml(p)}</div>
      <div class="pet-card-body">
        <h3>${p.name}</h3>
        <p>${p.age}. ${p.breed}.<br>${p.desc}</p>
        <button class="btn-detail" onclick="event.stopPropagation(); openPetDetail(${p.id})">Ver detalles</button>
      </div>
    </div>`).join('');

  renderStats();
}

function petImgHtml(p) {
  return p.img
    ? `<img src="${p.img}" alt="${p.name}">`
    : p.emoji;
}

// ============================================================
// PET DETAIL MODAL
// ============================================================
function openPetDetail(id) {
  currentPet = PETS_DEFAULT.find(p => p.id === id);
  if (!currentPet) return;
  document.getElementById('pet-modal-content').innerHTML = `
    <div class="pet-detail-img">${petImgHtml(currentPet)}</div>
    <div class="pet-detail-name">${currentPet.emoji} ${currentPet.name}</div>
    <div class="pet-detail-info">
      <b>Edad:</b> ${currentPet.age}<br>
      <b>Raza:</b> ${currentPet.breed}<br>
      <b>Tipo:</b> ${currentPet.type}<br>
      <b>Descripción:</b> ${currentPet.desc}
    </div>`;
  document.getElementById('pet-modal').classList.add('open');
}

function goAdopt() {
  if (!currentPet) return;
  closeModal();
  // Cargar header del formulario
  document.getElementById('adopt-header').innerHTML = `
    <div class="fh-img">${petImgHtml(currentPet)}</div>
    <div>
      <h2>${currentPet.name}</h2>
      <p>${currentPet.age} · ${currentPet.breed}</p>
    </div>`;
  // Limpiar campos
  document.getElementById('adopt-name').value   = currentUser.name || '';
  document.getElementById('adopt-phone').value  = '';
  document.getElementById('adopt-reason').value = '';

  switchTab('adopt');
  // Mostrar la vista de adopción (no está en el nav, es interna)
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-adopt').classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
}

// ============================================================
// SUBMIT ADOPTION FORM
// ============================================================
function submitAdoption() {
  const name   = document.getElementById('adopt-name').value.trim();
  const phone  = document.getElementById('adopt-phone').value.trim();
  const reason = document.getElementById('adopt-reason').value.trim();

  if (!name || !phone || !reason) {
    showToast('⚠️ Completa todos los campos.'); return;
  }

  const reqs = getRequests();
  const newReq = {
    id:        'S' + Date.now(),
    petId:     currentPet.id,
    petName:   currentPet.name,
    petEmoji:  currentPet.emoji,
    petImg:    currentPet.img,
    userEmail: currentUser.email,
    userName:  name,
    phone,
    reason,
    status:    'revision',
    date:      new Date().toLocaleDateString('es-CO'),
  };
  reqs.push(newReq);
  saveRequests(reqs);

  // Agregar tarjeta al kanban automáticamente
  const tasks = getTasks();
  tasks.push({
    id:   'k' + Date.now(),
    title: `Solicitud ${currentPet.name} — ${name}`,
    desc: `#${newReq.id} · ${newReq.date}`,
    col:  'revision',
  });
  saveTasks(tasks);

  showToast('✅ Solicitud enviada con éxito');
  switchTab('requests');
}

// ============================================================
// MY REQUESTS
// ============================================================
const STATUS_LABELS = {
  revision: 'En revision',
  approved: 'Aprobado',
  done:     'Finalizado',
};
const STATUS_CLASSES = {
  revision: 'status-revision',
  approved: 'status-approved',
  done:     'status-done',
};

function renderRequests() {
  const list = document.getElementById('requests-list');
  const all  = getRequests().filter(r => r.userEmail === currentUser.email);

  if (all.length === 0) {
    list.innerHTML = `<div class="empty-state">
      <span class="big">📭</span>
      Aún no tienes solicitudes.<br>¡Explora el catálogo y adopta un amigo!
    </div>`;
    return;
  }

  list.innerHTML = all.reverse().map(r => `
    <div class="request-card" id="req-${r.id}">
      <div class="req-img">${r.petImg ? `<img src="${r.petImg}" alt="${r.petName}">` : r.petEmoji}</div>
      <div class="request-info">
        <h3>${r.petName}</h3>
        <p>Solicitud # ${r.id}<br>Fecha: ${r.date}</p>
        <div class="request-actions">
          <button class="icon-btn" title="Borrar" onclick="deleteRequest('${r.id}')">🗑</button>
          <button class="btn-view-detail" onclick="showRequestDetail('${r.id}')">Ver detalles</button>
        </div>
      </div>
      <span class="status-badge ${STATUS_CLASSES[r.status] || 'status-revision'}">
        ${STATUS_LABELS[r.status] || r.status}
      </span>
    </div>`).join('');

  renderStats();
}

function deleteRequest(id) {
  if (!confirm('¿Eliminar esta solicitud?')) return;
  let reqs = getRequests().filter(r => r.id !== id);
  saveRequests(reqs);
  renderRequests();
  showToast('🗑 Solicitud eliminada');
}

function showRequestDetail(id) {
  const r = getRequests().find(r => r.id === id);
  if (!r) return;
  alert(`Solicitud: ${r.id}\nMascota: ${r.petName}\nEstado: ${STATUS_LABELS[r.status]}\nFecha: ${r.date}\nRazón: ${r.reason}`);
}

// ============================================================
// KANBAN BOARD
// ============================================================
const COL_COLORS = {
  pendiente:  '#ffb74d',
  revision:   '#42a5f5',
  aprobado:   '#66bb6a',
  finalizado: '#ab47bc',
};

function renderKanban() {
  const tasks = getTasks();
  const cols  = ['pendiente', 'revision', 'aprobado', 'finalizado'];

  cols.forEach(col => {
    const colTasks = tasks.filter(t => t.col === col);
    const container = document.getElementById(`cards-${col}`);
    document.getElementById(`cnt-${col}`).textContent = colTasks.length;

    container.innerHTML = colTasks.map(t => `
      <div class="kanban-card" draggable="true"
           ondragstart="dragStart(event,'${t.id}')"
           style="border-left-color:${COL_COLORS[col]}">
        <button class="del-card" onclick="deleteTask('${t.id}')" title="Eliminar">✕</button>
        <h4>${t.title}</h4>
        <p>${t.desc}</p>
      </div>`).join('');
  });
}

function dragStart(e, id) {
  draggedCardId = id;
  e.dataTransfer.effectAllowed = 'move';
}

function dropCard(e, col) {
  e.preventDefault();
  if (!draggedCardId) return;
  const tasks = getTasks();
  const task  = tasks.find(t => t.id === draggedCardId);
  if (task) { task.col = col; saveTasks(tasks); renderKanban(); }
  draggedCardId = null;
}

function openTaskModal() {
  document.getElementById('task-title').value = '';
  document.getElementById('task-desc').value  = '';
  document.getElementById('task-col').value   = 'pendiente';
  document.getElementById('task-modal').classList.add('open');
}

function saveTask() {
  const title = document.getElementById('task-title').value.trim();
  const desc  = document.getElementById('task-desc').value.trim();
  const col   = document.getElementById('task-col').value;
  if (!title) { showToast('⚠️ Escribe un título'); return; }
  const tasks = getTasks();
  tasks.push({ id: 'k' + Date.now(), title, desc: desc || '—', col });
  saveTasks(tasks);
  closeModal();
  renderKanban();
  showToast('✅ Tarea agregada');
}

function deleteTask(id) {
  const tasks = getTasks().filter(t => t.id !== id);
  saveTasks(tasks);
  renderKanban();
}

// ============================================================
// IA — ASISTENTE (reglas + llamada a API Anthropic)
// ============================================================
const AI_SYSTEM = `Eres "PetBot", el asistente virtual de "Adopt a Friend", 
una plataforma de adopción de mascotas en Colombia. 
Responde en español, de forma amigable, breve (máximo 3 oraciones) y con emojis 🐾.
Si te preguntan sobre mascotas disponibles, menciona: Toby (perro, 2 años), 
Mora (gato, 4 años), Copito (conejo, 1 año), Lola (perro, 3 años), 
Simba (gato, 5 años), Rocky (perro, 2 años).
Si te preguntan sobre el proceso, explica: buscar mascota → llenar formulario → esperar aprobación → adoptar.`;

let chatHistory = [];

async function sendChat() {
  const inp = document.getElementById('chat-input');
  const msg = inp.value.trim();
  if (!msg) return;
  inp.value = '';
  addChatBubble(msg, 'user');
  chatHistory.push({ role: 'user', content: msg });
  await getAIResponse();
}

function sendQuick(msg) {
  document.getElementById('chat-input').value = msg;
  sendChat();
}

function addChatBubble(text, role) {
  const box = document.getElementById('chat-box');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.innerHTML = `
    <div class="chat-avatar">${role === 'user' ? '😊' : '🤖'}</div>
    <div class="chat-bubble">${text}</div>`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function addTyping() {
  const box = document.getElementById('chat-box');
  const div = document.createElement('div');
  div.className = 'chat-msg bot typing-wrap';
  div.id = 'typing-indicator';
  div.innerHTML = `<div class="chat-avatar">🤖</div><div class="chat-bubble typing-indicator">Escribiendo...</div>`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function removeTyping() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

async function getAIResponse() {
  addTyping();
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system:     AI_SYSTEM,
        messages:   chatHistory,
      }),
    });

    const data = await response.json();
    removeTyping();

    let reply = '';
    if (data.content && data.content[0] && data.content[0].text) {
      reply = data.content[0].text;
    } else {
      reply = fallbackResponse(chatHistory[chatHistory.length - 1].content);
    }

    chatHistory.push({ role: 'assistant', content: reply });
    addChatBubble(reply, 'bot');

  } catch (err) {
    removeTyping();
    const reply = fallbackResponse(chatHistory[chatHistory.length - 1].content);
    chatHistory.push({ role: 'assistant', content: reply });
    addChatBubble(reply, 'bot');
  }
}

// Respuestas de respaldo si la API no está disponible
function fallbackResponse(msg) {
  const m = msg.toLowerCase();
  if (m.includes('disponible') || m.includes('mascotas') || m.includes('hay'))
    return 'Tenemos disponibles: 🐕 Toby (2 años), 🐱 Mora (4 años), 🐹 Copito (1 año), 🐩 Lola (3 años), 🐈 Simba (5 años) y 🦮 Rocky (2 años). ¡Todos buscan un hogar amoroso! 🐾';
  if (m.includes('proceso') || m.includes('adopci'))
    return 'El proceso es sencillo 🐾: (1) Elige tu mascota en el catálogo, (2) llena el formulario de adopción, (3) espera aprobación y (4) ¡recibe a tu nuevo amigo! 🏡';
  if (m.includes('perro') || m.includes('dog'))
    return '🐶 Nuestros perros son Toby (Border Collie, 2 años), Lola (Shih Tzu, 3 años) y Rocky (Labrador, 2 años). Todos son cariñosos y buscan un hogar amoroso.';
  if (m.includes('gato') || m.includes('cat'))
    return '🐱 Tenemos a Mora (Común Europeo, 4 años) y Simba (Siamés, 5 años). Son tranquilos y perfectos para apartamento.';
  if (m.includes('cuidado') || m.includes('consejo'))
    return 'Consejo clave 🐾: dale a tu mascota agua fresca, alimentación balanceada, ejercicio diario y mucho amor. ¡Las visitas al veterinario regulares son esenciales!';
  if (m.includes('hola') || m.includes('buenos'))
    return '¡Hola! 🐾 Estoy aquí para ayudarte a encontrar tu compañero perfecto. ¿Buscas perro, gato u otra mascota?';
  return '¡Gracias por tu pregunta! 🐾 Puedo ayudarte con información sobre nuestras mascotas, el proceso de adopción o consejos de cuidado. ¿Qué deseas saber?';
}

// ============================================================
// INIT — asegura que el catálogo cargue al entrar a la app
// ============================================================
function renderInitialCatalog() {
  renderCatalog();
}

