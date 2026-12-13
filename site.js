'use strict';

const byId = id => document.getElementById(id);
const config = window.SIMBICULT;

const scrollHeadings = document.querySelectorAll('[data-reveal-heading]');
if (scrollHeadings.length && 'IntersectionObserver' in window) {
  const headingObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('heading-awaiting');
      headingObserver.unobserve(target);
    }
  }, { rootMargin: '0px 0px -8%' });

  for (const heading of scrollHeadings) {
    heading.classList.add('heading-awaiting');
    headingObserver.observe(heading);
  }
}

const testimonialTrack = byId('testimonial-track');
if (testimonialTrack) {
  const controls = byId('testimonial-controls');
  const position = byId('testimonial-position');
  const carousel = testimonialTrack.parentElement;
  const slides = [...testimonialTrack.children];
  const last = slides.length - 1;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canHover = window.matchMedia('(hover: hover)');
  function copySlide(slide) {
    const copy = slide.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    return copy;
  }
  const before = copySlide(slides[last]);
  const after = copySlide(slides[0]);
  testimonialTrack.prepend(before);
  testimonialTrack.append(after, copySlide(slides[1]));
  let current = 0;
  let featured;
  let manual = false;

  function centerOffset(slide) {
    return slide.offsetLeft - (testimonialTrack.clientWidth - slide.offsetWidth) / 2;
  }

  function showSlide(slide, behavior = 'auto') {
    testimonialTrack.scrollTo({ left: centerOffset(slide), behavior });
  }

  function stepSlide(step) {
    const index = current + step;
    showSlide(index < 0 ? before : slides[index] ?? after);
  }

  function syncTestimonials() {
    if (!testimonialTrack.clientWidth) return;
    const left = testimonialTrack.scrollLeft;
    if (left <= centerOffset(before) + 2) showSlide(slides[last], 'instant');
    if (left >= centerOffset(after) - 2) showSlide(slides[0], 'instant');
    const distance = (centerOffset(slides[last]) - centerOffset(slides[0])) / last;
    const index = Math.round((testimonialTrack.scrollLeft - centerOffset(slides[0])) / distance);
    current = Math.max(0, Math.min(index, last));
    if (featured !== slides[current]) {
      featured?.classList.remove('is-current');
      featured = slides[current];
      featured.classList.add('is-current');
    }
    const label = `${current + 1} de ${slides.length}`;
    if (position.textContent !== label) position.textContent = label;
  }

  function syncAnnouncements() {
    position.setAttribute('aria-live', manual || motion.matches ? 'polite' : 'off');
  }

  function stopAutomaticSlides() {
    manual = true;
    syncAnnouncements();
  }

  controls.addEventListener('click', event => {
    const button = event.target.closest('[data-testimonial-step]');
    if (button) stepSlide(Number(button.dataset.testimonialStep));
  });
  carousel.addEventListener('focusin', stopAutomaticSlides);
  carousel.addEventListener('pointerdown', stopAutomaticSlides);
  motion.addEventListener('change', syncAnnouncements);
  showSlide(slides[0], 'instant');
  testimonialTrack.addEventListener('scroll', syncTestimonials, { passive: true });
  window.addEventListener('resize', syncTestimonials);
  syncAnnouncements();
  syncTestimonials();
  testimonialTrack.classList.add('is-enhanced');
  controls.hidden = false;
  window.setInterval(() => {
    if (manual || motion.matches || document.hidden || (canHover.matches && carousel.matches(':hover'))) return;
    const { top, bottom } = testimonialTrack.getBoundingClientRect();
    if (bottom > 0 && top < window.innerHeight) stepSlide(1);
  }, 4000);
}

async function requestSimbicult(path, data) {
  const options = data === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  };
  const response = await fetch('/api/' + path, { ...options, cache: 'no-store' });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('O serviço do Simbicult está indisponível.');
  }
  const result = await response.json();
  if (response.ok) return result;
  throw Object.assign(new Error(result.error || 'Não foi possível concluir. Tente novamente.'), { status: response.status });
}

