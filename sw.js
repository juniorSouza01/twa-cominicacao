// sw.js - Service Worker
// Este arquivo é essencial para a comunicação via postMessage.

// O evento 'install' é acionado quando o service worker é registrado pela primeira vez.
self.addEventListener('install', event => {
    console.log('Service Worker: Instalado');
    // Força o service worker recém-instalado a se tornar o ativo.
    // Importante para que o 'controller' esteja disponível na primeira carga.
    self.skipWaiting();
});

// O evento 'activate' é acionado quando o service worker se torna ativo.
self.addEventListener('activate', event => {
    console.log('Service Worker: Ativado');
    // Garante que a página cliente seja controlada por este SW imediatamente.
    event.waitUntil(self.clients.claim());
});

// O evento 'fetch' permite interceptar requisições de rede.
// Para este exemplo simples, não precisamos fazer nada, apenas deixamos a requisição passar.
self.addEventListener('fetch', event => {
    // Não fazemos nada, o navegador vai lidar com a requisição normalmente.
});