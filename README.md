# Controle de Gratificações — Polícia RCC

Ferramenta web para acompanhar o **tempo em função** de cada policial e organizar as **gratificações a cada ciclo de 20 minutos**, no horário oficial de Brasília.

> Desenvolvido em conjunto por **Annerys** e pelo **Claude** (IA da Anthropic), para a Polícia Militar Revolução Contra o Crime (RCC), no Habbo Hotel.

**Demonstração:** https://anneryshb.github.io/controle-gratificacoes-rcc/

---

## Sobre

Quem está de serviço precisa saber há quanto tempo cada policial está em função e quando chega a hora de gratificá-lo. Esta ferramenta resolve isso com um cartão por policial, com dois cronômetros independentes, e sem depender de planilhas ou de contagem manual.

## Funcionalidades

- **Cadastro rápido:** nick, função e horário de início (digitado manualmente ou preenchido com o botão "Agora").
- **Funções pré-definidas:** Recepção, Sentinela, Operadores, Auxiliar Operacional (AO), Cabo da Guarda (CG), Auxiliar do Cabo da Guarda (ACG) e Oficial da Guarda (OG).
- **Cartão por policial** com:
  - **Tempo em função:** cronômetro contínuo, que só para quando o registro é excluído.
  - **Próxima gratificação:** contagem de 20 minutos que para em 00:00 e sinaliza que é hora de gratificar.
  - **Histórico de gratificações:** quantidade e horário de cada uma.
- **Estrela:** registra a gratificação e reinicia o ciclo de 20 minutos (liberada só ao fim do ciclo).
- **Lápis:** edita nick, função e horário sem apagar o registro.
- **Lixeira:** exclui o registro, com confirmação em dois cliques para evitar acidentes.
- **Horário de Brasília:** relógio e data sempre no fuso `America/Sao_Paulo`.
- **Modo claro e escuro**, com a escolha lembrada pelo navegador.
- **Layout responsivo:** funciona em computador, tablet e celular.

## Como funciona o ciclo de gratificação

1. O policial é cadastrado com o horário em que assumiu a função.
2. Os dois cronômetros começam juntos a partir desse horário.
3. Quando a contagem chega a 00:00, o cartão destaca que é hora de gratificar e a estrela é liberada.
4. Ao clicar na estrela, a gratificação é registrada com o horário e a contagem de 20 minutos recomeça do zero.
5. O tempo total em função continua correndo até o registro ser excluído.

Os cronômetros são calculados a partir dos horários guardados, então continuam corretos mesmo se a página for fechada e aberta de novo.

## Como usar

### No computador

1. Baixe a pasta do projeto e **mantenha todos os arquivos juntos**.
2. Abra o `index.html` no navegador (Chrome, Edge ou Firefox). Não é preciso instalar nada.

### Online, pelo GitHub Pages

1. No repositório, abra **Settings → Pages**.
2. Em **Source**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`.
3. Salve e aguarde um ou dois minutos para o link ser gerado.

## Estrutura do projeto

| Arquivo | Função |
| --- | --- |
| `index.html` | Estrutura da página |
| `style.css` | Visual, temas claro e escuro e layout responsivo |
| `script.js` | Cronômetros, cadastro, edição, exclusão e armazenamento |
| `logo.png` | Logo da RCC |
| `README.md` | Documentação do projeto |

## Tecnologias

- HTML, CSS e JavaScript puros, sem frameworks e sem dependências de código.
- Fontes **Rajdhani** e **Inter**, carregadas pelo Google Fonts. Sem internet, o navegador usa fontes do sistema e a ferramenta continua funcionando.

## Armazenamento de dados e privacidade

Os registros ficam salvos apenas no navegador de quem usa (`localStorage`). Nenhum dado é enviado a servidores e não há rastreamento, cookies de terceiros nem coleta de informações. Por isso, cada computador ou navegador guarda os seus próprios registros.

## Personalização

No arquivo `script.js`, é possível ajustar:

- `FUNCS`: lista de funções disponíveis no cadastro.
- `CYCLE`: duração do ciclo de gratificação, em milissegundos (hoje, 20 minutos).

Se alterar o ciclo, atualize também o texto "Ciclo de 20 minutos" no `index.html`.

## Compatibilidade

Navegadores atuais (Chrome, Edge, Firefox e Safari) em computador e celular.

## Possíveis evoluções

- Integração com o RCCSystem (login do policial e busca de nicks).
- Aviso sonoro quando o ciclo de 20 minutos terminar.

## Créditos e licença

Desenvolvimento: feito em conjunto por **Annerys** e pelo **Claude** (IA da Anthropic). A ideia, os requisitos e as decisões de design são do autor; o Claude ajudou na programação.
Licença: a definir conforme as regras do GTI e da RCC.
