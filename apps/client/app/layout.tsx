import '../src/shared/styles/global.scss';
import { AppProviders } from '../src/shared/lib';
import { Header } from '../src/widgets/header';

export const metadata = {
  title: 'DevRPG - Learn Tech Through Gaming',
  description: 'Gamified platform for tracking your technology learning progress based on roadmap.sh',
  keywords: ['learning', 'roadmap', 'developer', 'programming', 'gamification'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppProviders>
          <div className="page">
            <Header />
            <main className="main">{children}</main>
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
