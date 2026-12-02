const API_URL = "http://127.0.0.1:8000/pokemon";

const STAT_LABELS = [
  ["hp", "PS"],
  ["attack", "ATAQUE"],
  ["defense", "DEFENSA"],
  ["special-attack", "ATAQUE ESPECIAL"],
  ["special-defense", "DEFENSA ESPECIAL"],
  ["speed", "VELOCIDAD"],
];

const form = document.querySelector("#search-form");
const queryInput = document.querySelector("#pokemon-query");
const searchButton = document.querySelector("#search-button");
const loadingMessage = document.querySelector("#loading-message");
const loadingText = document.querySelector("#loading-text");
const errorMessage = document.querySelector("#error-message");
const record = document.querySelector("#pokemon-record");
const image = document.querySelector("#pokemon-image");
const imageFallback = document.querySelector("#image-fallback");
const imageIndex = document.querySelector("#image-index");
const imageToggle = document.querySelector("#image-toggle");
const audioButton = document.querySelector("#audio-button");
const audioStatus = document.querySelector("#audio-status");
const pokemonId = document.querySelector("#pokemon-id");
const pokemonName = document.querySelector("#pokemon-name");
const pokemonTypes = document.querySelector("#pokemon-types");
const pokemonHeight = document.querySelector("#pokemon-height");
const pokemonWeight = document.querySelector("#pokemon-weight");
const pokemonAbilities = document.querySelector("#pokemon-abilities");
const statsList = document.querySelector("#stats-list");
const collectionGrid = document.querySelector("#pokemon-collection");
const collectionStatus = document.querySelector("#collection-status");

let currentPokemon = null;
let currentAudio = null;
let showingGif = false;

function setLoading(isLoading, query = "") {
  loadingMessage.hidden = !isLoading;
  errorMessage.hidden = true;
  searchButton.disabled = isLoading;
  queryInput.disabled = isLoading;

  if (isLoading) {
    loadingText.textContent = `CONSULTANDO: ${query.toUpperCase()}`;
    record.hidden = true;
  }
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
  record.hidden = true;
}

function renderTypes(types) {
  pokemonTypes.replaceChildren();

  types.forEach((type) => {
    const tag = document.createElement("span");
    tag.className = "type-tag";
    tag.textContent = type;
    pokemonTypes.append(tag);
  });
}

function renderAbilities(abilities) {
  pokemonAbilities.replaceChildren();

  abilities.forEach((ability) => {
    const item = document.createElement("li");
    item.textContent = ability;
    pokemonAbilities.append(item);
  });
}

function renderStats(stats) {
  statsList.replaceChildren();

  STAT_LABELS.forEach(([key, label]) => {
    const value = Number(stats[key]) || 0;
    const row = document.createElement("div");
    row.className = "stat-row";

    const name = document.createElement("span");
    name.className = "stat-name";
    name.textContent = label;

    const number = document.createElement("span");
    number.className = "stat-value";
    number.textContent = value;

    const track = document.createElement("div");
    track.className = "stat-track";
    track.setAttribute("role", "meter");
    track.setAttribute("aria-label", label);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "255");
    track.setAttribute("aria-valuenow", String(value));

    const fill = document.createElement("div");
    fill.className = "stat-fill";
    fill.style.width = `${Math.min(Math.max(value, 0), 255) / 255 * 100}%`;
    track.append(fill);

    row.append(name, number, track);
    statsList.append(row);
  });
}

function addCollectionStat(container, label, value) {
  const row = document.createElement("div");
  row.className = "collection-stat";

  const name = document.createElement("span");
  name.textContent = label;

  const number = document.createElement("span");
  number.className = "collection-stat-value";
  number.textContent = value;

  row.append(name, number);
  container.append(row);
}

function createCollectionCard(data) {
  const card = document.createElement("article");
  card.className = "collection-card";

  const header = document.createElement("header");
  header.className = "collection-card-heading";

  const number = document.createElement("span");
  number.className = "collection-id";
  number.textContent = `#${String(data.id).padStart(3, "0")}`;

  const name = document.createElement("h2");
  name.textContent = data.name;
  header.append(number, name);

  const imageFrame = document.createElement("div");
  imageFrame.className = "collection-image";
  if (data.image_url) {
    const image = document.createElement("img");
    image.src = data.image_url;
    image.alt = data.name;
    image.loading = "lazy";
    imageFrame.append(image);
  } else {
    imageFrame.textContent = "IMAGEN NO DISPONIBLE";
  }

  const typeList = document.createElement("div");
  typeList.className = "collection-types";
  data.types.forEach((type) => {
    const typeLabel = document.createElement("span");
    typeLabel.className = "type-tag";
    typeLabel.textContent = type;
    typeList.append(typeLabel);
  });

  const measures = document.createElement("div");
  measures.className = "collection-measures";
  addCollectionStat(measures, "ALTURA", `${data.height_m} m`);
  addCollectionStat(measures, "PESO", `${data.weight_kg} kg`);

  const abilities = document.createElement("p");
  abilities.className = "collection-abilities";
  abilities.textContent = `HABILIDADES / ${data.abilities.join(", ") || "NINGUNA"}`;

  const stats = document.createElement("div");
  stats.className = "collection-stats";
  STAT_LABELS.forEach(([key, label]) => {
    addCollectionStat(stats, label, data.stats[key] ?? 0);
  });

  const resources = document.createElement("div");
  resources.className = "collection-resources";
  [["sound_url", "SONIDO"], ["gif_url", "GIF"]].forEach(([key, label]) => {
    if (data[key]) {
      const link = document.createElement("a");
      link.href = data[key];
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = `${label} ↗`;
      resources.append(link);
    } else {
      const unavailable = document.createElement("span");
      unavailable.textContent = `${label} NO DISPONIBLE`;
      resources.append(unavailable);
    }
  });

  card.append(header, imageFrame, typeList, measures, abilities, stats, resources);
  return card;
}

