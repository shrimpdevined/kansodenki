/* ===================================================
   KANSO DENKI — Site behaviour

   All content lives in index.html, so nothing here is
   required to fetch fragments over the network. The page
   is routed with the URL hash (#home, #products, ...).
   =================================================== */
(function () {
    'use strict';

    // Derived from the generated page sections so build.py stays the single
    // source of truth for which pages exist.
    const PAGES = Array.from(
        document.querySelectorAll('.page-content'),
        section => section.dataset.page
    );
    const MOBILE_QUERY = window.matchMedia('(max-width: 900px)');
    const prefersReducedMotion = typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : { matches: false };

    const layout = document.querySelector('.site-layout');
    const nav = document.querySelector('.nav-wrapper');
    const menuButton = document.getElementById('menu-toggle');

    /* --- Mobile menu --- */
    function setMenuOpen(open) {
        if (!nav || !menuButton) return;
        nav.classList.toggle('menu-open', open);
        layout?.classList.toggle('menu-open', open);
        menuButton.setAttribute('aria-expanded', String(open));
    }

    function initMobileMenu() {
        if (!nav || !menuButton) return;

        menuButton.addEventListener('click', (event) => {
            if (!MOBILE_QUERY.matches) return;
            event.preventDefault();
            setMenuOpen(!nav.classList.contains('menu-open'));
        });

        document.querySelectorAll('.sub-menu a, .main-title-group').forEach(link => {
            link.addEventListener('click', () => setMenuOpen(false));
        });

        // Keyboard support: reveal the sub-menu when a hidden link receives focus,
        // and close it when focus leaves the navigation entirely.
        nav.addEventListener('focusin', (event) => {
            if (event.target.closest('.sub-menu')) setMenuOpen(true);
        });
        nav.addEventListener('focusout', (event) => {
            if (!nav.contains(event.relatedTarget)) setMenuOpen(false);
        });

        document.addEventListener('click', (event) => {
            if (!MOBILE_QUERY.matches || !nav.classList.contains('menu-open')) return;
            if (!nav.contains(event.target)) setMenuOpen(false);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape') return;
            const wasOpen = nav.classList.contains('menu-open');
            setMenuOpen(false);
            if (wasOpen) menuButton.focus({ preventScroll: true });
        });

        MOBILE_QUERY.addEventListener('change', () => setMenuOpen(false));
    }

    /* --- URL Hash Routing --- */
    function currentPage() {
        const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
        return PAGES.includes(hash) ? hash : 'home';
    }

    function navigateToHash() {
        const page = currentPage();
        const focusWasInNav = Boolean(nav && nav.contains(document.activeElement));

        document.querySelectorAll('.page-content').forEach(section => {
            const isActive = section.dataset.page === page;
            section.classList.toggle('active', isActive);
            if (isActive) {
                section.setAttribute('aria-current', 'page');
            } else {
                section.removeAttribute('aria-current');
            }
        });

        document.querySelectorAll('.page-title, .header-bar').forEach(element => {
            element.classList.toggle('active', element.dataset.page === page);
        });

        document.querySelectorAll('a.hex-wrapper').forEach(link => {
            if (link.dataset.page === page) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });

        setMenuOpen(false);

        // After choosing a page from the menu, move focus to the new heading
        // instead of leaving it on a now-hidden menu link.
        if (focusWasInNav) {
            const activeTitle = document.querySelector('.page-title.active');
            if (activeTitle) {
                activeTitle.setAttribute('tabindex', '-1');
                window.setTimeout(() => activeTitle.focus({ preventScroll: true }), 50);
            }
        }

        if (!prefersReducedMotion.matches) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    /* --- Telemetry board switcher --- */
    const telemetryData = {
        pico1: {
            cpuW: '13%', cpuV: '133 MHz',
            ramW: '2%', ramV: '264 KB',
            effW: '100%', effV: 'EXTREME',
            arch: 'Cortex-M0+ (Microcontroller)'
        },
        pico2: {
            cpuW: '15%', cpuV: '150 MHz',
            ramW: '5%', ramV: '520 KB',
            effW: '95%', effV: 'HIGH',
            arch: 'Cortex-M33 / RISC-V (Microcontroller)'
        },
        zero1: {
            cpuW: '50%', cpuV: '1.0 GHz',
            ramW: '50%', ramV: '512 MB',
            effW: '60%', effV: 'MODERATE',
            arch: 'ARM1176JZF-S (32-bit Linux)'
        },
        zero2: {
            cpuW: '100%', cpuV: '1.0 GHz (Quad)',
            ramW: '50%', ramV: '512 MB',
            effW: '30%', effV: 'HEAVY',
            arch: 'ARM Cortex-A53 (64-bit Linux)'
        }
    };

    function initTelemetryWidget() {
        const tabs = Array.from(document.querySelectorAll('.comp-tab'));
        if (!tabs.length) return;

        const fields = {
            cpuBar: document.getElementById('bar-cpu'),
            cpuVal: document.getElementById('val-cpu'),
            ramBar: document.getElementById('bar-ram'),
            ramVal: document.getElementById('val-ram'),
            effBar: document.getElementById('bar-eff'),
            effVal: document.getElementById('val-eff'),
            arch: document.getElementById('val-arch')
        };

        tabs.forEach(tab => {
            tab.setAttribute('aria-pressed', String(tab.classList.contains('active')));
            tab.addEventListener('click', () => {
                tabs.forEach(t => {
                    t.classList.remove('active');
                    t.setAttribute('aria-pressed', 'false');
                });
                tab.classList.add('active');
                tab.setAttribute('aria-pressed', 'true');

                const data = telemetryData[tab.getAttribute('data-board')];
                if (!data) return;

                if (fields.cpuBar) fields.cpuBar.style.width = data.cpuW;
                if (fields.cpuVal) fields.cpuVal.textContent = data.cpuV;
                if (fields.ramBar) fields.ramBar.style.width = data.ramW;
                if (fields.ramVal) fields.ramVal.textContent = data.ramV;
                if (fields.effBar) fields.effBar.style.width = data.effW;
                if (fields.effVal) fields.effVal.textContent = data.effV;
                if (fields.arch) fields.arch.textContent = data.arch;
            });
        });
    }

    /* --- Mouse & touch glow --- */
    const glowTargets = Array.from(document.querySelectorAll('.hex-wrapper, .proj-hex-wrapper'));
    let glowQueued = false;

    function updateGlowPosition(clientX, clientY) {
        if (glowQueued || prefersReducedMotion.matches) return;
        glowQueued = true;

        window.requestAnimationFrame(() => {
            glowTargets.forEach(wrapper => {
                const rect = wrapper.getBoundingClientRect();
                const distance = Math.hypot(
                    clientX - (rect.left + rect.width / 2),
                    clientY - (rect.top + rect.height / 2)
                );
                const intensity = distance < 300 ? 1 - distance / 300 : 0;
                wrapper.style.setProperty('--glow', intensity.toFixed(3));
            });
            glowQueued = false;
        });
    }

    document.addEventListener('pointermove', (event) => {
        updateGlowPosition(event.clientX, event.clientY);
    }, { passive: true });

    /* --- Bootstrap --- */
    function bootstrap() {
        initMobileMenu();
        initTelemetryWidget();
        navigateToHash();
        window.addEventListener('hashchange', navigateToHash);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})();