const indexGrid = document.querySelector('.index-grid');
if (indexGrid) {
  function revealDetails(hash) {
    const details = byId(hash.slice(1));
    if (details?.matches('details.index-card, .faq details')) details.open = true;
  }
  revealDetails(location.hash);
  window.addEventListener('hashchange', () => revealDetails(location.hash));
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (link) revealDetails(link.hash);
  });
}
const manifestoPieces = byId('manifesto-pieces');
if (manifestoPieces) {
  const pieces = [...manifestoPieces.querySelectorAll('.manifesto-piece')];
  const root = document.documentElement;
  const clamp = (value, limit) => Math.max(0, Math.min(value, limit));
  let drag = null;
  let dragFrame = 0;

  function placePiece(piece, left, top) {
    piece.style.left = clamp(left, root.clientWidth - piece.offsetWidth) + 'px';
    piece.style.top = clamp(top, root.scrollHeight - piece.offsetHeight) + 'px';
  }

  function liftPiece(piece, bounds) {
    if (piece.classList.contains('is-placed')) return;
    piece.classList.add('is-placed');
    document.body.append(piece);
    placePiece(piece, bounds.left + window.scrollX, bounds.top + window.scrollY);
  }

  function scheduleDrag() {
    if (drag && !dragFrame) dragFrame = requestAnimationFrame(updateDrag);
  }

  function updateDrag() {
    dragFrame = 0;
    if (!drag) return;
    const previousScroll = window.scrollY;
    const edge = Math.min(72, window.innerHeight / 4);
    const scrollAmount = drag.y < edge
      ? -Math.min(18, (edge - drag.y) * .28)
      : Math.min(18, Math.max(0, (drag.y - window.innerHeight + edge) * .28));
    if (scrollAmount) window.scrollBy({ top: scrollAmount, behavior: 'instant' });
    placePiece(drag.piece, drag.x + window.scrollX - drag.offsetX, drag.y + window.scrollY - drag.offsetY);
    if (window.scrollY !== previousScroll) scheduleDrag();
  }

  function endDrag() {
    if (!drag) return;
    drag.piece.classList.remove('is-dragging');
    drag = null;
  }

  const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  for (const piece of pieces) {
    piece.disabled = false;
    piece.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      const bounds = piece.getBoundingClientRect();
      event.preventDefault();
      liftPiece(piece, bounds);
      piece.classList.add('is-pointer-focused');
      piece.focus({ preventScroll: true });
      piece.classList.add('is-dragging');
      piece.setPointerCapture(event.pointerId);
      drag = {
        piece, id: event.pointerId, x: event.clientX, y: event.clientY,
        offsetX: event.clientX - bounds.left, offsetY: event.clientY - bounds.top
      };
    });
    piece.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      scheduleDrag();
    });
    piece.addEventListener('pointerup', event => {
      if (drag?.id !== event.pointerId) return;
      placePiece(piece, event.clientX + window.scrollX - drag.offsetX, event.clientY + window.scrollY - drag.offsetY);
      endDrag();
    });
    for (const eventName of ['pointercancel', 'lostpointercapture']) {
      piece.addEventListener(eventName, event => { if (drag?.id === event.pointerId) endDrag(); });
    }
    piece.addEventListener('blur', () => piece.classList.remove('is-pointer-focused'));
    piece.addEventListener('keydown', event => {
      piece.classList.remove('is-pointer-focused');
      if (event.key === 'Escape' && piece.classList.contains('is-placed')) {
        event.preventDefault();
        if (drag?.piece === piece) endDrag();
        piece.classList.remove('is-placed');
        piece.style.left = '';
        piece.style.top = '';
        manifestoPieces.append(piece);
        piece.focus();
        return;
      }
      const direction = steps[event.key];
      if (!direction || drag) return;
      event.preventDefault();
      const bounds = piece.getBoundingClientRect();
      const step = event.shiftKey ? 36 : 12;
      liftPiece(piece, bounds);
      placePiece(piece, bounds.left + window.scrollX + direction[0] * step, bounds.top + window.scrollY + direction[1] * step);
      piece.focus({ preventScroll: true });
      piece.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' });
    });
  }
  window.addEventListener('scroll', scheduleDrag, { passive: true });
  window.addEventListener('resize', () => {
    for (const piece of pieces) {
      if (piece.classList.contains('is-placed')) placePiece(piece, parseFloat(piece.style.left), parseFloat(piece.style.top));
    }
  });
}

const homeNewsletter = byId('home-newsletter');
if (homeNewsletter && location.protocol !== 'file:') {
  requestSimbicult('session').then(() => {
    homeNewsletter.hidden = false;
    byId('newsletter-offline').hidden = true;
  }).catch(() => {
    byId('newsletter-offline').textContent = 'As inscrições para a newsletter ainda não estão abertas.';
  });
  homeNewsletter.addEventListener('submit', async event => {
    event.preventDefault();
    const button = homeNewsletter.querySelector('button');
    const status = byId('newsletter-status');
    button.disabled = true;
    status.textContent = 'Registrando seu e-mail…';
    try {
      await requestSimbicult('newsletter', { email: byId('newsletter-email').value });
      homeNewsletter.reset();
      status.textContent = 'E-mail registrado nesta prévia. O envio das edições ainda não está ativo.';
    } catch (error) {
      status.textContent = error.status ? error.message : 'Não conseguimos registrar seu e-mail. Tente novamente.';
    } finally {
      button.disabled = false;
    }
  });
}

