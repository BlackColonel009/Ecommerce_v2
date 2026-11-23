// Écran de chargement commun aux pages e-commerce.
// L'animation existante est affichée uniquement pendant le chargement réel de la page.
(function initNtPageLoader() {
    const showLoader = () => {
        // L'accueil reste immédiatement visible : il ne doit pas attendre les
        // images, appels API ou composants secondaires avant le premier rendu.
        if (document.body?.classList.contains('home-modern')) return;
        if (document.getElementById('nt-page-loader')) return;

        const loader = document.createElement('div');
        loader.id = 'nt-page-loader';
        loader.className = 'nt-page-loader';
        // Dimensions garanties avant le premier rendu : aucune image ne peut
        // donc être brièvement interprétée comme un visuel plein écran.
        loader.style.cssText = 'align-items:center;background:#fff;border-radius:50%;bottom:24px;box-shadow:0 8px 22px rgba(0,0,0,.12);display:flex;height:64px;justify-content:center;left:50%;overflow:hidden;pointer-events:none;position:fixed;transform:translateX(-50%);width:64px;z-index:2147483647;';
        loader.setAttribute('role', 'status');
        loader.setAttribute('aria-label', 'Chargement de New Technologies');
        loader.innerHTML = `
            <img class="nt-page-loader__visual" src="/static/img/favicon.png" alt="" aria-hidden="true">
            <span class="sr-only">Chargement en cours…</span>
        `;

        const style = document.createElement('style');
        style.id = 'nt-page-loader-style';
        style.textContent = `
            .nt-page-loader { align-items:center; background:#fff; border:2px solid rgba(237,0,18,.16); border-radius:50%; bottom:24px; box-shadow:0 8px 22px rgba(0,0,0,.12); display:flex; height:64px; justify-content:center; left:50%; opacity:1; overflow:hidden; pointer-events:none; position:fixed; transform:translateX(-50%); transition:opacity .28s ease, visibility 0s linear .28s; visibility:visible; width:64px; z-index:2147483647; }
            .nt-page-loader__visual { display:block; height:34px !important; max-height:34px !important; max-width:34px !important; object-fit:contain !important; position:relative; width:34px !important; z-index:1; }
            .nt-page-loader.is-leaving { opacity:0; pointer-events:none; visibility:hidden; }
            @media (max-width:575.98px) { .nt-page-loader { bottom:16px; height:58px; width:58px; } }
            @media (prefers-reduced-motion: reduce) { .nt-page-loader { transition:none; } }
        `;
        document.head.appendChild(style);
        document.body.appendChild(loader);
        const startedAt = Date.now();
        let hidden = false;
        const hideLoader = () => {
            if (hidden) return;
            hidden = true;
            const elapsed = Date.now() - startedAt;
            const wait = Math.max(0, 180 - elapsed);
            window.setTimeout(() => {
                // Le bootstrap exécuté dans le <head> peut maintenant révéler
                // la page, sous le fondu du loader : aucun flash de contenu.
                window.__ntPageLoaderBoot?.reveal?.();
                loader.classList.add('is-leaving');
                window.setTimeout(() => {
                    loader.remove();
                    style.remove();
                }, 420);
            }, wait);
        };

        if (document.readyState === 'complete') {
            hideLoader();
        } else {
            window.addEventListener('load', hideLoader, { once: true });
            // Les pages secondaires restent couvertes jusqu'au chargement
            // complet. Cette valeur ne sert que si une ressource est bloquée.
            window.setTimeout(hideLoader, 45000);
        }
    };

    if (document.body) showLoader();
    else document.addEventListener('DOMContentLoaded', showLoader, { once: true });
})();

async function loadComponentByClass(className, file, callback = null) {
    try {
        const response = await fetch(file);
        const content = await response.text();

        document.querySelectorAll(`.${className}`).forEach(el => {
            el.innerHTML = content;
            
            // Déclencher événement pour la recherche
            if (className === 'search-container') {
                console.log("🔍 Conteneur de recherche chargé");
                document.dispatchEvent(new CustomEvent('searchContainerLoaded'));
            }

            if (className === 'nav-container') {
                document.dispatchEvent(new CustomEvent('navContainerLoaded'));
                if (typeof checkLoggedInUser === 'function') {
                    checkLoggedInUser();
                }
            }

            if (className === 'auth-container') {
                document.dispatchEvent(new CustomEvent('authContainerLoaded'));
            }
            
            // Déclencher événement pour le menu mobile
            if (className === 'mobile-menu-container') {
                document.dispatchEvent(new CustomEvent('mobileMenuLoaded'));
            }
        });

        if (typeof callback === "function") {
            callback();
        }

        if (className === "footer-container") {
            document.dispatchEvent(new CustomEvent("footerLoaded"));
        }
    } catch (error) {
        console.error(`Erreur lors du chargement de ${file} :`, error);
    }
}

async function loadCartNav() {
    if (typeof window.refreshCartBadge === "function") {
        return window.refreshCartBadge();
    }

    try {
        const res = await fetch(`${API}/cart/`, {
            method: "GET",
            credentials: "include"
        });
        if (!res.ok) throw new Error("Erreur chargement panier");
        const cart = await res.json();
        updateCartNav(cart);
    } catch (err) {
        console.error("[loadCartNav] Erreur:", err);
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    // Les fragments sont indépendants : les charger ensemble réduit fortement
    // le temps d'attente sur les connexions mobiles lentes.
    await Promise.all([
        loadComponentByClass("nav-container", "/nav", reInitUI),
        loadComponentByClass("auth-container", "/auth", reInitUI),
        loadComponentByClass("search-container", "/search", reInitUI),
        loadComponentByClass("mobile-menu-container", "/mobile-menu", reInitUI)
    ]);

    if (typeof window.refreshNavigationBadges === "function") {
        await window.refreshNavigationBadges();
    } else {
        await loadCartNav();
    }

    // Le footer est hors écran au premier affichage : il vient ensuite sans
    // concurrencer l'accueil et la navigation.
    const loadFooterWhenIdle = () => loadComponentByClass("footer-container", "/footer");
    if ("requestIdleCallback" in window) {
        window.requestIdleCallback(loadFooterWhenIdle, { timeout: 1500 });
    } else {
        window.setTimeout(loadFooterWhenIdle, 350);
    }
});

