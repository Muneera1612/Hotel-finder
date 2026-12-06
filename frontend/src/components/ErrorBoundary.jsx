import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
          <h1>Something went wrong</h1>
          <p style={{ color: '#64748B', margin: '0.75rem 0 1.5rem' }}>
            We hit an unexpected error rendering this view. Please reload the page.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.assign('/')}
          >
            Return to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
