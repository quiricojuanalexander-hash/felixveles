import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { Product } from '../types/domain';
import { SafeImage } from './Layout';
import { LeadForm } from './LeadForm';

export function ProductDetailModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { testimonials, navigate } = usePlatform();
  const [showInquiry, setShowInquiry] = useState(false);

  const productTestimonials = testimonials.filter(
    (t) => t.authorized && (!t.productId || t.productId === product.id),
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#121B17]/70 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="bg-[#FAF9F6] border border-[#E4E1D8] max-w-4xl w-full max-h-[92vh] overflow-y-auto my-auto">
        <div className="sticky top-0 z-10 bg-[#FAF9F6] border-b border-[#E4E1D8] px-6 py-4 flex items-center justify-between gap-4">
          <p className="text-xs font-medium text-[#525D57]">
            {product.category || 'Línea principal'}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#525D57] hover:text-[#141D19] cursor-pointer"
            aria-label="Cerrar detalle de producto"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
            <div className="md:col-span-5">
              <div className="aspect-[4/3] md:h-full overflow-hidden border border-[#E4E1D8] bg-white">
                <SafeImage
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  fallbackTitle={product.name}
                />
              </div>
            </div>
            <div className="md:col-span-7 flex flex-col justify-between">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-semibold text-[#141D19] mb-3">
                  {product.name}
                </h2>
                <p className="text-sm text-[#525D57] leading-relaxed mb-5">
                  {product.description}
                </p>
                <div className="py-3 border-y border-[#E4E1D8] text-xs text-[#525D57] flex flex-wrap gap-x-6 gap-y-2 mb-5">
                  <span>
                    <strong className="text-[#141D19] font-medium">Precio oficial:</strong>{' '}
                    {product.officialPrice || 'Pendiente de confirmación oficial'}
                  </span>
                </div>
                {product.commercialNotice && (
                  <p className="text-xs text-[#525D57] leading-relaxed bg-[#F3F1EB] p-4 border border-[#E4E1D8]">
                    {product.commercialNotice}
                  </p>
                )}
              </div>

              <div className="pt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setShowInquiry((v) => !v)}
                  className="px-5 py-2.5 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showInquiry ? 'Ocultar formulario' : 'Solicitar información'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('assistant');
                  }}
                  className="px-5 py-2.5 border border-[#1A4331] text-[#1A4331] text-sm font-medium hover:bg-[#1A4331]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Consultar al asistente
                </button>
              </div>
            </div>
          </div>

          {showInquiry && (
            <div className="border-t border-[#E4E1D8] pt-6">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-4">
                Solicitar información sobre {product.shortName || product.name}
              </h3>
              <LeadForm
                compact
                source={`consulta_producto_${product.id}`}
                defaultInterest={product.name}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#E4E1D8] pt-6">
            <div>
              <h3 className="text-sm font-semibold text-[#141D19] mb-2">
                Información nutricional oficial
              </h3>
              <p className="text-xs text-[#525D57] leading-relaxed">
                {product.nutritionalInfo || 'Pendiente de carga por el administrador.'}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#141D19] mb-2">
                Ingredientes declarados
              </h3>
              <p className="text-xs text-[#525D57] leading-relaxed">
                {product.ingredients || 'Pendiente de carga por el administrador.'}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#141D19] mb-2">
                Forma de uso oficial
              </h3>
              <p className="text-xs text-[#525D57] leading-relaxed">
                {product.usageInstructions || 'Seguir indicaciones oficiales del empaque.'}
              </p>
            </div>
          </div>

          {product.faqs && product.faqs.length > 0 && (
            <div className="border-t border-[#E4E1D8] pt-6">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-4">
                Preguntas frecuentes
              </h3>
              <div className="divide-y divide-[#E4E1D8] border-y border-[#E4E1D8]">
                {product.faqs.map((faq, idx) => (
                  <div key={idx} className="py-4">
                    <p className="text-sm font-medium text-[#141D19] mb-1">{faq.question}</p>
                    <p className="text-xs text-[#525D57] leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {productTestimonials.length > 0 && (
            <div className="border-t border-[#E4E1D8] pt-6">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-1">
                Testimonios personales autorizados
              </h3>
              <p className="text-xs text-[#525D57] mb-4">
                Experiencias individuales. No representan afirmación médica ni resultado garantizado.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {productTestimonials.slice(0, 2).map((t) => (
                  <div key={t.id} className="bg-white border border-[#E4E1D8] p-4">
                    <p className="text-xs text-[#525D57] mb-2">
                      {t.authorName} · {t.role}
                      {t.isDemo ? ' · Datos DEMO' : ''}
                    </p>
                    <p className="text-sm text-[#141D19] leading-relaxed">“{t.quote}”</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductsShowcase({
  standalone = false,
}: {
  standalone?: boolean;
}) {
  const { products, navigate } = usePlatform();
  const [selected, setSelected] = useState<Product | null>(null);

  const visibleProducts = products.filter((p) => p.active);

  return (
    <section
      id="productos"
      className={`${standalone ? 'py-16 sm:py-20' : 'py-20 sm:py-24'} bg-[#F3F1EB] border-y border-[#E4E1D8]`}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#B59449] mb-2">
            Selección principal de bienestar
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold text-[#141D19] tracking-tight mb-4">
            Tres productos clave presentados con transparencia
          </h2>
          <p className="text-sm sm:text-base text-[#525D57] leading-relaxed">
            Distinguimos claramente entre información nutricional oficial, testimonios personales autorizados y avisos comerciales. No inventamos propiedades médicas ni garantizamos resultados.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleProducts.map((product, index) => (
            <article
              key={product.id}
              className="bg-[#FAF9F6] border border-[#E4E1D8] flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden border-b border-[#E4E1D8] bg-white">
                <SafeImage
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                  fallbackTitle={product.name}
                />
              </div>
              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <p className="text-xs text-[#525D57] mb-2">
                    0{index + 1}. {product.category || 'Bienestar diario'}
                  </p>
                  <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#141D19] mb-3">
                    {product.name}
                  </h3>
                  <p className="text-sm text-[#525D57] leading-relaxed mb-5">
                    {product.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E4E1D8] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelected(product)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#1A4331] hover:text-[#123023] cursor-pointer whitespace-nowrap"
                  >
                    Ver ficha oficial
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('home', { hash: 'registro' })}
                    className="text-xs text-[#525D57] hover:text-[#141D19] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Consultar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {standalone && (
          <div className="mt-16 max-w-3xl">
            <LeadForm
              source="pagina_productos"
              defaultInterest="Conocer los tres productos principales"
              title="¿Deseas contactar con un representante?"
              subtitle="Déjanos tus datos y el producto de tu interés para compartirte la información oficial vigente en tu país."
            />
          </div>
        )}
      </div>

      {selected && (
        <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
