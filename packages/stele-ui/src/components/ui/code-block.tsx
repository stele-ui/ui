import { Show, createSignal, onCleanup, splitProps, type ComponentProps } from "solid-js";
import { Check, Copy } from "lucide-solid";
import { cn } from "../../lib/cn";

/**
 * Окно кода — поверхность следует теме
 * документа через отдельную группу токенов `--code-*` в `theme.css`
 * (светлая палитра GitHub Light в `:root` и тёмная GitHub Dark в `.dark`).
 * В разметке — только `bg-(--code-bg)`, `text-(--code-text)` и т. п.
 */

export type CodeBlockProps = ComponentProps<"div"> & {
  /** Исходный код. Передаётся строкой, переносы и отступы сохраняются. */
  code: string;
  /** Имя файла в «табе» шапки. */
  filename?: string;
  /** Язык: попадает в `data-language` для внешней подсветки. */
  language?: string;
  /** Нумерация строк. */
  showLineNumbers?: boolean;
  /** Кнопка копирования. По умолчанию есть. */
  copyable?: boolean;
  class?: string;
};

/** Копирование: Clipboard API, а на http и в старых браузерах — запасной путь. */
async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Падение Clipboard API — не повод не скопировать: пробуем ниже.
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.className = "pointer-events-none fixed top-0 left-0 size-px opacity-0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  } catch {
    return false;
  }
}

/**
 * Окно кода: три точки, имя файла, кнопка копирования, горизонтальный скролл.
 *
 * @example
 * ```tsx
 * <CodeBlock filename="theme.css" language="css" code={source} />
 * ```
 */
export function CodeBlock(props: CodeBlockProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "code",
    "filename",
    "language",
    "showLineNumbers",
    "copyable",
  ]);
  const [copied, setCopied] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  onCleanup(() => {
    if (timer) clearTimeout(timer);
  });

  const lines = () => local.code.replace(/\n$/, "").split("\n");

  const copy = async () => {
    if (!(await writeToClipboard(local.code))) return;
    setCopied(true);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      data-slot="code-block"
      data-language={local.language}
      class={cn(
        "relative overflow-hidden rounded-md border border-(--code-line) font-mono text-sm",
        "bg-(--code-bg) text-(--code-text)",
        local.class,
      )}
      {...rest}
    >
      <div
        data-slot="code-block-header"
        class="flex min-h-8 items-center gap-1.5 border-b border-(--code-line) bg-(--code-chrome) px-3 py-2"
      >
        <span class="flex shrink-0 items-center gap-1.5" aria-hidden="true">
          <span data-slot="code-block-dot" class="size-2.5 rounded-full bg-(--code-dot-red)" />
          <span
            data-slot="code-block-dot"
            class="size-2.5 rounded-full bg-(--code-dot-yellow)"
          />
          <span
            data-slot="code-block-dot"
            class="size-2.5 rounded-full bg-(--code-dot-green)"
          />
        </span>

        <Show when={local.filename}>
          <span
            data-slot="code-block-filename"
            class="ml-2 truncate rounded-t-xs bg-(--code-bg) px-2.5 py-0.5 text-sm text-(--code-text)"
          >
            {local.filename}
          </span>
        </Show>

        <Show when={local.copyable ?? true}>
          <button
            type="button"
            data-slot="code-block-copy"
            data-copied={copied() ? "true" : undefined}
            aria-label={copied() ? "Скопировано" : "Скопировать код"}
            class={cn(
              "ml-auto inline-flex size-6 shrink-0 items-center justify-center rounded-xs",
              "text-(--code-muted) transition-colors duration-fast ease-out",
              "hover:bg-(--code-hover) hover:text-(--code-strong)",
              "data-[copied=true]:text-(--code-copied)",
            )}
            onClick={copy}
          >
            <Show when={copied()} fallback={<Copy class="size-4" aria-hidden="true" />}>
              <Check class="size-4" aria-hidden="true" />
            </Show>
          </button>
          <span role="status" class="sr-only">
            {copied() ? "Код скопирован" : ""}
          </span>
        </Show>
      </div>

      <div
        data-slot="code-block-body"
        class="overflow-x-auto px-4 py-3.5 text-sm leading-[1.7]"
        tabindex="0"
        aria-label={local.filename ? `Код файла ${local.filename}` : "Код"}
      >
        <Show
          when={local.showLineNumbers}
          fallback={
            <pre class="m-0 whitespace-pre">
              <code data-slot="code-block-code" class="font-mono text-sm">
                {local.code}
              </code>
            </pre>
          }
        >
          <div class="grid grid-cols-[auto_1fr] gap-x-4">
            <pre
              aria-hidden="true"
              class="m-0 text-right whitespace-pre text-(--code-muted) select-none"
            >
              {lines()
                .map((_, index) => index + 1)
                .join("\n")}
            </pre>
            <pre class="m-0 whitespace-pre">
              <code data-slot="code-block-code" class="font-mono text-sm">
                {local.code}
              </code>
            </pre>
          </div>
        </Show>
      </div>
    </div>
  );
}
