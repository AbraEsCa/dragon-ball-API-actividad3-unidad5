// Consumo de la Dragon Ball API con paginación de 10 personajes por página.
// La paginación se apoya en los atributos "meta" de la respuesta.

const API_URL = 'https://dragonball-api.com/api/characters';
const ITEMS_PER_PAGE = 10;

const grid = document.getElementById('grid');
const pagination = document.getElementById('pagination');
const statusEl = document.getElementById('status');
const searchInput = document.getElementById('search');

let currentPage = 1;
let totalPages = 1;
let pageItems = [];

// Escapa texto para insertarlo de forma segura en el HTML.
function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

async function fetchCharacters(page) {
  const url = `${API_URL}?page=${page}&limit=${ITEMS_PER_PAGE}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error ${response.status} al consultar la API`);
  }
  return response.json();
}

async function loadPage(page) {
  grid.innerHTML = '<p class="message">Cargando personajes...</p>';
  pagination.innerHTML = '';
  searchInput.value = '';

  try {
    const data = await fetchCharacters(page);
    currentPage = data.meta.currentPage;
    totalPages = data.meta.totalPages;
    pageItems = data.items;

    renderCharacters(pageItems);
    renderPagination();
    statusEl.textContent =
      `Página ${currentPage} de ${totalPages}, ` +
      `${data.meta.itemCount} de ${data.meta.totalItems} personajes`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    showError(error, page);
  }
}

function showError(error, page) {
  grid.innerHTML = `
    <div class="message error">
      <p>No se pudieron cargar los personajes. ${escapeHTML(error.message)}</p>
      <button class="retry-btn" id="retry">Reintentar</button>
    </div>`;
  statusEl.textContent = '';
  document.getElementById('retry').addEventListener('click', () => loadPage(page));
}

function renderCharacters(characters) {
  if (characters.length === 0) {
    grid.innerHTML = '<p class="message">No hay personajes para mostrar.</p>';
    return;
  }

  grid.innerHTML = characters
    .map(
      (c) => `
      <article class="card">
        <div class="card-img-wrap">
          <img src="${escapeHTML(c.image)}" alt="${escapeHTML(c.name)}" loading="lazy" />
        </div>
        <div class="card-body">
          <h2 class="card-name">${escapeHTML(c.name)}</h2>
          <p class="card-ki">KI: <strong>${escapeHTML(c.ki)}</strong></p>
          <p class="card-desc">${escapeHTML(c.description)}</p>
          <button class="toggle-desc" type="button">Ver más</button>
        </div>
      </article>`
    )
    .join('');
}

// Devuelve las páginas a mostrar, con huecos marcados como null.
function getPageList(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const list = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) list.push(null);
    list.push(p);
  });
  return list;
}

function renderPagination() {
  const buttons = [];

  buttons.push(
    `<button class="page-btn" data-page="${currentPage - 1}" ${
      currentPage === 1 ? 'disabled' : ''
    }>Anterior</button>`
  );

  getPageList(currentPage, totalPages).forEach((p) => {
    if (p === null) {
      buttons.push('<span class="page-btn" aria-hidden="true" style="border:none;background:none;cursor:default">...</span>');
    } else {
      buttons.push(
        `<button class="page-btn ${p === currentPage ? 'active' : ''}" data-page="${p}" ${
          p === currentPage ? 'aria-current="page"' : ''
        }>${p}</button>`
      );
    }
  });

  buttons.push(
    `<button class="page-btn" data-page="${currentPage + 1}" ${
      currentPage === totalPages ? 'disabled' : ''
    }>Siguiente</button>`
  );

  pagination.innerHTML = buttons.join('');
}

// Delegación de eventos: paginación.
pagination.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-page]');
  if (!btn || btn.disabled) return;
  loadPage(Number(btn.dataset.page));
});

// Delegación de eventos: expandir o contraer la descripción.
grid.addEventListener('click', (event) => {
  const btn = event.target.closest('.toggle-desc');
  if (!btn) return;
  const desc = btn.previousElementSibling;
  const expanded = desc.classList.toggle('expanded');
  btn.textContent = expanded ? 'Ver menos' : 'Ver más';
});

// Búsqueda por nombre sobre los personajes de la página actual.
searchInput.addEventListener('input', () => {
  const term = searchInput.value.trim().toLowerCase();
  const filtered = pageItems.filter((c) => c.name.toLowerCase().includes(term));
  renderCharacters(filtered);
  if (filtered.length === 0) {
    grid.innerHTML = '<p class="message">Ningún personaje de esta página coincide con la búsqueda.</p>';
  }
});

loadPage(1);
