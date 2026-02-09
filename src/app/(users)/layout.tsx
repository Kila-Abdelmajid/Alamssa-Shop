import type { Metadata } from 'next';
import '../globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer/Footer';

export const metadata: Metadata = {
  title: 'Alamssa Shop',
  description: 'Discover the latest fashion trends',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="relative  ">
        < Header />
      
        
        <div className="relative z-10">
          {children}
        </div>
        < Footer  />
      </body>
    </html>
  );
}