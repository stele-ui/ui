# Stele UI agent skill

This skill covers installation, Tailwind configuration, theming, and component composition. Use the generated reference to verify public export names.

| File | Purpose |
| --- | --- |
| [SKILL.md](./SKILL.md) | Usage and accessibility guidance |
| [reference.md](./reference.md) | Public exports and links to component documentation |
| [build-reference.mjs](./scripts/build-reference.mjs) | Reference generator and example import checks |
| [Form example](./examples/form.tsx) | Fields and form controls |
| [Dialog example](./examples/dialog.tsx) | Controlled confirmation dialog |
| [Table example](./examples/table.tsx) | Table with a status badge and row action |

## Install

Copy the skill folder into your agent's skill directory. For DeepSeek Harness, use one of these commands from the product repository root:

```bash
cp -R skills/stele-ui ~/.dsh/skills/stele-ui
ln -s "$(pwd)/skills/stele-ui" ~/.dsh/skills/stele-ui
```

Start a new session or reload the skill directory. Claude Code uses `.claude/skills/stele-ui/` in a project or `~/.claude/skills/stele-ui/` for a user-wide installation. Compatible tools can load the YAML front matter in `SKILL.md` directly.

## Update the reference

Run `pnpm gen` after component changes, then regenerate the skill reference:

```bash
node skills/stele-ui/scripts/build-reference.mjs
node skills/stele-ui/scripts/build-reference.mjs --check
```

The generator requires Node.js 20+. Use `--strict` to fail when an example imports an unknown name. If a component or export is missing, verify the registry and choose an existing component or document the gap.
