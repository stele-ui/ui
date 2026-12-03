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
        <NavigationMenuTrigger>Components</NavigationMenuTrigger>
        <NavigationMenuContent class="w-72">
          <NavigationMenuItem href={`${base}/components/button`}>
            <span class="font-bold text-foreground">Button</span>
            <span>Six options and four sizes</span>
          </NavigationMenuItem>
          <NavigationMenuItem href={`${base}/components/tabs`}>
            <span class="font-bold text-foreground">Tabs</span>
            <span>Stressing or segments</span>
          </NavigationMenuItem>
          <NavigationMenuItem href={`${base}/components/sidebar`}>
            <span class="font-bold text-foreground">Side panel</span>
            <span>Icon, offcanvas and noe modes</span>
          </NavigationMenuItem>
        </NavigationMenuContent>
      </NavigationMenuMenu>

      <NavigationMenuMenu>
        <NavigationMenuTrigger>Tokens</NavigationMenuTrigger>
        <NavigationMenuContent class="w-64">
          <NavigationMenuItem href={`${base}/docs/theming#tokens`}>
            <span class="font-bold text-foreground">Color</span>
            <span>Gray and three status levels</span>
          </NavigationMenuItem>
          <NavigationMenuItem href={`${base}/docs/theming#sizes`}>
            <span class="font-bold text-foreground">Radios</span>
            <span>2, 4 and 6px</span>
          </NavigationMenuItem>
        </NavigationMenuContent>
      </NavigationMenuMenu>

      <NavigationMenuLink href={`${base}/docs/components`} current>
        All components
      </NavigationMenuLink>
    </NavigationMenu>
  );
}
