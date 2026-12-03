import { createSignal, For, Match, Show, Switch } from "solid-js";
import { ArrowDownLeft, ArrowUpRight, CalendarDays } from "lucide-solid";
import {
  Badge, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Chart,
  NativeSelect, NativeSelectOption, Pagination,
  Stat, Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@stele-ui/ui";
import type { Locale } from "../../lib/i18n";
import { BlockHeader } from "./block-header";

const periods = {
  quarter: {
    months: [6, 7, 8],
    income: [24.8, 29.2, 34.6],
    expenses: [15.3, 17.4, 18.2],
    categories: [28.2, 15.6, 7.1],
  },
  half: {
    months: [3, 4, 5, 6, 7, 8],
    income: [16.4, 19.8, 18.2, 24.8, 29.2, 34.6],
    expenses: [11.4, 13.1, 12.6, 15.3, 17.4, 18.2],
    categories: [48.6, 24.9, 14.5],
  },
};

const transactions = [
  { title: "Northwind Studio", detail: { ru: "Оплата счёта", canonical: "Invoice payment", en: "Invoice payment" }, date: 29, amount: 4800, settled: true },
  { title: "Raster Cloud", detail: { ru: "Инфраструктура", canonical: "Infrastructure", en: "Infrastructure" }, date: 27, amount: -960, settled: true },
  { title: "Form & Field", detail: { ru: "Оплата счёта", canonical: "Invoice payment", en: "Invoice payment" }, date: 25, amount: 2350, settled: false },
  { title: "Calder & Co.", detail: { ru: "Оплата счёта", canonical: "Invoice payment", en: "Invoice payment" }, date: 24, amount: 6200, settled: true },
  { title: "Paperplane Mail", detail: { ru: "Подписка", canonical: "Subscription", en: "Subscription" }, date: 23, amount: -145, settled: true },
  { title: "Lumen Research", detail: { ru: "Подрядчики", canonical: "Contractors", en: "Contractors" }, date: 22, amount: -1800, settled: true },
  { title: "Meridian Books", detail: { ru: "Оплата счёта", canonical: "Invoice payment", en: "Invoice payment" }, date: 21, amount: 3150, settled: true },
  { title: "Beacon Finance", detail: { ru: "Банковская комиссия", canonical: "Bank fee", en: "Bank fee" }, date: 20, amount: -36, settled: true },
  { title: "Sandstone Works", detail: { ru: "Аванс по проекту", canonical: "Project deposit", en: "Project deposit" }, date: 19, amount: 5200, settled: true },
  { title: "Workshop 14", detail: { ru: "Аренда офиса", canonical: "Office rent", en: "Office rent" }, date: 18, amount: -1250, settled: true },
  { title: "Juniper Systems", detail: { ru: "Возврат по счёту", canonical: "Invoice refund", en: "Invoice refund" }, date: 17, amount: -280, settled: false },
  { title: "Vale Design", detail: { ru: "Оплата счёта", canonical: "Invoice payment", en: "Invoice payment" }, date: 16, amount: 3400, settled: true },
  { title: "Clearline Hosting", detail: { ru: "Инфраструктура", canonical: "Infrastructure", en: "Infrastructure" }, date: 15, amount: -610, settled: true },
  { title: "Orbit Type", detail: { ru: "Лицензия на шрифты", canonical: "Font licensing", en: "Font licensing" }, date: 14, amount: -420, settled: true },
  { title: "Narrow Coast", detail: { ru: "Оплата счёта", canonical: "Invoice payment", en: "Invoice payment" }, date: 13, amount: 2750, settled: true },
  { title: "Assembly Payroll", detail: { ru: "Выплата зарплаты", canonical: "Payroll", en: "Payroll" }, date: 12, amount: -6800, settled: true },
  { title: "Fjord Analytics", detail: { ru: "Подписка", canonical: "Subscription", en: "Subscription" }, date: 11, amount: -190, settled: true },
  { title: "Common Room", detail: { ru: "Аванс по проекту", canonical: "Project deposit", en: "Project deposit" }, date: 10, amount: 4950, settled: true },
];

const transactionsPerPage = 5;
const transactionPages = Math.ceil(transactions.length / transactionsPerPage);

export function FinanceBlock(props: { locale: Locale; layout: string }) {
  const isRussian = props.locale === "ru";
  const formatLocale = isRussian ? "ru-RU" : "en-US";
  const [period, setPeriod] = createSignal<keyof typeof periods>("half");
  const [page, setPage] = createSignal(1);
  const isJournal = () => props.layout === "journal";
  const pageStart = () => (page() - 1) * transactionsPerPage;
  const pageEnd = () => Math.min(pageStart() + transactionsPerPage, transactions.length);
  const report = () => periods[period()];
  const money = new Intl.NumberFormat(formatLocale, {
    style: "currency", currency: "EUR", maximumFractionDigits: 0,
  });
  const decimal = new Intl.NumberFormat(formatLocale, { maximumFractionDigits: 1 });
  const monthLabel = new Intl.DateTimeFormat(formatLocale, { month: "short", timeZone: "UTC" });
  const transactionDate = new Intl.DateTimeFormat(formatLocale, { day: "numeric", month: "short", timeZone: "UTC" });
  const series = (values: number[]) => report().months.map((month, index) => ({
    label: monthLabel.format(new Date(Date.UTC(2026, month, 1))).replace(/\.$/, ""),
    value: values[index]!,
  }));
  const total = (values: number[]) => Math.round(values.reduce((sum, value) => sum + value, 0) * 1000);
  const income = () => total(report().income);
  const expenses = () => total(report().expenses);
  const unit = isRussian ? "тыс. €" : "€k";
  const categoryLabels = isRussian ? ["Команда", "Облако", "Прочее"] : ["Team", "Cloud", "Other"];

  const filters = () => (
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h3 class="text-2xl font-bold tracking-tight">{isRussian ? "Финансовый обзор" : "Financial overview"}</h3>
        <p class="mt-1 text-sm text-muted-foreground">
          {isRussian ? "Движение денег по счетам компании" : "Cash flow across company accounts"}
        </p>
      </div>
      <NativeSelect
        aria-label={isRussian ? "Отчётный период" : "Reporting period"}
        wrapperClass="sm:w-52"
        value={period()}
        onChange={(event) => setPeriod(event.currentTarget.value === "quarter" ? "quarter" : "half")}
      >
        <NativeSelectOption value="half">{isRussian ? "Апрель – сентябрь" : "April – September"}</NativeSelectOption>
        <NativeSelectOption value="quarter">{isRussian ? "Июль – сентябрь" : "July – September"}</NativeSelectOption>
      </NativeSelect>
    </div>
  );

  const metrics = () => (
    <div class={props.layout === "cashflow" ? "grid content-start gap-2 sm:grid-cols-3 lg:grid-cols-1" : "grid gap-2 sm:grid-cols-3 sm:gap-3"}>
      <Card variant="bordered" class="p-3 sm:p-4">
        <Stat label={isRussian ? "Чистый поток" : "Net cash flow"} value={money.format(income() - expenses())} />
      </Card>
      <Card variant="bordered" class="p-3 sm:p-4">
        <Stat label={isRussian ? "Поступления" : "Income"} value={money.format(income())} />
      </Card>
      <Card variant="bordered" class="p-3 sm:p-4">
        <Stat label={isRussian ? "Расходы" : "Expenses"} value={money.format(expenses())} />
      </Card>
    </div>
  );

  const cashFlow = () => (
    <Card variant="bordered" class="min-w-0">
      <CardHeader>
        <CardTitle>{isRussian ? "Денежный поток" : "Cash flow"}</CardTitle>
        <CardDescription>{isRussian ? "Поступления и расходы по месяцам" : "Monthly income and expenses"} · {unit}</CardDescription>
      </CardHeader>
      <CardContent>
        <Chart
          type="area"
          height={205}
          label={isRussian ? "Денежный поток, тыс. евро" : "Cash flow in thousands of euros"}
          data={series(report().income)}
          seriesLabel={isRussian ? "Поступления" : "Income"}
          comparison={{ label: isRussian ? "Расходы" : "Expenses", data: series(report().expenses) }}
          valueFormat={decimal.format}
        />
      </CardContent>
    </Card>
  );

  const spending = () => (
    <Card variant="bordered" class="min-w-0">
      <CardHeader>
        <CardTitle>{isRussian ? "Структура расходов" : "Expense breakdown"}</CardTitle>
        <CardDescription>{isRussian ? "Расходы по категориям" : "Spending by category"} · {unit}</CardDescription>
      </CardHeader>
      <CardContent>
        <Chart
          type="bar"
          tone="muted"
          height={205}
          label={isRussian ? "Расходы по категориям, тыс. евро" : "Expenses by category in thousands of euros"}
          data={report().categories.map((value, index) => ({ label: categoryLabels[index]!, value }))}
          valueFormat={decimal.format}
        />
      </CardContent>
    </Card>
  );

  const transactionsTable = () => (
    <Card variant="bordered" class="min-w-0">
      <CardHeader>
        <CardTitle id="ledger-transactions">
          <Show when={isJournal()} fallback={isRussian ? "Последние операции" : "Recent transactions"}>
            {isRussian ? "Журнал операций" : "Transaction journal"}
          </Show>
        </CardTitle>
      </CardHeader>
      <div class="overflow-x-auto" role="region" tabIndex={0} aria-labelledby="ledger-transactions">
        <Table aria-labelledby="ledger-transactions" class="min-w-max">
          <TableHeader class="[&_[data-slot=table-head]]:static">
            <TableRow>
              <TableHead scope="col">{isRussian ? "Операция" : "Transaction"}</TableHead>
              <TableHead scope="col">{isRussian ? "Дата" : "Date"}</TableHead>
              <TableHead scope="col">{isRussian ? "Статус" : "Status"}</TableHead>
              <TableHead scope="col" class="text-end">{isRussian ? "Сумма" : "Amount"}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <For each={transactions.slice(pageStart(), pageEnd())}>
              {(item) => {
                const Icon = item.amount > 0 ? ArrowDownLeft : ArrowUpRight;
                return (
                  <TableRow>
                    <TableCell>
                      <div class="flex items-center gap-3">
                        <span class="grid size-8 shrink-0 place-items-center rounded-md bg-muted"><Icon class="size-4" aria-hidden="true" /></span>
                        <div>
                          <div class="font-semibold">{item.title}</div>
                          <div class="text-muted-foreground">{item.detail[props.locale]}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell class="whitespace-nowrap">{transactionDate.format(new Date(Date.UTC(2026, 8, item.date)))}</TableCell>
                    <TableCell>
                      <Badge variant={item.settled ? "secondary" : "outline"}>
                        {item.settled ? (isRussian ? "Проведено" : "Settled") : (isRussian ? "Ожидается" : "Pending")}
                      </Badge>
                    </TableCell>
                    <TableCell class="mono text-end whitespace-nowrap">{item.amount > 0 ? "+" : ""}{money.format(item.amount)}</TableCell>
                  </TableRow>
                );
              }}
            </For>
          </TableBody>
        </Table>
      </div>
      <CardFooter class="flex-wrap gap-x-4 gap-y-2 border-t border-border px-2 py-2 sm:justify-between sm:px-3">
        <span role="status" aria-atomic="true" class="text-sm text-muted-foreground">
          {isRussian
            ? `${pageStart() + 1}–${pageEnd()} из ${transactions.length} операций`
            : `${pageStart() + 1}–${pageEnd()} of ${transactions.length} transactions`}
        </span>
        <Pagination
          count={transactionPages}
          page={page()}
          onPageChange={setPage}
          labels={{
            navigation: isRussian ? "Страницы операций" : "Transaction pages",
            previous: isRussian ? "Назад" : "Previous",
            next: isRussian ? "Вперёд" : "Next",
            page: (number) => isRussian ? `Страница ${number}` : `Page ${number}`,
          }}
          class="max-sm:w-full [&>ul]:justify-center max-sm:[&>ul]:gap-0.5
            max-sm:[&_button]:px-1 max-sm:[&_button>svg]:hidden max-sm:[&_[data-slot=pagination-item]]:size-control-sm"
        />
      </CardFooter>
    </Card>
  );

  return (
    <>
      <BlockHeader brand="Ledger" section={isRussian ? "Рабочее пространство" : "Workspace"}>
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays class="size-4" aria-hidden="true" />
          {isRussian ? "Отчёт за 2026 год" : "2026 reporting year"}
        </span>
      </BlockHeader>

      <div class="space-y-4 bg-background p-3 sm:p-5 lg:p-6">
        {filters()}
        <Switch>
          <Match when={props.layout === "cashflow"}>
            <div class="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
              {cashFlow()}
              {metrics()}
            </div>
            <div class="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              {spending()}
              {transactionsTable()}
            </div>
          </Match>
          <Match when={props.layout === "journal"}>
            <div class="grid items-start gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <div class="grid min-w-0 gap-3">
                {transactionsTable()}
                {metrics()}
              </div>
              <div class="grid min-w-0 gap-3">
                {cashFlow()}
                {spending()}
              </div>
            </div>
          </Match>
          <Match when={props.layout === "overview"}>
            {metrics()}
            <div class="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              {cashFlow()}
              {spending()}
            </div>
            {transactionsTable()}
          </Match>
        </Switch>
      </div>
    </>
  );
}
