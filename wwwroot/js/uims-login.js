(() => {
  const form = document.getElementById('loginForm');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const mark = document.getElementById('universityMark');
  const toggle = document.getElementById('togglePassword');
  const ambient = document.querySelector('.ambient');
  const contours = [...document.querySelectorAll('.contour')];
  const canvas = document.getElementById('particleField');
  const logoProgress = document.getElementById('logoProgress');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas?.getContext('2d');
  const particlePalette = ['16, 185, 129', '52, 211, 153', '212, 175, 55', '230, 0, 0'];
  let particles = [];
  let ripples = [];
  let frameId = 0;
  let activeField = '';
  let canvasWidth = 0;
  let canvasHeight = 0;

  const setLogoState = (state) => mark?.setAttribute('data-state', state);

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const bounds = ambient?.getBoundingClientRect();
    canvasWidth = bounds?.width || window.innerWidth;
    canvasHeight = bounds?.height || window.innerHeight;
    canvas.width = Math.round(canvasWidth * ratio);
    canvas.height = Math.round(canvasHeight * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(64, Math.max(24, Math.floor((canvasWidth * canvasHeight) / 23000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight,
      vx: (Math.random() - .5) * .38,
      vy: (Math.random() - .5) * .38,
      radius: Math.random() * 1.5 + .8,
      phase: Math.random() * Math.PI * 2,
      color: particlePalette[Math.floor(Math.random() * particlePalette.length)],
    }));
    if (reducedMotion.matches) drawFrame(false);
  }

  function addRipple(color = '16, 185, 129') {
    const rect = mark?.getBoundingClientRect();
    if (!rect) return;
    const bounds = ambient?.getBoundingClientRect();
    ripples.push({
      x: rect.left + rect.width / 2 - (bounds?.left || 0),
      y: rect.top + rect.height / 2 - (bounds?.top || 0),
      radius: 16,
      alpha: .3,
      color,
    });
    if (ripples.length > 8) ripples.shift();
  }

  function updateProgress() {
    if (!logoProgress) return;
    const emailProgress = Math.min(1, (email?.value.trim().length || 0) / 22);
    const passwordProgress = Math.min(1, (password?.value.length || 0) / 12);
    const overall = (emailProgress + passwordProgress) / 2;
    const circumference = 2 * Math.PI * 46;
    logoProgress.style.strokeDashoffset = String(circumference * (1 - overall));
    logoProgress.style.stroke = activeField === 'password' ? '#d4af37' : '#14a777';
  }

  function drawFrame(animate = true) {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    const pace = activeField ? 1.35 : 1;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (animate) {
        p.phase += .014;
        p.x += (p.vx + Math.sin(p.phase) * .12) * pace;
        p.y += (p.vy + Math.cos(p.phase) * .12) * pace;
        if (p.x < -4) p.x = canvasWidth + 4;
        if (p.x > canvasWidth + 4) p.x = -4;
        if (p.y < -4) p.y = canvasHeight + 4;
        if (p.y > canvasHeight + 4) p.y = -4;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${animate ? .36 : .2})`;
      ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 112) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = activeField === 'password' ? 'rgba(212,175,55,.13)' : 'rgba(52,211,153,.13)';
          ctx.globalAlpha = 1 - distance / 112;
          ctx.lineWidth = .8;
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    if (animate) {
      ripples = ripples.filter((ripple) => ripple.alpha > .012 && ripple.radius < Math.max(canvasWidth, canvasHeight) * .36);
      ripples.forEach((ripple) => {
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ripple.color}, ${ripple.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ripple.radius += 2.6;
        ripple.alpha *= .972;
      });
      frameId = requestAnimationFrame(() => drawFrame(true));
    }
  }

  if (canvas && ctx) {
    resizeCanvas();
    if (!reducedMotion.matches) frameId = requestAnimationFrame(() => drawFrame(true));
    window.addEventListener('resize', resizeCanvas, { passive: true });
    reducedMotion.addEventListener?.('change', (event) => {
      cancelAnimationFrame(frameId);
      if (event.matches) drawFrame(false);
      else frameId = requestAnimationFrame(() => drawFrame(true));
    });
  }

  email?.addEventListener('focus', () => {
    activeField = 'email';
    mark?.setAttribute('data-active-field', activeField);
    setLogoState('email');
    updateProgress();
    addRipple('52, 211, 153');
  });
  password?.addEventListener('focus', () => {
    activeField = 'password';
    mark?.setAttribute('data-active-field', activeField);
    setLogoState('password');
    updateProgress();
    addRipple('212, 175, 55');
  });
  [email, password].forEach((field) => {
    field?.addEventListener('input', () => {
      if (document.activeElement === field) {
        activeField = field === password ? 'password' : 'email';
        mark?.setAttribute('data-active-field', activeField);
        setLogoState('typing');
        updateProgress();
        addRipple(activeField === 'password' ? '212, 175, 55' : '52, 211, 153');
      }
    });
    field?.addEventListener('blur', () => {
      if (document.activeElement !== email && document.activeElement !== password) activeField = '';
      setLogoState('idle');
      updateProgress();
    });
  });

  toggle?.addEventListener('click', () => {
    const showing = password.type === 'password';
    password.type = showing ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(showing));
    toggle.setAttribute('aria-label', showing ? 'Hide password' : 'Show password');
    password.focus();
    setLogoState(showing ? 'visible' : 'password');
    addRipple(showing ? '230, 0, 0' : '212, 175, 55');
  });

  // The form submits to the server endpoint; this only exposes its real pending state.
  form?.addEventListener('submit', () => {
    form.setAttribute('aria-busy', 'true');
    setLogoState('submitting');
    addRipple('52, 211, 153');
  });

  if (ambient && !reducedMotion.matches && matchMedia('(pointer: fine)').matches) {
    let frame = 0;
    window.addEventListener('pointermove', (event) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const x = (event.clientX / innerWidth - 0.5) * 20;
        const y = (event.clientY / innerHeight - 0.5) * 16;
        contours.forEach((contour, index) => {
          const depth = [0.18, -0.28, 0.1][index] ?? 0.15;
          contour.style.transform = `translate3d(${(x * depth).toFixed(1)}px, ${(y * depth).toFixed(1)}px, 0)`;
        });
        if (mark) {
          const nx = (event.clientX / innerWidth - .5) * 2;
          const ny = (event.clientY / innerHeight - .5) * 2;
          mark.style.setProperty('--logo-tilt-x', `${-ny * 4}deg`);
          mark.style.setProperty('--logo-tilt-y', `${nx * 5}deg`);
        }
        frame = 0;
      });
    }, { passive: true });
  }
})();
