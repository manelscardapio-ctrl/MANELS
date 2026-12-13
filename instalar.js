/* Botão "Baixar app": instala o site na tela inicial do celular. */
(function(){
  if(matchMedia('(display-mode: standalone)').matches || navigator.standalone) return; // já está no app
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = '📲 Baixar app';
  document.getElementById('atalhos').appendChild(b); // junto do cardápio, sem cobrir os cartões

  let convite = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; });
  addEventListener('appinstalled', () => b.remove());

  b.onclick = async () => {
    if(convite){                       // Android / computador: instala direto
      convite.prompt();
      await convite.userChoice;
      convite = null;
    } else if(/iphone|ipad|ipod/i.test(navigator.userAgent)){
      alert('No iPhone:\n1. Abra este site no Safari\n2. Toque em Compartilhar (quadrado com seta)\n3. Escolha "Adicionar à Tela de Início"');
    } else {
      alert('Para instalar:\n1. Abra este site no Chrome\n2. Toque nos 3 pontinhos ⋮\n3. Escolha "Instalar app" ou "Adicionar à tela inicial"');
    }
  };
})();
