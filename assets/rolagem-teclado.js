/* rolagem-teclado.js — caixa que rola por dentro também rola pelo teclado.
   As atividades mostram código em <pre> com overflow-x: auto. Quando a linha não
   cabe, a caixa entra na ordem do Tab, ganha nome (o título logo acima) e foco
   visível. Quando cabe, nada muda: não sobra parada de Tab sem uso.
   O caminho é relativo, então a atividade continua abrindo direto do disco. */
(() => {
    const MARCA = 'data-rola-teclado';
    const estilo = document.createElement('style');
    estilo.textContent = `[${MARCA}]:focus-visible { outline: 3px solid #00FF66; outline-offset: 2px; }`;
    document.head.append(estilo);

    const rola = (el) => {
        const { overflowX, overflowY } = getComputedStyle(el);
        const aceita = (v) => v === 'auto' || v === 'scroll';
        return (aceita(overflowX) && el.scrollWidth > el.clientWidth) || (aceita(overflowY) && el.scrollHeight > el.clientHeight);
    };

    const tituloAcima = (el) => {
        const antes = [...document.querySelectorAll('h1, h2, h3, h4')]
            .filter((t) => t.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
        return antes.at(-1)?.textContent.trim().replace(/\s+/g, ' ') || document.title;
    };

    const conferir = () => {
        const usados = new Map();
        for (const el of document.querySelectorAll('body *')) {
            if (el.matches('iframe, textarea, select')) continue;
            const marcado = el.hasAttribute(MARCA);
            if (!rola(el)) {
                if (marcado && el !== document.activeElement) for (const a of [MARCA, 'tabindex', 'role', 'aria-label']) el.removeAttribute(a);
                continue;
            }
            /* Quem já tem tabindex ou papel foi cuidado na própria página */
            if (!marcado && (el.hasAttribute('tabindex') || el.hasAttribute('role'))) continue;
            const base = `${el.matches('pre') ? 'Código: ' : ''}${tituloAcima(el)}`;
            const vez = (usados.get(base) ?? 0) + 1;
            usados.set(base, vez);
            el.setAttribute(MARCA, '');
            el.setAttribute('tabindex', '0');
            el.setAttribute('role', 'group');
            el.setAttribute('aria-label', vez > 1 ? `${base} (${vez})` : base);
        }
    };

    let marcada = 0;
    const agendar = () => { cancelAnimationFrame(marcada); marcada = requestAnimationFrame(conferir); };
    conferir();
    addEventListener('resize', agendar);
    document.fonts?.ready.then(agendar);
    /* Atividades que escrevem na página (log, tabela) */
    new MutationObserver(agendar).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
