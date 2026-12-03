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
  const [email, setEmail] = createSignal("Post-no-dog");
  const emailInvalid = () => !email().includes("@");

  return (
    <form class="w-full max-w-md" onSubmit={(event) => event.preventDefault()}>
      <FieldSet>
        <FieldLegend>Contacts</FieldLegend>
        <FieldGroup>
          <Field invalid={emailInvalid()}>
            <FieldLabel>Email</FieldLabel>
            <Input
              type="email"
              value={email()}
              onInput={(event) => setEmail(event.currentTarget.value)}
            />
            <FieldDescription>The answer will come in the course of the day.</FieldDescription>
            <FieldError>{emailInvalid() ? "The address shall contain “@“" : undefined}</FieldError>
          </Field>

          <Field orientation="responsive">
            <FieldLabel>Name</FieldLabel>
            <Input placeholder="How to Address You" />
          </Field>

          <Field disabled>
            <FieldLabel>Organization</FieldLabel>
            <Input value="Stella" />
            <FieldDescription>Only the administrator changes.</FieldDescription>
          </Field>

          <Field>
            <FieldLabel>Objective</FieldLabel>
            <Textarea rows={3} placeholder="Short request" />
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
