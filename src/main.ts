import { createApp } from 'vue';
import App from './App.vue';
import './style.css';
import { GamePlatformAPI } from './api-connection/GamePlatformAPI';

// Función para mostrar la pantalla de error (reutilizable)
function showAccessDenied() {
    document.body.innerHTML = `
        <div style="
            display: flex; 
            flex-direction: column; 
            justify-content: center; 
            align-items: center; 
            height: 100vh; 
            background-color: #1a1a1a; 
            color: white; 
            font-family: Arial, sans-serif;
            text-align: center;
        ">
            <h1 style="color: #ff4d4d; margin-bottom: 20px;">🚫 Acceso Denegado</h1>
            <p>Tu sesión no es válida o ha expirado.</p>
            <p>Por favor, vuelve a la plataforma y lanza el juego nuevamente.</p>
        </div>
    `;
}

async function initGame() {
    // 1. Leer parámetros
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const gameId = params.get('gameId');

    // 2. Validación básica de existencia
    if (!token || !gameId) {
        showAccessDenied();
        return;
    }

    // 3. Instanciar API
    const api = new GamePlatformAPI(token, gameId);

    // 4. VALIDACIÓN REAL CON EL BACKEND [NUEVO]
    // Intentamos conectar con el backend antes de mostrar el juego
    const isValid = await api.validateSession();

    if (isValid) {
        // Si el token es real, guardamos la API y arrancamos
        console.log("Sesión validada correctamente.");
        (window as any).gameApi = api;
        createApp(App).mount('#app');
    } else {
        // Si el token es falso (backend devolvió 401/403), bloqueamos
        console.error("Token inválido rechazado por el servidor.");
        showAccessDenied();
    }
}

// Ejecutamos la inicialización
initGame();