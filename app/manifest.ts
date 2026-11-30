import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SymptoSphere", short_name: "SymptoSphere", start_url: "/", display: "standalone",
    background_color: "#ffffff", theme_color: "#244855",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
