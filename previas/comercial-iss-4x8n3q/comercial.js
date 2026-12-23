/* Playbook Comercial ISS — 7 Portos Prioritários + Funil 3-6-9 (PT/ES) */
const PORTS_PLAYBOOK = [
  {
    name: "Porto de Santos (SP)",
    tier: "Tier 1 · Brasil",
    decisor: "Diretor de Operações, Gerente de TI ou Gerente de Segurança (PFSO)",
    dor: "Operando perto de 90% da capacidade (5,90M TEU em 2025; APS/Portogente dez/26), onde cada segundo de fila no gate trava o giro de caminhões sem área para expandir.",
    gancho: "Validar em 1 faixa de gate (PoC 30 dias) o ganho de velocidade com SecurOS® Cargo + LPR aproveitando câmeras já instaladas.",
    objecoes: "'Já temos portal OCR ou CFTV.' → Resposta: Não exigimos trocar o parque inteiro; o SecurOS® unifica leitura ISO, LPR e auditoria ISPS em faixas secundárias ou de expansão com CAPEX muito menor."
  },
  {
    name: "Porto de Paranaguá — TCP (PR)",
    tier: "Tier 1 · Brasil",
    decisor: "Gerente de Operações Portuárias, Gerente de TI ou Segurança Patrimonial",
    dor: "Recordes sucessivos (11,5M t em 2025; 154,8k TEU em nov/26; 5.502 tomadas reefer) aumentando pressão por rastreabilidade de contêiner refrigerado e segurança de pátio.",
    gancho: "Proximidade imediata de Curitiba (90 km) + experiência direta de 18 anos gerindo TI portuária no Sul para desenhar PoC sem parada operacional.",
    objecoes: "'TI está sobrecarregada.' → Resposta: A PoC roda isolada em 1 faixa piloto com integração leve por webhook/API, sem mexer no core do TOS durante os 30 dias."
  },
  {
    name: "Porto Itapoá (SC)",
    tier: "Tier 1 · Brasil",
    decisor: "Diretor de Tecnologia/Operações ou Head de Segurança/Compliance",
    dor: "Salto de +25% em 2025 (1,50M TEU; receita líquida R$ 1,43 bi), exigindo automação de gate, controle de avarias e segurança perimetral no ritmo do crescimento.",
    gancho: "Unificar OCR de contêiner, UVSS e segurança de trabalho (EPI) em uma só plataforma aberta, pronta para auditoria alfandegária.",
    objecoes: "'Nosso terminal já é muito digitalizado.' → Resposta: Exatamente por isso o SecurOS® agrega onde sistemas isolados não conversam — unindo vídeo forense, UVSS e perímetro IA no mesmo fluxo."
  },
  {
    name: "El Callao (Peru)",
    tier: "Tier 2 · LatAm",
    decisor: "Gerente de Seguridad Física (PBIP/ISPS), Gerente de TI ou Operaciones",
    dor: "3,32M TEU em 2025 e pressão competitiva direta com a entrada de Chancay, exigindo maior agilidade de gate e rigor contra contaminação de carga.",
    gancho: "Demo executiva em espanhol no Simulador de Gate & ISPS + proposta de giro técnico em Lima combinando Callao e Chancay.",
    objecoes: "'Temos padrão global de VMS.' → Resposta: O SecurOS® pode atuar como camada especializada de analítica portuária (Cargo/UVSS) ou substituir módulos de alto TCO."
  },
  {
    name: "Puerto de Chancay (Peru)",
    tier: "Tier 2 · LatAm",
    decisor: "Gerencia de Tecnología/Automatización ou Seguridad Portuaria",
    dor: "Enclave em rápida rampa (270 mil TEU até out/25 e novo plano de expansão aprovado em dez/26), demandando camadas complementares de segurança perimetral, acessos e zonas logísticas anexas.",
    gancho: "Focar tanto o terminal quanto os recintos retroportuários e zonas logísticas adjacentes que se conectam ao hub.",
    objecoes: "'A automação principal já veio pronta.' → Resposta: Nosso foco é complementar áreas de acesso rodoviário, perímetro estendido, EPI e recintos alfandegados satélites."
  },
  {
    name: "Bahía de Cartagena (Colômbia)",
    tier: "Tier 2 · LatAm",
    decisor: "Director de Seguridad (PBIP), TI ou Operaciones (SPRC / Contecar)",
    dor: "4,14M TEU em 2025 com altíssima exigência de rastreabilidade antinarcóticos, inspeção veicular (UVSS) e conformidade internacional.",
    gancho: "Combinar SecurOS® UVSS + Cargo + trilha auditável de vídeo para fortalecer inspeções sem travar o tempo de despacho.",
    objecoes: "'Trabalhamos apenas com integradores locais.' → Resposta: A ISS opera exatamente em conjunto com integradores locais certificados na Colômbia, somando engenharia dedicada de portos."
  },
  {
    name: "Panamá — Colón & Balboa",
    tier: "Tier 2 · LatAm",
    decisor: "VP/Gerente de Operaciones, Seguridad ou Tecnología (hubs transbordo e zonas francas)",
    dor: "Recorde de 9,9M TEU em 2025 (+3,6%, 89,2% transbordo) e forte integração entre portos e zonas francas (tema direto do painel AZFA 2025).",
    gancho: "Conexão natural com a agenda de Zonas Francas Ibero-Americanas (AZFA): unificar controle de acessos, contêineres e segurança perimetral entre porto e zona franca.",
    objecoes: "'Decisão depende de matriz internacional.' → Resposta: Começamos com uma validação técnica local focada em 1 dor operacional específica, gerando business case pronto para aprovação global."
  }
];

