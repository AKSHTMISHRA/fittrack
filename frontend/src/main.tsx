import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { store } from './store';
import { injectStore } from './services/api';
import './index.css';

injectStore(store.dispatch, store.getState);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { borderRadius: '8px', fontFamily: 'Inter, sans-serif' },
        }}
      />
    </Provider>
  </React.StrictMode>
);
