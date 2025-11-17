import Phaser from 'phaser';
import { GamePlatformAPI, type LeaderboardEntry } from '../api-connection/GamePlatformAPI';

const RANKING_STYLE = {
    USER_NAME_COLOR: '#FFFFFF',
    USER_NAME_FONT_SIZE: '70px',
    SCORE_FONT_SIZE: '70px',
    VERTICAL_SPACING: 76,
};

export default class RankingScene extends Phaser.Scene {

    // MODIFICADO: Definimos solo la propiedad, no instanciamos con 'new'
    private api: GamePlatformAPI;
    private leaderboardData: LeaderboardEntry[] = [];
    private playerScore: number | null = null;

    constructor() {
        super({ key: 'RankingScene' });
        // MODIFICADO: Asignamos la instancia global creada en main.ts
        this.api = (window as any).gameApi;
    }

    preload() {
        this.load.image('ranking-bg', 'assets/images/backgrounds/ranking-bg.png');
        this.load.image('back-btn', 'assets/images/buttons/back-btn.png');
        this.load.image('back-btn-hover', 'assets/images/buttons/back-btn-hover.png');
        this.load.image('back-bg', 'assets/images/backgrounds/difficulty-bg.png');
    }

    async create() {
        const { width, height } = this.scale;

        this.add.image(width / 2, height / 2, 'ranking-bg')
            .setOrigin(0.5)
            .setDisplaySize(width, height);

        this.setupBackButton();

        const loadingText = this.add.text(width * 0.5, height * 0.6, 'Cargando ranking...', {
            fontSize: '60px',
            color: '#FFFFFF',
            fontFamily: 'Averia Libre, Arial'
        }).setOrigin(0.5);

        try {
            // Aquí this.api ya tiene el token y gameId correctos
            this.leaderboardData = await this.api.getLeaderboard();
            console.log("Leaderboard Data:", this.leaderboardData);

            this.playerScore = await this.api.getPlayerScore();
            console.log("Player Score:", this.playerScore);

            loadingText.destroy();

            if (this.leaderboardData.length === 0) {
                this.add.text(width * 0.5, height * 0.6, 'No hay datos de ranking disponibles', {
                    fontSize: '50px',
                    color: '#FFFFFF',
                    fontFamily: 'Averia Libre, Arial'
                }).setOrigin(0.5);
                return;
            }

            this.displayScores(width, height);

        } catch (error) {
            console.error("Error al obtener el ranking:", error);
            loadingText.setText('Error al cargar el ranking');
        }
    }

    private displayScores(width: number, height: number) {
        const RANK_POSITIONS = {
            TOP_1: { x: width * 0.5, y: height * 0.62 },
            TOP_2: { x: width * 0.19, y: height * 0.7 },
            TOP_3: { x: width * 0.81, y: height * 0.7 },
            MY_SCORE: { x: width * 0.5, y: height * 0.87 },
        };

        const TOP_1_COLOR = 'rgba(255, 215, 0, 0.81)';
        const TOP_2_COLOR = '#C0C0C0';
        const TOP_3_COLOR = '#CD7F32';

        const sorted = this.leaderboardData.sort((a, b) => b.score - a.score);

        if (sorted[0]) this.addRankEntry(RANK_POSITIONS.TOP_1.x, RANK_POSITIONS.TOP_1.y, sorted[0].username, sorted[0].score, TOP_1_COLOR);
        if (sorted[1]) this.addRankEntry(RANK_POSITIONS.TOP_2.x, RANK_POSITIONS.TOP_2.y, sorted[1].username, sorted[1].score, TOP_2_COLOR);
        if (sorted[2]) this.addRankEntry(RANK_POSITIONS.TOP_3.x, RANK_POSITIONS.TOP_3.y, sorted[2].username, sorted[2].score, TOP_3_COLOR);

        const myScoreText = this.playerScore !== null
            ? this.playerScore.toLocaleString()
            : 'Sin datos del jugador';

        this.add.text(RANK_POSITIONS.MY_SCORE.x, RANK_POSITIONS.MY_SCORE.y, myScoreText, {
            fontSize: RANKING_STYLE.SCORE_FONT_SIZE,
            color: RANKING_STYLE.USER_NAME_COLOR,
            fontFamily: 'Averia Libre, Arial'
        }).setOrigin(0.5);
    }

    private addRankEntry(
        x: number,
        y: number,
        username: string,
        score: number,
        scoreColor: string
    ) {
        const scoreY = y - RANKING_STYLE.VERTICAL_SPACING;

        this.add.text(x, scoreY, score.toString(), {
            fontSize: RANKING_STYLE.SCORE_FONT_SIZE,
            color: scoreColor,
            fontFamily: 'Averia Libre, Arial'
        }).setOrigin(0.5);

        this.add.text(x, y, username, {
            fontSize: RANKING_STYLE.USER_NAME_FONT_SIZE,
            color: RANKING_STYLE.USER_NAME_COLOR,
            fontFamily: 'Averia Libre, Arial'
        }).setOrigin(0.5);
    }

    private setupBackButton() {
        const MARGIN = 20;
        const sfxVolume = this.registry.get('sfxVolume') ?? 0.5;

        const backButton = this.add.image(MARGIN, MARGIN, 'back-btn')
            .setOrigin(0, 0)
            .setInteractive();

        backButton.on('pointerup', () => {
            this.sound.play('click-sound', { volume: sfxVolume });
            this.scene.start('MainMenuScene');
        });

        backButton.on('pointerover', () => {
            this.sound.play('hover-sound', { volume: sfxVolume });
            backButton.setTexture('back-btn-hover');
        });

        backButton.on('pointerout', () => {
            backButton.setTexture('back-btn');
        });
    }
}