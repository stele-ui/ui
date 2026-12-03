import {
  createContext,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
} from "solid-js";
import { cn } from "../../lib/cn";
import { Button, type ButtonProps } from "./button";

/** Who is the author of the message: user, model or system. */
export type MessageRole = "user" | "assistant" | "system";

/** Where the message is held, to the left edge of the tape or to the right. */
export type MessageAlign = "start" | "end";

type MessageContextValue = {
  role: Accessor<MessageRole>;
  align: Accessor<MessageAlign>;
};

/**
 * Context of the communication(`MessageContent`, `Bubble`) Read it so that
 * do not duplicate missing `role` in each line of markings.
 */
const MessageContext = createContext<MessageContextValue>();

/**
 * Role and equalisation of the current message `Message` It’s supposed to be
 * The model’s response, which is pressed to the left, is that the parts work separately.
 */
export function useMessage(): MessageContextValue {
  return (
    useContext(MessageContext) ?? {
      role: () => "assistant" as const,
      align: () => "start" as const,
    }
  );
}

const ROLE_LABELS: Record<MessageRole, string> = {
  user: "User message",
  assistant: "Assistant’s message",
  system: "System message",
};

export type MessageProps = Omit<ComponentProps<"article">, "role"> & {
  /** Messagewriter: Sets the leveling, bubble surface and signature for the screenr. */
  role?: MessageRole;
  /** Redefinition of equalization: `start` - to the left, `end` - Right. */
  align?: MessageAlign;
};

/**
 * Dialogue message: Line with avatar and column of contents.
 *
 * The role is not drawn by the color-occent; it is expressed by the gray step
 * (user — `bg-tag`, - Yes, assistant `bg-card` with the hairline border)
 * plus the signature in the message hat.
 *
 * @example
 * ```tsx
 * <Message role="user">
 *   <MessageAvatar>R</MessageAvatar>
 *   <MessageContent>
 *     <MessageHeader><MessageAuthor>You</MessageAuthor><MessageTime>12:04</MessageTime></MessageHeader>
 *     <Bubble>How does Solid work?</Bubble>
 *   </MessageContent>
 * </Message>
 * ```
 */
export function Message(props: MessageProps) {
  const [local, rest] = splitProps(props, ["class", "role", "align", "children"]);

  const role = () => local.role ?? "assistant";
  const align = (): MessageAlign => local.align ?? (role() === "user" ? "end" : "start");

  return (
    <article
      data-slot="message"
      data-role={role()}
      aria-label={ROLE_LABELS[role()]}
      class={cn(
        "group/message flex w-full gap-3",
        align() === "end" ? "flex-row-reverse" : "flex-row",
        local.class,
      )}
      {...rest}
    >
      <MessageContext.Provider value={{ role, align }}>{local.children}</MessageContext.Provider>
    </article>
  );
}

export type MessageAvatarProps = ComponentProps<"div">;

/**
 * Avatar Slot: square 32px with a hairline border
 * screenrider - author calls the message hat; redefined `aria-hidden`.
 */
export function MessageAvatar(props: MessageAvatarProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="message-avatar"
      aria-hidden="true"
      class={cn(
        "grid size-8 shrink-0 place-items-center rounded-md border border-border bg-card font-mono text-sm text-muted-foreground select-none",
        local.class,
      )}
      {...rest}
    />
  );
}

export type MessageContentProps = ComponentProps<"div">;

/**
 * Column of contents: cap, bubble, action. The width is limited to 75ch -
 * The long line of the answer remains read.
 */
export function MessageContent(props: MessageContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  const message = useMessage();
  return (
    <div
      data-slot="message-content"
      class={cn(
        "flex min-w-0 max-w-[75ch] flex-1 flex-col gap-1.5",
        message.align() === "end" ? "items-end" : "items-start",
        local.class,
      )}
      {...rest}
    />
  );
}

export type MessageHeaderProps = ComponentProps<"div">;

/** The author &apos; s name, time, office tags. */
export function MessageHeader(props: MessageHeaderProps) {
  const [local, rest] = splitProps(props, ["class"]);
  const message = useMessage();
  return (
    <div
      data-slot="message-header"
      class={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-0.5",
        message.align() === "end" && "justify-end",
        local.class,
      )}
      {...rest}
    />
  );
}

export type MessageAuthorProps = ComponentProps<"span">;

/** The author’s name. */
export function MessageAuthor(props: MessageAuthorProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <span
      data-slot="message-author"
      class={cn("text-sm font-bold tracking-[0.02em]", local.class)}
      {...rest}
    />
  );
}

export type MessageTimeProps = ComponentProps<"time">;

/** Time of dispatch: mono-wide numbers, muffled colour. */
export function MessageTime(props: MessageTimeProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <time
      data-slot="message-time"
      class={cn("mono text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type MessageActionsProps = ComponentProps<"div">;

/**
 * The message board. On a wide screen, it appears on the hover and
 * on the focus inside -- the keyboard user sees it always when she’s
 * He needs to.
 *
 * The panel is always high(`h-7`), a) at `md+` Only transparency is hidden:
 * So when you’re pointing the clavicle, the message doesn’t grow on 28px and the tape below it
 * The panel is always visible on the narrow screen, no, no.
 */
export function MessageActions(props: MessageActionsProps) {
  const [local, rest] = splitProps(props, ["class", "aria-label"]);
  return (
    <div
      data-slot="message-actions"
      role="group"
      aria-label={local["aria-label"] ?? "Actions with communication"}
      class={cn(
        "flex h-7 items-center gap-0.5",
        "transition-opacity duration-fast ease-out",
        "md:opacity-0 md:group-hover/message:opacity-100 md:focus-within:opacity-100",
        local.class,
      )}
      {...rest}
    />
  );
}

export type MessageActionProps = Omit<ButtonProps, "aria-label" | "size" | "variant"> & {
  /** Action name available: “Copie“, “Return“, “Good answer“. */
  "aria-label": string;
  /** Switch condition: evaluation, fixation, subscription. */
  pressed?: boolean;
};

/** Action button: copy, repeat, evaluate. Iconka is mandatory, text is not. */
export function MessageAction(props: MessageActionProps) {
  const [local, rest] = splitProps(props, ["class", "pressed", "aria-label"]);
  return (
    <Button
      data-slot="message-action"
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={local["aria-label"]}
      aria-pressed={local.pressed}
      class={cn("aria-pressed:bg-tag aria-pressed:text-foreground", local.class)}
      {...rest}
    />
  );
}
