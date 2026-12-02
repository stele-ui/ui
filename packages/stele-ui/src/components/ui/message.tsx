import {
  createContext,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
} from "solid-js";
import { cn } from "../../lib/cn";
import { Button, type ButtonProps } from "./button";

/** Кто автор сообщения: пользователь, модель или система. */
export type MessageRole = "user" | "assistant" | "system";

/** Куда прижато сообщение: к левому краю ленты или к правому. */
export type MessageAlign = "start" | "end";

type MessageContextValue = {
  role: Accessor<MessageRole>;
  align: Accessor<MessageAlign>;
};

/**
 * Контекст сообщения. Части (`MessageContent`, `Bubble`) читают его, чтобы
 * не дублировать проп `role` в каждой строке разметки.
 */
const MessageContext = createContext<MessageContextValue>();

/**
 * Роль и выравнивание текущего сообщения. Вне `Message` считается, что это
 * ответ модели, прижатый влево, — так части работают и по отдельности.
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
  user: "Сообщение пользователя",
  assistant: "Сообщение ассистента",
  system: "Системное сообщение",
};

export type MessageProps = Omit<ComponentProps<"article">, "role"> & {
  /** Автор сообщения: задаёт выравнивание, поверхность пузыря и подпись для скринридера. */
  role?: MessageRole;
  /** Переопределение выравнивания: `start` — влево, `end` — вправо. */
  align?: MessageAlign;
};

/**
 * Сообщение диалога: строка с аватаром и колонкой содержимого.
 *
 * Роль не рисуется цветом-акцентом — она выражается ступенью серого
 * (пользователь — `bg-tag`, ассистент — `bg-card` с hairline-границей)
 * плюс подписью в шапке сообщения.
 *
 * @example
 * ```tsx
 * <Message role="user">
 *   <MessageAvatar>Р</MessageAvatar>
 *   <MessageContent>
 *     <MessageHeader><MessageAuthor>Вы</MessageAuthor><MessageTime>12:04</MessageTime></MessageHeader>
 *     <Bubble>Как работает Solid?</Bubble>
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
 * Слот аватара: квадрат 32px с hairline-границей. По умолчанию скрыт от
 * скринридера — автора называет шапка сообщения; переопределяется `aria-hidden`.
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
 * Колонка содержимого: шапка, пузырь, действия. Ширина ограничена 75ch —
 * длинная строка ответа остаётся читаемой.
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

/** Шапка сообщения: имя автора, время, служебные метки. */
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

/** Имя автора сообщения. */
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

/** Время отправки: моноширинные цифры, приглушённый цвет. */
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
 * Панель действий под сообщением. На широком экране проявляется на hover и
 * на фокусе внутри — клавиатурный пользователь видит её всегда, когда она
 * ему нужна.
 *
 * Высота панели постоянна (`h-7`), а на `md+` скрывается только прозрачность:
 * так при наведении курсора сообщение не вырастает на 28px и лента под ним
 * не дёргается. На узком экране панель видна всегда — там hover нет.
 */
export function MessageActions(props: MessageActionsProps) {
  const [local, rest] = splitProps(props, ["class", "aria-label"]);
  return (
    <div
      data-slot="message-actions"
      role="group"
      aria-label={local["aria-label"] ?? "Действия с сообщением"}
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
  /** Доступное имя действия: «Копировать», «Повторить», «Хороший ответ». */
  "aria-label": string;
  /** Состояние переключателя: оценка, закрепление, подписка. */
  pressed?: boolean;
};

/** Кнопка действия: копировать, повторить, оценить. Иконка обязательна, текст — нет. */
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
