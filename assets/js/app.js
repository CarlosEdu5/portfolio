/* Aviso de cookies.
   Fica num bloco separado e roda PRIMEIRO: se qualquer outro trecho do site der erro,
   o aviso continua aparecendo. Só liga análise/pixel depois do "Aceitar". */
(function(){
  var K='cf-cookies',VER='2026-12-10',el=null;
  function ler(){try{var r=localStorage.getItem(K);if(!r)return null;if(r==='aceito'||r==='recusado')return {v:r};var o=JSON.parse(r);return o&&(o.v==='aceito'||o.v==='recusado')?o:null}catch(e){return null}}
  function gravar(v){try{localStorage.setItem(K,JSON.stringify({v:v,t:new Date().toISOString(),ver:VER}))}catch(e){}}
  function analytics(){} // para medir visitas: cole o script aqui dentro; só roda se a pessoa aceitar
  function abrir(foco){
    if(el)return;
    el=document.createElement('div');el.id='cf-cookies';el.setAttribute('role','dialog');el.setAttribute('aria-modal','false');el.setAttribute('aria-labelledby','cf-ck-t');
    el.innerHTML='<p id="cf-ck-t">Usamos cookies opcionais para entender como o site é usado e melhorá-lo. Eles só são ativados se você aceitar, e a escolha é sua. Detalhes na <a href="privacidade.html">Política de Privacidade</a>.</p><button type="button" class="btn" data-c="aceito">Aceitar</button><button type="button" class="btn" data-c="recusado">Recusar</button>';
    el.addEventListener('click',function(e){var r=e.target.getAttribute&&e.target.getAttribute('data-c');if(!r)return;gravar(r);el.remove();el=null;if(r==='aceito')analytics()});
    document.body.appendChild(el);
    if(foco)el.querySelector('button').focus();
  }
  function iniciar(){
    var c=ler();
    if(c&&c.v==='aceito')analytics();
    if(!c)abrir(false);
    document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cookies]');if(!b)return;e.preventDefault();abrir(true)});
  }
  try{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar()}catch(e){}
})();

