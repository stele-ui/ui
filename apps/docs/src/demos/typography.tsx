import { Typography } from "@stele-ui/ui";

export default function TypographyDemo() {
  return (
    <Typography class="max-w-[65ch]">
      <h2>Monochrome hierarchy</h2>
      <p>
        Gray level instead of color, hailine border 1px and the weight of font instead of accents.
        References are underlined in color <a href="/docs/theming">muted-foreground</a>, and at
        The color of the text is the orientation.
      </p>

      <h3>Recruitment rules</h3>
      <ul>
        <li>
          The base keg is 14px, and nothing lower.
          <ul>
            <li>Technical signatures are collected by a cap and discharge, not a smaller one.</li>
          </ul>
        </li>
        <li>The titles are h1 to 24px, h2 to 20px, h3 to 17px, and h4 kegle does not grow.</li>
      </ul>
      <ol>
        <li>
          Put the currents in <code>theme.css</code>.
        </li>
        <li>
          Collect a page from <code>Container</code> and <code>Section</code>.
        </li>
      </ol>

      <blockquote>The shadow is not decor, but a sign of the layer above the page.</blockquote>

      <h4>Level 4</h4>
      <p>
        Levels below 3 differ in weight and colour: key <kbd>Esc</kbd> Closes
        The layer and the focus is back, and the file names live on the cape <code>--tag-bg</code>.
      </p>

      <pre>
        <code>{`const ratios = ["video", "square", "photo"];\nconst wide = ratios.at(-1);`}</code>
      </pre>

      <hr />

      <table>
        <thead>
          <tr>
            <th>Element</th>
            <th>Kegl</th>
            <th>Weight</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Text</td>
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
