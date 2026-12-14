export const metadata = {
  title: "Comme Avant — Hub",
  manifest: "/hub.webmanifest",
  appleWebApp: { capable: true, title: "C&G Hub", statusBarStyle: "default" },
};
export default function HubLayout({ children }) {
  return children;
}
