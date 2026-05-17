/* Analyst Den — Upgraded script.js */
/* Day/Night mode | Scroll reveal | Ripple | Page transitions | All original logic */

document.addEventListener('DOMContentLoaded', () => {

  /* ═══════════════════════════════════════
     THEME TOGGLE (Day / Night)
  ═══════════════════════════════════════ */
  const THEME_KEY = 'analyst-den-theme';
  const root = document.documentElement;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  // Restore saved theme or detect system preference
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) {
    applyTheme(saved);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  }

  // Inject toggle button into every header-right
  document.querySelectorAll('.header-right').forEach(hr => {
    const btn = document.createElement('button');
    btn.className = 'theme-toggle';
    btn.setAttribute('aria-label', 'Toggle dark / light mode');
    btn.innerHTML = '<span class="icon-sun">☀️</span><span class="icon-moon">🌙</span>';
    btn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
      // small spin animation on click
      btn.style.transition = 'transform 0.35s cubic-bezier(.4,0,.2,1)';
      btn.style.transform = 'rotate(360deg) scale(1.15)';
      setTimeout(() => { btn.style.transform = ''; }, 360);
    });
    // Insert before menu-toggle if present, else append
    const menuToggle = hr.querySelector('.menu-toggle');
    if (menuToggle) hr.insertBefore(btn, menuToggle);
    else hr.appendChild(btn);
  });

  /* ═══════════════════════════════════════
     PAGE TRANSITION LINKS
  ═══════════════════════════════════════ */
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || link.hasAttribute('download')) return;
    link.addEventListener('click', e => {
      e.preventDefault();
      document.body.style.animation = 'pageOut 0.22s ease forwards';
      setTimeout(() => { window.location.href = href; }, 210);
    });
  });

  /* ═══════════════════════════════════════
     MOBILE MENU
  ═══════════════════════════════════════ */
  const toggle = document.querySelector('.menu-toggle');
  const menu   = document.querySelector('.mobile-menu');
  const close  = document.querySelector('.close-menu');

  if (toggle && menu && close) {
    // Add overlay if not present
    let overlay = document.querySelector('.mobile-menu-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'mobile-menu-overlay';
      document.body.appendChild(overlay);
    }
    const openMenu  = () => { menu.classList.add('open'); overlay.classList.add('open'); document.body.style.overflow = 'hidden'; };
    const closeMenu = () => { menu.classList.remove('open'); overlay.classList.remove('open'); document.body.style.overflow = ''; };
    toggle.onclick  = openMenu;
    close.onclick   = closeMenu;
    overlay.onclick = closeMenu;
  }

  /* ═══════════════════════════════════════
     SCROLL REVEAL
  ═══════════════════════════════════════ */
  // Auto-tag elements for reveal
  const revealSelectors = [
    '.project-card', '.step-box', '.pub-card', '.involve-card',
    '.process-step', '.contributor-pill', '.team-card',
    '.section-header', '.hero-text', '.hero-image',
    '.contact-info', '.contact-form', '.cd-project-card',
    '.ad-project-details div', '.content-section'
  ];

  revealSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal');
      // stagger siblings
      const delay = Math.min(i % 4, 3);
      if (delay > 0) el.classList.add(`reveal-delay-${delay}`);
    });
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ═══════════════════════════════════════
     RIPPLE EFFECT on buttons
  ═══════════════════════════════════════ */
  document.querySelectorAll('.btn, .categories button, .projects-categories button, .projects-status-filters button, .pagination button').forEach(btn => {
    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.5;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.cssText = `
        width:${size}px;height:${size}px;
        left:${e.clientX - rect.left - size/2}px;
        top:${e.clientY - rect.top - size/2}px;
      `;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });

  /* ═══════════════════════════════════════
     TYPING EFFECT (index only)
  ═══════════════════════════════════════ */
  const typingEl = document.getElementById('typing-text');
  if (typingEl) {
    const texts = ['Into Real-World Impact', 'Into Actionable Decisions', 'Into Practical Solutions'];
    let ti = 0, ci = 0, deleting = false;

    function type() {
      const current = texts[ti];
      if (!deleting) {
        typingEl.textContent = current.slice(0, ++ci);
        if (ci === current.length) {
          deleting = true;
          setTimeout(type, 1800);
          return;
        }
      } else {
        typingEl.textContent = current.slice(0, --ci);
        if (ci === 0) {
          deleting = false;
          ti = (ti + 1) % texts.length;
        }
      }
      setTimeout(type, deleting ? 45 : 72);
    }
    setTimeout(type, 600);
  }

  /* ═══════════════════════════════════════
     PROJECT FILTER + PAGINATION
  ═══════════════════════════════════════ */
  const catBtns    = document.querySelectorAll('.categories button, .projects-categories button');
  const projCards  = Array.from(document.querySelectorAll('.project-card'));
  const pagEl      = document.querySelector('.pagination');

  if (catBtns.length && projCards.length) {
    const pagBtns = pagEl ? pagEl.querySelectorAll('button') : [];
    const PER_PAGE = 6;
    let page = 1, catFilter = 'all', statusFilter = null, contribOnly = false, sortOrder = null;

    const statusBtns    = document.querySelectorAll('.projects-status-filters button');
    const contribToggle = document.getElementById('filter-contributors');
    const sortSelect    = document.getElementById('projects-sort-select');

    function filtered() {
      return projCards.filter(c => {
        const cat    = c.dataset.category?.toLowerCase() || '';
        const status = c.dataset.status?.toLowerCase() || '';
        const contrib= c.dataset.contributors || '';
        if (catFilter !== 'all' && !cat.includes(catFilter)) return false;
        if (statusFilter && status !== statusFilter) return false;
        if (contribOnly && contrib !== 'yes') return false;
        return true;
      });
    }

    function render() {
      let cards = filtered();
      if (sortOrder) {
        cards = [...cards].sort((a, b) => {
          const d1 = new Date(a.dataset.date || 0);
          const d2 = new Date(b.dataset.date || 0);
          return sortOrder === 'Newest' ? d2 - d1 : d1 - d2;
        });
      }
      const total = Math.ceil(cards.length / PER_PAGE);
      if (page > total) page = Math.max(1, total);
      projCards.forEach(c => c.style.display = 'none');
      const start = (page - 1) * PER_PAGE;
      cards.slice(start, start + PER_PAGE).forEach(c => {
        c.style.display = 'flex';
        c.style.flexDirection = 'column';
      });
      if (pagEl) pagEl.style.display = cards.length > PER_PAGE ? 'flex' : 'none';
      pagBtns.forEach(b => {
        b.classList.remove('active');
        if (+b.dataset.page === page) b.classList.add('active');
      });
    }

    catBtns.forEach(b => b.onclick = () => {
      catBtns.forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      catFilter = (b.dataset.filter || b.dataset.categoryFilter || 'all').toLowerCase();
      page = 1; render();
    });

    statusBtns.forEach(b => b.onclick = () => {
      const same = b.classList.contains('active');
      statusBtns.forEach(x => x.classList.remove('active'));
      statusFilter = same ? null : (b.dataset.statusFilter || null);
      if (!same) b.classList.add('active');
      page = 1; render();
    });

    if (contribToggle) contribToggle.onchange = () => { contribOnly = contribToggle.checked; page = 1; render(); };
    if (sortSelect) sortSelect.onchange = () => { sortOrder = sortSelect.value; render(); };

    pagBtns.forEach(b => b.onclick = () => {
      const tot = Math.ceil(filtered().length / PER_PAGE);
      if (b.dataset.page === 'next' && page < tot) page++;
      else if (b.dataset.page === 'prev' && page > 1) page--;
      else if (!isNaN(b.dataset.page)) page = +b.dataset.page;
      render();
    });

    render();
  }

  /* ═══════════════════════════════════════
     CONTRIBUTOR SEARCH + SORT
  ═══════════════════════════════════════ */
  const searchInput = document.getElementById('contributor-search');
  const sortSel     = document.getElementById('contributor-sort');
  const cGrid       = document.getElementById('contributorGrid');

  if (searchInput && cGrid) {
    const cCards = Array.from(cGrid.querySelectorAll('.contributor-card'));
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase();
      cCards.forEach(c => {
        const name = c.querySelector('h3')?.textContent.toLowerCase() || '';
        c.style.display = name.includes(q) ? '' : 'none';
      });
    });
    if (sortSel) {
      sortSel.onchange = () => {
        const sorted = [...cCards].sort((a, b) => {
          const d1 = new Date(a.dataset.date || 0), d2 = new Date(b.dataset.date || 0);
          return sortSel.value === 'newest' ? d2 - d1 : d1 - d2;
        });
        sorted.forEach(c => cGrid.appendChild(c));
      };
    }
  }

  /* ═══════════════════════════════════════
     TEAM TOGGLE
  ═══════════════════════════════════════ */
  const teamGrid  = document.querySelector('.team-grid');
  const teamCards = teamGrid ? teamGrid.querySelectorAll('.team-card') : [];
  if (teamCards.length > 4) {
    const btn  = document.createElement('button');
    btn.className = 'btn secondary';
    btn.textContent = 'View all contributors';
    const wrap = document.createElement('div');
    wrap.className = 'team-toggle';
    wrap.appendChild(btn);
    teamGrid.parentElement.appendChild(wrap);
    btn.addEventListener('click', () => {
      teamGrid.classList.toggle('show-all');
      btn.textContent = teamGrid.classList.contains('show-all') ? 'Show fewer' : 'View all contributors';
    });
  }

  /* ═══════════════════════════════════════
     COUNTDOWN (project detail)
  ═══════════════════════════════════════ */
  const cdEl = document.getElementById('countdown-timer');
  if (cdEl) {
    const target = new Date();
    target.setMonth(target.getMonth() + 1);
    target.setDate(1);
    target.setHours(0, 0, 0, 0);
    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) { cdEl.textContent = 'Starting today'; return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor(diff / 3600000) % 24;
      const m = Math.floor(diff / 60000) % 60;
      cdEl.textContent = `${d}d ${h}h ${m}m`;
    }
    tick(); setInterval(tick, 60000);
  }

  /* ═══════════════════════════════════════
     CONTACT FORM
  ═══════════════════════════════════════ */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      btn.textContent = 'Message sent ✓';
      btn.disabled = true;
      btn.style.background = '#22a060';
      setTimeout(() => {
        contactForm.reset();
        btn.textContent = 'Send Message';
        btn.disabled = false;
        btn.style.background = '';
      }, 3000);
    });
  }

  /* ═══════════════════════════════════════
     NOTIFY FORM
  ═══════════════════════════════════════ */
  document.querySelectorAll('.notify-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('button');
      btn.textContent = 'Thanks! ✓';
      btn.disabled = true;
    });
  });

  /* ═══════════════════════════════════════
     STICKY HEADER SHADOW ON SCROLL
  ═══════════════════════════════════════ */
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 8) {
        header.style.boxShadow = '0 2px 24px rgba(0,0,0,0.10)';
      } else {
        header.style.boxShadow = 'none';
      }
    }, { passive: true });
  }

  /* ═══════════════════════════════════════
     CARD TILT EFFECT (subtle 3D on hover)
  ═══════════════════════════════════════ */
  document.querySelectorAll('.project-card, .pub-card, .involve-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-8px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

});

/* pageOut keyframe */
const st = document.createElement('style');
st.textContent = '@keyframes pageOut { to { opacity:0; transform:translateY(-10px); } }';
document.head.appendChild(st);