const profileToggles = document.querySelectorAll('.team-profile-toggle');
for (const toggle of profileToggles) {
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'false';
    for (const profileToggle of profileToggles) {
      profileToggle.setAttribute('aria-expanded', String(expanded && profileToggle === toggle));
    }
  });
}

const menuToggle = document.querySelector('.menu-toggle');
const menu = byId('menu-principal');
if (menuToggle && menu) {
  const setMenuOpen = open => menuToggle.setAttribute('aria-expanded', String(open));
  const menuIsOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.hidden = false;
  menuToggle.addEventListener('click', () => setMenuOpen(!menuIsOpen()));
  menu.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || !menuIsOpen()) return;
    setMenuOpen(false);
    if (link.hash && link.pathname === location.pathname) {
      const target = byId(decodeURIComponent(link.hash.slice(1)));
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    }
  });
  menuToggle.closest('.header').addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menuIsOpen()) return;
    setMenuOpen(false);
    menuToggle.focus();
  });
}

function httpsURL(raw, host) {
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' && !url.username && !url.password && (!host || url.hostname === host)) {
      return url.href;
    }
  } catch {
    return '';
  }
  return '';
}

const invite = httpsURL(config.groupInviteUrl, 'chat.whatsapp.com');
const subscription = httpsURL(config.subscriptionUrl);
const catarse = httpsURL(config.catarseUrl, 'www.catarse.me') || httpsURL(config.catarseUrl, 'catarse.me');
const email = String(config.contactEmail || '').trim();
const contactURL = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email) ? 'mailto:' + email : '';

function activateLinks(name, url) {
  if (!url) return;
  for (const link of document.querySelectorAll('[data-link="' + name + '"]')) {
    link.href = url;
    link.hidden = false;
  }
  for (const note of document.querySelectorAll('[data-pending="' + name + '"]')) {
    note.hidden = true;
  }
}

activateLinks('club', invite);
activateLinks('subscription', subscription);
activateLinks('catarse', catarse);
activateLinks('email', contactURL);

const newsletter = byId('newsletter-modal');
const settings = config.newsletterForm || {};
const newsletterAction = httpsURL(settings.action);
if (newsletter && newsletterAction && settings.nameField && settings.emailField) {
  const form = byId('newsletter-form');
  form.action = newsletterAction;
  byId('news-name').name = settings.nameField;
  byId('news-email').name = settings.emailField;
  byId('consent').name = settings.consentField || 'newsletter_consent';
  byId('consent').value = 'yes';
  byId('news-submit').disabled = false;
  byId('news-status').hidden = true;
  byId('contact-news').hidden = false;

  document.querySelector('[data-news]').addEventListener('click', () => newsletter.showModal());
  newsletter.querySelector('[data-close]').addEventListener('click', () => newsletter.close());
}

const contactEmail = byId('contact-email');
if (contactEmail && contactURL) {
  contactEmail.href = contactURL;
  contactEmail.hidden = false;
}
const contactGroup = byId('contact-group');
if (contactGroup && invite) {
  contactGroup.href = invite;
  contactGroup.hidden = false;
}

const pixDetails = byId('pix-details');
const pix = config.pix || {};
const pixCode = String(pix.code || '').trim();
const recipient = String(pix.recipient || '').trim();
if (pixDetails && pixCode && recipient) {
  const code = byId('pix-code');
  const status = byId('pix-status');
  code.value = pixCode;
  byId('pix-recipient').textContent = 'Recebedor: ' + recipient;
  pixDetails.hidden = false;
  document.querySelector('[data-pending="pix"]').hidden = true;

  const qrPath = String(pix.qrPath || '');
  if (/^assets\/[\w-]+\.(png|webp|jpe?g)$/i.test(qrPath)) {
    const qr = byId('pix-qr');
    qr.addEventListener('load', () => { qr.hidden = false; }, { once: true });
    qr.src = qrPath;
  }

  byId('copy-pix').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pixCode);
      status.textContent = 'Código Pix copiado.';
    } catch {
      code.focus();
      code.select();
      status.textContent = 'Código selecionado. Use a opção Copiar do seu aparelho.';
    }
  });
}
