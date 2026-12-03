import { Badge } from "@stele-ui/ui";

export default function BadgeDemo() {
  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-2">
        <Badge>default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">End-out</Badge>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Badge variant="success">Published</Badge>
        <Badge variant="warning">On the audit</Badge>
        <Badge variant="destructive">Rejected</Badge>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">v0.1.0</Badge>
        <Badge variant="outline">14px · radius 2px</Badge>
      </div>
    </div>
  );
}
