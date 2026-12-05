$(function () {
  const $header = $('.header');
  const $menu = $('#primary-menu');
  const $menuToggle = $('.nav__toggle');
  const $links = $menu.find('a');
  const sections = $links.get().map(link => document.getElementById(link.hash.slice(1)));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let anchoredSection;

  $menu.hide();
  $header.addClass('header--interactive');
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

  $('.back-to-top').on('click', event => {
    event.preventDefault();
    anchoredSection = null;
    $(document.scrollingElement).stop(true).animate({ scrollTop: 0 }, motion.matches ? 0 : 400, () => {
      history.replaceState(null, '', '#about');
      markAnchor('#about');
      $('#about-title')[0].focus({ preventScroll: true });
    });
  });
});
