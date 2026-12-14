import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { AppShell } from '@/components/AppShell';
import { ToastProvider } from '@/components/Toast';
import { AuthProvider } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Reclaim',
  description: 'Reclaim your voice.',
};

/**
 * Runs before hydration to set the .dark class from localStorage
 * ("reclaim-theme") or prefers-color-scheme — prevents a theme flash.
 */
const themeInitScript = `(function(){try{var t=window.localStorage.getItem('reclaim-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <AuthProvider>
          <ToastProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-tooltip focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-brand-contrast"
            >
              Skip to content
            </a>
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
