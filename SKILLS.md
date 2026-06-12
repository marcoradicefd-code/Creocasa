# Skill & strumenti usati — setup su un nuovo PC

Elenco di tutte le **skill, plugin e strumenti** usati per costruire questo progetto, con i
comandi per reinstallarli su un altro computer (Claude Code).

> Le skill in Claude Code stanno in `~/.claude/skills/` (personali) o arrivano da **plugin**
> (`/plugin`). Gli MCP si configurano a parte. Qui sotto è diviso per metodo d'installazione.

---

## 1. Plugin di Claude Code (via `/plugin`)

Aggiungi prima i marketplace, poi installa i plugin. I marketplace effettivamente in uso:

```text
# Marketplace ufficiale Anthropic (superpowers, code-review, ecc.)
/plugin marketplace add anthropics/claude-plugins-official

# Skill GSAP (animazioni)
/plugin marketplace add greensock/gsap-skills

# Plugin Vercel (Next.js, React best practices, shadcn, cache components)
/plugin marketplace add vercel/vercel-plugin
```

Poi installa i plugin che ho usato (apri `/plugin` per la lista e conferma, oppure):

```text
/plugin install superpowers@claude-plugins-official
/plugin install code-review@claude-plugins-official
/plugin install code-simplifier@claude-plugins-official
/plugin install pr-review-toolkit@claude-plugins-official
/plugin install security-guidance@claude-plugins-official
/plugin install code-modernization@claude-plugins-official
/plugin install figma@claude-plugins-official
/plugin install vercel-plugin@vercel-vercel-plugin
```

Cosa fornisce ciascuno (usati in questo progetto):

| Plugin | Skill/funzione usata qui |
|---|---|
| `vercel-plugin` | `nextjs`, `react-best-practices`, `next-cache-components`, `shadcn` (best practice App Router, RSC, async params, immagini) |
| `gsap-skills` | pattern di animazione GSAP/ScrollTrigger |
| `superpowers` | framework "using-superpowers" (orchestrazione skill) |
| `security-guidance` | avvisi su `dangerouslySetInnerHTML` (JSON-LD), segreti |
| `code-review`, `pr-review-toolkit`, `code-simplifier`, `code-modernization` | review/qualità del codice |
| `figma` | ponte design↔codice (non strettamente necessario qui) |

> Nota: il marketplace Vercel sul PC originale risultava installato da una cartella locale di
> cache. Su un nuovo PC usa `/plugin marketplace add vercel/vercel-plugin`; se il nome non
> risolve, cerca "Vercel" con `/plugin marketplace browse` o aggiungi l'URL del repo del plugin.

---

## 2. Skill via CLI `skills` (npx)

```bash
# Skill di animazione/design di Emil Kowalski (emil-design-eng)
npx skills add emilkowalski/skill
```

(È anche possibile installare gsap-skills così: `npx skills add greensock/gsap-skills`,
in alternativa al marketplace del punto 1.)

---

## 3. Skill personali (copia la cartella)

Queste vivono in `~/.claude/skills/` sul PC attuale e **non** vengono da un marketplace pubblico
noto. Per averle sul nuovo PC, copia le cartelle:

- `ui-ux-pro-max` — intelligenza di design (palette, font pairing, stili, regole UX)
- `impeccable` — progettazione/iterazione di interfacce di qualità produttiva
- `design-review` — review di design (richiesta nel brief iniziale)

```bash
# Dal PC attuale, copia verso il nuovo (esempio con rsync via rete, adatta i percorsi):
rsync -av ~/.claude/skills/ui-ux-pro-max  nuovo-pc:~/.claude/skills/
rsync -av ~/.claude/skills/impeccable     nuovo-pc:~/.claude/skills/
rsync -av ~/.claude/skills/design-review  nuovo-pc:~/.claude/skills/

# Oppure copiale tutte (sono molte skill personali):
rsync -av ~/.claude/skills/ nuovo-pc:~/.claude/skills/
```

> Se queste skill hanno una fonte (un repo o un marketplace), preferisci reinstallarle da lì
> per ricevere gli aggiornamenti. La copia diretta funziona ma "congela" la versione attuale.

---

## 4. MCP usati (configurazione a parte)

Questi non sono skill ma server MCP collegati, usati durante il lavoro:

- **Playwright** — test/verifica del sito nel browser reale (screenshot, click, overflow).
  ```bash
  claude mcp add playwright -- npx -y @playwright/mcp@latest
  ```
- **Sanity** — pianificazione del backend CMS (sezione `SANITY-SETUP.md`).
  Collegato come connector da claude.ai (Settings → Connectors → Sanity) oppure via
  `npx -y @sanity/mcp-server` con un token. Vedi la doc Sanity MCP.

(Altri connector erano disponibili nella sessione — Vercel, Supabase, Figma, ecc. — ma non
necessari per replicare questo progetto.)

---

## 5. Pacchetti npm aggiunti al progetto (non skill, per riferimento)

Già presenti in `package.json`; si installano con `pnpm install`. Aggiunti durante il lavoro:

- `gsap`, `lenis`, `motion` — animazioni (scroll, smooth scroll, stato UI)
- `animejs` — animazioni decorative (cue "Scorri", bagliore CTA)
- `react-hook-form`, `zod`, `@hookform/resolvers` — form e validazione
- `yet-another-react-lightbox` — galleria
- `lucide-react` — icone
- `clsx`, `tailwind-merge` — utility classi
- Per il CMS (quando si farà): `sanity`, `next-sanity`, `@sanity/image-url`, `@sanity/vision`, `styled-components`

Rimossi in corso d'opera: `leaflet`, `react-leaflet`, `@types/leaflet` (sostituiti da Google Maps embed).

---

## Riepilogo rapido (nuovo PC)

```bash
# 1) Plugin
/plugin marketplace add anthropics/claude-plugins-official
/plugin marketplace add greensock/gsap-skills
/plugin marketplace add vercel/vercel-plugin
# poi /plugin install dei plugin elencati al punto 1

# 2) Skill via CLI
npx skills add emilkowalski/skill

# 3) Skill personali: copia ~/.claude/skills/{ui-ux-pro-max,impeccable,design-review}

# 4) MCP
claude mcp add playwright -- npx -y @playwright/mcp@latest
#   + connetti Sanity da claude.ai

# 5) Progetto
pnpm install
```
