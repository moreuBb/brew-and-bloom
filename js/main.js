const ingredients = [
  {
    id: "moonleaf",
    name: "Moonleaf",
    image: "assets/images/ingredients/moonleaf.png",
    description: "A silver-green herb for gentle brews.",
    price: 5,
    startingQuantity: 12,
    unlocked: true
  },
  {
    id: "silver-dew",
    name: "Silver Dew",
    image: "assets/images/ingredients/silver-dew.png",
    description: "A moonlit drop for healing potions.",
    price: 6,
    startingQuantity: 20,
    unlocked: true
  },
  {
    id: "sunroot",
    name: "Sun root",
    image: "assets/images/ingredients/sunroot.png",
    description: "A warm root filled with morning fire.",
    price: 8,
    startingQuantity: 8,
    unlocked: true
  },
  {
    id: "dragon-pepper",
    name: "Dragon Pepper",
    image: "assets/images/ingredients/dragon-pepper.png",
    description: "A fiery pepper for bold tonics.",
    price: 10,
    startingQuantity: 5,
    unlocked: true
  },
  {
    id: "night-mushroom",
    name: "Mushroom",
    image: "assets/images/ingredients/night-mushroom.png",
    description: "A violet mushroom that hums with dreams.",
    price: 30,
    startingQuantity: 0,
    unlocked: false
  },
  {
    id: "crystal-dust",
    name: "Crystal Dust",
    image: "assets/images/ingredients/crystal-dust.png",
    description: "Powdered crystal for clear-minded elixirs.",
    price: 45,
    startingQuantity: 0,
    unlocked: false
  }
];

const potions = [
  {
    id: "healing-draught",
    name: "Healing Draught",
    image: "assets/images/potions/healing-draught.png",
    ingredients: ["moonleaf", "silver-dew"],
    color: "#6fbc72",
    points: 15,
    ritual: ["Crush Moonleaf into the empty cauldron.", "Pour Silver Dew over the leaves.", "Hold Stir until the surface shines."]
  },
  {
    id: "sunfire-tonic",
    name: "Sunfire Tonic",
    image: "assets/images/potions/sunfire-tonic.png",
    ingredients: ["sunroot", "dragon-pepper"],
    color: "#df7438",
    points: 20,
    ritual: ["Slice Sun root into golden curls.", "Drop Dragon Pepper into the warmest part.", "Hold Stir until the tonic sparks."]
  },
  {
    id: "dream-mist",
    name: "Dream Mist",
    image: "assets/images/potions/dream-mist.png",
    ingredients: ["night-mushroom", "silver-dew"],
    color: "#8b6bc1",
    points: 35,
    ritual: ["Tear Mushroom beneath moonlight.", "Add Silver Dew one quiet drop at a time.", "Hold Stir until violet mist rises."]
  },
  {
    id: "crystal-clarity",
    name: "Crystal Clarity",
    image: "assets/images/potions/crystal-clarity.png",
    ingredients: ["crystal-dust", "moonleaf"],
    color: "#66acc9",
    points: 45,
    ritual: ["Grind Crystal Dust into bright powder.", "Fold Moonleaf over the cauldron rim.", "Hold Stir until the brew clears."]
  }
];

const BASE_LIQUID_COLOR = "#8aa76f";
const SPOILED_LIQUID_COLOR = "#4c4d3b";

class Ingredient {
  constructor(data) {
    Object.assign(this, data);
  }
}

class Potion {
  constructor(data) {
    Object.assign(this, data);
  }

  matches(selectedIngredients) {
    return [...this.ingredients].sort().join("|") === [...selectedIngredients].sort().join("|");
  }
}

class SoundMage {
  constructor() {
    this.basePath = "assets/audio/";
    this.unlocked = false;
    this.currentMusic = null;
    this.desiredMusic = null;
    this.writingToken = 0;
    this.effects = {
      click: this.createAudio("click.mp3", 0.45),
      goodPotion: this.createAudio("good-potion.mp3", 0.75),
      badPotion: this.createAudio("bad-potion.mp3", 0.75),
      writing: this.createAudio("writing.mp3", 0.42, true)
    };
    this.music = {
      menu: this.createAudio("menu-sound.mp3", 1, true),
      game: this.createAudio("main-game-sound.mp3", 0.3, true)
    };
  }

