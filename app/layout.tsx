import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'NEARMAXX | Good help. Close to home.',
    template: '%s | NEARMAXX',
  },
  description:
    'Find, compare and book skilled local professionals in Bengaluru.',
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
