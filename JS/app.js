const STORAGE_KEY = 'mediatheque_data';
const ADMIN_PASSWORD = '6595'; 
let isAdmin = false;
const defaultData = 
    [
      { 
            id: 1, 
            type: 'film', 
            title: 'Inception', 
            image: '../IMG/film1.png',
            author: 'Christopher Nolan', 
            year: 2010, 
            genre: 'Science-fiction', 
            desc: `Un voleur spécialisé dans l'extraction d'informations au sein des rêves reçoit une mission inverse.`,
            rating: 5 
        },
        { 
            id: 2, 
            type: 'film', 
            title: 'Arrow',
            image: '../IMG/film2.png', 
            author: 'Bong Joon-ho', 
            year: 2019, 
            genre: 'Thriller', 
            desc: `Une famille pauvre s'infiltre progressivement dans la vie d'une famille riche.`, 
            rating: 4 
        },
        { 
            id: 3, 
            type: 'book', 
            image:'../IMG/livre2.jpg',
            title: 'Le Petit Prince', 
            author: 'Antoine de Saint-Exupéry', 
            year: 1943, genre: 'Conte', 
            desc: `Un prince venu d'une autre planète voyage de monde en monde.`, 
            rating: 5 
        },
        { 
            id: 4, 
            type: 'book', 
            image:'../IMG/livre1.jpg',
            title: '1984', 
            author: 'George Orwell', 
            year: 1949, genre: 'Dystopie', 
            desc: 'Dans un futur totalitaire, Winston Smith tente de résister au Parti.', 
            rating: 4 
        },
        { 
            id: 5, 
            type: 'film', 
            image: '../IMG/film3.png',
            title: 'Naruto', 
            author: 'Christopher Nolan', year: 2014, 
            genre: 'Science-fiction', desc: 'Des astronautes voyagent à travers un trou de ver pour trouver une nouvelle planète habitable.', 
            rating: 5 
        },
        { 
            id: 6, 
            type: 'book', 
            image:'../IMG/livre3.jpg',
            title: `L'Alchimiste`, 
            author: 'Paulo Coelho', year: 1988, 
            genre: 'Roman', desc: `Santiago, un berger andalou, part en quête d'un trésor enfoui près des Pyramides.`, 
            rating: 3 
        },
        { 
            id: 7, 
            type: 'film', 
            image: '../IMG/film4.png',
            title: 'Naruto', 
            author: 'Christopher Nolan', year: 2014, 
            genre: 'Science-fiction', desc: 'Des astronautes voyagent à travers un trou de ver pour trouver une nouvelle planète habitable.', 
            rating: 5 
        },
        { 
            id: 8, 
            type: 'film', 
            image: '../IMG/video.svg',
            title: 'Naruto', 
            author: 'Christopher Nolan', year: 2014, 
            genre: 'Science-fiction', desc: 'Des astronautes voyagent à travers un trou de ver pour trouver une nouvelle planète habitable.', 
            rating: 5 
        },
        { 
            id: 9, 
            type: 'book', 
            image:'../IMG/livre4.jpg',
            title: `L'Alchimiste`, 
            author: 'Paulo Coelho', year: 1988, 
            genre: 'Roman', desc: `Santiago, un berger andalou, part en quête d'un trésor enfoui près des Pyramides.`, 
            rating: 3 
        },
    ];

  function loadData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [...defaultData];
  }
  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
  function nextId(data) {
    return data.length ? Math.max(...data.map(d => d.id)) + 1 : 1;
  }

  let data = loadData();
  let currentFilter = 'all';
  let searchQuery = '';
  let editingId = null;
  let pickedRating = 0;

  /* =====================
     AFFICHAGE ÉTOILES
  ===================== */
  function starsHTML(rating) {
    let s = '';
    for (let i = 1; i <= 5; i++) s += i <= rating ? '★' : '☆';
    return s;
  }

  /* =====================
     RENDU GRILLE
  ===================== */
  function render() {
    const grid = document.getElementById('grid');
    let items = data.filter(item => {
      const matchFilter = currentFilter === 'all' || item.type === currentFilter;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q ||
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.genre.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });

    if (items.length === 0) {
      grid.innerHTML = `<div class="empty"><span class="emoji">🔍</span>Aucune œuvre trouvée.</div>`;
      return;
    }
    grid.innerHTML = items.map(item => `
  <div class="card ${item.type}" data-id="${item.id}">
    <img src="${escHtml(item.image)}" alt="${escHtml(item.title)}"
         style="width:100%; height:140px; object-fit:cover; border-radius:8px; margin-bottom:12px; maring:20px;"
         onerror="this.style.display='none'">
    <div class="card-badge">${item.type === 'film' ? '🎬 Film' : '📚 Livre'}</div>
    <div class="card-title">${escHtml(item.title)}</div>
    <div class="card-meta">${escHtml(item.author)} · ${item.year} · ${escHtml(item.genre)}</div>
    <div class="stars-display" style="color:var(--star-on)">${starsHTML(item.rating)}</div>
    <div class="card-actions">
      ${isAdmin ? `<button class="btn-sm btn-edit" data-id="${item.id}" data-action="edit">✏️ Modifier</button>` : ''}
      ${isAdmin ? `<button class="btn-sm btn-del" data-id="${item.id}" data-action="delete">🗑️ Supprimer</button>` : ''}
    </div>
  </div>
`).join('');


    
  }

  /* =====================
     SÉCURITÉ XSS
  ===================== */
  function escHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  /* =====================
     ÉVÉNEMENTS GRILLE
  ===================== */
  document.getElementById('grid').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (btn) {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      if (btn.dataset.action === 'edit')   openForm(id);
      if (btn.dataset.action === 'delete') deleteItem(id);
      return;
    }
    const card = e.target.closest('.card');
    if (card) openDetail(parseInt(card.dataset.id));
  });
