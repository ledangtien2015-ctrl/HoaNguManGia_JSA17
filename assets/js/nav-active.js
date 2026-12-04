document.addEventListener('DOMContentLoaded', () => {
    const links = [...document.querySelectorAll('.public-nav-menu a')];
    if (!links.length) return;

    const updateActiveLink = () => {
        const current = new URL(window.location.href);
        const onRegistration = current.pathname.endsWith('/course-register.html');

        links.forEach((link) => {
            const target = new URL(link.href, current.href);
            const isActive = onRegistration
                ? target.hash === '#courses'
                : target.pathname === current.pathname && target.hash === current.hash;

            link.classList.toggle('active', isActive);
            if (isActive) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
    };

    updateActiveLink();
    window.addEventListener('hashchange', updateActiveLink);
});
