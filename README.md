# Demonstração de Comunicação Bidirecional em uma TWA


## 🚀 Como Funciona:

A comunicação entre a TWA e o app nativo é realizada através de dois mecanismos distintos, um para cada direção.

### 1. Comunicação: Web → App Nativo (via `postMessage`)

Este é o método mais robusto e moderno, projetado especificamente para TWAs. Ele é assíncrono e não requer o recarregamento da página.

**Fluxo de Dados:**
`JavaScript na Página` → `Service Worker` → `Chrome (Provedor da TWA)` → `Intent (Broadcast)` → `BroadcastReceiver no App Nativo`

**Passo a Passo:**
1.  **Gatilho (Web - `script.js`):** O usuário clica em um botão na página web, que executa a função `navigator.serviceWorker.controller.postMessage(message)`.
2.  **Ponte (Chrome):** Quando a página está rodando dentro de uma TWA, o Chrome (que atua como provedor das Custom Tabs) **intercepta** essa chamada `postMessage`.
3.  **Tradução (Chrome → Android):** O Chrome converte a mensagem web em um `Intent` do sistema Android. Este `Intent` tem uma ação específica (`android.support.customtabs.action.POST_MESSAGE`) e carrega a mensagem como um dado extra.
4.  **Recepção (Nativo - `TwaBroadcastReceiver.java`):** A aplicação Android possui um `BroadcastReceiver` registrado no `AndroidManifest.xml` para "escutar" por Intents com essa ação. Ao receber a transmissão, o método `onReceive` é executado, extraindo a mensagem e permitindo que o app nativo atue sobre ela (neste caso, exibindo um Toast).

### 2. Comunicação: App Nativo → Web (via Deep Link)

Este método é mais simples conceitualmente, mas envolve o recarregamento da página web para entregar a informação.

**Fluxo de Dados:**
`App Java` → `Cria URL com dados` → `Cria Intent de Visualização (VIEW)` → `Sistema Android` → `Entrega Intent à MainActivity` → `onNewIntent()` → `TwaLauncher recarrega a TWA` → `JavaScript lê a URL`

**Passo a Passo:**
1.  **Gatilho (Nativo - `MainActivity.java`):** A aplicação nativa decide enviar dados para a web.
2.  **Construção da URL:** O app constrói uma nova URL, anexando os dados como parâmetros de consulta (ex: `http://10.0.2.2:8080/?message=minha-mensagem`). A mensagem é codificada com `URLEncoder` para ser segura para URLs.
3.  **Navegação via Intent:** O app cria um `Intent` com a ação `ACTION_VIEW` e a nova URL. Graças ao `<intent-filter>` (Deep Link) configurado no `AndroidManifest.xml`, o sistema Android sabe que este app deve manipular essa URL.
4.  **Entrega do Intent (O Ponto Chave - `onNewIntent`):** Como a `MainActivity` já está aberta, o sistema Android não a recria. Em vez disso, ele chama o método `onNewIntent(intent)`. É **essencial** sobrescrever este método para lidar com o novo `Intent`.
5.  **Recarregamento da TWA:** Dentro de `onNewIntent`, usamos o `TwaLauncher` para relançar a TWA com a nova URI recebida. Isso força a página web a recarregar para a nova URL.
6.  **Leitura (Web - `script.js`):** Quando a página recarrega, o JavaScript utiliza `URLSearchParams(window.location.search)` para ler os parâmetros da URL, decodifica a mensagem e a exibe na tela.

---

## 🛠️ Como Executar e Testar

Siga estes passos para ver a comunicação funcionando localmente.

### Pré-requisitos

