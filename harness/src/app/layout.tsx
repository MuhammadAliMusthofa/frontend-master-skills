import "./globals.css";
export const metadata = { title: { default: "Frontend Master", template: "%s | Frontend Master" } };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="id"><body>{children}</body></html>);
}
