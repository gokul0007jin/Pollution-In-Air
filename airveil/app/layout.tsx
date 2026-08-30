import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AirVeil — See the Invisible',
  description:
    'Real-time 3D global air pollution visualization. Witness the invisible threat of air pollution and its impact on humans, animals, and plants.',
  keywords: ['air pollution', 'AQI', 'PM2.5', 'air quality', '3D globe', 'environment'],
  openGraph: {
    title: 'AirVeil — See the Invisible',
    description: 'Real-time 3D air pollution visualization',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#050a14" />
      </head>
      <body className="bg-space text-slate-200 antialiased overflow-hidden">
        {children}
      </body>
    </html>
  );
}
