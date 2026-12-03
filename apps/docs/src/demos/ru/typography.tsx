import { Typography } from "@stele-ui/ui";

export default function TypographyDemo() {
  return (
    <Typography class="max-w-[65ch]">
      <h2>Монохромная иерархия</h2>
      <p>
        Ступени серого вместо цвета, hairline-границы 1px и вес шрифта вместо акцентов.
        Ссылки подчёркиваются цветом <a href="/docs/theming">muted-foreground</a>, а на
        наведении — цветом текста.
      </p>

      <h3>Правила набора</h3>
      <ul>
        <li>
          Базовый кегль — 14px, ниже не опускается ничто.
          <ul>
            <li>Технические подписи набираются капсом и разрядкой, а не уменьшением размера.</li>
          </ul>
        </li>
        <li>Заголовки: h1 — 24px, h2 — 20px, h3 — 17px, с h4 кегль не растёт.</li>
      </ul>
      <ol>
        <li>
          Поставьте токены из <code>theme.css</code>.
        </li>
        <li>
          Соберите страницу из <code>Container</code> и <code>Section</code>.
        </li>
      </ol>

      <blockquote>Тень — не декор, а признак слоя над страницей.</blockquote>

      <h4>Четвёртый уровень</h4>
      <p>
        Уровни ниже третьего различаются весом и цветом: клавиша <kbd>Esc</kbd> закрывает
        слой и возвращает фокус, а имена файлов живут на плашке <code>--tag-bg</code>.
      </p>

      <pre>
        <code>{`const ratios = ["video", "square", "photo"];\nconst wide = ratios.at(-1);`}</code>
      </pre>

      <hr />

      <table>
        <thead>
          <tr>
            <th>Элемент</th>
            <th>Кегль</th>
            <th>Вес</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Текст</td>
            <td class="mono">14px</td>
            <td class="mono">400</td>
          </tr>
          <tr>
            <td>h3</td>
            <td class="mono">17px</td>
            <td class="mono">700</td>
          </tr>
          <tr>
            <td>h6</td>
            <td class="mono">14px</td>
            <td class="mono">600</td>
          </tr>
        </tbody>
      </table>
    </Typography>
  );
}
