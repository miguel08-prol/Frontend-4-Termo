let listaSensores = [];
let historicoSensores = {};
let sensorAtualSidebar = null;

const containerSensores = document.getElementById("sensores-container");
const selectFiltro = document.getElementById("filtro-tipo");
const btnAtualizar = document.getElementById("btn-atualizar");
const timestampElem = document.getElementById("timestamp");

const sidebar = document.getElementById("sidebar-historico");
const sidebarOverlay = document.getElementById("sidebar-overlay");
const sidebarSensorNome = document.getElementById("sidebar-sensor-nome");
const sidebarSensorTipo = document.getElementById("sidebar-sensor-tipo");
const historicoLista = document.getElementById("historico-lista");
const totalRegistrosCount = document.getElementById("total-registros-count");
const statValorAtual = document.getElementById("stat-valor-atual");
const statStatus = document.getElementById("stat-status");
const statMinimo = document.getElementById("stat-minimo");
const statMaximo = document.getElementById("stat-maximo");
const btnFecharSidebar = document.getElementById("btn-fechar-sidebar");
const btnFecharSidebarFooter = document.getElementById("btn-fechar-sidebar-footer");
const btnLimparHistorico = document.getElementById("btn-limpar-historico");

const confirmModal = document.getElementById("confirm-modal");
const confirmSensorNome = document.getElementById("confirm-sensor-nome");
const btnConfirmCancel = document.getElementById("btn-confirm-cancel");
const btnConfirmOk = document.getElementById("btn-confirm-ok");

const icones = {
  Temperatura: "🌡️",
  Umidade: "💧",
  Pressão: "⏲️"
};

function inicializarHistorico(sensores) {
  sensores.forEach(sensor => {
    if (!historicoSensores[sensor.id]) {
      historicoSensores[sensor.id] = [];
    }
  });
}

function adicionarAoHistorico(sensor) {
  if (!historicoSensores[sensor.id]) {
    historicoSensores[sensor.id] = [];
  }

  const now = new Date();
  const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  historicoSensores[sensor.id].push({
    valor: sensor.valor,
    timestamp: timestamp,
    status: sensor.status
  });

  if (historicoSensores[sensor.id].length > 100) {
    historicoSensores[sensor.id] = historicoSensores[sensor.id].slice(-100);
  }
}

async function carregarDadosJSON() {
  try {
    const resposta = await fetch("sensores.json");
    
    if (!resposta.ok) {
      throw new Error(`Erro de rede ao carregar JSON: ${resposta.statusText}`);
    }

    listaSensores = await resposta.json();
    inicializarHistorico(listaSensores);
    
    listaSensores.forEach(sensor => {
      adicionarAoHistorico(sensor);
    });
    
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

    const historico = historicoSensores[sensor.id] || [];
    const ultimoValor = historico.length > 0 ? historico[historico.length - 1].valor : sensor.valor;
    const ultimoStatus = historico.length > 0 ? historico[historico.length - 1].status : sensor.status;

    if (ultimoStatus === "critico") {
      card.classList.add("card-alerta");
    }

    card.innerHTML = `
      <div class="card-sensor-header">
        <span class="sensor-tipo">${sensor.tipo}</span>
        <span class="sensor-icone">${icones[sensor.tipo] || "📊"}</span>
      </div>
      <div class="card-sensor-body">
        <h3>${sensor.nome}</h3>
        <p class="sensor-valor">${ultimoValor.toFixed(1)} <small>${sensor.unidade}</small></p>
        <small style="color: var(--text-dim); font-size: 0.7rem;">${historico.length} registros</small>
      </div>
      <div class="card-sensor-footer">
        <button class="btn-historico" data-id="${sensor.id}">📋 Histórico</button>
      </div>
    `;

    containerSensores.appendChild(card);
  });

  document.querySelectorAll('.btn-historico').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      abrirSidebar(id);
    });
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
    } else if (sensor.tipo === "Umidade") {
      novoStatus = novoValor > 85 ? "critico" : "normal";
    }

    const sensorAtualizado = {
      ...sensor,
      valor: novoValor,
      status: novoStatus
    };

    adicionarAoHistorico(sensorAtualizado);
    return sensorAtualizado;
  });

  if (sidebar.classList.contains('open') && sensorAtualSidebar) {
    const sensorAtualizado = listaSensores.find(s => s.id === sensorAtualSidebar.id);
    if (sensorAtualizado) {
      abrirSidebar(sensorAtualizado.id);
    }
  }

  aplicarFiltroERenderizar();
}

