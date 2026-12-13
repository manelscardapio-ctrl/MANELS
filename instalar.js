/* Botão "Baixar app": instala o site na tela inicial do celular. */
(function(){
  if(matchMedia('(display-mode: standalone)').matches || navigator.standalone) return; // já está no app
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = '📲 Baixar app';
  b.style.cssText = 'position:fixed;left:14px;bottom:84px;z-index:80;background:#A8532B;color:#fff;border:0;border-radius:30px;padding:.8rem 1.1rem;font-weight:700;font-size:15px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer';
  document.body.appendChild(b);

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
