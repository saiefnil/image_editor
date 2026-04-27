let filters = {
  brightness: { value: 100, min: 0, max: 200, unit: "%" },
  contrast: { value: 100, min: 0, max: 200, unit: "%" },
  saturation: { value: 100, min: 0, max: 200, unit: "%" },
  hueRotation: { value: 0, min: 0, max: 360, unit: "deg" },
  blur: { value: 0, min: 0, max: 20, unit: "px" },
  grayscale: { value: 0, min: 0, max: 100, unit: "%" },
  sepia: { value: 0, min: 0, max: 100, unit: "%" },
  opacity: { value: 100, min: 0, max: 100, unit: "%" },
  invert: { value: 0, min: 0, max: 100, unit: "%" }
};

let transform = {
  rotate: 0,
  flipX: 1,
  flipY: 1
};

const presetFilters = {
  none: { brightness: 100, contrast: 100, saturation: 100, hueRotation: 0, blur: 0, grayscale: 0, sepia: 0, opacity: 100, invert: 0 },
  drama: { brightness: 90, contrast: 130, saturation: 120, hueRotation: 0, blur: 0, grayscale: 0, sepia: 10, opacity: 100, invert: 0 },
  vintage: { brightness: 110, contrast: 90, saturation: 80, hueRotation: 15, blur: 0, grayscale: 20, sepia: 40, opacity: 100, invert: 0 },
  oldSchool: { brightness: 95, contrast: 85, saturation: 60, hueRotation: -10, blur: 0, grayscale: 50, sepia: 20, opacity: 100, invert: 0 },
  cyberpunk: { brightness: 105, contrast: 140, saturation: 180, hueRotation: 220, blur: 0, grayscale: 0, sepia: 0, opacity: 100, invert: 5 },
  warmPortrait: { brightness: 108, contrast: 115, saturation: 120, hueRotation: 10, blur: 0, grayscale: 0, sepia: 15, opacity: 100, invert: 0 },
  coldFilm: { brightness: 95, contrast: 110, saturation: 85, hueRotation: 190, blur: 0, grayscale: 10, sepia: 0, opacity: 100, invert: 0 },
  matteFade: { brightness: 110, contrast: 80, saturation: 70, hueRotation: 0, blur: 0, grayscale: 20, sepia: 15, opacity: 100, invert: 0 },
  dreamyGlow: { brightness: 120, contrast: 95, saturation: 130, hueRotation: 0, blur: 2, grayscale: 0, sepia: 10, opacity: 100, invert: 0 },
  harshMono: { brightness: 100, contrast: 150, saturation: 0, hueRotation: 0, blur: 0, grayscale: 100, sepia: 0, opacity: 100, invert: 0 },
  washedRetro: { brightness: 115, contrast: 85, saturation: 75, hueRotation: 30, blur: 0, grayscale: 10, sepia: 25, opacity: 100, invert: 0 },
  vibrantPop: { brightness: 110, contrast: 130, saturation: 200, hueRotation: 0, blur: 0, grayscale: 0, sepia: 0, opacity: 100, invert: 0 },
  oceanBlue: { brightness: 90, contrast: 120, saturation: 110, hueRotation: 180, blur: 0, grayscale: 0, sepia: 0, opacity: 100, invert: 0 },
  sunsetWarm: { brightness: 105, contrast: 110, saturation: 140, hueRotation: 340, blur: 0, grayscale: 0, sepia: 15, opacity: 100, invert: 0 },
  neonGlow: { brightness: 115, contrast: 140, saturation: 200, hueRotation: 290, blur: 1, grayscale: 0, sepia: 0, opacity: 100, invert: 5 },
  darkMoody: { brightness: 75, contrast: 125, saturation: 60, hueRotation: 20, blur: 0, grayscale: 30, sepia: 10, opacity: 100, invert: 0 }
};

const imageCanvas = document.querySelector("#image-canvas");
const canvasCtx = imageCanvas.getContext("2d");
const imgInput = document.querySelector("#image-input");
const presetsContainer = document.querySelector(".filter-radio-group");
const filtersContainer = document.querySelector(".filters");
const resetButton = document.querySelector("#rest-btn");
const downloadButton = document.querySelector("#download-btn");
const undoBtn = document.querySelector("#undo-btn");
const redoBtn = document.querySelector("#redo-btn");

let file = null;
let image = null;

let customHistory = [];
let historyIndex = -1;

function saveState() {
  const state = {
    filters: JSON.parse(JSON.stringify(filters)),
    transform: JSON.parse(JSON.stringify(transform))
  };

  if (historyIndex < customHistory.length - 1) {
    customHistory = customHistory.slice(0, historyIndex + 1);
  }

  customHistory.push(state);
  historyIndex++;
  updateUndoRedoButtons();
}

function restoreState(index) {
  if (index < 0 || index >= customHistory.length) return;
  const state = customHistory[index];
  filters = JSON.parse(JSON.stringify(state.filters));
  transform = JSON.parse(JSON.stringify(state.transform));

  applyFilter();
  filtersContainer.innerHTML = "";
  createFilter(); 
}

function updateUndoRedoButtons() {
  undoBtn.disabled = historyIndex <= 0;
  redoBtn.disabled = historyIndex >= customHistory.length - 1;
}

undoBtn.addEventListener("click", () => {
  if (historyIndex > 0) {
    historyIndex--;
    restoreState(historyIndex);
    updateUndoRedoButtons();
  }
});

redoBtn.addEventListener("click", () => {
  if (historyIndex < customHistory.length - 1) {
    historyIndex++;
    restoreState(historyIndex);
    updateUndoRedoButtons();
  }
});

