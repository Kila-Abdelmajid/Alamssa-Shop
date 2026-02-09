import type { Metadata } from 'next';
import '../globals.css';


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
        {/* Fond d'écran global */}
        <div className="fixed inset-0 -z-50 min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
          <div 
            // className="absolute inset-0 bg-[url('/ocean/oceanImage.gif')] bg-cover bg-center bg-fixed"
            // aria-hidden="true"
          />
          <div className="absolute inset-0  mix-blend-multiply" />
        </div>
        
        {/* Contenu principal */}
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  );
}