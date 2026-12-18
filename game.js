
// ==========================================
// NMBTC - KEEP IT COOL
// Industrial Cooling Pressure Challenge
// Phaser 3.90.0
// ==========================================

const GAME_WIDTH = 1920;
const GAME_HEIGHT = 1080;

const BLUE = 0x004EA8;
const BLUE_LIGHT = 0x2679CF;
const DARK = 0x101820;
const WHITE = 0xFFFFFF;
const GREEN = 0x39C879;
const YELLOW = 0xF4C542;
const RED = 0xE94B4B;

const FONT = "Verdana, sans-serif";
const GAME_DURATION = 60;
const LEADERBOARD_KEY = "nmbKeepItCoolLeaderboard";

class KeepItCool extends Phaser.Scene {

  constructor() {
    super("KeepItCool");
  }

  preload() {
    this.load.image(
      "datacenter",
      "a_crisp_cinematic_isometric_3d_rendered_industria.png"
    );
  }

  create() {
    this.createBackground();
    this.createHeader();
    this.showStartScreen();

    this.input.on("pointerup", () => {
      this.setButtonHeld(false);
    });

    this.input.on("pointerupoutside", () => {
      this.setButtonHeld(false);
    });

    this.game.events.on("blur", () => {
      this.setButtonHeld(false);
    });
  }

  // ==========================================
  // BACKGROUND
  // ==========================================

  createBackground() {
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      DARK
    );

