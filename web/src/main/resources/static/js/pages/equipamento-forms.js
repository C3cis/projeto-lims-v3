// Formulários da tela de Equipamentos (todos de Operador ou Gerente):
//   modelo     POST /api/equipamentos (cria o modelo e 1 a 50 unidades) | PUT /api/equipamentos/{id}
//              (a localização passa para TODAS as unidades; o projeto vincula as que ainda não estão nele)
//   disparo    POST /api/equipamentos/{id}/unidades/disparo (mais unidades num modelo ATIVO)
//   unidade    PUT /api/unidades/{id} (localização, data de aquisição, status; EM_MANUTENCAO só pelo chamado)
// Localização, fornecedor e projeto vêm dos selects da API; o "+" cadastra na hora (cadastro-rapido.js).
import { api } from '../api.js';
import { pintarIcones } from '../icons.js';
import { cadastroRapido } from '../cadastro-rapido.js';
import { el } from '../utils/dom.js';
import { formatarDataHora, hojeIso } from '../utils/datas.js';
import { abrirDialogo, fecharDialogo } from '../componentes/dialogos.js';
import { marcarErro, limparErros } from '../componentes/formularios.js';

const ROTAS_OPCOES = { localizacoes: '/api/localizacoes/select', fornecedores: '/api/fornecedores/select', projetos: '/api/projetos/select' };
const LISTA_DO_CADASTRO = { localizacao: 'localizacoes', fornecedor: 'fornecedores', projeto: 'projetos' };
const opcoes = { localizacoes: null, fornecedores: null, projetos: null };

async function carregarOpcoes() {
    await Promise.all(Object.keys(ROTAS_OPCOES)
        .filter(chave => !opcoes[chave])
        .map(async chave => { opcoes[chave] = await api.get(ROTAS_OPCOES[chave]); }));
}

function preencherSelect(select, chave, textoVazio, valor) {
    select.replaceChildren(
        el('option', { value: '', text: textoVazio }),
        ...(opcoes[chave] ?? []).map(item => el('option', { value: item.id, text: item.nome }))
    );
    select.value = valor ?? '';
}

const texto = (form, nome) => form.elements[nome].value.trim() || null;
const numeroOuNulo = (form, nome) => (form.elements[nome].value ? Number(form.elements[nome].value) : null);

function mostrarErro(aviso, mensagem) {
    aviso.querySelector('span').textContent = mensagem;
    aviso.hidden = false;
}

function quantidadeValida(campo) {
    const n = Number(campo.value);
    return Number.isInteger(n) && n >= 1 && n <= 50;
}

// Data de aquisição das unidades novas: começa em hoje e não aceita data futura (@PastOrPresent no backend)
function prepararAquisicao(campo) {
    campo.value = hojeIso();
    campo.max = hojeIso();
}

function validarAquisicao(campo) {
    if (!campo.value) marcarErro(campo, 'Informe a data de aquisição.');
    else if (campo.value > hojeIso()) marcarErro(campo, 'A data não pode ser no futuro.');
}

export function linhaDeAuditoria(registro) {
    const partes = [`Cadastrado em ${formatarDataHora(registro.dataCriacao) ?? 'data não informada'}${registro.criadoPor ? ` por ${registro.criadoPor}` : ''}`];
    if (registro.dataAtualizacao && registro.dataAtualizacao !== registro.dataCriacao) {
        partes.push(`atualizado em ${formatarDataHora(registro.dataAtualizacao)}${registro.atualizadoPor ? ` por ${registro.atualizadoPor}` : ''}`);
    }
    return partes.join(' · ');
}

document.addEventListener('click', async evento => {
    const botao = evento.target.closest('[data-cadastro]');
    if (!botao) return;
    const novo = await cadastroRapido(botao.dataset.cadastro);
    if (!novo) return;
    opcoes[LISTA_DO_CADASTRO[botao.dataset.cadastro]]?.push(novo);
    document.querySelectorAll(`[data-cadastro="${botao.dataset.cadastro}"]`).forEach(outro => {
        document.getElementById(outro.dataset.alvo).append(el('option', { value: novo.id, text: novo.nome }));
    });
    const alvo = document.getElementById(botao.dataset.alvo);
    alvo.value = novo.id;
    alvo.focus();
});

