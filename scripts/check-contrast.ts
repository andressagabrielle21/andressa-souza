import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { z } from 'zod'

const pairSchema = z.object({
  label: z.string().min(1),
  foreground: z.string(),
  background: z.string(),
  kind: z.enum(['text', 'large-text', 'non-text']),
})

const css = readFileSync('src/styles/tokens.css', 'utf8')
const colors = new Map(
  Array.from(
    css.matchAll(/^\s*(--color-[\w-]+):\s*(#[\da-f]{6});/gim),
    ([, name, hex]) => [name, hex],
  ),
)
const pairs = z
  .array(pairSchema)
  .min(1)
  .parse(JSON.parse(readFileSync('tokens-pairs.json', 'utf8')))

function getColor(token: string) {
  const color = colors.get(token)
  if (!color) throw new Error(`Token HEX ausente: ${token}`)
  return color
}

function luminance(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((offset) => {
    const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

let failures = 0
const rows = pairs.map(({ label, foreground, background, kind }) => {
  const foregroundColor = getColor(foreground)
  const backgroundColor = getColor(background)
  const first = luminance(foregroundColor)
  const second = luminance(backgroundColor)
  const ratio =
    (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
  const minimum = kind === 'text' ? 4.5 : 3
  const passed = ratio >= minimum
  if (!passed) failures++

  return `| ${label} | \`${foregroundColor}\` | \`${backgroundColor}\` | ${ratio.toFixed(2)}:1 | ${minimum.toFixed(1)}:1 | ${passed ? 'Sim' : 'Não'} |`
})

const report = [
  '# Contraste da paleta',
  '',
  'Gerado por `npm run check:contrast -- --write`. Os pares representam usos previstos na referência visual. A avaliação dos componentes renderizados ocorre quando a UI estiver disponível.',
  '',
  '| Uso | Primeiro plano | Fundo | Razão | Mínimo AA | Aprovado |',
  '| --- | --- | --- | ---: | ---: | --- |',
  ...rows,
  '',
].join('\n')

const reportPath = 'reports/contrast.md'
if (process.argv.includes('--write')) {
  mkdirSync('reports', { recursive: true })
  writeFileSync(reportPath, report)
}

console.log(report)
if (failures > 0) process.exitCode = 1

if (readFileSync(reportPath, 'utf8').replaceAll('\r\n', '\n') !== report) {
  console.error(
    'Relatório desatualizado. Execute npm run check:contrast -- --write.',
  )
  process.exitCode = 1
}