  createAudio(fileName, volume = 1, loop = false) {
    const audio = new Audio(`${this.basePath}${fileName}`);
    audio.preload = "auto";
    audio.volume = volume;
    audio.loop = loop;
    return audio;
  }

  play(type) {
    const aliases = {
      success: "goodPotion",
      failure: "badPotion"
    };
    const effect = this.effects[aliases[type] || type];
    if (!effect) return;

    const sound = effect.cloneNode();
    sound.volume = effect.volume;
    sound.play().catch(() => {});
  }

  unlock(fallbackMusic) {
    this.unlocked = true;
    this.startMusic(this.desiredMusic || fallbackMusic);
  }

  startMusic(name) {
    if (!name || !this.music[name]) return;
    this.desiredMusic = name;

    for (const [musicName, audio] of Object.entries(this.music)) {
      if (musicName !== name) {
        audio.pause();
      }
    }

    const audio = this.music[name];
    this.currentMusic = name;
    audio.play().catch(() => {});
  }

  stopMusic() {
    for (const audio of Object.values(this.music)) {
      audio.pause();
      audio.currentTime = 0;
    }
    this.currentMusic = null;
  }

  startWriting() {
    this.writingToken += 1;
    const token = this.writingToken;
    const audio = this.effects.writing;
    audio.currentTime = 0;
    audio.play().catch(() => {});
    return token;
  }

  stopWriting(token) {
    if (token && token !== this.writingToken) return;
    const audio = this.effects.writing;
    audio.pause();
    audio.currentTime = 0;
  }
}

