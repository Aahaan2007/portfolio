// Mobile nav toggle
const menuToggle = document.getElementById('menuToggle');
const mobileNav = document.getElementById('mobileNav');
const siteNav = document.getElementById('siteNav');

const navProgress = document.getElementById('navProgress');

const updateNav = () => {
    siteNav.classList.toggle('scrolled', window.scrollY > 40);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    navProgress.style.setProperty('--progress', max > 0 ? Math.min(window.scrollY / max, 1) : 0);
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

// Scroll reveals: each element rises in when it enters the screen. Siblings
// (rows, blocks, columns, links) cascade with a short delay. The nav and hero
// animate on load in CSS, so they are not listed here.
const revealSelectors = [
    '.section-marker',
    '.about-lead',
    '.about-body > p',
    '.project-list > li',
    '.project-head',
    '.video-wrap',
    '.flow-step',
    '.project-subtitle',
    '.detail-block',
    '.skill-col',
    '.contact-heading',
    '.contact-email-row',
    '.contact-link',
    '.footer > *'
];

const siblingCount = new Map();
document.querySelectorAll(revealSelectors.join(', ')).forEach((element) => {
    const parent = element.parentElement;
    const index = siblingCount.get(parent) || 0;
    siblingCount.set(parent, index + 1);
    element.classList.add('reveal');
    element.style.setProperty('--reveal-delay', `${Math.min(index, 6) * 0.08}s`);
    // Once played, drop the classes so the element's own hover transitions apply again
    element.addEventListener('animationend', (e) => {
        if (e.target !== element || e.animationName !== 'rise') return;
        element.classList.remove('reveal', 'is-visible');
        element.style.removeProperty('--reveal-delay');
    });
});

// Section photo backgrounds: load each image as its section nears the screen,
// then fade it in (CSS) once it has arrived.
const loadSectionBg = (section) => {
    const img = new Image();
    img.onload = () => {
        section.style.setProperty('--section-bg', `url("${section.dataset.bg}")`);
        section.classList.add('bg-ready');
    };
    img.src = section.dataset.bg;
};

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

    const bgObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            loadSectionBg(entry.target);
            observer.unobserve(entry.target);
        });
    }, { rootMargin: '600px 0px' });
    document.querySelectorAll('[data-bg]').forEach((section) => bgObserver.observe(section));
} else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.remove('reveal'));
    document.querySelectorAll('[data-bg]').forEach(loadSectionBg);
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

        wrap.poster = poster; // kept so the video can be stopped when another project opens
        poster.replaceWith(iframe);
        iframe.focus();
    });
});

// Project index: open one project at a time below the list. With 2+ projects, only the
// clicked one is shown, so adding projects never makes the page longer. #project-id links work.
const workSection = document.getElementById('work');
const projects = [...document.querySelectorAll('.project')];
const projectRows = [...document.querySelectorAll('.project-row')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const stopVideo = (project) => {
    project.querySelectorAll('.video-wrap').forEach((wrap) => {
        const iframe = wrap.querySelector('iframe');
        if (iframe && wrap.poster) iframe.replaceWith(wrap.poster);
    });
};

const openProject = (id, scroll) => {
    const target = projects.find((project) => project.id === id);
    if (!target) return false;
    projects.forEach((project) => {
        if (project !== target && project.classList.contains('is-open')) stopVideo(project);
        project.classList.toggle('is-open', project === target);
    });
    projectRows.forEach((row) => {
        const active = row.getAttribute('href') === `#${id}`;
        row.classList.toggle('is-active', active);
        row.setAttribute('aria-expanded', active);
    });
    if (scroll) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    return true;
};

if (workSection && projects.length > 1) {
    workSection.classList.add('has-tabs');
    projectRows.forEach((row) => {
        const id = row.getAttribute('href').slice(1);
        row.setAttribute('aria-controls', id);
        row.addEventListener('click', (e) => {
            e.preventDefault();
            openProject(id, true);
            history.replaceState(null, '', `#${id}`);
        });
    });
    // A shared link like /#rfq-intake opens that project; otherwise the first one is open.
    if (!openProject(location.hash.slice(1), true)) openProject(projects[0].id, false);
}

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

// Nav: mark the link for the section currently in view
const navLinkFor = new Map([...document.querySelectorAll('.nav-links a')].map((a) => [a.getAttribute('href').slice(1), a]));
if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const link = navLinkFor.get(entry.target.id);
            if (!link) return;
            if (entry.isIntersecting) navLinkFor.forEach((a) => a.classList.toggle('is-current', a === link));
            else link.classList.remove('is-current');
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.section[id]').forEach((section) => sectionObserver.observe(section));
}

// Contact: copy the email address
document.querySelectorAll('.copy-email').forEach((button) => {
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(button.dataset.email);
            button.textContent = 'Copied';
            button.classList.add('is-copied');
            setTimeout(() => { button.textContent = 'Copy'; button.classList.remove('is-copied'); }, 1800);
        } catch {
            window.location.href = `mailto:${button.dataset.email}`;
        }
    });
});
