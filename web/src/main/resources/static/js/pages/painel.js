// Meu Painel: responde "está tudo bem? o que eu preciso fazer agora?" (docs/design-system/o-que-mostrar.md).
// Quatro chamadas em paralelo; cada bloco se vira sozinho se a sua falhar.
//   /api/manutencoes/contagem      -> urgentes em aberto (regra do backend)
//   /api/manutencoes?filtro=total  -> chamados abertos, próximos agendamentos, chamado de cada unidade parada
//   /api/pedidos?status=PENDENTE   -> fila de pedidos (Solicitante e Operador veem só os seus, em /meus)
//   /api/equipamentos              -> unidades operacionais e fora de operação
import { api } from '../api.js';
import { icone } from '../icons.js';
import { sessao } from '../sessao.js';
import { el } from '../utils/dom.js';
import { tempoDesde, formatarData, hojeIso, diasEntre, dataPorExtenso } from '../utils/datas.js';
import { rotulo } from '../utils/rotulos.js';
import { chipPrioridade, pontoStatus, seloAgendamento } from '../componentes/chips.js';
import { estadoVazio, carregando } from '../componentes/estados.js';

const SO_OS_MEUS = ['SOLICITANTE', 'OPERADOR'].includes(sessao.nivel());
const EM_ABERTO = ['ABERTA', 'EM_ANDAMENTO'];
const PESO_PRIORIDADE = { URGENTE: 0, ALTA: 1, MEDIA: 2, BAIXA: 3 };
const JANELA_AGENDAMENTO_DIAS = 30;
const MAX_LINHAS = { agendamentos: 6, pedidos: 3, fora: 5 };

const dom = {
    subtitulo: document.querySelector('.lb-top p'),
    agendamentos: document.getElementById('agendamentos'),
    pedidos: document.getElementById('pedidos'),
    fora: document.getElementById('fora'),
    tituloPedidos: document.getElementById('titulo-pedidos'),
    linkFila: document.getElementById('link-fila')
};

function faixa(chave, numero, legenda, alerta = false) {
    document.getElementById(`n-${chave}`).textContent = numero;
    document.getElementById(`l-${chave}`).textContent = legenda;
    document.getElementById(`n-${chave}`).classList.toggle('late', alerta);
    document.getElementById(`i-${chave}`).classList.toggle('bad', alerta);
}

function faixaComErro(chave, legenda) {
    faixa(chave, '–', `${legenda}\nnão carregou`);
}

function erroNoBloco(container, erro) {
    container.replaceChildren(el('p', { class: 'lb-aviso err', role: 'alert' }, icone('alert'), el('span', { text: erro.message })));
}

function rodape(...conteudo) {
    return el('p', { class: 'lb-card-rodape' }, ...conteudo);
}

function plural(n, singular, varios) {
    return `${n} ${n === 1 ? singular : varios}`;
}

// Chamados em aberto com agendamento vencido ou nos próximos 30 dias, do mais próximo para o mais distante
function proximosAgendamentos(manutencoes) {
    const hoje = hojeIso();
    return manutencoes
        .filter(m => EM_ABERTO.includes(m.status) && m.dataAgendamento && diasEntre(hoje, m.dataAgendamento) <= JANELA_AGENDAMENTO_DIAS)
        .sort((a, b) => a.dataAgendamento.localeCompare(b.dataAgendamento));
}