class CauldronCanvas {
  constructor(liquidCanvas, bubbleCanvas) {
    this.liquidCanvas = liquidCanvas;
    this.bubbleCanvas = bubbleCanvas;
    this.liquidCtx = liquidCanvas.getContext("2d");
    this.bubbleCtx = bubbleCanvas.getContext("2d");
    this.color = BASE_LIQUID_COLOR;
    this.energy = 0.35;
    this.bubbles = Array.from({ length: 22 }, () => this.createBubble(true));
    this.resize();
    window.addEventListener("resize", () => this.resize());
    if ("ResizeObserver" in window) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.liquidCanvas);
      this.resizeObserver.observe(this.bubbleCanvas);
    }
    requestAnimationFrame(() => this.draw());
  }

  resize() {
    for (const [canvas, ctx, minHeight] of [
      [this.liquidCanvas, this.liquidCtx, 70],
      [this.bubbleCanvas, this.bubbleCtx, 110]
    ]) {
      const rect = canvas.getBoundingClientRect();
      const width = Math.round(rect.width || canvas.clientWidth || 320);
      const height = Math.round(rect.height || canvas.clientHeight || minHeight);
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
  }

  setPotion(color, energy = 0.55) {
    this.color = color;
    this.energy = energy;
  }

  createBubble(randomY = false) {
    const width = this.bubbleCanvas?.clientWidth || 320;
    const height = this.bubbleCanvas?.clientHeight || 120;
    return {
      x: width * 0.22 + Math.random() * width * 0.56,
      y: randomY ? height * 0.38 + Math.random() * height * 0.54 : height * 0.82,
      radius: 1.8 + Math.random() * 4.4,
      speed: 0.55 + Math.random() * 1.15,
      drift: -0.45 + Math.random() * 0.9,
      alpha: 0.32 + Math.random() * 0.45
    };
  }

  drawLiquid(width, height) {
    const ctx = this.liquidCtx;

    const centerX = width * 0.5;
    const centerY = height * 0.45;

    const radiusX = width * 0.33;
    const radiusY = height * 0.28;

    ctx.save();

    ctx.fillStyle = this.color;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fill();

    const gradient = ctx.createRadialGradient(
      centerX,
      centerY,
      6,
      centerX,
      centerY,
      radiusX
    );

    gradient.addColorStop(0, "rgba(255, 245, 178, 0.42)");
    gradient.addColorStop(0.38, this.color);
    gradient.addColorStop(1, "rgba(35, 18, 8, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX * 0.9, radiusY * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  draw() {
    const liquidWidth = this.liquidCanvas.width || 320;
    const liquidHeight = this.liquidCanvas.height || 82;
    const bubbleWidth = this.bubbleCanvas.width || 320;
    const bubbleHeight = this.bubbleCanvas.height || 120;
    this.liquidCtx.clearRect(0, 0, liquidWidth, liquidHeight);
    this.bubbleCtx.clearRect(0, 0, bubbleWidth, bubbleHeight);
    this.drawLiquid(liquidWidth, liquidHeight);

    for (const bubble of this.bubbles) {
      this.bubbleCtx.beginPath();
      this.bubbleCtx.strokeStyle = `rgba(255, 244, 198, ${bubble.alpha})`;
      this.bubbleCtx.lineWidth = 1.3;
      this.bubbleCtx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
      this.bubbleCtx.stroke();

      bubble.y -= bubble.speed * this.energy;
      bubble.x += bubble.drift;
      bubble.alpha -= 0.0025;

      if (bubble.y < -8 || bubble.alpha < 0.08) {
        Object.assign(bubble, this.createBubble());
      }
    }

    requestAnimationFrame(() => this.draw());
  }
}

class RuneSparkle {
  constructor(target) {
    this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.svg.setAttribute("viewBox", "0 0 100 100");
    this.svg.setAttribute("aria-hidden", "true");
    Object.assign(this.svg.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      opacity: "0",
      zIndex: "3"
    });
    target.append(this.svg);
  }

  burst() {
    this.svg.replaceChildren();
    for (let i = 0; i < 10; i += 1) {
      const ray = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const angle = (Math.PI * 2 * i) / 10;
      const x1 = 50 + Math.cos(angle) * 18;
      const y1 = 50 + Math.sin(angle) * 18;
      const x2 = 50 + Math.cos(angle) * 38;
      const y2 = 50 + Math.sin(angle) * 38;
      ray.setAttribute("d", `M ${x1} ${y1} L ${x2} ${y2}`);
      ray.setAttribute("stroke", "#efd177");
      ray.setAttribute("stroke-width", "2");
      ray.setAttribute("stroke-linecap", "round");
      this.svg.append(ray);
    }

    this.svg.animate(
      [
        { opacity: 0, transform: "scale(0.82) rotate(0deg)" },
        { opacity: 1, transform: "scale(1.05) rotate(14deg)" },
        { opacity: 0, transform: "scale(1.3) rotate(36deg)" }
      ],
      { duration: 680, easing: "ease-out" }
    );
  }
}

class BrewBloomGame {
  constructor() {
    this.ingredients = ingredients.map((item) => new Ingredient(item));
    this.potions = potions.map((item) => new Potion(item));
    this.storageKey = "brewBloomSave";
    this.state = this.load();
    this.selectedIngredients = [];
    this.selectedPotion = null;
    this.recipeMode = "list";
    this.recipeWriteToken = 0;
    this.stirDone = false;
    this.stirFrame = null;
    this.stirStartedAt = 0;
    this.sound = new SoundMage();
    this.elements = this.findElements();
    this.canvas = new CauldronCanvas(this.elements.liquidCanvas, this.elements.bubbleCanvas);
    this.sparkle = new RuneSparkle(this.elements.cauldronDrop);
    this.bindEvents();
    this.applyRoute();
    this.render();
    this.updateConnection();
    this.sound.startMusic(this.state.started ? "game" : "menu");
  }

