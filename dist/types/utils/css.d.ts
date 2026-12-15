/// <reference path="../../../src/types/zoid.d.ts" />
import type { ZoidDimensions } from "zoid";
/**
 * CSS dimension, measured in pixels or percentages
 */
export type CssDimension = number | `${number}px` | `${number}%`;
/**
 * Converts a width and height into the whole-number px or % strings that zoid accepts, throwing if either is invalid.
 * @internal
 */
export declare const toZoidDimensions: (width: CssDimension, height: CssDimension) => ZoidDimensions;
/**
 * @internal
 */
export declare const nextFrame: () => Promise<void>;
/**
 * @internal
 */
export declare const transitionEnd: (el: Element) => Promise<void>;
