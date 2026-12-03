import { For } from "solid-js";
import { StatusDot } from "@stele-ui/ui";

const MEMBERS = [
  { name: "Аня Ковалёва", role: "дизайн-система", status: "online" },
  { name: "Пётр Ильин", role: "сборка и релизы", status: "busy" },
  { name: "Марта Северова", role: "документация", status: "away" },
  { name: "Олег Дёмин", role: "аудит доступности", status: "offline" },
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

      {/* Пульсация — про процесс, а не про доступность: «идёт запись». */}
      <div class="flex flex-wrap items-center gap-6">
        <StatusDot status="busy" pulse label="Идёт запись" showLabel />
        <StatusDot status="online" size="sm" showLabel />
        <StatusDot status="online" size="lg" showLabel />
      </div>
    </div>
  );
}