  findElements() {
    return {
      coverScreen: document.querySelector("#coverScreen"),
      playScreen: document.querySelector("#playScreen"),
      playerForm: document.querySelector("#playerForm"),
      playerName: document.querySelector("#playerName"),
      apprenticeName: document.querySelector("#apprenticeName"),
      mobileApprenticeName: document.querySelector("#mobileApprenticeName"),
      leftPage: document.querySelector(".left-page"),
      recipesView: document.querySelector('[data-page="recipes"]'),
      pageTitle: document.querySelector("#pageTitle"),
      recipeList: document.querySelector("#recipeList"),
      recipeBack: document.querySelector("#recipeBack"),
      recipeDetail: document.querySelector("#recipeDetail"),
      shopList: document.querySelector("#shopList"),
      ingredientGrid: document.querySelector("#ingredientGrid"),
      selectedList: document.querySelector("#selectedList"),
      resultCard: document.querySelector("#resultCard"),
      ritualStatus: document.querySelector("#ritualStatus"),
      coinCount: document.querySelector("#coinCount"),
      journalName: document.querySelector("#journalName"),
      journalCoins: document.querySelector("#journalCoins"),
      journalBrews: document.querySelector("#journalBrews"),
      journalRecipes: document.querySelector("#journalRecipes"),
      shopSearch: document.querySelector("#shopSearch"),
      availableOnly: document.querySelector("#availableOnly"),
      resetGame: document.querySelector("#resetGame"),
      clearCauldron: document.querySelector("#clearCauldron"),
      brewButton: document.querySelector("#brewButton"),
      stirButton: document.querySelector("#stirButton"),
      cauldronDrop: document.querySelector("#cauldronDrop"),
      liquidCanvas: document.querySelector("#cauldronLiquidCanvas"),
      bubbleCanvas: document.querySelector("#cauldronBubbleCanvas"),
      drawer: document.querySelector("#ingredientDrawer"),
      drawerToggle: document.querySelector("#drawerToggle"),
      tabs: document.querySelectorAll(".page-tab"),
      pageViews: document.querySelectorAll(".page-view"),
      connectionStatus: document.querySelector("#connectionStatus")
    };
  }

  load() {
    const saved = JSON.parse(localStorage.getItem(this.storageKey) || "null");
    const defaultUnlocked = this.ingredients?.filter((item) => item.unlocked).map((item) => item.id)
      || ingredients.filter((item) => item.unlocked).map((item) => item.id);
    const unlockedIngredients = saved?.unlockedIngredients || defaultUnlocked;
    const inventory = Object.fromEntries(
      ingredients.map((ingredient) => {
        const savedQuantity = saved?.inventory?.[ingredient.id];
        const fallbackQuantity = ingredient.startingQuantity + (savedQuantity === undefined && unlockedIngredients.includes(ingredient.id) && !ingredient.unlocked ? 1 : 0);
        return [ingredient.id, savedQuantity ?? fallbackQuantity];
      })
    );

    return {
      started: saved?.started || false,
      playerName: saved?.playerName || "Mira",
      coins: saved?.coins ?? 0,
      brews: saved?.brews ?? 0,
      unlockedIngredients,
      inventory
    };
  }

