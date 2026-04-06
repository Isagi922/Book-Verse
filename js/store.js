// ============================================================
// BookVerse - Store (data.json orqali saqlash)
// Brauzerda to'g'ridan-to'g'ri JSON faylga yozib bo'lmaydi,
// shuning uchun localStorage ni data.json bilan sinxronlaymiz.
// Serverda ishlatilganda JSON backend qo'shsa bo'ladi.
// ============================================================

const STORE = {
  _data: null,

  // ---- JSON fayldan yuklab olish ----
  async load() {
    if (this._data) return this._data;
    // Avval localStorage dan tekshir (sessiya davomida tez ishlash uchun)
    const cached = localStorage.getItem('bookverse_data');
    if (cached) {
      try { this._data = JSON.parse(cached); return this._data; } catch(e) {}
    }
    // data.json dan yukla
    try {
      const res = await fetch('../data/data.json?t=' + Date.now());
      if (res.ok) {
        this._data = await res.json();
        // Agar admin yo'q bo'lsa default qo'sh
        if (!this._data.users) this._data.users = [];
        if (!this._data.books) this._data.books = [];
        if (!this._data.theme) this._data.theme = 'light';
        this._save();
        return this._data;
      }
    } catch(e) {}
    // Fallback: bo'sh data
    this._data = {
      users: [{
        id: 'admin_001',
        name: 'Admin',
        email: 'sherzodshrek@gmail.com',
        password: 'SherzodShrek',
        role: 'admin',
        avatar: 'A',
        createdAt: new Date().toISOString(),
        favorites: []
      }],
      books: [],
      theme: 'light'
    };
    this._save();
    return this._data;
  },

  // ---- localStorage ga saqlash (data.json simulyatsiyasi) ----
  _save() {
    if (this._data) {
      localStorage.setItem('bookverse_data', JSON.stringify(this._data));
    }
  },

  // ---- Sync versiyasi (load() dan keyin ishlatiladi) ----
  _get() {
    if (!this._data) {
      const cached = localStorage.getItem('bookverse_data');
      if (cached) { try { this._data = JSON.parse(cached); } catch(e) { this._data = null; } }
    }
    return this._data;
  },

  // ========== USERS ==========
  getUsers() { return this._get()?.users || []; },

  getUserByEmail(email) {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },
  getUserById(id) {
    return this.getUsers().find(u => u.id === id) || null;
  },

  registerUser(name, email, password) {
    if (this.getUserByEmail(email)) return { ok: false, msg: "Bu email allaqachon ro'yxatdan o'tgan!" };
    const user = {
      id: 'u_' + Date.now(), name, email, password,
      role: 'user', avatar: name.charAt(0).toUpperCase(),
      createdAt: new Date().toISOString(), favorites: []
    };
    this._get().users.push(user);
    this._save();
    return { ok: true, user };
  },

  loginUser(email, password) {
    const user = this.getUserByEmail(email);
    if (!user) return { ok: false, msg: 'Email topilmadi!' };
    if (user.password !== password) return { ok: false, msg: "Parol noto'g'ri!" };
    const safe = { ...user };
    localStorage.setItem('bookverse_current_user', JSON.stringify(safe));
    return { ok: true, user: safe };
  },

  logoutUser() { localStorage.removeItem('bookverse_current_user'); },

  getCurrentUser() {
    try { const r = localStorage.getItem('bookverse_current_user'); return r ? JSON.parse(r) : null; }
    catch { return null; }
  },

  deleteUser(id) {
    const d = this._get();
    d.users = d.users.filter(u => u.id !== id);
    this._save();
  },

  toggleFavorite(userId, bookId) {
    const d = this._get();
    const idx = d.users.findIndex(u => u.id === userId);
    if (idx === -1) return;
    const favs = d.users[idx].favorites || [];
    const fi = favs.indexOf(bookId);
    if (fi === -1) favs.push(bookId);
    else favs.splice(fi, 1);
    d.users[idx].favorites = favs;
    this._save();
    // Joriy sessiyani yangilash
    const cur = this.getCurrentUser();
    if (cur && cur.id === userId) {
      cur.favorites = favs;
      localStorage.setItem('bookverse_current_user', JSON.stringify(cur));
    }
  },

  // ========== BOOKS ==========
  getBooks() { return this._get()?.books || []; },

  getBookById(id) { return this.getBooks().find(b => b.id === id) || null; },

  addBook(data) {
    const book = {
      id: data.id || ('b_' + Date.now()),
      title: data.title, author: data.author,
      genre: data.genre, year: data.year,
      description: data.description,
      cover: data.cover || '',
      rating: parseFloat(data.rating) || 4.0,
      pages: parseInt(data.pages) || 0,
      isbn: data.isbn || '',
      createdAt: new Date().toISOString(),
    };
    this._get().books.push(book);
    this._save();
    return book;
  },

  updateBook(id, data) {
    const d = this._get();
    const idx = d.books.findIndex(b => b.id === id);
    if (idx === -1) return false;
    d.books[idx] = { ...d.books[idx], ...data };
    this._save();
    return true;
  },

  deleteBook(id) {
    const d = this._get();
    d.books = d.books.filter(b => b.id !== id);
    this._save();
  },

  searchBooks(query, genre) {
    let books = this.getBooks();
    if (query) {
      const q = query.toLowerCase();
      books = books.filter(b =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.description && b.description.toLowerCase().includes(q))
      );
    }
    if (genre && genre !== 'all') books = books.filter(b => b.genre === genre);
    return books;
  },

  // ========== THEME ==========
  getTheme() { return this._get()?.theme || 'light'; },
  setTheme(t) {
    const d = this._get();
    if (d) { d.theme = t; this._save(); }
  },
};

// Sahifa yuklanganda data.json dan ma'lumotlarni yuklaymiz
(async () => { await STORE.load(); })();
