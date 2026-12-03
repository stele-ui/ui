import { Tag } from "@stele-ui/ui";

export default function TagDemo() {
  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-2">
        <Tag size="sm">SolidJS</Tag>
        <Tag size="default">Tailwind CSS v4</Tag>
        <Tag size="lg">Kobalte</Tag>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Tag variant="ghost" size="sm">Monochrome</Tag>
        <Tag variant="ghost">Hairline 1px</Tag>
        <Tag variant="ghost" size="lg">14px</Tag>
      </div>
    </div>
  );
}
