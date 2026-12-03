import { DescriptionItem, DescriptionList, Tag } from "@stele-ui/ui";

export default function DescriptionListDemo() {
  return (
    <DescriptionList>
      <DescriptionItem term="Stack">SolidJS 1.9, TypeScript 6</DescriptionItem>
      <DescriptionItem term="Steeles">Tailwind CSS v4, currents in the.css</DescriptionItem>
      <DescriptionItem term="Primitives">@kobalte/core 0.13</DescriptionItem>
      <DescriptionItem term="Iconki">lucide-solid</DescriptionItem>
      <DescriptionItem term="Basic kegle">14px, minimum cetacean -- 14px, too</DescriptionItem>
      <DescriptionItem term="Radios">2px for caps, 4px for counter-heads</DescriptionItem>
      <DescriptionItem term="Marks">
        <div class="flex flex-wrap gap-2">
          <Tag>Monochrome</Tag>
          <Tag variant="ghost">Hairline</Tag>
        </div>
      </DescriptionItem>
      <DescriptionItem term="Licensing" />
    </DescriptionList>
  );
}
