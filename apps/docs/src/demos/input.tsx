import { createSignal } from "solid-js";
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@stele-ui/ui";

export default function InputDemo() {
  const [email, setEmail] = createSignal("");
  const invalid = () => email().length > 0 && !email().includes("@");

  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field invalid={invalid()}>
        <FieldLabel>Mail</FieldLabel>
        <Input
          type="email"
          placeholder="you@example.com"
          autocomplete="email"
          value={email()}
          onInput={(event) => setEmail(event.currentTarget.value)}
        />
        <FieldDescription>The address in the company’s domain is gonna be an invitation.</FieldDescription>
        <FieldError>{invalid() ? "The address is missing “@“" : undefined}</FieldError>
      </Field>

      <Field>
        <FieldLabel>Search</FieldLabel>
        <Input type="search" placeholder="Start the request" />
      </Field>

      {/* Three Steps of the Scale: 28 / 36 / 44px
          The standing fields are leveled in close proximity without manual values. */}
      <div class="flex flex-wrap items-end gap-3">
        <Input size="sm" aria-label="Compact Field" placeholder="28px" class="w-24" />
        <Input size="md" aria-label="Normal field" placeholder="36px" class="w-24" />
        <Input size="lg" aria-label="Large field" placeholder="44px" class="w-24" />
      </div>

      <Field disabled>
        <FieldLabel>Inventory number</FieldLabel>
        <Input value="ST-0001" />
      </Field>
    </div>
  );
}
