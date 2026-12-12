// Register Service Worker for PWA / APK capability
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

const STORAGE_KEY = 'wafaapass_pro_data_v1';

const defaultState = {
  settings: {
    shopName: 'Royal Cut & Spa',
    city: 'قسنطينة • حي سيدي مبروك',
    maxStamps: 5,
    rewardText: 'حلاقة مجانية + عناية بالبشرة',
    coords: '36.3650, 6.6147',
    geoMsg: 'راكم قراب لـ Royal Cut! تبقى لك ختم واحد على حلاقتك المجانية ✂️🎁'
  },
  activeClientId: 'c1',
  clients: [
    {
      id: 'c1',
      name: 'أيوب بارور',
      phone: '0550 12 34 56',
      stamps: 4,
      totalVisits: 14,
      rewardsClaimed: 2,
      lastVisit: '2026-12-12 11:20'
    },
    {
      id: 'c2',
      name: 'محمد أمين زغدود',
      phone: '0661 88 44 10',
      stamps: 5,
      totalVisits: 10,
      rewardsClaimed: 1,
      lastVisit: '2026-12-12 10:05'
    },
    {
      id: 'c3',
      name: 'ياسين بوعلام',
      phone: '0770 33 19 82',
      stamps: 2,
      totalVisits: 7,
      rewardsClaimed: 1,
      lastVisit: '2026-12-11 18:45'
    },
    {
      id: 'c4',
      name: 'كريم منصوري',
      phone: '0554 90 11 22',
      stamps: 1,
      totalVisits: 1,
      rewardsClaimed: 0,
      lastVisit: '2026-12-12 13:10'
    }
  ],
  bookings: [
    {
      id: 'b1',
      clientId: 'c1',
      clientName: 'أيوب بارور',
      service: 'حلاقة كاملة + تدريج VIP',
      date: '2026-12-12',
      time: '17:00',
      status: 'confirmed'
    },
    {
      id: 'b2',
      clientId: 'c3',
      clientName: 'ياسين بوعلام',
      service: 'حلاقة شعر + لحية',
      date: '2026-12-12',
      time: '18:30',
      status: 'pending'
    }
  ],
  logs: [
    { id: 'l1', clientId: 'c4', clientName: 'كريم منصوري', action: 'إضافة ختم جديد (1/5)', type: 'stamp', timestamp: '2026-12-12 • 13:10', hour: 13 },
    { id: 'l2', clientId: 'c1', clientName: 'أيوب بارور', action: 'إضافة ختم جديد (4/5)', type: 'stamp', timestamp: '2026-12-12 • 11:20', hour: 11 },
    { id: 'l3', clientId: 'c2', clientName: 'محمد أمين زغدود', action: 'اكتمال البطاقة (5/5) — جاهز للمكافأة 🎁', type: 'reward', timestamp: '2026-12-12 • 10:05', hour: 10 },
    { id: 'l4', clientId: 'c1', clientName: 'أيوب بارور', action: 'حجز موعد: حلاقة كاملة + تدريج VIP', type: 'booking', timestamp: '2026-12-12 • 09:40', hour: 9 },
    { id: 'l5', clientId: 'c3', clientName: 'ياسين بوعلام', action: 'إضافة ختم جديد (2/5)', type: 'stamp', timestamp: '2026-12-11 • 18:45', hour: 18 }
  ]
};

let state = loadState();

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetDemoData() {
  state = structuredClone(defaultState);
  saveState();
  renderAll();
  showToast('تمت إعادة ضبط البيانات التجريبية بنجاح 🔄');
}

// Switch between Visitor Mobile View & Admin Dashboard
function switchRole(role) {
  const visitorView = document.getElementById('visitorView');
  const adminView = document.getElementById('adminView');
  const btnVisitor = document.getElementById('btnVisitorMode');
  const btnAdmin = document.getElementById('btnAdminMode');

  if (role === 'visitor') {
    visitorView.classList.remove('hidden');
    adminView.classList.add('hidden');
    btnVisitor.classList.add('active');
    btnAdmin.classList.remove('active');
  } else {
    visitorView.classList.add('hidden');
    adminView.classList.remove('hidden');
    btnAdmin.classList.add('active');
    btnVisitor.classList.remove('active');
  }
  renderAll();
}

function selectVisitor(clientId) {
  state.activeClientId = clientId;
  saveState();
  renderVisitorView();
}

