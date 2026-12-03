import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useMessage, type MessageRole } from "./message";

/**
 * The surface of the bubble. The tail does not draw: the library is rectangular, the role of the line
 * is read by the gray step and the position in the tape, not the form of the cloud.
 */
export const bubbleVariants = cva(
  [
    "flex w-fit max-w-full min-w-0 flex-col gap-1.5 rounded-md px-3 py-2 text-sm",
    // Long words, references and code shall not stretch tape horizontally:
    // `wrap-anywhere` And the unbreakable lines are like hash or UrL.
    "wrap-anywhere [&_pre]:overflow-x-auto",
  ].join(" "),
  {
    variants: {
      variant: {
        /** Model response: a card with a hairline border. */
        outline: "border border-border bg-card text-card-foreground",
        /** User’s recitation: a cap-teg. */
        filled: "border border-transparent bg-tag text-tag-foreground",
        /** Service box: no background, muffled text. */
        ghost: "border border-transparent bg-transparent text-muted-foreground",
      },
    },
    defaultVariants: { variant: "outline" },
  },
);

export type BubbleVariant = "outline" | "filled" | "ghost";

/** The message function sets the default bubble surface. */
const ROLE_VARIANT: Record<MessageRole, BubbleVariant> = {
  user: "filled",
  assistant: "outline",
  system: "ghost",
};

export type BubbleProps = ComponentProps<"div"> &
  VariantProps<typeof bubbleVariants> & { class?: string };

/**
 * The bulge of the line inside `Message`.. Out of the message takes the option `outline`.
 *
 * @example
 * ```tsx
 * <Bubble variant="filled">Get the quarter report</Bubble>
 * ```
 */
export function Bubble(props: BubbleProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);
  const message = useMessage();
  const variant = () => local.variant ?? ROLE_VARIANT[message.role()];

  return (
    <div
      data-slot="bubble"
      data-variant={variant()}
      class={cn(bubbleVariants({ variant: variant() }), local.class)}
      {...rest}
    />
  );
}

export type BubbleContentProps = ComponentProps<"div">;

/**
 * Textal part of the bubble: Saves the translation of the lines, breaks long words.
 *
 * It’s not just the prose inside: `pre` gets his substrate and roll,
 * Lower-line `code` - A single-brained font, a link, a underlined one
 * Models are read without becoming a set of identical paragraphs.
 */
export function BubbleContent(props: BubbleContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="bubble-content"
      class={cn(
        // Text flow, not flex: lowercase `code` and the reference remains inside
        // In flex, each of them would be a separate block, and a point in
        // The end of the sentence would go to her line.
        "min-w-0 whitespace-pre-wrap",
        // The code block is the only child in the world who needs to be removed,
        // And a surface with a spin-off.
        "[&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-xs [&_pre]:border [&_pre]:border-border [&_pre]:bg-surface [&_pre]:p-2",
        "[&_code]:font-mono",
        "[&_a]:underline [&_a]:decoration-muted-foreground [&_a]:underline-offset-[3px] [&_a:hover]:decoration-foreground",
        // Lists and paragraphs: Markdown response comes with a ready markup and no
        // The paragraphs were lost and the paragraphs were stuck together.
        "[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-4 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-4",
        "[&_li]:my-0.5 [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type BubbleAttachmentsProps = ComponentProps<"div">;

/** The shelf of investments inside the bubble: `Attachment`. */
export function BubbleAttachments(props: BubbleAttachmentsProps) {
  const [local, rest] = splitProps(props, ["class", "aria-label"]);
  return (
    <div
      data-slot="bubble-attachments"
      role="group"
      aria-label={local["aria-label"] ?? "Investments"}
      class={cn("flex flex-wrap gap-2", local.class)}
      {...rest}
    />
  );
}

export type BubbleReactionsProps = ComponentProps<"div">;

/** A reaction shelf under the text of a bubble. */
export function BubbleReactions(props: BubbleReactionsProps) {
  const [local, rest] = splitProps(props, ["class", "aria-label"]);
  return (
    <div
      data-slot="bubble-reactions"
      role="group"
      aria-label={local["aria-label"] ?? "Reactions"}
      class={cn("flex flex-wrap items-center gap-1", local.class)}
      {...rest}
    />
  );
}

export type BubbleReactionProps = Omit<ComponentProps<"button">, "aria-label"> & {
  /** Emoji or a reaction icon. */
  icon: JSX.Element;
  /** How many times have they responded? */
  count?: number;
  /** The available name: Emodie does not read the screenr. */
  "aria-label": string;
  /** Whether the current user has chosen the reaction. */
  pressed?: boolean;
};

/** Response button: emosis and counter. Status is given via `aria-pressed`. */
export function BubbleReaction(props: BubbleReactionProps) {
  const [local, rest] = splitProps(props, ["class", "icon", "count", "aria-label", "pressed"]);
  return (
    <button
      data-slot="bubble-reaction"
      type="button"
      aria-label={local["aria-label"]}
      aria-pressed={local.pressed ?? false}
      class={cn(
        "inline-flex h-control-sm items-center gap-1 rounded-xs border border-border bg-card px-1.5 text-sm",
        "transition-colors duration-fast ease-out hover:border-border-hover hover:bg-tag",
        "aria-pressed:border-border-hover aria-pressed:bg-tag",
        local.class,
      )}
      {...rest}
    >
      <span aria-hidden="true" class="[&_svg]:size-4">
        {local.icon}
      </span>
      <Show when={local.count !== undefined}>
        <span class="mono text-muted-foreground">{local.count}</span>
      </Show>
    </button>
  );
}
