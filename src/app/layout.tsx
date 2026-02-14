import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EventRental Pro - Event Rental Management Platform',
  description: 'All-in-one event rental management software for inventory, proposals, contracts, payments, and logistics.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  );
}
