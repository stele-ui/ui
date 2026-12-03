import { createEffect, createSignal, createUniqueId, For, Show } from "solid-js";
import {
  Activity, CalendarDays, Files, FolderKanban, House, Inbox, ListTodo,
  MailPlus, Search, Settings, ShieldCheck, Star, Users,
} from "lucide-solid";
import {
  Callout, CalloutDescription, CalloutTitle, Sidebar, SidebarContent,
  SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarSeparator, SidebarTrigger,
  useSidebar, type SidebarCollapsible,
} from "@stele-ui/ui";
import type { Locale } from "../../lib/i18n";

const destinations = {
  overview: {
    icon: House,
    label: { ru: "Обзор", canonical: "Overview", en: "Overview" },
    description: { ru: "Сводка работы команды и последние изменения в проектах.", canonical: "A summary of team activity and recent project changes.", en: "A summary of team activity and recent project changes." },
  },
  projects: {
    icon: FolderKanban,
    label: { ru: "Проекты", canonical: "Projects", en: "Projects" },
    description: { ru: "Текущие проекты команды и их сроки.", canonical: "The team’s current projects and their deadlines.", en: "The team’s current projects and their deadlines." },
  },
  inbox: {
    icon: Inbox,
    label: { ru: "Входящие", canonical: "Inbox", en: "Inbox" },
    description: { ru: "Новые комментарии, упоминания и запросы на согласование.", canonical: "New comments, mentions, and approval requests.", en: "New comments, mentions, and approval requests." },
  },
  search: {
    icon: Search,
    label: { ru: "Поиск", canonical: "Search", en: "Search" },
    description: { ru: "Поиск по документам, проектам и участникам.", canonical: "Find documents, projects, and people.", en: "Find documents, projects, and people." },
  },
  favorites: {
    icon: Star,
    label: { ru: "Избранное", canonical: "Favorites", en: "Favorites" },
    description: { ru: "Документы и проекты, к которым вы часто возвращаетесь.", canonical: "Documents and projects you return to often.", en: "Documents and projects you return to often." },
  },
  files: {
    icon: Files,
    label: { ru: "Файлы", canonical: "Files", en: "Files" },
    description: { ru: "Материалы и документы, которыми поделилась команда.", canonical: "Assets and documents shared by your team.", en: "Assets and documents shared by your team." },
  },
  tasks: {
    icon: ListTodo,
    label: { ru: "Задачи", canonical: "Tasks", en: "Tasks" },
    description: { ru: "Задачи проекта, ответственные и сроки.", canonical: "Project tasks, assignees, and due dates.", en: "Project tasks, assignees, and due dates." },
  },
  calendar: {
    icon: CalendarDays,
    label: { ru: "Календарь", canonical: "Calendar", en: "Calendar" },
    description: { ru: "Встречи команды, контрольные даты и сроки проекта.", canonical: "Team meetings, milestones, and project deadlines.", en: "Team meetings, milestones, and project deadlines." },
  },
  activity: {
    icon: Activity,
    label: { ru: "Активность", canonical: "Activity", en: "Activity" },
    description: { ru: "Недавние правки, комментарии и завершённые задачи.", canonical: "Recent edits, comments, and completed tasks.", en: "Recent edits, comments, and completed tasks." },
  },
  team: {
    icon: Users,
    label: { ru: "Участники", canonical: "Members", en: "Members" },
    description: { ru: "Участники рабочего пространства и их роли.", canonical: "Workspace members and their roles.", en: "Workspace members and their roles." },
  },
  invitations: {
    icon: MailPlus,
    label: { ru: "Приглашения", canonical: "Invitations", en: "Invitations" },
    description: { ru: "Приглашения и ответы будущих участников.", canonical: "Invitations and responses from prospective members.", en: "Invitations and responses from prospective members." },
  },
  access: {
    icon: ShieldCheck,
    label: { ru: "Журнал доступа", canonical: "Access log", en: "Access log" },
    description: { ru: "История входов и изменений прав доступа.", canonical: "A history of sign-ins and permission changes.", en: "A history of sign-ins and permission changes." },
  },
  settings: {
    icon: Settings,
    label: { ru: "Настройки", canonical: "Settings", en: "Settings" },
    description: { ru: "Параметры рабочего пространства и уведомлений.", canonical: "Workspace and notification preferences.", en: "Workspace and notification preferences." },
  },
};

type Destination = keyof typeof destinations;

type NavigationGroup = {
  label?: Record<Locale, string>;
  items: Destination[];
};

const navigation: Record<SidebarCollapsible, { icons: boolean; groups: NavigationGroup[] }> = {
  none: {
    icons: false,
    groups: [
      { label: { ru: "Рабочее пространство", canonical: "Workspace", en: "Workspace" }, items: ["overview", "projects", "files", "activity"] },
      { label: { ru: "Команда и доступ", canonical: "Team and access", en: "Team and access" }, items: ["team", "invitations", "access"] },
      { label: { ru: "Управление", canonical: "Administration", en: "Administration" }, items: ["settings"] },
    ],
  },
  icon: {
    icons: true,
    groups: [{ items: ["overview", "inbox", "search", "favorites", "files", "team", "settings"] }],
  },
  offcanvas: {
    icons: true,
    groups: [
      { label: { ru: "Проект", canonical: "Project", en: "Project" }, items: ["overview", "tasks", "calendar", "files", "activity"] },
      { label: { ru: "Команда", canonical: "Team", en: "Team" }, items: ["team", "invitations", "settings"] },
    ],
  },
};

