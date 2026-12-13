/* Mensagens prontas para clientes: botão flutuante, texto editável e cópia. */
(function(){
  const L = '➖➖➖➖➖➖➖➖';
  const PADRAO = [
    ['👋 Boas-vindas', `🍕 *MANEL'S PIZZARIA* 🍕\n${L}\nOlá! Que bom ter você aqui! 😊\n\n🛒 *Peça pelo cardápio:*\nwww.manelspizzaria.com.br\n\n💬 Dúvida? Toque em *Ajuda pra pedir*\n📲 Toque em *Baixar app*\n\n_Se preferir, pode pedir por aqui mesmo!_`],
    ['📝 Dados do pedido', `📝 *FALTA POUQUINHO!*\n${L}\nMe informe, por favor:\n\n👤 *Nome*\n🛵 *Entrega* ou *retirada*?\n📍 *Endereço* e ponto de referência\n💳 *Pagamento:* Pix, dinheiro (troco?) ou cartão\n\n🥫 Ketchup ou maionese?\n_1 de cada é por nossa conta!_ 🎁`],
    ['💵 Pix', `💵 *PAGAMENTO VIA PIX*\n${L}\n📱 *Chave (celular):*\n88992182784\n\n👤 Jemina Alves\n🏦 Banco SumUp\n${L}\n📎 _Depois, envie o comprovante aqui._ 🙏`],
    ['✅ Confirmado', `✅ *PEDIDO CONFIRMADO!*\n${L}\n👨‍🍳 Já estamos preparando tudo.\n\n⏱️ *Previsão:* 30 a 45 minutos\n\n_Obrigado pela preferência!_ ❤️`],
    ['🛵 A caminho', `🛵💨 *SEU PEDIDO SAIU!*\n${L}\n🔥 Quentinho, direto do forno.\n\n📍 Fique de olho na porta!\n\n⭐ Depois, avalie pelo link na *COMANDA acima* ☝️☝️ e ganhe pontos nas próximas compras! 💰`],
    ['🏠 Retirada', `🍕 *PEDIDO PRONTO!*\n${L}\nPode vir buscar! 😋\n\n📍 *Endereço:*\nRua Joaquim Soares da Silva, 641\nCentro`],
    ['🌙 Fechado', `🌙 *ESTAMOS FECHADOS*\n${L}\n🗓️ *Sexta, sábado e domingo*\n🕕 *18h às 21h*\n\n📌 Você pode *encomendar* pelo site, com pagamento adiantado ou sinal de 50%:\nwww.manelspizzaria.com.br\n\n_Até logo!_ ❤️`]
  ];
  const CHAVE = 'manels_mensagens';
  let salvas = {};
  try{ salvas = JSON.parse(localStorage.getItem(CHAVE)) || {}; }catch(e){}
  const gravar = () => { try{ localStorage.setItem(CHAVE, JSON.stringify(salvas)); }catch(e){ alert('Não consegui salvar a alteração neste aparelho.'); } };

  document.head.insertAdjacentHTML('beforeend', `<style>
  #mp-abrir{position:fixed;right:16px;bottom:16px;z-index:9000;width:60px;height:60px;border-radius:50%;border:0;background:#25D366;font-size:28px;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}
  #mp{display:none;position:fixed;right:0;bottom:0;z-index:9001;width:min(100%,420px);height:88%;flex-direction:column;background:#FAF6EE;color:#2B2118;border-radius:16px 16px 0 0;box-shadow:0 0 24px rgba(0,0,0,.4);font-family:system-ui,sans-serif}
  #mp header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:#174D33;color:#fff;border-radius:16px 16px 0 0;font-weight:700}
  #mp header button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer}
  #mp-lista{flex:1;overflow-y:auto;padding:12px}
  .mp-card{background:#fff;border:1px solid #E9DCCB;border-radius:12px;padding:10px;margin-bottom:12px}
  .mp-card b{display:block;margin-bottom:6px;color:#174D33}
  .mp-card textarea{box-sizing:border-box;width:100%;border:1px solid #E9DCCB;border-radius:8px;padding:8px;font:14px/1.4 system-ui,sans-serif;color:#2B2118;background:#fff;resize:vertical}
  .mp-acoes{display:flex;gap:8px;margin-top:6px}
  .mp-acoes button{border:0;border-radius:8px;padding:10px;font-weight:700;cursor:pointer;background:#F2E4D9;color:#174D33}
  .mp-acoes .mp-copiar{flex:1;background:#174D33;color:#fff}
  </style>`);
  document.body.insertAdjacentHTML('beforeend', '<button type="button" id="mp-abrir" title="Mensagens prontas" aria-label="Mensagens prontas">💬</button><div id="mp"><header>Mensagens prontas<button type="button" aria-label="Fechar">✕</button></header><div id="mp-lista"></div></div>');
  const painel = document.getElementById('mp'), lista = document.getElementById('mp-lista');

  PADRAO.forEach(([titulo, texto]) => {
    const card = document.createElement('div');
    card.className = 'mp-card';
    card.innerHTML = '<b></b><textarea rows="8"></textarea><div class="mp-acoes"><button type="button" class="mp-copiar">📋 Copiar</button><button type="button" class="mp-voltar">↺ Original</button></div>';
    card.querySelector('b').textContent = titulo;
    const area = card.querySelector('textarea'), copiar = card.querySelector('.mp-copiar');
    area.value = salvas[titulo] ?? texto;
    area.oninput = () => { salvas[titulo] = area.value; gravar(); };
    copiar.onclick = async () => {
      try{ await navigator.clipboard.writeText(area.value); }
      catch(e){ area.select(); if(!document.execCommand('copy')){ copiar.textContent = 'Selecione e copie o texto'; return; } }
      copiar.textContent = '✅ Copiado!';
      setTimeout(() => copiar.textContent = '📋 Copiar', 1500);
    };
    card.querySelector('.mp-voltar').onclick = () => { area.value = texto; delete salvas[titulo]; gravar(); };
    lista.appendChild(card);
  });
  document.getElementById('mp-abrir').onclick = () => { painel.style.display = 'flex'; };
  painel.querySelector('header button').onclick = () => { painel.style.display = 'none'; };
})();
