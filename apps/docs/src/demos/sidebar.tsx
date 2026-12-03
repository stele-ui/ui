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

/** Reads the panel status from context: signature changes with width. */
function PanelState() {
  const { open, isMobile, collapsible } = useSidebar();

  return (
    <span class="mono text-sm text-muted-foreground">
      {isMobile() ? "Mobile" : open() ? "Opened" : `wrapped · ${collapsible()}`}
    </span>
  );
}

export default function SidebarDemo() {
  return (
    <div class="h-[360px] overflow-hidden rounded-md border border-border">
      {/* The frame sets the height itself, so the minimum window is removed:
          If you hadn’t, the panel would have blown the demo to the height of the browser. */}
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
              <SidebarGroupLabel>Overview</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton href="/docs/components" active>
                    <LayoutGrid aria-hidden="true" />
                    <span>Components</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton href="/docs/theming">
                    <Boxes aria-hidden="true" />
                    <span>Tokens</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>

            <SidebarSeparator />

            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton href="/docs/components/sidebar">
                    <FileText aria-hidden="true" />
                    <span>Documentation</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Settings aria-hidden="true" />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            {/* `label-mono` The text is a capsule, and the version should be read as it is. */}
            <span class="label-mono normal-case">v0.1.0</span>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset class="bg-background px-4 py-3">
          <Stack gap="md">
            <Stack gap="xs" direction="horizontal" align="center" justify="between">
              <h3 class="text-xl font-bold tracking-[-0.01em] text-foreground">
                The Panel and Content
              </h3>
              <PanelState />
            </Stack>
            <p class="text-sm text-muted-foreground">
              The button in the panel hat folds it to the icon strip: the signatures are leaving,
              The icons get in the center, and the name of the item stays in the tip
              The panel panel moves out over the content and closes with a blackout tap.
            </p>
            <p class="text-sm text-muted-foreground">
              The state lives in <span class="mono">SidebarProvider</span>, so he
              reads any offspring as a signature to the right of the headline.
            </p>
          </Stack>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
