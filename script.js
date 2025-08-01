// NOVO: Registra o Service Worker assim que a página carregar.
// Isso é OBRIGATÓRIO para a comunicação via postMessage funcionar.
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(registration => {
        console.log('Service Worker registrado com sucesso:', registration);
    }).catch(error => {
        console.error('Falha ao registrar Service Worker:', error);
    });
}

document.addEventListener('DOMContentLoaded', () => {

    const sendToAndroidBtn = document.getElementById('sendToAndroidBtn');
    const messageDisplay = document.getElementById('message-display');

    // ==========================================================
    // PARTE 1: ENVIAR MENSAGEM DA WEB PARA O ANDROID
    // ==========================================================
    sendToAndroidBtn.addEventListener('click', () => {
        // A comunicação é feita através do Service Worker Controller.
        if (navigator.serviceWorker && navigator.serviceWorker.controller) {
            const message = `Olá do JavaScript! O horário é: ${new Date().toLocaleTimeString()}`;
            // O controller do Service Worker envia a mensagem. O Chrome (rodando a TWA)
            // irá interceptar isso e repassar para o app nativo.
            navigator.serviceWorker.controller.postMessage(message);
            alert('Mensagem enviada para o App Android! Verifique o Toast no app.');
        } else {
            // Este erro agora pode significar que o SW não ativou ainda. Recarregue a página.
            alert('Erro: `navigator.serviceWorker.controller` não encontrado. O Service Worker está ativo? Tente recarregar a página.');
        }
    });

    // ==========================================================
    // PARTE 2: RECEBER MENSAGEM DO ANDROID NA WEB
    // ==========================================================
    const params = new URLSearchParams(window.location.search);
    const messageFromAndroid = params.get('message');

    if (messageFromAndroid) {
        messageDisplay.textContent = decodeURIComponent(messageFromAndroid); // Decodificar a mensagem
        messageDisplay.style.backgroundColor = '#c8e6c9';
    }
});