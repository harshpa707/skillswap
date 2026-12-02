import { Navigate } from "react-router-dom";
import Navbar_section from "../components/Navbar_section";
import HeroSection from "../components/HeroSection";
import HowItWorks from "../components/HowItWorks";

import TopExperts from "../components/TopExperts";
import Testimonials from "../components/Testimonials";
import Footer from "../components/Footer";
import StudentHome from "./StudentHome";
import TeacherHome from "./TeacherHome";
import { readCurrentUser } from "../utils/skillRequests";

function Home() {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const currentUser = readCurrentUser();

  const role =
    typeof currentUser?.role === "string"
      ? currentUser.role.toLowerCase()
      : "";

  if (isLoggedIn && role === "student") {
    return <StudentHome />;
  }

  if (isLoggedIn && role === "teacher") {
    return <TeacherHome />;
  }

  if (!isLoggedIn) {
    return <Navigate to="/signup" replace />;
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
