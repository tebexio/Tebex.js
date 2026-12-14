// Theme mode buttons and the colour form that feed Tebex.checkout.init()

const CHECKOUT_COLOUR_NAMES = ["primary", "secondary"];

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

function selectMode(mode) {
    for (const button of getModeButtons()) {
        button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    }
}

export function readCheckoutForm() {
    const colors = CHECKOUT_COLOUR_NAMES.map((name) => ({
        name,
        color: document.querySelector(`.checkout-demo .colour-row[data-name="${name}"] input`).value.trim(),
    })).filter((entry) => entry.color !== "");

    return {
        theme: THEME_BY_MODE[getSelectedMode()],
        colors,
    };
}

function renderCheckoutColourRows() {
    const container = document.querySelector(".checkout-demo .colour-rows");

    for (const name of CHECKOUT_COLOUR_NAMES) {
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

    for (const button of getModeButtons()) {
        button.addEventListener("click", () => selectMode(button.dataset.mode));
    }
}
