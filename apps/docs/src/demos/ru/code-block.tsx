import { CodeBlock } from "@stele-ui/ui";

const SOURCE = `import { createSignal } from "solid-js";
import { Button } from "@stele-ui/ui";

export function Counter() {
  const [count, setCount] = createSignal(0);

  return (
    <Button variant="primary" onClick={() => setCount(count() + 1)}>
      Нажато {count()} раз
    </Button>
  );
}`;

const COMMANDS = `pnpm add stele-ui
pnpm --filter @stele-ui/docs dev
node tools/check-tokens.mjs`;

export default function CodeBlockDemo() {
  return (
    <div class="flex flex-col gap-6">
      <CodeBlock filename="counter.tsx" language="tsx" code={SOURCE} />
      <CodeBlock filename="terminal" language="bash" showLineNumbers code={COMMANDS} />
    </div>
  );
}
