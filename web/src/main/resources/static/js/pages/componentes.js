// Guia de componentes: monta os exemplos com as mesmas funções que as telas vão usar.
// As linhas têm o formato de PedidoLinha (backend) + descricao, que ainda falta na PedidoLinha.
import { api } from '../api.js';
import { icone } from '../icons.js';
import { el } from '../utils/dom.js';
import { valorOu, normalizar } from '../utils/texto.js';
import { formatarData } from '../utils/datas.js';
import { rotulo, ROTULOS } from '../utils/rotulos.js';
import { pontoStatus, chipPrioridade } from '../componentes/chips.js';
import { estadoVazio, linhaUnica } from '../componentes/estados.js';
import { abrirDialogo, fecharDialogo, FECHADO } from '../componentes/dialogos.js';
import { configurarAbas, atualizarContadores, abaAtiva, configurarBusca } from '../componentes/barra-ferramentas.js';
import { marcarErro, limparErros } from '../componentes/formularios.js';
import { avisar } from '../componentes/avisos.js';

const PEDIDOS = [
    { id: 5, descricao: 'Troca dos chips de memória', tipoPedido: 'EQUIPAMENTO', nomeSolicitante: 'Juliano Rocha', prioridade: 'URGENTE', status: 'PENDENTE', totalItens: 2, dataPedido: '2026-10-20T09:12:00' },
    { id: 4, descricao: 'Filamento PLA para a impressora 3D', tipoPedido: 'USO_GERAL', nomeSolicitante: null, prioridade: 'ALTA', status: 'APROVADO', totalItens: 1, dataPedido: '2026-10-18T16:40:00' },
    { id: 3, descricao: null, tipoPedido: 'EQUIPAMENTO', nomeSolicitante: 'Mariana Costa', prioridade: 'MEDIA', status: 'CONCLUIDO', totalItens: 3, dataPedido: '2026-10-10T11:05:00' },
    { id: 2, descricao: 'Placa de vídeo para o cluster', tipoPedido: 'EQUIPAMENTO', nomeSolicitante: 'Mariana Costa', prioridade: 'BAIXA', status: 'REPROVADO', totalItens: 1, dataPedido: '2026-10-02T08:30:00' }
];

const dom = {
    tbody: document.getElementById('tbody'),
    rodape: document.getElementById('rodape-tabela'),
    abas: document.getElementById('abas'),
    busca: document.getElementById('busca'),
    modal: document.getElementById('modal'),
    form: document.getElementById('form-exemplo'),
    painel: document.getElementById('painel')
};

let termo = '';