    if (this.textures.exists("datacenter")) {
      const bg = this.add.image(
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        "datacenter"
      );

      const scale = Math.max(
        GAME_WIDTH / bg.width,
        GAME_HEIGHT / bg.height
      );

      bg.setScale(scale);
      bg.setDepth(0);
    }

    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x07111D,
      0.58
    ).setDepth(1);
  }

  // ==========================================
  // HEADER
  // ==========================================

  createHeader() {

    this.add.text(70, 28, "NMBTC", {
      fontFamily: FONT,
      fontSize: "19px",
      fontStyle: "bold",
      color: "#8FAAC5",
      letterSpacing: 3
    }).setDepth(10);

    this.add.text(70, 55, "KEEP IT COOL", {
      fontFamily: FONT,
      fontSize: "34px",
      fontStyle: "bold",
      color: "#FFFFFF",
      letterSpacing: 2
    }).setDepth(10);

    this.add.rectangle(70, 112, 1780, 2, BLUE)
      .setOrigin(0, 0.5)
      .setDepth(10);

    this.add.text(1850, 70, "AI DATA CENTER COOLING CHALLENGE", {
      fontFamily: FONT,
      fontSize: "17px",
      color: "#B9C8D8",
      letterSpacing: 1
    }).setOrigin(1, 0.5).setDepth(10);
  }

  // ==========================================
  // START SCREEN
  // ==========================================

  showStartScreen() {
    this.startOverlay = this.add.container(0, 0).setDepth(30);

    const panel = this.add.rectangle(
      960, 560, 900, 620, 0x101B28, 0.97
    ).setStrokeStyle(3, BLUE);

    const title = this.add.text(960, 325, "KEEP IT COOL", {
      fontFamily: FONT,
      fontSize: "54px",
      fontStyle: "bold",
      color: "#FFFFFF",
      letterSpacing: 2
    }).setOrigin(0.5);

    const introduction = this.add.text(
      960, 420,
      "Your cooling system is under pressure.",
      {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: "#FFFFFF",
        align: "center"
      }
    ).setOrigin(0.5);

    const holdInstruction = this.add.text(
      960, 505,
      "HOLD the button to increase pressure.",
      {
        fontFamily: FONT,
        fontSize: "20px",
        color: "#FFFFFF",
        align: "center"
      }
    ).setOrigin(0.5);

    const releaseInstruction = this.add.text(
      960, 550,
      "RELEASE to let pressure decrease.",
      {
        fontFamily: FONT,
        fontSize: "20px",
        color: "#FFFFFF",
        align: "center"
      }
    ).setOrigin(0.5);

    const objectiveInstruction = this.add.text(
      960, 615,
      "Keep pressure in the GREEN zone for 60 seconds.",
      {
        fontFamily: FONT,
        fontSize: "20px",
        color: "#FFFFFF",
        align: "center"
      }
    ).setOrigin(0.5);

    const safeZone = this.add.text(
      960, 690,
      "OPTIMAL PRESSURE: 65–75 PSI",
      {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: "#39C879"
      }
    ).setOrigin(0.5);

    const startButton = this.add.rectangle(
      960, 785, 360, 76, BLUE
    ).setInteractive({
      useHandCursor: true
    });

    const startLabel = this.add.text(
      960, 785, "START CHALLENGE",
      {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: "#FFFFFF",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    startButton.on("pointerover", () => {
      startButton.setFillStyle(BLUE_LIGHT);
    });

    startButton.on("pointerout", () => {
      startButton.setFillStyle(BLUE);
    });

    startButton.on("pointerdown", () => {
      this.startOverlay.destroy();
      this.startGame();
    });

    this.startOverlay.add([
      panel,
      title,
      introduction,
      holdInstruction,
      releaseInstruction,
      objectiveInstruction,
      safeZone,
      startButton,
      startLabel
    ]);
  }

  // ==========================================
  // GAME SETUP
  // ==========================================

  startGame() {

    if (this.endOverlay) {
      this.endOverlay.destroy();
      this.endOverlay = null;
    }

    if (this.buttonHitArea) {
      this.buttonHitArea.destroy();
      this.buttonHitArea = null;
    }

    if (this.buttonContainer) {
      this.buttonContainer.destroy(true);
      this.buttonContainer = null;
    }

    if (this.gameUI) {
      this.gameUI.destroy(true);
      this.gameUI = null;
    }

    this.gameActive = true;
    this.buttonHeld = false;

    this.elapsed = 0;
    this.remaining = GAME_DURATION;

    this.pressure = 70;
    this.outOfRangeTime = 0;
    this.timeInRange = 0;
    this.timeInIdealRange = 0;

    this.disturbance = 0;
    this.disturbanceTimer = 0;

    this.createGameInterface();
    this.updateGameInterface();
  }

  // ==========================================
  // GAME INTERFACE
  // ==========================================

  createGameInterface() {
    this.gameUI = this.add.container(0, 0).setDepth(15);

    const panel = this.add.rectangle(
      960, 475, 1180, 420, 0x101B28, 0.94
    ).setStrokeStyle(2, 0x52677D);

    const panelAccent = this.add.rectangle(
      960, 266, 1180, 4, BLUE
    );

    const panelHeading = this.add.text(
      960, 295,
      "COOLING SYSTEM MONITOR",
      {
        fontFamily: FONT,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#8FAAC5",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    this.timerLabel = this.add.text(960, 165, "60", {
      fontFamily: FONT,
      fontSize: "54px",
      fontStyle: "bold",
      color: "#FFFFFF"
    }).setOrigin(0.5);

    const timerDescription = this.add.text(
      960, 220, "SECONDS REMAINING", {
        fontFamily: FONT,
        fontSize: "14px",
        color: "#AFC1D3",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    // Live score
    this.liveScoreLabel = this.add.text(
      1570, 165, "0",
      {
        fontFamily: FONT,
        fontSize: "34px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    const liveScoreDescription = this.add.text(
      1570, 207, "CURRENT SCORE",
      {
        fontFamily: FONT,
        fontSize: "12px",
        color: "#AFC1D3",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    const pressureHeading = this.add.text(
      960, 345,
      "SYSTEM PRESSURE",
      {
        fontFamily: FONT,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#AFC1D3",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    this.pressureLabel = this.add.text(960, 415, "70.0", {
      fontFamily: FONT,
      fontSize: "82px",
      fontStyle: "bold",
      color: "#FFFFFF"
    }).setOrigin(0.5);

    const psiLabel = this.add.text(960, 480, "PSI", {
      fontFamily: FONT,
      fontSize: "18px",
      color: "#AFC1D3",
      letterSpacing: 4
    }).setOrigin(0.5);

    this.gaugeGraphics = this.add.graphics();

    this.gaugeX = 510;
    this.gaugeY = 535;
    this.gaugeWidth = 900;
    this.gaugeHeight = 20;

    this.gaugeMinLabel = this.add.text(
      this.gaugeX, 565, "0 PSI", {
        fontFamily: FONT,
        fontSize: "13px",
        color: "#AFC1D3"
      }
    );

    this.gaugeMaxLabel = this.add.text(
      this.gaugeX + this.gaugeWidth, 565, "100 PSI", {
        fontFamily: FONT,
        fontSize: "13px",
        color: "#AFC1D3"
      }
    ).setOrigin(1, 0);

    const rangeLabel = this.add.text(
      960, 610, "OPTIMAL OPERATING RANGE  |  65–75 PSI", {
        fontFamily: FONT,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#39C879",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    this.statusDot = this.add.circle(
      745, 665, 7, GREEN
    );

    this.statusLabel = this.add.text(
      960, 665, "SYSTEM PRESSURE STABLE", {
        fontFamily: FONT,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#39C879",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    this.warningGraphics = this.add.graphics();

    this.warningCaption = this.add.text(
      960, 695,
      "PRESSURE DEVIATION TIMER",
      {
        fontFamily: FONT,
        fontSize: "12px",
        color: "#8FAAC5",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    this.instructionLabel = this.add.text(
      960, 1010,
      "HOLD TO INCREASE PRESSURE  •  RELEASE TO DECREASE", {
        fontFamily: FONT,
        fontSize: "16px",
        color: "#FFFFFF",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    this.gameUI.add([
      panel,
      panelAccent,
      panelHeading,
      this.timerLabel,
      timerDescription,
      this.liveScoreLabel,
      liveScoreDescription,
      pressureHeading,
      this.pressureLabel,
      psiLabel,
      this.gaugeGraphics,
      this.gaugeMinLabel,
      this.gaugeMaxLabel,
      rangeLabel,
      this.statusDot,
      this.statusLabel,
      this.warningGraphics,
      this.warningCaption,
      this.instructionLabel
    ]);

    this.createControlButton();
  }

  // ==========================================
  // CONTROL BUTTON
  // ==========================================

  createControlButton() {
    this.buttonContainer = this.add.container(960, 830)
      .setDepth(25);

    this.buttonShadow = this.add.circle(
      0, 10, 105, 0x000000, 0.4
    );

    this.controlButton = this.add.circle(
      0, 0, 100, BLUE
    );

    this.buttonRing = this.add.circle(0, 0, 108);
    this.buttonRing.setStrokeStyle(4, WHITE, 0.4);

    this.buttonLabel = this.add.text(
      0, 0, "PRESS\n& HOLD", {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: "#FFFFFF",
        align: "center",
        lineSpacing: 5
      }
    ).setOrigin(0.5);

    this.buttonContainer.add([
      this.buttonShadow,
      this.controlButton,
      this.buttonRing,
      this.buttonLabel
    ]);

    this.buttonHitArea = this.add.rectangle(
      960, 830, 220, 220, 0xFFFFFF, 0.001
    ).setDepth(100);

    this.buttonHitArea.setInteractive({
      useHandCursor: true
    });

    this.buttonHitArea.on("pointerdown", () => {
      if (!this.gameActive) return;
      this.setButtonHeld(true);
    });

    this.buttonHitArea.on("pointerover", () => {
      if (!this.buttonHeld) {
        this.controlButton.setFillStyle(BLUE_LIGHT);
      }
    });

    this.buttonHitArea.on("pointerout", () => {
      if (!this.buttonHeld) {
        this.controlButton.setFillStyle(BLUE);
      }
    });
  }

  // ==========================================
  // BUTTON STATE
  // ==========================================

  setButtonHeld(held) {
    if (!this.gameActive || !this.controlButton) return;

    this.buttonHeld = held;

    if (held) {
      this.controlButton.setFillStyle(BLUE_LIGHT);
      this.buttonRing.setStrokeStyle(5, WHITE, 0.85);
      this.buttonLabel.setText("PUMPING\nPRESSURE");
      this.buttonContainer.setY(835);
    } else {
      this.controlButton.setFillStyle(BLUE);
      this.buttonRing.setStrokeStyle(4, WHITE, 0.4);
      this.buttonLabel.setText("PRESS\n& HOLD");
      this.buttonContainer.setY(830);
    }
  }

  // ==========================================
  // GAME UPDATE
  // ==========================================

  update(time, delta) {
    if (!this.gameActive) return;

    const dt = Math.min(delta / 1000, 0.05);

    this.elapsed += dt;
    this.remaining = Math.max(0, GAME_DURATION - this.elapsed);

    this.updatePressure(dt);
    this.checkPressureRange(dt);
    this.updateGameInterface();

    if (this.remaining <= 0 && this.gameActive) {
      this.finishGame(true);
    }
  }

  // ==========================================
  // PRESSURE SIMULATION
  // ==========================================

  updatePressure(dt) {
    const progress = this.elapsed / GAME_DURATION;

    const pumpRate = this.buttonHeld ? 13.5 : -9.5;
    const difficulty = 1 + progress * 2.0;

    const waveOne =
      Math.sin(this.elapsed * 0.75) * 2.8 * difficulty;

    const waveTwo =
      Math.sin(this.elapsed * 1.8) * 1.5 * difficulty;

    const waveThree =
      Math.sin(this.elapsed * 2.7) * 0.9 * difficulty;

    this.disturbanceTimer -= dt;

    if (this.disturbanceTimer <= 0) {
      this.disturbanceTimer = Phaser.Math.FloatBetween(
        2.0,
        Math.max(1.2, 4.5 - progress * 2.5)
      );

      const intensity = 1.5 + progress * 2.0;

      this.disturbance = Phaser.Math.FloatBetween(
        -1,
        1
      ) * 4.5 * intensity;
    }

    this.disturbance *= Math.pow(0.45, dt);

    const environmentalChange =
      waveOne +
      waveTwo +
      waveThree +
      this.disturbance;

    this.pressure += (
      pumpRate + environmentalChange
    ) * dt;

    this.pressure = Phaser.Math.Clamp(
      this.pressure,
      0,
      100
    );
  }

  // ==========================================
  // SAFE ZONE / FAILURE
  // ==========================================

  checkPressureRange(dt) {
    const inRange =
      this.pressure >= 65 &&
      this.pressure <= 75;

    const idealRange =
      this.pressure >= 68 &&
      this.pressure <= 72;

    if (inRange) {
      this.outOfRangeTime = 0;
      this.timeInRange += dt;

      if (idealRange) {
        this.timeInIdealRange += dt;
      }

      this.statusLabel.setText("SYSTEM PRESSURE STABLE");
      this.statusLabel.setColor("#39C879");
      this.statusDot.setFillStyle(GREEN);

      return;
    }

    this.outOfRangeTime += dt;

    if (this.pressure < 65) {
      this.statusLabel.setText("PRESSURE TOO LOW");
    } else {
      this.statusLabel.setText("PRESSURE TOO HIGH");
    }

    const severe =
      this.pressure < 62 ||
      this.pressure > 78;

    this.statusLabel.setColor(
      severe ? "#E94B4B" : "#F4C542"
    );

    this.statusDot.setFillStyle(
      severe ? RED : YELLOW
    );

    if (this.outOfRangeTime >= 2.5) {
      this.finishGame(false);
    }
  }

  // ==========================================
  // SCORING
  // ==========================================

  calculateScore(success) {
    const safePoints = this.timeInRange * 100;
    const idealBonus = this.timeInIdealRange * 40;
    const completionBonus = success ? 1600 : 0;

    return Math.min(
      10000,
      Math.floor(
        safePoints + idealBonus + completionBonus
      )
    );
  }

  // ==========================================
  // UPDATE DISPLAY
  // ==========================================

  updateGameInterface() {
    this.timerLabel.setText(
      Math.ceil(this.remaining).toString()
    );

    this.pressureLabel.setText(
      this.pressure.toFixed(1)
    );

    const inRange =
      this.pressure >= 65 &&
      this.pressure <= 75;

    const idealRange =
      this.pressure >= 68 &&
      this.pressure <= 72;

    const severe =
      this.pressure < 62 ||
      this.pressure > 78;

    if (inRange) {
      this.pressureLabel.setColor("#39C879");
    } else if (severe) {
      this.pressureLabel.setColor("#E94B4B");
    } else {
      this.pressureLabel.setColor("#F4C542");
    }

    // Live score preview
    const currentScore = Math.floor(
      this.timeInRange * 100 +
      this.timeInIdealRange * 40
    );

    this.liveScoreLabel.setText(
      currentScore.toLocaleString("en-US")
    );

    // Subtle ideal-zone pulse
    if (idealRange) {
      const pulse = 1 + Math.sin(this.elapsed * 4) * 0.018;
      this.pressureLabel.setScale(pulse);
      this.statusDot.setScale(
        1 + Math.sin(this.elapsed * 4) * 0.25
      );
    } else {
      this.pressureLabel.setScale(1);
      this.statusDot.setScale(1);
    }

    // Warning feedback
    if (this.outOfRangeTime > 0) {
      const warningPulse =
        0.65 + Math.sin(this.elapsed * 8) * 0.25;

      this.warningCaption.setAlpha(warningPulse);
    } else {
      this.warningCaption.setAlpha(1);
    }

    // Timer warning under 10 seconds
    if (this.remaining <= 10) {
      this.timerLabel.setColor("#F4C542");
      this.timerLabel.setScale(
        1 + Math.sin(this.elapsed * 5) * 0.025
      );
    } else {
      this.timerLabel.setColor("#FFFFFF");
      this.timerLabel.setScale(1);
    }

    this.drawGauge();
    this.drawWarningBar();
  }

  // ==========================================
  // GAUGE
  // ==========================================

  drawGauge() {
    const g = this.gaugeGraphics;

    g.clear();

    const x = this.gaugeX;
    const y = this.gaugeY;
    const w = this.gaugeWidth;
    const h = this.gaugeHeight;

    g.fillStyle(0x293A4A, 1);
    g.fillRoundedRect(x, y, w, h, 8);

    // Danger zones
    g.fillStyle(RED, 0.85);
    g.fillRect(x, y, w * 0.60, h);
    g.fillRect(x + w * 0.80, y, w * 0.20, h);

    // Warning zones
    g.fillStyle(YELLOW, 0.95);
    g.fillRect(x + w * 0.60, y, w * 0.05, h);
    g.fillRect(x + w * 0.75, y, w * 0.05, h);

    // Optimal zone
    g.fillStyle(GREEN, 1);
    g.fillRect(
      x + w * 0.65,
      y,
      w * 0.10,
      h
    );

    // Tick marks
    g.lineStyle(2, WHITE, 0.5);

    for (let i = 0; i <= 10; i++) {
      const tickX = x + (w / 10) * i;

      g.beginPath();
      g.moveTo(tickX, y + h + 5);
      g.lineTo(tickX, y + h + 12);
      g.strokePath();
    }

    // Current pressure marker
    const markerX = x + (this.pressure / 100) * w;

    g.fillStyle(WHITE, 1);

    g.fillTriangle(
      markerX,
      y - 12,
      markerX - 10,
      y - 28,
      markerX + 10,
      y - 28
    );

    g.lineStyle(3, WHITE, 1);

    g.strokeLineShape(
      new Phaser.Geom.Line(
        markerX,
        y - 10,
        markerX,
        y + h + 10
      )
    );

    g.lineStyle(2, WHITE, 0.65);
    g.strokeRoundedRect(x, y, w, h, 8);

    // Optimal range boundary markers
    g.lineStyle(2, WHITE, 0.8);

    g.beginPath();
    g.moveTo(x + w * 0.65, y - 4);
    g.lineTo(x + w * 0.65, y + h + 4);
    g.moveTo(x + w * 0.75, y - 4);
    g.lineTo(x + w * 0.75, y + h + 4);
    g.strokePath();
  }

  // ==========================================
  // WARNING BAR
  // ==========================================

  drawWarningBar() {
    const g = this.warningGraphics;

    g.clear();

    const maxTime = 2.5;

    const progress = Phaser.Math.Clamp(
      this.outOfRangeTime / maxTime,
      0,
      1
    );

    const x = 660;
    const y = 715;
    const w = 600;
    const h = 8;

    g.fillStyle(0x293A4A, 1);
    g.fillRoundedRect(x, y, w, h, 4);

    if (progress > 0) {
      const warningColor =
        progress > 0.65 ? RED : YELLOW;

      g.fillStyle(warningColor, 1);

      g.fillRoundedRect(
        x,
        y,
        w * progress,
        h,
        4
      );
    }
  }

  // ==========================================
  // LEADERBOARD STORAGE
  // ==========================================

  getLeaderboard() {
    try {
      const stored = localStorage.getItem(LEADERBOARD_KEY);
      const scores = stored ? JSON.parse(stored) : [];

      if (!Array.isArray(scores)) return [];

      return scores
        .filter(entry =>
          entry &&
          typeof entry.initials === "string" &&
          typeof entry.score === "number"
        )
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

    } catch (error) {
      return [];
    }
  }

  saveLeaderboard(scores) {
    try {
      localStorage.setItem(
        LEADERBOARD_KEY,
        JSON.stringify(scores.slice(0, 3))
      );
      return true;
    } catch (error) {
      console.warn("Unable to save leaderboard:", error);
      return false;
    }
  }

  qualifiesForLeaderboard(score) {
    const scores = this.getLeaderboard();

    return (
      scores.length < 3 ||
      score > scores[scores.length - 1].score
    );
  }

  // ==========================================
  // END GAME
  // ==========================================

  finishGame(success) {
    if (!this.gameActive) return;

    this.gameActive = false;
    this.buttonHeld = false;

    if (this.buttonHitArea) {
      this.buttonHitArea.disableInteractive();
    }

    this.finalScore = this.calculateScore(success);

    this.finalSuccess = success;

    this.finalSurvived = Math.floor(this.elapsed);

    this.finalAccuracy = Math.round(
      (this.timeInRange / Math.max(this.elapsed, 1)) * 100
    );

    this.finalIdealAccuracy = Math.round(
      (this.timeInIdealRange / Math.max(this.elapsed, 1)) * 100
    );

    this.qualifies = this.qualifiesForLeaderboard(
      this.finalScore
    );

    this.initials = "";

    this.createEndScreen(false);
  }

  // ==========================================
  // END SCREEN / LEADERBOARD
  // ==========================================

  createEndScreen(saved = false) {
    if (this.endOverlay) {
      this.endOverlay.destroy();
    }

    this.endOverlay = this.add.container(0, 0)
      .setDepth(50);

    const panel = this.add.rectangle(
      960, 575, 1380, 900, 0x101B28, 0.98
    ).setStrokeStyle(
      3,
      this.finalSuccess ? GREEN : RED
    );

    const title = this.add.text(
      960, 165,
      this.finalSuccess
        ? "COOLING SYSTEM STABILIZED"
        : "SYSTEM FAILURE",
      {
        fontFamily: FONT,
        fontSize: this.finalSuccess ? "40px" : "46px",
        fontStyle: "bold",
        color: this.finalSuccess ? "#39C879" : "#E94B4B",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    const subtitle = this.add.text(
      960, 225,
      this.finalSuccess
        ? "You maintained control of the cooling system."
        : this.pressure < 65
          ? "System pressure dropped below the operating range."
          : "System pressure exceeded the operating range.",
      {
        fontFamily: FONT,
        fontSize: "19px",
        color: "#FFFFFF",
        align: "center"
      }
    ).setOrigin(0.5);

    // Final score
    const scoreDescription = this.add.text(
      960, 285,
      "FINAL PERFORMANCE SCORE",
      {
        fontFamily: FONT,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#AFC1D3",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    const scoreLabel = this.add.text(
      960, 330,
      this.finalScore.toLocaleString("en-US"),
      {
        fontFamily: FONT,
        fontSize: "58px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    const stats = this.add.text(
      960, 390,
      `${this.finalSurvived} SEC SURVIVED     |     ${this.finalAccuracy}% SAFE ZONE     |     ${this.finalIdealAccuracy}% IDEAL ZONE`,
      {
        fontFamily: FONT,
        fontSize: "15px",
        color: "#AFC1D3",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    const leaderboardHeading = this.add.text(
      960, 445,
      "TOP 3 OPERATORS",
      {
        fontFamily: FONT,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#FFFFFF",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    this.endOverlay.add([
      panel,
      title,
      subtitle,
      scoreDescription,
      scoreLabel,
      stats,
      leaderboardHeading
    ]);

    this.drawLeaderboard();

    if (saved) {
      const savedLabel = this.add.text(
        960, 635,
        "SCORE SAVED TO LEADERBOARD",
        {
          fontFamily: FONT,
          fontSize: "18px",
          fontStyle: "bold",
          color: "#39C879",
          letterSpacing: 1
        }
      ).setOrigin(0.5);

      this.endOverlay.add(savedLabel);
      this.createEndNavigation(900);
      return;
    }

    if (this.qualifies) {
      this.createInitialsKeyboard();
    } else {
      const noQualifyLabel = this.add.text(
        960, 675,
        "KEEP PLAYING TO EARN A TOP 3 POSITION",
        {
          fontFamily: FONT,
          fontSize: "17px",
          color: "#AFC1D3",
          letterSpacing: 1
        }
      ).setOrigin(0.5);

      this.endOverlay.add(noQualifyLabel);
      this.createEndNavigation(790);
    }
  }

  // ==========================================
  // DRAW TOP 3 LEADERBOARD
  // ==========================================

  drawLeaderboard() {
    const scores = this.getLeaderboard();

    const rowY = [495, 535, 575];

    for (let i = 0; i < 3; i++) {
      const entry = scores[i];

      const row = this.add.rectangle(
        960,
        rowY[i],
        650,
        34,
        i === 0 ? 0x19344B : 0x172431,
        0.95
      );

      const rank = this.add.text(
        675,
        rowY[i],
        `#${i + 1}`,
        {
          fontFamily: FONT,
          fontSize: "17px",
          fontStyle: "bold",
          color: i === 0 ? "#F4C542" : "#AFC1D3"
        }
      ).setOrigin(0, 0.5);

      const initials = this.add.text(
        820,
        rowY[i],
        entry ? entry.initials : "---",
        {
          fontFamily: FONT,
          fontSize: "17px",
          fontStyle: "bold",
          color: "#FFFFFF"
        }
      ).setOrigin(0.5);

      const score = this.add.text(
        1245,
        rowY[i],
        entry
          ? entry.score.toLocaleString("en-US")
          : "—",
        {
          fontFamily: FONT,
          fontSize: "17px",
          fontStyle: "bold",
          color: "#FFFFFF"
        }
      ).setOrigin(1, 0.5);

      this.endOverlay.add([
        row,
        rank,
        initials,
        score
      ]);
    }
  }

  // ==========================================
  // INITIALS ENTRY
  // ==========================================

  createInitialsKeyboard() {
    this.initials = "";

    const entryHeading = this.add.text(
      960, 625,
      "NEW HIGH SCORE! ENTER YOUR INITIALS",
      {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: "#39C879",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    this.initialsDisplay = this.add.text(
      960, 675,
      "_   _   _",
      {
        fontFamily: FONT,
        fontSize: "34px",
        fontStyle: "bold",
        color: "#FFFFFF",
        letterSpacing: 8
      }
    ).setOrigin(0.5);

    this.keyboardHint = this.add.text(
      960, 710,
      "SELECT THREE LETTERS",
      {
        fontFamily: FONT,
        fontSize: "12px",
        color: "#8FAAC5",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    this.endOverlay.add([
      entryHeading,
      this.initialsDisplay,
      this.keyboardHint
    ]);

    this.keyboardContainer = this.add.container(0, 0);
    this.endOverlay.add(this.keyboardContainer);

    const rows = [
      { letters: "QWERTYUIOP", y: 750 },
      { letters: "ASDFGHJKL", y: 802 },
      { letters: "ZXCVBNM", y: 854 }
    ];

    const keyWidth = 64;
    const keyHeight = 42;
    const gap = 8;

    rows.forEach(row => {
      const totalWidth =
        row.letters.length * keyWidth +
        (row.letters.length - 1) * gap;

      const startX = 960 - totalWidth / 2 + keyWidth / 2;

      [...row.letters].forEach((letter, index) => {
        const x = startX + index * (keyWidth + gap);

        this.createKeyboardKey(
          x,
          row.y,
          keyWidth,
          keyHeight,
          letter,
          () => this.addInitial(letter)
        );
      });
    });

    // Backspace
    this.createKeyboardKey(
      960 + 250,
      854,
      112,
      keyHeight,
      "DELETE",
      () => this.deleteInitial()
    );

    // Submit score
    this.submitScoreButton = this.add.rectangle(
      960, 920, 260, 54, BLUE
    ).setInteractive({
      useHandCursor: true
    });

    const submitLabel = this.add.text(
      960, 920, "SUBMIT SCORE",
      {
        fontFamily: FONT,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#FFFFFF",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    this.submitScoreButton.on("pointerover", () => {
      this.submitScoreButton.setFillStyle(BLUE_LIGHT);
    });

    this.submitScoreButton.on("pointerout", () => {
      this.submitScoreButton.setFillStyle(BLUE);
    });

    this.submitScoreButton.on("pointerdown", () => {
      this.submitInitials();
    });

    this.keyboardContainer.add([
      this.submitScoreButton,
      submitLabel
    ]);

    this.createEndNavigation(990);
  }

  // ==========================================
  // KEYBOARD BUTTON
  // ==========================================

  createKeyboardKey(x, y, width, height, label, callback) {
    const key = this.add.rectangle(
      x, y, width, height, 0x26394B
    ).setStrokeStyle(1, 0x52677D);

    key.setInteractive({
      useHandCursor: true
    });

    const text = this.add.text(
      x, y, label,
      {
        fontFamily: FONT,
        fontSize: label.length > 1 ? "11px" : "17px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    key.on("pointerover", () => {
      key.setFillStyle(BLUE_LIGHT);
    });

    key.on("pointerout", () => {
      key.setFillStyle(0x26394B);
    });

    key.on("pointerdown", () => {
      callback();
    });

    this.keyboardContainer.add([
      key,
      text
    ]);
  }

  // ==========================================
  // INITIALS INPUT
  // ==========================================

  addInitial(letter) {
    if (this.initials.length >= 3) return;

    this.initials += letter;
    this.updateInitialsDisplay();
  }

  deleteInitial() {
    this.initials = this.initials.slice(0, -1);
    this.updateInitialsDisplay();
  }

  updateInitialsDisplay() {
    const slots = [];

    for (let i = 0; i < 3; i++) {
      slots.push(this.initials[i] || "_");
    }

    this.initialsDisplay.setText(
      slots.join("   ")
    );
  }

  submitInitials() {
    if (this.initials.length !== 3) {
      this.keyboardHint.setText(
        "PLEASE ENTER ALL THREE INITIALS"
      );
      this.keyboardHint.setColor("#F4C542");
      return;
    }

    const scores = this.getLeaderboard();

    const newEntry = {
      initials: this.initials,
      score: this.finalScore,
      date: Date.now()
    };

    scores.push(newEntry);

    scores.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      return (a.date || 0) - (b.date || 0);
    });

    const saved = this.saveLeaderboard(scores);

    if (!saved) {
      this.keyboardHint.setText(
        "UNABLE TO SAVE SCORE - TRY AGAIN"
      );
      this.keyboardHint.setColor("#E94B4B");
      return;
    }

    this.qualifies = false;
    this.createEndScreen(true);
  }

  // ==========================================
  // END SCREEN NAVIGATION
  // ==========================================

  createEndNavigation(y) {
    const playButton = this.add.rectangle(
      1090, y, 260, 54, BLUE
    ).setInteractive({
      useHandCursor: true
    });

    const playLabel = this.add.text(
      1090, y, "PLAY AGAIN",
      {
        fontFamily: FONT,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    playButton.on("pointerover", () => {
      playButton.setFillStyle(BLUE_LIGHT);
    });

    playButton.on("pointerout", () => {
      playButton.setFillStyle(BLUE);
    });

    playButton.on("pointerdown", () => {
      this.startGame();
    });

    const menuButton = this.add.rectangle(
      790, y, 260, 54, 0x26394B
    ).setStrokeStyle(1, 0x52677D).setInteractive({
      useHandCursor: true
    });

    const menuLabel = this.add.text(
      790, y, "MAIN MENU",
      {
        fontFamily: FONT,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    menuButton.on("pointerover", () => {
      menuButton.setFillStyle(0x38536B);
    });

    menuButton.on("pointerout", () => {
      menuButton.setFillStyle(0x26394B);
    });

    menuButton.on("pointerdown", () => {
      this.returnToMainMenu();
    });

    this.endOverlay.add([
      playButton,
      playLabel,
      menuButton,
      menuLabel
    ]);
  }

  // ==========================================
  // RETURN TO MAIN MENU
  // ==========================================

  returnToMainMenu() {
    if (this.endOverlay) {
      this.endOverlay.destroy();
      this.endOverlay = null;
    }

    if (this.buttonHitArea) {
      this.buttonHitArea.destroy();
      this.buttonHitArea = null;
    }

    if (this.buttonContainer) {
      this.buttonContainer.destroy(true);
      this.buttonContainer = null;
    }

    if (this.gameUI) {
      this.gameUI.destroy(true);
      this.gameUI = null;
    }

    this.gameActive = false;
    this.buttonHeld = false;

    this.showStartScreen();
  }
}

// ==========================================
// PHASER CONFIG
// ==========================================

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: "game",
  backgroundColor: "#101820",

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  input: {
    activePointers: 3
  },

  scene: [KeepItCool]
};

const game = new Phaser.Game(config);
