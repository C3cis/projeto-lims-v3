// Modal de novo pedido e de edição (TelaNovoPedido): tipo em cartões, prioridade segmentada,
// descrição e itens. Envia PedidoCreate (POST /api/pedidos) ou PedidoUpdate (PUT /api/pedidos/{id},
// que substitui a lista de itens). EQUIPAMENTO: item com idEquipamento (modelos ativos de
// /api/equipamentos/select). USO_GERAL: item com descricaoItem.
import { api } from '../api.js';
import { icone, pintarIcones } from '../icons.js';
import { el } from '../utils/dom.js';
import { abrirDialogo, fecharDialogo } from '../componentes/dialogos.js';
import { marcarErro, limparErros } from '../componentes/formularios.js';

const ITEM_VAZIO = { idEquipamento: '', descricaoItem: '', quantidade: 1, observacao: '', equipamento: null };

export function criarFormularioPedido({ aoSalvar }) {
    const dom = {
        dialogo: document.getElementById('modal-pedido'),
        form: document.getElementById('form-pedido'),
        titulo: document.getElementById('form-titulo'),
        sub: document.getElementById('form-sub'),
        erro: document.getElementById('form-erro'),
        descricao: document.getElementById('descricao'),
        itens: document.getElementById('itens'),
        adicionar: document.getElementById('btn-add-item'),
        salvar: document.getElementById('btn-salvar-pedido')
    };

    let idEmEdicao = null;
    let itens = [];
    let equipamentos = null;
    let sequencia = 0;

    const tipoAtual = () => dom.form.elements.tipoPedido.value;

    function mostrarErro(mensagem) {
        dom.erro.querySelector('span').textContent = mensagem;
        dom.erro.hidden = false;
    }

    function campo(id, rotuloCampo, controle, { obrigatorio = false, classe = '' } = {}) {
        controle.id = id;
        controle.classList.add('lb-input');
        return el('div', { class: `lb-field ${classe}`.trim() },
            el('label', { for: id }, rotuloCampo, obrigatorio ? el('span', { class: 'obrig', 'aria-hidden': 'true', text: ' *' }) : null),
            controle,
            el('p', { class: 'lb-help', id: `${id}-ajuda` })
        );
    }

    function seletorEquipamento(item) {
        const opcoes = [el('option', { value: '', text: 'Selecione um equipamento' })];
        (equipamentos ?? []).forEach(e => opcoes.push(el('option', { value: e.id, text: e.nome })));
        // Na edição, um modelo que foi inativado não vem no select: mantém a opção para não perder o item
        if (item.idEquipamento && !(equipamentos ?? []).some(e => String(e.id) === String(item.idEquipamento))) {
            opcoes.push(el('option', { value: item.idEquipamento, text: `${item.equipamento ?? `Equipamento #${item.idEquipamento}`} (inativo)` }));
        }
        const select = el('select', { name: 'idEquipamento', required: true }, opcoes);
        select.value = item.idEquipamento ?? '';
        return select;
    }

    function linhaItem(item, indice) {
        const n = ++sequencia;
        const principal = tipoAtual() === 'EQUIPAMENTO'
            ? campo(`item-${n}-equipamento`, 'Equipamento', seletorEquipamento(item), { obrigatorio: true })
            : campo(`item-${n}-descricao`, 'Item', el('input', {
                type: 'text', name: 'descricaoItem', maxlength: 255, required: true,
                placeholder: 'Ex.: filamento PLA 1 kg', value: item.descricaoItem ?? ''
            }), { obrigatorio: true });

        return el('div', { class: 'lb-item', dataset: { indice } },
            principal,
            campo(`item-${n}-quantidade`, 'Qtd.', el('input', { type: 'number', name: 'quantidade', min: 1, step: 1, required: true, value: item.quantidade ?? 1 }), { obrigatorio: true }),
            el('button', {
                type: 'button', class: 'lb-iconbtn danger', 'aria-label': `Remover item ${indice + 1}`,
                disabled: itens.length === 1, onclick: () => removerItem(indice)
            }, icone('trash')),
            campo(`item-${n}-observacao`, 'Observação', el('input', {
                type: 'text', name: 'observacao', maxlength: 255, required: true, value: item.observacao ?? ''
            }), { obrigatorio: true, classe: 'obs' })
        );
    }

    // Copia o que está na tela para a memória antes de redesenhar (trocar tipo, adicionar, remover).
    function lerItensDaTela(tipoNaTela = tipoAtual()) {
        dom.itens.querySelectorAll('.lb-item').forEach(linha => {
            const item = itens[Number(linha.dataset.indice)];
            const valor = nome => linha.querySelector(`[name="${nome}"]`)?.value;
            if (tipoNaTela === 'EQUIPAMENTO') item.idEquipamento = valor('idEquipamento') ?? '';
            else item.descricaoItem = valor('descricaoItem') ?? '';
            item.quantidade = valor('quantidade');
            item.observacao = valor('observacao');
        });
    }

    function renderizarItens() {
        dom.itens.replaceChildren(...itens.map(linhaItem));
    }

    function removerItem(indice) {
        lerItensDaTela();
        itens.splice(indice, 1);
        renderizarItens();
        dom.itens.querySelector('.lb-item:last-child select, .lb-item:last-child input')?.focus();
    }

    function adicionarItem() {
        lerItensDaTela();
        itens.push({ ...ITEM_VAZIO });
        renderizarItens();
        dom.itens.querySelector('.lb-item:last-child select, .lb-item:last-child input')?.focus();
    }

    function validar() {
        let valido = true;
        if (!dom.descricao.value.trim()) {
            marcarErro(dom.descricao, 'Descreva o pedido.');
            valido = false;
        }
        dom.itens.querySelectorAll('.lb-item').forEach(linha => {
            const principal = linha.querySelector('[name="idEquipamento"], [name="descricaoItem"]');
            if (!principal.value.trim()) {
                marcarErro(principal, principal.name === 'idEquipamento' ? 'Escolha o equipamento.' : 'Diga qual é o item.');
                valido = false;
            }
            const quantidade = linha.querySelector('[name="quantidade"]');
            if (!Number.isInteger(Number(quantidade.value)) || Number(quantidade.value) < 1) {
                marcarErro(quantidade, 'Mínimo 1.');
                valido = false;
            }
            const observacao = linha.querySelector('[name="observacao"]');
            if (!observacao.value.trim()) {
                marcarErro(observacao, 'Escreva uma observação.');
                valido = false;
            }
        });
        dom.form.querySelector('[aria-invalid="true"]')?.focus();
        return valido;
    }

    function montarCorpo() {
        const tipo = tipoAtual();
        return {
            tipoPedido: tipo,
            prioridade: dom.form.elements.prioridade.value,
            descricao: dom.descricao.value.trim(),
            itens: itens.map(item => ({
                idEquipamento: tipo === 'EQUIPAMENTO' ? Number(item.idEquipamento) : null,
                descricaoItem: tipo === 'USO_GERAL' ? item.descricaoItem.trim() : null,
                quantidade: Number(item.quantidade),
                observacao: item.observacao.trim()
            }))
        };
    }

    async function salvar(evento) {
        evento.preventDefault();
        limparErros(dom.form);
        dom.erro.hidden = true;
        lerItensDaTela();
        if (!validar()) return;

        dom.salvar.disabled = true;
        try {
            const corpo = montarCorpo();
            const detalhe = idEmEdicao
                ? await api.put(`/api/pedidos/${idEmEdicao}`, corpo)
                : await api.post('/api/pedidos', corpo);
            fecharDialogo(dom.dialogo);
            aoSalvar(detalhe, idEmEdicao ? 'editado' : 'criado');
        } catch (erro) {
            mostrarErro(erro.message);
        } finally {
            dom.salvar.disabled = false;
        }
    }

    async function abrir({ titulo, sub, botao, tipo, prioridade, descricao, itensIniciais, id }) {
        idEmEdicao = id ?? null;
        dom.titulo.textContent = titulo;
        dom.sub.textContent = sub;
        dom.salvar.textContent = botao;
        dom.form.elements.tipoPedido.value = tipo;
        dom.form.elements.prioridade.value = prioridade;
        dom.descricao.value = descricao ?? '';
        itens = itensIniciais;
        limparErros(dom.form);
        dom.erro.hidden = true;

        if (!equipamentos) {
            try {
                equipamentos = await api.get('/api/equipamentos/select');
            } catch (erro) {
                mostrarErro(`Não foi possível carregar os equipamentos: ${erro.message}`);
            }
        }
        renderizarItens();
        abrirDialogo(dom.dialogo);
    }

    dom.form.addEventListener('change', evento => {
        if (evento.target.name === 'tipoPedido') {
            lerItensDaTela(evento.target.value === 'EQUIPAMENTO' ? 'USO_GERAL' : 'EQUIPAMENTO');
            renderizarItens();
        }
    });
    dom.adicionar.addEventListener('click', adicionarItem);
    dom.form.addEventListener('submit', salvar);
    pintarIcones(dom.dialogo);

    return {
        abrirNovo() {
            return abrir({
                titulo: 'Novo pedido', sub: 'Escolha o tipo e diga o que você precisa.', botao: 'Cadastrar pedido',
                tipo: 'EQUIPAMENTO', prioridade: 'MEDIA', descricao: '', itensIniciais: [{ ...ITEM_VAZIO }]
            });
        },
        abrirEdicao(detalhe) {
            return abrir({
                id: detalhe.id,
                titulo: `Editar pedido #${detalhe.id}`,
                sub: 'Só pedidos pendentes podem ser editados. Os itens salvos substituem os atuais.',
                botao: 'Salvar alterações',
                tipo: detalhe.tipoPedido,
                prioridade: detalhe.prioridade,
                descricao: detalhe.descricao,
                itensIniciais: detalhe.itens.map(i => ({
                    idEquipamento: i.idEquipamento ?? '', descricaoItem: i.descricaoItem ?? '',
                    quantidade: i.quantidade, observacao: i.observacao ?? '', equipamento: i.equipamento
                }))
            });
        }
    };
}
