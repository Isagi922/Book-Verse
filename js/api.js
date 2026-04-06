// ============================================================
// BookVerse - Open Library API (CORS muammosi hal qilingan)
// ============================================================

const API = {
  BASE:   'https://openlibrary.org',
  COVERS: 'https://covers.openlibrary.org/b',

  coverUrl(id, size = 'M') {
    return `${this.COVERS}/id/${id}-${size}.jpg`;
  },

  // Mavzu bo'yicha top kitoblar
  async fetchTopBooks(subject = 'fiction', limit = 12) {
    try {
      const url = `${this.BASE}/subjects/${subject}.json?limit=${limit}`;
      const res = await fetch(url, {
        headers: { 'Accept': 'application/json' },
        mode: 'cors'
      });
      if (!res.ok) throw new Error('API xatosi: ' + res.status);
      const data = await res.json();
      return (data.works || []).map(w => ({
        id: w.key,
        title: w.title,
        author: w.authors?.[0]?.name || "Noma'lum",
        cover: w.cover_id ? this.coverUrl(w.cover_id) : null,
        year: w.first_publish_year || '',
        rating: (Math.random() * 1.5 + 3.5).toFixed(1),
        genre: subject,
        source: 'api',
      }));
    } catch (e) {
      console.warn('fetchTopBooks xato:', e.message);
      // Fallback: search orqali urinib ko'r
      return this._fallbackSearch(subject, limit);
    }
  },

  // OpenLibrary qidiruvi
  async searchBooks(query, limit = 20) {
    try {
      const url = `${this.BASE}/search.json?q=${encodeURIComponent(query)}&limit=${limit}&fields=key,title,author_name,cover_i,first_publish_year,subject`;
      const res = await fetch(url, {
        headers: { 'Accept': 'application/json' },
        mode: 'cors'
      });
      if (!res.ok) throw new Error('Qidiruv xatosi: ' + res.status);
      const data = await res.json();
      return (data.docs || []).map(d => ({
        id: d.key,
        title: d.title,
        author: d.author_name?.[0] || "Noma'lum",
        cover: d.cover_i ? this.coverUrl(d.cover_i) : null,
        year: d.first_publish_year || '',
        rating: (Math.random() * 1.5 + 3.5).toFixed(1),
        genre: d.subject?.[0] || 'General',
        source: 'api',
      }));
    } catch (e) {
      console.warn('searchBooks xato:', e.message);
      return [];
    }
  },

  // Fallback: subject ni qidiruv sifatida ishlatish
  async _fallbackSearch(subject, limit) {
    try {
      const url = `${this.BASE}/search.json?subject=${encodeURIComponent(subject)}&limit=${limit}&fields=key,title,author_name,cover_i,first_publish_year,subject`;
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) return [];
      const data = await res.json();
      return (data.docs || []).map(d => ({
        id: d.key,
        title: d.title,
        author: d.author_name?.[0] || "Noma'lum",
        cover: d.cover_i ? this.coverUrl(d.cover_i) : null,
        year: d.first_publish_year || '',
        rating: (Math.random() * 1.5 + 3.5).toFixed(1),
        genre: subject,
        source: 'api',
      }));
    } catch(e) {
      return [];
    }
  },

  // Kitob tafsilotlari (description uchun)
  async getBookDetails(key) {
    try {
      const res = await fetch(`${this.BASE}${key}.json`, { mode: 'cors' });
      if (!res.ok) return null;
      return await res.json();
    } catch { return null; }
  },
};
