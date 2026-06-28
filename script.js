const btnCalcular = document.getElementById("btnCalcular");
btnCalcular.addEventListener("click", calcularRescisao);

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function diferencaDatas(dataInicio, dataFim) {
    let anos = dataFim.getFullYear() - dataInicio.getFullYear();
    let meses = dataFim.getMonth() - dataInicio.getMonth();
    let dias = dataFim.getDate() - dataInicio.getDate();

    if (dias < 0) {
        meses--;
        const ultimoMes = new Date(dataFim.getFullYear(), dataFim.getMonth(), 0).getDate();
        dias += ultimoMes;
    }
    if (meses < 0) {
        anos--;
        meses += 12;
    }
    return { anos, meses, dias };
}

function calcularINSS(valor) {
    if (valor <= 1518) return valor * 0.075;
    if (valor <= 2793.88) return valor * 0.09;
    if (valor <= 4190.83) return valor * 0.12;
    return valor * 0.14;
}

function toggleContratoExperiencia(admissao, demissao) {
    const diasTrabalhados = Math.floor((demissao - admissao) / (1000 * 60 * 60 * 24));
    const prazoMaximo = 90; // limite legal do contrato de experiência
    const campo = document.getElementById("contratoExperiencia");
    if (diasTrabalhados <= prazoMaximo) {
        campo.style.display = "block"; // mostra o campo
    } else {
        campo.style.display = "none";  // esconde o campo
    }
}

function calcularRescisao() {
    const salario = parseFloat(document.getElementById("salario").value);
    const admissao = new Date(document.getElementById("admissao").value);
    const demissao = new Date(document.getElementById("demissao").value);
    const tipo = document.getElementById("tipoRescisao").value;
    const feriasVencidas = document.getElementById("feriasVencidas").value;

    if (isNaN(salario) || !admissao || !demissao) {
        alert("Preencha todos os campos.");
        return;
    }
    if (demissao <= admissao) {
        alert("A data de desligamento deve ser posterior à admissão.");
        return;
    }

    toggleContratoExperiencia(admissao, demissao);

    const tempo = diferencaDatas(admissao, demissao);
    const anos = tempo.anos, meses = tempo.meses, dias = tempo.dias;
    const tempoTexto = `${anos} ano(s), ${meses} mês(es) e ${dias} dia(s)`;

    const diasTrabalhados = Math.floor((demissao - admissao) / (1000 * 60 * 60 * 24));
    const diasContrato = parseInt(document.getElementById("diasContrato")?.value || 0);
    let dentroExperiencia = diasContrato > 0 && diasTrabalhados <= diasContrato;

    // Saldo de salário
    const diasMes = new Date(demissao.getFullYear(), demissao.getMonth() + 1, 0).getDate();
    const saldoSalario = (salario / diasMes) * demissao.getDate();

    // 13º proporcional
    const mesesAno = demissao.getMonth() + 1;
    let decimoTerceiro = (salario / 12) * mesesAno;

    // Férias proporcionais + 1/3
    const mesesFerias = (anos * 12) + meses;
    let feriasProporcionais = (salario / 12) * (mesesFerias % 12);
    let tercoConstitucional = feriasProporcionais / 3;

    // Férias vencidas
    let valorFeriasVencidas = 0;
    if (feriasVencidas === "sim") {
        valorFeriasVencidas = salario + (salario / 3);
    }

    // FGTS
    const totalMeses = (anos * 12) + meses;
    const fgts = salario * 0.08 * totalMeses;

    // Aviso prévio e multa FGTS
    let avisoPrevio = 0;
    let multaFgts = 0;

    if (dentroExperiencia) {
        if (tipo === "expFim") {
            avisoPrevio = 0;
        } else if (tipo === "expEmpresa") {
            const diasRestantes = diasContrato - diasTrabalhados;
            if (diasRestantes > 0) {
                avisoPrevio = (salario / 30) * (diasRestantes / 2);
            }
            multaFgts = fgts * 0.40;
        } else if (tipo === "expFuncionario") {
            avisoPrevio = 0;
            multaFgts = 0;
        }
    } else {
        if (tipo === "semJusta") {
            avisoPrevio = (salario / 30) * 30;
            multaFgts = fgts * 0.40;
        } else if (tipo === "comJusta") {
            avisoPrevio = 0;
            multaFgts = 0;
        } else if (tipo === "pedido") {
            avisoPrevio = 0;
            multaFgts = 0;
        }
    }

    // Total bruto
    let totalBruto = saldoSalario + avisoPrevio + decimoTerceiro + feriasProporcionais + tercoConstitucional + valorFeriasVencidas + multaFgts;

    // INSS
    const inss = calcularINSS(totalBruto);
    const totalLiquido = totalBruto - inss;

    // Atualiza tela
    document.getElementById("tempoEmpresa").innerText = tempoTexto;
    document.getElementById("saldoSalario").innerText = formatarMoeda(saldoSalario);
    document.getElementById("avisoPrevio").innerText = formatarMoeda(avisoPrevio);
    document.getElementById("decimoTerceiro").innerText = formatarMoeda(decimoTerceiro);
    document.getElementById("feriasProporcionais").innerText = formatarMoeda(feriasProporcionais + valorFeriasVencidas);
    document.getElementById("tercoConstitucional").innerText = formatarMoeda(tercoConstitucional);
    document.getElementById("fgts").innerText = formatarMoeda(fgts);
    document.getElementById("multaFgts").innerText = formatarMoeda(multaFgts);
    document.getElementById("totalBruto").innerText = formatarMoeda(totalBruto);
    document.getElementById("totalLiquido").innerText = formatarMoeda(totalLiquido);
    document.getElementById("resultado").classList.add("fade-in");
}
