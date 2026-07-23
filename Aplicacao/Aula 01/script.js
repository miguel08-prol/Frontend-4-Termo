let listaSensores = [];

// Elementos do DOM
const containerSensores = document.getElementById("sensores-container");
const selectFiltro = document.getElementById("filtro-tipo");
const btnAtualizar = document.getElementById("btn-atualizar");
const timestampElem = document.getElementById("timestamp");

const icones = {
  Temperatura: "🌡️",
  Umidade: "💧",
  Pressão: "⏲️"
};

async function carregarDadosJSON() {
  try {
    const resposta = await fetch("sensores.json");
    
    if (!resposta.ok) {
      throw new Error(`Erro de rede ao carregar JSON: ${resposta.statusText}`);
    }

    listaSensores = await resposta.json();
    aplicarFiltroERenderizar();
  } catch (erro) {
    console.error("Erro ao carregar os dados dos sensores:", erro);
    containerSensores.innerHTML = `<p style="color: var(--alert-text); text-align: center; width: 100%;">Erro ao carregar dados dos sensores.</p>`;
  }
}

function renderizarDashboard(sensores) {
  containerSensores.innerHTML = "";

  sensores.forEach(sensor => {
    const card = document.createElement("article");
    card.classList.add("card-sensor");

    if (sensor.status === "critico") {
      card.classList.add("card-alerta");
    }

    card.innerHTML = `
      <div class="card-sensor-header">
        <span class="sensor-tipo">${sensor.tipo}</span>
        <span class="sensor-icone">${icones[sensor.tipo] || "📊"}</span>
      </div>
      <div class="card-sensor-body">
        <h3>${sensor.nome}</h3>
        <p class="sensor-valor">${sensor.valor.toFixed(1)} <small>${sensor.unidade}</small></p>
      </div>
      <div class="card-sensor-footer">
        <button class="btn-historico">Ver Histórico</button>
      </div>
    `;

    containerSensores.appendChild(card);
  });

  atualizarTimestamp();
}

function aplicarFiltroERenderizar() {
  const tipoSelecionado = selectFiltro.value;

  if (tipoSelecionado === "Todos") {
    renderizarDashboard(listaSensores);
  } else {
    const sensoresFiltrados = listaSensores.filter(s => s.tipo === tipoSelecionado);
    renderizarDashboard(sensoresFiltrados);
  }
}

function atualizarValoresSensores() {
  if (listaSensores.length === 0) return;

  listaSensores = listaSensores.map(sensor => {
    const variacao = (Math.random() * 4 - 2);
    let novoValor = parseFloat((sensor.valor + variacao).toFixed(1));

    let novoStatus = sensor.status;
    if (sensor.tipo === "Temperatura") {
      novoStatus = novoValor > 35 ? "critico" : "normal";
    }

    return {
      ...sensor,
      valor: novoValor,
      status: novoStatus
    };
  });

  aplicarFiltroERenderizar();
}

function atualizarTimestamp() {
  const agora = new Date();
  const horazero = num => String(num).padStart(2, '0');
  const horaFormatada = `${horazero(agora.getHours())}:${horazero(agora.getMinutes())}:${horazero(agora.getSeconds())}`;
  
  if (timestampElem) {
    timestampElem.textContent = horaFormatada;
  }
}

selectFiltro.addEventListener("change", aplicarFiltroERenderizar);
btnAtualizar.addEventListener("click", atualizarValoresSensores);

setInterval(atualizarValoresSensores, 30000);

carregarDadosJSON();