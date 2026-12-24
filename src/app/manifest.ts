import type { MetadataRoute } from "next";
import { publicUrl } from "@/config/site";

export const dynamic = "force-static";

/** Lets phones add the app to the home screen and open it without the address bar. */
export default function manifest(): MetadataRoute.Manifest {
  const icon = { sizes: "512x512", type: "image/png" };
  return {
    id: publicUrl("/"),
    name: "LinguaApp",
    short_name: "LinguaApp",
    start_url: publicUrl("/"),
    scope: publicUrl("/"),
    display: "standalone",
    background_color: "#fff8ec",
    theme_color: "#ffffff",
    icons: [
      { ...icon, src: publicUrl("/icons/192.png"), sizes: "192x192" },
      { ...icon, src: publicUrl("/icons/512.png") },
      { ...icon, src: publicUrl("/icons/mask.png"), purpose: "maskable" },
    ],
  };
}
