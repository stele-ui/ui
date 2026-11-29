import { fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "./sidebar";

const originalMatchMedia = window.matchMedia;

/** Мобильный режим: jsdom по умолчанию отвечает `matches: false`. */
function mockMobile(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

function Demo(props: { collapsible?: "icon" | "offcanvas" | "none" }) {
  return (
    <SidebarProvider collapsible={props.collapsible ?? "offcanvas"}>
      <Sidebar>
        <SidebarHeader>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Компоненты</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton href="/components/button" active>
                  Кнопка
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>Настройки</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <p>Содержимое страницы</p>
      </SidebarInset>
    </SidebarProvider>
  );
}

describe("Sidebar", () => {
  it("рендерит панель, пункты и контент рядом", () => {
    render(() => <Demo />);

    const sidebar = screen.getByRole("complementary");
    expect(sidebar).toHaveAttribute("data-slot", "sidebar");
    expect(sidebar).toHaveAttribute("data-state", "expanded");
    expect(screen.getByRole("link", { name: "Кнопка" })).toHaveAttribute(
      "href",
      "/components/button",
    );
    expect(screen.getByRole("button", { name: "Настройки" })).toBeInTheDocument();
    expect(screen.getByText("Содержимое страницы")).toBeInTheDocument();
  });

  it("помечает активный пункт aria-current", () => {
    render(() => <Demo />);

    expect(screen.getByRole("link", { name: "Кнопка" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Настройки" })).not.toHaveAttribute("aria-current");
  });

  it("сворачивает панель кнопкой в шапке", () => {
    render(() => <Demo />);

    const sidebar = screen.getByRole("complementary");
    const trigger = screen.getByRole("button", { name: "Свернуть меню" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    trigger.click();

    expect(sidebar).toHaveAttribute("data-state", "collapsed");
    expect(screen.getByRole("button", { name: "Развернуть меню" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("в режиме icon оставляет узкую полосу под иконки", () => {
    render(() => <Demo collapsible="icon" />);

    const sidebar = screen.getByRole("complementary");
    // Пока панель раскрыта, режим сворачивания не действует: подписи и
    // заголовки групп на месте, узкая полоса ещё не включилась.
    expect(sidebar).not.toHaveAttribute("data-collapsible");
    expect(sidebar.className).toContain("w-sidebar");

    screen.getByRole("button", { name: "Свернуть меню" }).click();

    expect(sidebar).toHaveAttribute("data-collapsible", "icon");
    expect(sidebar.className).toContain("w-sidebar-icon");
  });

  it("сохраняет доступное имя пункта, когда подпись скрыта", () => {
    render(() => <Demo collapsible="icon" />);

    screen.getByRole("button", { name: "Свернуть меню" }).click();

    // Иконка осталась одна: доступное имя держится на `aria-label` либо на
    // `title` с текстом подписи, а не на скрытом `<span>`.
    const link = screen.getByRole("link", { name: "Кнопка" });
    expect(link).toHaveAttribute("title", "Кнопка");
    expect(screen.getByRole("button", { name: "Настройки" })).toHaveAttribute(
      "title",
      "Настройки",
    );
  });

  it("на мобильном выезжает поверх контента с затемнением", () => {
    mockMobile(true);
    render(() => <Demo />);

    const sidebar = screen.getByRole("complementary");
    expect(sidebar).toHaveAttribute("data-mobile");
    expect(sidebar.className).toContain("bg-card");
    // Панель едет внутри каркаса, а не от края окна.
    expect(sidebar.className).toContain("absolute");
    expect(sidebar.className).toContain("-translate-x-full");
    expect(screen.queryByRole("button", { name: "Закрыть меню" })).not.toBeInTheDocument();

    screen.getByRole("button", { name: "Свернуть меню" }).click();

    expect(sidebar.className).toContain("translate-x-0");
    const backdrop = screen.getByRole("button", { name: "Закрыть меню" });
    expect(backdrop.className).toContain("bg-overlay");

    fireEvent.click(backdrop);

    expect(screen.queryByRole("button", { name: "Закрыть меню" })).not.toBeInTheDocument();
  });

  it("позволяет переопределить класс снаружи и пробрасывает атрибуты", () => {
    render(() => (
      <SidebarProvider class="custom-provider" data-testid="provider">
        <Sidebar class="custom-sidebar" aria-label="Боковая навигация" data-testid="sidebar">
          <SidebarMenuButton class="custom-button">Пункт</SidebarMenuButton>
        </Sidebar>
      </SidebarProvider>
    ));

    expect(screen.getByTestId("provider").className).toContain("custom-provider");
    expect(screen.getByTestId("sidebar").className).toContain("custom-sidebar");
    expect(screen.getByTestId("sidebar")).toHaveAttribute("aria-label", "Боковая навигация");
    expect(screen.getByRole("button", { name: "Пункт" }).className).toContain("custom-button");
  });
});
