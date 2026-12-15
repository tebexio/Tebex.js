import { describe, test, expect, beforeEach, afterEach } from "vitest";

import indexHtml from "../../example/index.html?raw";
// @ts-ignore - plain JS module from the example site
import { readCheckoutForm, setupCheckoutThemeForm } from "../../example/checkout-theme.js";

function mountCheckoutDemo() {
    const page = new DOMParser().parseFromString(indexHtml, "text/html");
    document.body.append(page.querySelector(".checkout-demo"));
    setupCheckoutThemeForm();
}

function clickButton(label: string) {
    const button = Array.from(document.querySelectorAll<HTMLButtonElement>(".checkout-demo button"))
        .find((el) => el.textContent.trim() === label);
    button.click();
}

function fillColour(name: string, value: string) {
    const row = document.querySelector(`.checkout-demo .colour-row[data-name="${ name }"]`);
    row.querySelector<HTMLInputElement>("input[type=text]").value = value;
}

function pressedButtonLabels() {
    return Array.from(document.querySelectorAll(".checkout-demo [aria-pressed=true]"))
        .map((el) => el.textContent.trim());
}

function visibleColourNames() {
    return Array.from(document.querySelectorAll<HTMLElement>(".checkout-demo .colour-row"))
        .filter((row) => row.checkVisibility())
        .map((row) => row.dataset.name);
}

describe("Example checkout theme form", () => {

    beforeEach(mountCheckoutDemo);

    afterEach(() => {
        document.body.innerHTML = "";
    });

    test("Selects Dark and Sharp by default and sends no colours", () => {
        expect(readCheckoutForm()).toEqual({ theme: "dark", rounded: "sharp", colors: [] });
    });

    test("Clicking a mode marks only that mode as selected", () => {
        clickButton("Light");

        expect(pressedButtonLabels()).toEqual(["Light", "Sharp"]);
        expect(readCheckoutForm().theme).toBe("light");
    });

    test("Clicking a corner style marks only that style as selected and sends it", () => {
        clickButton("Round");

        expect(pressedButtonLabels()).toEqual(["Dark", "Round"]);
        expect(readCheckoutForm().rounded).toBe("round");
    });

    test.each(["Dark", "Light", "Custom"])("Shows the corner style buttons in %s mode", (mode) => {
        clickButton(mode);

        const visibleLabels = Array.from(document.querySelectorAll<HTMLElement>(".checkout-demo [data-rounded]"))
            .filter((button) => button.checkVisibility())
            .map((button) => button.textContent.trim());
        expect(visibleLabels).toEqual(["Sharp", "Soft", "Round"]);
    });

    test("Shows only primary and secondary colour inputs, without checkboxes", () => {
        expect(visibleColourNames()).toEqual(["primary", "secondary"]);
        expect(document.querySelector(".checkout-demo .colour-row input[type=checkbox]")).toBeNull();
    });

    test("Sends only the filled-in colours", () => {
        fillColour("secondary", " #22D3EE ");

        expect(readCheckoutForm().colors).toEqual([{ name: "secondary", color: "#22D3EE" }]);
    });

    test("Custom shows the extra colour inputs below primary and secondary", () => {
        clickButton("Custom");

        expect(visibleColourNames()).toEqual([
            "primary", "secondary", "background", "surface", "surface-variant", "fields", "field-border",
        ]);
    });

    test("Custom sends the default theme with every filled-in colour", () => {
        clickButton("Custom");
        fillColour("primary", "#8B5CF6");
        fillColour("surface", "#15151F");

        expect(readCheckoutForm()).toEqual({
            theme: "default",
            rounded: "sharp",
            colors: [
                { name: "primary", color: "#8B5CF6" },
                { name: "surface", color: "#15151F" },
            ],
        });
    });

    test("Switching back from Custom hides the extras and stops sending them, keeping their values", () => {
        clickButton("Custom");
        fillColour("background", "#0B0B12");
        clickButton("Light");

        expect(visibleColourNames()).toEqual(["primary", "secondary"]);
        expect(readCheckoutForm().colors).toEqual([]);

        clickButton("Custom");
        expect(readCheckoutForm().colors).toEqual([{ name: "background", color: "#0B0B12" }]);
    });

    test("Never offers the status colours", () => {
        clickButton("Custom");
        const names = Array.from(document.querySelectorAll<HTMLElement>(".checkout-demo .colour-row"))
            .map((row) => row.dataset.name);

        for (const status of ["success", "warning", "error", "green", "red"])
            expect(names).not.toContain(status);
    });

    test("Has no preset buttons or theme select", () => {
        expect(document.querySelector(".checkout-demo [data-preset]")).toBeNull();
        expect(document.querySelector(".checkout-demo select")).toBeNull();
    });
});
