import { Search } from "lucide-solid";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
} from "@stele-ui/ui";

export default function InputGroupDemo() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <FieldLabel>Catalogue Search</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <Input placeholder="Component name" />
          <InputGroupAddon align="end">
            <InputGroupButton>Find</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>Icon, field, and button, one frame.</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Value of licence</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>₽</InputGroupText>
          </InputGroupAddon>
          <Input type="number" placeholder="0" class="font-mono" />
          <InputGroupAddon align="end" divider>
            <InputGroupText>per year</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>The divider separates the unit of measurement from the field.</FieldDescription>
      </Field>

      <Field invalid>
        <FieldLabel>Address of documentation</FieldLabel>
        <InputGroup invalid>
          <InputGroupAddon divider>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <Input value="stele ui" />
        </InputGroup>
        <FieldError>The gap is a letter, a figure, and a hyphen.</FieldError>
      </Field>

      <Field>
        <FieldLabel>Articule</FieldLabel>
        <InputGroup size="sm">
          <InputGroupAddon>
            <InputGroupText>SKU</InputGroupText>
          </InputGroupAddon>
          <Input value="A-4412" class="font-mono" />
        </InputGroup>
        <FieldDescription>The aggregate size is 28px for dense tables and panels.</FieldDescription>
      </Field>

      <Field disabled>
        <FieldLabel>Leaks</FieldLabel>
        <InputGroup>
          <Input value="STELE-2026" />
          <InputGroupAddon align="end">
            <InputGroupText>applied</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  );
}
