import axios, { type AxiosInstance } from 'axios';

export interface LeaderboardEntry {
    rank: number;
    score: number;
    username: string;
}

interface SessionUpdatePayload {
    gameSessionDurationSeconds: number;
    scoreAchieved: number;
}

export class GamePlatformAPI {
    // Apunta al backend local. 
    // NOTA: En producción esto debería ser una variable de entorno.
    private readonly BASE_URL = 'http://localhost:8080/v1'; 
    
    // El ID ya no es fijo, se recibe al iniciar
    private gameId: string; 
    private apiInstance: AxiosInstance;

    // Constructor modificado para recibir las credenciales
    constructor(token: string, gameId: string) {
        this.gameId = gameId;

        this.apiInstance = axios.create({
            baseURL: this.BASE_URL,
            timeout: 3000, 
        });
        
        // Interceptor modificado: Usa el token inyectado, no el localStorage
        this.apiInstance.interceptors.request.use(config => {
            // Ya no necesitamos leer localStorage aquí
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        }, error => {
            return Promise.reject(error);
        });
    }

    public async updateSession(payload: SessionUpdatePayload): Promise<any> {
        // Se usa this.gameId dinámico
        const url = `/collection/my-games/${this.gameId}/session-update`;
        
        try {
            const response = await this.apiInstance.put(url, payload);
            console.log("API Success (Session Update):", response.data);
            return response.data;
        } catch (error) {
            console.error("API Error (Session Update):", error);
            throw error;
        }
    }

    public async getLeaderboard(): Promise<LeaderboardEntry[]> {
        const url = `/collection/leaderboards/${this.gameId}`;
        
        try {
            const response = await this.apiInstance.get(url);
            console.log("Ranking recibido:", response.data);
            
            // CORRECCIÓN IMPORTANTE:
            // Accedemos a response.data.data para obtener el Array real
            // Si response.data.data no existe, devolvemos array vacío [] para evitar crash
            if (response.data && Array.isArray(response.data.data)) {
                return response.data.data as LeaderboardEntry[];
            }
            return []; // Retorno seguro si la estructura no coincide
        } catch (error) {
            console.error("API Error (Leaderboard):", error);
            return []; 
        }
    }

    public async getPlayerScore(): Promise<number | null> {
        // 1. Usamos la ruta correcta
        const url = `/collection/my-games/${this.gameId}`;

        try {
            const response = await this.apiInstance.get(url);
            console.log("API Success (Player Score):", response.data); // <--- MIRA ESTO EN CONSOLA

            // 2. Verificamos la estructura anidada
            // Backend responde: { data: { highScore: 100, ... } }
            if (response.data && response.data.data) {
                // 3. Leemos el campo EXACTO (highScore)
                // Usa '?? 0' para que si viene null, devuelva 0 en vez de fallar
                return response.data.data.highScore ?? 0;
            }
            return 0;
        } catch (error) {
            console.error("API Error (Player Score):", error);
            return null;
        }
    }

    /**
     * Verifica si el token y el juego son válidos llamando al backend.
     * Retorna true si todo está bien, false si el token es falso/expirado.
     */
    public async validateSession(): Promise<boolean> {
        // Usamos el endpoint de launch-info que ya verifica propiedad y token
        const url = `/collection/my-games/${this.gameId}/launch-info`;
        try {
            await this.apiInstance.get(url);
            return true; // El backend dijo OK, el token sirve
        } catch (error) {
            console.error("Validación de sesión fallida:", error);
            return false; // El backend rechazó el token
        }
    }
}