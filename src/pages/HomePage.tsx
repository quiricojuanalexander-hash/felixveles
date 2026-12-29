import React, { useState } from 'react';
import { ArrowRight, Play, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { ASSET_IMAGES, extractYouTubeEmbedUrl, FUNNEL_STEPS } from '../data/initialSeed';
import { SafeImage } from '../components/Layout';
import { ProductsShowcase } from '../components/ProductsSection';
import { LeadForm } from '../components/LeadForm';

export function HomePage() {
  const {
    siteContent,
    brandValues,
    testimonials,
    activeReferrer,
    inviteCodeFromUrl,
    route,
    navigate,
    courses,
    lessons,
  } = usePlatform();

  const [videoOpen, setVideoOpen] = useState(false);

  const hero = siteContent.hero;
  const story = siteContent.story;
  const vision = siteContent.vision;
  const activeValues = brandValues.filter((v) => v.active).sort((a, b) => a.order - b.order);
  const authorizedTestimonials = testimonials.filter((t) => t.authorized);
  const embedUrl = extractYouTubeEmbedUrl(hero?.videoUrl);

  return (
    <div>
      {/* Personalized Invitation Banner */}
      {(route === 'invite' || activeReferrer) && (
        <div className="bg-[#1A4331] text-white border-b border-[#123023]">
          <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
            <p>
              {activeReferrer ? (
                <>
                  Has ingresado mediante el enlace personal de <strong className="font-semibold">{activeReferrer.ownerName}</strong> ({activeReferrer.code}). Tu recorrido quedará acompañado.
                </>
              ) : (
                <>
                  Has ingresado con el código de invitación <strong className="font-semibold">{inviteCodeFromUrl}</strong>. Completa el recorrido inicial para comenzar.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => navigate('home', { hash: 'registro' })}
              className="text-xs font-medium text-[#C9AE6D] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Registrarme ahora
            </button>
          </div>
        </div>
      )}

      {/* Hero Split Section */}
      <section className="relative overflow-hidden px-0 pt-0 pb-8 lg:pb-12">
        <div className="relative z-20 w-full">
          <div className="mb-8 w-full overflow-hidden bg-[#F3F1EB]">
            <img
              src="https://res.cloudinary.com/dtaao8krf/image/upload/f_auto/q_auto/F%C3%A9lix_V%C3%A9lez__Nutrici%C3%B3n_y_Bienestar_1_k6fqlx.png"
              alt="Félix Vélez Nutrición y Bienestar"
              className="block h-auto w-full object-contain"
            />
          </div>

          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div>
                  <p className="text-xs font-medium text-[#B59449] mb-4">
                    Félix Vélez Nutrición y Bienestar
                  </p>
                  <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.4rem,4.5vw,3.9rem)] font-semibold leading-[1.08] tracking-tight text-[#141D19] mb-6">
                    {hero?.title}
                  </h1>
                  <p className="text-base text-[#525D57] leading-relaxed max-w-xl mb-6">
                    {hero?.subtitle}
                  </p>
                  <p className="text-sm text-[#525D57] leading-relaxed max-w-xl mb-8">
                    {hero?.body}
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('products')}
                      className="px-6 py-3 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Conocer los productos
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('academy')}
                      className="px-5 py-3 border border-[#E4E1D8] bg-white text-[#141D19] text-sm font-medium hover:border-[#1A4331] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Comenzar capacitación
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#525D57] pt-2 border-t border-[#E4E1D8]">
                    <button
                      type="button"
                      onClick={() => navigate('home', { hash: 'oportunidad' })}
                      className="hover:text-[#1A4331] underline underline-offset-4 cursor-pointer"
                    >
                      Oportunidad de negocio
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('assistant')}
                      className="hover:text-[#1A4331] underline underline-offset-4 cursor-pointer"
                    >
                      Asistente virtual 24/7
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoOpen(true)}
                      className="inline-flex items-center gap-1.5 hover:text-[#1A4331] underline underline-offset-4 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Video de bienvenida
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 relative">
                <div className="h-full min-h-[340px] sm:min-h-[420px] lg:min-h-[520px] overflow-hidden border border-[#E4E1D8] bg-[#F3F1EB] relative">
                  <SafeImage
                    src={hero?.mediaUrl || ASSET_IMAGES.heroFounders}
                    alt="Félix Vélez y Maritza — Nutrición y Bienestar"
                    className="w-full h-full object-cover object-top"
                    fallbackTitle="Félix Vélez y Maritza"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#121B17]/85 via-[#121B17]/40 to-transparent p-6 flex items-end justify-between gap-4">
                    <div className="text-white">
                      <p className="font-[family-name:var(--font-display)] text-2xl font-semibold">
                        Félix Vélez y Maritza
                      </p>
                      <p className="text-xs text-[#E9E7DF]/90">
                        Dirección de comunidad · Educación y acompañamiento real
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVideoOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-white/95 text-[#141D19] text-xs font-medium hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Ver presentación
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-width structural facts strip */}
            <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border-y border-[#E4E1D8] divide-y lg:divide-y-0 lg:divide-x divide-[#E4E1D8]">
              <div className="py-5 px-4">
                <p className="font-[family-name:var(--font-mono)] text-2xl font-medium text-[#141D19] tabular-nums">5 niveles</p>
                <p className="text-xs text-[#525D57] mt-1">Academia Digital paso a paso</p>
              </div>
              <div className="py-5 px-4">
                <p className="font-[family-name:var(--font-mono)] text-2xl font-medium text-[#141D19] tabular-nums">{lessons.filter((l) => l.active).length} lecciones</p>
                <p className="text-xs text-[#525D57] mt-1">Formación ordenada y administrable</p>
              </div>
              <div className="py-5 px-4">
                <p className="font-[family-name:var(--font-mono)] text-2xl font-medium text-[#141D19] tabular-nums">3 productos</p>
                <p className="text-xs text-[#525D57] mt-1">Información responsable y oficial</p>
              </div>
              <div className="py-5 px-4">
                <p className="font-[family-name:var(--font-mono)] text-2xl font-medium text-[#141D19] tabular-nums">24 horas</p>
                <p className="text-xs text-[#525D57] mt-1">Asistente virtual y duplicación</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Automated 10-Step Funnel */}
      <section className="max-w-7xl mx-auto px-6 py-16 border-b border-[#E4E1D8]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#B59449] mb-2">Recorrido guiado</p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-semibold text-[#141D19] tracking-tight">
              Cómo funciona tu experiencia en diez pasos simples
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('home', { hash: 'registro' })}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1A4331] hover:text-[#123023] cursor-pointer whitespace-nowrap"
          >
            Ir al paso 9: registrarme
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-l border-[#E4E1D8]">
          {FUNNEL_STEPS.map((item) => (
            <div
              key={item.step}
              className="p-5 border-r border-b border-[#E4E1D8] bg-white"
            >
              <p className="font-[family-name:var(--font-mono)] text-xs text-[#B59449] mb-2 tabular-nums">
                Paso {String(item.step).padStart(2, '0')}
              </p>
              <h3 className="text-sm font-semibold text-[#141D19] mb-1">{item.title}</h3>
              <p className="text-xs text-[#525D57] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Story & Vision */}
      <section id="historia" className="max-w-7xl mx-auto px-6 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] lg:h-full overflow-hidden border border-[#E4E1D8] bg-[#F3F1EB]">
              <SafeImage
                src={story?.mediaUrl || ASSET_IMAGES.storyMentoring}
                alt="Félix Vélez y Maritza conversando"
                className="w-full h-full object-cover"
                fallbackTitle="Nuestra historia"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-8">
            <div>
              <p className="text-xs font-medium text-[#B59449] mb-2">
                {story?.subtitle || 'Nuestra historia'}
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-[#141D19] tracking-tight mb-4">
                {story?.title}
              </h2>
              <p className="text-sm sm:text-base text-[#525D57] leading-relaxed mb-4">
                {story?.body}
              </p>
              {story?.secondaryBody && (
                <p className="text-sm sm:text-base text-[#525D57] leading-relaxed">
                  {story.secondaryBody}
                </p>
              )}
            </div>

            <div className="pt-8 border-t border-[#E4E1D8]">
              <p className="text-xs font-medium text-[#B59449] mb-2">Visión de largo plazo</p>
              <h3 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#141D19] mb-3">
                {vision?.title}
              </h3>
              <p className="text-sm text-[#525D57] leading-relaxed mb-3">{vision?.body}</p>
              {vision?.secondaryBody && (
                <p className="text-xs text-[#525D57] leading-relaxed italic">
                  {vision.secondaryBody}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="max-w-7xl mx-auto px-6 pb-20 sm:pb-24">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#B59449] mb-2">Valores y principios</p>
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-semibold text-[#141D19] tracking-tight">
            Diez fundamentos que sostienen nuestra comunidad
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-[#E4E1D8]">
          {activeValues.map((val, idx) => (
            <div key={val.id} className="py-6 pr-6 border-b border-[#E4E1D8]">
              <p className="font-[family-name:var(--font-mono)] text-xs text-[#B59449] mb-2 tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </p>
              <h3 className="text-base font-semibold text-[#141D19] mb-1.5">{val.title}</h3>
              <p className="text-xs text-[#525D57] leading-relaxed">{val.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Three Main Products */}
      <ProductsShowcase />

      {/* Opportunity, Digital Academy & Duplication */}
      <section id="oportunidad" className="max-w-7xl mx-auto px-6 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-12">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#B59449] mb-2">
              Oportunidad y duplicación
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-[#141D19] tracking-tight mb-4">
              Un mismo sistema educativo para acompañar a cada nuevo socio
            </h2>
            <p className="text-sm sm:text-base text-[#525D57] leading-relaxed mb-5">
              En lugar de repetir la misma explicación una y otra vez, cada socio recibe su propio enlace personal de invitación. Sus contactos recorren la página pública, consultan al asistente virtual y avanzan paso a paso en la Academia Digital.
            </p>
            <p className="text-xs text-[#525D57] leading-relaxed mb-7">
              Aviso transparente: Esta plataforma no calcula comisiones, rangos ni ingresos automáticos sin las reglas oficiales del negocio. El desarrollo depende del trabajo ético y la constancia individual.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('academy')}
                className="px-6 py-3 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] transition-colors cursor-pointer whitespace-nowrap"
              >
                Explorar Academia Digital
              </button>
              <button
                type="button"
                onClick={() => navigate('office')}
                className="px-5 py-3 border border-[#E4E1D8] bg-white text-[#141D19] text-sm font-medium hover:border-[#1A4331] transition-colors cursor-pointer whitespace-nowrap"
              >
                Ver mi enlace personal
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[16/9] lg:h-full overflow-hidden border border-[#E4E1D8] bg-[#F3F1EB]">
              <SafeImage
                src={vision?.mediaUrl || ASSET_IMAGES.academyWorkspace}
                alt="Espacio de formación digital y liderazgo"
                className="w-full h-full object-cover"
                fallbackTitle="Academia Digital"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 border-y border-[#E4E1D8] divide-y md:divide-y-0 md:divide-x divide-[#E4E1D8]">
          {courses
            .filter((c) => c.active)
            .sort((a, b) => a.order - b.order)
            .map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => navigate('academy')}
                className="text-left py-6 md:px-5 first:md:pl-0 last:md:pr-0 hover:bg-[#F3F1EB]/60 transition-colors cursor-pointer"
              >
                <p className="text-xs text-[#525D57] mb-1">
                  Nivel {course.level} · {course.access === 'free' ? 'Libre' : 'Socios'}
                </p>
                <h3 className="text-sm font-semibold text-[#141D19] mb-2">
                  {course.title.replace(/^Nivel \d+:\s*/, '')}
                </h3>
                <p className="text-xs text-[#525D57] leading-relaxed">{course.description}</p>
              </button>
            ))}
        </div>
      </section>

      {/* Authorized Testimonials */}
      {authorizedTestimonials.length > 0 && (
        <section className="bg-[#121B17] text-[#E9E7DF] py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium text-[#C9AE6D] mb-2">Testimonios autorizados</p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-semibold text-white tracking-tight mb-3">
                Voces de nuestra comunidad
              </h2>
              <p className="text-xs text-[#B8C1BC]">
                Los testimonios personales reflejan experiencias individuales y no sustituyen evidencia científica ni garantizan resultados. Los registros marcados como DEMO son ejemplos iniciales editables desde el panel administrativo.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {authorizedTestimonials.slice(0, 3).map((t) => (
                <div key={t.id} className="border border-white/15 bg-white/[0.03] p-6 flex flex-col justify-between">
                  <p className="text-sm text-[#E9E7DF] leading-relaxed mb-6">“{t.quote}”</p>
                  <div className="pt-4 border-t border-white/10 text-xs text-[#B8C1BC]">
                    <p className="text-white font-medium">{t.authorName}</p>
                    <p>
                      {t.role}
                      {t.location ? ` · ${t.location}` : ''}
                      {t.isDemo ? ' · Ejemplo DEMO' : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lead Capture Registration Section */}
      <section id="registro" className="max-w-7xl mx-auto px-6 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#B59449] mb-2">Paso 9 del recorrido</p>
            <h2 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-[#141D19] tracking-tight mb-4">
              Da el primer paso con acompañamiento ordenado
            </h2>
            <p className="text-sm text-[#525D57] leading-relaxed mb-6">
              Completa este formulario si deseas recibir información oficial sobre los productos o conocer cómo formar parte de la comunidad de Félix Vélez y Maritza.
            </p>
            <div className="space-y-3 pt-4 border-t border-[#E4E1D8] text-xs text-[#525D57]">
              <p>Atención automatizada 24/7 con el Asistente Virtual.</p>
              <p>Acceso inmediato al Nivel 1 de la Academia Digital al iniciar sesión.</p>
              <p>Respeto total por la privacidad de tus datos personales.</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <LeadForm source="embudo_registro_inicio" />
          </div>
        </div>
      </section>

      {/* Welcome Video Modal */}
      {videoOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#121B17]/80 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Video de bienvenida"
        >
          <div className="bg-[#FAF9F6] border border-[#E4E1D8] max-w-3xl w-full">
            <div className="px-6 py-4 border-b border-[#E4E1D8] flex items-center justify-between">
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#141D19]">
                Video de bienvenida — Félix Vélez y Maritza
              </p>
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                className="p-2 text-[#525D57] hover:text-[#141D19] cursor-pointer"
                aria-label="Cerrar video"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              {embedUrl ? (
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={embedUrl}
                    title="Video de bienvenida"
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : hero?.videoUrl ? (
                <video src={hero.videoUrl} controls className="w-full aspect-video bg-black" />
              ) : (
                <div className="aspect-video w-full bg-[#121B17] text-white flex flex-col items-center justify-center p-8 text-center">
                  <p className="font-[family-name:var(--font-display)] text-3xl font-semibold mb-3">
                    Espacio preparado para el video oficial
                  </p>
                  <p className="text-sm text-[#B8C1BC] max-w-md mb-6">
                    Félix o Maritza pueden añadir el enlace de YouTube o video externo desde el Panel Administrativo → Contenido de marca.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoOpen(false);
                      navigate('academy');
                    }}
                    className="px-5 py-2.5 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] cursor-pointer"
                  >
                    Ir al Nivel 1 de la Academia
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