function renderCollection(pokemonList) {
  collectionGrid.replaceChildren();
  pokemonList.forEach((pokemon) => {
    collectionGrid.append(createCollectionCard(pokemon));
  });
  collectionStatus.textContent = `${pokemonList.length} REGISTROS · IDs 001—015`;
}

async function loadCollection() {
  try {
    const response = await fetch(`${API_URL}/catalogo`);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "No se pudo cargar el catálogo.");
    }

    renderCollection(result);
  } catch (error) {
    collectionStatus.textContent = error instanceof TypeError
      ? "API NO DISPONIBLE: COMPRUEBA FASTAPI"
      : error.message;
  }
}

function showPokemonImage() {
  if (!currentPokemon) {
    return;
  }

  const imageUrl = showingGif && currentPokemon.gif_url
    ? currentPokemon.gif_url
    : currentPokemon.image_url;

  imageFallback.hidden = Boolean(imageUrl);
  image.hidden = !imageUrl;

  if (imageUrl) {
    image.alt = `${currentPokemon.name}${showingGif ? ", animación" : ""}`;
    image.src = imageUrl;
  } else {
    image.removeAttribute("src");
  }

  imageToggle.textContent = showingGif ? "VISTA: GIF" : "VISTA: ILUSTRACIÓN";
  imageToggle.setAttribute("aria-pressed", String(showingGif));
}

function renderPokemon(data) {
  currentPokemon = data;
  showingGif = false;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  audioStatus.textContent = "";

  pokemonId.textContent = `#${String(data.id).padStart(3, "0")}`;
  pokemonName.textContent = data.name;
  pokemonHeight.textContent = Number(data.height_m).toFixed(1);
  pokemonWeight.textContent = Number(data.weight_kg).toFixed(1);
  imageIndex.textContent = `REGISTRO ${String(data.id).padStart(3, "0")}`;

  queryInput.value = data.name;
  renderTypes(data.types || []);
  renderAbilities(data.abilities || []);
  renderStats(data.stats || {});

  imageToggle.hidden = !data.gif_url;
  showPokemonImage();

  audioButton.disabled = !data.sound_url;
  record.hidden = false;
}

async function searchPokemon(query) {
  const name = query.trim();
  if (!name) {
    showError("Escribe un nombre o número de Pokédex para buscar.");
    return;
  }

  setLoading(true, name);

  try {
    const response = await fetch(`${API_URL}/${encodeURIComponent(name)}`);
    const result = await response.json();

    if (!response.ok) {
      const detail = typeof result.detail === "string"
        ? result.detail
        : "No se pudo completar la consulta.";
      throw new Error(detail);
    }

    renderPokemon(result);
  } catch (error) {
    if (error instanceof TypeError) {
      showError("No se pudo conectar con la API. Comprueba que FastAPI esté en ejecución.");
    } else {
      showError(error.message || "Ocurrió un error al consultar el Pokémon.");
    }
  } finally {
    loadingMessage.hidden = true;
    searchButton.disabled = false;
    queryInput.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchPokemon(queryInput.value);
});

imageToggle.addEventListener("click", () => {
  showingGif = !showingGif;
  showPokemonImage();
});

image.addEventListener("error", () => {
  image.hidden = true;
  imageFallback.hidden = false;
  imageFallback.textContent = "NO SE PUDO CARGAR LA IMAGEN";
});

audioButton.addEventListener("click", async () => {
  if (!currentPokemon?.sound_url) {
    return;
  }

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }

  currentAudio = new Audio(currentPokemon.sound_url);
  audioStatus.textContent = "REPRODUCIENDO";

  try {
    await currentAudio.play();
  } catch {
    audioStatus.textContent = "NO SE PUDO REPRODUCIR EL AUDIO";
  }

  currentAudio.addEventListener("ended", () => {
    audioStatus.textContent = "";
  }, { once: true });
});

searchPokemon("1");
loadCollection();
