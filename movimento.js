/* O movimento das páginas: aparecer, cenas, passos, perguntas, cabeçalho e barra. MOVIMENTO = false desliga tudo;
   com menos movimento no sistema, a versão suave (decisão de 09/11/2026); sem script, tudo à vista e parado. */
(function () {
  "use strict";
  var MOVIMENTO = true;  // a chave única

  var html = document.documentElement;
  var reduzido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!MOVIMENTO) { html.setAttribute("data-movimento", "desligado"); }
  else if (reduzido) { html.setAttribute("data-movimento", "suave"); }
  var semMovimento = html.getAttribute("data-movimento") === "desligado";
  var temObservador = "IntersectionObserver" in window;

  // 1. Aparecer ao entrar na tela, uma vez; o que já está na tela aparece na hora.
  var aparecem = Array.prototype.slice.call(document.querySelectorAll(".aparece"));
  var alturaDaTela = window.innerHeight || html.clientHeight;
  aparecem.forEach(function (elemento) {
    var caixa = elemento.getBoundingClientRect();
    if (semMovimento || !temObservador || caixa.top < alturaDaTela * 0.92) { elemento.classList.add("visivel"); }
  });
  html.classList.add("js");
  if (temObservador && !semMovimento) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) { entrada.target.classList.add("visivel"); observador.unobserve(entrada.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    aparecem.forEach(function (elemento) { if (!elemento.classList.contains("visivel")) { observador.observe(elemento); } });
  }

  // 1b. As cenas e a maquete do topo esperam o bloco passar de 65% da tela; no fim da página, tudo entra em foco (L6).
  var focaveis = aparecem.concat(Array.prototype.slice.call(document.querySelectorAll(".maquete--emissor")));
  if (temObservador && !semMovimento) {
    var focar = function (entradas, obs) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) { entrada.target.classList.add("em-foco"); obs.unobserve(entrada.target); }
      });
    };
    var meioDaTela = new IntersectionObserver(focar, { rootMargin: "0px 0px -35% 0px" });
    focaveis.forEach(function (elemento) { meioDaTela.observe(elemento); });
    var noFim = function () {
      if (window.innerHeight + window.scrollY < html.scrollHeight - 4) { return; }
      focaveis.forEach(function (elemento) {
        if (elemento.getBoundingClientRect().top < window.innerHeight) { elemento.classList.add("em-foco"); }
      });
    };
    window.addEventListener("scroll", noFim, { passive: true });
    noFim();
  } else {
    focaveis.forEach(function (elemento) { elemento.classList.add("em-foco"); });
  }

  // 2. Como funciona: o passo no meio da tela acende e troca a tela ao lado.
  var passos = Array.prototype.slice.call(document.querySelectorAll(".passo"));
  var telas = Array.prototype.slice.call(document.querySelectorAll(".passos__tela .mini"));
  function ativar(indice) {
    passos.forEach(function (passo, i) { passo.classList.toggle("ativo", i === indice); });
    telas.forEach(function (tela, i) { tela.classList.toggle("ativa", i === indice); });
  }
  if (passos.length) {
    ativar(0);
    if (temObservador) {
      var observadorDosPassos = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) { ativar(passos.indexOf(entrada.target)); }
        });
      }, { rootMargin: "-40% 0px -45% 0px" });
      passos.forEach(function (passo) { observadorDosPassos.observe(passo); });
    }
  }

  // 3. Perguntas: o link #p3 chega com a pergunta aberta e à vista; abrir uma põe o endereço dela na barra (L7).
  Array.prototype.forEach.call(document.querySelectorAll(".pergunta__botao"), function (botao) {
    botao.addEventListener("click", function () {
      var aberta = botao.closest(".pergunta").classList.toggle("aberta");
      botao.setAttribute("aria-expanded", aberta ? "true" : "false");
      if (window.history && history.replaceState) {
        history.replaceState(null, "", aberta ? "#" + botao.getAttribute("aria-controls") : location.pathname + location.search);
      }
    });
  });
  function abrirPeloEndereco() {
    var corpo = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
    if (!corpo || !corpo.classList.contains("pergunta__corpo")) { return; }
    var pergunta = corpo.closest(".pergunta");
    pergunta.classList.add("aberta");
    pergunta.querySelector(".pergunta__botao").setAttribute("aria-expanded", "true");
    pergunta.scrollIntoView({ block: "start" });
  }
  abrirPeloEndereco();
  window.addEventListener("hashchange", abrirPeloEndereco);
  // o navegador ainda rola até a resposta ao carregar: rola de novo até a pergunta
  window.addEventListener("load", function () { window.requestAnimationFrame(abrirPeloEndereco); });

  // 4. Cabeçalho: linha e sombra ao rolar; no celular, some ao descer e volta ao subir ou pelo "Mostrar menu".
  var cabecalho = document.querySelector(".cabecalho");
  if (cabecalho) {
    var celular = window.matchMedia("(max-width: 47.99rem) and (min-height: 32.01rem)"), antes = window.scrollY;
    var marcar = function () {
      var y = window.scrollY;
      cabecalho.classList.toggle("rolou", y > 8);
      if (!celular.matches || y < cabecalho.offsetHeight) { cabecalho.classList.remove("recolhido"); }
      else if (y > antes + 6) { cabecalho.classList.add("recolhido"); }
      else if (y < antes - 6) { cabecalho.classList.remove("recolhido"); }
      antes = y;
    };
    window.addEventListener("scroll", marcar, { passive: true });
    marcar();
    var mostrar = cabecalho.querySelector(".cabecalho__mostrar");
    if (mostrar) { mostrar.addEventListener("click", function () { cabecalho.classList.remove("recolhido"); }); }
  }

  // 5. No celular, a barra do pé só aparece depois que o botão do topo sai da tela.
  var topo = document.querySelector(".destaque__acoes .botao"), barra = document.querySelector(".barra-celular");
  if (topo && barra && temObservador) {
    barra.classList.add("recolhida");
    new IntersectionObserver(function (e) { barra.classList.toggle("recolhida", e[0].isIntersecting); }).observe(topo);
  }
})();
