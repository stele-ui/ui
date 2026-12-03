import { createSignal } from "solid-js";
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@stele-ui/ui";

export default function InputDemo() {
  const [email, setEmail] = createSignal("");
  const invalid = () => email().length > 0 && !email().includes("@");

  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field invalid={invalid()}>
        <FieldLabel>Рабочая почта</FieldLabel>
        <Input
          type="email"
          placeholder="you@example.com"
          autocomplete="email"
          value={email()}
          onInput={(event) => setEmail(event.currentTarget.value)}
        />
        <FieldDescription>Адрес в домене компании — на него придёт приглашение.</FieldDescription>
        <FieldError>{invalid() ? "В адресе не хватает «@»" : undefined}</FieldError>
      </Field>

      <Field>
        <FieldLabel>Поиск</FieldLabel>
        <Input type="search" placeholder="Начните вводить запрос" />
      </Field>

      {/* Три ступени шкалы: 28 / 36 / 44px. Высоты — токены темы, поэтому
          рядом стоящие поля выравниваются без ручных значений. */}
      <div class="flex flex-wrap items-end gap-3">
        <Input size="sm" aria-label="Компактное поле" placeholder="28px" class="w-24" />
        <Input size="md" aria-label="Обычное поле" placeholder="36px" class="w-24" />
        <Input size="lg" aria-label="Крупное поле" placeholder="44px" class="w-24" />
      </div>

      <Field disabled>
        <FieldLabel>Инвентарный номер</FieldLabel>
        <Input value="ST-0001" />
      </Field>
    </div>
  );
}
