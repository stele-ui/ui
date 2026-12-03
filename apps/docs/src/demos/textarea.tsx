import { createSignal } from "solid-js";
import { Field, FieldDescription, FieldLabel, Textarea } from "@stele-ui/ui";

export default function TextareaDemo() {
  const [comment, setComment] = createSignal("");
  const left = () => 280 - comment().length;

  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      <Field>
        <FieldLabel>Comment to the task</FieldLabel>
        <Textarea
          rows={4}
          maxLength={280}
          placeholder="What needs to be done and why?"
          value={comment()}
          onInput={(event) => setComment(event.currentTarget.value)}
        />
        <FieldDescription>The symbols are: {left()}</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Error Message</FieldLabel>
        <Textarea rows={2} disabled value="Field blocked after dispatch" />
      </Field>
    </div>
  );
}