function abrirSidebar(sensorId) {
  const sensor = listaSensores.find(s => s.id === sensorId);
  if (!sensor) return;

  sensorAtualSidebar = sensor;
  const historico = historicoSensores[sensorId] || [];

  sidebarSensorNome.textContent = sensor.nome;
  sidebarSensorTipo.textContent = sensor.tipo;

  const ultimo = historico.length > 0 ? historico[historico.length - 1] : null;
  const valores = historico.map(h => h.valor);
  const min = valores.length > 0 ? Math.min(...valores) : sensor.valor;
  const max = valores.length > 0 ? Math.max(...valores) : sensor.valor;

  statValorAtual.textContent = ultimo ? `${ultimo.valor.toFixed(1)} ${sensor.unidade}` : `${sensor.valor.toFixed(1)} ${sensor.unidade}`;
  statValorAtual.className = 'stat-value' + (ultimo?.status === 'critico' ? ' critico' : '');
  
  const statusText = ultimo?.status === 'critico' ? '⚠️ Crítico' : '✅ Normal';
  statStatus.textContent = statusText;
  statStatus.className = 'stat-value' + (ultimo?.status === 'critico' ? ' critico' : '');
  
  statMinimo.textContent = `${min.toFixed(1)} ${sensor.unidade}`;
  statMaximo.textContent = `${max.toFixed(1)} ${sensor.unidade}`;

  const ultimos10 = historico.slice(-10).reverse();
  totalRegistrosCount.textContent = historico.length;

  if (ultimos10.length === 0) {
    historicoLista.innerHTML = `<li class="historico-vazio">Nenhum registro de histórico disponível.</li>`;
  } else {
    historicoLista.innerHTML = ultimos10.map((entry, index) => `
      <li class="historico-item">
        <div class="item-left">
          <span class="item-index">#${ultimos10.length - index}</span>
          <span class="historico-valor ${entry.status === 'critico' ? 'critico' : ''}">
            ${entry.valor.toFixed(1)} ${sensor.unidade}
            ${entry.status === 'critico' ? '⚠️' : ''}
          </span>
        </div>
        <span class="historico-tempo">${entry.timestamp}</span>
      </li>
    `).join('');
  }

  sidebar.classList.add('open');
  sidebarOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function fecharSidebar() {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.remove('active');
  document.body.style.overflow = '';
  sensorAtualSidebar = null;
}

function abrirConfirmModal() {
  if (!sensorAtualSidebar) return;
  confirmSensorNome.textContent = sensorAtualSidebar.nome;
  confirmModal.classList.add('active');
}

function fecharConfirmModal() {
  confirmModal.classList.remove('active');
}

function confirmarLimparHistorico() {
  if (!sensorAtualSidebar) return;
  
  historicoSensores[sensorAtualSidebar.id] = [];
  adicionarAoHistorico(sensorAtualSidebar);
  
  fecharConfirmModal();
  abrirSidebar(sensorAtualSidebar.id);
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

btnFecharSidebar.addEventListener("click", fecharSidebar);
btnFecharSidebarFooter.addEventListener("click", fecharSidebar);
sidebarOverlay.addEventListener("click", fecharSidebar);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (confirmModal.classList.contains('active')) {
      fecharConfirmModal();
    } else {
      fecharSidebar();
    }
  }
});

btnLimparHistorico.addEventListener("click", abrirConfirmModal);

btnConfirmCancel.addEventListener("click", fecharConfirmModal);
btnConfirmOk.addEventListener("click", confirmarLimparHistorico);
confirmModal.addEventListener("click", (e) => {
  if (e.target === confirmModal) fecharConfirmModal();
});

setInterval(atualizarValoresSensores, 30000);

carregarDadosJSON();