function createFilterElement(name, unit = "%", value, min, max) {
  const div = document.createElement("div");
  div.classList.add("filter");

  const input = document.createElement("input");
  input.type = "range";
  input.min = min;
  input.max = max;
  input.value = value;
  input.id = name;

  const p = document.createElement("p");
  p.innerText = name;

  div.appendChild(p);
  div.appendChild(input);

  
  input.addEventListener("input", (e) => {
    filters[name].value = input.value;
    applyFilter();
  });

  
  input.addEventListener("change", () => {
    saveState();
  });

  return div;
}

function createFilter() {
  Object.keys(filters).forEach((key) => {
    const filterElement = createFilterElement(
      key,
      filters[key].unit,
      filters[key].value,
      filters[key].min,
      filters[key].max
    );
    filtersContainer.appendChild(filterElement);
  });
}

function applyFilter() {
  if (!image) return;

  const r = transform.rotate % 360;
  const isSideways = Math.abs(r) === 90 || Math.abs(r) === 270;

  if (isSideways) {
    imageCanvas.width = image.height;
    imageCanvas.height = image.width;
  } else {
    imageCanvas.width = image.width;
    imageCanvas.height = image.height;
  }

  canvasCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);

  canvasCtx.filter = `
  brightness(${filters.brightness.value}${filters.brightness.unit})
  contrast(${filters.contrast.value}${filters.contrast.unit})
  saturate(${filters.saturation.value}${filters.saturation.unit})
  hue-rotate(${filters.hueRotation.value}${filters.hueRotation.unit})
  blur(${filters.blur.value}${filters.blur.unit})
  grayscale(${filters.grayscale.value}${filters.grayscale.unit})
  sepia(${filters.sepia.value}${filters.sepia.unit})
  opacity(${filters.opacity.value}${filters.opacity.unit})
  invert(${filters.invert.value}${filters.invert.unit})
  `.trim();

  canvasCtx.save();

  canvasCtx.translate(imageCanvas.width / 2, imageCanvas.height / 2);
  canvasCtx.rotate(r * Math.PI / 180);
  canvasCtx.scale(transform.flipX, transform.flipY);
  canvasCtx.drawImage(image, -image.width / 2, -image.height / 2);

  canvasCtx.restore();
}

imgInput.addEventListener("change", (e) => {
  file = e.target.files[0];
  if (!file) return;

  const imagePlaceholder = document.querySelector(".placeholder");
  imageCanvas.style.display = "block";
  if (imagePlaceholder) imagePlaceholder.style.display = "none";

  const img = new Image();
  img.src = URL.createObjectURL(file);
  image = img;
  img.onload = () => {

    customHistory = [];
    historyIndex = -1;

    transform = { rotate: 0, flipX: 1, flipY: 1 };

    applyFilter();
    filtersContainer.innerHTML = "";
    createFilter();
    saveState(); 
  };
});

imageCanvas.addEventListener("click", () => {
  imgInput.click();
});

document.querySelector("#rotate-left").addEventListener("click", () => {
  transform.rotate -= 90; applyFilter(); saveState();
});
document.querySelector("#rotate-right").addEventListener("click", () => {
  transform.rotate += 90; applyFilter(); saveState();
});
document.querySelector("#flip-x").addEventListener("click", () => {
  transform.flipX *= -1; applyFilter(); saveState();
});
document.querySelector("#flip-y").addEventListener("click", () => {
  transform.flipY *= -1; applyFilter(); saveState();
});

resetButton.addEventListener("click", () => {
  filters = {
    brightness: { value: 100, min: 0, max: 200, unit: "%" },
    contrast: { value: 100, min: 0, max: 200, unit: "%" },
    saturation: { value: 100, min: 0, max: 200, unit: "%" },
    hueRotation: { value: 0, min: -180, max: 180, unit: "deg" },
    blur: { value: 0, min: 0, max: 20, unit: "px" },
    grayscale: { value: 0, min: 0, max: 100, unit: "%" },
    sepia: { value: 0, min: 0, max: 100, unit: "%" },
    opacity: { value: 100, min: 0, max: 100, unit: "%" },
    invert: { value: 0, min: 0, max: 100, unit: "%" }
  };
  
  const noneRadio = document.querySelector("#filter-none");
  if(noneRadio) noneRadio.checked = true;

  transform = { rotate: 0, flipX: 1, flipY: 1 };

  applyFilter();
  filtersContainer.innerHTML = "";
  createFilter();
  saveState();
});

downloadButton.addEventListener("click", () => {
  if(!image) return;
  const link = document.createElement("a");
  link.download = "edited-image.png";
  link.href = imageCanvas.toDataURL();
  link.click();
});

Object.keys(presetFilters).forEach((presetName) => {
  const wrapper = document.createElement("div");
  wrapper.classList.add("filter-radio-item");

  const input = document.createElement("input");
  input.type = "radio";
  input.name = "aesthetic-filters";
  input.id = `filter-${presetName}`;
  input.classList.add("filter-radio-input");
  if (presetName === "none") {
    input.checked = true;
  }

  const label = document.createElement("label");
  label.setAttribute("for", `filter-${presetName}`);
  label.classList.add("filter-radio-label");
  label.innerText = presetName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());

  wrapper.appendChild(input);
  wrapper.appendChild(label);
  presetsContainer.appendChild(wrapper);

  input.addEventListener("change", () => {
    if (input.checked) {
      const preset = presetFilters[presetName];
      Object.keys(preset).forEach((filterName) => {
        if(filters[filterName]) {
          filters[filterName].value = preset[filterName];
        }
      });
      applyFilter();
      filtersContainer.innerHTML = "";
      createFilter();
      saveState();
    }
  });
});


createFilter();
updateUndoRedoButtons();
