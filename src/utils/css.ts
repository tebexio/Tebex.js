import type { ZoidDimensions } from "zoid";
import { assert } from "./err";
import { isString } from "./is";

/**
 * CSS dimension, measured in pixels or percentages
 */
export type CssDimension = number | `${ number }px` | `${ number }%`;

/**
 * Converts a width and height into the whole-number px or % strings that zoid accepts, throwing if either is invalid.
 * @internal
 */
export const toZoidDimensions = (width: CssDimension, height: CssDimension): ZoidDimensions => {
    const dimensions = { width: toCssString(width), height: toCssString(height) };
    assert(isZoidDimension(dimensions.width), `invalid width "${ width }" - must be a whole number, or a px or % string`);
    assert(isZoidDimension(dimensions.height), `invalid height "${ height }" - must be a whole number, or a px or % string`);
    return dimensions;
};

const toCssString = (value: CssDimension) => isString(value) ? value : `${ value }px`;

const isZoidDimension = (value: string) => /^[0-9]+(px|%)$/.test(value);

/**
 * @internal
 */
export const nextFrame = async () => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
});

/**
 * @internal
 */
export const transitionEnd = async (el: Element) => new Promise<void>((resolve) => {
    const style = getComputedStyle(el);

    if (!style.transition)
        resolve();

    if (parseFloat(style.transitionDuration) === 0)
        resolve();

    const done = () => {
        el.removeEventListener("transitionend", done);
        el.removeEventListener("transitioncancel", done);
        resolve();
    };
    
    el.addEventListener("transitionend", done);
    el.addEventListener("transitioncancel", done);
});