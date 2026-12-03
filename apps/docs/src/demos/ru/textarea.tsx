import { createSignal } from "solid-js";
import { Field, FieldDescription, FieldLabel, Textarea } from "@stele-ui/ui";

export default function TextareaDemo() {
  const [comment, setComment] = createSignal("");
  const left = () => 280 - comment().length;

  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      <Field>
        <FieldLabel>Комментарий к задаче</FieldLabel>
        <Textarea
          rows={4}
          maxLength={280}
          placeholder="Что нужно сделать и зачем"
          value={comment()}
          onInput={(event) => setComment(event.currentTarget.value)}
        />
        <FieldDescription>Осталось символов: {left()}</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Сообщение об ошибке</FieldLabel>
        <Textarea rows={2} disabled value="Поле заблокировано после отправки" />
      </Field>
    </div>
  );
}
