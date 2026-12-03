import { FileText, Layers, Settings } from "lucide-solid";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemEnd,
  ItemGroup,
  ItemStart,
  ItemTitle,
  ScrollArea,
  Stack,
} from "@stele-ui/ui";

const files = [
  { name: "container", note: "1440px, fields 10px and three width modes" },
  { name: "stack", note: "Step from the retreat scale and logical axis" },
  { name: "section", note: "Anchor and scroll-margin-top under hat" },
  { name: "page-header", note: "Babies, h1, description and actions" },
  { name: "direction", note: "RTL via dir and logical properties" },
  { name: "typography", note: "Headings, text and lists" },
  { name: "item", note: "Start/Content/end and states" },
  { name: "separator", note: "Hairline 1px with a role as a separator" },
  { name: "aspect-ratio", note: "Videos, squared and photo" },
  { name: "breadcrumb", note: "nav + ol, last paragraph is Current" },
];

export default function ScrollAreaDemo() {
  return (
    <Stack gap="lg" class="w-full min-w-0">
      <ScrollArea label="Group Files" class="h-56 w-full rounded-md border border-border">
        <ItemGroup class="p-2">
          {files.map((file) => (
            <Item interactive>
              <ItemStart>
                <FileText class="size-4" aria-hidden="true" />
              </ItemStart>
              <ItemContent>
                <ItemTitle class="mono">{file.name}.tsx</ItemTitle>
                <ItemDescription>{file.note}</ItemDescription>
              </ItemContent>
              <ItemEnd>
                <Layers class="size-4" aria-hidden="true" />
              </ItemEnd>
            </Item>
          ))}
          <Item>
            <ItemStart>
              <Settings class="size-4" aria-hidden="true" />
            </ItemStart>
            <ItemContent>
              <ItemTitle class="mono">theme-provider.tsx</ItemTitle>
              <ItemDescription>Dark topic without flash when loaded.</ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>
      </ScrollArea>

      <p class="text-sm text-muted-foreground">
        Run the list with the wheel or arrows when the area is in focus
        is only available when the contents are not really placed.
      </p>

      <ScrollArea
        label="Long File Names"
        orientation="horizontal"
        class="h-12 w-full rounded-md border border-border"
        viewportClass="flex items-center gap-2 px-2"
      >
        {files.map((file) => (
          <span class="mono shrink-0 rounded-xs bg-tag px-2 py-1 text-sm text-tag-foreground">
            {file.name}.tsx
          </span>
        ))}
      </ScrollArea>
    </Stack>
  );
}
