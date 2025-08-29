
import React from 'react';
import QrCodeGenerator from './components/QrCodeGenerator';

function App() {
  // useEffect to set dark mode if preferred by user system settings
  React.useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    // Always set dark for this premium look
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <main className="bg-slate-900 bg-gradient-to-br from-gray-900 via-slate-900 to-black min-h-screen w-full flex items-center justify-center p-4 font-sans transition-colors duration-300">
      <div className="absolute inset-0 z-0 opacity-20">
        <div className="absolute w-96 h-96 bg-blue-500 rounded-full -top-32 -left-32 blur-3xl"></div>
        <div className="absolute w-96 h-96 bg-purple-500 rounded-full -bottom-32 -right-32 blur-3xl"></div>
      </div>
      <div className="relative z-10">
        <QrCodeGenerator />
      </div>
    </main>
  );
}

export default App;
