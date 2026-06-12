/* ============================================================================
   PROJETO: CSS GERADOR COM IA
   ARQUIVO: script.js
   ----------------------------------------------------------------------------
   Este script gerencia toda a lógica do nosso site:
   1. Captura e armazena a chave da API da Groq de forma segura no navegador.
   2. Manipula o HTML e CSS do site (DOM) para criar interações e efeitos.
   3. Faz a requisição assíncrona para a API da Groq (IA Llama 3.3).
   4. Exibe os resultados em tempo real e permite copiá-los facilmente.
   
   Todos os conceitos importantes estão comentados abaixo de forma didática!
   ============================================================================ */

/* ----------------------------------------------------------------------------
   1. SELEÇÃO DE ELEMENTOS DO DOM (DOCUMENT OBJECT MODEL)
   O DOM é a representação do seu HTML estruturado no Javascript.
   Usamos o `document.querySelector` para buscar elementos pelas suas classes (.) ou IDs (#).
   ---------------------------------------------------------------------------- */

// Elementos da área de prompt e botão de geração
const botaoGerar = document.querySelector("#btn-gerar");
const caixaTexto = document.querySelector(".caixatexto");

// Elementos da área de resultados (código e visualização)
const blocoCodigo = document.querySelector("#bloco-codigo");
const resultadoIframe = document.querySelector("#resultado-iframe");

// Indicadores e botão da chave de API
const statusDot = document.querySelector("#status-chave-dot");
const statusTexto = document.querySelector("#status-chave-texto");
const btnConfig = document.querySelector("#btn-configurar-chave");

// Elementos do Modal de Configuração
const modalConfig = document.querySelector("#modal-config");
const btnFecharModal = document.querySelector("#btn-fechar-modal");
const inputApiKey = document.querySelector("#input-api-key");
const btnLimparChave = document.querySelector("#btn-limpar-chave");
const btnSalvarChave = document.querySelector("#btn-salvar-chave");

// Elementos extras de feedback visual (Alerta, Copiar, Sugestões, Loaders)
const containerAlerta = document.querySelector("#container-alerta");
const btnCopiar = document.querySelector("#btn-copiar-codigo");
const chipsSugestoes = document.querySelectorAll(".chip-sugestao"); // querySelectorAll seleciona uma LISTA de elementos
const carregadorBloco = document.querySelector("#carregador-bloco");
const skeletonPreview = document.querySelector("#skeleton-preview");


/* ----------------------------------------------------------------------------
   2. GERENCIAMENTO SEGURO DA CHAVE DE API (localStorage)
   Para evitar que a chave de API fique visível publicamente no código e seja
   revogada ou abusada, nós usamos o `localStorage` do próprio navegador do usuário.
   Ele funciona como um pequeno banco de dados que guarda informações mesmo se
   o usuário fechar o site ou reiniciar o computador!
   ---------------------------------------------------------------------------- */

// Carrega a chave de API guardada no navegador do usuário (se houver)
let chaveApi = localStorage.getItem("groq_api_key") || "";

/**
 * Função para atualizar visualmente se a chave de API está ativa no cabeçalho
 */
function atualizarIndicadorChave() {
    if (chaveApi) {
        statusDot.classList.add("ativo"); // Acende a bolinha verde
        statusTexto.textContent = "Chave conectada";
        inputApiKey.value = chaveApi; // Preenche o campo de texto do modal para mostrar que já tem uma salva
    } else {
        statusDot.classList.remove("ativo"); // Apaga a bolinha verde (fica vermelha por padrão)
        statusTexto.textContent = "Sem chave de API";
        inputApiKey.value = ""; // Limpa o campo se não houver chave
    }
}

// Executa a função imediatamente ao carregar o site para verificar o estado da chave
atualizarIndicadorChave();


/* ----------------------------------------------------------------------------
   3. EVENT LISTENERS (OUVINTES DE EVENTO) DO MODAL DE CONFIGURAÇÃO
   Estes listeners observam cliques do usuário para abrir e fechar as configurações.
   ---------------------------------------------------------------------------- */

