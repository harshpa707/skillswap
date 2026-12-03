import Navbar_section from "../components/Navbar_section";
import HeroSection from "../components/HeroSection";
import HowItWorks from "../components/HowItWorks";
import Categories from "../components/Categories";
import TopExperts from "../components/TopExperts";
import Footer from "../components/Footer";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import { enableNotifications } from "../services/notificationService";

function StudentHome() {
  const { user, setUser } = useAuth();

  const handleEnableNotifications = async () => {
    try {
      await enableNotifications();
      const { data } = await api.patch("/users/me/settings", {
        notifications: true,
        emailUpdates: user.settings?.emailUpdates ?? false,
      });
      setUser(data.user);
      alert("Notification enabled successfully!");
    } catch (error) {
      console.error("Unable to enable push notifications:", error);
      alert(
        error.response?.data?.message ||
          error.message ||
          "Unable to enable notifications"
      );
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
