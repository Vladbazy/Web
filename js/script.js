$(function () {
  initializeTheme();

  const $header = $('[data-header]');
  const $menu = $('[data-menu]');
  const $menuToggle = $('[data-menu-toggle]');
  const $links = $menu.find('[data-menu-link]');
  const sections = $links.get().map(link => document.getElementById(link.hash.slice(1)));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let anchoredSection;

  $menu.hide();
  $header.addClass('header--interactive');
  $('[data-navigation]').addClass('nav--dropdown');
  $menuToggle.prop('hidden', false);

  function toggleMenu() {
    const open = $menuToggle.attr('aria-expanded') === 'true';
    $menu.stop(true, true).slideToggle(motion.matches ? 0 : 180);
    $menuToggle.attr('aria-expanded', String(!open));
  }

  function closeMenu() {
    if ($menuToggle.attr('aria-expanded') === 'true') {
      toggleMenu();
      $menuToggle[0].focus({ preventScroll: true });
    }
  }

  function markActive(section) {
    $links.removeAttr('aria-current').filter((_, link) => link.hash === '#' + section.id)
      .attr('aria-current', 'location');
  }

  function updateActiveSection() {
    const scrollTop = window.scrollY;
    const activationLine = $header.outerHeight() + Math.min(window.innerHeight * .2, 180);
    const atBottom = scrollTop > 0 && Math.ceil(scrollTop + window.innerHeight) >= document.documentElement.scrollHeight;
    const visibleSection = sections.findLast(section => section.getBoundingClientRect().top <= activationLine);

    if (anchoredSection?.scrollTop === scrollTop) {
      markActive(anchoredSection.section);
      return;
    }

    anchoredSection = null;
    const section = atBottom ? sections.at(-1) : visibleSection;
    markActive(scrollTop > 0 && section ? section : sections[0]);
  }

  function markAnchor(hash) {
    const section = sections.find(candidate => '#' + candidate.id === hash);
    if (section) {
      anchoredSection = { section, scrollTop: window.scrollY };
      markActive(section);
    }
  }

  function updateHeaderOffset() {
    document.documentElement.style.setProperty('--anchor-offset', `${$header.outerHeight() + 12}px`);
    updateActiveSection();
  }

  $menuToggle.on('click', toggleMenu);
  $links.on('click', function () {
    closeMenu();
    requestAnimationFrame(() => markAnchor(this.hash));
  });
  $header.on('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  $(window).on('scroll', updateActiveSection).on('hashchange', () => markAnchor(location.hash));
  new ResizeObserver(updateHeaderOffset).observe($header[0]);
  updateHeaderOffset();
  markAnchor(location.hash);

  $('[data-back-to-top]').prop('hidden', false).on('click', () => {
    anchoredSection = null;
    $(document.scrollingElement).stop(true).animate({ scrollTop: 0 }, motion.matches ? 0 : 400, () => {
      history.replaceState(null, '', '#about');
      markAnchor('#about');
      $('[data-about-title]')[0].focus({ preventScroll: true });
    });
  });

  const initialHash = location.hash;
  let userInteracted = false;
  $(window).one('wheel.portfolio touchmove.portfolio pointerdown.portfolio keydown.portfolio', () => {
    userInteracted = true;
  });

  loadPortfolio().always(() => {
    $(window).off('.portfolio');
    const section = anchoredSection?.section || (!userInteracted && sections.find(section => '#' + section.id === initialHash));
    if (section) {
      section.scrollIntoView();
      markAnchor('#' + section.id);
    }
    updateActiveSection();
  });
  initializeSkillsCarousel();
  initializeFeedback();
});

function initializeTheme() {
  const $root = $(document.documentElement);
  const $toggle = $('[data-theme-toggle]');
  const storageKey = 'vladbazy-web-theme';
  let theme = 'light';

  try {
    if (localStorage.getItem(storageKey) === 'dark') theme = 'dark';
  } catch {
    // Use the light theme when storage is unavailable.
  }

  function applyTheme() {
    $root.attr('data-theme', theme);
    $toggle.attr('aria-pressed', String(theme === 'dark'));
  }

  applyTheme();
  $toggle.prop('hidden', false).on('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();

    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // The current page can still change theme without storage.
    }
  });
}

