import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

if ('FontFace' in window && 'DecompressionStream' in window) {
  import('./fonts/thmanyah.js')
    .then(({ loadThmanyah }) => loadThmanyah())
    .catch(() => { /* The system font stack keeps the feed readable offline. */ });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
