/* Os endereços antigos (build.html, para-quem-e.html) levam ao novo, que é o canônico da página, com a âncora
   junto: o link #duvidas da Política de privacidade 1.1 chega às Dúvidas. Sem script, o refresh leva ao topo. */
(function () {
  "use strict";
  var canonico = document.querySelector('link[rel="canonical"]');
  if (canonico) { location.replace(canonico.href + location.hash); }
})();
