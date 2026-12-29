import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocurrió un error inesperado al renderizar la interfaz.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary captured error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] px-6 py-16">
          <div className="max-w-lg w-full border border-[#E4E1D8] bg-white p-8">
            <p className="text-xs font-medium tracking-wider text-[#B59449] mb-2">
              Aviso del sistema
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#141D19] mb-3">
              No pudimos cargar esta vista
            </h1>
            <p className="text-sm text-[#525D57] leading-relaxed mb-6">
              Se detectó un problema temporal al comunicarse con la aplicación. Puedes recargar la página para continuar.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#1A4331] text-white text-sm font-medium hover:bg-[#123023] transition-colors cursor-pointer"
            >
              Recargar plataforma
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
