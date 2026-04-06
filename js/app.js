// ============================================================
// BookVerse - Main App JS (ИСПРАВЛЕННАЯ ВЕРСИЯ)
// ============================================================

// ---- Toast ----
function showToast(msg, type = 'info') {
  const c = document.getElementById('toast-container');
  if (!c) return;
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => { t.style.animation = 'toastOut 0.3s ease forwards'; setTimeout(() => t.remove(), 300); }, 3000);
}

// ---- Theme ----
function applyTheme() {
  const t = STORE.getTheme();
  document.body.classList.toggle('dark', t === 'dark');
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.innerHTML = t === 'dark' ? '☀️' : '🌙';
    btn.title = t === 'dark' ? 'Yorug\' rejimga o\'tish' : 'Qorong\'i rejimga o\'tish';
  }
}

function toggleTheme() {
  const current = STORE.getTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  STORE.setTheme(next);
  applyTheme();
  showToast(next === 'dark' ? '🌙 Qorong\'i rejim' : '☀️ Yorug\' rejim', 'info');
}

// ---- Modals ----
function openModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.add('hidden'); document.body.style.overflow = ''; }
}
function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.add('hidden'));
  document.body.style.overflow = '';
}
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) closeAllModals();
});

// ---- Nav user ----
function updateNavUser() {
  const user = STORE.getCurrentUser();
  const authBtns = document.getElementById('nav-auth-btns');
  const userMenu  = document.getElementById('nav-user-menu');
  const adminLink = document.getElementById('nav-admin-link');
  if (!authBtns || !userMenu) return;
  if (user) {
    authBtns.classList.add('hidden');
    userMenu.classList.remove('hidden');
    const av = document.getElementById('nav-avatar');
    if (av) av.textContent = user.avatar || user.name.charAt(0).toUpperCase();
    const nameEl = document.getElementById('menu-name');
    const emailEl = document.getElementById('menu-email');
    if (nameEl) nameEl.textContent = user.name;
    if (emailEl) emailEl.textContent = user.email;
    if (adminLink) adminLink.classList.toggle('hidden', user.role !== 'admin');
  } else {
    authBtns.classList.remove('hidden');
    userMenu.classList.add('hidden');
    if (adminLink) adminLink.classList.add('hidden');
  }
}

function logout() {
  STORE.logoutUser();
  updateNavUser();
  showToast('Tizimdan chiqdingiz', 'info');
  closeDropdown('user-dropdown');
  if (window.APP) APP.refresh();
}

// ---- Dropdown ----
let openDropdownId = null;
function toggleDropdown(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (el.classList.contains('hidden')) {
    document.querySelectorAll('.user-menu').forEach(m => m.classList.add('hidden'));
    el.classList.remove('hidden');
    openDropdownId = id;
  } else {
    el.classList.add('hidden');
    openDropdownId = null;
  }
}
function closeDropdown(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
  openDropdownId = null;
}
document.addEventListener('click', e => {
  if (openDropdownId && !e.target.closest('#nav-user-menu')) closeDropdown(openDropdownId);
});

// ---- Auth ----
function openAuthModal(tab = 'login') { openModal('auth-modal'); switchAuthTab(tab); }
function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.toggle('active', f.id === `${tab}-form`));
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-password').value;
  const result = STORE.loginUser(email, pass);
  if (result.ok) {
    closeModal('auth-modal');
    updateNavUser();
    showToast(`Xush kelibsiz, ${result.user.name}! 👋`, 'success');
  } else {
    showToast(result.msg, 'error');
  }
}

function handleRegister(e) {
  e.preventDefault();
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-password').value;
  const pass2 = document.getElementById('reg-password2').value;
  if (pass !== pass2) { showToast('Parollar mos emas!', 'error'); return; }
  if (pass.length < 6) { showToast("Parol kamida 6 ta belgi bo'lishi kerak!", 'error'); return; }
  const result = STORE.registerUser(name, email, pass);
  if (result.ok) {
    STORE.loginUser(email, pass);
    closeModal('auth-modal');
    updateNavUser();
    showToast(`Ro'yxatdan o'tdingiz! Xush kelibsiz, ${name}! 🎉`, 'success');
  } else {
    showToast(result.msg, 'error');
  }
}

