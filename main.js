// ── BOTTOM NAV PAGES ─────────────────────────────────────────────
// Main 4 tabs + "More" sheet for rest
const BOTTOM_PAGES = ['home','chat','dm','resources'];
const MORE_ITEMS = [
  { hash:'dm',           emoji:'📩', label:'Direct Msg' },
  { hash:'lostandfound', emoji:'🔍', label:'Lost & Found' },
  { hash:'confessions',  emoji:'🤫', label:'Confessions' },
  { hash:'marketplace',  emoji:'🛒', label:'Marketplace' },
  { hash:'campusmap',    emoji:'🗺️', label:'Campus Map' },
  { hash:'leaderboard',  emoji:'🏆', label:'Leaderboard' },
  { hash:'groupcall',    emoji:'📹', label:'Video Call' },
  { hash:'cgpa',         emoji:'📊', label:'CGPA Calc' },
  { hash:'attendance',   emoji:'📋', label:'Attendance' },
  { hash:'assignments',  emoji:'📝', label:'Assignments' },
  { hash:'poststory',    emoji:'✨', label:'Post Story' },
  { hash:'profile',      emoji:'👤', label:'Profile' },
];

function renderNavbar() {
  const nav = $("#navbar");
  const mobileNav = $("#mobileNav");
  if (!nav) return;

  const isDark = getTheme() === 'dark';
  const themeBtn = `<button id="themeBtn" title="Toggle dark mode" class="navlink text-lg">${isDark ? '☀️' : '🌙'}</button>`;

  if (isLoggedIn()) {
    const links = [
      ["🏠 Home","#home"],["💬 Chat","#chat"],["📚 Resources","#resources"],
      ["🔍 L&F","#lostandfound"],["⏳ Exams","#exams"],["🤫","#confessions"],
      ["🛒","#marketplace"],["🗺️","#campusmap"],["🏆","#leaderboard"],
      ["📹","#groupcall"],["📊","#cgpa"],["📋","#attendance"],["📝","#assignments"],
      ...(isAdmin() ? [["⚙️","#admin"]] : []),
      ["👤","#profile"],
    ];
    nav.innerHTML = links.map(l=>`<a href="${l[1]}" class="navlink text-xs">${l[0]}</a>`).join('') +
      `<button id="logoutBtn" class="navlink text-red-500 text-xs">Logout</button>` + themeBtn;

    // Mobile dropdown nav
    if (mobileNav) mobileNav.innerHTML = [
      ["🏠 Home","#home"],["💬 Chat","#chat"],["📚 Resources","#resources"],
      ["🔍 Lost & Found","#lostandfound"],["⏳ Exam Countdown","#exams"],
      ["🤫 Confessions","#confessions"],["🛒 Marketplace","#marketplace"],
      ["🗺️ Campus Map","#campusmap"],["🏆 Leaderboard","#leaderboard"],
      ["📹 Video Call","#groupcall"],["📊 CGPA Calculator","#cgpa"],
      ["📋 Attendance","#attendance"],["📝 Assignments","#assignments"],
      ...(isAdmin() ? [["⚙️ Admin Panel","#admin"]] : []),
      ["👤 Profile","#profile"],
    ].map(l=>`<a href="${l[1]}" class="navlink text-sm">${l[0]}</a>`).join('') +
      `<button id="logoutBtnM" class="navlink text-red-500 text-sm text-left">Logout</button>` + themeBtn;
  } else {
    nav.innerHTML = `<a href="#login" class="navlink text-sm">Login</a><a href="#register" class="navlink text-sm">Register</a>` + themeBtn;
    if (mobileNav) mobileNav.innerHTML = `<a href="#login" class="navlink text-sm">Login</a><a href="#register" class="navlink text-sm">Register</a>` + themeBtn;
  }

  document.querySelectorAll("#logoutBtn,#logoutBtnM").forEach(b => b.addEventListener("click", logout));
  document.querySelectorAll("#themeBtn").forEach(b => b.addEventListener("click", () => { toggleTheme(); renderNavbar(); }));

  const cur = location.hash || "#home";
  document.querySelectorAll(".navlink[href]").forEach(l => {
    l.getAttribute("href") === cur ? l.classList.add("active") : l.classList.remove("active");
  });

  updateBottomNav();
}

