import { Avatar, AvatarGroup, AvatarGroupCount } from "@stele-ui/ui";

// Портреты NASA. Источники указаны на странице компонента.
const SALLY_RIDE = new URL("../avatar-assets/sally-ride.jpg", import.meta.url).href;
const MAE_JEMISON = new URL("../avatar-assets/mae-jemison.jpg", import.meta.url).href;

export default function AvatarDemo() {
  return (
    <div class="flex flex-col gap-6">
      <div class="flex items-center gap-3">
        <Avatar alt="Анна Петрова" size="sm" />
        <Avatar alt="Иван Сергеев" size="md" status="online" />
        <Avatar alt="Пётр Кузнецов" size="lg" status="busy" />
      </div>

      <div class="flex items-center gap-3">
        <Avatar src={SALLY_RIDE} alt="Салли Райд" size="lg" shape="circle" />
        <Avatar src={MAE_JEMISON} alt="Мэй Джемисон" size="lg" />
        <Avatar fallback="ST" alt="Stele UI" size="lg" shape="circle" />
      </div>

      <AvatarGroup aria-label="Участники проекта">
        <Avatar src={SALLY_RIDE} alt="Салли Райд" />
        <Avatar src={MAE_JEMISON} alt="Мэй Джемисон" />
        <Avatar alt="Анна Петрова" />
        <AvatarGroupCount>+5</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