function mostrarAgendamentos(manutencoes) {
    const lista = proximosAgendamentos(manutencoes);
    if (!lista.length) {
        dom.agendamentos.replaceChildren(estadoVazio({
            icone: 'calendar',
            titulo: `Nenhum serviço agendado nos próximos ${JANELA_AGENDAMENTO_DIAS} dias`,
            texto: 'Os chamados em aberto aparecem aqui pela data de agendamento.'
        }));
        return;
    }
    const vencidos = lista.filter(m => m.dataAgendamento < hojeIso()).length;
    const linhas = lista.slice(0, MAX_LINHAS.agendamentos).map(m => el('li', {},
        seloAgendamento(m.dataAgendamento, m.status),
        el('div', { class: 'cresce' },
            el('b', { text: m.equipamento }),
            el('span', { class: 'sub' }, el('span', { class: 'mono', text: m.numeroSerie }), ` · ${rotulo('tipoManutencao', m.tipo)}, ${m.nomeResponsavel ?? 'sem responsável'}`)
        ),
        el('span', { class: 'lado', text: formatarData(m.dataAgendamento) })
    ));
    const conteudo = [el('ul', { class: 'lb-lista' }, linhas)];
    if (lista.length > MAX_LINHAS.agendamentos || vencidos) {
        conteudo.push(rodape(
            el('span', { text: vencidos ? `${plural(vencidos, 'vencido', 'vencidos')} · ${lista.length} no total` : `${lista.length} no total` }),
            lista.length > MAX_LINHAS.agendamentos ? el('span', { text: `mostrando os ${MAX_LINHAS.agendamentos} primeiros` }) : null
        ));
    }
    dom.agendamentos.replaceChildren(...conteudo);
}

function mostrarPedidos(pendentes) {
    dom.linkFila.textContent = SO_OS_MEUS ? 'Ver meus pedidos' : `Ver fila (${pendentes.length})`;
    if (!pendentes.length) {
        dom.pedidos.replaceChildren(estadoVazio({
            icone: 'check',
            titulo: SO_OS_MEUS ? 'Você não tem pedidos pendentes' : 'Nenhum pedido aguardando análise',
            texto: SO_OS_MEUS ? 'Quando precisar de algo, abra um pedido.' : 'Tudo em dia por aqui.',
            acao: SO_OS_MEUS ? { rotulo: 'Novo pedido', aoClicar: () => { window.location.href = '/pedidos?acao=novo'; } } : undefined
        }));
        return;
    }
    const maisUrgentes = [...pendentes]
        .sort((a, b) => (PESO_PRIORIDADE[a.prioridade] - PESO_PRIORIDADE[b.prioridade]) || (a.dataPedido ?? '').localeCompare(b.dataPedido ?? ''))
        .slice(0, MAX_LINHAS.pedidos);
    dom.pedidos.replaceChildren(el('ul', { class: 'lb-lista' }, maisUrgentes.map(p => el('li', {},
        chipPrioridade(p.prioridade),
        el('span', { class: 'mono', text: `#${p.id}` }),
        el('div', { class: 'cresce' },
            el('a', { href: `/pedidos?id=${p.id}`, text: `${rotulo('tipoPedido', p.tipoPedido)} · ${plural(p.totalItens, 'item', 'itens')}` }),
            el('span', { class: 'sub', text: p.nomeSolicitante ?? 'Solicitante não informado' })
        ),
        el('span', { class: 'lado', text: tempoDesde(p.dataPedido) ?? '' })
    ))));
}

function mostrarForaDeOperacao(unidades, manutencoes) {
    const paradas = unidades.filter(u => u.status === 'EM_MANUTENCAO');
    const recicladas = unidades.filter(u => u.status === 'RECICLADA').length;
    const chamadoAberto = numeroSerie => (manutencoes ?? [])
        .filter(m => m.numeroSerie === numeroSerie && EM_ABERTO.includes(m.status))
        .sort((a, b) => (b.dataInicio ?? '').localeCompare(a.dataInicio ?? ''))[0];

    const conteudo = [];
    if (!paradas.length) {
        conteudo.push(estadoVazio({ icone: 'check', titulo: 'Nenhuma unidade em manutenção', texto: 'Todas as unidades ativas estão em operação.' }));
    } else {
        conteudo.push(el('ul', { class: 'lb-lista' }, paradas.slice(0, MAX_LINHAS.fora).map(u => {
            const chamado = chamadoAberto(u.numeroSerie);
            return el('li', {},
                el('div', { class: 'cresce' },
                    el('b', { text: [u.nome, u.modelo].filter(Boolean).join(' ') }),
                    el('span', { class: 'sub' }, el('span', { class: 'mono', text: u.numeroSerie }), ' · ', pontoStatus('statusUnidade', u.status))
                ),
                el('span', { class: 'lado', text: chamado ? `${tempoDesde(chamado.dataInicio)} · chamado #${chamado.id}` : 'sem chamado aberto' })
            );
        })));
    }
    if (paradas.length > MAX_LINHAS.fora || recicladas) {
        conteudo.push(rodape(
            recicladas ? el('span', { class: 'lb-status lb-status--off', text: plural(recicladas, 'unidade reciclada', 'unidades recicladas') }) : el('span'),
            paradas.length > MAX_LINHAS.fora ? el('span', { text: `+${paradas.length - MAX_LINHAS.fora} em manutenção` }) : null
        ));
    }
    dom.fora.replaceChildren(...conteudo);
}

