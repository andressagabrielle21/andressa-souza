import { readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

const profile = process.env.LHCI_PROFILE || 'mobile'
const directory = resolve('.lighthouse-results', profile)
const reports = JSON.parse(
  await readFile(resolve(directory, 'manifest.json'), 'utf8'),
)
const staticDirectory = resolve('.next/static')
const assetPrefix = '/_next/static/'
const scriptLimit = 130_000
const heroLimit = 80_000

for (const pathname of ['/', '/en']) {
  const runs = reports.filter(({ url }) => new URL(url).pathname === pathname)
  if (runs.length !== 3)
    throw new Error(`Expected 3 Lighthouse reports for ${pathname}`)

  for (const [index, run] of runs.entries()) {
    const report = JSON.parse(
      await readFile(resolve(directory, run.jsonPath), 'utf8'),
    )
    const requests = report.audits['network-requests'].details.items
    const scripts = new Set(
      requests
        .filter((item) => item.resourceType === 'Script')
        .map(({ url }) => url),
    )
    if (!scripts.size)
      throw new Error(`No initial scripts recorded for ${pathname}`)

    let gzipBytes = 0
    for (const url of scripts) {
      const script = new URL(url)
      if (
        script.origin !== new URL(run.url).origin ||
        !script.pathname.startsWith(assetPrefix)
      ) {
        throw new Error(`Unexpected script in the initial load: ${url}`)
      }
      const asset = resolve(
        staticDirectory,
        decodeURIComponent(script.pathname.slice(assetPrefix.length)),
      )
      if (!asset.startsWith(staticDirectory + sep))
        throw new Error(`Invalid script path: ${url}`)
      gzipBytes += gzipSync(await readFile(asset)).length
    }

    const heroImages = requests.filter(
      ({ resourceType, url }) =>
        resourceType === 'Image' &&
        /(?:portrait\.[\w.-]+\.webp|hero-(?:emblem|logo)\.[\w.-]+\.png)$/i.test(
          new URL(url).searchParams.get('url') ?? new URL(url).pathname,
        ),
    )
    const heroBytes = heroImages.reduce(
      (total, image) => total + image.resourceSize,
      0,
    )
    if (!heroImages.length)
      throw new Error(`No hero images recorded for ${pathname}`)

    console.log(
      `${profile} ${pathname} #${index + 1}: JS gzip ${gzipBytes} B, hero ${heroBytes} B`,
    )
    if (gzipBytes > scriptLimit || heroBytes > heroLimit) process.exitCode = 1
  }
}

if (process.exitCode)
  console.error('The initial JavaScript or hero image budget was exceeded.')
