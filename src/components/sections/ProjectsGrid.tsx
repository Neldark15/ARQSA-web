import { useState } from 'react'
import { ArrowUpRight, Maximize2 } from 'lucide-react'
import { motion } from 'framer-motion'
import SectionHeading from '@/components/ui/SectionHeading'
import ProjectImage from '@/components/ui/ProjectImage'
import ProjectViewer from '@/components/ui/ProjectViewer'
import { projects, categories } from '@/data/projects'

export default function ProjectsGrid() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  const filtered = activeFilter === 'all'
    ? projects
    : projects.filter((p) => p.category === activeFilter)

  return (
    <section id="projects" className="bg-brand-black px-6 py-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6 md:mb-10">
          <SectionHeading
            label="Portafolio"
            title="Proyectos"
            subtitle="Clientes que hicieron realidad su visión con nosotros en El Salvador"
            className="mb-0!"
          />
          <div role="group" aria-label="Filtrar proyectos" className="flex flex-wrap gap-x-4 max-[370px]:grid max-[370px]:w-full max-[370px]:grid-cols-2 sm:gap-x-7">
            {categories.map((category) => (
              <button key={category.value} type="button"
                aria-pressed={activeFilter === category.value}
                onClick={() => setActiveFilter(category.value)}
                className="min-h-11 cursor-pointer border-b-2 border-transparent text-sm font-medium text-brand-sage-light transition-colors hover:text-white aria-pressed:border-brand-cream aria-pressed:text-white">
                {category.label}
              </button>
            ))}
          </div>
        </div>

        <motion.div key={activeFilter} initial={activeFilter === 'all' ? false : { opacity: 0.55 }}
          animate={{ opacity: 1 }} transition={{ duration: 0.2 }}
          className="grid gap-9 md:gap-12">
          {filtered.map((first, i) => {
            if (i % 2) return null
            const pair = filtered.slice(i, i + 2)
            return (
              <div key={first.slug} className="flex flex-col gap-9 md:flex-row md:gap-6">
                {pair.map((project, j) => {
                  const ratio = project.imageRatio ?? 16 / 9
                  return (
                    <article key={project.slug} className="min-w-0 md:basis-0 md:only:max-w-[60%]" style={{ flexGrow: ratio }}>
                      <button type="button"
                        onClick={() => setViewerIndex(i + j)}
                        aria-label={`Ampliar ${project.title}`} aria-haspopup="dialog"
                        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-lg bg-white/5"
                        style={{ aspectRatio: ratio }}>
                        <ProjectImage project={project} sizes="(min-width: 1280px) 720px, (min-width: 768px) 58vw, 100vw"
                          className="block size-full object-contain" loading="lazy" decoding="async" />
                        <span className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-black/65 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                          <Maximize2 size={17} aria-hidden="true" />
                        </span>
                      </button>
                      <a href={`/proyectos/${project.slug}`} className="group mt-3 flex items-center justify-between gap-4 py-1 sm:mt-4">
                        <div>
                          <p className="mb-1 text-sm text-brand-sage-light">{project.categoryLabel}{project.imageLabel && ` · ${project.imageLabel}`}</p>
                          <h3 className="font-display text-lg leading-snug text-brand-cream sm:text-xl lg:text-2xl">{project.title}</h3>
                        </div>
                        <ArrowUpRight aria-hidden="true" size={23} className="shrink-0 text-brand-sage-light transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </a>
                    </article>
                  )
                })}
              </div>
            )
          })}
        </motion.div>

        {viewerIndex !== null && (
          <ProjectViewer projects={filtered} initialIndex={viewerIndex} onClose={() => setViewerIndex(null)} />
        )}
      </div>
    </section>
  )
}