export function criarFormularioModelo({ aoSalvar }) {
    const dom = {
        dialogo: document.getElementById('modal-modelo'),
        form: document.getElementById('form-modelo'),
        titulo: document.getElementById('modelo-titulo'),
        sub: document.getElementById('modelo-sub'),
        erro: document.getElementById('modelo-erro'),
        campoQuantidade: document.getElementById('campo-quantidade'),
        campoAquisicao: document.getElementById('campo-aquisicao'),
        ajudaLocalizacao: document.getElementById('m-localizacao-ajuda'),
        ajudaProjeto: document.getElementById('m-projeto-ajuda'),
        tipos: document.getElementById('tipos-existentes'),
        meta: document.getElementById('modelo-meta'),
        salvar: document.getElementById('modelo-salvar')
    };
    let idEmEdicao = null;

    function ajuda(elemento, mensagem) {
        elemento.dataset.padrao = mensagem;
        elemento.textContent = mensagem;
    }

    async function abrir({ detalhe = null, idLocalizacao = null, tipos = [] }) {
        idEmEdicao = detalhe?.id ?? null;
        dom.form.reset();
        limparErros(dom.form);
        dom.erro.hidden = true;
        dom.titulo.textContent = detalhe ? 'Editar equipamento' : 'Novo equipamento';
        dom.sub.textContent = detalhe
            ? [detalhe.nome, detalhe.modelo].filter(Boolean).join(' ')
            : 'O cadastro já cria as unidades, cada uma com seu número de série.';
        dom.salvar.textContent = detalhe ? 'Salvar alterações' : 'Cadastrar equipamento';
        dom.meta.textContent = detalhe ? linhaDeAuditoria(detalhe) : '';
        dom.campoQuantidade.hidden = Boolean(detalhe);
        dom.form.elements.quantidade.disabled = Boolean(detalhe);
        dom.campoAquisicao.hidden = Boolean(detalhe);
        dom.form.elements.dataAquisicao.disabled = Boolean(detalhe);
        prepararAquisicao(dom.form.elements.dataAquisicao);
        ajuda(dom.ajudaLocalizacao, detalhe ? `Todas as ${detalhe.totalUnidades} unidades passam para esta localização.` : 'As unidades nascem nesta localização.');
        ajuda(dom.ajudaProjeto, detalhe ? 'Opcional. Vincula ao projeto as unidades que ainda não estão nele.' : 'Opcional. Vincula as unidades criadas ao projeto.');
        dom.tipos.replaceChildren(...tipos.map(tipo => el('option', { value: tipo })));

        try {
            await carregarOpcoes();
        } catch (erro) {
            mostrarErro(dom.erro, `Não foi possível carregar as listas: ${erro.message}`);
        }
        preencherSelect(dom.form.elements.idLocalizacao, 'localizacoes', 'Selecione', idLocalizacao);
        preencherSelect(dom.form.elements.idFornecedor, 'fornecedores', 'Selecione', detalhe?.idFornecedor);
        preencherSelect(dom.form.elements.idProjeto, 'projetos', 'Sem projeto', null);
        if (detalhe) {
            ['nome', 'modelo', 'fabricante', 'tipo', 'descricao'].forEach(campo => { dom.form.elements[campo].value = detalhe[campo] ?? ''; });
        }
        abrirDialogo(dom.dialogo);
        dom.form.elements.nome.focus();
    }

    function validar() {
        const f = dom.form.elements;
        if (!f.nome.value.trim()) marcarErro(f.nome, 'Informe o nome.');
        if (!f.modelo.value.trim()) marcarErro(f.modelo, 'Informe o modelo.');
        if (!f.fabricante.value.trim()) marcarErro(f.fabricante, 'Informe o fabricante.');
        if (!f.tipo.value.trim()) marcarErro(f.tipo, 'Informe o tipo.');
        if (!f.idLocalizacao.value) marcarErro(f.idLocalizacao, 'Escolha onde as unidades ficam.');
        if (!f.idFornecedor.value) marcarErro(f.idFornecedor, 'Escolha o fornecedor.');
        if (!f.descricao.value.trim()) marcarErro(f.descricao, 'Descreva o equipamento.');
        if (!idEmEdicao && !quantidadeValida(f.quantidade)) marcarErro(f.quantidade, 'De 1 a 50 unidades.');
        if (!idEmEdicao) validarAquisicao(f.dataAquisicao);
        const primeiro = dom.form.querySelector('[aria-invalid="true"]');
        primeiro?.focus();
        return !primeiro;
    }

    dom.form.addEventListener('submit', async evento => {
        evento.preventDefault();
        limparErros(dom.form);
        dom.erro.hidden = true;
        if (!validar()) return;

        const corpo = {
            nome: texto(dom.form, 'nome'),
            modelo: texto(dom.form, 'modelo'),
            fabricante: texto(dom.form, 'fabricante'),
            tipo: texto(dom.form, 'tipo'),
            descricao: texto(dom.form, 'descricao'),
            idFornecedor: numeroOuNulo(dom.form, 'idFornecedor'),
            idLocalizacao: numeroOuNulo(dom.form, 'idLocalizacao'),
            idProjeto: numeroOuNulo(dom.form, 'idProjeto')
        };
        if (!idEmEdicao) {
            corpo.quantidade = Number(dom.form.elements.quantidade.value);
            corpo.dataAquisicao = dom.form.elements.dataAquisicao.value;
        }

        dom.salvar.disabled = true;
        try {
            const detalhe = idEmEdicao
                ? await api.put(`/api/equipamentos/${idEmEdicao}`, corpo)
                : await api.post('/api/equipamentos', corpo);
            fecharDialogo(dom.dialogo);
            aoSalvar(detalhe, idEmEdicao ? 'editado' : 'criado');
        } catch (erro) {
            mostrarErro(dom.erro, erro.message);
        } finally {
            dom.salvar.disabled = false;
        }
    });
    pintarIcones(dom.dialogo);

    return {
        abrirNovo: tipos => abrir({ tipos }),
        abrirEdicao: (detalhe, idLocalizacao, tipos) => abrir({ detalhe, idLocalizacao, tipos })
    };
}

