document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger);

  /* ================= MUSIC PLAYER (YOUTUBE) ================= */
  const musicToggle = document.getElementById('musicToggle');
  const musicIcon = document.getElementById('musicIcon');
  const youtubeContainer = document.getElementById('youtube-player-container');
  let ytPlayer;
  let isMusicPlaying = false;

  // Load YouTube Iframe API secara dinamis
  const tag = document.createElement('script');
  tag.src = "https://www.youtube.com/iframe_api";
  const firstScriptTag = document.getElementsByTagName('script')[0];
  firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

  // Callback global saat API siap
  window.onYouTubeIframeAPIReady = function() {
    ytPlayer = new YT.Player('youtube-player-container', {
      height: '1',
      width: '1',
      videoId: 'txouyA__R3c', // ID Video dari link yang kamu kirim
      playerVars: {
        'autoplay': 0,
        'controls': 0,
        'loop': 1,
        'playlist': 'txouyA__R3c', // Diperlukan untuk loop
        'mute': 0
      },
      events: {
        'onReady': (event) => {
          event.target.setVolume(100);
        },
        'onStateChange': (event) => {
          if (event.data === YT.PlayerState.PLAYING) {
            isMusicPlaying = true;
            musicToggle.classList.add('playing');
            musicIcon.classList.remove('fa-music');
            musicIcon.classList.add('fa-pause');
          } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
            isMusicPlaying = false;
            musicToggle.classList.remove('playing');
            musicIcon.classList.remove('fa-pause');
            musicIcon.classList.add('fa-music');
          }
        }
      }
    });
  };

  // Toggle Musik saat tombol diklik
  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      if (!ytPlayer) return;
      if (isMusicPlaying) {
        ytPlayer.pauseVideo();
      } else {
        ytPlayer.playVideo();
      }
    });
  }

  /* ================= PRELOADER ================= */
  const loaderPercent = document.getElementById('loaderPercent');
  const preloader = document.getElementById('preloader');
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 15;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        preloader?.classList.add('hidden');
        initAnimations();
      }, 500);
    }
    if (loaderPercent) loaderPercent.textContent = `${Math.floor(progress)}%`;
  }, 150);

  /* ================= CUSTOM CURSOR ================= */
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  if (cursor && follower) {
    document.addEventListener('mousemove', (e) => {
      gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.1 });
      gsap.to(follower, { x: e.clientX, y: e.clientY, duration: 0.4 });
    });
    document.querySelectorAll('a, button, .holo-card, .info-item, .nav-dot, .gallery-item').forEach(el => {
      el.addEventListener('mouseenter', () => follower.classList.add('hovering'));
      el.addEventListener('mouseleave', () => follower.classList.remove('hovering'));
    });
  }

  /* ================= FLOATING CURSOR BADGE ================= */
  const isTouchOrReduced =
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!isTouchOrReduced) {
    const cursorBadge = document.createElement('div');
    cursorBadge.id = 'floatingCursorBadge';
    cursorBadge.setAttribute('aria-hidden', 'true');
    Object.assign(cursorBadge.style, {
      position: 'fixed', top: '0px', left: '0px', zIndex: '9999',
      pointerEvents: 'none', padding: '5px 12px', borderRadius: '9999px',
      fontSize: '12px', fontWeight: '600', lineHeight: '1.2',
      color: '#ffffff', background: 'rgba(15, 23, 42, 0.92)',
      border: '1px solid rgba(224, 224, 224, 0.45)',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
      opacity: '0', transition: 'opacity 0.15s ease',
      whiteSpace: 'nowrap', transform: 'translate3d(-200px, -200px, 0)'
    });
    document.body.appendChild(cursorBadge);

    let targetX = -200, targetY = -200, currentX = -200, currentY = -200;
    document.addEventListener('mousemove', (e) => {
      targetX = e.clientX + 14;
      targetY = e.clientY + 14;
      const host = e.target.closest('[data-cursor-badge]');
      const text = host ? host.getAttribute('data-cursor-badge').trim() : '';
      if (text) { cursorBadge.textContent = text; cursorBadge.style.opacity = '1'; }
      else { cursorBadge.style.opacity = '0'; }
    });
    document.addEventListener('mouseleave', () => (cursorBadge.style.opacity = '0'));

    function updateBadge() {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;
      cursorBadge.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      requestAnimationFrame(updateBadge);
    }
    requestAnimationFrame(updateBadge);
  }

  /* ================= PROJECT CLICK ================= */
  document.querySelectorAll('.clickable-project').forEach(project => {
    project.addEventListener('click', () => {
      const link = project.dataset.link;
      const title = project.dataset.title || 'Video';
      if (link) {
        gsap.to(project, {
          scale: 0.95, duration: 0.1, yoyo: true, repeat: 1,
          onComplete: () => window.open(link, '_blank', 'noopener')
        });
      } else {
        alert(`Video untuk "${title}" belum tersedia.`);
      }
    });
  });

  /* ================= CONTACT ================= */
  const contactForm = document.getElementById('contactFormElement');
  const methodBtns = document.querySelectorAll('.method-btn');
  const submitBtn = document.getElementById('submitBtn');
  const formStatus = document.getElementById('formStatus');
  const chatHistory = document.getElementById('chatHistory');
  const NOMOR_WA = "6285642072740";
  const EMAIL_TUJUAN = "irkhamfajri67@gmail.com";
  let currentMethod = 'wa';

  function loadHistory() {
    if (!chatHistory) return;
    const history = JSON.parse(localStorage.getItem('irkham_messages')) || [];
    if (history.length === 0) {
      chatHistory.innerHTML = '<p class="empty-history">Belum ada pesan yang terkirim.</p>';
      return;
    }
    chatHistory.innerHTML = '';
    history.slice().reverse().forEach(item => {
      const div = document.createElement('div');
      div.className = 'history-item';
      div.innerHTML = `
        <div class="history-meta">
          <span class="history-name">${item.name}</span>
          <span>${item.date}</span>
        </div>
        <div class="history-msg">${item.message}</div>
        <div class="history-meta" style="margin-top:5px; margin-bottom:0;">
          <span style="font-size:0.7rem;">via ${item.method}</span>
        </div>`;
      chatHistory.appendChild(div);
    });
  }
  function saveHistory(name, message, method) {
    const history = JSON.parse(localStorage.getItem('irkham_messages')) || [];
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    history.push({ name, message, method: method === 'wa' ? 'WhatsApp' : 'Email', date: timeStr });
    if (history.length > 10) history.shift();
    localStorage.setItem('irkham_messages', JSON.stringify(history));
    loadHistory();
  }
  loadHistory();

  methodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      methodBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMethod = btn.dataset.method;
      if (submitBtn) {
        if (currentMethod === 'wa') {
          submitBtn.innerHTML = `Kirim via WhatsApp <i class="fab fa-whatsapp"></i>`;
          submitBtn.style.background = 'linear-gradient(135deg, #25D366, #128C7E)';
        } else {
          submitBtn.innerHTML = `Kirim via Email <i class="fas fa-envelope"></i>`;
          submitBtn.style.background = 'linear-gradient(135deg, #C5A059, #8B6914)';
        }
      }
    });
  });

  function showStatus(msg, type) {
    if (!formStatus) return;
    formStatus.textContent = msg;
    formStatus.className = type;
    formStatus.style.display = 'block';
    setTimeout(() => (formStatus.style.display = 'none'), 4000);
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const message = document.getElementById('senderMessage').value.trim();
      if (!name || !email || !message) { showStatus('Harap isi semua kolom!', 'error'); return; }

      if (currentMethod === 'wa') {
        const waText = `Halo, saya *${name}*\nEmail: ${email}\n\nPesan:\n${message}`;
        window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(waText)}`, '_blank');
        saveHistory(name, message, 'wa');
        contactForm?.reset();
        showStatus('Pesan siap dikirim di WhatsApp!', 'success');
      } else {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Mengirim... <i class="fas fa-spinner fa-spin"></i>';
        fetch(`https://formsubmit.co/ajax/${EMAIL_TUJUAN}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ name, email, message, _subject: `Pesan Baru dari Portfolio - ${name}`, _template: "table" })
        })
          .then(r => r.json())
          .then(data => {
            const ok = data.success === "true" || data.success === true;
            if (ok) { showStatus('Pesan berhasil terkirim ke Email! ✅', 'success'); saveHistory(name, message, 'email'); contactForm?.reset(); }
            else { fallbackEmail(name, email, message); }
          })
          .catch(() => fallbackEmail(name, email, message))
          .finally(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `Kirim via Email <i class="fas fa-envelope"></i>`;
          });
      }
    });
  }
  function fallbackEmail(name, email, message) {
    window.location.href = `mailto:${EMAIL_TUJUAN}?subject=Pesan dari ${name}&body=${encodeURIComponent(message)}%0A%0ADari: ${email}`;
    showStatus('Membuka aplikasi Email...', 'success');
    saveHistory(name, message, 'email');
  }

  /* ================= SCROLL PROGRESS ================= */
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const bar = document.getElementById('scrollBar');
    if (bar) bar.style.width = `${(scrollTop / docHeight) * 100}%`;
  });

  /* ================= SCRAMBLE ================= */
  const scrambleEl = document.getElementById('scrambleName');
  const originalText = "Muhammad Irkham Fajri";
  const chars = "!<>-_\\/[]{}—=+*^?#________";
  function scramble() {
    if (!scrambleEl) return;
    let iteration = 0;
    const iv = setInterval(() => {
      scrambleEl.textContent = originalText.split("").map((c, i) =>
        i < iteration ? originalText[i] : chars[Math.floor(Math.random() * chars.length)]
      ).join("");
      if (iteration >= originalText.length) clearInterval(iv);
      iteration += 1 / 3;
    }, 30);
  }

  /* ================= INIT ANIMATIONS ================= */
  function initAnimations() {
    scramble();

    gsap.utils.toArray('.parallax').forEach(el => {
      const speed = parseFloat(el.dataset.speed) || 1;
      gsap.to(el, {
        y: () => window.innerHeight * speed * 0.3, ease: "none",
        scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true }
      });
    });

    gsap.to(".hero-content", {
      opacity: 0, scale: 0.8, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "50% top", scrub: true }
    });

    gsap.utils.toArray('.reveal-text').forEach(title => {
      gsap.fromTo(title, { opacity: 0, y: 50, filter: "blur(10px)" }, {
        opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: title, start: "top 85%", toggleActions: "play none none reverse" }
      });
    });

    gsap.utils.toArray('.reveal-card').forEach((card, i) => {
      gsap.fromTo(card, { opacity: 0, y: 80, rotateX: -15, transformPerspective: 1000 }, {
        opacity: 1, y: 0, rotateX: 0, duration: 0.8, delay: (i % 3) * 0.1, ease: "power3.out",
        scrollTrigger: {
          trigger: card, start: "top 85%", toggleActions: "play none none reverse",
          onEnter: () => card.classList.add('active')
        }
      });
    });

    const wrapper = document.getElementById('horizontalWrapper');
    if (wrapper) {
      const totalScrollWidth = wrapper.scrollWidth - window.innerWidth;
      gsap.to(wrapper, {
        x: -totalScrollWidth, ease: "none",
        scrollTrigger: {
          trigger: ".projects-section", start: "top top",
          end: () => `+=${totalScrollWidth}`, pin: true, scrub: 1,
          invalidateOnRefresh: true, anticipatePin: 1
        }
      });
    }

    document.querySelectorAll('.section').forEach(section => {
      ScrollTrigger.create({
        trigger: section, start: "top 50%", end: "bottom 50%",
        onEnter: () => setActive(section.id),
        onEnterBack: () => setActive(section.id),
      });
    });
    function setActive(id) {
      document.querySelectorAll('.nav-dot').forEach(dot =>
        dot.classList.toggle('active', dot.dataset.section === id)
      );
    }

    ScrollTrigger.refresh();
  }

  /* ================= 3D TILT ================= */
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -12;
      const ry = ((x / rect.width) - 0.5) * 12;
      card.style.setProperty('--rx', `${rx}deg`);
      card.style.setProperty('--ry', `${ry}deg`);
      const foil = card.querySelector('.card-foil');
      if (foil) {
        foil.style.setProperty('--fx', `${(x / rect.width) * 100}%`);
        foil.style.setProperty('--fy', `${(y / rect.height) * 100}%`);
      }
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });

  /* ================= MAGNETIC ================= */
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.4}px, ${y * 0.4}px) scale(1.05)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0,0) scale(1)';
    });
  });

  /* ================= GALLERY FILTER ================= */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('active')) return;
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      galleryItems.forEach(item => {
        item.classList.remove('spin-in', 'spin-out');
        void item.offsetWidth;
        if (filter === 'all' || item.dataset.category === filter) {
          item.classList.remove('is-hidden');
          item.classList.add('spin-in');
        } else {
          item.classList.add('spin-out');
          setTimeout(() => item.classList.add('is-hidden'), 500);
        }
      });
    });
  });

  /* ================= LIGHTBOX ================= */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      if (item.classList.contains('is-hidden')) return;
      if (lightboxImg) lightboxImg.src = item.dataset.src;
      lightbox?.classList.add('active');
    });
  });
  lightboxClose?.addEventListener('click', () => lightbox.classList.remove('active'));
  lightbox?.addEventListener('click', e => { if (e.target === lightbox) lightbox.classList.remove('active'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lightbox?.classList.remove('active'); });

  /* ================= NEBULA ================= */
  const canvas = document.getElementById('nebula');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height, particles, stars;
    function initCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      particles = Array.from({ length: 60 }).map(() => ({
        x: Math.random() * width, y: Math.random() * height,
        radius: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        color: Math.random() > 0.5 ? '255, 255, 255' : '197, 160, 89',
        alpha: Math.random() * 0.5 + 0.1
      }));
      stars = Array.from({ length: 120 }).map(() => ({
        x: Math.random() * width, y: Math.random() * height,
        r: Math.random() * 1.2, alpha: Math.random(), speed: Math.random() * 0.02
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      stars.forEach(s => {
        s.alpha += s.speed;
        if (s.alpha > 1 || s.alpha < 0) s.speed *= -1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${Math.abs(s.alpha)})`;
        ctx.fill();
      });
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.shadowBlur = 15;
        ctx.shadowColor = `rgba(${p.color}, 0.8)`;
        ctx.fill();
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      });
      requestAnimationFrame(draw);
    }
    initCanvas();
    draw();
    window.addEventListener('resize', initCanvas);
  }

  /* ================= THEME SWITCHER ================= */
  const themeToggle = document.getElementById('themeToggle');
  const themeSwitcher = document.getElementById('themeSwitcher');
  const themeOptions = document.querySelectorAll('.theme-option');
  const root = document.documentElement;
  const bgContainer = document.getElementById('bg-effects-container');
  const body = document.body;
  const particleContainer = document.getElementById('particle-burst-container');

  const themes = {
    mono: {
      colors: {
        '--cyan': '#FFFFFF', '--magenta': '#C5A059', '--violet': '#3A3A3A',
        '--gold': '#C5A059', '--deep-space': '#050505',
        '--text-main': '#F5F5F5', '--text-muted': '#9A9A9A'
      },
      bgClass: 'bg-mono-grain'
    },
    gold: {
      colors: {
        '--cyan': '#FFD700', '--magenta': '#FF8C00', '--violet': '#B8860B',
        '--gold': '#FFD700', '--deep-space': '#0A0700',
        '--text-main': '#FFF8E7', '--text-muted': '#C9A876'
      },
      bgClass: 'bg-gold-silk'
    }
  };

  themeToggle?.addEventListener('click', () => themeSwitcher.classList.toggle('active'));

  function createParticleBurst() {
    if (!particleContainer) return;
    particleContainer.innerHTML = '';
    for (let i = 0; i < 120; i++) {
      const p = document.createElement('div');
      p.className = 'burst-particle';
      p.style.left = `${Math.random() * 100}vw`;
      p.style.top = `${Math.random() * 100}vh`;
      particleContainer.appendChild(p);
      gsap.fromTo(p, { opacity: 0, scale: 0 }, {
        opacity: 1, scale: Math.random() * 2 + 1, duration: 0.5,
        delay: Math.random() * 0.5, ease: "power2.out",
        onComplete: () => {
          gsap.to(p, {
            opacity: 0, y: (Math.random() - 0.5) * 300,
            x: (Math.random() - 0.5) * 300, duration: 1.5, ease: "power2.inOut",
            onComplete: () => p.remove()
          });
        }
      });
    }
  }

  themeOptions.forEach(option => {
    option.addEventListener('click', () => {
      const selected = option.dataset.theme;
      body.classList.add('cinematic-blur', 'theme-spinning');
      createParticleBurst();

      setTimeout(() => {
        const data = themes[selected];
        Object.entries(data.colors).forEach(([k, v]) => root.style.setProperty(k, v));
        if (bgContainer) { bgContainer.className = ''; bgContainer.classList.add(data.bgClass); }
        themeOptions.forEach(o => o.classList.remove('active'));
        option.classList.add('active');
      }, 600);

      setTimeout(() => {
        body.classList.remove('cinematic-blur', 'theme-spinning');
        themeSwitcher.classList.remove('active');
      }, 2000);
    });
  });
});