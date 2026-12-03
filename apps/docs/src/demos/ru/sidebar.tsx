import { Boxes, FileText, LayoutGrid, Settings } from "lucide-solid";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  Stack,
  useSidebar,
} from "@stele-ui/ui";

/** Читает состояние панели из контекста: подпись меняется вместе с шириной. */
function PanelState() {
  const { open, isMobile, collapsible } = useSidebar();

  return (
    <span class="mono text-sm text-muted-foreground">
      {isMobile() ? "мобильный" : open() ? "развёрнута" : `свёрнута · ${collapsible()}`}
    </span>
  );
}

export default function SidebarDemo() {
  return (
    <div class="h-[360px] overflow-hidden rounded-md border border-border">
      {/* Рамка задаёт высоту сама, поэтому минимум по окну снимается:
          иначе панель раздула бы демо до высоты браузера. */}
      <SidebarProvider collapsible="icon" class="min-h-0">
        <Sidebar>
          <SidebarHeader>
            <SidebarTrigger />
            <span class="truncate text-sm font-bold tracking-[-0.01em] text-foreground">
              Stele UI
            </span>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Обзор</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton href="/docs/components" active>
                    <LayoutGrid aria-hidden="true" />
                    <span>Компоненты</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton href="/docs/theming">
                    <Boxes aria-hidden="true" />
                    <span>Токены</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarSeparator />

            <SidebarGroup>
              <SidebarGroupLabel>Навигация</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton href="/docs/components/sidebar">
                    <FileText aria-hidden="true" />
                    <span>Документация</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Settings aria-hidden="true" />
                    <span>Настройки</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            {/* `label-mono` капсит текст, а версия должна читаться как есть. */}
            <span class="label-mono normal-case">v0.1.0</span>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset class="bg-background px-4 py-3">
          <Stack gap="md">
            <Stack gap="xs" direction="horizontal" align="center" justify="between">
              <h3 class="text-xl font-bold tracking-[-0.01em] text-foreground">
                Панель и контент
              </h3>
              <PanelState />
            </Stack>
            <p class="text-sm text-muted-foreground">
              Кнопка в шапке панели сворачивает её до полосы иконок: подписи уезжают,
              иконки встают по центру, а название пункта остаётся в подсказке. На узком
              экране панель выезжает поверх контента и закрывается тапом по затемнению.
            </p>
            <p class="text-sm text-muted-foreground">
              Состояние живёт в <span class="mono">SidebarProvider</span>, поэтому его
              читает любой потомок — как подпись справа от заголовка.
            </p>
          </Stack>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
