/* script.js
   Hardcoded events data, render engine, filtering, carousel, detail view, smooth scroll and simple animations.
   No backend, no storage.
*/

const PRIMARY = '#673AB7';
const ACCENT = '#CDDC39';

document.addEventListener('DOMContentLoaded', () => {
  const events = getSampleEvents();

  const cardsRoot = document.getElementById('cards');
  const filters = document.querySelectorAll('.filter-btn');
  const yearEl = document.getElementById('year');
  yearEl.textContent = new Date().getFullYear();

  document.querySelector('.nav-toggle').addEventListener('click', () => {
    const nav = document.querySelector('.nav-links');
    nav.style.display = nav.style.display === 'flex' ? '' : 'flex';
  });

  let activeCategory = 'All';
  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      renderCards(events.filter((ev) => (activeCategory === 'All' ? true : ev.category === activeCategory)));
      document.querySelector('#events').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  renderCards(events);
  setupRevealOnScroll();

  window.addEventListener('hashchange', () => {
    const id = location.hash.replace('#', '');
    if (id.startsWith('event-')) {
      showDetail(id.replace('event-', ''), events);
    } else {
      hideDetail();
    }
  });

  if (location.hash.startsWith('#event-')) {
    showDetail(location.hash.replace('#event-', ''), events);
  }

  window.showToast = (msg, ttl = 3000) => {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('visually-hidden');
    clearTimeout(t._timeout);
    t._timeout = setTimeout(() => {
      t.classList.add('visually-hidden');
    }, ttl);
  };

  function renderCards(list) {
    if (renderCards._intervals) {
      renderCards._intervals.forEach((i) => clearInterval(i));
    }
    renderCards._intervals = [];

    cardsRoot.innerHTML = '';
    if (!list.length) {
      cardsRoot.innerHTML = `<p class="muted">Tidak ada event.</p>`;
      return;
    }

    list.forEach((ev) => {
      const card = document.createElement('article');
      card.className = 'card reveal';

      const media = document.createElement('div');
      media.className = 'card-media';
      const img = document.createElement('img');
      img.src = ev.images[0];
      img.alt = ev.name;
      media.appendChild(img);

      const controls = document.createElement('div');
      controls.className = 'poster-controls';
      ev.images.forEach((_, i) => {
        const dot = document.createElement('span');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dot.onclick = (e) => {
          e.stopPropagation();
          setSlide(i);
        };
        controls.appendChild(dot);
      });
      media.appendChild(controls);

      const body = document.createElement('div');
      body.className = 'card-body';
      body.innerHTML = `
        <div class="meta">
          <span class="category-pill">${ev.category}</span>
        </div>
        <h3 class="title">${ev.name}</h3>
        <div class="small">${ev.date} • ${ev.location}</div>
        <div class="small muted">Penyelenggara: ${ev.organizer}</div>
        <div class="card-actions">
          <a href="${ev.register}" target="_blank" class="btn-cta">Daftar Sekarang</a>
          <button class="btn btn-ghost">Lihat Detail</button>
        </div>
      `;

      card.appendChild(media);
      card.appendChild(body);
      cardsRoot.appendChild(card);

      body.querySelector('.btn-ghost').onclick = () => {
        location.hash = `event-${ev.id}`;
      };

      card.onclick = (e) => {
        if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON') return;
        location.hash = `event-${ev.id}`;
      };

      let idx = 0;
      function setSlide(i) {
        idx = i % ev.images.length;
        img.src = ev.images[idx];
        controls.querySelectorAll('.dot').forEach((d, k) => d.classList.toggle('active', k === idx));
      }

      const interval = setInterval(() => {
        setSlide(idx + 1);
      }, 3500);
      renderCards._intervals.push(interval);
    });

    setupRevealOnScroll();
  }

  function showDetail(id, list) {
    const ev = list.find((e) => String(e.id) === String(id));
    if (!ev) return;

    const detail = document.getElementById('detail');
    const box = document.getElementById('event-detail');
    detail.classList.remove('visually-hidden');

    box.innerHTML = `
      <div class="detail-media">
        <img src="${ev.images[0]}" alt="${ev.name}">
      </div>
      <div class="detail-meta">
        <h3>${ev.name}</h3>
        <div class="muted">${ev.date} • ${ev.time} • ${ev.location}</div>
        <div class="muted">Penyelenggara: ${ev.organizer}</div>
        <p>${ev.description}</p>
        <a href="${ev.register}" target="_blank" class="btn-cta">Daftar Sekarang</a>
      </div>
    `;

    detail.scrollIntoView({ behavior: 'smooth' });
  }

  function hideDetail() {
    document.getElementById('detail').classList.add('visually-hidden');
  }

  function setupRevealOnScroll() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && e.target.classList.add('in-view'));
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll('.reveal').forEach((r) => observer.observe(r));
  }

  /* ==============================
     DATA EVENT (PAKAI FILE SENDIRI)
     ============================== */
  function getSampleEvents() {
    return [
      {
        id: 1,
        name: 'Seminar Kewirausahaan Digital',
        date: '12 Feb 2026',
        time: '09:00 - 12:00',
        location: 'Aula Utama',
        category: 'Seminar',
        organizer: 'Unit Kewirausahaan',
        register: 'https://forms.gle/RUTciSFGEUCdMKScA',
        description: 'Seminar kewirausahaan digital untuk mahasiswa.',
        images: ['img/seminarstudent.jpg', 'img/seminar.webp'],
      },
      {
        id: 2,
        name: 'Webinar AI untuk Pemula',
        date: '20 Feb 2026',
        time: '19:00 - 21:00',
        location: 'Online',
        category: 'Webinar',
        organizer: 'Lab AI Kampus',
        register: 'https://forms.gle/RUTciSFGEUCdMKScA',
        description: 'Pengenalan AI untuk mahasiswa.',
        images: ['img/josjis.jpeg'],
      },
      {
        id: 3,
        name: 'Workshop UI/UX Design',
        date: '05 Mar 2026',
        time: '10:00 - 16:00',
        location: 'Lab Desain',
        category: 'Workshop',
        organizer: 'Himpunan Desain',
        register: 'https://forms.gle/RUTciSFGEUCdMKScA',
        description: 'Workshop UI/UX untuk mahasiswa.',
        images: ['img/siajosjis.jpeg'],
      },
      {
        id: 4,
        name: 'Workshop UI/UX Design',
        date: '05 Mar 2026',
        time: '10:00 - 16:00',
        location: 'Lab Desain',
        category: 'Workshop',
        organizer: 'Himpunan Desain',
        register: 'https://forms.gle/RUTciSFGEUCdMKScA',
        description: 'Workshop UI/UX untuk mahasiswa.',
        images: ['img/riseup.jpeg'],
      },
      {
        id: 5,
        name: 'Workshop UI/UX Design',
        date: '05 Mar 2026',
        time: '10:00 - 16:00',
        location: 'Lab Desain',
        category: 'Lomba',
        organizer: 'Himpunan Desain',
        register: 'https://forms.gle/RUTciSFGEUCdMKScA',
        description: 'Workshop UI/UX untuk mahasiswa.',
        images: ['img/asyacantik.jpeg'],
      },
      {
        id: 6,
        name: 'Workshop UI/UX Design',
        date: '05 Mar 2026',
        time: '10:00 - 16:00',
        location: 'Lab Desain',
        category: 'Lomba',
        organizer: 'Himpunan Desain',
        register: 'https://forms.gle/RUTciSFGEUCdMKScA',
        description: 'Workshop UI/UX untuk mahasiswa.',
        images: ['img/seminar.webp'],
      },
    ];
  }
});
