import { Folder } from "lucide-solid";
import {
  DirectionProvider,
  Item,
  ItemContent,
  ItemDescription,
  ItemEnd,
  ItemGroup,
  ItemStart,
  ItemTitle,
  Stack,
  useDirection,
  type Direction,
} from "@stele-ui/ui";

/** What the context sees is the same direction that’s worth the attribute `dir`. */
function DirectionReadout() {
  const dir = useDirection();
  return <span class="label-mono">dir = {dir()}</span>;
}

/* The same set of whales in two directions: no component
   The layout is a logical one. */
function DirectionSample(props: { dir: Direction }) {
  return (
    <DirectionProvider dir={props.dir}>
      <Stack gap="sm" class="rounded-md border border-border bg-card p-4">
        <DirectionReadout />

        <ItemGroup>
          <Item variant="bordered" interactive>
            <ItemStart>
              <Folder class="size-4" aria-hidden="true" />
            </ItemStart>
            <ItemContent>
              <ItemTitle>Library Contract</ItemTitle>
              <ItemDescription>Rules that do not cross groups by file.</ItemDescription>
            </ItemContent>
            <ItemEnd>
              <span class="mono text-sm">12 KB</span>
            </ItemEnd>
          </Item>
        </ItemGroup>

        <div class="border-s-2 border-foreground ps-3 text-sm text-muted-foreground">
          Boundary <span class="mono">border-s-2</span> and derogation{" "}
          <span class="mono">ps-3</span> - on the side of the letter.
        </div>
      </Stack>
    </DirectionProvider>
  );
}

export default function DirectionDemo() {
  return (
    <Stack gap="lg">
      <DirectionSample dir="ltr" />
      <DirectionSample dir="rtl" />

      <p class="text-sm text-muted-foreground">
        The guide is visible for the frame and background at the block inside
        properties <span class="mono">ms-*</span>, <span class="mono">me-*</span> and{" "}
        <span class="mono">text-start</span> read <span class="mono">dir</span> I’m not sure.
      </p>
    </Stack>
  );
}
