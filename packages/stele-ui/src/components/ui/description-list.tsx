import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cn } from "../../lib/cn";

export type DescriptionListProps = ComponentProps<"dl"> & { class?: string };

/**
 * Description list: termin . . value pairs per `<dl>`.
 *
 * On the desktop, the term and meaning are in two columns, on a mobile
 * The lines are split into one line, and the lines are separated by a hailine border.
 *
 * `<div>` Inside `<dl>` - Vale markings (HTML 5.2+) so each pair
 * lives in his line-click and doesn’t have to be picked up by a pick-up
 * `[&>dt]`.
 */
export function DescriptionList(props: DescriptionListProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <dl
      data-slot="description-list"
      class={cn("w-full border-t border-border", local.class)}
      {...rest}
    />
  );
}

export type DescriptionItemProps = Omit<ComponentProps<"div">, "children"> & {
  /** The term is on the left on the desktope, on the top of the cell phone. */
  term: JSX.Element;
  /** The value of the pair. */
  children?: JSX.Element;
  class?: string;
};

/** List line: term and meaning separated by hailine. */
export function DescriptionItem(props: DescriptionItemProps) {
  const [local, rest] = splitProps(props, ["class", "term", "children"]);

  return (
    <div
      data-slot="description-item"
      class={cn(
        "grid gap-1 border-b border-border py-3",
        "md:grid-cols-[minmax(0,12rem)_1fr] md:items-baseline md:gap-6",
        local.class,
      )}
      {...rest}
    >
      <dt data-slot="description-term" class="text-sm text-muted-foreground">
        {local.term}
      </dt>
      <dd data-slot="description-details" class="text-sm text-foreground">
        <Show when={local.children} fallback={<span class="text-muted-foreground">—</span>}>
          {local.children}
        </Show>
      </dd>
    </div>
  );
}

export type DescriptionTermProps = ComponentProps<"dt"> & { class?: string };

/** The term for manual line assembly when `DescriptionItem` I’m not sure. */
export function DescriptionTerm(props: DescriptionTermProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <dt
      data-slot="description-term"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type DescriptionDetailsProps = ComponentProps<"dd"> & { class?: string };

/** Meaning for manual line assembly. */
export function DescriptionDetails(props: DescriptionDetailsProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <dd
      data-slot="description-details"
      class={cn("text-sm text-foreground", local.class)}
      {...rest}
    />
  );
}
