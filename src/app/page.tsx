import Image from "next/image";
import RisingProduct from "./components/RisingProduct";
import FallingProduct from "./components/FallingProduct";
import AllProducts from "./components/AllProducts";
import HeroSection from "./components/HeroSection";

export default function Home() {
  return (
    <>
          <HeroSection />
          <RisingProduct />
          <FallingProduct />
          <AllProducts />
    </>
  );
}
