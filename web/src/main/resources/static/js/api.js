// Único ponto de acesso à API. O navegador chama /api/... no próprio web (8081),
// que repassa para o backend (ApiProxyController). Envia o X-Usuario-Id da sessão
// e transforma qualquer resposta de erro em ErroApi com a mensagem {"erro": "..."} do backend.
import { sessao } from './sessao.js';

export class ErroApi extends Error {
    constructor(status, mensagem) {
        super(mensagem);
        this.name = 'ErroApi';
        this.status = status;
    }
}

const MENSAGENS_PADRAO = {
    0: 'Sem conexão com o servidor. Verifique sua rede e tente de novo.',
    400: 'Dados inválidos. Confira os campos e tente de novo.',
    401: 'E-mail ou senha incorretos.',
    403: 'Você não tem permissão para esta ação.',
    404: 'Registro não encontrado.',
    409: 'A operação não é permitida no estado atual do registro.',
    502: 'Não foi possível falar com o servidor do LIMS. Tente novamente em instantes.'
};

function lerJson(texto) {
    try {
        return JSON.parse(texto);
    } catch {
        return null;
    }
}

async function requisicao(metodo, url, corpo) {
    const cabecalhos = { Accept: 'application/json' };
    if (corpo !== undefined) {
        cabecalhos['Content-Type'] = 'application/json';
    }
    const usuario = sessao.obter();
    if (usuario?.id) {
        cabecalhos['X-Usuario-Id'] = String(usuario.id);
    }

    let resposta;
    try {
        resposta = await fetch(url, {
            method: metodo,
            headers: cabecalhos,
            body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
            cache: 'no-store'
        });
    } catch {
        throw new ErroApi(0, MENSAGENS_PADRAO[0]);
    }

    const texto = await resposta.text();
    const dados = texto ? lerJson(texto) : null;

    if (!resposta.ok) {
        const mensagem = dados?.erro || MENSAGENS_PADRAO[resposta.status] || 'Erro inesperado no servidor. Tente de novo.';
        throw new ErroApi(resposta.status, mensagem);
    }
    return dados;
}

// Monta a query ignorando filtros vazios: comParametros('/api/equipamentos', { nome: 'fone', tipo: '' })
export function comParametros(url, parametros = {}) {
    const query = new URLSearchParams();
    Object.entries(parametros).forEach(([chave, valor]) => {
        if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
            query.set(chave, valor);
        }
    });
    const texto = query.toString();
    return texto ? `${url}?${texto}` : url;
}

export const api = {
    get: url => requisicao('GET', url),
    post: (url, corpo) => requisicao('POST', url, corpo ?? {}),
    put: (url, corpo) => requisicao('PUT', url, corpo ?? {}),
    patch: (url, corpo) => requisicao('PATCH', url, corpo),
    excluir: url => requisicao('DELETE', url)
};
