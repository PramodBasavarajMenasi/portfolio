import Providers from "@/components/Providers";
import SiteBackground from "@/components/SiteBackground";

// Every public page: the fixed 3D network behind the content, plus smooth scrolling.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteBackground />
      <Providers>{children}</Providers>
    </>
  );
}
