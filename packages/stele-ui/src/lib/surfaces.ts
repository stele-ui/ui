/**
 * GENERAL SETTLEMENTS OF CONTROLS
 * ────────────────────────────────────────────────────────────────────────────
 * The lines of classes that must coincide with several components.
 * Live in `lib/`, not in one of the components, for two reasons:
 *
 *   1. It is not possible to duplicate them by file, but to separate them at the same time as the first revision.
 *   2. Imports from a neighbouring component would make one component “owner“
 *      It’s different style, and the barrel `src/index.ts` would re-export service
 *      The lines in the public API library.
 *
 * Only classes here are not logical, not well-being.
 */

import { cva } from "class-variance-authority";

/**
 * “Stop surface“ is a common view of all input fields.
 *
 * `input`, `textarea`, `native-select`, trigger `select` and field `combobox`
 * They must look exactly the same: one frame 1px, one hover, one trick,
 * One state of error.
 */
export const controlSurface = [
  "w-full min-w-0 rounded-md border border-input bg-card font-sans text-sm text-foreground",
  "transition-colors duration-base ease-out",
  "placeholder:text-muted-foreground",
  "hover:border-border-hover",
  "focus-visible:border-ring",
  "aria-invalid:border-destructive",
  "disabled:cursor-not-allowed disabled:opacity-50",
].join(" ");

/**
 * The surface of the pop-up list: `select` and `combobox` You have to look like
 * Same.
 */
export const popoverSurface = [
  "z-(--z-popover) max-h-72 min-w-32 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-popover",
  // The only thing that comes out of the world is transparency: the theme goes away
  // There are changes, but change in transparency leaves.
  "transition-opacity duration-base ease-out data-[expanded]:opacity-100 data-[closed]:opacity-0",
].join(" ");

/** List Line: Lighting from `data-highlighted`, Not from a trick. */
export const listItemSurface = [
  "relative flex w-full cursor-default items-center gap-2 rounded-xs px-2 py-1.5 text-sm outline-hidden select-none",
  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
].join(" ");

/**
 * menu panel: `dropdown-menu`, `context-menu` and `menubar` You have to look like
 * The same is the same menu, opened in different ways.
 *
 * Opening is only captured by transparency: close Kobalte unmounts
 * The node is immediately, so exit-images are not here by design (see para. `starting:` —
 * This is `@starting-style`, entry without JS participation).
 *
 * The height limits the free space around the anchor (`--kb-popper-content-
 * available-height` The number of people who are looking at Kobalte Popper is only one thing
 * It’s going to be running inside the panel, not going to the edge of the screen
 * value is 24rem: if the variable is not available (first frame before positioning),
 * The panel still stays within reasonable limits.
 */
export const menuContentSurface = [
  "z-(--z-popover) min-w-44 overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-popover p-1",
  "text-popover-foreground shadow-popover outline-none",
  "max-h-[var(--kb-popper-content-available-height,24rem)]",
  "transition-opacity duration-fast starting:opacity-0",
].join(" ");

/** The menu item is the basis for regular, checkbox, radio stations and replacement. */
export const menuItemSurface = [
  "relative flex cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm",
  "outline-none transition-colors duration-fast",
  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
].join(" ");

/**
 * Options for a menu item. Live here, not in one of the components: `dropdown-menu`,
 * `context-menu` and `menubar` the duty to respond to the `variant` and `inset`
 * The same thing, otherwise the same menu looks different depending on the fact that,
 * I’m not sure what they’re doing.
 *
 * `destructive` - not red background, but token `--destructive`: lighting at
 * And the guidance is taken from him with transparency, that the paragraph may be read in a bright light,
 * and in the dark. `inset` Moves the text to the location where the neighbouring paragraphs
 * tick or point (`pl-8`), is the same line in the menu
 * vertical.
 */
export const menuItemVariants = cva(menuItemSurface, {
  variants: {
    variant: {
      default: "",
      destructive:
        "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive",
    },
    inset: {
      true: "pl-8",
      false: "",
    },
  },
  defaultVariants: { variant: "default", inset: false },
});
