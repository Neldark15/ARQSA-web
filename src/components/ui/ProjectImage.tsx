import { useId, type ComponentPropsWithoutRef } from 'react'
import type { Project } from '@/data/projects'
import { PROJECT_WIDTHS, responsiveImage } from '@/lib/images'

interface Treatment {
  curve: number[]
  saturation: number
  warmth: number
  detail: number
}

// Salidas RGB de 0 a 255 para nueve puntos equidistantes de negro a blanco.
// Se aplican al presentar el original, sin regenerar texturas ni contornos.
const treatments: Record<string, Treatment> = {
  'park-tower': { curve: [3, 33, 66, 101, 137, 173, 208, 235, 253], saturation: 0.94, warmth: -4, detail: 0.04 },
  'torre-nest': { curve: [4, 34, 64, 94, 126, 164, 201, 231, 253], saturation: 0.98, warmth: 3, detail: 0.055 },
  'casa-artiga': { curve: [2, 36, 69, 101, 133, 164, 195, 224, 251], saturation: 0.96, warmth: 1, detail: 0.025 },
  'casa-fernandez': { curve: [4, 34, 65, 95, 127, 156, 187, 220, 250], saturation: 0.89, warmth: -7, detail: 0.02 },
  'casa-peraza': { curve: [3, 46, 86, 118, 149, 177, 204, 232, 253], saturation: 0.94, warmth: 0, detail: 0.045 },
  'casa-perdomo': { curve: [3, 38, 72, 104, 134, 164, 193, 222, 249], saturation: 0.92, warmth: 2, detail: 0.04 },
  'residencia-bonilla': { curve: [5, 46, 81, 111, 139, 166, 193, 220, 248], saturation: 0.85, warmth: 3, detail: 0.025 },
  'residencia-reyes': { curve: [3, 45, 79, 109, 140, 169, 198, 226, 251], saturation: 0.92, warmth: 1, detail: 0.03 },
  'clinica-1802': { curve: [3, 39, 75, 110, 143, 174, 202, 229, 252], saturation: 0.97, warmth: 1, detail: 0.04 },
  'doggie-spa': { curve: [3, 39, 73, 104, 135, 165, 194, 222, 249], saturation: 0.96, warmth: -2, detail: 0.025 },
  'restaurante-los-olivos': { curve: [2, 41, 78, 112, 143, 170, 197, 225, 252], saturation: 0.96, warmth: 1, detail: 0.02 },
  'cafeteria-aeroman': { curve: [3, 42, 79, 112, 142, 171, 198, 224, 252], saturation: 0.95, warmth: -2, detail: 0.03 },
  'fedecredito': { curve: [4, 41, 76, 106, 136, 165, 195, 224, 250], saturation: 0.91, warmth: 0, detail: 0.015 },
  'oficinas-gea': { curve: [3, 40, 75, 104, 136, 169, 202, 233, 253], saturation: 0.96, warmth: 1, detail: 0.035 },
}

type Props = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'srcSet'> & { project: Project }

export default function ProjectImage({ project, alt = project.title, ...props }: Props) {
  const id = useId()
  const treatment = treatments[project.slug]
  const source = responsiveImage(project.heroImage, PROJECT_WIDTHS)
  if (!treatment) return <img {...source} alt={alt} {...props} />

  const { curve, saturation, warmth, detail } = treatment
  // La temperatura solo varía en los tonos medios. Negro y blanco se mantienen neutros.
  const table = (shift: number) => curve.map((value, i) =>
    ((value + shift * Math.sin(Math.PI * i / (curve.length - 1))) / 255).toFixed(4)
  ).join(' ')
  const kernel = [0, -detail, 0, -detail, 1 + 4 * detail, -detail, 0, -detail, 0].join(' ')
  return (
    <>
      <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
        <defs>
          <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
            <feComponentTransfer>
              <feFuncR type="table" tableValues={table(warmth)} />
              <feFuncG type="table" tableValues={table(0)} />
              <feFuncB type="table" tableValues={table(-warmth)} />
            </feComponentTransfer>
            <feColorMatrix type="saturate" values={String(saturation)} />
            <feConvolveMatrix order="3" kernelMatrix={kernel} divisor="1" preserveAlpha="true" />
          </filter>
        </defs>
      </svg>
      <img {...source} {...props} alt={alt} style={{ ...props.style, filter: `url(#${id})` }} />
    </>
  )
}
