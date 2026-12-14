import { readCheckoutForm, setupCheckoutThemeForm } from "./checkout-theme.js";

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
        endpoint: __CHECKOUT_ENDPOINT__,
        defaultPaymentMethod: "paypal",
        launchTimeout: 20_000,
    });

    console.log("checkoutTest", { theme, rounded, endpoint: __CHECKOUT_ENDPOINT__, colors });

    await Tebex.checkout.launch(createBasketIdent);
}

window.checkoutTest = checkoutTest;

window.launchCheckout = function launchCheckout() {
    return checkoutTest(readCheckoutForm());
}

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
        token: __ACCOUNT_ID__,
        theme: theme,
        colors: colors,
        endpoint: __PORTAL_ENDPOINT__,
    });

    Tebex.portal.launch();
}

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