// ── BOTTOM NAV ───────────────────────────────────────────────────
function updateBottomNav() {
  const bn = $("#bottomNav");
  const moreGrid = $("#moreGrid");
  if (!bn) return;

  if (!isLoggedIn()) { bn.classList.add('hidden'); return; }
  bn.classList.remove('hidden');

  const cur = location.hash.replace('#','') || 'home';
  document.querySelectorAll('.bnav-item').forEach(el => {
    const page = el.dataset.page;
    if (page === cur || (page === 'more' && !BOTTOM_PAGES.includes(cur))) {
      el.classList.add('text-blue-600'); el.classList.remove('text-zinc-500');
    } else {
      el.classList.remove('text-blue-600'); el.classList.add('text-zinc-500');
    }
  });

  // More button handler
  const moreBtn = $("#moreBtn");
  if (moreBtn) moreBtn.onclick = (e) => { e.preventDefault(); openMoreSheet(); };

  // Populate more grid
  if (moreGrid) {
    moreGrid.innerHTML = MORE_ITEMS.map(item => `
      <a href="#${item.hash}" onclick="closeMoreSheet()" class="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors no-underline">
        <span class="text-2xl">${item.emoji}</span>
        <span class="text-[10px] text-zinc-600 dark:text-zinc-400 text-center leading-tight">${item.label}</span>
      </a>`).join('');
    if (isAdmin()) moreGrid.innerHTML += `<a href="#admin" onclick="closeMoreSheet()" class="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 no-underline">
      <span class="text-2xl">⚙️</span><span class="text-[10px] text-zinc-600 dark:text-zinc-400">Admin</span></a>`;
  }
}

function openMoreSheet() {
  const sheet = $("#moreSheet");
  if (sheet) sheet.classList.remove('hidden');
}
function closeMoreSheet() {
  const sheet = $("#moreSheet");
  if (sheet) sheet.classList.add('hidden');
}

// ── ROUTER ───────────────────────────────────────────────────────
function setupMobileMenu() {
  const menuBtn = $("#menuBtn");
  const mobileNav = $("#mobileNav");
  if (menuBtn && mobileNav) menuBtn.onclick = () => mobileNav.classList.toggle("hidden");
}

function router() {
  renderNavbar();
  try { if (typeof cleanupChat === 'function') cleanupChat(); } catch(e) {}
  try { if (typeof cleanupDM === 'function') cleanupDM(); } catch(e) {}
  const mobileNav = $("#mobileNav");
  if (mobileNav) mobileNav.classList.add("hidden");

  const hash = location.hash.replace("#","").trim();

  if (hash === "login")    { renderLogin();    return; }
  if (hash === "register") { renderRegister(); return; }
  if (hash === "more")     { openMoreSheet();  return; }

  if (!isLoggedIn()) { renderLogin(); return; }

  const routes = {
    chat:         renderChat,
    dm:           renderDMInbox,
    profile:      renderProfile,
    resources:    renderResources,
    lostandfound: renderLostFound,
    exams:        renderExamCountdown,
    confessions:  renderConfessions,
    marketplace:  renderMarketplace,
    admin:        renderAdmin,
    campusmap:    renderCampusMap,
    leaderboard:  renderLeaderboard,
    groupcall:    renderGroupCall,
    cgpa:         renderCGPA,
    attendance:   renderAttendance,
    assignments:  renderAssignments,
    poststory:    renderPostStory,
  };

  // Handle profile-uid routes e.g. #profile-abc123
  if (hash.startsWith('profile-')) {
    const uid = hash.replace('profile-', '');
    if (uid && typeof viewUserProfile === 'function') { viewUserProfile(uid); return; }
  }
  // Handle dm-uid routes
  if (hash.startsWith('dm-')) {
    const uid = hash.replace('dm-', '');
    if (uid && typeof openDM === 'function') { openDM(uid); return; }
  }

  const fn = routes[hash];
  if (fn) fn(); else renderHome();
}

window.addEventListener("hashchange", router);

// ── INIT ─────────────────────────────────────────────────────────
window.addEventListener("DOMContentLoaded", () => {
  initializeFirebase();
  applyTheme();
  setupAuthListener();
  setupMobileMenu();
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Register Service Worker for PWA
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  router();
});