(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var WA='5511964330202',hov=matchMedia('(hover:hover)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var bar=$('#bar');if(bar)addEventListener('scroll',function(){var h=document.documentElement,t=h.scrollHeight-h.clientHeight;bar.style.width=(t>0?h.scrollTop/t*100:0)+'%'},{passive:true});
  var mb=$('.menu'),nav=$('nav');
  if(mb&&nav){nav.id=nav.id||'menu-principal';mb.setAttribute('aria-controls',nav.id);addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');mb.setAttribute('aria-expanded',false);mb.focus()}})}
  if(mb){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});$$('nav a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');mb.setAttribute('aria-expanded',false)})})}
  var hero=$('.hero.main'),mark=$('.mark');
  if(hero&&hov&&!calm){hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;hero.style.setProperty('--mx',x+'px');hero.style.setProperty('--my',y+'px');
    if(mark)mark.style.transform='translate('+((x/r.width-.5)*-24)+'px,'+((y/r.height-.5)*-24)+'px) rotate('+((x/r.width-.5)*6)+'deg)'})}
  // palavra que muda no título
  var rot=$('#rot');
  if(rot&&!calm){var W=['trazem clientes','passam confiança','vendem por você','carregam rápido'],n=0;setInterval(function(){rot.classList.add('out');setTimeout(function(){n=(n+1)%W.length;rot.textContent=W[n];rot.classList.remove('out')},350)},2600)}
  // faixa em movimento
  var mq=$('.marq div');if(mq)mq.innerHTML+=mq.innerHTML;
  // planos
  var pl=$('#plans');
  if(pl)pl.innerHTML=(window.PLANOS||[]).map(function(p){return '<article class="plan gl" data-r>'+(p.destaque?'<span class="badge">Mais escolhido</span>':'')+'<h3>'+p.nome+'</h3><p class="d">'+p.desc+'</p><div class="price"><small>a partir de </small>R$ '+p.preco+'<small> '+p.periodo+'</small></div><ul>'+p.itens.map(function(i){return '<li>'+i+'</li>'}).join('')+'</ul><button class="btn'+(p.destaque?'':' solid')+'" data-plano="'+p.nome+'">Quero este plano</button></article>'}).join('');
  // portfólio
  var grid=$('#cards'),P=window.PROJETOS||[];
  if(grid){
    var tags=['Todos'].concat(P.map(function(p){return p.tag}).filter(function(t,i,a){return a.indexOf(t)===i})),chips=$('#chips');
    chips.innerHTML=tags.map(function(t,i){return '<button class="chip" aria-pressed="'+(i==0)+'">'+t+'</button>'}).join('');
    grid.innerHTML=P.map(function(p,i){var th=p.img?'<img src="'+p.img+'" alt="Projeto '+p.titulo+'" loading="lazy">':'<div class="mock v'+(i%3)+'"><i></i><i></i><i></i><i></i><i></i><i></i></div>';
      return '<button class="card gl" data-r data-i="'+i+'" data-tag="'+p.tag+'"><div class="thumb">'+th+'<span class="tag">'+(p.modelo?'Modelo · ':'')+p.tag+'</span></div><div class="meta"><h3>'+p.titulo+'</h3><p>'+p.resumo+'</p></div></button>'}).join('');
    chips.addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;$$('.chip',chips).forEach(function(c){c.setAttribute('aria-pressed',c===b)});
      $$('.card',grid).forEach(function(c){c.hidden=b.textContent!=='Todos'&&c.dataset.tag!==b.textContent})});
    var dlg=$('#modal');
    grid.addEventListener('click',function(e){var c=e.target.closest('.card');if(!c)return;var p=P[c.dataset.i];
      $('.box',dlg).innerHTML='<button class="x" aria-label="Fechar">×</button><span class="sub">'+(p.modelo?'Projeto modelo · ':'')+p.tag+'</span><h3>'+p.titulo+'</h3><p>'+p.resumo+'</p><p>'+p.resultado+'</p>'+(p.link?'<a class="btn solid" href="'+p.link+'" target="_blank" rel="noopener">Ver projeto</a>':'')+'<a class="btn" href="https://wa.me/'+WA+'?text='+encodeURIComponent('Olá! Vi o projeto '+p.titulo+' no site da Cantus Faber e quero algo parecido.')+'">Quero algo parecido</a>';dlg.showModal()});
    dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('.x'))dlg.close()});
  }
  // plano -> formulário
  var f=$('#form');
  document.addEventListener('click',function(e){var b=e.target.closest('[data-plano]');if(!b||!f)return;f.plano.value=b.dataset.plano;$('#contato').scrollIntoView();setTimeout(function(){f.nome.focus({preventScroll:true})},500)});
  // envio do formulário -> /api/contato (Cloudflare Pages Function + banco D1)
  if(f){
    var ok=$('.msg',f),btn=$('button[type=submit]',f),txt=btn.textContent;
    var novoId=function(){try{return crypto.randomUUID()}catch(e){return Date.now().toString(36)+Math.random().toString(36).slice(2,12)}};
    var idem=novoId(); // mesma chave em cada nova tentativa: o servidor nunca grava duas vezes
    var zap='<a href="https://wa.me/'+WA+'">WhatsApp</a>';
    var dizer=function(html,erro){ok.className='msg show';ok.innerHTML=html;ok.dataset.erro=erro?'1':''};
    var limpaErros=function(){$$('[aria-invalid]',f).forEach(function(i){i.removeAttribute('aria-invalid')})};
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(f.dataset.busy)return;               // clique duplo: ignora
      if(!f.checkValidity()){f.reportValidity();return}
      if(navigator.onLine===false){dizer('Você está sem internet agora. Seus dados continuam aqui; é só tentar de novo quando a conexão voltar.',1);return}
      limpaErros();
      f.dataset.busy='1';btn.disabled=true;btn.textContent='Enviando...';dizer('Enviando sua mensagem...',0);
      var ctrl=window.AbortController?new AbortController():null,t=setTimeout(function(){if(ctrl)ctrl.abort()},15000);
      var corpo={nome:f.nome.value,email:f.email.value,telefone:f.telefone.value,plano:f.plano.value,mensagem:f.mensagem.value,aceite:f.aceite.checked,website:f['bot-field'].value,idem:idem};
      fetch('/api/contato',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo),signal:ctrl?ctrl.signal:undefined})
      .then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {s:r.status,j:j}})})
      .then(function(x){
        clearTimeout(t);
        if(x.s>=200&&x.s<300){f.reset();idem=novoId();dizer('Mensagem enviada! Respondemos em até um dia útil. Se preferir, chame no '+zap+'.',0);btn.textContent='Enviada ✓';setTimeout(function(){btn.disabled=false;btn.textContent=txt},4000);delete f.dataset.busy;return}
        delete f.dataset.busy;btn.disabled=false;btn.textContent=txt;
        if(x.s===400&&x.j&&x.j.campos){var m=[],primeiro=null;Object.keys(x.j.campos).forEach(function(k){var c=f[k];if(c&&c.setAttribute){c.setAttribute('aria-invalid','true');primeiro=primeiro||c}m.push(String(x.j.campos[k]))});ok.className='msg show';ok.dataset.erro='1';ok.textContent='Confira: '+m.join(' ');if(primeiro)primeiro.focus();return}
        if(x.s===429){dizer('Muitas tentativas seguidas. Espere alguns minutos e tente de novo, ou chame no '+zap+'.',1);return}
        dizer('Não conseguimos enviar agora. Seus dados continuam aqui, é só tentar de novo. Se preferir, fale no '+zap+' ou por e-mail.',1);
      })
      .catch(function(err){
        clearTimeout(t);delete f.dataset.busy;btn.disabled=false;btn.textContent=txt;
        if(err&&err.name==='AbortError')dizer('A resposta demorou mais que o normal. Sua mensagem pode ter chegado. Pode tentar de novo sem medo, não enviamos em duplicidade. Ou fale no '+zap+'.',1);
        else dizer('Não conseguimos enviar agora. Seus dados continuam aqui, é só tentar de novo. Se preferir, fale no '+zap+' ou por e-mail.',1);
      });
    });
  }
  // brilho que segue o cursor nos cartões
  if(hov)document.addEventListener('pointermove',function(e){var g=e.target.closest&&e.target.closest('.gl');if(!g)return;var r=g.getBoundingClientRect();g.style.setProperty('--x',(e.clientX-r.left)+'px');g.style.setProperty('--y',(e.clientY-r.top)+'px')});
  // entrada suave ao rolar
  var els=$$('[data-r],[data-split]'),cps=$$('[data-cp]');$$('.bento,.plans,.cards,.steps').forEach(function(g){$$('[data-r]',g).forEach(function(c,i){c.style.setProperty('--i',i)})});
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});els.forEach(function(x){io.observe(x)})}else els.forEach(function(x){x.classList.add('in')});
  // blocos com máscara (clip-path): ficam com 1px visível e usam um observador com limite 0, senão o navegador nunca os consideraria "na tela"
  if('IntersectionObserver' in window){var io2=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io2.unobserve(x.target)}})},{threshold:0,rootMargin:'0px 0px -10% 0px'});cps.forEach(function(x){io2.observe(x)})}else cps.forEach(function(x){x.classList.add('in')});
  // ===== página Sobre =====
  var silk=$('#silk');
  if(silk&&silk.getContext){
    var cx=silk.getContext('2d'),box=silk.parentNode,W=0,H=0,dpr=1,ptr={x:-9999,y:-9999,tx:-9999,ty:-9999},t0=0,vis=true,raf=0,last=0;
    var fraco=(navigator.deviceMemory&&navigator.deviceMemory<4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||matchMedia('(max-width:760px)').matches;
    var N=fraco?9:14,STEP=fraco?18:12,FPS=fraco?24:40;
    var tam=function(){var r=box.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,fraco?1:1.5);W=Math.max(1,r.width);H=Math.max(1,r.height);silk.width=Math.round(W*dpr);silk.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0)};
    var onda=function(i,x,t){var b=H*(.1+.85*i/(N-1)),a=H*.05*(1+.5*Math.sin(i*1.7));
      var y=b+a*Math.sin(x*.0042+t*.00031*(1+i*.06)+i*1.3)+a*.6*Math.sin(x*.0091-t*.00022+i*.8);
      var dx=x-ptr.x,dy=b-ptr.y,d2=dx*dx+dy*dy,R=190;if(d2<R*R*4)y+=Math.exp(-d2/(R*R))*H*.09*(dy>0?1:-1)*-1;return y};
    var desenha=function(t){
      cx.clearRect(0,0,W,H);
      for(var i=0;i<N-1;i++){
        var g=cx.createLinearGradient(0,H*(.1+.85*i/(N-1))-H*.06,0,H*(.1+.85*(i+1)/(N-1))+H*.06);
        g.addColorStop(0,'rgba(28,1,12,.0)');g.addColorStop(.35,'rgba(77,12,12,.85)');g.addColorStop(.62,'rgba(138,58,74,.55)');g.addColorStop(.8,'rgba(60,5,15,.9)');g.addColorStop(1,'rgba(28,1,12,0)');
        cx.fillStyle=g;cx.beginPath();
        for(var x=0;x<=W+STEP;x+=STEP)cx.lineTo(x,onda(i,x,t));
        for(var x2=W+STEP;x2>=0;x2-=STEP)cx.lineTo(x2,onda(i+1,x2,t));
        cx.closePath();cx.fill();
      }
    };
    var quadro=function(now){raf=0;if(!vis)return;
      if(now-last>=1000/FPS){last=now;ptr.x+=(ptr.tx-ptr.x)*.12;ptr.y+=(ptr.ty-ptr.y)*.12;desenha(now-t0)}
      raf=requestAnimationFrame(quadro)};
    var liga=function(){if(!raf&&vis&&!calm)raf=requestAnimationFrame(quadro)};
    tam();t0=performance.now();desenha(6000); // um quadro estático já fica bonito (e é o que aparece em "reduzir movimento")
    if(!calm){
      liga();
      if(hov)box.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect();ptr.tx=e.clientX-r.left;ptr.ty=e.clientY-r.top;if(ptr.x<-5000){ptr.x=ptr.tx;ptr.y=ptr.ty}},{passive:true});
      box.addEventListener('pointerleave',function(){ptr.tx=ptr.ty=-9999});
      if('IntersectionObserver' in window)new IntersectionObserver(function(en){vis=en[0].isIntersecting;if(vis)liga()},{threshold:0}).observe(box);
      document.addEventListener('visibilitychange',function(){vis=!document.hidden;if(vis)liga()});
    }
    var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){tam();desenha(calm?6000:performance.now()-t0)},150)});
  }
  // moldura em arco inclina de leve com o mouse
  var arco=$('.arch');
  if(arco&&hov&&!calm){var sh=arco.parentNode;sh.addEventListener('pointermove',function(e){var r=arco.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;arco.style.transform='perspective(900px) rotateY('+(x*9)+'deg) rotateX('+(-y*7)+'deg)'});sh.addEventListener('pointerleave',function(){arco.style.transform=''})}
  // botões magnéticos (só com mouse)
  if(hov&&!calm)$$('.mag').forEach(function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18)+'px,'+((e.clientY-r.top-r.height/2)*.28)+'px)'});b.addEventListener('pointerleave',function(){b.style.transform=''})});
  // salvar currículo em PDF (usa a impressão do navegador, com estilo próprio)
  var pr=$('#imprimir');if(pr)pr.addEventListener('click',function(){window.print()});
})();
