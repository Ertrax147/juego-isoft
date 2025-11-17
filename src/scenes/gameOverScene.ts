import Phaser from 'phaser';

import MusicScene from './musicScene';
// Importamos la clase solo como TIPO, ya no la instanciamos aquí directamente
import { GamePlatformAPI } from '../api-connection/GamePlatformAPI'; 

import type { FinalGameStats } from '../game-managers/StatsManager'; 

interface GameStatsData {
    stats: FinalGameStats; 
}

export default class GameOverScene extends Phaser.Scene {

    private gameStats!: FinalGameStats; 
    // MODIFICADO: No hacemos 'new' aquí, solo definimos el tipo
    private api: GamePlatformAPI;

    constructor() {
        super({ key: 'GameOverScene' });
        // MODIFICADO: Recuperamos la API que iniciamos en main.ts
        this.api = (window as any).gameApi;
    }

    init(data: GameStatsData) {
        if (data.stats) {
            this.gameStats = data.stats; 
            
            console.log(`Game Stats Received: Score: ${this.gameStats.score}, Kills: ${this.gameStats.kills}`);
            
            this.sendSessionUpdate();
        }
    }

    preload() {
        this.load.image('game-over-bg', 'assets/images/backgrounds/game-over-bg.png');
        this.load.image('back-btn', 'assets/images/buttons/back-btn.png');
        this.load.image('back-btn-hover', 'assets/images/buttons/back-btn-hover.png');
        this.load.image('play-again-btn', 'assets/images/buttons/game-over/play-again-btn.png');
        this.load.image('play-again-btn-hover', 'assets/images/buttons/game-over/play-again-btn-hover.png');
    }

    create() {
        const { width, height } = this.scale

        this.input.setDefaultCursor('default');

        this.add.image(width / 2, height / 2, 'game-over-bg').setOrigin(0.5).setDisplaySize(width, height);

        const musicScene = this.scene.get('MusicScene') as MusicScene;
        if (musicScene) {
            musicScene.stopAllMusic();
            musicScene.playMenuMusic();
        }

        this.setupButtons(width, height);
        this.displayStats(width, height);
    }

    private setupButtons(width: number, height: number) {
        const MARGIN = 20;

        const backButton = this.add.image(MARGIN, MARGIN, 'back-btn')
            .setOrigin(0, 0)
            .setInteractive();

        backButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            this.scene.start('MainMenuScene');
        });
        this.setupButtonHover(backButton, 'back-btn', 'back-btn-hover');

        const playAgainButton = this.add.image(width * 0.77, height * 0.8, 'play-again-btn')
            .setOrigin(0.5)
            .setInteractive();

        playAgainButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            this.scene.start('DifficultyScene');
        });
        this.setupButtonHover(playAgainButton, 'play-again-btn', 'play-again-btn-hover');
    }
    
    private setupButtonHover(button: Phaser.GameObjects.Image, defaultTexture: string, hoverTexture: string) {
        button.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: this.registry.get('sfxVolume') ?? 0.5 });
            button.setTexture(hoverTexture);
        });

        button.on('pointerout', () => {
            button.setTexture(defaultTexture);
        });
    }

    private displayStats(width: number, height: number) {
        const startY = height * 0.45;
        const lineHeight = height * 0.06;
        const x = width * 0.12;
        const fontSize = '50px';
        const color = '#FFFFFF';

        let yOffset = startY;

        const formattedTime = this.formatTime(this.gameStats.timePlayed);

        this.addStatLine(x, yOffset, `Puntuación: ${this.gameStats.score}`, color, fontSize);
        yOffset += lineHeight;

        this.addStatLine(x, yOffset, `Asesinatos: ${this.gameStats.kills}`, color, fontSize);
        yOffset += lineHeight;

        this.addStatLine(x, yOffset, `Tiempo Jugado: ${formattedTime}`, color, fontSize);
        yOffset += lineHeight;

        this.addStatLine(x, yOffset, `Disparos Totales: ${this.gameStats.totalShots}`, color, fontSize);
    }

    private formatTime(totalSeconds: number): string {
        const secs = Math.floor(totalSeconds);
        const minutes = Math.floor(secs / 60);
        const seconds = secs % 60;
        const minutesStr = String(minutes).padStart(2, '0');
        const secondsStr = String(seconds).padStart(2, '0');
        return `${minutesStr}:${secondsStr}`;
    }

    private addStatLine(x: number, y: number, text: string, color: string, fontSize: string): Phaser.GameObjects.Text {
        return this.add.text(x, y, text, {
            fontSize: fontSize,
            color: color
        });
    }

    private async sendSessionUpdate() {
        const payload = {
            gameSessionDurationSeconds: this.gameStats.timePlayed, 
            scoreAchieved: this.gameStats.score
        };

        try {
            // Usamos this.api que ahora apunta a la instancia global autenticada
            await this.api.updateSession(payload);
            console.log("Score and session updated successfully.");
        } catch (e) {
            console.error("Failed to update session data.");
        }
    }
}