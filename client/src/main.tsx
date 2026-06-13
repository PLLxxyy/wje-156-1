import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ShiftTimesProvider } from './context/ShiftTimesContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <ShiftTimesProvider>
        <App />
      </ShiftTimesProvider>
    </AuthProvider>
  </React.StrictMode>
);
