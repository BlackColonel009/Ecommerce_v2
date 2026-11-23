/*
 * Démarre avant le rendu de la page. Ainsi, sur une connexion lente, le
 * contenu ne peut pas apparaître brièvement avant l'écran de chargement.
 */
(function bootstrapNtPageLoader() {
    const root = document.documentElement;
    if (window.__ntPageLoaderBoot) return;

    root.classList.add('nt-page-loading');

    let style = document.getElementById('nt-page-loader-boot-style');
    if (!style) {
        style = document.createElement('style');
        style.id = 'nt-page-loader-boot-style';
        style.textContent = `
            html { background: #fff; }
            html::before { background:#fff url('/static/img/favicon.png') center/34px 34px no-repeat; border:2px solid rgba(237,0,18,.16); border-radius:50%; bottom:24px; box-shadow:0 8px 22px rgba(0,0,0,.12); content:''; height:64px; left:50%; opacity:0; pointer-events:none; position:fixed; transform:translateX(-50%); transition:opacity .28s ease; width:64px; z-index:2147483647; }
            html.nt-page-loading::before { opacity:1; }
            html body > *:not(#nt-page-loader) { transition:opacity .42s ease; }
            html.nt-page-loading body > *:not(#nt-page-loader) { opacity:0 !important; visibility:hidden !important; }
            html.nt-page-loading body > #nt-page-loader { opacity:1 !important; visibility:visible !important; }
            @media (max-width:575.98px) { html::before { bottom:16px; height:58px; width:58px; } }
            @media (prefers-reduced-motion:reduce) { html::before, html body > *:not(#nt-page-loader) { transition:none; } }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    let revealed = false;
    const reveal = () => {
        if (revealed) return;
        revealed = true;
        root.classList.remove('nt-page-loading');
        // Conserve les règles de transition le temps du fondu d'entrée.
        window.setTimeout(() => style.remove(), 440);
        window.clearTimeout(safetyTimer);
    };

    // Évite de laisser une page cachée si un script tiers échoue.
    // Même filet de sécurité que le loader : on privilégie le chargement
    // complet plutôt qu'une révélation prématurée sur réseau lent.
    const safetyTimer = window.setTimeout(reveal, 45000);
    window.__ntPageLoaderBoot = { reveal };

    // Le script de navigation appelle reveal après avoir installé puis retiré
    // son indicateur. Le filet de sécurité ci-dessus couvre un script rompu.
})();