// Render Visitor Pass & History
function renderVisitorView() {
  const select = document.getElementById('visitorSelect');
  select.innerHTML = state.clients
    .map(c => `<option value="${c.id}" ${c.id === state.activeClientId ? 'selected' : ''}>${c.name} (${c.stamps}/${state.settings.maxStamps})</option>`)
    .join('');

  const client = state.clients.find(c => c.id === state.activeClientId) || state.clients[0];
  if (!client) return;

  document.getElementById('headerShopName').textContent = state.settings.shopName;
  document.getElementById('cardShopTitle').textContent = state.settings.shopName;
  document.getElementById('cardShopCity').textContent = state.settings.city;
  document.getElementById('cardRewardText').textContent = state.settings.rewardText;
  document.getElementById('cardClientName').textContent = client.name;
  document.getElementById('cardClientPhone').textContent = client.phone;

  const max = Number(state.settings.maxStamps);
  document.getElementById('cardStampCounter').textContent = `${client.stamps} / ${max} أختام`;
  document.getElementById('cardTierBadge').textContent = client.totalVisits >= 10 ? 'VIP PLATINUM' : 'MEMBER PASS';

  // Render Stamps Slots
  const grid = document.getElementById('stampsGrid');
  grid.style.gridTemplateColumns = `repeat(${Math.min(max, 5)}, 1fr)`;
  let slotsHtml = '';
  for (let i = 1; i <= max; i++) {
    const isFilled = i <= client.stamps;
    const isLast = i === max;
    slotsHtml += `
      <div class="stamp-slot ${isFilled ? 'filled' : ''} ${isLast ? 'reward-slot' : ''}">
        ${isLast ? '🎁' : (isFilled ? '✓' : i)}
      </div>
    `;
  }
  grid.innerHTML = slotsHtml;

  // Draw deterministic QR code on canvas
  drawFakeQR(client.id + '-' + client.stamps);

  // Set default date for booking
  const dateInput = document.getElementById('bookDate');
  if (!dateInput.value) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }

  // Render Visitor Personal Logs
  const myLogs = state.logs.filter(l => l.clientId === client.id);
  const historyEl = document.getElementById('visitorHistoryList');
  historyEl.innerHTML = myLogs.length
    ? myLogs.map(l => `
      <div class="timeline-item ${l.type === 'booking' ? 'booking-type' : (l.type === 'reward' ? 'reward-type' : '')}">
        <div>
          <strong style="font-size:0.86rem;display:block">${l.action}</strong>
          <small style="color:var(--text-muted);font-size:0.75rem">${l.timestamp}</small>
        </div>
      </div>
    `).join('')
    : '<p style="color:var(--text-muted);font-size:0.85rem">لا يوجد سجل نشاط بعد.</p>';
}

