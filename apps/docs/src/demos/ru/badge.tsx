import { Badge } from "@stele-ui/ui";

export default function BadgeDemo() {
  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-2">
        <Badge>По умолчанию</Badge>
        <Badge variant="secondary">Второстепенная</Badge>
        <Badge variant="outline">Контурная</Badge>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Badge variant="success">Опубликовано</Badge>
        <Badge variant="warning">На проверке</Badge>
        <Badge variant="destructive">Отклонено</Badge>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">v0.1.0</Badge>
        <Badge variant="outline">14px · радиус 2px</Badge>
      </div>
    </div>
  );
}
