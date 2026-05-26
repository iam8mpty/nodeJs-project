(function () {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function makeVisible(el) {
        el.classList.add("is-visible");
    }

    function init() {
        const targets = Array.from(document.querySelectorAll("main section, .resource-card, .service, header nav a, button, input, textarea"))
            .filter((el) => el && el instanceof Element);

        targets.forEach((el) => {
            if (!el.classList.contains("reveal")) el.classList.add("reveal");
            if (prefersReduced) makeVisible(el);
        });

        if (prefersReduced) return;

        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    makeVisible(entry.target);
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -10% 0px" });

        targets.forEach((el) => io.observe(el));
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
