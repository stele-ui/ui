import { createUniqueId, Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * A smashing piece of the page. `scroll-mt-header` He compensates for stikky-shoe
 * 56px: When crossing the anchor, the headline does not go under it.
 */
export const sectionVariants = cva("scroll-mt-header", {
  variants: {
    spacing: {
      none: "py-0",
      sm: "py-6",
      md: "py-10",
      lg: "py-16",
    },
  },
  defaultVariants: {
    spacing: "md",
  },
});

export type SectionProps = ComponentProps<"section"> &
  VariantProps<typeof sectionVariants> & {
    /** The block’s heading. If it’s not given, the hat doesn’t get ahold of it, the kids go as they are. */
    title?: string;
    /** Description under the heading. */
    description?: string;
    /** Actions to the right of the heading (button, link, switch). */
    actions?: JSX.Element;
  };

/**
 * Page section: vertical retreats, anchor and an option hat.
 *
 * @example
 * ```tsx
 * <Section id="api" title="API" description="Component props">
 *   <PropsTable />
 * </Section>
 * ```
 */
export function Section(props: SectionProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "spacing",
    "title",
    "description",
    "actions",
    "children",
  ]);

  // The section with the title becomes a screenrider reference: connect it to
  // Your own `h2` through `aria-labelledby`, or else `<section>` in wood
  // The accessibility is unnamed and not cross section by section.
  const titleId = createUniqueId();

  return (
    <section
      data-slot="section"
      aria-labelledby={local.title ? titleId : undefined}
      class={cn(sectionVariants({ spacing: local.spacing }), local.class)}
      {...rest}
    >
      <Show when={local.title || local.description || local.actions}>
        <SectionHeader
          title={local.title}
          description={local.description}
          actions={local.actions}
          titleId={titleId}
        />
      </Show>
      {local.children}
    </section>
  );
}

export type SectionHeaderProps = ComponentProps<"div"> & {
  title?: string;
  description?: string;
  actions?: JSX.Element;
  /** Id Heading — It `Section` refers to the hat from `aria-labelledby`. */
  titleId?: string;
};

/** Section hat: title and description on the left, action on the right. */
export function SectionHeader(props: SectionHeaderProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "title",
    "description",
    "actions",
    "titleId",
    "children",
  ]);

  return (
    <div
      data-slot="section-header"
      class={cn(
        "mb-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between md:gap-4",
        local.class,
      )}
      {...rest}
    >
      <div data-slot="section-heading" class="flex min-w-0 flex-col gap-1">
        <Show when={local.title}>
          <SectionTitle id={local.titleId}>{local.title}</SectionTitle>
        </Show>
        <Show when={local.description}>
          <SectionDescription>{local.description}</SectionDescription>
        </Show>
        {local.children}
      </div>
      <Show when={local.actions}>
        <div data-slot="section-actions" class="flex shrink-0 flex-wrap items-center gap-2">
          {local.actions}
        </div>
      </Show>
    </div>
  );
}

export type SectionTitleProps = ComponentProps<"h2">;

/** Section heading — `h2` 20px: step below `h1` Pages, but above text. */
export function SectionTitle(props: SectionTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <h2
      data-slot="section-title"
      class={cn(
        "text-balance wrap-break-word text-xl font-bold tracking-[-0.01em] text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type SectionDescriptionProps = ComponentProps<"p">;

/** The muffled section description. */
export function SectionDescription(props: SectionDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <p
      data-slot="section-description"
      class={cn("max-w-[70ch] wrap-break-word text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
