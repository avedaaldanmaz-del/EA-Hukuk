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
      message: error.message || 'Beklenmeyen bir hata oluştu.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#DCE1E8] rounded-lg p-8 text-center">
            <h2 className="text-2xl font-semibold text-[#0B192C] mb-3">
              İşlem Sırasında Bir Sorun Oluştu
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed mb-6">
              Sistem güvenliği veya veri erişimi sırasında bir kesinti yaşandı. Sayfayı yenileyerek tekrar deneyebilirsiniz.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0B192C] rounded-md hover:bg-[#132945] transition-colors whitespace-nowrap"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