document.getElementById('btnAdmin').addEventListener('click', () => {
  if (isAdmin) {
    // Déconnexion
    isAdmin = false;
    document.getElementById('btnAdmin').textContent = '🔐 Admin';
    document.getElementById('btnAdmin').classList.remove('active');
    showToast('👋 Déconnecté.');
  } else {
    // Connexion
    const pwd = prompt('Mot de passe admin :');
    if (pwd === ADMIN_PASSWORD) {
      isAdmin = true;
      document.getElementById('btnAdmin').textContent = '🔓 Admin';
      document.getElementById('btnAdmin').classList.add('active');
      showToast('✅ Connecté en tant qu\'admin !');
    } else {
      showToast('❌ Mot de passe incorrect.');
      return;
    }
  }
  render(); // ← relance l'affichage pour montrer/cacher les boutons
});
  /* =====================
     FILTRE + RECHERCHE
  ===================== */
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  document.getElementById('searchInput').addEventListener('input', e => {
    searchQuery = e.target.value;
    render();
  });

  /* =====================
     MODAL DÉTAIL
  ===================== */
  function openDetail(id) {
    const item = data.find(d => d.id === id);
    if (!item) return;
    document.getElementById('detailContent').innerHTML = `
      <span class="detail-badge" style="background:${item.type==='film'?'rgba(124,106,247,0.15)':'rgba(247,106,143,0.15)'};color:${item.type==='film'?'var(--accent1)':'var(--accent2)'}">
        ${item.type === 'film' ? '🎬 Film' : '📚 Livre'}
      </span>
      <div class="modal-title">${escHtml(item.title)}</div>
      <div class="detail-stars" style="color:var(--star-on)">${starsHTML(item.rating)}</div>
      <div class="detail-info">
        <p><strong>${item.type === 'film' ? 'Réalisateur' : 'Auteur'} :</strong> ${escHtml(item.author)}</p>
        <p><strong>Année :</strong> ${item.year}</p>
        <p><strong>Genre :</strong> ${escHtml(item.genre)}</p>
        <p style="margin-top:14px">${escHtml(item.desc)}</p>
      </div>
    `;
    document.getElementById('overlayDetail').classList.add('open');
  }

  document.getElementById('closeDetail').addEventListener('click', () => {
    document.getElementById('overlayDetail').classList.remove('open');
  });
  document.getElementById('overlayDetail').addEventListener('click', e => {
    if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
  });

  /* =====================
     MODAL FORMULAIRE
  ===================== */
  function openForm(id = null) {
    editingId = id;
    pickedRating = 0;
    const item = id ? data.find(d => d.id === id) : null;

    document.getElementById('formTitle').textContent = id ? 'Modifier l\'œuvre' : 'Ajouter une œuvre';
    document.getElementById('fType').value   = item?.type   || 'film';
    document.getElementById('fTitle').value  = item?.title  || '';
    document.getElementById('fAuthor').value = item?.author || '';
    document.getElementById('fYear').value   = item?.year   || '';
    document.getElementById('fGenre').value  = item?.genre  || '';
    document.getElementById('fDesc').value   = item?.desc   || '';

    pickedRating = item?.rating || 0;
    updateStarPicker();
    updateAuthorLabel();

    document.getElementById('overlayForm').classList.add('open');
  }

  function updateAuthorLabel() {
    document.getElementById('authorLabel').textContent =
      document.getElementById('fType').value === 'film' ? 'Réalisateur' : 'Auteur';
  }
  document.getElementById('fType').addEventListener('change', updateAuthorLabel);

  /* Star picker */
  function updateStarPicker() {
    document.querySelectorAll('#starPicker span').forEach(s => {
      s.classList.toggle('on', parseInt(s.dataset.val) <= pickedRating);
    });
  }
  document.getElementById('starPicker').addEventListener('click', e => {
    const star = e.target.closest('span');
    if (!star) return;
    pickedRating = parseInt(star.dataset.val);
    updateStarPicker();
  });
  document.getElementById('starPicker').addEventListener('mouseover', e => {
    const star = e.target.closest('span');
    if (!star) return;
    const val = parseInt(star.dataset.val);
    document.querySelectorAll('#starPicker span').forEach(s => {
      s.classList.toggle('on', parseInt(s.dataset.val) <= val);
    });
  });
  document.getElementById('starPicker').addEventListener('mouseleave', updateStarPicker);

  /* Save */
  document.getElementById('saveForm').addEventListener('click', () => {
    const title = document.getElementById('fTitle').value.trim();
    if (!title) { showToast('⚠️ Le titre est obligatoire !'); return; }

    const item = {
      id:     editingId || nextId(data),
      type:   document.getElementById('fType').value,
      title,
      author: document.getElementById('fAuthor').value.trim(),
      year:   parseInt(document.getElementById('fYear').value) || new Date().getFullYear(),
      genre:  document.getElementById('fGenre').value.trim(),
      desc:   document.getElementById('fDesc').value.trim(),
      rating: pickedRating || 1,
    };

    if (editingId) {
      data = data.map(d => d.id === editingId ? item : d);
      showToast('✅ Œuvre modifiée !');
    } else {
      data.push(item);
      showToast('✅ Œuvre ajoutée !');
    }

    saveData(data);
    render();
    document.getElementById('overlayForm').classList.remove('open');
  });

  document.getElementById('btnAdd').addEventListener('click', () => openForm());
  document.getElementById('cancelForm').addEventListener('click', () => {
    document.getElementById('overlayForm').classList.remove('open');
  });
  document.getElementById('closeForm').addEventListener('click', () => {
    document.getElementById('overlayForm').classList.remove('open');
  });
  document.getElementById('overlayForm').addEventListener('click', e => {
    if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
  });

  /* =====================
     SUPPRESSION
  ===================== */
  function deleteItem(id) {
    if (!confirm('Supprimer cette œuvre ?')) return;
    data = data.filter(d => d.id !== id);
    saveData(data);
    render();
    showToast('🗑️ Œuvre supprimée.');
  }

  /* =====================
     TOAST
  ===================== */
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2800);
  }

  /* =====================
     INIT
  ===================== */
  render();