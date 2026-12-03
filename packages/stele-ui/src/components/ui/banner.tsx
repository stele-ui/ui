import { Show, createSignal, splitProps, type ComponentProps, type JSX } from "solid-js";
import { X } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Dark Blank - Declaration: The only element of a library that wears paint
 * Not the gray background, but the gray background `banner`So it separates itself from content and
 * read as “service lane“ rather than as part of the page.
 *
 * Setup - Transportable Flex, not Rigid Grid: in a narrow container
 * (mobile column, saidbar) action goes on the second line, not on the other line
 * It turns the text into a column each word. Therefore, the contents are given
 * `min-w-48` - that’s the threshold for transfer.
 */
export const bannerVariants = cva(
  [
    "relative flex w-full flex-wrap items-center gap-x-3 gap-y-2",
    "bg-banner px-4 py-2.5 text-sm text-banner-foreground",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        /** It’s at the top of the window when it’s rolled. */
        sticky: "sticky top-0 z-(--z-header)",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BannerProps = ComponentProps<"aside"> &
  VariantProps<typeof bannerVariants> & {
    class?: string;
    /** The area name is available. By default, “Annotation“. */
    label?: string;
    /** Icon on the left. */
    icon?: JSX.Element;
    /** Action on the right: a link or a button. */
    action?: JSX.Element;
    /** Show the close button. */
    dismissible?: boolean;
    /** The available signature of the closing button. The default is “Close the ad“. */
    closeLabel?: string;
    /** Called after closing, for example, to remember the user’s choice. */
    onDismiss?: () => void;
  };

/**
 * The announcement-smooth: release announcement, service status, advertising space.
 *
 * The contents are transmitted by slots `BannerTitle` / `BannerDescription`, so
 * The marking remains a text and accessible, not a screen shot of the banner.
 *
 * @example
 * ```tsx
 * <Banner
 *   label="Promotional space"
 *   icon={<Megaphone />}
 *   action={<Button size="sm" variant="secondary">More detailed</Button>}
 *   onDismiss={() => localStorage.setItem("banner", "hidden")}
 * >
 *   <BannerTitle>This could be your ad</BannerTitle>
 *   <BannerDescription>970 x 90 format, no tracking.</BannerDescription>
 * </Banner>
 * ```
 */
export function Banner(props: BannerProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "variant",
    "label",
    "icon",
    "action",
    "dismissible",
    "closeLabel",
    "onDismiss",
    "children",
  ]);

  const [visible, setVisible] = createSignal(true);

  const dismiss = () => {
    setVisible(false);
    local.onDismiss?.();
  };

  return (
    <Show when={visible()}>
      <aside
        data-slot="banner"
        data-variant={local.variant ?? "default"}
        role="complementary"
        aria-label={local.label ?? "Announcement"}
        class={cn(bannerVariants({ variant: local.variant }), local.class)}
        {...rest}
      >
        <Show when={local.icon}>
          {/* The icon holds the first line of the title:
              She was placed next to the explanation, not the title. */}
          <span data-slot="banner-icon" aria-hidden="true" class="mt-0.5 shrink-0 self-start [&_svg]:size-4">
            {local.icon}
          </span>
        </Show>

        <div data-slot="banner-content" class="min-w-48 flex-1">
          {local.children}
        </div>

        <Show when={local.action}>
          <div data-slot="banner-action" class="ms-auto shrink-0">
            {local.action}
          </div>
        </Show>

        <Show when={local.dismissible ?? true}>
          <button
            type="button"
            data-slot="banner-close"
            aria-label={local.closeLabel ?? "Close the announcement"}
            onClick={dismiss}
            class={cn(
              "inline-flex size-control-sm shrink-0 items-center justify-center rounded-xs",
              "border border-transparent text-banner-foreground opacity-70",
              "transition-opacity duration-fast ease-out",
              "hover:opacity-100 active:opacity-100",
              // The focus ring of the core layer is dark and can’t be seen on the dark cape,
              // So all it does here is repaint its color: thickness and style
              // still gives you the base layer.
              "focus-visible:outline-banner-foreground",
              "[&_svg]:size-4",
            )}
          >
            <X aria-hidden="true" />
          </button>
        </Show>
      </aside>
    </Show>
  );
}

export type BannerTitleProps = ComponentProps<"p">;

/** The title of the ad is one fat line. `m-0`: Part is `<p>`, and without throwing it away, it’s shifting the printing of the host page. */
export function BannerTitle(props: BannerTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p
      data-slot="banner-title"
      class={cn("m-0 text-sm font-bold tracking-[0.02em]", local.class)}
      {...rest}
    />
  );
}

export type BannerDescriptionProps = ComponentProps<"p">;

/** Description under heading: muffled with current `banner-muted`, not transparency. */
export function BannerDescription(props: BannerDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p
      data-slot="banner-description"
      class={cn("m-0 mt-0.5 text-sm text-banner-muted", local.class)}
      {...rest}
    />
  );
}
