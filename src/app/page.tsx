import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const heroImage = PlaceHolderImages.find((p) => p.id === "hero-lodging");

  return (
    <section className="relative flex h-[calc(100vh-4rem)] items-center justify-center text-center">
      {heroImage && (
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          className="object-cover"
          priority
          data-ai-hint={heroImage.imageHint}
        />
      )}
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative z-10 mx-auto max-w-4xl p-4 text-white">
        <h1 className="animate-in fade-in slide-in-from-bottom-4 duration-1000 mb-4 text-4xl font-bold tracking-tight font-headline md:text-6xl">
          Your Hotel, Seamlessly Connected
        </h1>
        <p className="animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200 mx-auto mb-8 max-w-2xl text-lg text-white/80 md:text-xl">
          Join LodgingLink to streamline your hotel registration and manage your
          bookings effortlessly.
        </p>
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-400 flex flex-col justify-center gap-4 sm:flex-row">
          <Button
            asChild
            size="lg"
            className="bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Link href="/register">
              Register Your Hotel <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
