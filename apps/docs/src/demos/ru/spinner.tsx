import { Show, createSignal } from "solid-js";
import { Button, Spinner } from "@stele-ui/ui";

export default function SpinnerDemo() {
  const [saving, setSaving] = createSignal(false);

  const save = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1500);
  };

  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      <div class="flex flex-wrap items-center gap-x-8 gap-y-3">
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner size="sm" /> sm
        </span>
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner size="md" /> md
        </span>
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner size="lg" /> lg
        </span>
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner variant="dots" size="lg" /> Точки
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        {/* Живая кнопка: индикатор появляется по клику и живёт 1,5 секунды. */}
        <Button variant="primary" disabled={saving()} onClick={save}>
          {saving() ? (
            <>
              <Spinner size="sm" class="text-primary-foreground" />
              Сохраняем
            </>
          ) : (
            "Сохранить"
          )}
        </Button>

        {/* То же состояние статично: цвет индикатора наследуется от текста
            кнопки, поэтому на инвертированном фоне он остаётся видимым. */}
        <Button variant="primary" disabled>
          <Spinner size="sm" class="text-primary-foreground" />
          Отправляем
        </Button>

        <Spinner label="Синхронизация с сервером" />
      </div>

      <Show when={saving()}>
        <p class="m-0 text-sm text-muted-foreground">
          Кнопка заблокирована, пока идёт сохранение: повторный клик ничего не сломает.
        </p>
      </Show>
    </div>
  );
}
