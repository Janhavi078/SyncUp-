import '../styles/globals.css';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useSockets } from '../hooks/useSockets';
import useStore from '../store/useStore';

function SocketProvider({ children }) {
  useSockets(); // connect WebSocket after login
  return children;
}

export default function App({ Component, pageProps }) {
  const initAuth = useStore((s) => s.initAuth);

  useEffect(() => {
    initAuth();
  }, []);

  const noLayout = Component.noLayout;

  return (
    <SocketProvider>
      <div className="min-h-screen flex flex-col bg-surface text-slate-200 font-body">
        {!noLayout && <Navbar />}

        <main className="flex-1">
          <Component {...pageProps} />
        </main>

        {!noLayout && <Footer />}
      </div>

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#161b27',
            color: '#e2e8f0',
            border: '1px solid #1e2535',
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
          },
        }}
      />
    </SocketProvider>
  );
}
