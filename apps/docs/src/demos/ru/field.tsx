import { createSignal } from "solid-js";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
  Textarea,
} from "@stele-ui/ui";

export default function FieldDemo() {
  const [email, setEmail] = createSignal("почта-без-собаки");
  const emailInvalid = () => !email().includes("@");

  return (
    <form class="w-full max-w-md" onSubmit={(event) => event.preventDefault()}>
      <FieldSet>
        <FieldLegend>Контакты</FieldLegend>
        <FieldGroup>
          <Field invalid={emailInvalid()}>
            <FieldLabel>Почта</FieldLabel>
            <Input
              type="email"
              value={email()}
              onInput={(event) => setEmail(event.currentTarget.value)}
            />
            <FieldDescription>Ответ придёт в течение рабочего дня.</FieldDescription>
            <FieldError>{emailInvalid() ? "Адрес должен содержать «@»" : undefined}</FieldError>
          </Field>

          <Field orientation="responsive">
            <FieldLabel>Имя</FieldLabel>
            <Input placeholder="Как к вам обращаться" />
          </Field>

          <Field disabled>
            <FieldLabel>Организация</FieldLabel>
            <Input value="ООО «Стела»" />
            <FieldDescription>Меняется только администратором.</FieldDescription>
          </Field>

          <Field>
            <FieldLabel>Задача</FieldLabel>
            <Textarea rows={3} placeholder="Коротко о запросе" />
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
