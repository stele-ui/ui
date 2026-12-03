import { createSignal, onCleanup, Show } from "solid-js";
import { Paperclip } from "lucide-solid";
import { Attachment, Button, PromptInput } from "@stele-ui/ui";

/** Длинный текст, чтобы поле выросло на несколько строк и счётчик включился. */
const NEAR_LIMIT =
  "Собери отчёт по метрикам за квартал: выручка, отток, стоимость привлечения. " +
  "Сравни с прошлым кварталом и покажи три главных отклонения. " +
  "Отдельно отметь, что нужно проверить руками, и предложи, какие срезы " +
  "добавить в следующий отчёт.";

export default function PromptInputDemo() {
  const [value, setValue] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [sent, setSent] = createSignal<string[]>([]);
  let timer: number | undefined;

  onCleanup(() => window.clearTimeout(timer));

  const send = (text: string) => {
    setSent((list) => [...list, text]);
    setValue("");
    setBusy(true);
    timer = window.setTimeout(() => setBusy(false), 2_000);
  };

  return (
    <div class="flex w-full max-w-xl flex-col gap-4">
      <PromptInput
        value={value()}
        onValueChange={setValue}
        busy={busy()}
        maxRows={6}
        maxLength={280}
        placeholder="Спросите что-нибудь"
        submitLabel="Отправить промпт"
        onSubmit={send}
        onStop={() => {
          window.clearTimeout(timer);
          setBusy(false);
        }}
        attachments={<Attachment name="brief.pdf" type="application/pdf" size={1_468_006} />}
      >
        <Button variant="ghost" size="icon-sm" aria-label="Прикрепить файл">
          <Paperclip aria-hidden="true" />
        </Button>
      </PromptInput>

      <p class="text-sm text-muted-foreground">
        Enter — отправить, Shift+Enter — перенос строки. Поле растёт до шести строк, дальше
        появляется внутренняя прокрутка. Счётчик включается на 80 % лимита.
      </p>

      {/* Счётчик у самого предела: цифры желтеют, а на нуле остатка краснеют. */}
      <PromptInput
        defaultValue={NEAR_LIMIT}
        maxLength={280}
        hint={false}
        submitLabel="Отправить длинный промпт"
        onSubmit={send}
      />

      {/* Поле выключено целиком: ни ввод, ни отправка не работают. */}
      <PromptInput
        defaultValue="Этот промпт уже отправлен и ждёт ответа"
        disabled
        hint={false}
        onSubmit={send}
      />

      <Show when={sent().length > 0}>
        <p class="text-sm">
          Отправлено: <span class="mono">{sent().join(" · ")}</span>
        </p>
      </Show>
    </div>
  );
}