  save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.state));
  }

  bindEvents() {
    this.elements.playerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      this.state.playerName = this.elements.playerName.value.trim() || "Mira";
      this.state.started = true;
      this.save();
      this.openBook();
    });

    document.addEventListener("pointerdown", () => {
      this.sound.unlock(this.state.started ? "game" : "menu");
    }, { once: true });

    document.addEventListener("click", (event) => {
      if (event.target.closest("button, input, .cauldron-drop")) {
        this.sound.play("click");
      }
    });

    this.elements.tabs.forEach((tab) => {
      tab.addEventListener("click", () => this.setTab(tab.dataset.tab, true));
    });

    this.elements.shopSearch.addEventListener("input", () => this.renderShop());
    this.elements.availableOnly.addEventListener("change", () => this.renderShop());
    this.elements.recipeBack.addEventListener("click", () => this.showRecipeList());
    this.elements.resetGame.addEventListener("click", () => this.reset());
    this.elements.clearCauldron.addEventListener("click", () => this.clearCauldron());
    this.elements.brewButton.addEventListener("click", () => this.brew());
    this.elements.drawerToggle.addEventListener("click", () => this.toggleDrawer());

    this.elements.stirButton.addEventListener("pointerdown", (event) => this.startStir(event));
    this.elements.stirButton.addEventListener("pointerup", () => this.stopStir());
    this.elements.stirButton.addEventListener("pointerleave", () => this.stopStir());
    this.elements.stirButton.addEventListener("pointercancel", () => this.stopStir());

    this.elements.cauldronDrop.addEventListener("dragover", (event) => {
      event.preventDefault();
      this.elements.cauldronDrop.classList.add("is-over");
    });

    this.elements.cauldronDrop.addEventListener("dragleave", () => {
      this.elements.cauldronDrop.classList.remove("is-over");
    });

    this.elements.cauldronDrop.addEventListener("drop", (event) => {
      event.preventDefault();
      this.elements.cauldronDrop.classList.remove("is-over");
      this.addIngredient(event.dataTransfer.getData("text/plain"));
    });

    window.addEventListener("popstate", () => this.applyRoute());
    window.addEventListener("online", () => this.updateConnection());
    window.addEventListener("offline", () => this.updateConnection());
  }

  openBook() {
    this.elements.coverScreen.classList.add("is-opening");
    this.sound.startMusic("game");
    setTimeout(() => {
      this.elements.coverScreen.classList.add("is-hidden");
      this.elements.playScreen.classList.remove("is-hidden");
      this.render();
    }, 820);
  }

  applyRoute() {
    const requested = new URLSearchParams(window.location.search).get("page") || "recipes";
    this.setTab(requested, false);
    if (this.state.started) {
      this.elements.coverScreen.classList.add("is-hidden");
      this.elements.playScreen.classList.remove("is-hidden");
      this.sound.startMusic("game");
    } else {
      this.sound.startMusic("menu");
    }
  }

  setTab(tabName, push = false) {
    const safeTab = ["recipes", "shop", "journal"].includes(tabName)
      ? tabName
      : "recipes";

    this.elements.tabs.forEach((tab) => {
      const isActive = tab.dataset.tab === safeTab;
      tab.classList.toggle("is-active", isActive);
    });

    this.elements.pageViews.forEach((view) => {
      const isActive = view.dataset.page === safeTab;

      view.classList.toggle("is-active", isActive);
      view.hidden = !isActive;
      view.setAttribute("aria-hidden", String(!isActive));
    });

    if (safeTab !== "recipes") {
      this.recipeMode = "list";
      this.selectedPotion = null;
      this.recipeWriteToken += 1;
      this.sound.stopWriting();
      this.elements.recipeDetail.replaceChildren();
      this.elements.recipeDetail.classList.remove("is-writing");
      this.renderRecipes();
    }

    if (push) {
      history.pushState({ page: safeTab }, "", `?page=${safeTab}`);
    }

    this.elements.leftPage.style.transform = "translateZ(0)";
    requestAnimationFrame(() => {
      this.elements.leftPage.style.transform = "";
    });
  }

  getIngredient(id) {
    return this.ingredients.find((ingredient) => ingredient.id === id);
  }

  isUnlocked(id) {
    return this.state.unlockedIngredients.includes(id);
  }

  ingredientQuantity(id) {
    return this.state.inventory[id] ?? 0;
  }

  hasIngredient(id) {
    return this.ingredientQuantity(id) > 0;
  }

  changeIngredientQuantity(id, amount) {
    this.state.inventory[id] = Math.max(0, this.ingredientQuantity(id) + amount);
  }

  recipeUnlocked(potion) {
    return potion.ingredients.every((ingredientId) => this.isUnlocked(ingredientId));
  }

  unlockedRecipes() {
    return this.potions.filter((potion) => this.recipeUnlocked(potion));
  }

  render() {
    this.elements.playerName.value = this.state.playerName;
    this.elements.apprenticeName.textContent = this.state.playerName;
    this.elements.mobileApprenticeName.textContent = this.state.playerName;
    this.elements.coinCount.textContent = this.state.coins;
    this.elements.journalName.textContent = this.state.playerName;
    this.elements.journalCoins.textContent = this.state.coins;
    this.elements.journalBrews.textContent = this.state.brews;
    this.elements.journalRecipes.textContent = this.unlockedRecipes().length;
    this.renderRecipes();
    this.renderShop();
    this.renderIngredients();
    this.renderSelected();
  }

  renderRecipes() {
    this.elements.recipesView.classList.toggle("is-recipe-detail", this.recipeMode === "detail");
    this.elements.pageTitle.innerHTML = this.recipeMode === "detail" && this.selectedPotion
      ? `${this.selectedPotion.name} <alchemy-mark></alchemy-mark>`
      : "Recipe Book <alchemy-mark></alchemy-mark>";
    this.elements.recipeList.replaceChildren();

    for (const potion of this.potions) {
      const unlocked = this.recipeUnlocked(potion);
      const button = document.createElement("button");
      button.className = `potion-button${unlocked ? "" : " is-locked"}${this.selectedPotion?.id === potion.id ? " is-active" : ""}`;
      button.type = "button";
      button.disabled = !unlocked;
      button.innerHTML = `
        <img src="${unlocked ? potion.image : "assets/svg/lock.svg"}" alt="">
        <span>${unlocked ? potion.name : "Locked"}</span>
      `;
      if (unlocked) {
        button.addEventListener("click", () => this.selectPotion(potion.id));
      }
      this.elements.recipeList.append(button);
    }
  }

  async selectPotion(id) {
    const potion = this.potions.find((item) => item.id === id);
    if (!potion || !this.recipeUnlocked(potion)) return;
    this.selectedPotion = potion;
    this.recipeMode = "detail";
    this.stirDone = false;
    this.resetStirButton();
    this.canvas.setPotion(BASE_LIQUID_COLOR, 0.42);
    this.elements.ritualStatus.textContent = `${potion.name}: add two ingredients.`;
    this.renderRecipes();
    await this.writeRecipe(potion);
  }

  showRecipeList() {
    this.recipeMode = "list";
    this.recipeWriteToken += 1;
    this.sound.stopWriting();
    this.elements.recipeDetail.replaceChildren();
    this.renderRecipes();
  }

  async writeRecipe(potion) {
    const token = ++this.recipeWriteToken;
    const writingSoundToken = this.sound.startWriting();
    const lines = [
      "Ingredients",
      potion.ingredients.map((id) => this.getIngredient(id).name).join(" + "),
      "Ritual",
      ...potion.ritual,
      `Reward: ${potion.points} coins`
    ];

    this.elements.recipeDetail.classList.add("is-writing");
    this.elements.recipeDetail.replaceChildren();

    try {
      const header = document.createElement("div");
      header.className = "recipe-focus";
      header.innerHTML = `
        <img src="${potion.image}" alt="">
        <p>Potion recipe</p>
      `;
      this.elements.recipeDetail.append(header);

      for (const text of lines) {
        if (token !== this.recipeWriteToken) return;
        const line = document.createElement("p");
        this.elements.recipeDetail.append(line);
        for (let index = 0; index <= text.length; index += 1) {
          if (token !== this.recipeWriteToken) return;
          line.textContent = text.slice(0, index);
          await new Promise((resolve) => setTimeout(resolve, 16));
        }
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      if (token === this.recipeWriteToken) {
        this.elements.recipeDetail.classList.remove("is-writing");
      }
    } finally {
      this.sound.stopWriting(writingSoundToken);
    }
  }

  renderShop() {
    const query = this.elements.shopSearch.value.toLowerCase();
    const affordableOnly = this.elements.availableOnly.checked;
    this.elements.shopList.replaceChildren();

    for (const ingredient of this.ingredients) {
      const owned = this.isUnlocked(ingredient.id);
      if (query && !`${ingredient.name} ${ingredient.description}`.toLowerCase().includes(query)) continue;
      if (affordableOnly && this.state.coins < ingredient.price) continue;

      const item = document.createElement("article");
      item.className = "shop-card";
      item.innerHTML = `
        <img src="${ingredient.image}" alt="">
        <div>
          <h3>${ingredient.name}</h3>
          <p>${ingredient.description}</p>
          <p>${ingredient.price} coins each · You have ${this.ingredientQuantity(ingredient.id)}</p>
        </div>
        <button class="shop-buy" type="button" ${this.state.coins < ingredient.price ? "disabled" : ""}>
          ${owned ? "Buy +1" : "Unlock"}
        </button>
      `;
      item.querySelector("button").addEventListener("click", () => this.buyIngredient(ingredient.id));
      this.elements.shopList.append(item);
    }
  }

  renderIngredients() {
    const template = document.querySelector("#ingredientTemplate");
    this.elements.ingredientGrid.replaceChildren();

    for (const ingredient of this.ingredients) {
      const quantity = this.ingredientQuantity(ingredient.id);
      const card = template.content.firstElementChild.cloneNode(true);
      card.dataset.ingredient = ingredient.id;
      card.disabled = quantity <= 0;
      card.querySelector("img").src = ingredient.image;
      card.querySelector("img").alt = ingredient.name;
      card.querySelector(".ingredient-name").textContent = ingredient.name;
      card.querySelector(".ingredient-count").textContent = quantity;
      card.addEventListener("click", () => this.addIngredient(ingredient.id));
      card.addEventListener("dragstart", (event) => {
        if (!this.hasIngredient(ingredient.id)) {
          event.preventDefault();
          return;
        }
        event.dataTransfer.setData("text/plain", ingredient.id);
      });
      this.elements.ingredientGrid.append(card);
    }
  }

  renderSelected() {
    if (!this.selectedIngredients.length) {
      this.elements.selectedList.textContent = "No ingredients";
      return;
    }

    this.elements.selectedList.textContent = this.selectedIngredients.map((id) => this.getIngredient(id).name).join(" + ");
  }

  addIngredient(id) {
    if (!this.hasIngredient(id) || this.selectedIngredients.length >= 2) return;
    this.selectedIngredients.push(id);
    this.changeIngredientQuantity(id, -1);
    this.stirDone = false;
    this.resetStirButton();
    this.canvas.setPotion(BASE_LIQUID_COLOR, 0.6);
    this.renderIngredients();
    this.renderSelected();
    this.elements.ritualStatus.textContent = this.selectedIngredients.length === 2 ? "Hold Stir until the word fills." : "Add one more ingredient.";
  }

  clearCauldron() {
    for (const ingredientId of this.selectedIngredients) {
      this.changeIngredientQuantity(ingredientId, 1);
    }
    this.selectedIngredients = [];
    this.stirDone = false;
    this.resetStirButton();
    this.canvas.setPotion(BASE_LIQUID_COLOR, 0.35);
    this.renderIngredients();
    this.renderSelected();
    this.elements.ritualStatus.textContent = this.selectedPotion ? `${this.selectedPotion.name}: add two ingredients.` : "Choose a potion, then add ingredients.";
  }

  startStir(event) {
    if (this.selectedIngredients.length !== 2 || this.stirDone) return;
    this.elements.stirButton.setPointerCapture?.(event.pointerId);
    this.stirStartedAt = performance.now();
    this.tickStir();
  }

  tickStir() {
    const progress = Math.min((performance.now() - this.stirStartedAt) / 1900, 1);
    this.elements.stirButton.style.setProperty("--progress", `${Math.round(progress * 100)}%`);
    this.canvas.setPotion(BASE_LIQUID_COLOR, 0.75 + progress * 0.55);

    if (progress >= 1) {
      this.stirDone = true;
      this.stirFrame = null;
      this.elements.stirButton.classList.add("is-complete");
      this.elements.ritualStatus.textContent = "Stirring complete. Brew the potion.";
      this.sparkle.burst();
      return;
    }

    this.stirFrame = requestAnimationFrame(() => this.tickStir());
  }

  stopStir() {
    if (this.stirDone) return;
    if (this.stirFrame) {
      cancelAnimationFrame(this.stirFrame);
      this.stirFrame = null;
    }
    this.resetStirButton();
    if (this.selectedIngredients.length === 2) {
      this.elements.ritualStatus.textContent = "Keep holding Stir until it fills.";
    }
  }

  resetStirButton() {
    if (this.stirFrame) {
      cancelAnimationFrame(this.stirFrame);
      this.stirFrame = null;
    }
    this.elements.stirButton.style.setProperty("--progress", "0%");
    this.elements.stirButton.classList.remove("is-complete");
  }

  brew() {
    if (!this.selectedPotion) {
      this.showResult("failure", "Choose a recipe first.");
      return;
    }

    if (this.selectedIngredients.length !== 2) {
      this.showResult("failure", "Add exactly two ingredients.");
      return;
    }

    if (!this.stirDone) {
      this.showResult("failure", "Stir the potion first.");
      return;
    }

    if (this.selectedPotion.matches(this.selectedIngredients)) {
      this.state.coins += this.selectedPotion.points;
      this.state.brews += 1;
      this.canvas.setPotion(this.selectedPotion.color, 1.2);
      this.sparkle.burst();
      this.sound.play("success");
      this.showResult("success", `${this.selectedPotion.name} +${this.selectedPotion.points} coins`);
    } else {
      this.canvas.setPotion(SPOILED_LIQUID_COLOR, 0.9);
      this.sound.play("failure");
      this.showResult("failure", "Spoiled potion.");
    }

    this.save();
    this.selectedIngredients = [];
    this.stirDone = false;
    this.resetStirButton();
    this.render();
  }

  showResult(type, text) {
    this.elements.resultCard.className = `result-line ${type}`;
    this.elements.resultCard.textContent = text;
  }

  buyIngredient(id) {
    const ingredient = this.getIngredient(id);
    if (!ingredient || this.state.coins < ingredient.price) return;
    this.state.coins -= ingredient.price;
    if (!this.isUnlocked(id)) {
      this.state.unlockedIngredients.push(id);
    }
    this.changeIngredientQuantity(id, 1);
    this.save();
    this.render();
  }

  toggleDrawer() {
    const collapsed = this.elements.drawer.classList.toggle("is-collapsed");
    this.elements.drawerToggle.setAttribute("aria-expanded", String(!collapsed));
  }

  updateConnection() {
    const online = navigator.onLine;
    this.elements.connectionStatus.textContent = online ? "Online" : "Offline: progress saves locally";
    this.elements.connectionStatus.classList.toggle("is-offline", !online);
  }

  reset() {
    localStorage.removeItem(this.storageKey);
    this.state = this.load();
    this.selectedIngredients = [];
    this.selectedPotion = null;
    this.recipeMode = "list";
    this.recipeWriteToken += 1;
    this.sound.stopWriting();
    this.stirDone = false;
    this.resetStirButton();
    this.canvas.setPotion(BASE_LIQUID_COLOR, 0.35);
    this.elements.recipeDetail.replaceChildren();
    this.elements.resultCard.className = "result-line";
    this.elements.resultCard.textContent = "The cauldron is waiting.";
    this.elements.ritualStatus.textContent = "Choose a potion, then add ingredients.";
    this.elements.coverScreen.classList.remove("is-hidden", "is-opening");
    this.elements.playScreen.classList.add("is-hidden");
    this.sound.startMusic("menu");
    history.pushState({}, "", window.location.pathname);
    this.render();
  }
}

customElements.define(
  "alchemy-mark",
  class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = '<img src="assets/svg/moon.svg" alt="" width="24" height="24">';
    }
  }
);

document.addEventListener("DOMContentLoaded", () => {
  new BrewBloomGame();
});