const FUNNEL = {
  "pt": [
    {
      "step": "Dia 0 · 1º Contato (3 frases)",
      "canal": "LinkedIn / E-mail / WhatsApp",
      "text": "Olá [Nome], acompanho a operação de [Porto/Terminal] e o desafio de manter o giro de gate rápido sem abrir mão do rigor ISPS e aduaneiro.\nAntes de atuar com videointeligência na ISS (SecurOS®), liderei por 18 anos a área de TI portuária em São Francisco do Sul e sei o peso de cada minuto de fila na operação.\nFaria sentido conversarmos 15 minutos nesta semana para mostrar como terminais estão rodando OCR de contêineres e LPR sobre câmeras já existentes em uma PoC de 30 dias?"
    },
    {
      "step": "Dia 3 · Follow-up de Valor (3 frases)",
      "canal": "E-mail / LinkedIn",
      "text": "Olá [Nome], retomando minha mensagem anterior com um ponto objetivo para [Porto/Terminal].\nPreparei uma simulação rápida de eficiência de gate e conformidade ISPS mostrando o ganho operacional ao unificar leitura de contêiner, placa e perímetro sem trocar o parque de câmeras.\nPosso te mostrar esse cenário ao vivo em 15 minutos na terça ou quinta pela manhã?"
    },
    {
      "step": "Dia 7 · Case & Prova (6 frases)",
      "canal": "E-mail",
      "text": "Olá [Nome], sei que a agenda de operações portuárias raramente dá folga.\nMuitos terminais com quem converso hoje enfrentam o mesmo dilema: volume recorde de carga, pressão da Receita/ISPS e custo alto para expandir portais físicos de OCR.\nNa ISS, usamos a plataforma SecurOS® (já em operação em infraestrutura portuária no Brasil, como na Docas do Ceará) para extrair leitura ISO, LPR e inspeção UVSS direto do vídeo.\nO caminho que mais reduz risco para TI e Operações é uma PoC controlada de 30 dias em apenas 1 faixa de gate, sem interromper o fluxo atual.\nAssim vocês medem taxa de leitura e redução de tempo no próprio ambiente antes de qualquer decisão maior.\nQual horário funciona melhor na próxima semana para alinharmos se essa faixa piloto faz sentido em [Porto/Terminal]?"
    },
    {
      "step": "Dia 14 · Reengajamento Direto (3 frases)",
      "canal": "WhatsApp / LinkedIn",
      "text": "Olá [Nome], estarei com agenda dedicada ao eixo portuário de [Região/Cluster] nas próximas semanas.\nSe o tema automação de gate, OCR de contêiner ou segurança perimetral ISPS estiver no radar de [Porto/Terminal] para os próximos meses, consigo encaixar uma conversa técnica presencial ou remota de 20 minutos.\nFaz sentido reservarmos um espaço ou prefere que eu fale diretamente com o responsável por TI/Segurança?"
    },
    {
      "step": "Dia 21 · Encerramento Elegante (3 frases)",
      "canal": "E-mail / LinkedIn",
      "text": "Olá [Nome], não quero tomar seu tempo caso automação de gate e videointeligência não sejam prioridade agora em [Porto/Terminal].\nVou encerrar esta sequência por aqui para não incomodar, mas deixo meu contato aberto sempre que precisarem avaliar OCR de contêineres, UVSS ou conformidade ISPS.\nDesejo uma excelente temporada de operações seguras e produtivas para toda a equipe."
    }
  ],
  "es": [
    {
      "step": "Día 0 · 1er Contacto (3 frases)",
      "canal": "LinkedIn / Correo / WhatsApp",
      "text": "Hola [Nombre], sigo de cerca la operación de [Puerto/Terminal] y el reto de agilizar el flujo en puertas sin perder rigor PBIP/ISPS ni trazabilidad aduanera.\nAntes de liderar proyectos de videointeligencia para puertos en ISS (SecurOS®), dirigí durante 18 años el área de TI de un puerto en Brasil y conozco de primera mano el impacto de cada minuto de congestión.\n¿Tendría sentido conversar 15 minutos esta semana para mostrarle cómo validar OCR de contenedores y LPR sobre cámaras existentes mediante una PoC de 30 días?"
    },
    {
      "step": "Día 3 · Seguimiento de Valor (3 frases)",
      "canal": "Correo / LinkedIn",
      "text": "Hola [Nombre], retomo mi mensaje anterior con un enfoque práctico para [Puerto/Terminal].\nArmé una simulación breve de eficiencia en puertas y cumplimiento PBIP/ISPS donde unificamos lectura ISO de contenedores, placas y perímetro sin reemplazar toda la infraestructura actual.\n¿Le viene bien revisarlo en vivo en 15 minutos el martes o jueves por la mañana?"
    },
    {
      "step": "Día 7 · Caso y Prueba (6 frases)",
      "canal": "Correo",
      "text": "Hola [Nombre], sé que la agenda operativa en puertos y zonas francas deja muy poco margen.\nVarios operadores de la región con los que converso comparten el mismo desafío: mayor volumen de contenedores, exigencia de seguridad antinarcóticos/PBIP y alto CAPEX en pórticos físicos tradicionales.\nCon la plataforma SecurOS® de ISS integramos reconocimiento ISO de contenedores, LPR, inspección UVSS y analítica perimetral sobre una arquitectura abierta.\nLa forma más segura para TI y Operaciones es ejecutar una PoC controlada de 30 días en un solo carril de puerta, sin detener el tráfico.\nAsí su equipo mide resultados reales en su propia operación antes de evaluar cualquier despliegue mayor.\n¿Qué horario le resulta mejor la próxima semana para evaluar si este piloto aplica a [Puerto/Terminal]?"
    },
    {
      "step": "Día 14 · Reenganche por Cluster (3 frases)",
      "canal": "WhatsApp / LinkedIn",
      "text": "Hola [Nombre], estamos organizando nuestra agenda técnica para el corredor portuario de [País/Cluster] en las próximas semanas.\nSi automatización de puertas, UVSS o seguridad perimetral con IA están en su plan para este ciclo, podemos coordinar una sesión ejecutiva remota o presencial de 20 minutos.\n¿Lo revisamos juntos o prefiere que coordine con su líder de TI o Seguridad?"
    },
    {
      "step": "Día 21 · Cierre Profesional (3 frases)",
      "canal": "Correo / LinkedIn",
      "text": "Hola [Nombre], no quiero insistir si la analítica de video y automatización de puertas no es prioridad hoy para [Puerto/Terminal].\nCierro este seguimiento para respetar su agenda, dejando mi contacto disponible cuando decidan evaluar soluciones de OCR, UVSS o protección PBIP/ISPS.\nLes deseo un excelente ciclo de operaciones seguras y eficientes para todo el equipo."
    }
  ]
};

