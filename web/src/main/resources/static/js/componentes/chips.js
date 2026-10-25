// Chips e status (mesmos nomes de css/componentes/chips.css): ponto de status, prioridade e selo de prazo.

import { el } from '../utils/dom.js';
import { valorOu } from '../utils/texto.js';
import { hojeIso, diasEntre } from '../utils/datas.js';
import { rotulo } from '../utils/rotulos.js';

// Cor do ponto de status (README do design): pendente âmbar, andamento azul, ok verde, off cinza; neg (reprovado) vermelho
const CLASSE_STATUS = {
    statusUsuario: { ATIVO: 'ok', FERIAS: 'pendente', INATIVO: 'off' },
    statusEquipamento: { ATIVO: 'ok', INATIVO: 'off' },
    statusUnidade: { DISPONIVEL: 'ok', EM_USO: 'ok', EM_MANUTENCAO: 'andamento', RECICLADA: 'off' },
    statusManutencao: { ABERTA: 'pendente', EM_ANDAMENTO: 'andamento', CONCLUIDA: 'ok', CANCELADA: 'off' },
    statusPedido: { PENDENTE: 'pendente', APROVADO: 'andamento', REPROVADO: 'neg', CONCLUIDO: 'ok' }
};

// pontoStatus('statusPedido', 'PENDENTE') -> <span class="lb-status lb-status--pendente">Pendente</span>
export function pontoStatus(dominio, valor) {
    const classe = CLASSE_STATUS[dominio]?.[valor] ?? 'off';
    return el('span', { class: `lb-status lb-status--${classe}`, text: rotulo(dominio, valor) });
}

// chipPrioridade('ALTA') -> <span class="lb-prio lb-prio--alta">Alta</span>
export function chipPrioridade(valor) {
    if (!valor) return valorOu(null);
    return el('span', { class: `lb-prio lb-prio--${valor.toLowerCase()}`, text: rotulo('prioridade', valor) });
}

// Selo de prazo do design: vencida (vermelho), até 7 dias (âmbar), mais longe (cinza)
export function seloPrazo(isoData) {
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