export function criarFormularioDisparo({ aoSalvar }) {
    const dom = {
        dialogo: document.getElementById('modal-disparo'),
        form: document.getElementById('form-disparo'),
        sub: document.getElementById('disparo-sub'),
        erro: document.getElementById('disparo-erro'),
        salvar: document.getElementById('disparo-salvar')
    };
    let modelo = null;

    dom.form.addEventListener('submit', async evento => {
        evento.preventDefault();
        limparErros(dom.form);
        dom.erro.hidden = true;
        const f = dom.form.elements;
        if (!quantidadeValida(f.quantidade)) marcarErro(f.quantidade, 'De 1 a 50 unidades.');
        validarAquisicao(f.dataAquisicao);
        if (!f.idLocalizacao.value) marcarErro(f.idLocalizacao, 'Escolha onde as unidades ficam.');
        const primeiro = dom.form.querySelector('[aria-invalid="true"]');
        if (primeiro) {
            primeiro.focus();
            return;
        }
        dom.salvar.disabled = true;
        try {
            const unidades = await api.post(`/api/equipamentos/${modelo.id}/unidades/disparo`, {
                quantidade: Number(f.quantidade.value),
                idLocalizacao: Number(f.idLocalizacao.value),
                idProjeto: numeroOuNulo(dom.form, 'idProjeto'),
                dataAquisicao: f.dataAquisicao.value
            });
            fecharDialogo(dom.dialogo);
            aoSalvar(unidades, modelo);
        } catch (erro) {
            mostrarErro(dom.erro, erro.message);
        } finally {
            dom.salvar.disabled = false;
        }
    });
    pintarIcones(dom.dialogo);

    return {
        async abrir(detalhe, idLocalizacao) {
            modelo = detalhe;
            dom.form.reset();
            limparErros(dom.form);
            dom.erro.hidden = true;
            prepararAquisicao(dom.form.elements.dataAquisicao);
            dom.sub.textContent = `${[detalhe.nome, detalhe.modelo].filter(Boolean).join(' ')} · hoje com ${detalhe.totalUnidades} unidades`;
            try {
                await carregarOpcoes();
            } catch (erro) {
                mostrarErro(dom.erro, `Não foi possível carregar as listas: ${erro.message}`);
            }
            preencherSelect(dom.form.elements.idLocalizacao, 'localizacoes', 'Selecione', idLocalizacao);
            preencherSelect(dom.form.elements.idProjeto, 'projetos', 'Sem projeto', null);
            abrirDialogo(dom.dialogo);
            dom.form.elements.quantidade.focus();
        }
    };
}

