// === PAGE LOADER ===
window.addEventListener('load', () => {
  setTimeout(() => {
    document.querySelector('.page-loader')?.classList.add('hidden');
  }, 1200);
});

// === STARFIELD CANVAS ===
(function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, stars = [], nodes = [];

  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 200; i++) {
    stars.push({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.5 + 0.3,
      dx: (Math.random() - 0.5) * 0.12,
      dy: (Math.random() - 0.5) * 0.08,
      o: Math.random() * 0.5 + 0.2,
      flicker: Math.random() * Math.PI * 2
    });
  }
  for (let i = 0; i < 14; i++) {
    nodes.push({
      x: Math.random() * w, y: Math.random() * h,
      dx: (Math.random() - 0.5) * 0.25,
      dy: (Math.random() - 0.5) * 0.18,
      r: Math.random() * 2 + 1.5
    });
  }

  let time = 0;
  function animate() {
    time += 0.01;
    ctx.clearRect(0, 0, w, h);

    stars.forEach(s => {
      s.x += s.dx; s.y += s.dy;
      if (s.x < 0) s.x = w; if (s.x > w) s.x = 0;
      if (s.y < 0) s.y = h; if (s.y > h) s.y = 0;
      const flicker = 0.5 + 0.5 * Math.sin(time * 2 + s.flicker);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(230,241,255,${s.o * flicker})`;
      ctx.fill();
    });

    nodes.forEach(n => {
      n.x += n.dx; n.y += n.dy;
      if (n.x < 0 || n.x > w) n.dx *= -1;
      if (n.y < 0 || n.y > h) n.dy *= -1;
    });
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 280) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(212,175,55,${0.1 * (1 - dist / 280)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(212,175,55,0.2)';
      ctx.fill();
    }
    requestAnimationFrame(animate);
  }
  animate();
})();

// === TYPING ANIMATION ===
(function initTyping() {
  const el = document.getElementById('typing-text');
  if (!el) return;
  const phrases = [
    'Building intelligent systems',
    'Fine-tuning LLMs',
    'Deploying production AI',
    'Precision at scale'
  ];
  let phraseIdx = 0, charIdx = 0, deleting = false;

  function type() {
    const current = phrases[phraseIdx];
    if (!deleting) {
      el.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(type, 2000);
        return;
      }
      setTimeout(type, 60);
    } else {
      el.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(type, 400);
        return;
      }
      setTimeout(type, 30);
    }
  }
  setTimeout(type, 1800);
})();

// === SCROLL REVEAL ===
(function initReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const delay = parseInt(e.target.dataset.delay) || 0;
        setTimeout(() => e.target.classList.add('visible'), delay);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
})();

// === ACTIVE NAV + HAMBURGER + SCROLL EFFECTS ===
(function initNav() {
  const sections = document.querySelectorAll('.section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const mobileLinks = document.querySelectorAll('.mobile-menu a');
  const navbar = document.querySelector('.navbar');

  function onScroll() {
    let current = '';
    sections.forEach(s => {
      const top = s.offsetTop - 140;
      if (scrollY >= top) current = s.id;
    });
    [...navLinks, ...mobileLinks].forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
    if (navbar) navbar.classList.toggle('scrolled', scrollY > 60);
  }
  window.addEventListener('scroll', onScroll);
  onScroll();

  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
    });
    mobileLinks.forEach(a => a.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('open');
    }));
  }
})();

// === COUNTER ANIMATION ===
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const isFloat = target % 1 !== 0;
        const duration = 1800;
        const start = performance.now();

        function update(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = target * eased;
          el.textContent = (isFloat ? current.toFixed(2) : Math.floor(current)) + suffix;
          if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  counters.forEach(c => obs.observe(c));
})();

// === SKILL ACCORDION ===
(function initSkillAccordion() {
  document.querySelectorAll('.skill-card').forEach(card => {
    const header = card.querySelector('.skill-card-header');
    header.addEventListener('click', () => {
      // close others
      document.querySelectorAll('.skill-card.open').forEach(c => {
        if (c !== card) c.classList.remove('open');
      });
      card.classList.toggle('open');
    });
  });
})();

// === EXPERIENCE ACCORDION ===
(function initExpAccordion() {
  document.querySelectorAll('.exp-card').forEach(card => {
    const header = card.querySelector('.exp-card-header');
    header.addEventListener('click', () => {
      document.querySelectorAll('.exp-card.open').forEach(c => {
        if (c !== card) c.classList.remove('open');
      });
      card.classList.toggle('open');
    });
  });
  // Open first by default
  const first = document.querySelector('.exp-card');
  if (first) first.classList.add('open');
})();

// === CONTACT FORM ===
(function initForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    
    const templateParams = {
      user_name: document.getElementById('form-name').value,
      user_email: document.getElementById('form-email').value,
      domain: document.getElementById('form-domain').value,
      salary: document.getElementById('form-salary').value,
      message: document.getElementById('form-message').value,
    };

    btn.textContent = 'Sending...';
    btn.disabled = true;

    fetch('/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: templateParams.user_name,
        email: templateParams.user_email,
        domain: templateParams.domain,
        salary: templateParams.salary,
        message: templateParams.message,
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.status === 'success') {
        btn.textContent = '✓ Messages Sent!';
        btn.style.background = '#2ecc71';
        setTimeout(() => { btn.textContent = 'Send Message'; btn.style.background = ''; btn.disabled = false; form.reset(); }, 3000);
      } else {
        console.error('Server error:', data.message);
        btn.textContent = 'Failed! Try Again.';
        btn.style.background = '#e74c3c';
        setTimeout(() => { btn.textContent = 'Send Message'; btn.style.background = ''; btn.disabled = false; }, 3000);
      }
    })
    .catch(err => {
      console.error('Network error:', err);
      btn.textContent = 'Network Error.';
      btn.style.background = '#e74c3c';
      setTimeout(() => { btn.textContent = 'Send Message'; btn.style.background = ''; btn.disabled = false; }, 3000);
    });
  });
})();

// === MOUSE PARALLAX ON HERO ===
(function initParallax() {
  const hero = document.querySelector('.hero-content');
  if (!hero) return;
  document.querySelector('.hero').addEventListener('mousemove', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
    const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
    hero.style.transform = `translate(${x * 8}px, ${y * 5}px)`;
  });
  document.querySelector('.hero').addEventListener('mouseleave', () => {
    hero.style.transform = 'translate(0,0)';
    hero.style.transition = 'transform 0.5s ease';
    setTimeout(() => hero.style.transition = '', 500);
  });
})();

// === PROJECT MODALS ===
const projectsData = {
  medcollab: {
    title: "MedCollab — AI-Powered Telemedicine Platform",
    date: "Feb 2026 – Apr 2026",
    desc: "A comprehensive global telemedicine platform integrating an AI Consultation Summary Engine and an AI Doctor Recommendation System, powered by a custom ML ranking model to connect patients with optimal healthcare professionals.",
    features: [
      "AI Consultation Summary Engine leveraging OpenAI API for post-appointment clinical notes.",
      "ML ranking model for matching patients with relevant doctors based on symptoms and history.",
      "Secure FastAPI backend with JWT authentication.",
      "Hybrid database architecture utilizing PostgreSQL (relational data) and MongoDB (medical records)."
    ],
    stack: ["FastAPI", "JWT", "PostgreSQL", "MongoDB", "OpenAI API", "Next.js"],
    link: "https://med-collab.vercel.app/"
  },
  hospai: {
    title: "HOSP-AI COMMAND — Hospital Ops Decision Support",
    date: "Jan 2026 – Present",
    desc: "A decision support system designed for Hospital Management Systems (HMS) integration. Uses RAG architecture to answer complex hospital operational queries and predict ICU loads.",
    features: [
      "RAG-powered contextual search across hospital guidelines and operational protocols using FAISS/Pinecone.",
      "Predictive analytics for ICU load and bed availability forecasting.",
      "Plain-language explanation layer to demystify AI recommendations for hospital staff.",
      "Interactive Streamlit dashboard."
    ],
    stack: ["LangChain", "FAISS/Pinecone", "GPT API", "Streamlit", "Python"]
  },
  tractor: {
    title: "Autonomous Smart Tractor for Precision Agriculture",
    date: "Sep 2024 – Nov 2024",
    desc: "An AI-powered agricultural system integrating deep learning models on IoT devices to enable autonomous tractor navigation and precision farming.",
    features: [
      "ResNet-50 based crop disease detection model achieving 96.66% accuracy.",
      "YOLOv8 obstacle detection model trained on a 6-class custom dataset for safe navigation.",
      "LiDAR integration for mapping and path planning.",
      "Django-based monitoring dashboard featuring a crop recommendation engine based on soil, fertilizer, and climate data."
    ],
    stack: ["Python", "CNN", "LiDAR", "PyTorch", "YOLOv8"]
  },
  tatr: {
    title: "Table Detection Using TATR Model",
    date: "Apr 2024 – May 2024",
    desc: "An automated document intelligence pipeline that extracts tabular data from unstructured PDFs.",
    features: [
      "Fine-tuned the TATR (Table Transformer) model on custom annotated data.",
      "Processed dataset of complex document structures using Roboflow.",
      "Automated pipeline exporting detected tables directly into structured Excel formats.",
      "Significantly enhanced data processing efficiency for client reporting."
    ],
    stack: ["Python", "TATR", "Roboflow"]
  },
  address: {
    title: "Address Parsing Using Falcon",
    date: "Dec 2023 – Jan 2024",
    desc: "An advanced NLP engine for standardizing and completing partial addresses using the Falcon LLM.",
    features: [
      "Fine-tuned Falcon LLM specifically for parsing incomplete or noisy address strings.",
      "Automatically infers and generates missing address components (city, state, country).",
      "Improved address standardization, crucial for logistics and location-based services.",
      "Outperformed traditional rule-based and earlier ML approaches."
    ],
    stack: ["Python", "Falcon LLM", "NLP"]
  },
  alumni: {
    title: "Alumni Dashboard",
    date: "Nov 2023 – Dec 2023",
    desc: "A comprehensive business intelligence dashboard providing deep insights into alumni metrics.",
    features: [
      "Interactive Power BI dashboard tracking educational and career journeys of alumni.",
      "Demographic and diversity analysis visualizations.",
      "Data integration from multiple institutional databases.",
      "Actionable insights for alumni relations and outreach programs."
    ],
    stack: ["Power BI"]
  },
  parkwhiz: {
    title: "ParkWhiz — A Parking Solution",
    date: "Mar 2023 – Apr 2023",
    desc: "A smart parking management system that provides real-time occupancy updates using IoT and web technologies.",
    features: [
      "IoT sensor integration for detecting vehicle presence in parking spots.",
      "Real-time data synchronization using Firebase Realtime Database.",
      "Classification algorithm to determine if a space is empty or occupied.",
      "Responsive web interface for users to find available parking spots."
    ],
    stack: ["HTML", "CSS", "JavaScript", "Firebase"]
  }
};

(function initModals() {
  const overlay = document.getElementById('project-modal');
  const body = document.getElementById('modal-content-body');
  const closeBtn = document.querySelector('.modal-close');

  if (!overlay || !body) return;

  function openModal(projectKey) {
    const data = projectsData[projectKey];
    if (!data) return;

    let featuresHtml = data.features.map(f => `<li>${f}</li>`).join('');
    let stackHtml = data.stack.map(s => `<span class="skill-tag" style="margin-right:0.5rem; margin-bottom:0.5rem; display:inline-block; border: 1px solid rgba(212,175,55,0.2); border-radius: 50px; padding: 0.4rem 1rem; color: var(--text-secondary); background: var(--bg-primary);">${s}</span>`).join('');
    let linkHtml = data.link ? `<a href="${data.link}" target="_blank" class="btn-gold" style="display:inline-block; margin-top: 1rem;">View Live Project →</a>` : '';

    body.innerHTML = `
      <h2>${data.title}</h2>
      <div class="modal-date">${data.date}</div>
      <p class="modal-desc">${data.desc}</p>
      <div class="modal-features">
        <h4>Key Features & Achievements</h4>
        <ul>${featuresHtml}</ul>
      </div>
      <div class="project-stack" style="margin-bottom: 1.5rem;">
        ${stackHtml}
      </div>
      ${linkHtml}
    `;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => {
      const key = card.dataset.project;
      if (key) openModal(key);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
})();

// === MOUSE TRAIL EFFECT ===
(function initMouseTrail() {
  const isMobile = window.innerWidth <= 768;
  if (isMobile) return; // Disable on mobile for better performance

  const dots = [];
  const trailCount = 15;
  let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  // Create dots
  for (let i = 0; i < trailCount; i++) {
    const el = document.createElement('div');
    el.className = 'mouse-trail';
    document.body.appendChild(el);
    dots.push({ el, x: mouse.x, y: mouse.y });
  }

  // Track mouse
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Animate dots
  function animate() {
    let x = mouse.x;
    let y = mouse.y;

    dots.forEach((dot, index) => {
      // Ease towards target
      dot.x += (x - dot.x) * 0.35;
      dot.y += (y - dot.y) * 0.35;
      
      dot.el.style.left = dot.x + 'px';
      dot.el.style.top = dot.y + 'px';
      
      const scale = (trailCount - index) / trailCount;
      dot.el.style.transform = `translate(-50%, -50%) scale(${scale})`;
      dot.el.style.opacity = scale;

      // The next dot follows the current dot's position
      x = dot.x;
      y = dot.y;
    });

    requestAnimationFrame(animate);
  }

  animate();
})();
