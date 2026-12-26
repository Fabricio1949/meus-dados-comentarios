// ==UserScript==
// @name         Meus dados nos comentários
// @namespace    https://github.com/Fabricio1949/meus-dados-comentarios
// @version      1.2
// @description  Preenche nome e e-mail em caixas de comentário, só nos sites que você ativar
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

  // Usa o cofre do gerenciador de scripts; se o navegador não tiver, usa o do próprio site
  const temCofre = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
  const pegar = (k, padrao) => {
    if (temCofre) return GM_getValue(k, padrao);
    try { return JSON.parse(localStorage.getItem('meusdados_' + k)) ?? padrao; } catch { return padrao; }
  };
  const gravar = (k, v) => {
    if (temCofre) return GM_setValue(k, v);
    try { localStorage.setItem('meusdados_' + k, JSON.stringify(v)); }
    catch { alert('Este navegador não deixou salvar os dados.'); }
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
    if (!valor || (input.value && !soDica(input)) || document.activeElement === input) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, valor);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function preencher(campos) {
    if (!ativo()) return;
    const d = ler();
    escrever(campos.nome, d.nome);
    escrever(campos.email, d.email);
  }

  function abrirMenu() {
    if (window.__menuDados?.isConnected) return;
    const host = document.createElement('div');
    window.__menuDados = host;
    const raiz = host.attachShadow({ mode: 'closed' }); // isolado do site
    raiz.innerHTML = `
      <style>
        .fundo{position:fixed;inset:0;background:#0008;z-index:2147483647;display:flex;align-items:center;justify-content:center;font:16px sans-serif}
        .caixa{background:#fff;color:#1b1b1b;width:min(320px,90vw);padding:18px;border-radius:10px}
        label{display:block;margin-top:10px}
        input:not([type=checkbox]){width:100%;box-sizing:border-box;padding:8px;font-size:16px}
        button{margin:14px 6px 0 0;padding:8px 12px;font-size:15px}
      </style>
      <div class="fundo"><div class="caixa">
        <b>Meus dados de comentário</b>
        ${temCofre ? '' : '<p>Neste navegador os dados ficam salvos no próprio site, que consegue lê-los. Será preciso preencher uma vez em cada site.</p>'}
        <label>Nome <input id="n" type="text"></label>
        <label>E-mail <input id="e" type="email"></label>
        <label><input id="s" type="checkbox"> Preencher neste site</label>
        <button id="ok">Salvar</button><button id="x">Fechar</button><button id="del">Apagar dados</button>
      </div></div>`;
    const q = id => raiz.getElementById(id);
    const d = ler();
    q('n').value = d.nome;
    q('e').value = d.email;
    q('s').checked = d.sites.includes(SITE) || !d.nome;

    q('ok').onclick = ev => {
      if (!ev.isTrusted) return;
      const sites = ler().sites.filter(s => s !== SITE);
      if (q('s').checked) sites.push(SITE);
      gravar('nome', q('n').value.trim());
      gravar('email', q('e').value.trim());
      gravar('sites', sites);
      host.remove();
      procurar();
    };
    q('del').onclick = ev => {
      if (!ev.isTrusted) return;
      gravar('nome', '');
      gravar('email', '');
      gravar('sites', []);
      host.remove();
    };
    q('x').onclick = () => host.remove();
    document.body.appendChild(host);
  }

  function criarBotao(campos) {
    const host = document.createElement('div');
    const raiz = host.attachShadow({ mode: 'closed' });
    raiz.innerHTML = '<button type="button" style="margin:6px 0;padding:6px 12px;cursor:pointer">👤 Meus dados</button>';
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

  if (typeof GM_registerMenuCommand === 'function') GM_registerMenuCommand('Editar meus dados', abrirMenu);
  procurar();
})();
