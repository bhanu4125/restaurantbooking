import { Component } from 'react';
import { RotateCcw } from 'lucide-react';

/**
 * React Error Boundary providing an editorial fallback UI if a component
 * throws during rendering.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-cream px-6 text-ink">
          <div className="ambra-card max-w-lg p-8 text-center sm:p-10">
            <p className="ambra-eyebrow">AMBRA Ristorante</p>
            <h1 className="mt-3 font-display text-4xl uppercase text-burgundy">
              A Momentary Interruption
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Return to Dining Room
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
