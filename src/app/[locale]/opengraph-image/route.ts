import { getLocale } from '@/i18n'
import { renderOpenGraphImage } from './render'

export async function GET(
  _request: Request,
  { params }: RouteContext<'/[locale]/opengraph-image'>,
) {
  return renderOpenGraphImage(await getLocale(params))
}