function linhaPedido(p) {
    return el('tr', {},
        el('td', { class: 'mono nowrap', text: `#${p.id}` }),
        el('td', { class: 'trunc principal' }, valorOu(p.descricao, 'Sem descrição')),
        el('td', {}, valorOu(p.nomeSolicitante)),
        el('td', {}, el('span', { class: 'lb-tag' }, icone(p.tipoPedido === 'EQUIPAMENTO' ? 'box' : 'inbox'), rotulo('tipoPedido', p.tipoPedido))),
        el('td', {}, chipPrioridade(p.prioridade)),
        el('td', {}, pontoStatus('statusPedido', p.status)),
        el('td', { class: 'num', text: p.totalItens }),
        el('td', { class: 'nowrap muted', text: formatarData(p.dataPedido) }),
        el('td', { class: 'acoes' },
            el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Visualizar pedido ${p.id}`, onclick: () => abrirPainel(p) }, icone('eye')),
            el('button', { type: 'button', class: 'lb-iconbtn', 'aria-label': `Editar pedido ${p.id}`, onclick: () => abrirDialogo(dom.modal) }, icone('edit'))
        )
    );
}

function renderizarTabela() {
    const filtro = abaAtiva(dom.abas);
    const visiveis = PEDIDOS
        .filter(p => filtro === 'TODOS' || p.status === filtro)
        .filter(p => !termo || normalizar(`${p.id} ${p.descricao ?? ''} ${p.nomeSolicitante ?? ''}`).includes(termo));

    if (!visiveis.length) {
        linhaUnica(dom.tbody, estadoVazio({ icone: 'search', titulo: 'Nenhum pedido encontrado', texto: 'Mude o filtro ou a busca.' }));
    } else {
        dom.tbody.replaceChildren(...visiveis.map(linhaPedido));
    }
    dom.rodape.textContent = `${visiveis.length} de ${PEDIDOS.length} pedidos`;
}

function contarPorStatus() {
    const contagens = { TODOS: PEDIDOS.length };
    PEDIDOS.forEach(p => { contagens[p.status] = (contagens[p.status] ?? 0) + 1; });
    atualizarContadores(dom.abas, contagens);
}

function campoDetalhe(rotuloCampo, valor) {
    return el('div', {}, el('dt', { text: rotuloCampo }), el('dd', {}, valor));
}

function abrirPainel(p) {
    document.getElementById('painel-titulo').textContent = p.descricao ?? 'Sem descrição';
    document.querySelector('#painel .sobre').textContent = `PEDIDO #${p.id}`;
    document.getElementById('painel-chips').replaceChildren(
        chipPrioridade(p.prioridade), pontoStatus('statusPedido', p.status),
        el('span', { class: 'lb-tag' }, icone('box'), rotulo('tipoPedido', p.tipoPedido))
    );
    document.getElementById('painel-dados').replaceChildren(
        campoDetalhe('Solicitante', valorOu(p.nomeSolicitante)),
        campoDetalhe('Data do pedido', valorOu(formatarData(p.dataPedido))),
        campoDetalhe('Itens', valorOu(p.totalItens)),
        campoDetalhe('Respondido por', valorOu(null, 'Ainda sem resposta'))
    );
    abrirDialogo(dom.painel);
}

function mostrarVitrine() {
    const status = document.getElementById('status');
    ['statusPedido', 'statusManutencao', 'statusUnidade', 'statusUsuario'].forEach(dominio => {
        Object.keys(ROTULOS[dominio]).forEach(valor => status.append(pontoStatus(dominio, valor)));
    });

    document.getElementById('chips').append(
        ...Object.keys(ROTULOS.prioridade).map(chipPrioridade),
        el('span', { class: 'lb-type', text: 'Notebook' }),
        el('span', { class: 'lb-role lb-role--gerente' }, icone('shield'), 'Gerente'),
        el('span', { class: 'lb-role' }, icone('wrench'), 'Técnico'),
        el('span', { class: 'lb-due lb-due--late', text: 'Vencida' }),
        el('span', { class: 'lb-due lb-due--soon', text: 'Em 3 dias' }),
        el('span', { class: 'lb-due lb-due--ok', text: 'Em 25 dias' })
    );

    document.getElementById('vazio').append(estadoVazio({
        icone: 'inbox',
        titulo: 'Nenhum pedido em andamento',
        texto: 'Quando alguém abrir um pedido, ele aparece aqui.',
        acao: { rotulo: 'Novo pedido', aoClicar: () => abrirDialogo(dom.modal) }
    }));
}

dom.form.addEventListener('submit', evento => {
    evento.preventDefault();
    limparErros(dom.form);
    const equipamento = dom.form.elements.idEquipamento;
    if (!equipamento.value) {
        marcarErro(equipamento, 'Escolha o equipamento do item.');
        equipamento.focus();
        return;
    }
    fecharDialogo(dom.modal);
    avisar('Pedido salvo (exemplo, nada foi enviado).');
});
dom.modal.addEventListener(FECHADO, () => limparErros(dom.form));

document.getElementById('btn-modal').addEventListener('click', () => abrirDialogo(dom.modal));
document.getElementById('btn-toast-ok').addEventListener('click', () => avisar('Pedido aprovado.'));
document.getElementById('btn-toast-erro').addEventListener('click', () => avisar('Só pedidos PENDENTES podem ser editados.', 'erro'));

// Prova da integração: web (8081) -> /api repassado -> backend (8080)
document.getElementById('btn-backend').addEventListener('click', async () => {
    try {
        const contagem = await api.get('/api/usuarios/contagem');
        avisar(`Backend respondeu: ${contagem.total} usuários (${contagem.ativos} ativos).`);
    } catch (erro) {
        avisar(erro.message, 'erro');
    }
});

configurarAbas(dom.abas, renderizarTabela);
configurarBusca(dom.busca, valor => { termo = valor; renderizarTabela(); });
contarPorStatus();
renderizarTabela();
mostrarVitrine();
