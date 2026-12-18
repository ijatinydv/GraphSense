import "@fontsource-variable/dm-sans/index.css";
import "./globals.css";
export const metadata = { title: "GraphSense — Maths through sound and touch" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#graph">
          Skip to graph
        </a>
        {children}
      </body>
    </html>
  );
}
