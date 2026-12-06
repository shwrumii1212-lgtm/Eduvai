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
      message: error?.message || 'Terjadi kesalahan saat memproses data aplikasi.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('EDUVAI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#E7EFF8] flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-[#C3D7ED] shadow-lg max-w-md w-full p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B] flex items-center justify-center mx-auto font-bold text-lg">
              !
            </div>
            <h2 className="font-heading text-lg font-bold text-[#142B4A]">
              Terjadi Gangguan Koneksi / Data
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Silakan muat ulang halaman untuk menyinkronkan ulang akunmu dengan server cloud.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
