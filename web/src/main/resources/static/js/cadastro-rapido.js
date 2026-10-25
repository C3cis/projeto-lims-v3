// Botão "+" ao lado de um select: cadastra localização, fornecedor ou projeto pela rota própria
// (POST /api/localizacoes, /api/fornecedores, /api/projetos) num modal pequeno e devolve { id, nome }
// para o select usar o ID criado. O modal é montado na hora e abre por cima do formulário que chamou.
//   const novo = await cadastroRapido('localizacao');   // null se cancelar
import { api } from './api.js';
import { icone } from './icons.js';
import { el } from './utils/dom.js';
import { abrirDialogo, fecharDialogo, FECHADO } from './componentes/dialogos.js';
import { marcarErro, limparErros } from './componentes/formularios.js';

const TIPOS = {
    localizacao: {
        titulo: 'Nova localização',
        url: '/api/localizacoes',
        campos: [
            { nome: 'nomeSetor', rotulo: 'Nome do setor', obrigatorio: true, max: 100 },
            { nome: 'descricao', rotulo: 'Descrição', max: 255 }
        ],
        nome: criado => criado.nomeSetor
    },
    fornecedor: {
        titulo: 'Novo fornecedor',
        url: '/api/fornecedores',
        campos: [
            { nome: 'nome', rotulo: 'Nome', obrigatorio: true, max: 100 },
            { nome: 'telefone', rotulo: 'Telefone', tipo: 'tel', max: 20 },
            { nome: 'email', rotulo: 'E-mail', tipo: 'email', max: 150 }
        ],
        nome: criado => criado.nome
    },
    projeto: {
        titulo: 'Novo projeto',
        url: '/api/projetos',
        campos: [
            { nome: 'nome', rotulo: 'Nome', obrigatorio: true, max: 100 },
            { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea' },
            { nome: 'dataInicio', rotulo: 'Início', tipo: 'date' },
            { nome: 'dataFim', rotulo: 'Fim', tipo: 'date' }
        ],
        // Mesma regra do backend (400): fim antes do início
        validar: dados => (dados.dataInicio && dados.dataFim && dados.dataFim < dados.dataInicio)
            ? { campo: 'dataFim', mensagem: 'O fim não pode ser antes do início.' }
            : null,
        nome: criado => criado.nome
    }
};

let sequencia = 0;

function controle(campo, id) {
    const comum = { id, name: campo.nome, class: 'lb-input', required: campo.obrigatorio || undefined, maxlength: campo.max };
    return campo.tipo === 'textarea'
        ? el('textarea', comum)
        : el('input', { ...comum, type: campo.tipo ?? 'text' });
}

export function cadastroRapido(chave) {
    const tipo = TIPOS[chave];
    const prefixo = `rapido-${++sequencia}`;
    return new Promise(resolve => {
        let criado = null;
        const erro = el('p', { class: 'lb-aviso err', role: 'alert', hidden: true }, icone('alert'), el('span'));
        const form = el('form', { class: 'lb-dialogform', novalidate: true },
            el('div', { class: 'lb-mh' },
                el('div', {}, el('h2', { id: `${prefixo}-titulo`, text: tipo.titulo }), el('p', { text: 'Fica disponível na hora para os outros cadastros.' })),
                el('button', { type: 'button', class: 'lb-iconbtn', 'data-fechar': true, 'aria-label': 'Fechar' }, icone('x'))
            ),
            el('div', { class: 'lb-mb' }, erro, tipo.campos.map(campo => {
                const id = `${prefixo}-${campo.nome}`;
                return el('div', { class: 'lb-field' },
                    el('label', { for: id }, campo.rotulo, campo.obrigatorio ? el('span', { class: 'obrig', 'aria-hidden': 'true', text: ' *' }) : null),
                    controle(campo, id),
                    el('p', { class: 'lb-help' })
                );
            })),
            el('div', { class: 'lb-mf' },
                el('button', { type: 'button', class: 'lb-btn', 'data-fechar': true, text: 'Cancelar' }),
                el('button', { type: 'submit', class: 'lb-btn lb-btn--primary', text: 'Cadastrar' })
            )
        );
        const dialogo = el('dialog', { class: 'lb-modal lb-modal--estreito', 'aria-labelledby': `${prefixo}-titulo` }, form);

        form.addEventListener('submit', async evento => {
            evento.preventDefault();
            limparErros(form);
            erro.hidden = true;
            const dados = {};
            tipo.campos.forEach(campo => { dados[campo.nome] = form.elements[campo.nome].value.trim() || null; });

            const faltando = tipo.campos.find(campo => campo.obrigatorio && !dados[campo.nome]);
            const emailInvalido = tipo.campos.find(campo => campo.tipo === 'email' && !form.elements[campo.nome].validity.valid);
            let invalido = null;
            if (faltando) invalido = { campo: faltando.nome, mensagem: `Informe ${faltando.rotulo.toLowerCase()}.` };
            else if (emailInvalido) invalido = { campo: emailInvalido.nome, mensagem: 'Confira o e-mail.' };
            else invalido = tipo.validar?.(dados) ?? null;
            if (invalido) {
                marcarErro(form.elements[invalido.campo], invalido.mensagem);
                form.elements[invalido.campo].focus();
                return;
            }

            const botao = form.querySelector('[type="submit"]');
            botao.disabled = true;
            try {
                const resposta = await api.post(tipo.url, dados);
                criado = { id: resposta.id, nome: tipo.nome(resposta) };
                fecharDialogo(dialogo);
            } catch (e) {
                erro.querySelector('span').textContent = e.message;
                erro.hidden = false;
            } finally {
                botao.disabled = false;
            }
        });
        dialogo.addEventListener(FECHADO, () => {
            dialogo.remove();
            resolve(criado);
        });

        document.body.append(dialogo);
        abrirDialogo(dialogo);
        form.elements[tipo.campos[0].nome].focus();
    });
}
