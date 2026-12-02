import { Show, splitProps, type ComponentProps } from "solid-js";
import { Dynamic } from "solid-js/web";
import { Progress } from "@kobalte/core/progress";
import {
  AudioLines,
  CircleAlert,
  File,
  FileCode,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Video,
  X,
} from "lucide-solid";
import { cn } from "../../lib/cn";
import { Button } from "./button";

/** Состояние вложения: файл грузится, загружен или сорвался. */
export type AttachmentState = "uploading" | "done" | "error";

/** Тип иконки lucide — берём у самого пакета, чтобы не дублировать пропсы. */
type MediaIcon = typeof File;

/** Иконка по MIME-типу: у каждого типа свой силуэт, а не только подпись. */
function mediaIcon(type?: string): MediaIcon {
  const mime = (type ?? "").toLowerCase();
  if (mime.startsWith("image/")) return ImageIcon;
  if (mime.startsWith("audio/")) return AudioLines;
  if (mime.startsWith("video/")) return Video;
  if (/json|javascript|typescript|xml|yaml|sql|code/.test(mime)) return FileCode;
  if (/csv|spreadsheet|excel|numbers/.test(mime)) return FileSpreadsheet;
  if (/^text\/|pdf|word|document|presentation/.test(mime)) return FileText;
  return File;
}

/** Короткий тип файла для подписи: `application/pdf` → `PDF`. */
function fileKind(type?: string): string {
  const subtype = (type ?? "").toLowerCase().split("/")[1];
  if (!subtype) return "";
  return (subtype.split("+")[0] ?? subtype).toUpperCase();
}

/** Размер файла в человеческом виде: 1,4 МБ вместо 1468006. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  const units = ["Б", "КБ", "МБ", "ГБ", "ТБ"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = value < 10 && unit > 0 ? Math.round(value * 10) / 10 : Math.round(value);
  return `${String(rounded).replace(".", ",")} ${units[unit] ?? "Б"}`;
}

export type AttachmentMediaProps = ComponentProps<"div"> & {
  /** MIME-тип: задаёт иконку. */
  type?: string;
  /** Источник превью. Если задан и тип картинки — рисуется миниатюра. */
  src?: string;
  /**
   * Описание превью. Пустая строка — картинка декоративная.
   * Сприйд из `Attachment` приходит без `alt`, и тогда имя файла рядом
   * остаётся единственным, что прочитает скринридер: дублировать его в `alt`
   * незачем.
   */
  alt?: string;
};

/** Превью вложения: миниатюра картинки или иконка по MIME-типу. */
export function AttachmentMedia(props: AttachmentMediaProps) {
  const [local, rest] = splitProps(props, ["class", "type", "src", "alt"]);
  const isImage = () => Boolean(local.src) && (local.type ?? "").startsWith("image/");

  return (
    <div
      data-slot="attachment-media"
      class={cn(
        "grid size-10 shrink-0 place-items-center overflow-hidden rounded-xs border border-border bg-surface text-muted-foreground",
        local.class,
      )}
      {...rest}
    >
      <Show
        when={isImage()}
        fallback={
          <Dynamic component={mediaIcon(local.type)} class="size-4" aria-hidden="true" />
        }
      >
        <img src={local.src} alt={local.alt ?? ""} class="size-full object-cover" />
      </Show>
    </div>
  );
}

export type AttachmentInfoProps = ComponentProps<"div"> & {
  /** Имя файла. */
  name: string;
  /** Размер в байтах. */
  size?: number;
  /** MIME-тип. */
  type?: string;
};

/** Имя файла и метаданные: размер и тип моноширинными цифрами. */
export function AttachmentInfo(props: AttachmentInfoProps) {
  const [local, rest] = splitProps(props, ["class", "name", "size", "type"]);
  const meta = () =>
    [local.size === undefined ? "" : formatBytes(local.size), fileKind(local.type)]
      .filter(Boolean)
      .join(" · ");

  return (
    <div
      data-slot="attachment-info"
      class={cn("flex min-w-0 flex-1 flex-col", local.class)}
      {...rest}
    >
      <span data-slot="attachment-name" class="truncate text-sm" title={local.name}>
        {local.name}
      </span>
      <Show when={meta()}>
        <span data-slot="attachment-meta" class="mono truncate text-sm text-muted-foreground">
          {meta()}
        </span>
      </Show>
    </div>
  );
}

export type AttachmentProgressProps = {
  /** Прогресс 0–100. Без значения полоса неопределённая. */
  value?: number;
  /** Доступное имя прогресса. */
  label?: string;
  class?: string;
};

