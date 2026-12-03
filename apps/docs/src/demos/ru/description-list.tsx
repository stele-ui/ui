import { DescriptionItem, DescriptionList, Tag } from "@stele-ui/ui";

export default function DescriptionListDemo() {
  return (
    <DescriptionList>
      <DescriptionItem term="Стек">SolidJS 1.9, TypeScript 6</DescriptionItem>
      <DescriptionItem term="Стили">Tailwind CSS v4, токены в theme.css</DescriptionItem>
      <DescriptionItem term="Примитивы">@kobalte/core 0.13</DescriptionItem>
      <DescriptionItem term="Иконки">lucide-solid</DescriptionItem>
      <DescriptionItem term="Базовый кегль">14px, минимум в ките — тоже 14px</DescriptionItem>
      <DescriptionItem term="Радиусы">2px для плашек, 4px для контролов</DescriptionItem>
      <DescriptionItem term="Метки">
        <div class="flex flex-wrap gap-2">
          <Tag>Монохром</Tag>
          <Tag variant="ghost">Hairline</Tag>
        </div>
      </DescriptionItem>
      <DescriptionItem term="Лицензия" />
    </DescriptionList>
  );
}
