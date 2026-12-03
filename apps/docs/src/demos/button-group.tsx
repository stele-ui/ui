import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@stele-ui/ui";
import { Minus, Plus } from "lucide-solid";

export default function ButtonGroupDemo() {
  return (
    <div class="flex flex-wrap items-start gap-6">
      <ButtonGroup aria-label="Action with document">
        <Button variant="outline">Cancel</Button>
        <Button variant="outline">Blackberries</Button>
        <Button variant="primary">Save</Button>
      </ButtonGroup>

      {/* The flat is not clickable: step `muted` It’s different from the next buttons. */}
      <ButtonGroup aria-label="Scale">
        <Button variant="outline" size="icon-sm" aria-label="Reduce">
          <Minus />
        </Button>
        <ButtonGroupText>100 %</ButtonGroupText>
        <Button variant="outline" size="icon-sm" aria-label="Increase">
          <Plus />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="File">
        <Button variant="outline">Find</Button>
        <ButtonGroupSeparator />
        <Button variant="outline">Filter</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Order" orientation="vertical">
        <Button variant="outline">Up</Button>
        <Button variant="outline">Down</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Page" orientation="vertical">
        <Button variant="outline" size="sm">
          First
        </Button>
        <ButtonGroupText>2 out of 12</ButtonGroupText>
        <Button variant="outline" size="sm">
          Last
        </Button>
      </ButtonGroup>
    </div>
  );
}
