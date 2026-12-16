import React, { Component } from 'react';

/**
 * Production ErrorBoundary to catch runtime or lazy-chunk errors gracefully.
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

  componentDidCatch(error, errorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass-card api-error-card" role="alert">
          <span className="error-icon" aria-hidden="true">⚠️</span>
          <h3>Something went wrong loading this section</h3>
          <p>{this.state.errorMessage}</p>
          <button
            type="button"
            className="btn-retry"
            onClick={this.handleRetry}
          >
            🔄 Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