// Render Admin Dashboard
function renderAdminDashboard() {
  const todayStr = '2026-12-12';
  document.getElementById('kpiTotalClients').textContent = state.clients.length;
  document.getElementById('kpiTodayVisits').textContent = state.logs.filter(l => l.timestamp.startsWith(todayStr) && l.type === 'stamp').length;
  document.getElementById('kpiRewardsRedeemed').textContent = state.clients.reduce((sum, c) => sum + c.rewardsClaimed, 0);
  document.getElementById('kpiBookingsCount').textContent = state.bookings.length;

  // Fill settings inputs
  document.getElementById('setShopName').value = state.settings.shopName;
  document.getElementById('setMaxStamps').value = state.settings.maxStamps;
  document.getElementById('setCoords').value = state.settings.coords;
  document.getElementById('setRewardText').value = state.settings.rewardText;
  document.getElementById('setGeoMsg').value = state.settings.geoMsg;

  // Filter & render clients table
  const query = (document.getElementById('adminSearch').value || '').trim().toLowerCase();
  const filteredClients = state.clients.filter(c =>
    c.name.toLowerCase().includes(query) || c.phone.includes(query)
  );

  const max = Number(state.settings.maxStamps);
  document.getElementById('adminClientsTable').innerHTML = filteredClients.map(c => {
    const pct = Math.min(100, Math.round((c.stamps / max) * 100));
    const readyReward = c.stamps >= max;
    return `
      <tr>
        <td>
          <strong>${c.name}</strong>
          <small style="display:block;color:var(--text-muted);font-size:0.76rem">${c.phone} • ${c.totalVisits} زيارة</small>
        </td>
        <td style="min-width:130px">
          <div style="display:flex;justify-content:space-between;font-size:0.78rem">
            <span>${c.stamps} / ${max}</span>
            <span style="color:${readyReward ? '#fbbf24' : '#34d399'}">${readyReward ? 'مكافأة جاهزة!' : pct + '%'}</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </td>
        <td style="font-size:0.78rem;color:var(--text-muted)">${c.lastVisit}</td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn btn-primary" style="padding:6px 10px;font-size:0.76rem" onclick="addStamp('${c.id}')">+ ختم</button>
            ${readyReward ? `<button class="btn btn-gold" style="padding:6px 10px;font-size:0.76rem" onclick="redeemReward('${c.id}')">🎁 صرف المكافأة</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Render Bookings Table
  document.getElementById('adminBookingsTable').innerHTML = state.bookings.map(b => `
    <tr>
      <td><strong>${b.clientName}</strong></td>
      <td>${b.service}</td>
      <td style="font-size:0.8rem">${b.date} • <strong>${b.time}</strong></td>
      <td>
        <span class="badge ${b.status === 'confirmed' ? 'badge-confirmed' : 'badge-pending'}">
          ${b.status === 'confirmed' ? 'مؤكد' : 'قيد الانتظار'}
        </span>
      </td>
      <td>
        <div style="display:flex;gap:6px">
          ${b.status !== 'confirmed' ? `<button class="btn btn-success" style="padding:5px 9px;font-size:0.75rem" onclick="confirmBooking('${b.id}')">تأكيد</button>` : ''}
          <button class="btn btn-danger" style="padding:5px 9px;font-size:0.75rem" onclick="deleteBooking('${b.id}')">حذف</button>
        </div>
      </td>
    </tr>
  `).join('');

  // Render Hourly Activity Chart
  const hours = [9, 10, 11, 13, 15, 17, 18, 20];
  const counts = hours.map(h => state.logs.filter(l => l.hour === h).length || (h % 3) + 1);
  const maxBar = Math.max(...counts, 1);

  document.getElementById('hourlyChart').innerHTML = hours.map((h, idx) => {
    const heightPct = Math.round((counts[idx] / maxBar) * 100);
    return `
      <div class="bar-col">
        <strong style="font-size:0.72rem">${counts[idx]}</strong>
        <div class="bar-stick" style="height:${heightPct}%"></div>
        <span>${h}:00</span>
      </div>
    `;
  }).join('');

  // Render Full Live History Timeline
  document.getElementById('adminTimeline').innerHTML = state.logs.map(l => `
    <div class="timeline-item ${l.type === 'booking' ? 'booking-type' : (l.type === 'reward' ? 'reward-type' : '')}">
      <div>
        <strong style="font-size:0.86rem;display:block">${l.clientName}</strong>
        <span style="font-size:0.8rem;color:#cbd5e1">${l.action}</span>
      </div>
      <span style="font-size:0.74rem;color:var(--text-muted);white-space:nowrap">${l.timestamp}</span>
    </div>
  `).join('');
}

// Admin Action: Add Stamp
function addStamp(clientId) {
  const client = state.clients.find(c => c.id === clientId);
  if (!client) return;
  const max = Number(state.settings.maxStamps);

  if (client.stamps < max) {
    client.stamps += 1;
  }
  client.totalVisits += 1;
  const now = getNowFormatted();
  client.lastVisit = now.full;

  const isComplete = client.stamps >= max;
  state.logs.unshift({
    id: 'l' + Date.now(),
    clientId: client.id,
    clientName: client.name,
    action: isComplete
      ? `اكتمال البطاقة (${client.stamps}/${max}) — مؤهل للمكافأة 🎁`
      : `إضافة ختم جديد (${client.stamps}/${max})`,
    type: isComplete ? 'reward' : 'stamp',
    timestamp: now.display,
    hour: now.hour
  });

  saveState();
  renderAll();
  showToast(`تم تسجيل ختم لـ ${client.name} (${client.stamps}/${max}) ✅`);
}

// Admin Action: Redeem Reward
function redeemReward(clientId) {
  const client = state.clients.find(c => c.id === clientId);
  if (!client) return;

  client.stamps = 0;
  client.rewardsClaimed += 1;
  const now = getNowFormatted();

  state.logs.unshift({
    id: 'l' + Date.now(),
    clientId: client.id,
    clientName: client.name,
    action: `استبدال المكافأة: ${state.settings.rewardText} 🎉`,
    type: 'reward',
    timestamp: now.display,
    hour: now.hour
  });

  saveState();
  renderAll();
  showToast(`تم صرف المكافأة للزبون ${client.name} وتصفير العداد 🎁`);
}

// Visitor Action: Submit Booking
function submitBooking(e) {
  e.preventDefault();
  const client = state.clients.find(c => c.id === state.activeClientId);
  if (!client) return;

  const service = document.getElementById('bookService').value;
  const date = document.getElementById('bookDate').value;
  const time = document.getElementById('bookTime').value;
  const now = getNowFormatted();

  state.bookings.unshift({
    id: 'b' + Date.now(),
    clientId: client.id,
    clientName: client.name,
    service,
    date,
    time,
    status: 'pending'
  });

  state.logs.unshift({
    id: 'l' + Date.now(),
    clientId: client.id,
    clientName: client.name,
    action: `حجز مكان جديد: ${service} (${date} - ${time})`,
    type: 'booking',
    timestamp: now.display,
    hour: now.hour
  });

  saveState();
  renderAll();
  showToast('تم إرسال حجزك بنجاح! سيظهر فوراً في لوحة الأدمن 📅');
}

function confirmBooking(bookingId) {
  const b = state.bookings.find(item => item.id === bookingId);
  if (b) {
    b.status = 'confirmed';
    saveState();
    renderAll();
    showToast(`تم تأكيد حجز ${b.clientName} ✅`);
  }
}

function deleteBooking(bookingId) {
  state.bookings = state.bookings.filter(item => item.id !== bookingId);
  saveState();
  renderAll();
}

function saveShopSettings(e) {
  e.preventDefault();
  state.settings.shopName = document.getElementById('setShopName').value;
  state.settings.maxStamps = Number(document.getElementById('setMaxStamps').value);
  state.settings.coords = document.getElementById('setCoords').value;
  state.settings.rewardText = document.getElementById('setRewardText').value;
  state.settings.geoMsg = document.getElementById('setGeoMsg').value;
  saveState();
  renderAll();
  showToast('تم حفظ إعدادات المحل والتنبيه الجغرافي بنجاح ⚙️');
}

// Modal for new visitor
function openNewClientModal() {
  document.getElementById('newClientModal').classList.remove('hidden');
}

function closeNewClientModal() {
  document.getElementById('newClientModal').classList.add('hidden');
}

function createNewClient(e) {
  e.preventDefault();
  const name = document.getElementById('newClientName').value.trim();
  const phone = document.getElementById('newClientPhone').value.trim();
  if (!name || !phone) return;

  const newId = 'c' + Date.now();
  const now = getNowFormatted();
  state.clients.unshift({
    id: newId,
    name,
    phone,
    stamps: 1,
    totalVisits: 1,
    rewardsClaimed: 0,
    lastVisit: now.full
  });
  state.activeClientId = newId;

  state.logs.unshift({
    id: 'l' + Date.now(),
    clientId: newId,
    clientName: name,
    action: 'إصدار بطاقة ولاء جديدة + ختم ترحيبي (1)',
    type: 'stamp',
    timestamp: now.display,
    hour: now.hour
  });

  saveState();
  closeNewClientModal();
  document.getElementById('newClientName').value = '';
  document.getElementById('newClientPhone').value = '';
  renderAll();
  showToast(`تم إصدار بطاقة رقمية لـ ${name} بنجاح 🎉`);
}

// Geofencing Lockscreen Simulation & Wallet Toast
function triggerGeoAlert() {
  document.getElementById('geoShopLabel').textContent = `${state.settings.shopName} • تنبيه جغرافي (${state.settings.coords})`;
  document.getElementById('geoMessageText').textContent = state.settings.geoMsg;
  const toast = document.getElementById('geoToast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4800);
}

function triggerAddToWallet() {
  showToast('جاهز للإضافة إلى Apple Wallet / Google Wallet أو تثبيته كتطبيق على الشاشة الرئيسية 📲');
}

function showToast(customMsg) {
  document.getElementById('geoShopLabel').textContent = `${state.settings.shopName} • إشعار النظام`;
  document.getElementById('geoMessageText').textContent = customMsg;
  const toast = document.getElementById('geoToast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3800);
}

// 3D Tilt effect on Wallet Card
const cardEl = document.getElementById('walletCard');
if (cardEl) {
  cardEl.addEventListener('mousemove', (e) => {
    const rect = cardEl.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    cardEl.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  });
  cardEl.addEventListener('mouseleave', () => {
    cardEl.style.transform = 'rotateY(0deg) rotateX(0deg)';
  });
}

// Clean Deterministic QR Matrix Generator
function drawFakeQR(seedText) {
  const canvas = document.getElementById('qrCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 76, 76);
  ctx.fillStyle = '#090b10';

  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = ((hash << 5) - hash) + seedText.charCodeAt(i);
    hash |= 0;
  }

  const size = 11;
  const cell = 6;
  const offset = 5;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isFinder = (r < 3 && c < 3) || (r < 3 && c > size - 4) || (r > size - 4 && c < 3);
      const bit = ((Math.abs(hash + r * 31 + c * 17)) % 3) === 0;
      if (isFinder || bit) {
        ctx.fillRect(offset + c * cell, offset + r * cell, cell - 1, cell - 1);
      }
    }
  }
}

function getNowFormatted() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const timeStr = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return {
    full: `${dateStr} ${timeStr}`,
    display: `${dateStr} • ${timeStr}`,
    hour: d.getHours()
  };
}

function renderAll() {
  renderVisitorView();
  renderAdminDashboard();
}

renderAll();
