import { createMemo, createSignal, For, Match, Show, Switch } from "solid-js";
import { Box, Globe, Layers, Search, Server, Terminal } from "lucide-solid";
import {
  Avatar, Badge, Card, Input, NativeSelect, NativeSelectOption, Stat,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@stele-ui/ui";
import type { Locale } from "../../lib/i18n";
import { BlockHeader } from "./block-header";

type Environment = "production" | "preview";
type Deployment = "live" | "building" | "failed";

const projects = [
  { name: "Storefront", repo: "studio/storefront", icon: Globe, env: "production", state: "live", date: 29, author: "Maya Chen" },
  { name: "Payments API", repo: "studio/payments-api", icon: Terminal, env: "production", state: "live", date: 29, author: "Leo Martin" },
  { name: "Customer Portal", repo: "studio/customer-portal", icon: Layers, env: "preview", state: "building", date: 29, author: "Nina Ortiz" },
  { name: "Webhook Worker", repo: "studio/webhook-worker", icon: Server, env: "production", state: "live", date: 28, author: "Maya Chen" },
  { name: "Docs", repo: "studio/docs-site", icon: Box, env: "preview", state: "failed", date: 27, author: "Omar Ali" },
] satisfies { name: string; repo: string; icon: typeof Box; env: Environment; state: Deployment; date: number; author: string }[];

const environments = [
  { id: "production", label: "Production" },
  { id: "preview", label: "Preview" },
] as const;

const states = {
  live: { ru: "Работает", canonical: "Live", en: "Live", variant: "success" },
  building: { ru: "Сборка", canonical: "Building", en: "Building", variant: "warning" },
  failed: { ru: "Ошибка", canonical: "Error", en: "Failed", variant: "destructive" },
} as const;

export function SaasBlock(props: { locale: Locale; layout: string }) {
  const isRussian = props.locale === "ru";
  const formatLocale = isRussian ? "ru-RU" : "en-US";
  const [query, setQuery] = createSignal("");
  const [environment, setEnvironment] = createSignal("all");
  const filtered = createMemo(() => {
    const term = query().trim().toLowerCase();
    return projects.filter((project) =>
      (environment() === "all" || project.env === environment()) &&
      `${project.name} ${project.repo}`.toLowerCase().includes(term),
    );
  });
  const date = new Intl.DateTimeFormat(formatLocale, { day: "numeric", month: "short", timeZone: "UTC" });
  const labels = isRussian ? ["Проект", "Окружение", "Статус", "Последняя сборка"] : ["Project", "Environment", "Status", "Last deployment"];

  const projectCard = (project: typeof projects[number], showEnvironment = true) => (
    <Card variant="bordered" class="h-full min-w-0 gap-3 p-3 sm:p-4">
      <div class="flex items-start gap-3">
        <span class="grid size-control-md shrink-0 place-items-center rounded-xs border border-border bg-muted">
          <project.icon class="size-4" aria-hidden="true" />
        </span>
        <div class="min-w-0">
          <p class="font-bold">{project.name}</p>
          <p class="mono break-all text-muted-foreground">{project.repo}</p>
        </div>
      </div>
      <div class="flex flex-wrap gap-2">
        <Show when={showEnvironment}>
          <Badge variant="outline">{project.env === "production" ? "Production" : "Preview"}</Badge>
        </Show>
        <Badge variant={states[project.state].variant}>{states[project.state][props.locale]}</Badge>
      </div>
      <p class="mt-auto border-t border-border pt-3 text-sm text-muted-foreground">
        {date.format(new Date(Date.UTC(2026, 8, project.date)))} · {project.author}
      </p>
    </Card>
  );

  const projectTable = () => (
    <div class="overflow-x-auto" role="region" tabIndex={0} aria-label={isRussian ? "Список проектов" : "Project list"}>
      <Table class="min-w-max" aria-label={isRussian ? "Проекты Relay" : "Relay projects"}>
        <TableHeader class="[&_[data-slot=table-head]]:static">
          <TableRow><For each={labels}>{(label) => <TableHead scope="col">{label}</TableHead>}</For></TableRow>
        </TableHeader>
        <TableBody>
          <For each={filtered()}>
            {(project) => (
              <TableRow>
                <TableCell>
                  <div class="flex items-center gap-3">
                    <span class="grid size-8 shrink-0 place-items-center rounded-xs border border-border bg-muted">
                      <project.icon class="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div class="font-semibold">{project.name}</div>
                      <div class="mono text-muted-foreground">{project.repo}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell><Badge variant="outline">{project.env === "production" ? "Production" : "Preview"}</Badge></TableCell>
                <TableCell><Badge variant={states[project.state].variant}>{states[project.state][props.locale]}</Badge></TableCell>
                <TableCell>
                  <div>{date.format(new Date(Date.UTC(2026, 8, project.date)))}</div>
                  <div class="text-muted-foreground">{project.author}</div>
                </TableCell>
              </TableRow>
            )}
          </For>
        </TableBody>
      </Table>
    </div>
  );

  return (
    <>
      <BlockHeader brand="Relay" section={isRussian ? "Консоль развёртывания" : "Deployment console"}>
        <div class="flex items-center gap-2 text-sm font-medium">
          <Avatar size="sm" fallback="ST" aria-hidden="true" />
          Studio North
        </div>
      </BlockHeader>
      <div class="space-y-4 bg-background p-3 sm:p-5 lg:p-6">
        <div>
          <h3 class="text-2xl font-bold tracking-tight">{isRussian ? "Проекты" : "Projects"}</h3>
          <p class="mt-1 text-sm text-muted-foreground">
            {isRussian ? "Окружения и последние сборки команды Studio North" : "Studio North environments and recent deployments"}
          </p>
        </div>
        <div class="grid gap-2 sm:grid-cols-3 sm:gap-3">
          <Card variant="bordered" class="p-4"><Stat label={isRussian ? "Всего проектов" : "Projects"} value={projects.length} /></Card>
          <Card variant="bordered" class="p-4"><Stat label={isRussian ? "В продакшене" : "Production"} value={projects.filter((project) => project.env === "production").length} /></Card>
          <Card variant="bordered" class="p-4"><Stat label={isRussian ? "Ошибки сборки" : "Failed deployments"} value={projects.filter((project) => project.state === "failed").length} /></Card>
        </div>
        <Card variant="bordered">
          <div class="flex flex-wrap gap-2 p-3 sm:p-4">
            <div class="relative w-full sm:max-w-xs">
              <Search class="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input type="search" class="ps-9" aria-label={isRussian ? "Поиск проектов" : "Search projects"} placeholder={isRussian ? "Поиск проектов…" : "Search projects…"} value={query()} onInput={(event) => setQuery(event.currentTarget.value)} />
            </div>
            <NativeSelect
              aria-label={isRussian ? "Окружение" : "Environment"}
              wrapperClass="sm:w-48"
              value={environment()}
              onChange={(event) => setEnvironment(event.currentTarget.value)}
            >
              <NativeSelectOption value="all">{isRussian ? "Все окружения" : "All environments"}</NativeSelectOption>
              <NativeSelectOption value="production">Production</NativeSelectOption>
              <NativeSelectOption value="preview">Preview</NativeSelectOption>
            </NativeSelect>
          </div>
        </Card>
        <Show when={filtered().length > 0} fallback={
          <p role="status" class="rounded-md border border-border bg-card p-5 text-muted-foreground">
            {isRussian ? "Проекты не найдены." : "No matching projects."}
          </p>
        }>
          <Switch>
            <Match when={props.layout === "cards"}>
              <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <For each={filtered()}>{(project) => <li>{projectCard(project)}</li>}</For>
              </ul>
            </Match>
            <Match when={props.layout === "environments"}>
              <div class="grid gap-3 md:grid-cols-2">
                <For each={environments.filter((item) => environment() === "all" || environment() === item.id)}>
                  {(item) => {
                    const list = () => filtered().filter((project) => project.env === item.id);
                    return (
                      <section class="min-w-0 rounded-md border border-border bg-muted p-3 sm:p-4">
                        <div class="mb-3 flex items-center justify-between gap-2">
                          <h4 class="text-base font-bold">{item.label}</h4>
                          <Badge variant="outline">{list().length}</Badge>
                        </div>
                        <Show when={list().length} fallback={<p class="px-1 text-sm text-muted-foreground">{isRussian ? "Нет совпадений" : "No matches"}</p>}>
                          <ul class="grid gap-2">
                            <For each={list()}>{(project) => <li>{projectCard(project, false)}</li>}</For>
                          </ul>
                        </Show>
                      </section>
                    );
                  }}
                </For>
              </div>
            </Match>
            <Match when={props.layout === "table"}>
              <Card variant="bordered">{projectTable()}</Card>
            </Match>
          </Switch>
        </Show>
      </div>
    </>
  );
}
