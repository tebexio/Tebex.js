/// <reference path="../../src/types/zoid.d.ts" />
import { type ZoidComponent, type ZoidComponentInstance, type ZoidDimensions } from "zoid";
import { type Unsubscribe } from "nanoevents";
import { type TebexColorConfig, type TebexColorDefinition, type TebexTheme, type TebexRounded } from "./common";
import { Lightbox } from "./components/lightbox";
import { type CssDimension, type Implements } from "./utils";
export declare const THEME_NAMES: readonly ["auto", "default", "light", "dark"];
export declare const COLOR_NAMES: readonly ["primary", "secondary", "background", "surface", "surface-variant", "success", "warning", "error", "green", "red", "fields", "field-border"];
export declare const EVENT_NAMES: readonly ["open", "close", "payment:complete", "payment:error"];
/**
 * Configuration options for `Tebex.checkout.init()`.
 */
export type CheckoutOptions = {
    /**
     * The checkout request ident received from either the Headless or Checkout APIs.
     */
    ident?: string;
    /**
     * The default language to use, defined as an ISO locale code - e.g. `"en_US"` for American English, "de_DE" for German, etc.
     * @default `navigator.language`
     */
    locale?: string;
    /**
     * Tebex checkout panel color theme.
     * @default "light"
     */
    theme?: TebexTheme;
    /**
     * Corner rounding of the Tebex checkout panel UI.
     * @default undefined
     */
    rounded?: TebexRounded;
    /**
     * Tebex checkout panel UI brand colors.
     * @default []
     */
    colors?: TebexColorConfig;
    /**
     * Whether to close the Tebex.js popup when the user clicks outside of the modal.
     * @default false
     */
    closeOnClickOutside?: boolean;
    /**
     * Whether to close the Tebex.js popup when the user presses the Escape key.
     * @default false
     */
    closeOnEsc?: boolean;
    /**
     * Whether to automatically close the Tebex.js popup as soon as the payment is completed; `payment:complete` and `close` events will still be emitted.
     * @default false
     */
    closeOnPaymentComplete?: boolean;
    /**
     * Select a payment method to highlight on the checkout by passing its ident.
     * @default undefined
     */
    defaultPaymentMethod?: string;
    /**
     * Whether to still display a popup on mobile or not. If `false` or undefined, then calling `launch()` will open a new window on mobile devices.
     * @default false
     */
    popupOnMobile?: boolean;
    /**
     * API endpoint to use. Do not change this unless otherwise guided to do so.
     * @default ""
     * @internal
     */
    endpoint?: string;
    /**
     * The timeout in milliseconds for the launch callback.
     * @default 10_000
     */
    launchTimeout?: number;
};
/**
 * Checkout event type. You can subscribe to checkout events with `Tebex.checkout.on()`.
 */
export type CheckoutEvent = typeof EVENT_NAMES[number];
/**
 * Maps a {@link CheckoutEvent} to its event callback type.
 */
export type CheckoutEventMap = Implements<Record<CheckoutEvent, Function>, {
    "open": () => void;
    "close": () => void;
    "payment:complete": (e: Event) => void;
    "payment:error": (e: Event) => void;
}>;
/**
 * Props passed through Zoid component.
 * @internal
 */
export type CheckoutZoidProps = {
    locale: string;
    colors: TebexColorConfig;
    closeOnClickOutside: boolean;
    closeOnEsc: boolean;
    closeOnPaymentComplete: boolean;
    defaultPaymentMethod?: string;
    theme: TebexTheme;
    rounded?: TebexRounded;
    onOpenWindow: (url: string) => void;
    onClosePopup: () => Promise<void>;
    onPaymentComplete: (e: any) => void;
    onPaymentError: (e: any) => void;
    isApplePayAvailable: boolean;
    isEmbedded: boolean;
    referrer: string;
    origin: string;
    path: string;
    params: string;
    version: string;
    dimensions: ZoidDimensions;
};
/**
 * Tebex checkout instance.
 */
export default class Checkout {
    #private;
    ident?: string;
    locale: string;
    theme: TebexTheme;
    rounded?: TebexRounded;
    colors: TebexColorDefinition[];
    closeOnClickOutside: boolean;
    closeOnEsc: boolean;
    closeOnPaymentComplete: boolean;
    defaultPaymentMethod?: string;
    popupOnMobile: boolean;
    endpoint: string;
    isOpen: boolean;
    emitter: import("nanoevents").Emitter<{
        open: () => void;
        close: () => void;
        "payment:complete": (e: Event) => void;
        "payment:error": (e: Event) => void;
    }>;
    lightbox: Lightbox;
    launchTimeout: number;
    componentFactory: ZoidComponent<CheckoutZoidProps>;
    zoid: ZoidComponentInstance;
    /**
     * Configure the Tebex checkout settings.
     */
    init(options: CheckoutOptions): void;
    /**
     * Subscribe to Tebex checkout events, such as when the embed is closed or when a payment is completed.
     * NOTE: None of these events should not be used to confirm actual receipt of payment - you should use Webhooks for that.
     */
    on<T extends CheckoutEvent>(event: T, callback: CheckoutEventMap[T]): Unsubscribe;
    /**
     * Launch the Tebex checkout panel.
     * On desktop, the panel will launch in a "lightbox" mode that covers the screen. On mobile, it will be opened as a new page.
     * @param callback An optional async callback invoked before the checkout iframe is created. Use this to perform async work (e.g. fetching a basket) while the loading spinner is visible.
     */
    launch(callback?: () => Promise<string>): Promise<void>;
    /**
     * Close the Tebex checkout panel.
     */
    close(): Promise<void>;
    /**
     * Close and destroy the element immediately, without waiting for CSS transitions.
     */
    destroy(): void;
    /**
     * Render the Tebex checkout panel immediately, into a specified HTML element.
     * If `popupOnMobile` is true, then on mobile devices the checkout will be immediately opened as a new page instead.
     */
    render(element: HTMLElement, width: CssDimension, height: CssDimension, popupOnMobile?: boolean): Promise<void>;
    /**
     * Await internal Zoid render tests - primarily exposed for tests.
     * @internal
     */
    renderFinished(): Promise<void>;
}