function loadPortfolio() {
  const $grid = $('[data-portfolio-grid]');
  const $status = $('[data-portfolio-status]').text('Загружаем проекты…');
  const showError = () => $status.text('Не удалось загрузить проекты. Обновите страницу, чтобы попробовать снова.');

  return $.getJSON('data/portfolio.json').done(projects => {
    if (!Array.isArray(projects) || projects.length === 0) {
      showError();
      return;
    }

    const cards = projects.map(project => {
      const $image = $('<img>', { class: 'project-card__image', src: project.image, alt: project.alt });
      const $content = $('<div>', { class: 'project-card__content' }).append(
        $('<h3>', { class: 'project-card__title', text: project.title }),
        $('<p>', { class: 'project-card__description', text: project.description })
      );

      return $('<article>', { class: 'project-card' })
        .toggleClass('project-card--featured', project.featured === true)
        .append($image, $content);
    });

    $grid.append(cards);
    $status.empty();
  }).fail(showError);
}

function initializeSkillsCarousel() {
  const $list = $('[data-skills-list]');
  const $skills = $list.children();
  const $controls = $('[data-skills-controls]');
  const $pause = $controls.find('[data-skills-pause]');
  let index = 0;
  let timer;
  let paused = false;

  function showSkill(step) {
    index = (index + step + $skills.length) % $skills.length;
    $skills.prop('hidden', true).eq(index).prop('hidden', false);
  }

  function scheduleRotation() {
    clearInterval(timer);
    if (!paused) timer = setInterval(() => showSkill(1), 4000);
  }

  $controls.prop('hidden', false);
  $controls.on('click', '[data-skill-step]', function () {
    showSkill(Number(this.dataset.skillStep));
    scheduleRotation();
  });
  $pause.on('click', () => {
    paused = !paused;
    $pause.text(paused ? 'Продолжить' : 'Пауза');
    $list.attr('aria-live', paused ? 'polite' : 'off');
    scheduleRotation();
  });

  showSkill(0);
  scheduleRotation();
}

function initializeFeedback() {
  const $dialog = $('[data-feedback-dialog]');
  const dialog = $dialog[0];
  const $form = $dialog.find('[data-feedback-form]');
  const $submit = $form.find('[type="submit"]');
  const $status = $form.find('[data-feedback-status]');
  const requiredMessages = {
    'feedback-name': 'Введите имя.',
    'feedback-email': 'Введите email.',
    'feedback-message': 'Введите сообщение.'
  };

  function validateField(field) {
    const value = field.value.trim();
    let message = '';

    if (!value) {
      message = requiredMessages[field.id];
    } else if (field.type === 'email' && (field.validity.typeMismatch || !/@[^@]+\.[^@]+$/.test(value))) {
      message = 'Введите email в формате name@example.com.';
    }

    $('#' + field.id + '-error').text(message);
    $(field).attr('aria-invalid', String(Boolean(message)));
    return !message;
  }

  function setStatus(message, error = false) {
    $status.text(message).attr('data-state', error ? 'error' : null);
  }

  $('[data-feedback-open]').prop('hidden', false).on('click', () => dialog.showModal());
  $dialog.find('[data-feedback-close]').on('click', () => dialog.close());
  $dialog.on('click', event => {
    if (event.target === dialog) dialog.close();
  });
  $form.on('input', '[required][aria-invalid="true"]', function () {
    validateField(this);
  });

  $form.on('submit', event => {
    event.preventDefault();
    if ($submit.prop('disabled')) return;

    const fields = $form.find('[required]').get();
    const firstInvalid = fields.filter(field => !validateField(field))[0];
    if (firstInvalid) {
      setStatus('');
      firstInvalid.focus();
      return;
    }

    setStatus('Отправка…');
    $submit.prop('disabled', true).text('Отправка…');

    $.ajax({ url: 'data/feedback.json', method: 'GET', dataType: 'json', timeout: 10000 })
      .done(response => {
        if (response?.success === true) {
          $form[0].reset();
          fields.forEach(field => field.removeAttribute('aria-invalid'));
          setStatus(response.message || 'Тестовая отправка выполнена.');
        } else {
          setStatus('Тестовый сервер вернул ошибку. Попробуйте снова.', true);
        }
      })
      .fail(() => setStatus('Не удалось выполнить тестовую отправку. Попробуйте снова.', true))
      .always(() => $submit.prop('disabled', false).text('Отправить'));
  });
}
