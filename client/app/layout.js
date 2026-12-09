import "./globals.css";
import { AuthProvider } from "../lib/auth";
import Navbar from "../components/layout/Navbar";

export const metadata = {
  title: "Event Platform",
  description: "Event management and registration platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
