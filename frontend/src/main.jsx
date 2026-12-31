import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { BookmarkProvider } from './modules/bookmarks/context/BookmarkContext';
import ErrorBoundary from './shared/components/ErrorBoundary';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <BookmarkProvider>
          <App />
        </BookmarkProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