export function criarFormularioUnidade({ aoSalvar }) {
    const dom = {
        dialogo: document.getElementById('modal-unidade'),
        form: document.getElementById('form-unidade'),
        titulo: document.getElementById('unidade-titulo'),
        sub: document.getElementById('unidade-sub'),
        erro: document.getElementById('unidade-erro'),
        status: document.getElementById('u-status'),
        ajudaStatus: document.getElementById('u-status-ajuda'),
        meta: document.getElementById('unidade-meta'),
        salvar: document.getElementById('unidade-salvar')
    };
    let unidade = null;

    dom.form.addEventListener('submit', async evento => {
        evento.preventDefault();
        limparErros(dom.form);
        dom.erro.hidden = true;
        const f = dom.form.elements;
        if (!f.idLocalizacao.value) marcarErro(f.idLocalizacao, 'Escolha a localização.');
        if (!f.dataAquisicao.value) marcarErro(f.dataAquisicao, 'Informe a data de aquisição.');
        const primeiro = dom.form.querySelector('[aria-invalid="true"]');
        if (primeiro) {
            primeiro.focus();
            return;
        }
        dom.salvar.disabled = true;
        try {
            const atualizada = await api.put(`/api/unidades/${unidade.id}`, {
                idLocalizacao: numeroOuNulo(dom.form, 'idLocalizacao'),
                dataAquisicao: dom.form.elements.dataAquisicao.value || null,
                status: dom.status.value
            });
            fecharDialogo(dom.dialogo);
            aoSalvar(atualizada);
        } catch (erro) {
            mostrarErro(dom.erro, erro.message);
        } finally {
            dom.salvar.disabled = false;
        }
    });
    pintarIcones(dom.dialogo);

    return {
        async abrir(detalheUnidade) {
            unidade = detalheUnidade;
            limparErros(dom.form);
            dom.erro.hidden = true;
            dom.titulo.textContent = `Editar unidade ${detalheUnidade.numeroSerie}`;
            dom.sub.textContent = detalheUnidade.equipamento;
            dom.meta.textContent = linhaDeAuditoria(detalheUnidade);
            try {
                await carregarOpcoes();
            } catch (erro) {
                mostrarErro(dom.erro, `Não foi possível carregar as localizações: ${erro.message}`);
            }
            preencherSelect(dom.form.elements.idLocalizacao, 'localizacoes', 'Selecione', detalheUnidade.idLocalizacao);
            dom.form.elements.dataAquisicao.value = detalheUnidade.dataAquisicao ?? '';
            // EM_MANUTENCAO é controlado pelo chamado: aparece travado e não é oferecido para as outras
            const emManutencao = detalheUnidade.status === 'EM_MANUTENCAO';
            dom.status.value = detalheUnidade.status;
            dom.status.disabled = emManutencao;
            dom.ajudaStatus.textContent = emManutencao
                ? 'Em manutenção: volta a Disponível quando o chamado for encerrado ou cancelado.'
                : 'Para pôr em manutenção, abra um chamado em Manutenções.';
            abrirDialogo(dom.dialogo);
            dom.form.elements.idLocalizacao.focus();
        }
    };
}
