import { ReactNode } from 'react';
import { ScrollViewStyleReset } from 'expo-router/html';
import colors from '@/constants/colors.json';

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en" style={{ colorScheme: 'dark' }}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <ScrollViewStyleReset />
      </head>
      <body style={{ backgroundColor: colors.canvas }}>{children}</body>
    </html>
  );
}
