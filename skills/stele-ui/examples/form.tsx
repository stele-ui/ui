/**
 * Steel UI is an example: a profile form.
 *
 * Shows the main whale’s move: `Field` connects the tag, control and message
 * The error through context. `FieldLabel` He’s the one who’s been poking `for`, `Input` —
 * `id` and `aria-describedby`, so no identification sticker is needed.
 *
 * Imports are only from the root of the package: this is a public API.
 */

import { createSignal, Show } from "solid-js";
import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  Textarea,
} from "@stele-ui/ui";

export function ProfileForm() {
  const [email, setEmail] = createSignal("");
  const [bio, setBio] = createSignal("");
  const [error, setError] = createSignal<string | null>(null);
  const [saved, setSaved] = createSignal(false);

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    setSaved(false);

    // The client’s side check is just to show the state of invalid.
    // Do the real validation on the server and duplicate it here.
    if (!email().includes("@")) {
      setError("Please indicate the office mail, no notice will come without it.");
      return;
    }

    setError(null);
    setSaved(true);
  }

  return (
    <form class="flex w-full max-w-md flex-col gap-6" onSubmit={handleSubmit} novalidate>
      <FieldGroup>
        <Field invalid={error() !== null}>
          <FieldLabel>Mail</FieldLabel>
          <Input
            type="email"
            autocomplete="email"
            placeholder="name@company.ru"
            value={email()}
            onInput={(event) => setEmail(event.currentTarget.value)}
          />
          <FieldDescription>Address for accounts and notifications.</FieldDescription>
          <Show when={error()}>
            {(message) => <FieldError>{message()}</FieldError>}
          </Show>
        </Field>

        <Field>
          <FieldLabel>About the project</FieldLabel>
          <Textarea
            rows={3}
            placeholder="Short: What a product does"
            value={bio()}
            onInput={(event) => setBio(event.currentTarget.value)}
          />
          <FieldDescription>Up to 280 symbols, only a team can be seen.</FieldDescription>
        </Field>
      </FieldGroup>

      <div class="flex items-center justify-between gap-3">
        <Show when={saved()}>
          <p class="text-sm text-muted-foreground" role="status">
            The blueberry is saved.
          </p>
        </Show>
        <Button type="submit" variant="primary">
          Save
        </Button>
      </div>
    </form>
  );
}
