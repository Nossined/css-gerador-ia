#CSS Gerador com IA

Um gerador de componentes HTML e CSS em tempo real alimentado por Inteligência Artificial (Modelo Llama 3.3 via Groq API). Desenvolvido inteiramente com Vanilla JavaScript, sem frameworks, focando em performance, manipulação de DOM e segurança client-side.

##Sobre o Projeto

A ideia principal deste projeto foi construir uma interface limpa e reativa onde o usuário pode descrever um componente visual (ex: "Um botão neon pulsante") e a IA gera, injeta e renderiza o código instantaneamente na tela. 

Mais do que apenas um consumo de API, o desafio foi gerenciar estados de carregamento, construir um Design System com variáveis CSS e garantir que dados sensíveis (como a API Key) não ficassem expostos sendo um iniciante total no assunto.

##Funcionalidades e Decisões Técnicas

* **Consumo de IA Assíncrono:** Utilização de `fetch` com `async/await` e blocos `try/catch/finally` para requisições na API da Groq sem travar a interface do usuário.
* **Segurança Client-Side (localStorage):** A chave de API do usuário é salva no `localStorage` do navegador, garantindo que o dado sensível nunca passe pelos meus servidores ou fique exposto no código-fonte.
* **Injeção de Código Segura:** O resultado gerado pela IA é tratado via Regex para remover marcações Markdown (```html) e injetado dinamicamente via `srcdoc` em um iframe para renderização em tempo real (Sandboxing visual).
* **Feedback Visual Completo:** Implementação de *Skeleton Loaders* (shimmer effect) e *Spinners* durante o tempo de requisição da IA, além de alertas temporários para tratamento de erros HTTP.
* **Design System & Micro-interações:** Construção de interface responsiva usando variáveis globais no `:root` do CSS. Criação matemática de um *Ripple Effect* nos botões usando coordenadas baseadas no clique do mouse (`getBoundingClientRect`).

##Tecnologias Utilizadas

* **HTML5 Semântico:** Estruturação correta com `<header>`, `<main>` e `<section>`.
* **CSS3 Moderno:** Flexbox, CSS Variables, Keyframe Animations e responsividade.
* **Vanilla JavaScript (ES6+):** Manipulação de DOM pura, Event Listeners dinâmicos e Promises.
* **Groq API:** Integração com o modelo `llama-3.3-70b-versatile` pela sua extrema velocidade de inferência.

##Como testar localmente

1. Clone o repositório para a sua máquina:
   
```bash
   git clone https://github.com/SeuUsuario/css-gerador-ia.git