function renderPorts(tier = "all") {
  const el = document.getElementById("port-playbooks");
  const list = tier === "all" ? PORTS_PLAYBOOK : PORTS_PLAYBOOK.filter(p => p.tier === tier);
  el.innerHTML = list.map(p => `
    <article class="port-card">
      <div class="port-top">
        <h3 style="margin:0;font-size:1.08rem;">${p.name}</h3>
        <span class="badge ${p.tier.includes("Tier 1") ? "b-ok" : "b-blue"}">${p.tier}</span>
      </div>
      <div class="port-grid">
        <div class="port-cell"><strong>Decisor-alvo (cargo)</strong><span>${p.decisor}</span></div>
        <div class="port-cell"><strong>Dor específica (dados Parte 1)</strong><span>${p.dor}</span></div>
        <div class="port-cell"><strong>Gancho executivo</strong><span>${p.gancho}</span></div>
        <div class="port-cell"><strong>Objeção comum &amp; resposta</strong><span>${p.objecoes}</span></div>
      </div>
    </article>`).join("");
}

function renderFunnel(lang = "pt") {
  const el = document.getElementById("funnel-messages");
  el.innerHTML = FUNNEL[lang].map((m, idx) => `
    <article class="msg-card">
      <div class="msg-head">
        <div>
          <strong>${m.step}</strong>
          <span class="badge b-blue" style="margin-left:0.5rem;">${m.canal}</span>
        </div>
        <div>
          <button type="button" class="btn btn-primary btn-sm copy-btn" data-lang="${lang}" data-idx="${idx}">Copiar mensagem</button>
          <span class="copy-ok" id="copied-${lang}-${idx}"></span>
        </div>
      </div>
      <div class="msg-body">${m.text}</div>
    </article>`).join("");

  el.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const txt = FUNNEL[btn.dataset.lang][btn.dataset.idx].text;
      const fb = document.getElementById(`copied-${btn.dataset.lang}-${btn.dataset.idx}`);
      try { await navigator.clipboard.writeText(txt); fb.textContent = "Copiada!"; }
      catch { fb.textContent = "Pronta para copiar."; }
      setTimeout(() => { fb.textContent = ""; }, 3000);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderPorts("all");
  renderFunnel("pt");

  document.querySelectorAll("[data-tier]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-tier]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderPorts(btn.dataset.tier);
    });
  });

  document.querySelectorAll("[data-lang]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-lang]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderFunnel(btn.dataset.lang);
    });
  });

  const m = document.getElementById("terms-modal");
  document.getElementById("open-terms")?.addEventListener("click", () => m?.classList.add("open"));
  document.getElementById("close-terms")?.addEventListener("click", () => m?.classList.remove("open"));
  m?.addEventListener("click", e => { if (e.target === m) m.classList.remove("open"); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") m?.classList.remove("open"); });
});
