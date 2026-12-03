import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/** Penjaga terakhir agar error render tidak membuat layar putih. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="mx-auto max-w-md p-10 text-center">
          <h1 className="text-xl font-semibold">Terjadi kesalahan</h1>
          <p className="mt-2 text-sm text-cocoa">
            Halaman gagal ditampilkan. Muat ulang halaman, atau kembali ke beranda.
          </p>
          <a href="/" className="mt-4 inline-block text-sm font-medium underline">
            Ke beranda
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}
