import Link from "next/link";
import { Library, Sparkles } from "lucide-react";
import { BigButton } from "@/components/ui/BigButton";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="space-y-8">
        <div className="text-7xl">🌙✨</div>
        <h1 className="text-5xl font-bold leading-tight sm:text-6xl">
          Bedtime Stories
        </h1>
        <p className="mx-auto max-w-xl text-xl leading-relaxed text-cocoa-soft">
          Tell us about your day — something funny, something nice, and a tiny
          tricky bit — and we&apos;ll spin it into a magical bedtime story
          just for you.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 pt-2 sm:flex-row">
          <Link href="/new">
            <BigButton variant="peach" size="xl">
              <span className="flex items-center gap-2">
                <Sparkles className="h-6 w-6" />
                Start a new story
              </span>
            </BigButton>
          </Link>
          <Link href="/library">
            <BigButton variant="ghost" size="lg">
              <span className="flex items-center gap-2">
                <Library className="h-5 w-5" />
                My stories
              </span>
            </BigButton>
          </Link>
        </div>
      </div>
    </main>
  );
}
