document.addEventListener("DOMContentLoaded", function () {
  iniciarRelogio();
  marcarLinkAtivo();
  configurarMascaraCPF();
  configurarMascaraTelefone();
  configurarFormularioAgendamento();
  configurarDataMinimaAgendamento();
  configurarEnvioFormulario("formCadastro", "Cadastro realizado com sucesso!", "Obrigado por cadastrar você e seu pet. Em breve entraremos em contato para confirmar os dados.");
  configurarEnvioFormulario("formAgendamento", "Agendamento confirmado!", "Seu horário foi reservado. Você receberá uma confirmação por e-mail ou telefone.");
});

function iniciarRelogio() {
  const elemento = document.getElementById("relogio-data");
  if (!elemento) return; // a página pode não ter esse elemento

  function atualizar() {
    const agora = new Date();

    const dataFormatada = agora.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const horaFormatada = agora.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    elemento.textContent = dataFormatada + " - " + horaFormatada;
  }

  atualizar();
  setInterval(atualizar, 1000);
}

function marcarLinkAtivo() {
  const paginaAtual = window.location.pathname.split("/").pop() || "index.html";
  const links = document.querySelectorAll(".navbar-nav .nav-link");

  links.forEach(function (link) {
    const href = link.getAttribute("href");
    if (href === paginaAtual) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
}

function configurarMascaraCPF() {
  const campoCpf = document.getElementById("cpf");
  if (!campoCpf) return;

  campoCpf.addEventListener("input", function () {
    let valor = campoCpf.value.replace(/\D/g, ""); // remove tudo que não é número
    valor = valor.substring(0, 11); // CPF tem 11 dígitos

    if (valor.length > 9) {
      valor = valor.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, "$1.$2.$3-$4");
    } else if (valor.length > 6) {
      valor = valor.replace(/(\d{3})(\d{3})(\d{1,3})/, "$1.$2.$3");
    } else if (valor.length > 3) {
      valor = valor.replace(/(\d{3})(\d{1,3})/, "$1.$2");
    }

    campoCpf.value = valor;
  });
}

function configurarMascaraTelefone() {
  const campoTelefone = document.getElementById("telefone");
  if (!campoTelefone) return;

  campoTelefone.addEventListener("input", function () {
    let valor = campoTelefone.value.replace(/\D/g, "");
    valor = valor.substring(0, 11);

    if (valor.length > 10) {
      valor = valor.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
    } else if (valor.length > 6) {
      valor = valor.replace(/(\d{2})(\d{4})(\d{1,4})/, "($1) $2-$3");
    } else if (valor.length > 2) {
      valor = valor.replace(/(\d{2})(\d{1,4})/, "($1) $2");
    } else if (valor.length > 0) {
      valor = valor.replace(/(\d{1,2})/, "($1");
    }

    campoTelefone.value = valor;
  });
}

function configurarFormularioAgendamento() {
  const radiosForma = document.querySelectorAll('input[name="formaAtendimento"]');
  const blocoEndereco = document.getElementById("bloco-endereco-busca");

  if (radiosForma.length > 0 && blocoEndereco) {
    radiosForma.forEach(function (radio) {
      radio.addEventListener("change", function () {
        if (this.value === "tele-busca") {
          blocoEndereco.classList.remove("d-none");
          document.getElementById("enderecoBusca").setAttribute("required", "required");
        } else {
          blocoEndereco.classList.add("d-none");
          document.getElementById("enderecoBusca").removeAttribute("required");
        }
      });
    });
  }

  const checkBanho = document.getElementById("servicoBanho");
  const checkTosa = document.getElementById("servicoTosa");
  const resumoValor = document.getElementById("resumo-valor");

  function atualizarResumo() {
    if (!resumoValor) return;
    let total = 0;
    if (checkBanho && checkBanho.checked) total += 80;
    if (checkTosa && checkTosa.checked) total += 70;

    const radioMarcado = document.querySelector('input[name="formaAtendimento"]:checked');
    if (radioMarcado && radioMarcado.value === "tele-busca") {
      total += 25; // taxa de tele-busca
    }

    resumoValor.textContent = total > 0
      ? "Valor estimado: R$ " + total.toFixed(2).replace(".", ",")
      : "Selecione ao menos um serviço para ver o valor estimado.";
  }

  [checkBanho, checkTosa, ...radiosForma].forEach(function (elemento) {
    if (elemento) elemento.addEventListener("change", atualizarResumo);
  });

  atualizarResumo();
}

function configurarDataMinimaAgendamento() {
  const campoData = document.getElementById("dataAgendamento");
  if (!campoData) return;

  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  campoData.setAttribute("min", `${ano}-${mes}-${dia}`);
}

function configurarEnvioFormulario(idFormulario, tituloModal, mensagemModal) {
  const formulario = document.getElementById(idFormulario);
  if (!formulario) return;

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    if (!formulario.checkValidity()) {
      formulario.classList.add("was-validated");
      return;
    }

    document.getElementById("modalConfirmacaoTitulo").textContent = tituloModal;
    document.getElementById("modalConfirmacaoMensagem").textContent = mensagemModal;

    const modalElemento = document.getElementById("modalConfirmacao");
    const modalBootstrap = new bootstrap.Modal(modalElemento);
    modalBootstrap.show();

    formulario.reset();
    formulario.classList.remove("was-validated");

    configurarDataMinimaAgendamento();
    const resumoValor = document.getElementById("resumo-valor");
    if (resumoValor) {
      resumoValor.textContent = "Selecione ao menos um serviço para ver o valor estimado.";
    }
    const blocoEndereco = document.getElementById("bloco-endereco-busca");
    if (blocoEndereco) {
      blocoEndereco.classList.add("d-none");
    }
  });
}
