import { FileText, Layers, Settings, ShieldCheck } from "lucide-solid";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemEnd,
  ItemGroup,
  ItemStart,
  ItemTitle,
} from "@stele-ui/ui";

export default function ItemDemo() {
  return (
    <ItemGroup class="max-w-[560px]">
      <Item interactive selected>
        <ItemStart>
          <FileText class="size-4" aria-hidden="true" />
        </ItemStart>
        <ItemContent>
          <ItemTitle>Контракт</ItemTitle>
          <ItemDescription>Правила, по которым группы не пересекаются по файлам.</ItemDescription>
        </ItemContent>
        <ItemEnd>
          <span class="mono text-sm">12 КБ</span>
        </ItemEnd>
      </Item>

      <Item variant="bordered" interactive>
        <ItemStart>
          <Layers class="size-4" aria-hidden="true" />
        </ItemStart>
        <ItemContent>
          <ItemTitle>Токены</ItemTitle>
          {/* Растянутая ссылка: строка целиком кликабельна, но остаётся <a> —
              со своей клавиатурой, контекстным меню и адресом в статусбаре. */}
          <ItemDescription>
            <a
              href="/docs/theming"
              class="text-foreground underline decoration-muted-foreground underline-offset-[3px] transition-colors duration-fast after:absolute after:inset-0 hover:decoration-foreground"
            >
              Палитра, радиусы и длительности переходов
            </a>
          </ItemDescription>
        </ItemContent>
        <ItemEnd>
          <span class="label-mono">stable</span>
        </ItemEnd>
      </Item>

      <Item interactive>
        <ItemStart>
          <ShieldCheck class="size-4" aria-hidden="true" />
        </ItemStart>
        <ItemContent>
          <ItemTitle>Доступность</ItemTitle>
          <ItemDescription>Фокус, роли и клавиатура — в каждом компоненте кита.</ItemDescription>
        </ItemContent>
        <ItemEnd>
          <span class="mono text-sm">18 КБ</span>
        </ItemEnd>
      </Item>

      <Item variant="muted" disabled>
        <ItemStart>
          <Settings class="size-4" aria-hidden="true" />
        </ItemStart>
        <ItemContent>
          <ItemTitle>Настройки группы</ItemTitle>
          <ItemDescription>Недоступно, пока идёт приёмка.</ItemDescription>
        </ItemContent>
        <ItemEnd>—</ItemEnd>
      </Item>
    </ItemGroup>
  );
}
