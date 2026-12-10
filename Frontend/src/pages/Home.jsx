import Hero from "../components/Hero";
import CategoryShowcase from "../components/CategoryShowcase";
import NewArrivalsection from "../components/NewArrivalsection";
import TopSelling from "../components/TopSelling";
import Reviews from "../components/Reviews";
import NewsLetter from "../components/NewsLetter";
import WhatsAppButton from "../components/WhatsAppButton";

export default function Home() {
  return (
    <div style={{ overflowX: "hidden" }}>
      <Hero />
      <div id="collections" className="ecom-container">
        <CategoryShowcase />
        <NewArrivalsection />
        <TopSelling />
        <Reviews />
        <NewsLetter />
      </div>
      <WhatsAppButton />
    </div>
  );
}
