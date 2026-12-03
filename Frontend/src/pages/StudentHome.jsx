import Navbar_section from "../components/Navbar_section";
import HeroSection from "../components/HeroSection";
import HowItWorks from "../components/HowItWorks";
import Categories from "../components/Categories";
import TopExperts from "../components/TopExperts";
import Footer from "../components/Footer";
import {enableNotifications  } from "../services/notificationService";
function StudentHome() {
    const handleEnableNotifications = async () => {
    const token = await enableNotifications();

    if (token) {
      alert("Notification enabled successfully!");
    } else {
      alert("Unable to enable notifications");
    }
  };
  return (
    <div className="student-home">


      <button onClick={handleEnableNotifications}>
        Enable Notifications
      </button>



      <Navbar_section memberMode />

      <main>
        <HeroSection studentMode />
        <HowItWorks studentMode />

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
