import Navbar_section from "../components/Navbar_section";
import HeroSection from "../components/HeroSection";
import HowItWorks from "../components/HowItWorks";
import Categories from "../components/Categories";
import TopExperts from "../components/TopExperts";
import UpcomingSessions from "../components/UpcomingSessions";
import Footer from "../components/Footer";

function StudentHome() {
  return (
    <div className="student-home">
      <Navbar_section memberMode />

      <main>
        <HeroSection studentMode />
        <HowItWorks studentMode />

        <section className="container py-3">
          <UpcomingSessions />
        </section>

        <section className="student-discovery container">
          <Categories studentMode />
        </section>

        <TopExperts studentMode />
      </main>

      <Footer />
    </div>
  );
}

export default StudentHome;
