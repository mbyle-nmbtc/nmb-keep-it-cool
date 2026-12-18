
// ==========================================
// NMBTC KEEP IT COOL
// AI Data Center Cooling Challenge
// ==========================================

const GAME_WIDTH = 1920;
const GAME_HEIGHT = 1080;

const BLUE = 0x004EA8;
const BLUE_HEX = "#004EA8";
const WHITE = "#FFFFFF";
const FONT = "Verdana, sans-serif";

class KeepItCool extends Phaser.Scene {

  constructor() {
    super("KeepItCool");

    this.gameRunning = false;
    this.gameFinished = false;

    this.timeRemaining = 60;
    this.score = 0;
    this.pressure = 68;

    this.temperatures = [66, 70, 68];

    this.pumpCooldown = 0;
    this.fanCooldown = 0;

    this.pumpBoost = 0;
    this.fanBoost = 0;

    this.rackDisplays = [];
    this.rackBars = [];
  }

  preload() {
    this.load.image(
      "dataCenter",
      "a_crisp_cinematic_isometric_3d_rendered_industria.png"
    );
  }

  create() {
    this.background = this.add.image(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      "dataCenter"
    );

    this.background.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);

    this.backgroundOverlay = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x07111d,
      0.36
    );

    this.createHeader();
    this.createRackDisplays();
    this.createPressureDisplay();
    this.createControls();
    this.createStartScreen();

    this.updateInterface();
  }

  update(time, delta) {
    if (!this.gameRunning || this.gameFinished) return;

    const dt = delta / 1000;

    this.timeRemaining -= dt;
    this.pumpCooldown = Math.max(0, this.pumpCooldown - dt);
    this.fanCooldown = Math.max(0, this.fanCooldown - dt);
    this.pumpBoost = Math.max(0, this.pumpBoost - dt);
    this.fanBoost = Math.max(0, this.fanBoost - dt);

    // Cooling-loop pressure gradually decreases.
    this.pressure = Math.max(25, this.pressure - 0.22 * dt);

    // Base heat buildup.
    let coolingRate = 0;

    if (this.pressure >= 60) {
      coolingRate = 0.18;
    } else if (this.pressure >= 45) {
      coolingRate = 0.06;
    }

    // Active pump temporarily improves liquid cooling.
    if (this.pumpBoost > 0) {
      coolingRate += 0.30;
    }

    // Active fans provide additional cooling.
    if (this.fanBoost > 0) {
      coolingRate += 0.65;
    }

    this.temperatures = this.temperatures.map(temp => {
      return temp + (0.36 - coolingRate) * dt;
    });

    // Survival score.
    this.score += Math.floor(10 * dt);

    this.updateInterface();

    if (this.temperatures.some(temp => temp >= 100)) {
      this.endGame(false);
      return;
    }

    if (this.timeRemaining <= 0) {
      this.timeRemaining = 0;
      this.endGame(true);
    }
  }

  // ==========================================
  // HEADER
  // ==========================================

  createHeader() {
    this.add.rectangle(
      GAME_WIDTH / 2,
      66,
      GAME_WIDTH,
      132,
      0x07111d,
      0.88
    );

    this.add.rectangle(
      0,
      130,
      GAME_WIDTH,
      3,
      BLUE,
      1
    ).setOrigin(0, 0.5);

    this.add.text(72, 37, "NMBTC", {
      fontFamily: FONT,
      fontSize: "46px",
      fontStyle: "bold",
      color: WHITE
    });

    this.add.text(76, 91, "PRECISION COMPONENTS", {
      fontFamily: FONT,
      fontSize: "15px",
      color: "#AAB8C7",
      letterSpacing: 2
    });

    this.add.text(960, 43, "KEEP IT COOL", {
      fontFamily: FONT,
      fontSize: "36px",
      fontStyle: "bold",
      color: WHITE
    }).setOrigin(0.5, 0);

    this.add.text(960, 91, "AI DATA CENTER COOLING CHALLENGE", {
      fontFamily: FONT,
      fontSize: "16px",
      color: "#B8C8D8",
      letterSpacing: 2
    }).setOrigin(0.5, 0);

    this.timerText = this.add.text(1770, 42, "60", {
      fontFamily: FONT,
      fontSize: "48px",
      fontStyle: "bold",
      color: WHITE
    }).setOrigin(1, 0);

    this.add.text(1770, 96, "SECONDS LEFT", {
      fontFamily: FONT,
      fontSize: "14px",
      color: "#B8C8D8"
    }).setOrigin(1, 0);
  }

  // ==========================================
  // SERVER RACK TEMPERATURE DISPLAYS
  // ==========================================

  createRackDisplays() {
    const rackNames = [
      "SERVER RACK 01",
      "SERVER RACK 02",
      "SERVER RACK 03"
    ];

    const startX = 72;
    const cardY = 790;
    const cardWidth = 390;
    const cardHeight = 180;
    const gap = 24;

    rackNames.forEach((name, i) => {
      const x = startX + i * (cardWidth + gap);

      const panel = this.add.rectangle(
        x + cardWidth / 2,
        cardY + cardHeight / 2,
        cardWidth,
        cardHeight,
        0x07111d,
        0.91
      );

      panel.setStrokeStyle(2, 0x52718f, 0.7);

      this.add.text(x + 24, cardY + 20, name, {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: WHITE
      });

      const tempText = this.add.text(
        x + cardWidth - 24,
        cardY + 18,
        "68°C",
        {
          fontFamily: FONT,
          fontSize: "30px",
          fontStyle: "bold",
          color: WHITE
        }
      ).setOrigin(1, 0);

      const barBackground = this.add.rectangle(
        x + 24,
        cardY + 91,
        cardWidth - 48,
        18,
        0x26384b
      ).setOrigin(0, 0.5);

      const bar = this.add.rectangle(
        x + 24,
        cardY + 91,
        1,
        18,
        BLUE
      ).setOrigin(0, 0.5);

      const statusText = this.add.text(
        x + 24,
        cardY + 123,
        "TEMPERATURE NORMAL",
        {
          fontFamily: FONT,
          fontSize: "14px",
          color: "#AFC5D8"
        }
      );

      this.rackDisplays.push({
        tempText,
        statusText
      });

      this.rackBars.push({
        bar,
        maxWidth: cardWidth - 48
      });
    });
  }

  // ==========================================
  // CDU PRESSURE DISPLAY
  // ==========================================

  createPressureDisplay() {
    const x = 1370;
    const y = 790;
    const width = 478;
    const height = 180;

    const panel = this.add.rectangle(
      x + width / 2,
      y + height / 2,
      width,
      height,
      0x07111d,
      0.91
    );

    panel.setStrokeStyle(2, 0x52718f, 0.7);

    this.add.text(x + 26, y + 20, "CDU COOLING LOOP", {
      fontFamily: FONT,
      fontSize: "19px",
      fontStyle: "bold",
      color: WHITE
    });

    this.pressureText = this.add.text(
      x + 26,
      y + 58,
      "68 PSI",
      {
        fontFamily: FONT,
        fontSize: "38px",
        fontStyle: "bold",
        color: WHITE
      }
    );

    this.pressureStatus = this.add.text(
      x + width - 26,
      y + 76,
      "NORMAL PRESSURE",
      {
        fontFamily: FONT,
        fontSize: "14px",
        color: "#AFC5D8"
      }
    ).setOrigin(1, 0.5);

    this.pressureBarBackground = this.add.rectangle(
      x + 26,
      y + 132,
      width - 52,
      18,
      0x26384b
    ).setOrigin(0, 0.5);

    this.pressureBar = this.add.rectangle(
      x + 26,
      y + 132,
      1,
      18,
      BLUE
    ).setOrigin(0, 0.5);

    this.pressureBarMaxWidth = width - 52;
  }

  // ==========================================
  // BUTTONS
  // ==========================================

  createControls() {
    this.add.text(960, 704, "COOLING SYSTEM CONTROLS", {
      fontFamily: FONT,
      fontSize: "18px",
      fontStyle: "bold",
      color: WHITE,
      letterSpacing: 2
    }).setOrigin(0.5);

    this.pumpButton = this.createButton(
      1090,
      862,
      420,
      104,
      "ACTIVATE CDU PUMP",
      "RESTORE COOLANT PRESSURE",
      () => this.activatePump()
    );

    this.fanButton = this.createButton(
      1090,
      988,
      420,
      82,
      "ACTIVATE COOLING FANS",
      "QUICK TEMPERATURE REDUCTION",
      () => this.activateFans()
    );

    this.add.text(960, 1028, "KEEP ALL SERVER RACKS BELOW 100°C", {
      fontFamily: FONT,
      fontSize: "14px",
      fontStyle: "bold",
      color: "#C7D7E6"
    }).setOrigin(0.5);
  }

  createButton(x, y, width, height, title, subtitle, callback) {
    const container = this.add.container(x, y).setDepth(20);

    const shadow = this.add.rectangle(
      0,
      6,
      width,
      height,
      0x000000,
      0.35
    );

    const background = this.add.rectangle(
      0,
      0,
      width,
      height,
      BLUE,
      1
    );

    background.setStrokeStyle(2, 0x78A9DC, 1);

    const titleText = this.add.text(0, -12, title, {
      fontFamily: FONT,
      fontSize: "21px",
      fontStyle: "bold",
      color: WHITE
    }).setOrigin(0.5);

    const subtitleText = this.add.text(0, 20, subtitle, {
      fontFamily: FONT,
      fontSize: "12px",
      color: "#D8E9FA"
    }).setOrigin(0.5);

    container.add([
      shadow,
      background,
      titleText,
      subtitleText
    ]);

    // IMPORTANT:
    // The visible rectangle itself is interactive.
    // This keeps the hitbox aligned with the actual button.
    background.setInteractive();

    background.on("pointerdown", () => {
      if (!this.gameRunning || this.gameFinished) return;

      callback();
    });

    background.on("pointerover", () => {
      if (!this.gameRunning || this.gameFinished) return;

      background.setFillStyle(0x1768BB, 1);
      container.setScale(1.025);
    });

    background.on("pointerout", () => {
      background.setFillStyle(BLUE, 1);
      container.setScale(1);
    });

    return {
      container,
      background,
      titleText,
      subtitleText
    };
  }

  // ==========================================
  // GAME ACTIONS
  // ==========================================

  activatePump() {
    if (this.pumpCooldown > 0) return;

    // Restore cooling-loop pressure.
    this.pressure = Math.min(95, this.pressure + 17);

    // Immediate cooling effect.
    this.temperatures = this.temperatures.map(temp => {
      return Math.max(35, temp - 2.5);
    });

    // Temporary additional liquid-cooling performance.
    this.pumpBoost = 5;

    this.pumpCooldown = 3.5;
    this.score += 50;

    this.updateInterface();
  }

  activateFans() {
    if (this.fanCooldown > 0) return;

    // Immediate temperature reduction.
    this.temperatures = this.temperatures.map(temp => {
      return Math.max(35, temp - 5);
    });

    // Temporary additional airflow cooling.
    this.fanBoost = 3.5;

    this.fanCooldown = 4;
    this.score += 50;

    this.updateInterface();
  }

  // ==========================================
  // INTERFACE UPDATES
  // ==========================================

  updateInterface() {
    this.timerText.setText(
      Math.ceil(this.timeRemaining).toString()
    );

    this.timerText.setColor(
      this.timeRemaining <= 10 ? "#FF7777" : WHITE
    );

    this.temperatures.forEach((temp, i) => {
      const rounded = Math.round(temp);

      this.rackDisplays[i].tempText.setText(
        rounded + "°C"
      );

      const percentage = Phaser.Math.Clamp(
        temp / 100,
        0,
        1
      );

      this.rackBars[i].bar.width =
        this.rackBars[i].maxWidth * percentage;

      if (temp >= 90) {
        this.rackDisplays[i].tempText.setColor("#FF7777");
        this.rackDisplays[i].statusText.setText("CRITICAL TEMPERATURE");
        this.rackDisplays[i].statusText.setColor("#FF7777");
        this.rackBars[i].bar.setFillStyle(0xD94B4B);
      } else if (temp >= 80) {
        this.rackDisplays[i].tempText.setColor("#FFD27A");
        this.rackDisplays[i].statusText.setText("TEMPERATURE RISING");
        this.rackDisplays[i].statusText.setColor("#FFD27A");
        this.rackBars[i].bar.setFillStyle(0xD69B35);
      } else {
        this.rackDisplays[i].tempText.setColor(WHITE);
        this.rackDisplays[i].statusText.setText("TEMPERATURE NORMAL");
        this.rackDisplays[i].statusText.setColor("#AFC5D8");
        this.rackBars[i].bar.setFillStyle(BLUE);
      }
    });

    this.pressureText.setText(
      Math.round(this.pressure) + " PSI"
    );

    this.pressureBar.width =
      this.pressureBarMaxWidth *
      Phaser.Math.Clamp(this.pressure / 100, 0, 1);

    if (this.pressure < 45) {
      this.pressureStatus.setText("LOW PRESSURE");
      this.pressureStatus.setColor("#FF7777");
      this.pressureBar.setFillStyle(0xD94B4B);
    } else if (this.pressure < 60) {
      this.pressureStatus.setText("PRESSURE DROPPING");
      this.pressureStatus.setColor("#FFD27A");
      this.pressureBar.setFillStyle(0xD69B35);
    } else {
      this.pressureStatus.setText("NORMAL PRESSURE");
      this.pressureStatus.setColor("#AFC5D8");
      this.pressureBar.setFillStyle(BLUE);
    }

    this.updateButtonState(
      this.pumpButton,
      this.pumpCooldown,
      "ACTIVATE CDU PUMP",
      "RESTORE COOLANT PRESSURE"
    );

    this.updateButtonState(
      this.fanButton,
      this.fanCooldown,
      "ACTIVATE COOLING FANS",
      "QUICK TEMPERATURE REDUCTION"
    );
  }

  updateButtonState(button, cooldown, title, subtitle) {
    if (cooldown > 0) {
      button.background.setFillStyle(0x34485C, 1);
      button.titleText.setText(title);
      button.subtitleText.setText(
        "READY IN " + cooldown.toFixed(1) + " SEC"
      );
    } else {
      button.background.setFillStyle(BLUE, 1);
      button.titleText.setText(title);
      button.subtitleText.setText(subtitle);
    }
  }

  // ==========================================
  // START SCREEN
  // ==========================================

  createStartScreen() {
    this.startOverlay = this.add.container(0, 0).setDepth(100);

    const shade = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x06101b,
      0.84
    );

    const panel = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      900,
      620,
      0x101E2C,
      0.98
    );

    panel.setStrokeStyle(3, BLUE, 1);

    const logo = this.add.text(
      GAME_WIDTH / 2,
      280,
      "NMBTC",
      {
        fontFamily: FONT,
        fontSize: "27px",
        fontStyle: "bold",
        color: "#AFC5D8",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    const title = this.add.text(
      GAME_WIDTH / 2,
      350,
      "KEEP IT COOL",
      {
        fontFamily: FONT,
        fontSize: "58px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    const description = this.add.text(
      GAME_WIDTH / 2,
      420,
      "Your AI data center is heating up.\nKeep the cooling system running for 60 seconds.",
      {
        fontFamily: FONT,
        fontSize: "21px",
        color: "#D3E0EC",
        align: "center",
        lineSpacing: 12
      }
    ).setOrigin(0.5);

    const pumpInstructions = this.add.text(
      GAME_WIDTH / 2,
      515,
      "CDU PUMP  —  Restores liquid-cooling pressure",
      {
        fontFamily: FONT,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    const fanInstructions = this.add.text(
      GAME_WIDTH / 2,
      558,
      "COOLING FANS  —  Quickly reduces rack temperatures",
      {
        fontFamily: FONT,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    const objective = this.add.text(
      GAME_WIDTH / 2,
      620,
      "Keep all three server racks below 100°C to win.",
      {
        fontFamily: FONT,
        fontSize: "18px",
        color: "#8FC2F1"
      }
    ).setOrigin(0.5);

    const startButton = this.add.rectangle(
      GAME_WIDTH / 2,
      730,
      360,
      76,
      BLUE,
      1
    );

    startButton.setStrokeStyle(2, 0x78A9DC, 1);
    startButton.setInteractive();

    const startText = this.add.text(
      GAME_WIDTH / 2,
      730,
      "START CHALLENGE",
      {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    startButton.on("pointerover", () => {
      startButton.setFillStyle(0x1768BB, 1);
    });

    startButton.on("pointerout", () => {
      startButton.setFillStyle(BLUE, 1);
    });

    startButton.on("pointerdown", () => {
      this.startGame();
    });

    this.startOverlay.add([
      shade,
      panel,
      logo,
      title,
      description,
      pumpInstructions,
      fanInstructions,
      objective,
      startButton,
      startText
    ]);
  }

  startGame() {
    this.startOverlay.destroy();

    this.gameRunning = true;
    this.gameFinished = false;

    this.timeRemaining = 60;
    this.score = 0;
    this.pressure = 68;
    this.temperatures = [66, 70, 68];

    this.pumpCooldown = 0;
    this.fanCooldown = 0;
    this.pumpBoost = 0;
    this.fanBoost = 0;

    this.updateInterface();
  }

  // ==========================================
  // END SCREEN
  // ==========================================

  endGame(won) {
    this.gameRunning = false;
    this.gameFinished = true;

    const finalScore = Math.floor(this.score);

    const overlay = this.add.container(0, 0).setDepth(200);

    const shade = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x06101b,
      0.86
    );

    const panel = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      820,
      590,
      0x101E2C,
      0.99
    );

    panel.setStrokeStyle(3, won ? BLUE : 0xB94A4A, 1);

    const title = this.add.text(
      GAME_WIDTH / 2,
      310,
      won ? "DATA CENTER SAVED!" : "SYSTEM OVERHEATED",
      {
        fontFamily: FONT,
        fontSize: won ? "43px" : "40px",
        fontStyle: "bold",
        color: WHITE,
        align: "center"
      }
    ).setOrigin(0.5);

    const result = this.add.text(
      GAME_WIDTH / 2,
      390,
      won
        ? "You kept the cooling system running."
        : "A server rack reached its critical temperature.",
      {
        fontFamily: FONT,
        fontSize: "19px",
        color: "#C5D4E2",
        align: "center"
      }
    ).setOrigin(0.5);

    const scoreLabel = this.add.text(
      GAME_WIDTH / 2,
      480,
      "FINAL SCORE",
      {
        fontFamily: FONT,
        fontSize: "17px",
        color: "#AFC5D8",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    const scoreText = this.add.text(
      GAME_WIDTH / 2,
      550,
      finalScore.toLocaleString(),
      {
        fontFamily: FONT,
        fontSize: "64px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    const button = this.add.rectangle(
      GAME_WIDTH / 2,
      680,
      350,
      78,
      BLUE,
      1
    );

    button.setStrokeStyle(2, 0x78A9DC, 1);
    button.setInteractive();

    const buttonText = this.add.text(
      GAME_WIDTH / 2,
      680,
      "PLAY AGAIN",
      {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    button.on("pointerover", () => {
      button.setFillStyle(0x1768BB, 1);
    });

    button.on("pointerout", () => {
      button.setFillStyle(BLUE, 1);
    });

    button.on("pointerdown", () => {
      overlay.destroy();
      this.resetGame();
    });

    overlay.add([
      shade,
      panel,
      title,
      result,
      scoreLabel,
      scoreText,
      button,
      buttonText
    ]);
  }

  resetGame() {
    this.gameFinished = false;
    this.gameRunning = false;

    this.timeRemaining = 60;
    this.score = 0;
    this.pressure = 68;
    this.temperatures = [66, 70, 68];

    this.pumpCooldown = 0;
    this.fanCooldown = 0;
    this.pumpBoost = 0;
    this.fanBoost = 0;

    this.updateInterface();
    this.createStartScreen();
  }
}

// ==========================================
// PHASER CONFIGURATION
// ==========================================

const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: "#101820",

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  input: {
    activePointers: 3
  },

  scene: KeepItCool
};

const game = new Phaser.Game(config);
