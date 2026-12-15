// Theme mode buttons and the colour form that feed Tebex.checkout.init()

const BRAND_COLOUR_NAMES = ["primary", "secondary"];
const CUSTOM_COLOUR_NAMES = ["background", "surface", "surface-variant", "fields", "field-border"];

const THEME_BY_MODE = {
    dark: "dark",
    light: "light",
    custom: "default",
};

function getToggleButtons(key) {
    return document.querySelectorAll(`.checkout-demo [data-${key}]`);
}

function getSelectedToggle(key) {
    return document.querySelector(`.checkout-demo [data-${key}][aria-pressed=true]`).dataset[key];
}

function selectToggle(key, value) {
    for (const button of getToggleButtons(key)) {
        button.setAttribute("aria-pressed", String(button.dataset[key] === value));
    }
}

function getColourNamesForMode(mode) {
    return mode === "custom" ? [...BRAND_COLOUR_NAMES, ...CUSTOM_COLOUR_NAMES] : BRAND_COLOUR_NAMES;
}

function selectMode(mode) {
    selectToggle("mode", mode);

    for (const name of CUSTOM_COLOUR_NAMES) {
        getColourRow(name).hidden = mode !== "custom";
    }
}

function getColourRow(name) {
    return document.querySelector(`.checkout-demo .colour-row[data-name="${name}"]`);
}

function readCheckoutForm() {
    const mode = getSelectedToggle("mode");
    const colors = getColourNamesForMode(mode).map((name) => ({
        name,
        color: getColourRow(name).querySelector("input").value.trim(),
    })).filter((entry) => entry.color !== "");

    return {
        theme: THEME_BY_MODE[mode],
        rounded: getSelectedToggle("rounded"),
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

function setupCheckoutThemeForm() {
    renderCheckoutColourRows();
    selectMode(getSelectedToggle("mode"));

    for (const button of getToggleButtons("mode")) {
        button.addEventListener("click", () => selectMode(button.dataset.mode));
    }

    for (const button of getToggleButtons("rounded")) {
        button.addEventListener("click", () => selectToggle("rounded", button.dataset.rounded));
    }
}

async function createBasketIdent() {
    const response = await fetch("/token");
    const data = await response.json();
    return data.ident;
}

/**
 * Launch the checkout with the given theme, corner style and colours ([{ name, color }]), also callable from the console.
 */
async function checkoutTest({ theme = "default", rounded, colors = [] } = {}) {
    Tebex.checkout.destroy();
    Tebex.checkout.init({
        theme,
        rounded,
        colors,
        endpoint: "https://pay.tebex.io",
        defaultPaymentMethod: "paypal",
        launchTimeout: 20_000,
    });

    console.log("checkoutTest", { theme, rounded, endpoint: "https://pay.tebex.io", colors });

    await Tebex.checkout.launch(createBasketIdent);
}

window.checkoutTest = checkoutTest;

window.launchCheckout = function launchCheckout() {
    return checkoutTest(readCheckoutForm());
};

window.launchPortal = function launchPortal() {
    const colorInputs = Array.from(document.querySelectorAll(".portal-demo .color-selections"));
    const colors = [];

    colorInputs.forEach(el => {
        if (!el.value) return;
        colors.push({
            name: el.name,
            color: el.value,
        });
    });

    const themeInput = document.querySelector(".portal-demo .popup-theme");
    const theme = themeInput?.value ?? "default";

    Tebex.portal.init({
        token: "t6c9-0927595131662ac732bf5f1d9bd5570482db5316",
        theme: theme,
        colors: colors,
        endpoint: "https://portal.tebex.io",
    });

    Tebex.portal.launch();
};

addEventListener("load", function (e) {
    document
        .getElementById("loading-container")
        ?.classList.remove("hide");
    document.getElementById("loading-spinner")?.classList.add("hide");

    setupCheckoutThemeForm();
    Coloris({ el: "[data-coloris]", alpha: false, format: "auto" });

    Tebex.checkout.on("open", () => {
        console.log("checkout opened");
    });

    Tebex.checkout.on("close", () => {
        console.log("checkout closed");
    });

    Tebex.checkout.on("payment:complete", (event) => {
        console.log("payment completed", event);
    });

    Tebex.checkout.on("payment:error", (event) => {
        console.log("payment errored", event);
    });

    Tebex.portal.on("open", () => {
        console.log("portal opened");
    });

    Tebex.portal.on("close", () => {
        console.log("portal closed");
    });
});
