// Checkout colour and theme testing harness, usable from the page or the console via checkoutTest()

const COLOUR_NAMES = [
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

const EMBED_WIDTH = "800px";
const EMBED_HEIGHT = "760px";

const STORAGE_KEYS = {
    endpoint: "checkoutTesting.endpoint",
    ident: "checkoutTesting.ident",
};

window.checkoutPresets = {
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

const readStorage = (key) => {
    try {
        return localStorage.getItem(key) ?? "";
    } catch {
        return "";
    }
};

const writeStorage = (key, value) => {
    try {
        localStorage.setItem(key, value);
    } catch {}
};

const resolveColours = (colors) => {
    if (typeof colors !== "string") return colors ?? [];

    const preset = window.checkoutPresets[colors];
    if (preset === undefined) throw new Error(`Unknown preset "${colors}"`);

    return preset.colors;
};

const resolveIdent = async (ident) => {
    if (ident) return ident;

    const response = await fetch("/token");
    const data = await response.json();
    return data.ident;
};

/**
 * Launch the checkout with the given theme and colours.
 * colors: a preset name from checkoutPresets, or an array of { name, color }
 * mode: "lightbox" (launch(), which opens a tab instead below 800x760) or "embed" (render() into the page)
 */
window.checkoutTest = async ({
    theme = "default",
    colors = [],
    mode = "lightbox",
    ident,
    endpoint = readStorage(STORAGE_KEYS.endpoint) || "https://pay.dev.tebex.io",
} = {}) => {
    Tebex.checkout.destroy();
    const embedContainer = document.getElementById("embed-container");
    embedContainer.replaceChildren();

    const resolvedColours = resolveColours(colors);
    const resolvedIdent = await resolveIdent(ident);

    Tebex.checkout.init({
        ident: resolvedIdent,
        theme,
        colors: resolvedColours,
        endpoint,
    });

    console.log("checkoutTest", { mode, theme, endpoint, ident: resolvedIdent, colors: resolvedColours });

    if (mode === "embed") {
        await Tebex.checkout.render(embedContainer, EMBED_WIDTH, EMBED_HEIGHT);
        return;
    }

    await Tebex.checkout.launch();
};

const getColourRow = (name) => document.querySelector(`.colour-row[data-name="${name}"]`);

const setColourInput = (input, value) => {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
};

const applyPresetToForm = (presetName) => {
    const preset = window.checkoutPresets[presetName];
    document.getElementById("theme").value = preset.theme;

    for (const name of COLOUR_NAMES) {
        const row = getColourRow(name);
        const entry = preset.colors.find((colour) => colour.name === name);
        row.querySelector("input[type=checkbox]").checked = entry !== undefined;
        setColourInput(row.querySelector("input[type=text]"), entry?.color ?? "");
    }
};

const readForm = () => {
    const colors = COLOUR_NAMES.map((name) => getColourRow(name))
        .filter((row) => row.querySelector("input[type=checkbox]").checked)
        .map((row) => ({
            name: row.dataset.name,
            color: row.querySelector("input[type=text]").value.trim(),
        }))
        .filter((entry) => entry.color !== "");

    const ident = document.getElementById("ident").value.trim();
    const endpoint = document.getElementById("endpoint").value.trim();
    writeStorage(STORAGE_KEYS.ident, ident);
    writeStorage(STORAGE_KEYS.endpoint, endpoint);

    return {
        theme: document.getElementById("theme").value,
        colors,
        ident: ident || undefined,
        endpoint: endpoint || undefined,
    };
};

const renderColourRows = () => {
    const container = document.getElementById("colour-rows");

    for (const name of COLOUR_NAMES) {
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
};

addEventListener("load", () => {
    renderColourRows();

    Coloris({ el: "[data-coloris]", alpha: false, format: "auto" });

    document.getElementById("ident").value = readStorage(STORAGE_KEYS.ident);
    document.getElementById("endpoint").value =
        readStorage(STORAGE_KEYS.endpoint) || "https://pay.dev.tebex.io";

    for (const button of document.querySelectorAll("[data-preset]")) {
        button.addEventListener("click", () => applyPresetToForm(button.dataset.preset));
    }

    for (const button of document.querySelectorAll("[data-mode]")) {
        button.addEventListener("click", () =>
            window.checkoutTest({ ...readForm(), mode: button.dataset.mode })
        );
    }

    applyPresetToForm("midnight");
});