/** Прогресс загрузки на примитиве Kobalte: роль, значения и подпись — его. */
export function AttachmentProgress(props: AttachmentProgressProps) {
  const [local] = splitProps(props, ["class", "value", "label"]);
  const value = () => Math.min(100, Math.max(0, local.value ?? 0));
  const indeterminate = () => local.value === undefined;

  return (
    <Progress
      data-slot="attachment-progress"
      value={value()}
      minValue={0}
      maxValue={100}
      indeterminate={indeterminate()}
      getValueLabel={(params) => `${Math.round(params.value)} %`}
      class={cn("flex w-full items-center gap-2", local.class)}
    >
      <Progress.Label class="sr-only">{local.label ?? "Загрузка файла"}</Progress.Label>
      <Progress.Track class="h-1 min-w-0 flex-1 overflow-hidden rounded-xs bg-muted">
        <Progress.Fill
          class={cn(
            "h-full rounded-xs bg-foreground transition-[width] duration-base ease-out",
            indeterminate() ? "w-1/3 animate-pulse" : "w-(--kb-progress-fill-width)",
          )}
        />
      </Progress.Track>
      <Show when={!indeterminate()}>
        <Progress.ValueLabel class="mono shrink-0 text-sm text-muted-foreground">
          {`${Math.round(value())} %`}
        </Progress.ValueLabel>
      </Show>
    </Progress>
  );
}

const STATE_LABELS: Record<AttachmentState, string> = {
  uploading: "Файл загружается",
  done: "Файл загружен",
  error: "Не удалось загрузить файл",
};

export type AttachmentProps = ComponentProps<"div"> & {
  /** Имя файла: попадает в подпись и в доступное имя кнопки удаления. */
  name: string;
  /** Размер в байтах. */
  size?: number;
  /** MIME-тип: задаёт иконку и подпись. */
  type?: string;
  /** Состояние загрузки. */
  state?: AttachmentState;
  /** Прогресс 0–100: без значения полоса неопределённая. */
  progress?: number;
  /** Источник превью для картинок. */
  src?: string;
  /**
   * Описание превью. По умолчанию — имя файла; пустая строка делает
   * миниатюру декоративной, когда имя и так стоит рядом подписью.
   */
  alt?: string;
  /** Обработчик удаления. Кнопка появляется только вместе с ним. */
  onRemove?: () => void;
  /** Доступное имя кнопки удаления. */
  removeLabel?: string;
  class?: string;
};

/**
 * Вложение сообщения: файл, изображение или аудио.
 *
 * Состояние читается не цветом: при загрузке видна полоса прогресса, при
 * ошибке — иконка и слово «Ошибка», у остальных состояний есть скрытая
 * подпись для скринридера.
 *
 * @example
 * ```tsx
 * <Attachment name="report.pdf" type="application/pdf" size={1468006} onRemove={drop} />
 * ```
 */
export function Attachment(props: AttachmentProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "name",
    "size",
    "type",
    "state",
    "progress",
    "src",
    "alt",
    "onRemove",
    "removeLabel",
  ]);

  const state = (): AttachmentState => local.state ?? "done";

  return (
    <div
      data-slot="attachment"
      data-state={state()}
      aria-busy={state() === "uploading" ? "true" : undefined}
      class={cn(
        "flex w-full flex-col gap-2 rounded-md border bg-card p-2",
        state() === "error" ? "border-danger" : "border-border",
        local.class,
      )}
      {...rest}
    >
      <div class="flex items-center gap-3">
        <AttachmentMedia type={local.type} src={local.src} alt={local.alt ?? local.name} />
        <AttachmentInfo name={local.name} size={local.size} type={local.type} />

        <Show when={state() === "error"}>
          <span
            data-slot="attachment-error"
            class="flex shrink-0 items-center gap-1 text-sm text-danger"
          >
            <CircleAlert class="size-4" aria-hidden="true" />
            Ошибка
          </span>
        </Show>

        <Show when={local.onRemove}>
          <Button
            data-slot="attachment-remove"
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={local.removeLabel ?? `Удалить ${local.name}`}
            onClick={() => local.onRemove?.()}
          >
            <X aria-hidden="true" />
          </Button>
        </Show>
      </div>

      <Show when={state() === "uploading"}>
        <AttachmentProgress value={local.progress} label={`Загрузка файла ${local.name}`} />
      </Show>

      <span class="sr-only">{STATE_LABELS[state()]}</span>
    </div>
  );
}
