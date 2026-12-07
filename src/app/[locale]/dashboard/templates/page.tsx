import { setRequestLocale } from "next-intl/server";
import { TemplatesGalleryClient } from "@/components/workspace/TemplatesGalleryClient";

export default async function TemplatesGalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <TemplatesGalleryClient />;
}
