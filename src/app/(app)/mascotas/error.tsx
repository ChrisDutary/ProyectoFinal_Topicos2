"use client";

import { ErrorCarga } from "@/components/layout/ErrorCarga";

export default function ErrorSeccion({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <ErrorCarga retry={retry} />;
}
