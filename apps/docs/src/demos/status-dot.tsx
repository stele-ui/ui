import { For } from "solid-js";
import { StatusDot } from "@stele-ui/ui";

const MEMBERS = [
  { name: "Anya Kovalyova", role: "Design system", status: "online" },
  { name: "Peter Ilin", role: "assembly and releases", status: "busy" },
  { name: "Marta Northva", role: "Documentation", status: "away" },
  { name: "Oleg Demin", role: "accessibility audit", status: "offline" },
] as const;

export default function StatusDotDemo() {
  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      <ul class="flex flex-col gap-3">
        <For each={MEMBERS}>
          {(member) => (
            <li class="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-b-0">
              <span class="flex flex-col">
                <span class="text-sm font-bold">{member.name}</span>
                <span class="text-sm text-muted-foreground">{member.role}</span>
              </span>
              <StatusDot status={member.status} showLabel />
            </li>
          )}
        </For>
      </ul>

      {/* Pulsing is about the process, not about accessibility: “there’s a record.“ */}
      <div class="flex flex-wrap items-center gap-6">
        <StatusDot status="busy" pulse label="Recording" showLabel />
        <StatusDot status="online" size="sm" showLabel />
        <StatusDot status="online" size="lg" showLabel />
      </div>
    </div>
  );
}
