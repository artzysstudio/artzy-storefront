import { WhatsAppMeasurement } from '@/hooks/useAnalytics';
import LaunchGate from "@/components/LaunchGate";
import ArtzyMuseFloater from "@/components/ArtzyMuseFloater";
import MediaProtection from "@/components/MediaProtection";
import { CartProvider } from "@/context/CartContext";
import { CustomerProvider } from "@/context/CustomerContext";

export default function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <CustomerProvider>
      <CartProvider>
        <LaunchGate>
          {children}
          <WhatsAppMeasurement />
          <MediaProtection />
          <ArtzyMuseFloater />
        </LaunchGate>
      </CartProvider>
    </CustomerProvider>
  );
}
