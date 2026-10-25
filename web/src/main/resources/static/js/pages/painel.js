// Meu Painel: responde "está tudo bem? o que eu preciso fazer agora?" (docs/design-system/o-que-mostrar.md).
// Quatro chamadas em paralelo; cada bloco se vira sozinho se a sua falhar.
//   /api/manutencoes/contagem      -> urgentes em aberto (regra do backend)
//   /api/manutencoes?filtro=total  -> chamados abertos, próximas preventivas, chamado de cada unidade parada
//   /api/pedidos?status=PENDENTE   -> fila de pedidos (Solicitante vê só os seus, em /meus)
//   /api/equipamentos              -> unidades operacionais e fora de operação
import { api } from '../api.js';
import { icone } from '../icons.js';
import { sessao } from '../sessao.js';
import { el } from '../utils/dom.js';
import { tempoDesde, formatarData, hojeIso, diasEntre, dataPorExtenso } from '../utils/datas.js';
import { rotulo } from '../utils/rotulos.js';
import { chipPrioridade, pontoStatus, seloPrazo } from '../componentes/chips.js';
import { estadoVazio, carregando } from '../componentes/estados.js';

const EH_SOLICITANTE = sessao.nivel() === 'SOLICITANTE';
const EM_ABERTO = ['ABERTA', 'EM_ANDAMENTO'];
const PESO_PRIORIDADE = { URGENTE: 0, ALTA: 1, MEDIA: 2, BAIXA: 3 };
const JANELA_PREVENTIVAS_DIAS = 30;
const MAX_LINHAS = { preventivas: 6, pedidos: 3, fora: 5 };

const dom = {
    subtitulo: document.querySelector('.lb-top p'),
    preventivas: document.getElementById('preventivas'),
    pedidos: document.getElementById('pedidos'),
    fora: document.getElementById('fora'),
    tituloPedidos: document.getElementById('titulo-pedidos'),
    linkFila: document.getElementById('link-fila')
};

// ===== Faixa de contagem =====

function faixa(chave, numero, legenda, alerta = false) {
    document.getElementById(`n-${chave}`).textContent = numero;
    document.getElementById(`l-${chave}`).textContent = legenda;
    document.getElementById(`n-${chave}`).classList.toggle('late', alerta);
    document.getElementById(`i-${chave}`).classList.toggle('bad', alerta);
}

function faixaComErro(chave, legenda) {
    faixa(chave, '–', `${legenda}\nnão carregou`);
}

// ===== Blocos =====

function erroNoBloco(container, erro) {
    container.replaceChildren(el('p', { class: 'lb-aviso err', role: 'alert' }, icone('alert'), el('span', { text: erro.message })));
}

function rodape(...conteudo) {
    return el('p', { class: 'lb-card-rodape' }, ...conteudo);
}

function plural(n, singular, varios) {
    return `${n} ${n === 1 ? singular : varios}`;
}

// A próxima preventiva de cada unidade vem do chamado mais recente dela (os antigos ficam desatualizados)
function proximasPreventivas(manutencoes) {
    const maisRecentePorUnidade = new Map();
    manutencoes.forEach(m => {
        const atual = maisRecentePorUnidade.get(m.numeroSerie);
        if (!atual || (m.dataInicio ?? '') > (atual.dataInicio ?? '')) {
            maisRecentePorUnidade.set(m.numeroSerie, m);
        }
    });
    const hoje = hojeIso();
    return [...maisRecentePorUnidade.values()]
        .filter(m => m.dataProximaPreventiva && diasEntre(hoje, m.dataProximaPreventiva) <= JANELA_PREVENTIVAS_DIAS)
        .sort((a, b) => a.dataProximaPreventiva.localeCompare(b.dataProximaPreventiva));
}

function mostrarPreventivas(manutencoes) {
    const lista = proximasPreventivas(manutencoes);
    if (!lista.length) {
        dom.preventivas.replaceChildren(estadoVazio({
            icone: 'calendar',
            titulo: `Nenhuma preventiva nos próximos ${JANELA_PREVENTIVAS_DIAS} dias`,
            texto: 'Ao atualizar um chamado, informe a próxima preventiva para ela aparecer aqui.'
        }));
        return;
    }
    const vencidas = lista.filter(m => m.dataProximaPreventiva < hojeIso()).length;
    const linhas = lista.slice(0, MAX_LINHAS.preventivas).map(m => el('li', {},
        seloPrazo(m.dataProximaPreventiva),
        el('div', { class: 'cresce' },
            el('b', { text: m.equipamento }),
            el('span', { class: 'sub' }, el('span', { class: 'mono', text: m.numeroSerie }), ` · último chamado: ${rotulo('tipoManutencao', m.tipo)}, ${m.nomeResponsavel ?? 'sem responsável'}`)
        ),
        el('span', { class: 'lado', text: formatarData(m.dataProximaPreventiva) })
    ));
    const conteudo = [el('ul', { class: 'lb-lista' }, linhas)];
    if (lista.length > MAX_LINHAS.preventivas || vencidas) {
        conteudo.push(rodape(
            el('span', { text: vencidas ? `${plural(vencidas, 'vencida', 'vencidas')} · ${lista.length} no total` : `${lista.length} no total` }),
            lista.length > MAX_LINHAS.preventivas ? el('span', { text: `mostrando as ${MAX_LINHAS.preventivas} primeiras` }) : null
        ));
    }
    dom.preventivas.replaceChildren(...conteudo);
}

function mostrarPedidos(pendentes) {
    dom.linkFila.textContent = EH_SOLICITANTE ? 'Ver meus pedidos' : `Ver fila (${pendentes.length})`;
    if (!pendentes.length) {
        dom.pedidos.replaceChildren(estadoVazio({
            icone: 'check',
            titulo: EH_SOLICITANTE ? 'Você não tem pedidos pendentes' : 'Nenhum pedido aguardando análise',
            texto: EH_SOLICITANTE ? 'Quando precisar de algo, abra um pedido.' : 'Tudo em dia por aqui.',
            acao: EH_SOLICITANTE ? { rotulo: 'Novo pedido', aoClicar: () => { window.location.href = '/pedidos?acao=novo'; } } : undefined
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

// ===== Carga =====

async function carregar() {
    const usuario = sessao.obter();
    const primeiroNome = usuario?.nome?.split(' ')[0];
    dom.subtitulo.textContent = `${primeiroNome ? `Olá, ${primeiroNome} · ` : ''}${dataPorExtenso()}`;
    if (EH_SOLICITANTE) {
        dom.tituloPedidos.textContent = 'Meus pedidos pendentes';
        dom.linkFila.href = '/pedidos';
    }
    [dom.preventivas, dom.pedidos, dom.fora].forEach(bloco => bloco.replaceChildren(carregando()));

    const [contagem, manutencoes, pendentes, unidades] = await Promise.allSettled([
        api.get('/api/manutencoes/contagem'),
        api.get('/api/manutencoes?filtro=total'),
        api.get(EH_SOLICITANTE ? '/api/pedidos/meus?status=PENDENTE' : '/api/pedidos?status=PENDENTE'),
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
        mostrarPreventivas(manutencoes.value);
    } else {
        faixaComErro('chamados', 'Chamados');
        erroNoBloco(dom.preventivas, manutencoes.reason);
    }

    if (pendentes.status === 'fulfilled') {
        const lista = pendentes.value;
        const fortes = lista.filter(p => p.prioridade === 'URGENTE' || p.prioridade === 'ALTA').length;
        const titulo = EH_SOLICITANTE ? 'Meus pedidos pendentes' : 'Pedidos aguardando';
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
