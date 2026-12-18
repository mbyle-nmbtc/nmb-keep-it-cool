
// ==========================================
// NMBTC KEEP IT COOL
// AI DATA CENTER COOLING CHALLENGE
// ==========================================

const GAME_WIDTH = 1920;
const GAME_HEIGHT = 1080;

const BLUE = 0x004EA8;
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

  // ==========================================
  // LOAD BACKGROUND
  // ==========================================

  preload() {
    this.load.image(
      "dataCenter",
      "a_crisp_cinematic_isometric_3d_rendered_industria.png"
    );
  }

  // ==========================================
  // CREATE GAME
  // ==========================================

  create() {

    this.background = this.add.image(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      "dataCenter"
    );

    this.background.setDisplaySize(
      GAME_WIDTH,
      GAME_HEIGHT
    );

    this.add.rectangle(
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

  // ==========================================
  // GAME LOOP
  // ==========================================

  update(time, delta) {

    if (!this.gameRunning || this.gameFinished) return;

    const dt = delta / 1000;

    this.timeRemaining -= dt;

    this.pumpCooldown = Math.max(
      0,
      this.pumpCooldown - dt
    );

    this.fanCooldown = Math.max(
      0,
      this.fanCooldown - dt
    );

    this.pumpBoost = Math.max(
      0,
      this.pumpBoost - dt
    );

    this.fanBoost = Math.max(
      0,
      this.fanBoost - dt
    );

    // Cooling-loop pressure gradually decreases.
    this.pressure = Math.max(
      25,
      this.pressure - 0.22 * dt
    );

    // Base liquid-cooling performance.
    let coolingRate = 0;

    if (this.pressure >= 60) {
      coolingRate = 0.18;
    } else if (this.pressure >= 45) {
      coolingRate = 0.06;
    }

    // Temporary pump boost.
    if (this.pumpBoost > 0) {
      coolingRate += 0.30;
    }

    // Temporary fan boost.
    if (this.fanBoost > 0) {
      coolingRate += 0.65;
    }

    // Rack temperature changes.
    this.temperatures = this.temperatures.map(temp => {
      return temp + (0.36 - coolingRate) * dt;
    });

    // Survival score.
    this.score += 10 * dt;

    this.updateInterface();

    // Lose if any rack overheats.
    if (this.temperatures.some(temp => temp >= 100)) {
      this.endGame(false);
      return;
    }

    // Win after surviving 60 seconds.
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
      0.90
    );

    this.add.rectangle(
      0,
      130,
      GAME_WIDTH,
      3,
      BLUE,
      1
    ).setOrigin(0, 0.5);

    this.add.text(
      72,
      37,
      "NMBTC",
      {
        fontFamily: FONT,
        fontSize: "46px",
        fontStyle: "bold",
        color: WHITE
      }
    );

    this.add.text(
      76,
      91,
      "PRECISION COMPONENTS",
      {
        fontFamily: FONT,
        fontSize: "15px",
        color: "#AAB8C7",
        letterSpacing: 2
      }
    );

    this.add.text(
      960,
      43,
      "KEEP IT COOL",
      {
        fontFamily: FONT,
        fontSize: "36px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5, 0);

    this.add.text(
      960,
      91,
      "AI DATA CENTER COOLING CHALLENGE",
      {
        fontFamily: FONT,
        fontSize: "16px",
        color: "#B8C8D8",
        letterSpacing: 2
      }
    ).setOrigin(0.5, 0);

    this.timerText = this.add.text(
      1770,
      42,
      "60",
      {
        fontFamily: FONT,
        fontSize: "48px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(1, 0);

    this.add.text(
      1770,
      96,
      "SECONDS LEFT",
      {
        fontFamily: FONT,
        fontSize: "14px",
        color: "#B8C8D8"
      }
    ).setOrigin(1, 0);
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

    // Three cards in their own dedicated area.
    const startX = 55;
    const cardY = 805;
    const cardWidth = 330;
    const cardHeight = 190;
    const gap = 20;

    rackNames.forEach((name, i) => {

      const x = startX + i * (cardWidth + gap);

      const panel = this.add.rectangle(
        x + cardWidth / 2,
        cardY + cardHeight / 2,
        cardWidth,
        cardHeight,
        0x07111d,
        0.94
      );

      panel.setStrokeStyle(2, 0x52718f, 0.8);

      this.add.text(
        x + 20,
        cardY + 22,
        name,
        {
          fontFamily: FONT,
          fontSize: "17px",
          fontStyle: "bold",
          color: WHITE
        }
      );

      const tempText = this.add.text(
        x + cardWidth - 20,
        cardY + 17,
        "68°C",
        {
          fontFamily: FONT,
          fontSize: "29px",
          fontStyle: "bold",
          color: WHITE
        }
      ).setOrigin(1, 0);

      const barBackground = this.add.rectangle(
        x + 20,
        cardY + 95,
        cardWidth - 40,
        17,
        0x26384b
      ).setOrigin(0, 0.5);

      const bar = this.add.rectangle(
        x + 20,
        cardY + 95,
        1,
        17,
        BLUE
      ).setOrigin(0, 0.5);

      const statusText = this.add.text(
        x + 20,
        cardY + 135,
        "TEMPERATURE NORMAL",
        {
          fontFamily: FONT,
          fontSize: "13px",
          color: "#AFC5D8"
        }
      );

      this.rackDisplays.push({
        tempText,
        statusText
      });

      this.rackBars.push({
        bar,
        maxWidth: cardWidth - 40
      });
    });
  }

  // ==========================================
  // CDU PRESSURE DISPLAY
  // ==========================================

  createPressureDisplay() {

    const x = 1510;
    const y = 805;
    const width = 355;
    const height = 190;

    const panel = this.add.rectangle(
      x + width / 2,
      y + height / 2,
      width,
      height,
      0x07111d,
      0.94
    );

    panel.setStrokeStyle(2, 0x52718f, 0.8);

    this.add.text(
      x + 22,
      y + 22,
      "CDU COOLING LOOP",
      {
        fontFamily: FONT,
        fontSize: "17px",
        fontStyle: "bold",
        color: WHITE
      }
    );

    this.pressureText = this.add.text(
      x + 22,
      y + 62,
      "68 PSI",
      {
        fontFamily: FONT,
        fontSize: "36px",
        fontStyle: "bold",
        color: WHITE
      }
    );

    this.pressureStatus = this.add.text(
      x + width - 22,
      y + 80,
      "NORMAL PRESSURE",
      {
        fontFamily: FONT,
        fontSize: "12px",
        color: "#AFC5D8"
      }
    ).setOrigin(1, 0.5);

    this.pressureBarBackground = this.add.rectangle(
      x + 22,
      y + 140,
      width - 44,
      17,
      0x26384b
    ).setOrigin(0, 0.5);

    this.pressureBar = this.add.rectangle(
      x + 22,
      y + 140,
      1,
      17,
      BLUE
    ).setOrigin(0, 0.5);

    this.pressureBarMaxWidth = width - 44;
  }

  // ==========================================
  // COOLING SYSTEM CONTROLS
  // ==========================================

  createControls() {

    // Dedicated center column, separate from rack cards.
    this.add.text(
      1300,
      770,
      "COOLING SYSTEM CONTROLS",
      {
        fontFamily: FONT,
        fontSize: "18px",
        fontStyle: "bold",
        color: WHITE,
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    this.pumpButton = this.createButton(
      1300,
      860,
      360,
      86,
      "ACTIVATE CDU PUMP",
      "RESTORE COOLANT PRESSURE",
      () => this.activatePump()
    );

    this.fanButton = this.createButton(
      1300,
      965,
      360,
      86,
      "ACTIVATE COOLING FANS",
      "QUICK TEMPERATURE REDUCTION",
      () => this.activateFans()
    );

    this.add.text(
      1300,
      1055,
      "KEEP ALL SERVER RACKS BELOW 100°C",
      {
        fontFamily: FONT,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#D2E0EC"
      }
    ).setOrigin(0.5);
  }

  // ==========================================
  // BUTTON CREATION
  // ==========================================

  createButton(x, y, width, height, title, subtitle, callback) {

    const shadow = this.add.rectangle(
      x,
      y + 5,
      width,
      height,
      0x000000,
      0.45
    ).setDepth(19);

    // The visible rectangle is also the actual hit area.
    // It is a separate game object rather than a child
    // inside a container, keeping its pointer coordinates
    // aligned with its visible position.

    const background = this.add.rectangle(
      x,
      y,
      width,
      height,
      BLUE,
      1
    ).setDepth(20);

    background.setStrokeStyle(2, 0x78A9DC, 1);

    background.setInteractive({
      useHandCursor: true
    });

    const titleText = this.add.text(
      x,
      y - 10,
      title,
      {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5).setDepth(21);

    const subtitleText = this.add.text(
      x,
      y + 19,
      subtitle,
      {
        fontFamily: FONT,
        fontSize: "11px",
        color: "#D8E9FA"
      }
    ).setOrigin(0.5).setDepth(21);

    background.on("pointerdown", () => {

      if (!this.gameRunning || this.gameFinished) return;

      callback();
    });

    background.on("pointerover", () => {

      if (!this.gameRunning || this.gameFinished) return;

      if (this.getButtonCooldown(title) <= 0) {
        background.setFillStyle(0x1768BB, 1);
      }
    });

    background.on("pointerout", () => {
      this.updateButtonState(
        title === "ACTIVATE CDU PUMP"
          ? this.pumpButton
          : this.fanButton,
        this.getButtonCooldown(title),
        title,
        subtitle
      );
    });

    return {
      shadow,
      background,
      titleText,
      subtitleText,
      title,
      subtitle
    };
  }

  getButtonCooldown(title) {

    return title === "ACTIVATE CDU PUMP"
      ? this.pumpCooldown
      : this.fanCooldown;
  }

  // ==========================================
  // GAME ACTIONS
  // ==========================================

  activatePump() {

    if (this.pumpCooldown > 0) return;

    // Restore liquid-cooling pressure.
    this.pressure = Math.min(
      95,
      this.pressure + 17
    );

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
      this.timeRemaining <= 10
        ? "#FF7777"
        : WHITE
    );

    // Rack temperatures.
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

        this.rackDisplays[i].statusText.setText(
          "CRITICAL TEMPERATURE"
        );

        this.rackDisplays[i].statusText.setColor("#FF7777");

        this.rackBars[i].bar.setFillStyle(0xD94B4B);

      } else if (temp >= 80) {

        this.rackDisplays[i].tempText.setColor("#FFD27A");

        this.rackDisplays[i].statusText.setText(
          "TEMPERATURE RISING"
        );

        this.rackDisplays[i].statusText.setColor("#FFD27A");

        this.rackBars[i].bar.setFillStyle(0xD69B35);

      } else {

        this.rackDisplays[i].tempText.setColor(WHITE);

        this.rackDisplays[i].statusText.setText(
          "TEMPERATURE NORMAL"
        );

        this.rackDisplays[i].statusText.setColor("#AFC5D8");

        this.rackBars[i].bar.setFillStyle(BLUE);
      }
    });

    // CDU pressure.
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

    // Button states.
    if (this.pumpButton) {
      this.updateButtonState(
        this.pumpButton,
        this.pumpCooldown,
        "ACTIVATE CDU PUMP",
        "RESTORE COOLANT PRESSURE"
      );
    }

    if (this.fanButton) {
      this.updateButtonState(
        this.fanButton,
        this.fanCooldown,
        "ACTIVATE COOLING FANS",
        "QUICK TEMPERATURE REDUCTION"
      );
    }
  }

  updateButtonState(button, cooldown, title, subtitle) {

    if (!button) return;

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

    this.startOverlay = this.add.container(
      0,
      0
    ).setDepth(100);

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
      900,
      620,
      0x101E2C,
      0.99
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
        color: WHITE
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
        color: WHITE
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

    startButton.setInteractive({
      useHandCursor: true
    });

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

  // ==========================================
  // START GAME
  // ==========================================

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

    const overlay = this.add.container(
      0,
      0
    ).setDepth(200);

    const shade = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x06101b,
      0.88
    );

    // Larger, more evenly spaced result panel.
    const panel = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      820,
      600,
      0x101E2C,
      0.99
    );

    panel.setStrokeStyle(
      3,
      won ? BLUE : 0xB94A4A,
      1
    );

    const logo = this.add.text(
      GAME_WIDTH / 2,
      280,
      "NMBTC",
      {
        fontFamily: FONT,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#AFC5D8",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    const title = this.add.text(
      GAME_WIDTH / 2,
      350,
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
      420,
      won
        ? "You kept the cooling system running."
        : "A server rack reached its critical temperature.",
      {
        fontFamily: FONT,
        fontSize: "18px",
        color: "#C5D4E2",
        align: "center"
      }
    ).setOrigin(0.5);

    const scoreLabel = this.add.text(
      GAME_WIDTH / 2,
      505,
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
      575,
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
      715,
      350,
      78,
      BLUE,
      1
    );

    button.setStrokeStyle(2, 0x78A9DC, 1);

    button.setInteractive({
      useHandCursor: true
    });

    const buttonText = this.add.text(
      GAME_WIDTH / 2,
      715,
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
      logo,
      title,
      result,
      scoreLabel,
      scoreText,
      button,
      buttonText
    ]);
  }

  // ==========================================
  // RESET GAME
  // ==========================================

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
