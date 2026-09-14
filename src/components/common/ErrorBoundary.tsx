import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export interface ErrorBoundaryProps {
  key?: React.Key | string | number | null | undefined;
  children?: ReactNode;
  onReset?: () => void;
  onGoHome?: () => void;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

const ComponentBase = (React.Component || class {}) as new <P, S>(props: P) => {
  props: P;
  state: S;
  setState(state: Partial<S> | ((prevState: S, props: P) => Partial<S>), callback?: () => void): void;
  render(): ReactNode;
};

export class ErrorBoundary extends ComponentBase<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary capturó un error de runtime:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onGoHome) {
      this.props.onGoHome();
    }
  };

  render() {
    if (this.state.hasError) {
      const isDev = process.env.NODE_ENV !== 'production';

      return (
        <div className="w-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-white/80 backdrop-blur-xs rounded-2xl border border-rose-200/80 shadow-sm animate-in fade-in duration-200">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-4 shadow-xs">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <h3 className="text-base font-bold text-slate-900 mb-1">
            Este módulo tuvo un problema
          </h3>

          <p className="text-xs text-slate-500 max-w-md text-center mb-6">
            Se produjo un inconveniente inesperado al cargar o renderizar esta vista. La barra de navegación y las demás funciones del sistema siguen operativas.
          </p>

          <div className="flex items-center gap-3 mb-6">
            <button
              type="button"
              onClick={this.handleReset}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reintentar</span>
            </button>

            <button
              type="button"
              onClick={this.handleGoHome}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-slate-500" />
              <span>Volver al inicio</span>
            </button>
          </div>

          {isDev && this.state.error && (
            <div className="w-full max-w-2xl bg-slate-900 text-rose-300 p-4 rounded-xl border border-slate-800 text-[11px] font-mono overflow-x-auto text-left shadow-inner space-y-1">
              <div className="font-bold text-rose-400 border-b border-slate-800 pb-1 mb-1">
                Detalle técnico (Modo Desarrollo):
              </div>
              <div>{this.state.error.name}: {this.state.error.message}</div>
              {this.state.error.stack && (
                <pre className="text-[10px] text-slate-400 whitespace-pre-wrap mt-2">
                  {this.state.error.stack}
                </pre>
              )}
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
