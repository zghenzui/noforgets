import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('NoForgets failed to render', error, info);
    }
  }

  private retry = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="centered-page" id="main-content">
          <section className="message-card" role="alert">
            <p className="eyebrow">A small pause</p>
            <h1>Something went wrong</h1>
            <p>
              Your routines are still stored in this browser. Try opening this
              view again.
            </p>
            <button
              className="button button--primary"
              type="button"
              onClick={this.retry}
            >
              Try again
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