*   [Android Studio](https://developer.android.com/studio) instalado.
*   Um Emulador Android (com Google Chrome instalado) ou um dispositivo físico com depuração USB ativada.
*   [Python 3](https://www.python.org/downloads/) instalado.
*   O código-fonte deste projeto.

### Passo 1: Iniciar o Servidor Web Local 🖥️

O app Android precisa acessar os arquivos `html`, `js` e `sw`.

1.  Abra um terminal (linha de comando).
2.  Navegue até o diretório que contém os arquivos web (`/twa-cominicacao` neste projeto).
    ```bash
    cd /caminho/para/o/projeto/twa-cominicacao/
    ```
3.  Inicie o servidor local na porta 8080.
    ```bash
    python3 -m http.server 8080
    ```
4.  Mantenha este terminal aberto. Ele está servindo a página para o emulador.

> **Nota:** O IP `10.0.2.2` no código Android é um alias especial que o emulador usa para se conectar ao `localhost` da máquina host (seu computador).

### Passo 2: Executar o App Android 📱

1.  Abra o projeto `TWADemo` no Android Studio.
2.  Abra a janela do **Logcat** (`View` > `Tool Windows` > `Logcat`) para observar os logs em tempo real.
3.  Selecione seu emulador/dispositivo na barra de ferramentas.
4.  Clique no botão **Run 'app'** (▶️).

### Passo 3: Verificar a Comunicação 🔍

Observe a seguinte sequência de eventos:

1.  **Lançamento Inicial:**
    *   **Na Tela do Emulador:** O app abrirá e imediatamente lançará a TWA em tela cheia, exibindo `index.html`. A caixa de mensagem mostrará "Aguardando mensagem do App...".
    *   **No Logcat:** Você verá a mensagem `D/MainActivity: TwaBroadcastReceiver registrado com sucesso.`.
    *   **No Terminal do Servidor:** Você verá requisições `GET` para `/`, `/script.js`, e `/sw.js`.

2.  **Teste Android → Web (Automático):** Após 5 segundos, o app nativo enviará uma mensagem.
    *   **No Logcat:** Procure pelas mensagens:
        *   `D/MainActivity: Construindo Intent para URL: http://10.0.2.2:8080/?message=...`
        *   `D/MainActivity: onNewIntent chamado! Nova URL: ...`
    *   **Na Tela do Emulador:** A página web piscará e recarregará. A caixa de mensagem será atualizada para exibir a mensagem vinda do Java, com um fundo verde.

3.  **Teste Web → Android (Manual):**
    *   **Na Tela do Emulador:** Clique no botão **"Enviar para Android"**.
    *   Um alerta do JavaScript aparecerá, seguido por um **Toast do Android** na parte inferior da tela com a mensagem "Mensagem da TWA: Olá do JavaScript!...".
    *   **No Logcat:** Você verá a mensagem do receiver: `D/TwaBroadcastReceiver: Mensagem recebida da TWA: ...`.

---

## 🚨 Solução de Problemas (Troubleshooting)

| Problema                                                         | Causa Provável                                                               | Solução                                                                                                                                                                             |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TWA exibe `net::ERR_CONNECTION_REFUSED`.                           | O servidor Python não está rodando ou está inacessível.                        | Verifique se o terminal com `python3 -m http.server 8080` está ativo. Confirme se a URL no `MainActivity.java` é exatamente `http://10.0.2.2:8080`.                         |
| A mensagem do Android (após 5s) não aparece na página web.       | O método `onNewIntent` está faltando ou incorreto na `MainActivity`.           | Verifique no **Logcat** se a mensagem "onNewIntent chamado!" aparece. Se não, revise a implementação do método `onNewIntent` na sua `MainActivity.java`.                         |
| O `alert` "controller não encontrado" aparece ao clicar no botão. | O Service Worker não está ativo.                                             | Recarregue a TWA (feche e reabra o app). Um SW precisa ser registrado e ativado para se tornar o `controller`, o que pode falhar na primeira carga em certas condições. |
| O Toast do Android não aparece ao clicar no botão.               | Erro na configuração do `BroadcastReceiver` ou do `Manifest`.                  | Verifique no **Logcat** se há logs do `TwaBroadcastReceiver`. Revise a declaração do `<receiver>` no `AndroidManifest.xml` para garantir que a ação e o `exported="true"` estão corretos. |

---

## 📚 Termos Essenciais e Leitura Adicional

*   TWA postMessage communication
*   android-browser-helper postMessage example
*   Trusted Web Activity deep link
*   TWA send data from native to web
*   TWA vs WebView communication
*   Digital Asset Links verification (necessário para HTTPS e produção)
*   TwaLauncher e CustomTabsCallback