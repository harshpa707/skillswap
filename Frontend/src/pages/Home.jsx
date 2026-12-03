
import { Navigate } from "react-router-dom";

import Navbar_section from "../components/Navbar_section";
import HeroSection from "../components/HeroSection";
import HowItWorks from "../components/HowItWorks";
import TopExperts from "../components/TopExperts";
import Testimonials from "../components/Testimonials";
import Footer from "../components/Footer";

import StudentHome from "./StudentHome";
import TeacherHome from "./TeacherHome";
import { useAuth } from "../auth/useAuth";

function Home() {
  const { user: currentUser } = useAuth();

  const role =
    typeof currentUser?.role === "string"
      ? currentUser.role.toLowerCase()
      : "";
  if (role === "student") {
    return <StudentHome />;
  }

  if (role === "teacher") {
    return <TeacherHome />;
  }

  return (
    <>
      <Navbar_section />

      <main>
        <HeroSection />
        <HowItWorks />
        <TopExperts />
        <Testimonials />
      </main>

      <Footer />
    </>
  );
}

export default Home;
