document.addEventListener("DOMContentLoaded", function () {

    // MODO ESCURO
    const nav = document.querySelector("nav");

    if (nav) {
        const botaoTema = document.createElement("button");
        botaoTema.id = "botaoTema";
        botaoTema.type = "button";
        nav.appendChild(botaoTema);

        let temaEscuro = localStorage.getItem("tema") === "escuro";

        function atualizarTema() {
            document.body.classList.toggle("modo-escuro", temaEscuro);
            botaoTema.textContent = temaEscuro ? "Modo claro" : "Modo escuro";
        }

        botaoTema.addEventListener("click", function () {
            temaEscuro = !temaEscuro;
            localStorage.setItem("tema", temaEscuro ? "escuro" : "claro");
            atualizarTema();
        });

        atualizarTema();
    }

    // CADASTRO
    const formularioLogin = document.getElementById("formLogin");

    if (formularioLogin) {
        formularioLogin.addEventListener("submit", function (evento) {
            evento.preventDefault();

            const nome = document.getElementById("nome").value.trim();
            const endereco = document.getElementById("endereco").value.trim();
            const email = document.getElementById("email").value.trim();
            const senha = document.getElementById("senha").value;

            if (!nome || !endereco || !email || !senha) {
                alert("Preencha todos os campos.");
                return;
            }

            localStorage.setItem("nomeVisitante", nome);
            localStorage.setItem("cadastroConcluido", "sim");
            window.location.href = "visita.html";
        });
    }

    // FOTOS DOS GATINHOS
    const listaGatinhos = document.getElementById("listaGatinhos");

    if (listaGatinhos) {
        async function carregarGatinhos() {
            try {
                let gatinhos = localStorage.getItem("gatinhosSalvos12");

                if (gatinhos) {
                    gatinhos = JSON.parse(gatinhos);
                } else {
                    const resposta = await fetch("https://cataas.com/api/cats?limit=12");

                    if (!resposta.ok) throw new Error("Erro ao buscar os gatos.");

                    gatinhos = await resposta.json();
                    localStorage.setItem("gatinhosSalvos12", JSON.stringify(gatinhos));
                }

                listaGatinhos.innerHTML = "";

                const nomesGatinhos = [
                    "Amora", "Nina", "Luna", "Mel",
                    "Theo", "Simba", "Lola", "Tom",
                    "Mia", "Chico", "Bento", "Mimi"
                ];

                gatinhos.forEach(function (gatinho, indice) {
                    const id = gatinho._id || gatinho.id;
                    if (!id) return;

                    const card = document.createElement("div");
                    card.className = "card-gatinho";

                    const imagem = document.createElement("img");
                    imagem.src = "https://cataas.com/cat/" + id;
                    imagem.alt = "Foto de um gatinho";
                    imagem.loading = "lazy";

                    const titulo = document.createElement("h3");
                    titulo.textContent = nomesGatinhos[indice] || "Gatinho " + (indice + 1);

                    const botao = document.createElement("a");
                    botao.href = "login.html";
                    botao.textContent = "Quero adotar";

                    card.append(imagem, titulo, botao);
                    listaGatinhos.appendChild(card);
                });

                if (!listaGatinhos.children.length) {
                    listaGatinhos.textContent = "Nenhum gatinho encontrado.";
                }

            } catch (erro) {
                console.error(erro);
                listaGatinhos.textContent = "Não foi possível carregar os gatinhos.";
            }
        }

        carregarGatinhos();
    }

    // AGENDAMENTO DE VISITAS
    const campoData = document.getElementById("dataVisita");
    const campoHorario = document.getElementById("horarioVisita");
    const formularioVisita = document.getElementById("formVisita");
    const mensagem = document.getElementById("mensagemVisita");

    if (campoData && campoHorario && formularioVisita && mensagem) {

        // Criar horários de meia em meia hora
        for (let hora = 8; hora <= 19; hora++) {
            for (let minuto of [0, 30]) {
                if (hora === 19 && minuto === 30) continue;

                const horario = String(hora).padStart(2, "0") + ":" +
                    String(minuto).padStart(2, "0");

                const opcao = document.createElement("option");
                opcao.value = horario;
                opcao.textContent = horario;
                campoHorario.appendChild(opcao);
            }
        }

        // Impedir datas anteriores ao dia atual
        const hoje = new Date();
        campoData.min = hoje.getFullYear() + "-" +
            String(hoje.getMonth() + 1).padStart(2, "0") + "-" +
            String(hoje.getDate()).padStart(2, "0");

        formularioVisita.addEventListener("submit", function (evento) {
            evento.preventDefault();

            const data = campoData.value;
            const horario = campoHorario.value;

            if (!data || !horario || data < campoData.min) {
                mensagem.textContent = "Escolha uma data e um horário válidos.";
                return;
            }

            let visitas = JSON.parse(localStorage.getItem("visitasAgendadas") || "[]");

            visitas.push({
                nome: localStorage.getItem("nomeVisitante") || "Visitante",
                data: data,
                horario: horario,
                status: "Agendada"
            });

            localStorage.setItem("visitasAgendadas", JSON.stringify(visitas));

            mensagem.textContent = "Sua visita foi agendada com sucesso! 🐾";
            formularioVisita.reset();
        });
    }

    // MINHAS VISITAS
    const botaoVisitas = document.getElementById("botaoMinhasVisitas");
    const painelVisitas = document.getElementById("painelMinhasVisitas");
    const listaVisitas = document.getElementById("listaMinhasVisitas");

    if (botaoVisitas && painelVisitas && listaVisitas) {
        botaoVisitas.addEventListener("click", function () {
            painelVisitas.hidden = !painelVisitas.hidden;

            if (painelVisitas.hidden) return;

            listaVisitas.innerHTML = "";

            const visitas = JSON.parse(localStorage.getItem("visitasAgendadas") || "[]");

            if (visitas.length === 0) {
                listaVisitas.textContent = "Você ainda não possui visitas agendadas.";
                return;
            }

            visitas.forEach(function (visita) {
                const cartao = document.createElement("div");
                cartao.className = "cartao-visita";

                cartao.innerHTML = `
                    <h3>Visita agendada</h3>
                    <p>Nome: ${visita.nome || "Visitante"}</p>
                    <p>Data: ${visita.data.split("-").reverse().join("/")}</p>
                    <p>Horário: ${visita.horario}</p>
                    <p>Situação: ${visita.status}</p>
                `;

                listaVisitas.appendChild(cartao);
            });
        });
    }

});
