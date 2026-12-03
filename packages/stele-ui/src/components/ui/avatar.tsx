import { Show, createEffect, createSignal, splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/** The avatar size is taken from the library’s counterol scale: 28 / 36 / 44px. */
export const avatarSizeVariants = cva("relative inline-flex shrink-0", {
  variants: {
    size: {
      sm: "size-control-sm text-sm",
      md: "size-control-md text-sm",
      lg: "size-control-lg text-sm",
    },
    shape: {
      square: "rounded-md",
      circle: "rounded-full",
    },
  },
  defaultVariants: {
    size: "md",
    shape: "square",
  },
});

/** Status duplicates the text for the screenrider: colour is not the only thing that makes sense. */
const STATUS_CLASS: Record<AvatarStatus, string> = {
  online: "bg-success",
  offline: "bg-muted-foreground",
  busy: "bg-danger",
  away: "bg-warning",
};

const STATUS_LABEL: Record<AvatarStatus, string> = {
  online: "online",
  offline: "offline",
  busy: "busy",
  away: "away",
};

export type AvatarStatus = "online" | "offline" | "busy" | "away";

export type AvatarProps = ComponentProps<"span"> &
  VariantProps<typeof avatarSizeVariants> & {
    /** The address of the image is not specified. The initials are shown. */
    src?: string;
    /** Human name: Goes to `alt` And the available name of the avatar. */
    alt?: string;
    /** Initials. By default, they’re collected from `alt`. */
    fallback?: string;
    /** Status indicator in the lower right corner. */
    status?: AvatarStatus;
    class?: string;
  };

/** The initials are: “Anna Petrova“ , “AP“, “Ada Lovelace“ , “AL“. */
function initialsFrom(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0] ?? "")
    .slice(0, 2)
    .join("");
  return letters.toUpperCase();
}

/**
 * Avatar: image with folback on initials and status indicator.
 *
 * The root is responsible for the size and position of the indicator, the inner frame for the indicator
 * The image is cut in a radius. The separation needs to be a status indicator
 * I didn’t cut it `overflow-hidden`.
 */
export function Avatar(props: AvatarProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "shape",
    "src",
    "alt",
    "fallback",
    "status",
  ]);
  const [failed, setFailed] = createSignal(false);

  createEffect(() => {
    local.src;
    setFailed(false);
  });

  const showImage = () => Boolean(local.src) && !failed();
  const initials = () => local.fallback ?? initialsFrom(local.alt ?? "");

  return (
    <span
      data-slot="avatar"
      data-size={local.size ?? "md"}
      data-shape={local.shape ?? "square"}
      class={cn(avatarSizeVariants({ size: local.size, shape: local.shape }), local.class)}
      {...rest}
    >
      <span
        data-slot="avatar-frame"
        // Initials are full text, not “secondary“: even after
        // vapours darkening `muted-foreground` as at `bg-muted` ♪ it’s in ♪
        // 4.9:1 - On the verge of, and `foreground` on the same substrate
        // 9.6.:1 (light: 16.1:1). The muffled frame of the frame shall be retained,
        // only the color of the text, which should be read.
        class="flex size-full items-center justify-center overflow-hidden rounded-[inherit] border border-border bg-muted font-sans font-semibold text-foreground select-none"
      >
        <Show
          when={showImage()}
          fallback={
            // The initials (IP) mean nothing to the screenr,
            // So the node is-- `role="img"` with a name from `alt`: without this avatar
            // The contents of the AT are left blank without a picture
            // Inside `role="img"` It’s not readable for an accessible name, so
            // The visible initials and the declared name are not duplicated.
            <span
              data-slot="avatar-fallback"
              role="img"
              aria-label={local.alt ?? initials()}
            >
              {initials()}
            </span>
          }
        >
          <img
            data-slot="avatar-image"
            src={local.src}
            alt={local.alt ?? ""}
            class="size-full object-cover"
            onError={() => setFailed(true)}
          />
        </Show>
      </span>
      <Show when={local.status}>
        {(status) => (
          <span
            data-slot="avatar-status"
            data-status={status()}
            class={cn(
              "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-card",
              STATUS_CLASS[status()],
            )}
          >
            <span class="sr-only">{STATUS_LABEL[status()]}</span>
          </span>
        )}
      </Show>
    </span>
  );
}

export type AvatarGroupProps = ComponentProps<"div"> & { class?: string };
export type AvatarGroupCountProps = ComponentProps<"span"> & { class?: string };

/**
 * Group overlay: Avatars stand close together and cut through
 * The next door is a card-coloured ring.
 */
export function AvatarGroup(props: AvatarGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="avatar-group"
      class={cn(
        "group/avatar-group flex items-center -space-x-2",
        "*:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-card",
        local.class,
      )}
      {...rest}
    />
  );
}

/** The hidden group members’ counter: `+3`. */
export function AvatarGroupCount(props: AvatarGroupCountProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="avatar-group-count"
      class={cn(
        "relative inline-flex size-control-md shrink-0 items-center justify-center rounded-md",
        "group-has-data-[size=sm]/avatar-group:size-control-sm group-has-data-[size=lg]/avatar-group:size-control-lg",
        "border border-border bg-card font-sans text-sm font-semibold text-muted-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}