async function carregar() {
    const usuario = sessao.obter();
    const primeiroNome = usuario?.nome?.split(' ')[0];
    dom.subtitulo.textContent = `${primeiroNome ? `Olá, ${primeiroNome} · ` : ''}${dataPorExtenso()}`;
    if (SO_OS_MEUS) {
        dom.tituloPedidos.textContent = 'Meus pedidos pendentes';
        dom.linkFila.href = '/pedidos';
    }
    [dom.agendamentos, dom.pedidos, dom.fora].forEach(bloco => bloco.replaceChildren(carregando()));

    const [contagem, manutencoes, pendentes, unidades] = await Promise.allSettled([
        api.get('/api/manutencoes/contagem'),
        api.get('/api/manutencoes?filtro=total'),
        api.get(SO_OS_MEUS ? '/api/pedidos/meus?status=PENDENTE' : '/api/pedidos?status=PENDENTE'),
        api.get('/api/equipamentos')
    ]);

    if (contagem.status === 'fulfilled') {
        const urgentes = contagem.value.urgentes;
        faixa('urgentes', urgentes, 'Urgentes\nem aberto', urgentes > 0);
    } else {
        faixaComErro('urgentes', 'Urgentes');
    }

    if (manutencoes.status === 'fulfilled') {
        const abertos = manutencoes.value.filter(m => EM_ABERTO.includes(m.status));
        const andamento = abertos.filter(m => m.status === 'EM_ANDAMENTO').length;
        faixa('chamados', abertos.length, `Chamados abertos\n${andamento} em andamento`);
        mostrarAgendamentos(manutencoes.value);
    } else {
        faixaComErro('chamados', 'Chamados');
        erroNoBloco(dom.agendamentos, manutencoes.reason);
    }

    if (pendentes.status === 'fulfilled') {
        const lista = pendentes.value;
        const fortes = lista.filter(p => p.prioridade === 'URGENTE' || p.prioridade === 'ALTA').length;
        const titulo = SO_OS_MEUS ? 'Meus pedidos pendentes' : 'Pedidos aguardando';
        faixa('pedidos', lista.length, `${titulo}\n${fortes ? `${fortes} urgente${fortes === 1 ? '' : 's'} ou alta` : 'nenhum urgente'}`);
        mostrarPedidos(lista);
    } else {
        faixaComErro('pedidos', 'Pedidos');
        erroNoBloco(dom.pedidos, pendentes.reason);
    }

    if (unidades.status === 'fulfilled') {
        const ativas = unidades.value.filter(u => u.status !== 'RECICLADA');
        const operacionais = ativas.filter(u => u.status === 'DISPONIVEL' || u.status === 'EM_USO').length;
        const percentual = ativas.length ? Math.round((operacionais / ativas.length) * 100) : 0;
        faixa('operacionais', ativas.length ? `${percentual}%` : '0',
            ativas.length ? `Operacionais\n${operacionais} de ${ativas.length} unidades` : 'Nenhuma unidade\ncadastrada');
        mostrarForaDeOperacao(unidades.value, manutencoes.status === 'fulfilled' ? manutencoes.value : null);
    } else {
        faixaComErro('operacionais', 'Unidades');
        erroNoBloco(dom.fora, unidades.reason);
    }
}

carregar();