// Abre o modal de configurações
btnConfig.addEventListener("click", () => {
    modalConfig.classList.add("ativo");
});

// Fecha o modal ao clicar no botão "X"
btnFecharModal.addEventListener("click", () => {
    modalConfig.classList.remove("ativo");
});

// Fecha o modal se o usuário clicar no fundo escuro fora da janela
modalConfig.addEventListener("click", (evento) => {
    // Se o clique ocorreu na sobreposição preta e não dentro do card branco
    if (evento.target === modalConfig) {
        modalConfig.classList.remove("ativo");
    }
});

/**
 * Função utilitária para exibir alertas flutuantes vermelhos ou verdes na tela.
 * @param {string} mensagem - O texto que aparecerá na mensagem.
 * @param {string} tipo - "erro" ou "sucesso" para alterar as cores do banner.
 */
function mostrarAlerta(mensagem, tipo = "erro") {
    containerAlerta.innerHTML = `
        <div class="alerta alerta-${tipo}">
            ${tipo === 'sucesso' ? '✨' : '⚠️'} ${mensagem}
        </div>
    `;
    
    // Limpa a mensagem após 5 segundos (5000ms) automaticamente
    setTimeout(() => {
        containerAlerta.innerHTML = "";
    }, 5000);
}

// Salva a chave digitada pelo usuário no navegador
btnSalvarChave.addEventListener("click", () => {
    const chaveDigitada = inputApiKey.value.trim();
    
    // Verifica se o campo não está vazio ou muito curto
    if (!chaveDigitada || chaveDigitada.length < 10) {
        mostrarAlerta("Por favor, cole uma chave de API válida da Groq.");
        return;
    }
    
    // Salva na memória do navegador e na variável local
    chaveApi = chaveDigitada;
    localStorage.setItem("groq_api_key", chaveDigitada);
    
    atualizarIndicadorChave();
    modalConfig.classList.remove("ativo"); // Fecha o modal
    mostrarAlerta("Sua chave foi salva de forma segura! 🎉", "sucesso");
});

// Exclui a chave de API do navegador do usuário
btnLimparChave.addEventListener("click", () => {
    chaveApi = "";
    localStorage.removeItem("groq_api_key");
    
    atualizarIndicadorChave();
    modalConfig.classList.remove("ativo");
    mostrarAlerta("Chave de API removida.", "erro");
});


/* ----------------------------------------------------------------------------
   4. INTERAÇÕES ÚTEIS DA INTERFACE (SUGESTÕES E BOTÃO DE COPIAR)
   ---------------------------------------------------------------------------- */

// Lógica dos chips de sugestões rápidas
// Como 'chipsSugestoes' é uma lista, usamos .forEach para programar cada um individualmente
chipsSugestoes.forEach((chip) => {
    chip.addEventListener("click", () => {
        // Pega o valor do atributo 'data-prompt' configurado no HTML
        const promptEscolhido = chip.getAttribute("data-prompt");
        // Preenche o campo de texto do usuário com esse prompt
        caixaTexto.value = promptEscolhido;
        // Joga o cursor do mouse para dentro da caixa de texto
        caixaTexto.focus();
    });
});

// Lógica de Copiar Código com feedback visual
btnCopiar.addEventListener("click", async () => {
    const textoParaCopiar = blocoCodigo.textContent;
    
    // Verifica se a área de código não tem o texto inicial padrão
    if (textoParaCopiar === "O código gerado pela IA aparecerá aqui..." || !textoParaCopiar) {
        mostrarAlerta("Ainda não há nenhum código gerado para ser copiado.");
        return;
    }
    
    // Tenta copiar o texto usando a API moderna de área de transferência
    try {
        await navigator.clipboard.writeText(textoParaCopiar);
        
        // Efeito visual no botão de copiar
        btnCopiar.classList.add("sucesso");
        btnCopiar.innerHTML = "✅ Copiado com sucesso!";
        
        // Volta o botão ao normal depois de 2 segundos (2000ms)
        setTimeout(() => {
            btnCopiar.classList.remove("sucesso");
            btnCopiar.innerHTML = "📋 Copiar Código";
        }, 2000);
        
    } catch (erro) {
        console.error("Falha ao copiar:", erro);
        mostrarAlerta("Não foi possível copiar automaticamente. Selecione e copie manualmente.");
    }
});


