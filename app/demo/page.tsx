import type { Metadata } from "next";
import { Suspense } from "react";
import DemoWorkspace from "../components/demo-workspace";

export const metadata: Metadata = {
  title: "AMS Malaysia — Demo accounts",
  alternates: { canonical: "/demo" },
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  return <Suspense fallback={<main className="demo-shell">AMS Malaysia · Demo / 示范</main>}><DemoWorkspace /></Suspense>;
}
