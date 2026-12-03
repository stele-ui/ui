import { Avatar, AvatarGroup, AvatarGroupCount } from "@stele-ui/ui";

// NASA portraits: Sources are listed on the component page.
const SALLY_RIDE = new URL("./avatar-assets/sally-ride.jpg", import.meta.url).href;
const MAE_JEMISON = new URL("./avatar-assets/mae-jemison.jpg", import.meta.url).href;

export default function AvatarDemo() {
  return (
    <div class="flex flex-col gap-6">
      <div class="flex items-center gap-3">
        <Avatar alt="Anna Petrov" size="sm" />
        <Avatar alt="Ivan Sergeyev" size="md" status="online" />
        <Avatar alt="Peter of the Kuznets" size="lg" status="busy" />
      </div>

      <div class="flex items-center gap-3">
        <Avatar src={SALLY_RIDE} alt="Sally Reid" size="lg" shape="circle" />
        <Avatar src={MAE_JEMISON} alt="May Jamison" size="lg" />
        <Avatar fallback="ST" alt="Stele UI" size="lg" shape="circle" />
      </div>

      <AvatarGroup aria-label="Project participants">
        <Avatar src={SALLY_RIDE} alt="Sally Reid" />
        <Avatar src={MAE_JEMISON} alt="May Jamison" />
        <Avatar alt="Anna Petrov" />
        <AvatarGroupCount>+5</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
