import { Show, createEffect, createSignal, splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/** Размеры аватара берутся из шкалы контролов кита: 28 / 36 / 44px. */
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

/** Статус дублируется текстом для скринридера: цвет не единственный носитель смысла. */
const STATUS_CLASS: Record<AvatarStatus, string> = {
  online: "bg-success",
  offline: "bg-muted-foreground",
  busy: "bg-danger",
  away: "bg-warning",
};

const STATUS_LABEL: Record<AvatarStatus, string> = {
  online: "в сети",
  offline: "не в сети",
  busy: "занят",
  away: "отошёл",
};

export type AvatarStatus = "online" | "offline" | "busy" | "away";

export type AvatarProps = ComponentProps<"span"> &
  VariantProps<typeof avatarSizeVariants> & {
    /** Адрес изображения. Не задан — показываются инициалы. */
    src?: string;
    /** Имя человека: идёт в `alt` и в доступное имя аватара. */
    alt?: string;
    /** Инициалы. По умолчанию собираются из `alt`. */
    fallback?: string;
    /** Индикатор статуса в правом нижнем углу. */
    status?: AvatarStatus;
    class?: string;
  };

/** Инициалы из имени: «Анна Петрова» → «АП», «Ada Lovelace» → «AL». */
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
 * Аватар: изображение с фолбэком на инициалы и индикатором статуса.
 *
 * Корень отвечает за размер и позицию индикатора, внутренняя рамка — за
 * обрезку изображения по радиусу. Разделение нужно, чтобы индикатор статуса
 * не срезался `overflow-hidden`.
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
        // Инициалы — полноценный текст, а не «второстепенный»: даже после
        // затемнения токенов пара `muted-foreground` на `bg-muted` даёт в
        // тёмной теме 4.9:1 — на грани, а `foreground` на той же подложке
        // 9.6:1 (светлая: 16.1:1). Приглушённая подложка кадра сохраняется,
        // страдает только цвет текста, который и должен читаться.
        class="flex size-full items-center justify-center overflow-hidden rounded-[inherit] border border-border bg-muted font-sans font-semibold text-foreground select-none"
      >
        <Show
          when={showImage()}
          fallback={
            // Инициалы («ИП») сами по себе ничего не значат для скринридера,
            // поэтому узел — `role="img"` с именем из `alt`: без этого аватар
            // без картинки остаётся для AT безымянной пустотой. Содержимое
            // внутри `role="img"` для доступного имени не читается, так что
            // видимые инициалы и объявляемое имя не дублируются.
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
 * Групповое наложение: аватары встают вплотную друг к другу и «прорезают»
 * соседа кольцом цвета карточки.
 */
export function AvatarGroup(props: AvatarGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="avatar-group"
      class={cn(
        "group/avatar-group flex items-center -space-x-2",
        "[&>[data-slot=avatar]]:ring-2 [&>[data-slot=avatar]]:ring-card",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Счётчик скрытых участников группы: `+3`. */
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
