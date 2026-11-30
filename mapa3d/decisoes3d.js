// [Claude 30/11/2026] Decisões dentro do Universo 3D (pedido do Pedro: "por lá se possa autorizar o envio de mensagens e
// responder questionários dos agentes de forma interativa, leve"). Painel independente do motor 3D (não mexe na cena).
// Usa as MESMAS rotas da Central: GET /api/decisoes e POST /api/decisoes/interagir (opções que cada agente oferece:
// aprovar/enviar, recusar, pedir alteração, escolhas). Funciona quando o 3D é aberto pela Central (🌐 Universo 3D).
// Emite window 'decisoes3d' {porAgente:{id:n}, total} para a cena poder destacar os Claudinhos com pedido.
(function () {
  'use strict';
  var S = { itens: [], aberto: false, idx: 0, obs: {}, edits: {}, ocupado: false, aviso: '', erro: '' };
  var css = document.createElement('style');
  css.textContent = [
    '#d3bar{position:fixed;right:176px;bottom:14px;z-index:9999;display:flex;gap:8px;align-items:center}',
    '#d3bar button{border:1px solid rgba(23,194,255,.32);border-radius:999px;padding:8px 14px;font:600 13px system-ui,sans-serif;background:rgba(15,23,42,.58);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#e2e8f0;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer;transition:background .2s}',
    '#d3bar button:hover{background:rgba(30,41,59,.88)}',
    '#d3b.tem{background:rgba(245,158,11,.9)!important;color:#111827!important;animation:d3p 1.6s ease-in-out infinite}',
    '#d3ab.tem{background:rgba(220,38,38,.78)!important;color:#fff!important;border-color:rgba(252,165,165,.55)!important}',
    '@keyframes d3p{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}',
    '#d3p,#d3ap{position:fixed;right:176px;bottom:64px;z-index:9999;width:min(440px,calc(100vw - 32px));max-height:min(74vh,680px);overflow:auto;border-radius:18px;background:rgba(15,23,42,.92);backdrop-filter:blur(10px);border:1px solid rgba(23,194,255,.32);color:#e2e8f0;font:14px/1.45 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.55);padding:16px;display:none}',
    '#d3p.on,#d3ap.on{display:block}#d3p h3,#d3ap h3{margin:0 0 4px;font-size:16px}#d3p .sub,#d3ap .sub{color:#94a3b8;font-size:12px;margin:0 0 10px}',
    '#d3p .ag{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:600;background:#334155;margin-bottom:8px}',
    '#d3p .res{margin:6px 0 10px;color:#cbd5e1;white-space:pre-wrap}#d3p textarea{width:100%;box-sizing:border-box;border-radius:10px;border:1px solid #334155;background:#0b1220;color:#e2e8f0;padding:8px;font:13px/1.4 system-ui,sans-serif;resize:vertical}',
    '#d3p .msg{min-height:110px}#d3p .obs{min-height:44px;margin-top:6px}#d3p .bts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
    '#d3p button,#d3ap button{border:0;border-radius:10px;padding:8px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;background:#334155;color:#e2e8f0}',
    '#d3p button.sim{background:#16a34a;color:#fff}#d3p button.nao{background:#b91c1c;color:#fff}#d3p button:disabled{opacity:.5;cursor:default}',
    '#d3p .nav{display:flex;justify-content:space-between;align-items:center;margin-top:12px;color:#94a3b8;font-size:12px}',
    '#d3p .av{margin-top:8px;font-size:13px}#d3p .av.bad{color:#fca5a5}#d3p .av.ok{color:#86efac}#d3p .vazio{color:#94a3b8;padding:12px 0}',
    '.al-it{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.06);border-left:4px solid #ef4444;margin:6px 0;font-size:12px}',
    '.al-it b{display:block;font-size:13px;color:#fff}.al-it span{color:#cbd5e1}'
  ].join('');
  document.head.appendChild(css);
  var bar = document.createElement('div'); bar.id = 'd3bar';
  var rb = document.createElement('button'); rb.id = 'd3r'; rb.type = 'button'; rb.textContent = '🏆 Ranking';
  var ab = document.createElement('button'); ab.id = 'd3ab'; ab.type = 'button'; ab.textContent = '⚠️ Alertas';
  var bt = document.createElement('button'); bt.id = 'd3b'; bt.type = 'button'; bt.title = 'Decisões dos agentes'; bt.textContent = '📬 Decisões';
  bar.append(rb, ab, bt);
  var pn = document.createElement('div'); pn.id = 'd3p'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Decisões dos agentes');
  var ap = document.createElement('div'); ap.id = 'd3ap'; ap.setAttribute('role', 'dialog'); ap.setAttribute('aria-label', 'Alertas automáticos 3D');
  document.body.append(bar, pn, ap);
  var rf = document.createElement('div'); rf.style.cssText = 'position:fixed;inset:5vh 5vw;z-index:10000;display:none;border-radius:18px;overflow:hidden;box-shadow:0 12px 50px rgba(0,0,0,.6);background:#0b1220';
  var rx = document.createElement('button'); rx.textContent = '✕'; rx.type = 'button'; rx.style.cssText = 'position:absolute;top:10px;right:12px;z-index:2;border:0;border-radius:999px;width:34px;height:34px;background:#334155;color:#fff;font-size:16px;cursor:pointer';
  var ri = document.createElement('iframe'); ri.title = 'Ranking de vendas'; ri.style.cssText = 'width:100%;height:100%;border:0';
  rf.append(rx, ri); document.body.appendChild(rf);
  rb.onclick = function () {
    if (window.irAoRanking) {
      window.irAoRanking(); var av = document.getElementById('d3ra');
      if (!av) { av = document.createElement('div'); av.id = 'd3ra'; av.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9999;background:rgba(15,23,42,.92);color:#e2e8f0;border-radius:999px;padding:8px 10px 8px 16px;font:600 14px system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.45)';
        var tx = document.createElement('span'); tx.textContent = '🚀 Plataforma do Ranking à frente'; var bt2 = document.createElement('button'); bt2.type = 'button'; bt2.textContent = 'Ver tabela'; bt2.style.cssText = 'border:0;border-radius:999px;padding:6px 12px;background:#2563eb;color:#fff;font:600 13px system-ui;cursor:pointer';
        bt2.onclick = function () { ri.src = 'ranking.html?t=' + Date.now(); rf.style.display = 'block'; av.style.display = 'none'; }; av.append(tx, bt2); document.body.appendChild(av); }
      av.style.display = 'flex'; clearTimeout(av._t); av._t = setTimeout(function () { av.style.display = 'none'; }, 9000);
    } else { ri.src = 'ranking.html?t=' + Date.now(); rf.style.display = 'block'; }
  };
  rx.onclick = function () { rf.style.display = 'none'; };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { rf.style.display = 'none'; ap.classList.remove('on'); } });
  // o jogo escuta o teclado: enquanto digita no painel, as teclas não vão para a cena
  ['keydown', 'keyup', 'keypress'].forEach(function (t) { pn.addEventListener(t, function (e) { e.stopPropagation(); }); });
  function desenharAlertas() {
    var als = window.SCPE_ALERTAS || [];
    ab.textContent = als.length ? '⚠️ ' + als.length + ' alerta' + (als.length === 1 ? '' : 's') : '⚠️ Alertas';
    ab.classList.toggle('tem', als.length > 0);
    if (!ap.classList.contains('on')) return;
    ap.textContent = '';
    ap.append(el('h3', null, 'Alertas automáticos (' + als.length + ')'), el('p', 'sub', 'Oficina >7d, DETRAN >15d e pendências críticas. Clique 📍 para ir até o carro.'));
    if (!als.length) { ap.append(el('div', 'vazio', 'Nenhum alerta crítico no momento. ✓')); return; }
    als.slice(0, 25).forEach(function (a) {
      var row = el('div', 'al-it'), txt = document.createElement('div');
      txt.append(el('b', null, a.titulo || a.placa || 'Veículo'), el('span', null, a.desc || ''));
      var go = el('button', null, '📍 Ir'); go.type = 'button';
      go.onclick = function () { if (window.irParaAlerta) window.irParaAlerta(a); ap.classList.remove('on'); };
      row.append(txt, go); ap.append(row);
    });
  }
  ab.onclick = function () { var on = ap.classList.toggle('on'); if (on) { S.aberto = false; pn.classList.remove('on'); desenharAlertas(); } };
  setTimeout(desenharAlertas, 1500); setInterval(desenharAlertas, 15000);
  bt.onclick = function () { ap.classList.remove('on'); S.aberto = !S.aberto; pn.classList.toggle('on', S.aberto); if (S.aberto) carregar(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.aberto) { S.aberto = false; pn.classList.remove('on'); } });

  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; }
  async function carregar(manual) {
    if (location.port === '8111' && !manual) return;
    try {
      var r = await fetch('/api/decisoes', { cache: 'no-store' }); if (!r.ok) throw new Error(r.status);
      var j = await r.json(); S.itens = j.pendentes || []; S.erro = '';
    } catch (e) { S.erro = 'Para responder daqui, abra o Universo 3D pela Central (menu 🌐 Universo 3D).'; S.itens = []; }
    if (S.idx >= S.itens.length) S.idx = 0;
    var por = {}; S.itens.forEach(function (x) { por[x.agenteOrigem] = (por[x.agenteOrigem] || 0) + 1; });
    window.dispatchEvent(new CustomEvent('decisoes3d', { detail: { porAgente: por, total: S.itens.length } }));
    bt.textContent = S.itens.length ? '📬 ' + S.itens.length + (S.itens.length === 1 ? ' decisão' : ' decisões') : '📬 Decisões';
    bt.classList.toggle('tem', S.itens.length > 0);
    if (S.aberto) desenhar();
  }
  function desenhar() {
    pn.textContent = '';
    pn.append(el('h3', null, 'Decisões dos agentes'), el('p', 'sub', 'Aprove o envio, recuse ou responda às perguntas. Esc fecha.'));
    if (S.erro) { pn.append(el('div', 'vazio', S.erro)); return; }
    if (!S.itens.length) { pn.append(el('div', 'vazio', 'Nada esperando você agora. ✓')); if (S.aviso) pn.append(el('div', 'av ok', S.aviso)); return; }
    var it = S.itens[S.idx];
    var ag = el('span', 'ag', (it.agenteNome || it.agenteOrigem || 'agente')); if (it.agenteCor) ag.style.background = it.agenteCor; pn.append(ag);
    pn.append(el('h3', null, it.titulo || '(sem título)'));
    if (it.resumo) pn.append(el('div', 'res', it.resumo));
    if (it.mensagemExata != null && it.mensagemExata !== '') {
      pn.append(el('p', 'sub', it.destinatarioNumero || it.remetenteNome ? 'Mensagem (pode editar antes de aprovar):' : 'Texto:'));
      var ta = el('textarea', 'msg'); ta.value = S.edits[it.id] != null ? S.edits[it.id] : it.mensagemExata; ta.oninput = function () { S.edits[it.id] = ta.value; }; pn.append(ta);
    }
    var ob = el('textarea', 'obs'); ob.placeholder = 'Observação para o agente (opcional; obrigatória para pedir alteração)'; ob.value = S.obs[it.id] || ''; ob.oninput = function () { S.obs[it.id] = ob.value; }; pn.append(ob);
    var bts = el('div', 'bts');
    (it.opcoesInteracao || []).forEach(function (op) {
      var b = el('button', /rejeit|recus|nao|não/i.test(op.tipoAcao + op.id) ? 'nao' : /aprov|envi|sim|autoriz/i.test(op.tipoAcao + op.id) ? 'sim' : '', op.label || op.id);
      b.type = 'button'; b.disabled = S.ocupado; b.onclick = function () { executar(it, op); }; bts.append(b);
    });
    if (!(it.opcoesInteracao || []).length) bts.append(el('span', 'sub', 'Este pedido não tem opções aqui; responda na Central → Decisões.'));
    pn.append(bts);
    if (S.aviso) pn.append(el('div', 'av ' + (/^Não/.test(S.aviso) ? 'bad' : 'ok'), S.aviso));
    var nav = el('div', 'nav'), a = el('button', null, '← anterior'), p = el('button', null, 'próxima →');
    a.type = p.type = 'button'; a.onclick = function () { S.idx = (S.idx - 1 + S.itens.length) % S.itens.length; S.aviso = ''; desenhar(); };
    p.onclick = function () { S.idx = (S.idx + 1) % S.itens.length; S.aviso = ''; desenhar(); };
    nav.append(a, el('span', null, (S.idx + 1) + ' de ' + S.itens.length), p); pn.append(nav);
  }
  async function executar(it, op) {
    if (S.ocupado) return;
    if ((op.id === 'pedir_alteracao' || op.tipoAcao === 'pedir_alteracao') && !(S.obs[it.id] || '').trim()) { S.aviso = 'Não foi: escreva na observação o que o agente deve alterar.'; desenhar(); return; }
    S.ocupado = true; desenhar();
    var corpo = { id: it.id, opcaoId: op.id, tipoAcao: op.tipoAcao || '', observacaoPedro: S.obs[it.id] || '' };
    if (it.mensagemExata != null || it.destinatarioNumero) { corpo.textoEditado = S.edits[it.id] != null ? S.edits[it.id] : it.mensagemExata; corpo.remetenteInstancia = it.remetenteInstancia; }
    try {
      var r = await fetch('/api/decisoes/interagir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
      var d = await r.json().catch(function () { return {}; }); if (!r.ok || d.error) throw new Error(d.error || r.status);
      S.aviso = '✓ ' + (op.label || 'Feito') + ' — ' + (it.titulo || ''); delete S.edits[it.id]; delete S.obs[it.id];
    } catch (e) { S.aviso = 'Não foi: ' + e.message; }
    S.ocupado = false; await carregar();
  }
  carregar(); setInterval(carregar, 30000);
})();
