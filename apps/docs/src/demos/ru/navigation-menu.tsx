import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuMenu,
  NavigationMenuTrigger,
} from "@stele-ui/ui";

export default function NavigationMenuDemo() {
  const base = typeof window === "undefined"
    ? ""
    : window.location.pathname.match(/^(.*?)\/components\/navigation-menu\/?$/)?.[1] ?? "";

  return (
    <NavigationMenu>
      <NavigationMenuMenu>
        <NavigationMenuTrigger>Компоненты</NavigationMenuTrigger>
        <NavigationMenuContent class="w-72">
          <NavigationMenuItem href={`${base}/components/button`}>
            <span class="font-bold text-foreground">Кнопка</span>
            <span>Шесть вариантов и четыре размера</span>
          </NavigationMenuItem>
          <NavigationMenuItem href={`${base}/components/tabs`}>
            <span class="font-bold text-foreground">Вкладки</span>
            <span>Подчёркивание или сегменты</span>
          </NavigationMenuItem>
          <NavigationMenuItem href={`${base}/components/sidebar`}>
            <span class="font-bold text-foreground">Боковая панель</span>
            <span>Режимы icon, offcanvas и none</span>
          </NavigationMenuItem>
        </NavigationMenuContent>
      </NavigationMenuMenu>

      <NavigationMenuMenu>
        <NavigationMenuTrigger>Токены</NavigationMenuTrigger>
        <NavigationMenuContent class="w-64">
          <NavigationMenuItem href={`${base}/docs/theming#tokens`}>
            <span class="font-bold text-foreground">Цвет</span>
            <span>Ступени серого и три статуса</span>
          </NavigationMenuItem>
          <NavigationMenuItem href={`${base}/docs/theming#sizes`}>
            <span class="font-bold text-foreground">Радиусы</span>
            <span>2, 4 и 6px</span>
          </NavigationMenuItem>
        </NavigationMenuContent>
      </NavigationMenuMenu>

      <NavigationMenuLink href={`${base}/docs/components`} current>
        Все компоненты
      </NavigationMenuLink>
    </NavigationMenu>
  );
}
