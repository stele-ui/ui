import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useMessage, type MessageRole } from "./message";

/**
 * Поверхность пузыря. Хвостик не рисуется: кит прямоугольный, роль реплики
 * читается ступенью серого и положением в ленте, а не формой облачка.
 */
export const bubbleVariants = cva(
  [
    "flex w-fit max-w-full min-w-0 flex-col gap-1.5 rounded-md px-3 py-2 text-sm",
    // Длинные слова, ссылки и код не должны растягивать ленту по горизонтали:
    // `wrap-anywhere` рвёт и неразрывные строки вроде хэша или URL.
    "wrap-anywhere [&_pre]:overflow-x-auto",
  ].join(" "),
  {
    variants: {
      variant: {
        /** Ответ модели: карточка с hairline-границей. */
        outline: "border border-border bg-card text-card-foreground",
        /** Реплика пользователя: плашка-тег. */
        filled: "border border-transparent bg-tag text-tag-foreground",
        /** Служебная вставка: без фона, приглушённым текстом. */
        ghost: "border border-transparent bg-transparent text-muted-foreground",
      },
    },
    defaultVariants: { variant: "outline" },
  },
);

export type BubbleVariant = "outline" | "filled" | "ghost";

/** Роль сообщения задаёт поверхность пузыря по умолчанию. */
const ROLE_VARIANT: Record<MessageRole, BubbleVariant> = {
  user: "filled",
  assistant: "outline",
  system: "ghost",
};

export type BubbleProps = ComponentProps<"div"> &
  VariantProps<typeof bubbleVariants> & { class?: string };

/**
 * Пузырь реплики внутри `Message`. Вне сообщения берёт вариант `outline`.
 *
 * @example
 * ```tsx
 * <Bubble variant="filled">Собери отчёт за квартал</Bubble>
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
 * Текстовая часть пузыря: сохраняет переводы строк, ломает длинные слова.
 *
 * Внутри бывает не только проза: `pre` получает свою подложку и прокрутку,
 * строчный `code` — моноширинный шрифт, ссылка — подчёркивание. Так ответ
 * модели читается, не превращаясь в набор одинаковых абзацев.
 */
export function BubbleContent(props: BubbleContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="bubble-content"
      class={cn(
        // Поток текста, а не flex: строчный `code` и ссылка остаются внутри
        // строки. Во flex каждый из них стал бы отдельным блоком, и точка в
        // конце предложения уезжала бы на свою строку.
        "min-w-0 whitespace-pre-wrap",
        // Блок кода — единственный блочный ребёнок, которому нужны и отступ,
        // и своя поверхность с прокруткой.
        "[&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-xs [&_pre]:border [&_pre]:border-border [&_pre]:bg-surface [&_pre]:p-2",
        "[&_code]:font-mono",
        "[&_a]:underline [&_a]:decoration-muted-foreground [&_a]:underline-offset-[3px] [&_a:hover]:decoration-foreground",
        // Списки и абзацы: markdown-ответ приходит готовой разметкой, и без
        // этого пункты теряли маркеры, а абзацы слипались в один.
        "[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-4 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-4",
        "[&_li]:my-0.5 [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type BubbleAttachmentsProps = ComponentProps<"div">;

/** Полка вложений внутри пузыря: сюда кладутся `Attachment`. */
export function BubbleAttachments(props: BubbleAttachmentsProps) {
  const [local, rest] = splitProps(props, ["class", "aria-label"]);
  return (
    <div
      data-slot="bubble-attachments"
      role="group"
      aria-label={local["aria-label"] ?? "Вложения"}
      class={cn("flex flex-wrap gap-2", local.class)}
      {...rest}
    />
  );
}

export type BubbleReactionsProps = ComponentProps<"div">;

/** Полка реакций под текстом пузыря. */
export function BubbleReactions(props: BubbleReactionsProps) {
  const [local, rest] = splitProps(props, ["class", "aria-label"]);
  return (
    <div
      data-slot="bubble-reactions"
      role="group"
      aria-label={local["aria-label"] ?? "Реакции"}
      class={cn("flex flex-wrap items-center gap-1", local.class)}
      {...rest}
    />
  );
}

export type BubbleReactionProps = Omit<ComponentProps<"button">, "aria-label"> & {
  /** Эмодзи или иконка реакции. */
  icon: JSX.Element;
  /** Сколько раз поставили реакцию. */
  count?: number;
  /** Доступное имя: эмодзи скринридер не читает. */
  "aria-label": string;
  /** Выбрана ли реакция текущим пользователем. */
  pressed?: boolean;
};

/** Кнопка реакции: эмодзи и счётчик. Состояние отдаётся через `aria-pressed`. */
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