/* ----------------------------------------------------------------------------
   5. FUNÇÃO ASSÍNCRONA PRINCIPAL DE REQUISIÇÃO (IA DA GROQ)
   Uma função assíncrona (`async`) nos permite realizar tarefas que demoram um
   tempo para terminar (como buscar dados na internet) sem travar ou congelar
   a tela do usuário. Usamos o `await` para esperar a resposta da API antes de avançar.
   ---------------------------------------------------------------------------- */
async function gerarcodigo() {
    
    // 1. Verificações iniciais de segurança
    if (!chaveApi) {
        mostrarAlerta("Você precisa configurar sua chave de API nas Configurações (⚙️) antes de gerar código.");
        modalConfig.classList.add("ativo"); // Abre o modal automaticamente para facilitar
        return;
    }
    
    const textoUsuario = caixaTexto.value.trim();
    if (!textoUsuario) {
        mostrarAlerta("Descreva o que você quer gerar antes de clicar no botão.");
        return;
    }
    
    // 2. Transiciona o site para o estado de Carregamento (Loading)
    botaoGerar.disabled = true; // Desabilita o botão para o usuário não clicar várias vezes consecutivas
    botaoGerar.textContent = "Gerando Código com IA... ⚡️";
    
    // Mostra o loader sobre a área de código e o esqueleto animado no Preview
    carregadorBloco.classList.add("ativo");
    resultadoIframe.style.display = "none";
    skeletonPreview.style.display = "block";
    
    /* ------------------------------------------------------------------------
       ESTRUTURA TRY-CATCH-FINALLY
       É a melhor prática para lidar com erros na internet.
       - Try (Tentar): Tenta executar a requisição.
       - Catch (Capturar): Se qualquer linha no 'Try' falhar, o código pula imediatamente
         para cá, permitindo que a gente trate o erro sem travar a aplicação inteira.
       - Finally (Finalmente): Executa sempre no final de tudo, independentemente de
         ter dado certo ou errado, ótimo para limpar loadings e reativar botões.
       ------------------------------------------------------------------------ */
    try {
        const enderecoApi = "https://api.groq.com/openai/v1/chat/completions";
        
        // Faz a requisição de rede para a API oficial da Groq
        const resposta = await fetch(enderecoApi, {
            method: "POST", // Método POST envia dados para o servidor
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + chaveApi // Autoriza a chamada usando sua chave de API
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile", // Modelo de linguagem robusto da Meta rodando no Groq
                messages: [
                    {
                        role: "system",
                        // O prompt de sistema define a persona e as regras rígidas da IA
                        content: "Você é um gerador de código HTML e CSS de altíssima qualidade. Responda APENAS com código limpo e funcional. NUNCA use markdown, crases de código (como ```html ou ```) ou qualquer tipo de explicação de texto. Formato obrigatório: primeiro uma tag <style> com todo o CSS interno (estilizações modernas, layouts em flexbox/grid, cores contrastantes, bordas suaves, efeitos de transição) e logo em seguida a estrutura HTML limpa e intuitiva necessária para o que o usuário pedir. Siga EXATAMENTE o que o usuário pedir. Se pedir algo quicando ou flutuando, use translateY no @keyframes. Se pedir algo girando, use rotate."
                    },
                    {
                        role: "user",
                        content: textoUsuario // Envia o pedido escrito pelo usuário na caixatexto
                    }
                ]
            })
        });
        
        // Verifica se o servidor retornou sucesso (código HTTP na faixa de 200)
        if (!resposta.ok) {
            // Tenta obter a mensagem de erro do JSON retornado da API
            const dadosErro = await resposta.json().catch(() => ({}));
            const textoErro = dadosErro?.error?.message || `Erro HTTP ${resposta.status}`;
            throw new Error(textoErro); // Força um erro para pular direto para o bloco 'catch'
        }
        
        // Converte a resposta bruta do servidor em um objeto legível em JS (JSON)
        const dados = await resposta.json();
        
        // Extrai o conteúdo de texto da resposta da IA
        let resultado = dados.choices[0].message.content;
        
        // Limpeza de segurança caso a IA ignore as instruções do sistema e inclua tags markdown de código
        resultado = resultado
            .replace(/```html/gi, "")
            .replace(/```css/gi, "")
            .replace(/```/gi, "")
            .trim();
            
        // Insere o código limpo no visualizador de texto na tela do usuário
        blocoCodigo.textContent = resultado;
        
        // Injeta o código HTML + CSS diretamente dentro do iframe para renderização visual em tempo real!
        resultadoIframe.srcdoc = resultado;
        
    } catch (erro) {
        // Tratamento elegante do erro
        console.error("Erro completo na requisição:", erro);
        mostrarAlerta(`Houve um problema na geração do código: ${erro.message}`);
        
        blocoCodigo.textContent = `Erro encontrado:\n${erro.message}\n\nDicas:\n1. Certifique-se de que sua Chave de API está correta nas Configurações.\n2. Verifique se o seu computador tem conexão de internet ativa.\n3. Se o limite de requisições gratuitas da Groq foi atingido, aguarde alguns minutos e tente novamente.`;
    } finally {
        // Este bloco sempre executa quando o processo termina (com sucesso ou falha).
        // Desativa os estados de carregamento para devolver o controle ao usuário
        botaoGerar.disabled = false;
        botaoGerar.textContent = "Gerar Código com IA ⚡️";
        
        carregadorBloco.classList.remove("ativo");
        skeletonPreview.style.display = "none";
        resultadoIframe.style.display = "block";
    }
}


/* ----------------------------------------------------------------------------
   6. RIPPLE EFFECT (EFEITO ONDA NO BOTÃO) E ACIONADOR DE GERAR CÓDIGO
   Abaixo, nós unificamos os event listeners do clique no botão principal para
   resolver o bug do seu código original que gerava duas chamadas à API por clique.
   Agora, um único clique ativa a animação física visual e inicia a geração!
   ---------------------------------------------------------------------------- */
botaoGerar.addEventListener("click", (evento) => {
    
    // 1. CRIAÇÃO DO RIPPLE EFFECT (MANTIDO DO SEU CÓDIGO ORIGINAL - MUITO LEGAL!)
    // Cria um elemento do tipo span dinamicamente na página
    const ripple = document.createElement("span");
    ripple.classList.add("ripple");
    
    // Mede as dimensões de largura e altura reais do botão na tela
    const rect = botaoGerar.getBoundingClientRect();
    
    // O círculo da onda precisa ter como diâmetro o maior lado do botão para cobri-lo inteiro
    const tamanho = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = tamanho + "px";
    
    // Centraliza o ponto inicial do círculo exatamente nas coordenadas X e Y de onde o mouse clicou
    ripple.style.left = (evento.clientX - rect.left - tamanho / 2) + "px";
    ripple.style.top = (evento.clientY - rect.top - tamanho / 2) + "px";
    
    // Anexa a nova onda dentro do botão no HTML
    botaoGerar.appendChild(ripple);
    
    // Executa a remoção do elemento após 0.6 segundos (fim da animação CSS)
    // Isso evita que seu HTML acumule centenas de tags span vazias à medida que você clica
    setTimeout(() => {
        ripple.remove();
    }, 600);
    
    // 2. CHAMA A FUNÇÃO DE IA
    // Como unificamos as funções aqui, a IA é executada apenas uma vez por clique, salvando sua cota de requisições!
    gerarcodigo();
});