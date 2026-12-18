import React from 'react';
import { isChunkLoadError, reloadOnceForFreshChunks } from '../utils/lazyWithRetry';

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error('UI error:', error); if (isChunkLoadError(error)) reloadOnceForFreshChunks(); }
  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] p-6 text-center">
          <p className="text-xl font-semibold text-gray-800 mb-2">Something went wrong on this page.</p>
          <p className="text-gray-600 mb-4">Please reload. If it keeps happening, log out and log in again.</p>
          <button className="px-5 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700"
            onClick={() => window.location.reload()}>Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}
export default ErrorBoundary;
