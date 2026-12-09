/* Formulario de diagnóstico: guarda la consulta en Netlify Forms y abre WhatsApp
   con los datos ya escritos. También avisa al píxel de Meta (si está instalado). */
(function(){
  var WA = '5493541635868';
  function track(evento, datos){
    try { if (window.fbq) window.fbq('track', evento, datos || {}); } catch(e){}
  }
  // Cada clic a WhatsApp queda registrado como "Contact" con el lugar de la página
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[data-wa]');
    if (a) track('Contact', {content_name: a.getAttribute('data-wa')});
  });

  var form = document.querySelector('form[name="diagnostico"]');
  if (!form) return;
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var f = new FormData(form);
    var texto = 'Hola Leo, soy ' + f.get('nombre') + ' de ' + f.get('agencia') +
      '. Quiero mi diagnóstico gratis. Vendedores: ' + f.get('vendedores') +
      '. Inversión mensual en publicidad: ' + f.get('inversion') + '.';
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(texto);
    var win = window.open(url, '_blank');
    fetch('/', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body: new URLSearchParams(f).toString()}).catch(function(){});
    track('Lead', {content_name: 'diagnostico', vendedores: f.get('vendedores')});
    if (!win) window.location.href = url;
    var ok = document.createElement('p');
    ok.className = 'form-ok';
    ok.textContent = '¡Listo! Te abrimos WhatsApp para terminar de coordinar.';
    form.replaceChildren(ok);
  });
})();
