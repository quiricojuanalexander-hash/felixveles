import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { AppRoute } from '../types/domain';

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Félix Vélez Nutrición y Bienestar',
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1A4331] via-[#123023] to-[#0D1E16] text-white/90 p-8 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight mb-2">
          Félix Vélez
        </p>
        <p className="text-xs text-[#C9AE6D] max-w-xs">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

const NAV_ITEMS: { label: string; route: AppRoute }[] = [
  { label: 'Inicio', route: 'home' },
  { label: 'Productos', route: 'products' },
  { label: 'Academia', route: 'academy' },
  { label: 'Asistente', route: 'assistant' },
];

export function TopHeader() {
  const { route, navigate, firebaseUser, isAdmin, signInWithGoogle } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E4E1D8] no-print">
      <div className="max-w-7xl mx-auto px-6 h-[68px] flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#141D19] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Félix Vélez
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#1A4331] border-b border-[#1A4331]'
                    : 'text-[#525D57] hover:text-[#141D19]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {firebaseUser && isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                route === 'admin'
                  ? 'text-[#1A4331] border-b border-[#1A4331]'
                  : 'text-[#525D57] hover:text-[#141D19]'
              }`}
            >
              Admin
            </button>
          )}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {firebaseUser ? (
            <button
              type="button"
              onClick={() => handleNav('office')}
              className="hidden md:inline-flex items-center px-5 py-2.5 bg-[#1A4331] text-white text-xs font-medium tracking-wide hover:bg-[#123023] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mi Oficina
            </button>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="hidden md:inline-flex items-center px-5 py-2.5 bg-[#1A4331] text-white text-xs font-medium tracking-wide hover:bg-[#123023] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ingresar
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 text-[#141D19] hover:text-[#1A4331] cursor-pointer"
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E1D8] bg-[#FAF9F6] px-6 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`block w-full text-left py-2.5 text-sm font-medium ${
                route === item.route ? 'text-[#1A4331]' : 'text-[#525D57]'
              }`}
            >
              {item.label}
            </button>
          ))}
          {firebaseUser && isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#525D57]"
            >
              Panel Administrativo
            </button>
          )}
          <div className="pt-3 border-t border-[#E4E1D8]">
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => handleNav('office')}
                className="w-full py-3 bg-[#1A4331] text-white text-sm font-medium"
              >
                Mi Oficina
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  signInWithGoogle();
                }}
                className="w-full py-3 bg-[#1A4331] text-white text-sm font-medium"
              >
                Ingresar con Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { navigate } = usePlatform();

  return (
    <footer className="bg-[#121B17] text-[#E9E7DF] no-print">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5">
            <p className="font-[family-name:var(--font-display)] text-3xl font-semibold text-white mb-3">
              Félix Vélez
            </p>
            <p className="text-sm text-[#B8C1BC] leading-relaxed max-w-md mb-4">
              Nutrición y Bienestar. Una comunidad educativa guiada por Félix Vélez y Maritza, enfocada en la información responsable, el liderazgo de servicio y la duplicación ordenada.
            </p>
            <p className="text-xs text-[#9BA6A0] leading-relaxed max-w-md">
              Aviso responsable: Los complementos alimenticios no sustituyen una alimentación balanceada ni diagnóstico o tratamiento médico. Esta plataforma no garantiza resultados de salud ni ingresos económicos automáticos.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-medium text-[#C9AE6D] mb-3">Plataforma</p>
            <button type="button" onClick={() => navigate('home')} className="block text-sm text-[#B8C1BC] hover:text-white cursor-pointer">
              Inicio y nuestra historia
            </button>
            <button type="button" onClick={() => navigate('products')} className="block text-sm text-[#B8C1BC] hover:text-white cursor-pointer">
              Productos principales
            </button>
            <button type="button" onClick={() => navigate('academy')} className="block text-sm text-[#B8C1BC] hover:text-white cursor-pointer">
              Academia Digital (5 niveles)
            </button>
            <button type="button" onClick={() => navigate('assistant')} className="block text-sm text-[#B8C1BC] hover:text-white cursor-pointer">
              Asistente Virtual 24/7
            </button>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-medium text-[#C9AE6D] mb-3">Acceso y comunidad</p>
            <button type="button" onClick={() => navigate('office')} className="block text-sm text-[#B8C1BC] hover:text-white cursor-pointer">
              Mi Oficina personal y enlace
            </button>
            <button type="button" onClick={() => navigate('home', { hash: 'registro' })} className="block text-sm text-[#B8C1BC] hover:text-white cursor-pointer">
              Formulario de registro
            </button>
            <button type="button" onClick={() => navigate('admin')} className="block text-sm text-[#B8C1BC] hover:text-white cursor-pointer">
              Panel administrativo
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9BA6A0]">
          <p>© {new Date().getFullYear()} Félix Vélez Nutrición y Bienestar. Todos los derechos reservados.</p>
          <p>Educación · Bienestar responsable · Duplicación ética</p>
        </div>
      </div>
    </footer>
  );
}
