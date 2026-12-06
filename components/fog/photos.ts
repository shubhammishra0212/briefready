/*
 * The home page photographs (Freepik, credited in the footer). Static imports,
 * so Next.js sizes them, serves AVIF/WebP from this site and gives each a tiny
 * blurred placeholder. All are decorative: the words carry the meaning.
 */
import cairn from "@/assets/photos/cairn.webp";
import desk from "@/assets/photos/desk-nature.webp";
import fogHills from "@/assets/photos/fog-hills.webp";
import golden from "@/assets/photos/golden-hills.webp";
import grass from "@/assets/photos/grass-fg.webp";
import midday from "@/assets/photos/midday-hills.webp";
import sunrise from "@/assets/photos/sunrise-valley.webp";
import teaHill from "@/assets/photos/tea-hill.webp";
import teaMist from "@/assets/photos/tea-mist.webp";

export const PHOTOS = { cairn, desk, fogHills, golden, grass, midday, sunrise, teaHill, teaMist };
