// ============================================================
//  SKILL ISSUE — script.js
//  Tienda pública — Lee productos desde Supabase (con imágenes)
// ============================================================

(function () {
  'use strict';

  const SUPABASE_URL = 'https://nunxiswgihosapxmxjvg.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im51bnhpc3dnaWhvc2FweG14anZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzNDY5NzksImV4cCI6MjA4ODkyMjk3OX0.KY80Ht8k6cjejfui18A7Dc51PLfJ_IMnw43b2A1kI2I';

  const HEADERS = {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Content-Type': 'application/json',
  };

  async function fetchProducts() {
    try {
      const res = await fetch(SUPABASE_URL + '/rest/v1/products?order=id.asc', { headers: HEADERS });
      if (!res.ok) throw new Error('Error ' + res.status);
      return await res.json();
    } catch (err) {
      console.error('Error cargando productos:', err);
      return [];
    }
  }

  function fmtPrice(n) {
    return '$' + Number(n).toLocaleString('es-AR') + ' ARS';
  }

  // Genera el contenido del img-placeholder: imagen real o placeholder texto
  function imgContent(url, alt) {
    if (url) {
      return `<img src="${url}" alt="${alt}" style="width:100%;height:100%;object-fit:cover;">`;
    }
    return `<span>${alt}</span>`;
  }

  async function renderStorefront() {
    const products = await fetchProducts();
    renderKits(products.filter(p => p.category === 'kit'));
    renderBandoleras(products.filter(p => p.category === 'bandolera'));
    renderShorts(products.filter(p => p.category === 'short'));
    renderRashguards(products.filter(p => p.category === 'rashguard'));
  }

  function renderKits(items) {
    const c = document.getElementById('kits-grid');
    if (!c) return;
    if (!items.length) { c.innerHTML = '<p class="text-center" style="color:#666;">No hay kits disponibles.</p>'; return; }
    c.innerHTML = items.map(p => `
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="kit-card">
          <div class="img-placeholder">
            ${imgContent(p.image_url, 'Kit ' + p.name)}
            ${p.agotado ? '<div class="badge-agotada">Agotado</div>' : ''}
          </div>
          <h5>${p.name}</h5>
          <div class="kit-price">
            ${p.old_price ? '<span class="kit-price-old">' + fmtPrice(p.old_price) + '</span>' : ''}
            ${fmtPrice(p.price)}
          </div>
          ${p.sizes ? '<div class="sizes">Talles: <strong>' + p.sizes + '</strong></div>' : ''}
        </div>
      </div>
    `).join('');
  }

  function renderBandoleras(items) {
    const c = document.getElementById('bandoleras-grid');
    if (!c) return;
    if (!items.length) { c.innerHTML = '<p class="text-center" style="color:#666;">No hay bandoleras disponibles.</p>'; return; }
    c.innerHTML = items.map(p => `
      <div class="col-6 col-md-4 col-lg-3">
        <div class="bandolera-card">
          <div class="img-placeholder">
            ${imgContent(p.image_url, 'Bandolera ' + p.name)}
            ${p.agotado ? '<div class="badge-agotada" style="top:8px;left:8px;">Agotado</div>' : ''}
          </div>
          <h5>${p.name}</h5>
          <div class="price">${fmtPrice(p.price)}</div>
        </div>
      </div>
    `).join('');
  }

  function renderShorts(items) {
    const c = document.getElementById('shorts-grid');
    if (!c) return;
    if (!items.length) { c.innerHTML = '<p class="text-center" style="color:#666;">No hay shorts disponibles.</p>'; return; }
    c.innerHTML = items.map(p => `
      <div class="col-12 col-md-6 col-lg-4">
        <div class="product-card" style="position:relative;">
          <div class="img-placeholder">
            ${imgContent(p.image_url, 'Shorts ' + p.name)}
            ${p.agotado ? '<div class="badge-agotada">Agotado</div>' : ''}
          </div>
          <div class="card-body">
            <div class="category-label">Shorts</div>
            <h5>${p.name}</h5>
            <div class="price">
              ${p.old_price ? '<span class="price-old">' + fmtPrice(p.old_price) + '</span>' : ''}
              ${fmtPrice(p.price)}
            </div>
            ${p.sizes ? '<div class="sizes">Talles: <strong>' + p.sizes + '</strong></div>' : ''}
          </div>
        </div>
      </div>
    `).join('');
  }

  function renderRashguards(items) {
    const c = document.getElementById('rashguards-grid');
    if (!c) return;
    if (!items.length) { c.innerHTML = '<p class="text-center" style="color:#666;">No hay rashguards disponibles.</p>'; return; }
    c.innerHTML = items.map(p => `
      <div class="col-12 col-sm-6 col-lg-3">
        <div class="rashguard-card">
          <div class="img-placeholder" style="position:relative;">
            ${imgContent(p.image_url, 'Rashguard ' + p.name)}
            ${p.agotado ? '<div class="badge-agotada">Agotado</div>' : ''}
          </div>
          <div class="card-body">
            <div class="category-label">Rashguard</div>
            <h5>${p.name}</h5>
            <div class="price">${fmtPrice(p.price)}</div>
            ${p.sizes ? '<div class="sizes">Talles: <strong>' + p.sizes + '</strong></div>' : ''}
          </div>
        </div>
      </div>
    `).join('');
  }

  function setupMobileNav() {
    const toggler = document.querySelector('.navbar-toggler-skill');
    if (toggler) {
      toggler.addEventListener('click', () => {
        document.querySelector('.nav-links').classList.toggle('open');
      });
    }
  }

  // ─── Active section detection via IntersectionObserver ────
  function setupScrollSpy() {
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    if (!navLinks.length) return;

    // Map each section id to its nav link
    const sections = [];
    navLinks.forEach(link => {
      const id = link.getAttribute('href').substring(1);
      const section = document.getElementById(id);
      if (section) sections.push({ id, el: section, link });
    });

    let currentActive = null;

    const observer = new IntersectionObserver((entries) => {
      // Find sections currently intersecting
      entries.forEach(entry => {
        const match = sections.find(s => s.el === entry.target);
        if (match) match.isVisible = entry.isIntersecting;
      });

      // Pick the first visible section (top-down)
      const visible = sections.find(s => s.isVisible);
      const activeId = visible ? visible.id : null;

      if (activeId !== currentActive) {
        currentActive = activeId;
        navLinks.forEach(link => link.classList.remove('active'));
        if (visible) visible.link.classList.add('active');
      }
    }, {
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0,
    });

    sections.forEach(s => { s.isVisible = false; observer.observe(s.el); });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupMobileNav();
    renderStorefront();
    setupScrollSpy();
  });

})();