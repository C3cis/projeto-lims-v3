import { el } from '../utils/dom.js';
import { valorOu } from '../utils/texto.js';
import { hojeIso, diasEntre } from '../utils/datas.js';
import { rotulo } from '../utils/rotulos.js';
import { icone } from '../icons.js';

// Cor do ponto de status (README do design): pendente âmbar, andamento azul, ok verde, off cinza; neg (reprovado) vermelho
const CLASSE_STATUS = {
    statusUsuario: { ATIVO: 'ok', FERIAS: 'pendente', INATIVO: 'off' },
    statusEquipamento: { ATIVO: 'ok', INATIVO: 'off' },
    statusUnidade: { DISPONIVEL: 'ok', EM_USO: 'pendente', EM_MANUTENCAO: 'neg', RECICLADA: 'off' },
    statusManutencao: { ABERTA: 'pendente', EM_ANDAMENTO: 'andamento', CONCLUIDA: 'ok', CANCELADA: 'off' },
    statusPedido: { PENDENTE: 'pendente', APROVADO: 'andamento', REPROVADO: 'neg', CONCLUIDO: 'ok' }
};

export function pontoStatus(dominio, valor) {
    const classe = CLASSE_STATUS[dominio]?.[valor] ?? 'off';
    return el('span', { class: `lb-status lb-status--${classe}`, text: rotulo(dominio, valor) });
}

export function chipProjeto(nome) {
    return el('span', { class: 'lb-projeto', title: `Projeto ${nome}` }, icone('folder'), el('span', { text: nome }));
}

export function chipTipoManutencao(tipo) {
    if (!tipo) return valorOu(null);
    return el('span', { class: `lb-type lb-type--${tipo.toLowerCase()}`, text: rotulo('tipoManutencao', tipo) });
}

export function chipPrioridade(valor) {
    if (!valor) return valorOu(null);
    return el('span', { class: `lb-prio lb-prio--${valor.toLowerCase()}`, text: rotulo('prioridade', valor) });
}

function seloPrazo(isoData) {
    const dias = diasEntre(hojeIso(), isoData);
    if (dias === null) return valorOu(null, 'Sem data');
    let texto;
    let classe;
    if (dias < 0) {
        texto = dias === -1 ? 'Vencida ontem' : `Vencida há ${-dias} dias`;
        classe = 'late';
    } else if (dias <= 7) {
        texto = dias === 0 ? 'Hoje' : dias === 1 ? 'Amanhã' : `Em ${dias} dias`;
        classe = 'soon';
    } else {
        texto = `Em ${dias} dias`;
        classe = 'ok';
    }
    return el('span', { class: `lb-due lb-due--${classe}`, text: texto });
}

// Agendamento do chamado conforme o status: ABERTA usa o prazo comum (com "Vencida"),
// EM_ANDAMENTO conta o vencimento e CONCLUIDA/CANCELADA só mostram "Encerrado".
export function seloAgendamento(isoData, status) {
    if (status === 'CONCLUIDA' || status === 'CANCELADA') {
        return el('span', { class: 'lb-due lb-due--off', text: 'Encerrado' });
    }
    if (status !== 'EM_ANDAMENTO') return seloPrazo(isoData);
    const dias = diasEntre(hojeIso(), isoData);
    if (dias === null) return valorOu(null, 'Sem data');
    if (dias < 0) {
        return el('span', { class: 'lb-due lb-due--late', text: dias === -1 ? 'Venceu ontem' : `Venceu há ${-dias} dias` });
    }
    const texto = dias === 0 ? 'Vencimento hoje' : dias === 1 ? 'Vencimento em 1 dia' : `Vencimento em ${dias} dias`;
    return el('span', { class: `lb-due lb-due--${dias <= 7 ? 'soon' : 'ok'}`, text: texto });
}
