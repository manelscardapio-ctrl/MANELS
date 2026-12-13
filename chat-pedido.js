/* Chat de pedido com respostas prontas. Usa o cardápio e o carrinho do próprio site. */
(function(){
  const css = `
  #mc-abrir{position:fixed;right:14px;bottom:84px;z-index:80;background:var(--forest,#2f4a35);color:#fff;border:0;border-radius:30px;padding:.8rem 1.1rem;font-weight:700;font-size:15px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}
  #mc{display:none;position:fixed;right:0;bottom:0;width:min(100%,400px);height:min(85%,620px);z-index:190;background:#FAF6EE;color:#2b241d;border-radius:16px 16px 0 0;box-shadow:0 0 24px rgba(0,0,0,.3);flex-direction:column;overflow:hidden}
  #mc header{display:flex;justify-content:space-between;align-items:center;padding:.8rem 1rem;background:var(--forest,#2f4a35);color:#fff;font-weight:700}
  #mc header button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer}
  #mc-msgs{flex:1;overflow-y:auto;padding:.8rem;display:flex;flex-direction:column;gap:.5rem}
  .mc-m{max-width:85%;padding:.6rem .8rem;border-radius:14px;font-size:15px;line-height:1.35;background:#fff;align-self:flex-start;white-space:pre-line}
  .mc-m.eu{align-self:flex-end;background:#dcefd8}
  #mc-ops{max-height:45%;overflow-y:auto;padding:.6rem;border-top:1px solid #e5dccb;display:flex;flex-direction:column;gap:.4rem}
  #mc-ops button,#mc-ops input{font:inherit;font-size:15px;padding:.7rem .8rem;border-radius:10px;border:1.5px solid #cdbfa6;background:#fff;color:#2b241d;text-align:left}
  #mc-ops button{cursor:pointer;flex-shrink:0}`;
  document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');
  document.body.insertAdjacentHTML('beforeend',
    '<button type="button" id="mc-abrir">💬 Ajuda pra pedir</button>' +
    '<div id="mc" role="dialog" aria-label="Ajuda pra pedir"><header>Manel\'s · Pedido fácil<button type="button" aria-label="Fechar">✕</button></header>' +
    '<div id="mc-msgs" aria-live="polite"></div><div id="mc-ops"></div></div>');

  const $ = id => document.getElementById(id);
  const janela = $('mc'), msgs = $('mc-msgs'), ops = $('mc-ops');

  function fala(texto, eu){
    const d = document.createElement('div');
    d.className = 'mc-m' + (eu ? ' eu' : '');
    d.textContent = texto;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }
  // pergunta + lista de respostas prontas: [texto, ação]
  function pergunta(texto, respostas, semVoltar){
    fala(texto);
    ops.innerHTML = '';
    if(!semVoltar) respostas = respostas.concat([['↩️ Voltar ao início', inicio]]);
    respostas.forEach(([rotulo, acao]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = rotulo;
      b.onclick = () => { fala(rotulo, true); acao(); };
      ops.appendChild(b);
    });
    msgs.scrollTop = msgs.scrollHeight;
  }

  const disponiveis = cat => Object.keys(MENU[cat]).filter(n => !nomesEsgotados(cat).has(n));
  const quantos = seguir => pergunta('Quantos?', [1,2,3,4,5].map(n => [String(n), () => seguir(n)]));

  function inicio(){
    const itens = [
      ['pizzas','🍕 Pizza', pizzaTamanho],
      ['esfihas','🥙 Esfihas', () => esfiha({})],
      ['calzones','🥟 Calzone', () => simples('calzones')],
      ['brotinho','🍩 Brotinho', () => simples('brotinho')],
      ['combos','🍽️ Combos', () => simples('combos')],
      ['bebidas','🥤 Bebida', () => simples('bebidas')]
    ].filter(i => disponiveis(i[0]).length).map(i => [i[1], i[2]]);
    if(cart.length) itens.push(['✅ Ver carrinho e finalizar', finalizar]);
    itens.push(['🙋 Falar com uma pessoa', atendente]);
    pergunta('O que você quer pedir?', itens, true);
  }

  function atendente(){
    window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent('Olá! Preciso de ajuda pra fazer meu pedido.'), '_blank');
    pergunta('Abri o WhatsApp pra você falar com a gente. 😊', []);
  }

  function finalizar(){ janela.style.display = 'none'; openCheckout(); }

  // confere se o item entrou mesmo no carrinho (o site barra quando falta estoque)
  function adicionar(acao){
    const antes = cart.length;
    acao();
    const ok = cart.length > antes;
    pergunta(ok ? 'Pronto, coloquei no carrinho! 🎉\nTotal dos itens: ' + brl(getSubtotal()) : 'Não consegui adicionar. Tente outra quantidade ou outro sabor.', ok ? [
      ['✅ Finalizar pedido', finalizar],
      ['➕ Pedir mais alguma coisa', inicio]
    ] : []);
  }

  function simples(cat){
    pergunta('Qual você quer?', disponiveis(cat).map(nome => [nome + ' — ' + brl(MENU[cat][nome]), () => {
      const cfg = cat === 'combos' && COMBO_NOTE_CONFIG[nome];
      if(cfg && cfg.needsNote) return nota(cfg.noteHint, texto => quantos(q => por(cat, nome, q, texto)));
      quantos(q => por(cat, nome, q));
    }]));
  }
  function por(cat, nome, q, texto){
    adicionar(() => {
      if(cat === 'calzones'){ calzoneFlavor = nome; calzoneQty = q; addCalzoneToCart(); }
      if(cat === 'brotinho'){ brotinhoFlavor = nome; brotinhoQty = q; addBrotinhoToCart(); }
      if(cat === 'bebidas'){ bebidaItem = nome; bebidaQty = q; addBebidaToCart(); }
      if(cat === 'combos'){ comboItem = nome; comboQty = q; comboNote = texto || ''; addComboToCart(); }
    });
  }
  function nota(dica, seguir){
    pergunta(dica || 'Escreva os sabores do combo:', []);
    const campo = document.createElement('input');
    campo.placeholder = 'Digite aqui';
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Continuar ➡️';
    b.onclick = () => { const v = campo.value.trim(); if(!v) return campo.focus(); fala(v, true); seguir(v); };
    ops.prepend(campo, b);
  }

  function pizzaTamanho(){
    pergunta('Qual tamanho?', TAMANHOS_PIZZA.map(t => [t.rotulo + (t.medida ? ' (' + t.medida + ')' : ''), () => {
      pergunta('Quantos sabores na mesma pizza?', Array.from({length: t.max_sabores}, (_, i) =>
        [(i + 1) + (i ? ' sabores' : ' sabor'), () => pizzaSabor(t.chave, i + 1, [])]));
    }]));
  }
  function pizzaSabor(tam, total, escolhidos){
    if(escolhidos.length === total) return pizzaBorda(tam, escolhidos);
    const esgotados = nomesEsgotados('pizzas');
    const lista = saboresDisponiveisParaTamanho(tam).filter(f => !esgotados.has(f) && !escolhidos.includes(f));
    pergunta(total > 1 ? 'Escolha o ' + (escolhidos.length + 1) + 'º sabor:' : 'Escolha o sabor:',
      lista.map(f => [f + ' — ' + brl(MENU.pizzas[f][tam]), () => pizzaSabor(tam, total, escolhidos.concat(f))]));
  }
  function pizzaBorda(tam, sabores){
    const seguir = borda => quantos(q => adicionar(() => {
      const antes = { estado: pizzaState, borda: pizzaCrust };
      pizzaState = { size: tam, style: sabores.length, qty: q, flavors: sabores };
      pizzaCrust = borda;
      addPizzaToCart();
      pizzaState = antes.estado;   // devolve a seleção que estava na página
      pizzaCrust = antes.borda;
      updatePizzaPreview();
    }));
    const bordas = disponiveis('bordas');
    if(!bordas.length) return seguir(null);
    pergunta('Quer borda recheada?', [['Sem borda', () => seguir(null)]].concat(
      bordas.map(b => [b + ' (+ ' + brl(precoBorda(b, tam)) + ')', () => seguir(b)])));
  }

  function esfiha(sel){
    const total = Object.values(sel).reduce((a, b) => a + b, 0);
    const respostas = disponiveis('esfihas').map(f => [f + ' — ' + brl(MENU.esfihas[f]), () =>
      pergunta('Quantas de ' + f + '?', [1,2,3,4,5,6,8,10].map(n => [String(n), () => esfiha({ ...sel, [f]: (sel[f] || 0) + n })]))]);
    if(total >= ESFIHA_MIN_QTY) respostas.unshift(['✅ Só isso, colocar no carrinho', () => adicionar(() => {
      Object.keys(MENU.esfihas).forEach(f => esfihaCounts[f] = sel[f] || 0);
      addEsfihaToCart();
    })]);
    const resumo = Object.entries(sel).map(([f, n]) => n + 'x ' + f).join('\n');
    pergunta(total ? 'Até agora:\n' + resumo + '\n\n' + (total < ESFIHA_MIN_QTY ? 'O mínimo é ' + ESFIHA_MIN_QTY + '. Escolha mais:' : 'Quer mais algum sabor?')
      : 'Qual sabor de esfiha? (mínimo de ' + ESFIHA_MIN_QTY + ' no total)', respostas);
  }

  $('mc-abrir').onclick = () => {
    janela.style.display = 'flex';
    msgs.innerHTML = '';
    fala('Olá! 👋 É só tocar nas respostas que eu monto o pedido com você.');
    inicio();
  };
  janela.querySelector('header button').onclick = () => { janela.style.display = 'none'; };
})();
