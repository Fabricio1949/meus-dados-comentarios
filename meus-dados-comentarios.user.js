// ==UserScript==
// @name         Meus dados nos comentários
// @name:en      My comment details
// @namespace    https://github.com/Fabricio1949/meus-dados-comentarios
// @version      1.3
// @icon         data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2024%2024'%20fill='%236b7280'%3E%3Ccircle%20cx='12'%20cy='7'%20r='5'/%3E%3Cpath%20d='M2%2022c0-5%204.5-8%2010-8s10%203%2010%208z'/%3E%3C/svg%3E
// @description  Preenche nome e e-mail em caixas de comentário, nos sites que você ativar, ou em todos se ligar o modo global
// @description:en Fills name and e-mail in comment forms, on the sites you enable, or on all of them in global mode
// @author       Fabricio1949
// @homepageURL  https://github.com/Fabricio1949/meus-dados-comentarios
// @supportURL   https://github.com/Fabricio1949/meus-dados-comentarios/issues
// @updateURL    https://raw.githubusercontent.com/Fabricio1949/meus-dados-comentarios/main/meus-dados-comentarios.user.js
// @downloadURL  https://raw.githubusercontent.com/Fabricio1949/meus-dados-comentarios/main/meus-dados-comentarios.user.js
// @match        http://*/*
// @match        https://*/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const SITE = location.hostname;
  const feitos = new WeakMap(); // caixa de comentário -> botão injetado

  const TEXTOS = {
    pt: {
      semSalvar: 'Este navegador não deixou salvar os dados.',
      titulo: 'Meus dados de comentário',
      nome: 'Nome',
      email: 'E-mail',
      site: 'Preencher neste site',
      global: 'Preencher em todos os sites (global)',
      sim: 'Entendi, confirmar',
      nao: 'Cancelar',
      salvar: 'Salvar',
      fechar: 'Fechar',
      apagar: 'Apagar dados',
      idioma: 'Idioma',
      avisoGlobal: 'Com o modo global, qualquer site com formulário de comentário pode ler seu nome e e-mail, mesmo sem você enviar. Recomendo um e-mail só para comentários.',
      avisoLocal: 'Este navegador não tem armazenamento separado: os dados ficam salvos no próprio site, que consegue lê-los. É por sua conta e risco; prefira um e-mail só para comentários.',
      botao: 'Meus dados',
      menu: 'Editar meus dados'
    },
    en: {
      semSalvar: 'This browser would not let the data be saved.',
      titulo: 'My comment details',
      nome: 'Name',
      email: 'E-mail',
      site: 'Fill in on this site',
      global: 'Fill in on all sites (global)',
      sim: 'I understand, confirm',
      nao: 'Cancel',
      salvar: 'Save',
      fechar: 'Close',
      apagar: 'Erase data',
      idioma: 'Language',
      avisoGlobal: 'In global mode, any site with a comment form can read your name and e-mail, even if you send nothing. An e-mail used only for comments is recommended.',
      avisoLocal: 'This browser has no separate storage: your data is saved in the site itself, which can read it. Use at your own risk, preferably with a comments-only e-mail.',
      botao: 'My details',
      menu: 'Edit my details'
    }
  };
  // Automático: português (Brasil ou Portugal) se o navegador estiver em português; senão, inglês
  const t = chave => {
    let idioma = pegar('idioma', 'auto');
    if (idioma === 'auto') idioma = /^pt/i.test(navigator.languages?.[0] || navigator.language) ? 'pt' : 'en';
    return (TEXTOS[idioma] || TEXTOS.en)[chave];
  };
  const botoes = new Set();

  // Usa o cofre do gerenciador de scripts; se o navegador não tiver, usa o do próprio site
  const temCofre = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
  const pegar = (k, padrao) => {
    if (temCofre) return GM_getValue(k, padrao);
    try { return JSON.parse(localStorage.getItem('meusdados_' + k)) ?? padrao; } catch { return padrao; }
  };
  const gravar = (k, v) => {
    if (temCofre) return GM_setValue(k, v);
    try { localStorage.setItem('meusdados_' + k, JSON.stringify(v)); }
    catch { alert(t('semSalvar')); }
  };
  const ler = () => ({
    nome: pegar('nome', ''),
    email: pegar('email', ''),
    sites: pegar('sites', [])
  });
  const ativo = () => ler().sites.includes(SITE);

  const visivel = el =>
    el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' &&
    getComputedStyle(el).opacity !== '0';

  const pistas = el => [
    el.name, el.id, el.placeholder, el.autocomplete,
    el.getAttribute('aria-label'),
    ...[...(el.labels || [])].map(l => l.textContent)
  ].join(' ').toLowerCase();

  // Sobe a partir da caixa de texto até achar os campos de nome e e-mail
  function acharCampos(caixa) {
    // Formulário padrão do WordPress: vale mesmo com nome e e-mail ainda escondidos
    const wp = caixa.closest('form#commentform, form.comment-form');
    const autor = wp?.querySelector('input[name="author"]:not([type="hidden"])');
    const correio = wp?.querySelector('input[name="email"]:not([type="hidden"])');
    if (autor && correio) return { area: wp, nome: autor, email: correio };

    // Formulário de comentário que pede só o nome, sem e-mail
    const form = caixa.closest('form');
    if (form && /comment|coment/i.test(form.id + ' ' + form.className) &&
        !form.querySelector('input[type="password"], input[type="email"]')) {
      const inputs = [...form.querySelectorAll('input')]
        .filter(e => ['text', ''].includes(e.getAttribute('type') || '') && visivel(e));
      const nome = inputs.find(e => /nome|name|autor|author|nick|apelido/.test(pistas(e)));
      if (nome && !inputs.some(e => /e-?mail/.test(pistas(e)))) return { area: form, nome };
    }

    let area = caixa.parentElement;
    for (let i = 0; area && i < 6; i++, area = area.parentElement) {
      if (area.querySelector('input[type="password"]')) return null; // tela de login
      const inputs = [...area.querySelectorAll('input')]
        .filter(e => ['text', 'email', ''].includes(e.getAttribute('type') || '') && visivel(e));
      const email = inputs.find(e => e.type === 'email' || /e-?mail/.test(pistas(e)));
      const nome = inputs.find(e => e !== email && /nome|name|autor|author|nick|apelido|usu[aá]rio|user/.test(pistas(e)));
      if (email && nome) return { area, nome, email };
    }
    return null;
  }

  // Alguns formulários antigos põem a dica ("Nome:", "E-mail:") como valor do campo
  function soDica(input) {
    const v = input.value;
    const onfocus = input.getAttribute('onfocus') || '';
    if (onfocus.includes("'" + v + "'") || onfocus.includes('"' + v + '"')) return true;
    return v === input.defaultValue && !v.includes('@') &&
      /^(seu |digite |your |enter )?(nome|name|apelido|e-?mail)\b[^:]*:\s*\*?$/i.test(v);
  }

  // Funciona também em sites feitos com React e parecidos
  function escrever(input, valor) {
    // nunca apaga o que já está escrito, nem mexe no campo que a pessoa está editando
    if (!input || !valor || (input.value && !soDica(input)) || document.activeElement === input) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, valor);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function preencher(campos) {
    const liberado = ativo(); // site ativado por você
    // O modo global vale só com armazenamento protegido e fora de quadros (iframes)
    const porGlobal = !liberado && temCofre && window.top === window.self && pegar('global', false);
    if (!liberado && !porGlobal) return;
    const d = ler();
    // No modo global, nunca preenche campo escondido
    if (liberado || visivel(campos.nome)) escrever(campos.nome, d.nome);
    if (liberado || (campos.email && visivel(campos.email))) escrever(campos.email, d.email);
  }

  function abrirMenu() {
    if (window.__menuDados?.isConnected) return;
    const host = document.createElement('div');
    window.__menuDados = host;
    const raiz = host.attachShadow({ mode: 'closed' }); // isolado do site
    raiz.innerHTML = `
      <style>
        .fundo{position:fixed;inset:0;background:#0008;z-index:2147483647;display:flex;align-items:center;justify-content:center;font:16px sans-serif}
        :host{all:initial}
        .caixa{color-scheme:dark;max-height:90vh;overflow:auto;box-sizing:border-box;background:#1f2430;color:#f1f3f5;width:min(320px,90vw);padding:18px;border-radius:10px}
        label{display:block;margin-top:10px}
        input:not([type=checkbox]){width:100%;box-sizing:border-box;padding:8px;font-size:16px}
        #av{margin-top:10px;padding:10px;background:#4a3b12;color:#fff;border-radius:8px;font-size:14px}#av p{margin:0}
        input:not([type=checkbox]){background:#fff;color:#111;border:1px solid #9aa0a6;border-radius:6px}
        input[type=checkbox]{accent-color:#4c8dff}
        button{background:#3b4252;color:#fff;border:1px solid #9aa0a6;border-radius:6px}
        select{float:right;margin-left:8px;font-size:12px;background:#3b4252;color:#fff;border:1px solid #9aa0a6;border-radius:6px}
        button{margin:14px 6px 0 0;padding:8px 12px;font-size:15px}
      </style>
      <div class="fundo"><div class="caixa">
        <select id="l" aria-label="${t('idioma')}"><option value="auto">Auto</option><option value="pt">PT</option><option value="en">EN</option></select>
        <b>${t('titulo')}</b>
        <label>${t('nome')} <input id="n" type="text"></label>
        <label>${t('email')} <input id="e" type="email"></label>
        <label><input id="s" type="checkbox"> ${t('site')}</label>
        ${temCofre ? `<label><input id="g" type="checkbox"> ${t('global')}</label>` : ''}
        <div id="av" hidden><p id="txt"></p><button id="sim">${t('sim')}</button><button id="nao">${t('nao')}</button></div>
        <button id="ok">${t('salvar')}</button><button id="x">${t('fechar')}</button><button id="del">${t('apagar')}</button>
      </div></div>`;
    const q = id => raiz.getElementById(id);
    const d = ler();
    q('n').value = d.nome;
    q('e').value = d.email;
    q('l').value = pegar('idioma', 'auto');
    q('s').checked = d.sites.includes(SITE) || !d.nome;

    if (q('g')) q('g').checked = pegar('global', false);

    // Aviso com confirmação, mostrado só quando a escolha é feita
    function perguntar(texto, aoConfirmar) {
      q('txt').textContent = texto;
      q('av').hidden = false;
      q('av').scrollIntoView?.({ block: 'nearest' });
      q('sim').onclick = ev => { if (ev.isTrusted) { q('av').hidden = true; aoConfirmar(); } };
      q('nao').onclick = () => { q('av').hidden = true; };
    }

    if (q('g')) q('g').onchange = () => {
      if (!q('g').checked) { q('av').hidden = true; return; }
      q('g').checked = false; // só marca depois da confirmação
      perguntar(t('avisoGlobal'),
        () => { q('g').checked = true; });
    };

    function salvar() {
      const sites = ler().sites.filter(s => s !== SITE);
      if (q('s').checked) sites.push(SITE);
      gravar('nome', q('n').value.trim());
      gravar('email', q('e').value.trim());
      gravar('sites', sites);
      gravar('idioma', q('l').value);
      if (q('g')) gravar('global', q('g').checked);
      host.remove();
      botoes.forEach(b => b.remove()); // recria os botões no idioma escolhido
      botoes.clear();
      procurar();
    }
    q('ok').onclick = ev => {
      if (!ev.isTrusted) return;
      if (temCofre || pegar('ciente', false)) return salvar();
      perguntar(t('avisoLocal'),
        () => { gravar('ciente', true); salvar(); });
    };
    q('del').onclick = ev => {
      if (!ev.isTrusted) return;
      gravar('nome', '');
      gravar('email', '');
      gravar('sites', []);
      gravar('global', false);
      host.remove();
    };
    q('x').onclick = () => host.remove();
    document.body.appendChild(host);
  }

  function criarBotao(campos) {
    const host = document.createElement('div');
    const raiz = host.attachShadow({ mode: 'closed' });
    raiz.innerHTML = '<button type="button" style="margin:6px 0;padding:6px 12px;cursor:pointer;background:#1f2430;color:#fff;border:1px solid #9aa0a6;border-radius:6px;font:14px sans-serif"><svg width="14" height="14" viewBox="0 0 24 24" fill="#fff" style="vertical-align:-2px" aria-hidden="true"><circle cx="12" cy="7" r="5"/><path d="M2 22c0-5 4.5-8 10-8s10 3 10 8z"/></svg> <span></span></button>';
    raiz.querySelector('span').textContent = t('botao');
    botoes.add(host);
    raiz.querySelector('button').onclick = ev => { if (ev.isTrusted) abrirMenu(); };
    if (campos.area === document.body) campos.nome.before(host);
    else campos.area.prepend(host);
    return host;
  }

  function procurar() {
    document.querySelectorAll('textarea, [contenteditable="true"]').forEach(caixa => {
      if (!visivel(caixa)) return;
      const campos = acharCampos(caixa);
      if (!campos) return;
      if (!feitos.get(caixa)?.isConnected) feitos.set(caixa, criarBotao(campos));
      preencher(campos);
    });
  }

  // Sites que carregam os comentários depois (API do Blogger)
  // Não reinicia a espera: em páginas que mudam sem parar (anúncios, carrosséis),
  // reiniciar faria a busca nunca rodar
  let espera = null;
  new MutationObserver(() => {
    if (espera) return;
    espera = setTimeout(() => { espera = null; procurar(); }, 400);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });

  // Reserva: campos que aparecem só por CSS ou são limpos por outro script
  setInterval(procurar, 1500);

  // Preenche de novo se o site limpar os campos depois de enviar
  document.addEventListener('focusin', procurar);

  if (typeof GM_registerMenuCommand === 'function') GM_registerMenuCommand(t('menu'), abrirMenu);
  procurar();
})();
