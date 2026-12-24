(function () {
  // Planeje sua safra · interação por nicho (insumos agrícolas) · sem doses nem preços
  var box = document.getElementById("planeje-safra");
  if (!box) return;
  var data = {
    milho: {
      plantio: ["Preparo do solo e adubação de base", [
        "Corretivos do solo e adubos para o preparo antes da semeadura.",
        "Fertilizantes para a nutrição inicial da lavoura de milho.",
        "Orientação técnica para planejar os insumos da safra."]],
      desenvolvimento: ["Acompanhamento da lavoura de milho", [
        "Assistência técnica na lavoura durante o desenvolvimento da cultura.",
        "Avaliação da necessidade de fertilizantes e defensivos agrícolas com o consultor.",
        "Apoio para decisões de manejo ao longo do ciclo."]],
      colheita: ["Colheita e fechamento da safra de milho", [
        "Assistência técnica até a colheita.",
        "Conversa com o consultor sobre o resultado da safra e o planejamento da próxima.",
        "A Siloti também atua no recebimento e na industrialização do milho."]]
    },
    soja: {
      plantio: ["Preparo do solo e adubação de base", [
        "Corretivos do solo e adubos para o preparo antes da semeadura.",
        "Fertilizantes para a nutrição inicial da lavoura de soja.",
        "Orientação técnica para planejar os insumos da safra."]],
      desenvolvimento: ["Acompanhamento da lavoura de soja", [
        "Assistência técnica na lavoura durante o desenvolvimento da cultura.",
        "Avaliação da necessidade de fertilizantes e defensivos agrícolas com o consultor.",
        "Apoio para decisões de manejo ao longo do ciclo."]],
      colheita: ["Colheita e fechamento da safra de soja", [
        "Assistência técnica até a colheita.",
        "Conversa com o consultor sobre o resultado da safra e o planejamento da próxima.",
        "A Siloti também comercializa soja no atacado."]]
    }
  };
  var order = ["plantio", "desenvolvimento", "colheita"];
  var names = { milho: "Milho", soja: "Soja", plantio: "Plantio", desenvolvimento: "Desenvolvimento", colheita: "Colheita" };
  var result = document.getElementById("safra-result");
  function val(n) { var el = box.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : null; }
  function render(animate) {
    var c = val("safra-cultura"), e = val("safra-etapa");
    var d = data[c][e];
    document.getElementById("safra-kicker").textContent = names[c] + " · " + names[e];
    document.getElementById("safra-title").textContent = d[0];
    document.getElementById("safra-list").innerHTML = d[1].map(function (t) { return "<li>" + t + "</li>"; }).join("");
    var idx = order.indexOf(e);
    box.querySelectorAll(".safra-steps li").forEach(function (li, i) {
      li.classList.toggle("done", i < idx);
      li.classList.toggle("on", i === idx);
    });
    if (animate) { result.classList.remove("swap"); void result.offsetWidth; result.classList.add("swap"); }
  }
  box.querySelectorAll('input[type="radio"]').forEach(function (r) {
    r.addEventListener("change", function () {
      render(true);
    });
  });
  render(false);
})();
