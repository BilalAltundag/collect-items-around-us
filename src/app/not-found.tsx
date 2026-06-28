import Link from "next/link";
import { buttonClasses } from "@/components/button-styles";

export default function NotFound() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center text-center">
      <div className="text-5xl mb-4">🍃</div>
      <h1 className="text-2xl font-semibold">Burada bir şey yok</h1>
      <p className="text-[var(--muted)] mt-2">
        Aradığın sayfa kaybolmuş olabilir.
      </p>
      <Link href="/" className={`${buttonClasses("primary", "md")} mt-6`}>
        Ana sayfaya dön
      </Link>
    </div>
  );
}