// ---- Book Card ----
function bookCardHTML(book, isFav = false) {
  const titleSafe = book.title.replace(/'/g, "\\'").replace(/"/g, '&quot;');
  const cover = book.cover
    ? `<img src="${book.cover}" alt="${titleSafe}" loading="lazy"
         onerror="this.parentElement.innerHTML='<div class=\\'book-cover-placeholder\\'><div class=\\'book-icon\\'>📚</div><div class=\\'book-cover-title\\'>${titleSafe.substring(0,30)}</div></div>'">`
    : `<div class="book-cover-placeholder"><div class="book-icon">📚</div><div class="book-cover-title">${book.title.substring(0,30)}</div><div class="book-cover-author">${book.author}</div></div>`;

  const user = STORE.getCurrentUser();
  const favBtn = user
    ? `<button class="book-fav ${isFav ? 'active' : ''}" onclick="event.stopPropagation();toggleFavorite('${book.id}')" title="Sevimlilarga">♥</button>`
    : '';

  const genre = book.genre ? book.genre.substring(0,15) : '';

  return `
    <div class="book-card" onclick="openBookDetail('${book.id}','${book.source||'local'}')">
      <div class="book-cover">
        ${cover}${favBtn}
        ${genre ? `<span class="book-genre-badge">${genre}</span>` : ''}
      </div>
      <div class="book-info">
        <div class="book-title">${book.title}</div>
        <div class="book-author">${book.author}</div>
        <div class="book-meta">
          <span class="book-rating">★ ${parseFloat(book.rating||4).toFixed(1)}</span>
          <span class="book-year">${book.year||''}</span>
        </div>
      </div>
    </div>`;
}

// ---- Reading URL ----
function getReadingUrl(book) {
  const t = encodeURIComponent(book.title);
  const a = encodeURIComponent(book.author || '');
  if (book.source === 'api' && book.id && book.id.startsWith('/works/')) {
    return 'https://openlibrary.org' + book.id;
  }
  return `https://openlibrary.org/search?q=${t}+${a}`;
}

// ---- Book Detail Modal ----
let currentDetailBook = null;

async function openBookDetail(id, source = 'local') {
  let book = STORE.getBookById(id);
  if (!book) {
    book = window.apiBooks && window.apiBooks.find(b => b.id === id);
  }
  if (!book) return;
  currentDetailBook = book;

  const user = STORE.getCurrentUser();
  const favs = user ? (STORE.getUserById(user.id)?.favorites || []) : [];
  const isFav = favs.includes(id);

  const cover = book.cover
    ? `<img src="${book.cover}" alt="${book.title}"
         onerror="this.parentElement.innerHTML='<div class=\\'book-detail-cover-placeholder\\'><div class=\\'icon\\'>📚</div></div>'">`
    : `<div class="book-detail-cover-placeholder"><div class="icon">📚</div></div>`;

  const readUrl = getReadingUrl(book);

  document.getElementById('book-detail-content').innerHTML = `
    <div class="book-detail-grid">
      <div class="book-detail-cover">${cover}</div>
      <div class="book-detail-info">
        <h2>${book.title}</h2>
        <div style="color:var(--text-sub);font-size:1rem;margin-bottom:0.75rem">✍️ ${book.author}</div>
        <div class="book-detail-meta">
          <span class="meta-tag">★ ${parseFloat(book.rating||4).toFixed(1)}</span>
          ${book.year ? `<span class="meta-tag">📅 ${book.year}</span>` : ''}
          ${book.genre ? `<span class="meta-tag">🏷️ ${book.genre}</span>` : ''}
          ${book.pages ? `<span class="meta-tag">📄 ${book.pages} bet</span>` : ''}
        </div>

        <div style="margin-top:1rem;padding:1rem;background:var(--gray-100);border-radius:0.75rem;border-left:3px solid var(--orange)">
          <div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-light);margin-bottom:0.5rem">📝 Qisqacha ma'lumot</div>
          <div id="book-desc-text" style="font-size:0.9rem;line-height:1.7;color:var(--text-sub);font-style:italic">Yuklanmoqda...</div>
        </div>

        <div style="margin-top:1.25rem;display:flex;gap:0.75rem;flex-wrap:wrap;align-items:center">
          <a href="${readUrl}" target="_blank" rel="noopener"
             id="read-btn"
             style="display:inline-flex;align-items:center;gap:0.5rem;
                    background:var(--red);color:#fff;
                    border-radius:999px;padding:0.65rem 1.4rem;
                    font-weight:700;font-size:0.92rem;text-decoration:none;
                    box-shadow:0 4px 14px rgba(214,40,40,0.3);
                    transition:all 0.2s"
             onmouseover="this.style.background='#b81f1f';this.style.transform='translateY(-2px)'"
             onmouseout="this.style.background='var(--red)';this.style.transform='translateY(0)'"
             onclick="showToast('OpenLibrary saytiga o\\'tilmoqda 📖','info')">
            📖 Kitobni o'qish
          </a>

          ${user
            ? `<button class="btn ${isFav?'btn-primary':'btn-outline'} btn-sm"
                 onclick="toggleFavorite('${id}');closeModal('book-detail-modal');openBookDetail('${id}','${source}')">
                 ${isFav ? '♥ Saqlangan' : '♡ Sevimlilarga'}
               </button>`
            : `<button class="btn btn-outline btn-sm" onclick="closeModal('book-detail-modal');openAuthModal()">🔑 Kirish</button>`
          }
        </div>
        <div style="margin-top:0.6rem;font-size:0.75rem;color:var(--text-light)">
          🌐 Open Library — bepul onlayn kutubxona
        </div>
      </div>
    </div>`;

  openModal('book-detail-modal');

  let desc = book.description || '';
  if (!desc && book.id && book.id.startsWith('/works/')) {
    try {
      const details = await API.getBookDetails(book.id);
      if (details) {
        if (typeof details.description === 'string') desc = details.description;
        else if (details.description?.value) desc = details.description.value;
      }
    } catch(e) {}
  }

  const descEl = document.getElementById('book-desc-text');
  if (descEl) {
    if (desc) {
      const short = desc.length > 600 ? desc.substring(0,600)+'...' : desc;
      descEl.style.fontStyle = 'normal';
      descEl.style.color = 'var(--text-main)';
      descEl.textContent = short;
    } else {
      descEl.textContent = 'Bu kitob haqida tavsif mavjud emas.';
    }
  }
}

