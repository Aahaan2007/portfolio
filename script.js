// Mobile nav toggle
const menuToggle = document.getElementById('menuToggle');
const mobileNav = document.getElementById('mobileNav');
const siteNav = document.getElementById('siteNav');

const updateNav = () => {
    siteNav.classList.toggle('scrolled', window.scrollY > 40);
};

updateNav();
window.addEventListener('scroll', updateNav, { passive: true });

// Hero counter: "01 / NN", where NN counts the hero plus every numbered section.
// Section numbers themselves come from a CSS counter, so adding a section
// (e.g. testimonials) renumbers everything automatically.
const heroIndex = document.querySelector('.hero-index');
if (heroIndex) {
    const total = document.querySelectorAll('.section').length + 1;
    heroIndex.textContent = `01 / ${String(total).padStart(2, '0')}`;
}

const revealGroups = [
    '.hero-top',
    '.hero-name',
    '.hero-bottom',
    '.section-marker',
    '.about-body',
    '.project-list',
    '.project-head',
    '.project-media',
    '.project-text',
    '.skills-body',
    '.contact-heading',
    '.contact-email',
    '.footer'
];

const revealItems = document.querySelectorAll(revealGroups.join(', '));
const revealChildren = document.querySelectorAll('.skill-col, .contact-link');

revealItems.forEach((element) => element.classList.add('reveal'));
revealChildren.forEach((element, index) => {
    element.classList.add('reveal');
    element.style.setProperty('--reveal-delay', `${(index % 4) * 0.08}s`);
});

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
} else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
}

// Project videos: show a static poster, load the Loom player only on click.
// Without JS the poster is a plain link to the video on Loom.
const LOOM_PARAMS = 'autoplay=1&hide_owner=true&hide_share=true&hide_title=true&hideEmbedTopBar=true';

document.querySelectorAll('.video-wrap[data-loom-id]').forEach((wrap) => {
    const poster = wrap.querySelector('.video-poster');
    if (!poster) return;

    poster.addEventListener('click', (e) => {
        // Let cmd/ctrl/shift-click open Loom in a new tab as usual
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();

        const iframe = document.createElement('iframe');
        iframe.src = `https://www.loom.com/embed/${wrap.dataset.loomId}?${LOOM_PARAMS}`;
        iframe.title = (poster.getAttribute('aria-label') || 'Project demo video').replace(/^Play (the )?/i, '');
        iframe.allow = 'autoplay; fullscreen';
        iframe.allowFullscreen = true;

        poster.replaceWith(iframe);
        iframe.focus();
    });
});

menuToggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    siteNav.classList.toggle('menu-open', isOpen);
    menuToggle.setAttribute('aria-expanded', isOpen);
    mobileNav.setAttribute('aria-hidden', !isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close mobile nav on link click
mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        siteNav.classList.remove('menu-open');
        menuToggle.setAttribute('aria-expanded', false);
        mobileNav.setAttribute('aria-hidden', true);
        document.body.style.overflow = '';
    });
});

// Close on Escape
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        mobileNav.classList.remove('open');
        siteNav.classList.remove('menu-open');
        menuToggle.setAttribute('aria-expanded', false);
        mobileNav.setAttribute('aria-hidden', true);
        document.body.style.overflow = '';
        menuToggle.focus();
    }
});
