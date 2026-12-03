import { createSignal } from "solid-js";
import {
  Checkbox,
  CheckboxControl,
  CheckboxDescription,
  CheckboxIndicator,
  CheckboxLabel,
} from "@stele-ui/ui";

/**
 * Notification layout: mixed-state workshop and two
 * The value lives in the signal, so you can see the controlled mode.
 */
export default function CheckboxDemo() {
  const [news, setNews] = createSignal(true);
  const [digest, setDigest] = createSignal(false);

  const all = () => news() && digest();
  const mixed = () => news() !== digest();

  return (
    <div class="flex w-full max-w-md flex-col gap-4">
      <Checkbox
        checked={all()}
        indeterminate={mixed()}
        onChange={(value) => {
          setNews(value);
          setDigest(value);
        }}
      >
        <CheckboxControl>
          <CheckboxIndicator />
        </CheckboxControl>
        <CheckboxLabel>All notifications</CheckboxLabel>
      </Checkbox>

      {/* The signature and clue live in their column: the root of the flag is a string. */}
      <div class="flex flex-col gap-3 pl-6">
        <Checkbox checked={news()} onChange={setNews}>
          <CheckboxControl>
            <CheckboxIndicator />
          </CheckboxControl>
          <div class="grid gap-1">
            <CheckboxLabel>Product News</CheckboxLabel>
            <CheckboxDescription>Reliances and changes in API, once a month.</CheckboxDescription>
          </div>
        </Checkbox>

        <Checkbox checked={digest()} onChange={setDigest}>
          <CheckboxControl>
            <CheckboxIndicator />
          </CheckboxControl>
          <div class="grid gap-1">
            <CheckboxLabel>Fridays on the dairest</CheckboxLabel>
            <CheckboxDescription>Five references to the subject, no advertising.</CheckboxDescription>
          </div>
        </Checkbox>
      </div>

      <p class="text-sm text-muted-foreground">
        Includes: {[news() && "News", digest() && "The dairest"].filter(Boolean).join(", ") || "Nothing"}
      </p>
    </div>
  );
}