// ---- Favorites & Books Rendering (ИСПРАВЛЕНИЕ) ----
function renderBooksGrid(books, container, isFavoritesPage = false) {
  if (!container) return;
  const user = STORE.getCurrentUser();
  let html = '';

  if (books.length === 0) {
    html = `<div class="empty-state">
      <div class="icon">📚</div>
      <h3>${isFavoritesPage ? 'Sevimli kitoblar yo\'q' : 'Hozircha kitoblar yo\'q'}</h3>
      <p>${isFavoritesPage ? 'Sevimli kitoblarni qo\'shing!' : 'Admin panel orqali kitob qo\'shing'}</p>
    </div>`;
  } else {
    html = books.map(book => {
      const isFav = user && (user.favorites || []).includes(book.id);
      return bookCardHTML(book, isFav);
    }).join('');
  }
  container.innerHTML = html;
}

function renderFavorites() {
  const grid = document.querySelector('.books-grid');
  if (!grid) return;

  const user = STORE.getCurrentUser();
  if (!user) {
    grid.innerHTML = `<div class="empty-state"><div class="icon">🔑</div><h3>Kirish kerak</h3><p>Sevimlilarni ko'rish uchun tizimga kiring</p></div>`;
    return;
  }

  const favIds = user.favorites || [];
  const allBooks = STORE.getBooks();
  const favBooks = allBooks.filter(b => favIds.includes(b.id));

  renderBooksGrid(favBooks, grid, true);
}

function renderBooks() {
  const grid = document.querySelector('.books-grid');
  if (!grid) return;
  const books = STORE.getBooks();
  renderBooksGrid(books, grid, false);
}

// ---- Favorites toggle (с рефрешем страницы Sevimlilar) ----
function toggleFavorite(bookId) {
  const user = STORE.getCurrentUser();
  if (!user) { openAuthModal(); return; }

  // Check if it's an API book and add to store if not exists
  let book = STORE.getBookById(bookId);
  if (!book) {
    // Try to find in apiBooks
    const apiBook = window.apiBooks && window.apiBooks.find(b => b.id === bookId);
    if (apiBook) {
      // Add API book to local store
      book = STORE.addBook({
        title: apiBook.title,
        author: apiBook.author,
        genre: apiBook.genre,
        year: apiBook.year,
        description: '', // Will be fetched later if needed
        cover: apiBook.cover,
        rating: apiBook.rating,
        pages: 0,
        isbn: '',
      });
      // Update the bookId to the new local id
      bookId = book.id;
    }
  }

  STORE.toggleFavorite(user.id, bookId);

  const favs = STORE.getUserById(user.id)?.favorites || [];
  const isFav = favs.includes(bookId);

  // Обновляем все кнопки на текущей странице
  document.querySelectorAll(`.book-fav[onclick*="'${bookId}'"]`).forEach(btn => {
    btn.classList.toggle('active', isFav);
  });

  showToast(isFav ? "♥ Sevimlilarga qo'shildi" : '♡ Sevimlilardan olib tashlandi', isFav ? 'success' : 'info');

  // Если сейчас открыта страница Sevimlilar — сразу обновляем грид
  if (window.location.pathname.toLowerCase().includes('favorites.html')) {
    renderFavorites();
  }
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', async () => {
  // Сначала гарантированно загружаем данные
  await STORE.load();

  applyTheme();
  updateNavUser();

  // Общие слушатели
  document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
  document.getElementById('login-form')?.addEventListener('submit', handleLogin);
  document.getElementById('register-form')?.addEventListener('submit', handleRegister);

  document.querySelectorAll('.auth-tab').forEach(t => {
    t.addEventListener('click', () => switchAuthTab(t.dataset.tab));
  });

  document.getElementById('nav-avatar')?.addEventListener('click', () => toggleDropdown('user-dropdown'));

  document.getElementById('hamburger')?.addEventListener('click', () => {
    document.querySelector('.nav-links')?.classList.toggle('hidden');
  });

  document.querySelectorAll('.modal-close').forEach(btn => {
    const modal = btn.closest('.modal-overlay');
    if (modal) btn.addEventListener('click', () => { modal.classList.add('hidden'); document.body.style.overflow = ''; });
  });

  // === ИСПРАВЛЕНИЕ: загружаем книги на нужных страницах ===
  const path = window.location.pathname.toLowerCase();
  if (path.includes('favorites.html')) {
    renderFavorites();
  } else if (path.includes('books.html')) {
    renderBooks();
  }
});