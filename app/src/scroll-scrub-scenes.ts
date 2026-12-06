import { createElement } from "react";
import type {
  ScrollScrubScene,
  ScrollScrubTheme,
} from "@/components/scroll-scrub/scroll-scrub";

export const scrollScrubTheme: ScrollScrubTheme = {
  accent: "#B8976A",
  background: "#F0ECE3",
  ink: "#0F0F0F",
  muted: "#6B645A",
};

export const scrollScrubScenes: ScrollScrubScene[] = [
  {
    body: "Des parfums de caractère, à découvrir dans la quantité qui vous convient. Du premier essai au flacon complet, le prix est clair avant la commande.",
    clip: "/assets/world/scene-01.mp4",
    id: "the-scent-cabinet",
    kicker: "Boutique de parfums · Mauritanie",
    label: "L'essence",
    mobileClip: "/assets/world/scene-01-mobile.mp4",
    mobilePoster: "/assets/world/scene-01-mobile-poster.png",
    poster: "/assets/world/scene-01-poster.png",
    tags: ["Dès 10 ml", "Prix en MRU", "Commande WhatsApp"],
    title: "Des signatures rares, à votre mesure.",
    scroll: 3.1,
    objectPosition: "50% 50%",
    mobileObjectPosition: "50% 50%",
    actions: createElement(
      "a",
      { className: "hero-discover-link", href: "#catalogue" },
      createElement("span", { className: "copy-fr" }, "Découvrir les parfums"),
      createElement("span", { className: "copy-ar" }, "اكتشف العطور"),
      createElement("span", { "aria-hidden": true, className: "hero-discover-arrow" }, "↗"),
    ),
  },
];

export const scrollScrubScenesAr: ScrollScrubScene[] = [
  {
    body: "عطور مميزة تكتشفها بالكمية التي تناسبك. من التجربة الأولى حتى القارورة الكاملة، السعر واضح قبل تأكيد الطلب.",
    clip: "/assets/world/scene-01.mp4",
    id: "the-scent-cabinet",
    kicker: "متجر عطور · موريتانيا",
    label: "الرائحة",
    mobileClip: "/assets/world/scene-01-mobile.mp4",
    mobilePoster: "/assets/world/scene-01-mobile-poster.png",
    poster: "/assets/world/scene-01-poster.png",
    tags: ["ابتداءً من 10 مل", "الأسعار بالأوقية الجديدة", "الطلب عبر واتساب"],
    title: "توقيعات عطرية نادرة، على ذوقك.",
    scroll: 3.1,
    objectPosition: "50% 50%",
    mobileObjectPosition: "50% 50%",
    actions: createElement(
      "a",
      { className: "hero-discover-link", href: "#catalogue" },
      createElement("span", null, "اكتشف العطور"),
      createElement("span", { "aria-hidden": true, className: "hero-discover-arrow" }, "↗"),
    ),
  },
];
