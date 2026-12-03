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
          <ItemTitle>Contract</ItemTitle>
          <ItemDescription>Rules that do not cross groups by file.</ItemDescription>
        </ItemContent>
        <ItemEnd>
          <span class="mono text-sm">12 KB</span>
        </ItemEnd>
      </Item>

      <Item variant="bordered" interactive>
        <ItemStart>
          <Layers class="size-4" aria-hidden="true" />
        </ItemStart>
        <ItemContent>
          <ItemTitle>Tokens</ItemTitle>
          {/* Long link: the line is all clickable but remains <a> —
              with a keyboard, context menu, and address in the statusbar. */}
          <ItemDescription>
            <a
              href="/docs/theming"
              class="text-foreground underline decoration-muted-foreground underline-offset-[3px] transition-colors duration-fast after:absolute after:inset-0 hover:decoration-foreground"
            >
              Palitaire, radius and duration of crossings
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
          <ItemTitle>Accessibility</ItemTitle>
          <ItemDescription>The focus, role and keyboard are in every component of a library.</ItemDescription>
        </ItemContent>
        <ItemEnd>
          <span class="mono text-sm">18 KB</span>
        </ItemEnd>
      </Item>

      <Item variant="muted" disabled>
        <ItemStart>
          <Settings class="size-4" aria-hidden="true" />
        </ItemStart>
        <ItemContent>
          <ItemTitle>Group settings</ItemTitle>
          <ItemDescription>Not available while the reception’s on.</ItemDescription>
        </ItemContent>
        <ItemEnd>—</ItemEnd>
      </Item>
    </ItemGroup>
  );
}
