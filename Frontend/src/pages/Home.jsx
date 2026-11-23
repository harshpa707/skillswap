import Navbar_section from "../components/Navbar_section";
import HeroSection from "../components/HeroSection";
import HowItWorks from "../components/HowItWorks";
import Categories from "../components/Categories";
import TopExperts from "../components/TopExperts";
import Testimonials from "../components/Testimonials";
import Footer from "../components/Footer";

function Home() {
  return (
    <>
      <Navbar_section />

      <main>
        <HeroSection />
        <HowItWorks />
        <Categories />
        <TopExperts />
        <Testimonials />
      </main>

      <Footer />
    </>
  );
}

export default Home;