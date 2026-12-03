import { ChevronDown } from "lucide-solid";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  Stack,
} from "@stele-ui/ui";

/** A list of files that are opened inside the block. */
function Files() {
  return (
    <ItemGroup class="px-1 pt-2">
      <Item>
        <ItemContent>
          <ItemTitle class="mono">container.tsx</ItemTitle>
          <ItemDescription>A page container and three width modes.</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemContent>
          <ItemTitle class="mono">container.test.tsx</ItemTitle>
          <ItemDescription>Rander, options, external class and attributes.</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemContent>
          <ItemTitle class="mono">container.mdx</ItemTitle>
          <ItemDescription>The page of the dock with a living example.</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  );
}

export default function CollapsibleDemo() {
  return (
    <Stack gap="lg" class="max-w-[560px]">
      {/* Open block: both contents and chevron are visible. */}
      <Collapsible defaultOpen class="rounded-md border border-border bg-card p-2">
        <CollapsibleTrigger class="group/collapsible w-full">
          <span>Component files</span>
          <ChevronDown
            class="size-4 text-muted-foreground transition-transform duration-base ease-out group-aria-expanded/collapsible:rotate-180"
            aria-hidden="true"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Files />
        </CollapsibleContent>
      </Collapsible>

      {/* Closed block: same pair, but the content is not yet in DOM. */}
      <Collapsible class="rounded-md border border-border bg-card p-2">
        <CollapsibleTrigger class="group/collapsible w-full">
          <span>Tests and documentation</span>
          <ChevronDown
            class="size-4 text-muted-foreground transition-transform duration-base ease-out group-aria-expanded/collapsible:rotate-180"
            aria-hidden="true"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p class="px-3 pt-2 text-sm text-muted-foreground">
            As long as the block is closed, the contents are not in the DOM, the screenr will not reach it.
            The open block has a trigger above it{" "}
            <span class="mono">aria-expanded="true"</span> and refers to the area
            through <span class="mono">aria-controls</span>.
          </p>
        </CollapsibleContent>
      </Collapsible>
    </Stack>
  );
}
