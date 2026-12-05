(() => {
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('progressBar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navItems = [...document.querySelectorAll('.nav-link')];
  const sections = [...document.querySelectorAll('main section[id]')];

  // Header treatment and reading progress.
  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${progress}%`;
    header.classList.toggle('scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // Accessible mobile navigation.
  const closeMenu = () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  };
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  navItems.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });

  // Reveal content as it enters the viewport.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  // Keep the active navigation item in sync with the visible section.
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navItems.forEach(link => {
            const active = link.getAttribute('href') === `#${entry.target.id}`;
            link.classList.toggle('active', active);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Subtle magnetic movement for the main CTA on pointer devices.
  const magneticButtons = document.querySelectorAll('.magnetic');
  if (window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    magneticButtons.forEach(button => {
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.08;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.12;
        button.style.transform = `translate(${x}px, ${y}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }

  // Front-end inquiry helper: validate, then open a pre-filled email draft.
  // Replace the email address below with the agency's real inbox.
  const contactForm = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  const businessEmail = 'hello@eagletechnologies.in';

  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const service = String(data.get('service') || '').trim();
    const message = String(data.get('message') || '').trim();
    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !email || !service || !message) {
      showFeedback('Please complete your name, email, service and project details.', 'error');
      return;
    }
    if (!emailIsValid) {
      showFeedback('Please enter a valid email address.', 'error');
      return;
    }
    if (message.length < 20) {
      showFeedback('Please add a little more detail (at least 20 characters).', 'error');
      return;
    }

    const subject = encodeURIComponent(`Project inquiry: ${service}`);
    const body = encodeURIComponent(
      `Hello Eagle Technologies,\n\nI'd like to discuss a project.\n\nName: ${name}\nEmail: ${email}\nPhone: ${data.get('phone') || 'Not provided'}\nCompany: ${data.get('company') || 'Not provided'}\nService: ${service}\n\nProject details:\n${message}\n\nThank you,\n${name}`
    );
    showFeedback('Your email app should open with the inquiry details. Review and send it from there.', 'success');
    window.location.href = `mailto:${businessEmail}?subject=${subject}&body=${body}`;
  });

  function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = `form-feedback ${type}`;
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
