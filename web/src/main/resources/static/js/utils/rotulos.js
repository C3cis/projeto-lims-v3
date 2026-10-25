// Rótulos dos enums do backend: rotulo('statusPedido', 'PENDENTE') -> 'Pendente'.

import { NAO_INFORMADO } from './texto.js';

export const ROTULOS = {
    prioridade: { BAIXA: 'Baixa', MEDIA: 'Média', ALTA: 'Alta', URGENTE: 'Urgente' },
    nivelAcesso: { OPERADOR: 'Operador', TECNICO: 'Técnico', GERENTE: 'Gerente', SOLICITANTE: 'Solicitante' },
    statusUsuario: { ATIVO: 'Ativo', FERIAS: 'Férias', INATIVO: 'Inativo' },
    statusEquipamento: { ATIVO: 'Ativo', INATIVO: 'Inativo' },
    statusUnidade: { DISPONIVEL: 'Disponível', EM_USO: 'Em uso', EM_MANUTENCAO: 'Em manutenção', RECICLADA: 'Reciclada' },
    statusManutencao: { ABERTA: 'Aberta', EM_ANDAMENTO: 'Em andamento', CONCLUIDA: 'Concluída', CANCELADA: 'Cancelada' },
    tipoManutencao: { PREVENTIVA: 'Preventiva', CORRETIVA: 'Corretiva', PREDITIVA: 'Preditiva' },
    statusPedido: { PENDENTE: 'Pendente', APROVADO: 'Aprovado', REPROVADO: 'Reprovado', CONCLUIDO: 'Concluído' },
    tipoPedido: { EQUIPAMENTO: 'Equipamento', USO_GERAL: 'Uso geral' }
};

export function rotulo(dominio, valor) {
    return ROTULOS[dominio]?.[valor] ?? valor ?? NAO_INFORMADO;
}
