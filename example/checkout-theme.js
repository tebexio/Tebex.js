// Theme mode buttons and the colour form that feed Tebex.checkout.init()

const BRAND_COLOUR_NAMES = ["primary", "secondary"];
const CUSTOM_COLOUR_NAMES = ["background", "surface", "surface-variant", "fields", "field-border"];

const THEME_BY_MODE = {
    dark: "dark",
    light: "light",
    custom: "default",
};

function getModeButtons() {
    return document.querySelectorAll(".checkout-demo [data-mode]");
}

function getSelectedMode() {
    return document.querySelector(".checkout-demo [data-mode][aria-pressed=true]").dataset.mode;
}

function getColourNamesForMode(mode) {
    return mode === "custom" ? [...BRAND_COLOUR_NAMES, ...CUSTOM_COLOUR_NAMES] : BRAND_COLOUR_NAMES;
}

function selectMode(mode) {
    for (const button of getModeButtons()) {
        button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    }

    for (const name of CUSTOM_COLOUR_NAMES) {
        getColourRow(name).hidden = mode !== "custom";
    }
}

function getColourRow(name) {
    return document.querySelector(`.checkout-demo .colour-row[data-name="${name}"]`);
}

export function readCheckoutForm() {
    const mode = getSelectedMode();
    const colors = getColourNamesForMode(mode).map((name) => ({
        name,
        color: getColourRow(name).querySelector("input").value.trim(),
    })).filter((entry) => entry.color !== "");

    return {
        theme: THEME_BY_MODE[mode],
        colors,
    };
}

function renderCheckoutColourRows() {
    const container = document.querySelector(".checkout-demo .colour-rows");

    for (const name of [...BRAND_COLOUR_NAMES, ...CUSTOM_COLOUR_NAMES]) {
        const row = document.createElement("label");
        row.className = "colour-row";
        row.dataset.name = name;
        row.innerHTML = `
            <span>${name}</span>
            <input type="text" data-coloris>
        `;
        container.append(row);
    }
}

export function setupCheckoutThemeForm() {
    renderCheckoutColourRows();
    selectMode(getSelectedMode());

    for (const button of getModeButtons()) {
        button.addEventListener("click", () => selectMode(button.dataset.mode));
    }
}
