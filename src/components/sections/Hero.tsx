import { useEffect, useRef } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { whatsappLink } from '@/lib/contact'
import './Hero.css'

export default function Hero() {
  const hero = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = hero.current!
    const onScroll = () => el.toggleAttribute('data-scrolled', window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section id="hero" ref={hero} className="relative isolate bg-brand-black md:flex md:min-h-[620px] md:h-[88svh] md:max-h-[980px] md:items-end">
      <div className="relative -z-10 aspect-[4/5] w-full max-h-[62svh] min-h-88 overflow-hidden [container-type:size] md:absolute md:inset-0 md:aspect-auto md:max-h-none">
        <div className="sunset-scene">
          <img src="/images/casa-peraza-atardecer.webp" width={1672} height={941} fetchPriority="high"
            alt="Casa Peraza al atardecer, proyecto residencial de GRUPO ARQSA"
            className="absolute inset-0 size-full" />
          <div aria-hidden="true" className="sunset-lights">
            <div className="terrace" />
            <div className="window-left" />
            <div className="window-right" />
            <div className="entry-lamps" />
            <div className="side-lamps" />
            <div className="garden" />
          </div>
        </div>
        <div className="hero-shade absolute inset-0" />
      </div>
      <div className="mx-auto -mt-16 w-full max-w-7xl px-6 pb-8 md:mt-0 md:pb-10">
        <p className="mb-3 max-w-md text-balance text-sm font-medium text-white">Arquitectura, construcción e interiorismo en El Salvador</p>
        <h1 className="font-display text-3xl min-[375px]:text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-tight text-white md:text-shadow-lg">GRUPO ARQSA</h1>
        <p className="mt-2 text-lg md:text-2xl text-white">Tu visión, con forma y diseño.</p>
        <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-3">
          <a className="action-primary max-sm:px-3" href={whatsappLink('Hola, GRUPO ARQSA. Me gustaría cotizar un proyecto.')} target="_blank" rel="noopener noreferrer">
            Cotizar mi proyecto <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a className="action-secondary max-sm:px-3 max-[365px]:border-transparent max-[365px]:px-0" href="#projects">Ver proyectos <ArrowDown size={18} aria-hidden="true" /></a>
          <a href="/proyectos/casa-peraza" className="mt-4 inline-flex items-center gap-2 text-sm text-white underline underline-offset-4 max-md:basis-full md:mt-0 md:ml-auto md:text-shadow-md">
            Casa Peraza · Residencial <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
