/**
 * Photography Studio Page
 * Standalone page for professional photography-style image generation
 */

import { PhotographyStudio } from "@/lib/photography/ui"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Photography Studio - Zulu.Chat",
  description:
    "Generate professional photography-style images with AI. Create stunning portraits, landscapes, product shots, and more.",
}

export default function PhotographyPage() {
  return <PhotographyStudio />
}