function SidebarLayout(props: { mode: SidebarCollapsible; locale: Locale }) {
  const isRussian = props.locale === "ru";
  const { isMobile, open, openMobile, setOpenMobile } = useSidebar();
  const [active, setActive] = createSignal<Destination>("overview");
  const current = () => destinations[active()];
  const menu = () => navigation[props.mode];
  const navId = createUniqueId();
  const showingMobilePanel = () => isMobile() && openMobile();
  const expanded = () => isMobile() ? openMobile() : open();
  let openButton: HTMLButtonElement | undefined;
  let closeButton: HTMLButtonElement | undefined;

  const selectDestination = (destination: Destination) => {
    setActive(destination);
    if (showingMobilePanel()) setOpenMobile(false);
  };
  const navLabel = isRussian ? "Навигация по рабочему пространству" : "Workspace navigation";

  createEffect((wasOpen: boolean) => {
    const isOpen = showingMobilePanel();
    if (isOpen) closeButton?.focus();
    if (wasOpen && !isOpen) openButton?.focus();
    return isOpen;
  }, false);

  return (
    <div
      class="flex min-h-[20rem] w-full"
      onKeyDown={(event) => {
        if (event.key === "Escape" && showingMobilePanel()) {
          event.stopPropagation();
          setOpenMobile(false);
        }
      }}
    >
      <Sidebar
        side={props.mode === "offcanvas" ? "end" : "start"}
        aria-label={navLabel}
        class={props.mode === "offcanvas" ? "order-last" : undefined}
        inert={isMobile() && !openMobile()}
      >
        <SidebarHeader>
          <span class="grid size-7 shrink-0 place-items-center rounded-xs bg-primary font-mono text-primary-foreground" aria-hidden="true">F</span>
          <span class="truncate font-bold group-data-[collapsible=icon]/sidebar:sr-only">Fieldnote</span>
          <Show when={isMobile()}>
            <SidebarTrigger ref={closeButton} class="ms-auto" aria-label={isRussian ? "Закрыть панель" : "Close sidebar"} />
          </Show>
        </SidebarHeader>
        <SidebarContent class="group-data-[collapsible=icon]/sidebar:px-1.5">
          <nav aria-label={navLabel} class="flex flex-col gap-3">
            <For each={menu().groups}>
              {(group, index) => {
                const labelId = () => `${navId}-group-${index()}`;
                return (
                  <>
                    <Show when={index() > 0}><SidebarSeparator /></Show>
                    <SidebarGroup
                      role={group.label ? "group" : undefined}
                      aria-labelledby={group.label ? labelId() : undefined}
                    >
                      <Show when={group.label}>
                        {(label) => <SidebarGroupLabel id={labelId()}>{label()[props.locale]}</SidebarGroupLabel>}
                      </Show>
                      <SidebarMenu>
                        <For each={group.items}>
                          {(id) => {
                            const item = destinations[id];
                            const label = () => item.label[props.locale];
                            return (
                              <SidebarMenuItem>
                                <SidebarMenuButton
                                  active={active() === id}
                                  tooltip={menu().icons ? label() : undefined}
                                  onClick={() => selectDestination(id)}
                                >
                                  <Show when={menu().icons}>
                                    <item.icon class="size-4" aria-hidden="true" />
                                  </Show>
                                  <span>{label()}</span>
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            );
                          }}
                        </For>
                      </SidebarMenu>
                    </SidebarGroup>
                  </>
                );
              }}
            </For>
          </nav>
        </SidebarContent>
      </Sidebar>

      <div class="min-w-0 flex-1 bg-background" inert={showingMobilePanel()}>
        <div class="flex min-h-header items-center gap-2 border-b border-border bg-card px-3 sm:px-4">
          <Show when={props.mode !== "none" || isMobile()}>
            <SidebarTrigger
              ref={openButton}
              aria-label={expanded() ? (isRussian ? "Свернуть панель" : "Collapse sidebar") : (isRussian ? "Развернуть панель" : "Expand sidebar")}
            />
          </Show>
          <span class="font-semibold">{current().label[props.locale]}</span>
        </div>
        <div class="p-3 sm:p-5">
          <Callout>
            <CalloutTitle>{current().label[props.locale]}</CalloutTitle>
            <CalloutDescription>{current().description[props.locale]}</CalloutDescription>
          </Callout>
        </div>
      </div>
    </div>
  );
}

export function SidebarsBlock(props: { locale: Locale; layout: string }) {
  const mode = (): SidebarCollapsible => {
    if (props.layout === "icon" || props.layout === "offcanvas") return props.layout;
    return "none";
  };

  return (
    <SidebarProvider collapsible={mode()} defaultOpen={mode() !== "icon"} class="min-h-0 overflow-hidden rounded-lg">
      <SidebarLayout mode={mode()} locale={props.locale} />
    </SidebarProvider>
  );
}
