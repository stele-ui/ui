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
        <FieldLabel>Поиск по каталогу</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <Input placeholder="Название компонента" />
          <InputGroupAddon align="end">
            <InputGroupButton>Найти</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>Иконка, поле и кнопка — в одной рамке.</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Стоимость лицензии</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>₽</InputGroupText>
          </InputGroupAddon>
          <Input type="number" placeholder="0" class="font-mono" />
          <InputGroupAddon align="end" divider>
            <InputGroupText>в год</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>Разделитель отделяет единицу измерения от поля.</FieldDescription>
      </Field>

      <Field invalid>
        <FieldLabel>Адрес документации</FieldLabel>
        <InputGroup invalid>
          <InputGroupAddon divider>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <Input value="stele ui" />
        </InputGroup>
        <FieldError>В адресе пробел — допустимы буквы, цифры и дефис.</FieldError>
      </Field>

      <Field>
        <FieldLabel>Артикул</FieldLabel>
        <InputGroup size="sm">
          <InputGroupAddon>
            <InputGroupText>SKU</InputGroupText>
          </InputGroupAddon>
          <Input value="A-4412" class="font-mono" />
        </InputGroup>
        <FieldDescription>Компактный размер — 28px: для плотных таблиц и панелей.</FieldDescription>
      </Field>

      <Field disabled>
        <FieldLabel>Промокод</FieldLabel>
        <InputGroup>
          <Input value="STELE-2026" />
          <InputGroupAddon align="end">
            <InputGroupText>применён</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  );
}
