import { splitProps, type ComponentProps } from "solid-js";
import { Tabs as KobalteTabs, useTabsContext } from "@kobalte/core/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * The tabs are a field. The option lives on the list and is distributed to triggers via
 * `group-data-[variant=…]/tabs-list` - So the trigger doesn’t have a second copy
 * A prop that needs to be manually synchronized.
 *
 * Width by contents (in thousands of United States dollars(`w-fit`): Two tabs are not stretched to empty
 * The signature is too much to go through the horizontal.
 * The trick ring is moved inside the tab so the list doesn’t cut it.
 */
export const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit max-w-full items-center overflow-x-auto overflow-y-hidden data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  {
    variants: {
      variant: {
        /** Underscoring active tabs is a classic for content pages. */
        line: "gap-1 border-b border-border data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-r",
        /** Segmented cap switch `--muted`. */
        pill: "gap-1 rounded-md bg-muted p-1",
      },
    },
    defaultVariants: {
      variant: "line",
    },
  },
);

export type TabsProps = ComponentProps<typeof KobalteTabs>;
export type TabsListProps = ComponentProps<typeof KobalteTabs.List> &
  VariantProps<typeof tabsListVariants>;
export type TabsTriggerProps = ComponentProps<typeof KobalteTabs.Trigger>;
export type TabsContentProps = ComponentProps<typeof KobalteTabs.Content>;

/**
 * Substrates: Switched panels. Conduct and ARIA - Kobalte:
 * `role="tablist"` / `role="tab"` / `role="tabpanel"`, ligament
 * `aria-controls` ↔ `aria-labelledby`, arrows and Home/End tabs.
 *
 * @example
 * ```tsx
 * <Tabs defaultValue="props">
 *   <TabsList variant="line">
 *     <TabsTrigger value="props">Props</TabsTrigger>
 *     <TabsTrigger value="a11y">Accessibility</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="props">The prop table.</TabsContent>
 *   <TabsContent value="a11y">Keyboard and ARIA.</TabsContent>
 * </Tabs>
 * ```
 */
export function Tabs(props: TabsProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteTabs
      data-slot="tabs"
      class={cn("flex w-full flex-col gap-3 data-[orientation=vertical]:flex-row", local.class)}
      {...rest}
    />
  );
}

/** The tab list. `variant="line"` - the emphasis, `pill` - segments. */
export function TabsList(props: TabsListProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);
  return (
    <KobalteTabs.List
      data-slot="tabs-list"
      data-variant={local.variant ?? "line"}
      class={cn(tabsListVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

/**
 * Tab: Active marked `data-state="active"` (Kobalte gives)
 * `data-selected`) is a single dictionary of the state of the library.
 *
 * Height one per both options (36px) so that the tabs stay on the same line.
 */
export function TabsTrigger(props: TabsTriggerProps) {
  const context = useTabsContext();
  const [local, rest] = splitProps(props, ["class", "value"]);

  const isActive = () => context.listState().selectedKey() === local.value;

  return (
    <KobalteTabs.Trigger
      data-slot="tabs-trigger"
      data-state={isActive() ? "active" : "inactive"}
      value={local.value}
      class={cn(
        "inline-flex h-control-md shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xs data-[orientation=vertical]:justify-start",
        "font-sans text-sm font-bold tracking-[0.01em]",
        "text-muted-foreground transition-colors duration-base ease-out focus-visible:-outline-offset-2",
        "hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
        // The line stays inside the tab to avoid overfilling the list.
        "group-data-[variant=line]/tabs-list:border-b-2 group-data-[variant=line]/tabs-list:border-transparent group-data-[variant=line]/tabs-list:px-3",
        "group-data-[variant=line]/tabs-list:data-[state=active]:border-foreground",
        "group-data-[variant=line]/tabs-list:data-[orientation=vertical]:border-b-0 group-data-[variant=line]/tabs-list:data-[orientation=vertical]:border-r-2 group-data-[variant=line]/tabs-list:data-[orientation=vertical]:border-transparent group-data-[variant=line]/tabs-list:data-[orientation=vertical]:data-selected:border-foreground group-data-[variant=line]/tabs-list:data-[orientation=vertical]:data-[state=active]:border-foreground",
        // Pill: active segment rises to `--card` And gets a hairline,
        // Otherwise, on a bright topic, it’s different from a flat on a couple of steps of gray.
        "group-data-[variant=pill]/tabs-list:border group-data-[variant=pill]/tabs-list:border-transparent group-data-[variant=pill]/tabs-list:px-3",
        "group-data-[variant=pill]/tabs-list:data-[state=active]:border-border group-data-[variant=pill]/tabs-list:data-[state=active]:bg-card group-data-[variant=pill]/tabs-list:data-[state=active]:text-foreground",
        "data-[state=active]:text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

/** The tab panel `aria-labelledby`. */
export function TabsContent(props: TabsContentProps) {
  const context = useTabsContext();
  const [local, rest] = splitProps(props, ["class", "value"]);

  return (
    <KobalteTabs.Content
      data-slot="tabs-content"
      value={local.value}
      aria-labelledby={context.generateTriggerId(local.value)}
      class={cn("text-sm text-foreground outline-none", local.class)}
      {...rest}
    />
  );
}
