// Checkout theme presets and the colour form that feeds them into Tebex.checkout.init()

const CHECKOUT_COLOUR_NAMES = [
    "primary",
    "secondary",
    "background",
    "surface",
    "surface-variant",
    "fields",
    "field-border",
    "success",
    "warning",
    "error",
];

export const checkoutPresets = {
    // Blueprint's Midnight theme colours that map to checkout colour names
    midnight: {
        theme: "dark",
        colors: [
            { name: "primary", color: "#8B5CF6" },
            { name: "secondary", color: "#22D3EE" },
            { name: "background", color: "#0B0B12" },
            { name: "surface", color: "#15151F" },
        ],
    },
    // The stock webstore template only forwards these two names
    webstore: {
        theme: "light",
        colors: [
            { name: "primary", color: "#7c3aed" },
            { name: "secondary", color: "#1f2937" },
        ],
    },
    // A light outdoors store using every name and every input format the checkout accepts
    outdoors: {
        theme: "light",
        colors: [
            { name: "primary", color: "hsl(152 60% 30%)" },
            { name: "secondary", color: "rgb(244, 236, 220)" },
            { name: "background", color: "#f6f3ec" },
            { name: "surface", color: "rgb(255 253 248)" },
            { name: "surface-variant", color: "hsl(40, 30%, 92%)" },
            { name: "fields", color: "white" },
            { name: "field-border", color: "#d6cfc0" },
            { name: "success", color: "hsl(145 63% 32%)" },
            { name: "warning", color: "rgb(217, 119, 6)" },
            { name: "error", color: "#c62828" },
        ],
    },
    none: {
        theme: "default",
        colors: [],
    },
};

export function resolveCheckoutColours(colors) {
    if (typeof colors !== "string") return colors ?? [];

    const preset = checkoutPresets[colors];
    if (preset === undefined) throw new Error(`Unknown preset "${colors}"`);

    return preset.colors;
}

function getCheckoutColourRow(name) {
    return document.querySelector(`.checkout-demo .colour-row[data-name="${name}"]`);
}

function getCheckoutThemeInput() {
    return document.querySelector(".checkout-demo .popup-theme");
}

function setColourInput(input, value) {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
}

export function applyCheckoutPreset(presetName) {
    const preset = checkoutPresets[presetName];
    getCheckoutThemeInput().value = preset.theme;

    for (const name of CHECKOUT_COLOUR_NAMES) {
        const row = getCheckoutColourRow(name);
        const entry = preset.colors.find((colour) => colour.name === name);
        row.querySelector("input[type=checkbox]").checked = entry !== undefined;
        setColourInput(row.querySelector("input[type=text]"), entry?.color ?? "");
    }
}

export function readCheckoutForm() {
    const colors = CHECKOUT_COLOUR_NAMES.map(getCheckoutColourRow)
        .filter((row) => row.querySelector("input[type=checkbox]").checked)
        .map((row) => ({
            name: row.dataset.name,
            color: row.querySelector("input[type=text]").value.trim(),
        }))
        .filter((entry) => entry.color !== "");

    return {
        theme: getCheckoutThemeInput().value,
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
            <input type="checkbox">
            <span>${name}</span>
            <input type="text" data-coloris>
        `;
        container.append(row);
    }
}

export function setupCheckoutThemeForm() {
    renderCheckoutColourRows();

    for (const button of document.querySelectorAll("[data-preset]")) {
        button.addEventListener("click", () => applyCheckoutPreset(button.dataset.preset));
    }
}
