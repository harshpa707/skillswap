
import  { useState } from "react";
import Navbar_section from "../components/Navbar_section";
import Footer from "../components/Footer";
import { useSiteContent } from "../content/siteContentState";

function Contact() {
  const content = useSiteContent();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    alert("Your message has been submitted!");

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <>
      <Navbar_section />

      <section className="container py-5">
        {content.contact_image && (
          <img
            src={content.contact_image}
            alt="Contact SkillSwap"
            className="img-fluid rounded-4 shadow-sm mb-4"
          />
        )}

        <div className="text-center mb-5">
          <span className="badge bg-warning text-dark">
            {content.contact_badge ?? "Contact Us"}
          </span>

          <h1 className="fw-bold mt-3">
            {content.contact_title ?? (
              <>
                Get In <span className="text-warning">Touch</span>
              </>
            )}
          </h1>

          <p className="text-secondary">
            {content.contact_description ??
              "Have a question? We would love to hear from you."}
          </p>
        </div>

        <div className="row g-4">

          {/* Contact Information */}
          <div className="col-md-5">

            <div className="p-4 bg-light rounded-4 h-100">

              <h4 className="fw-bold mb-4">
                {content.contact_info_heading ?? "Contact Information"}
              </h4>

              <div className="d-flex gap-3 mb-4">
                <i className="bi bi-envelope-fill fs-4 text-warning"></i>
                <div>
                  <h6>Email</h6>
                  <p className="text-secondary">
                    {content.contact_email ?? "support@skillswap.com"}
                  </p>
                </div>
              </div>

              <div className="d-flex gap-3 mb-4">
                <i className="bi bi-telephone-fill fs-4 text-warning"></i>
                <div>
                  <h6>Phone</h6>
                  <p className="text-secondary">
                    {content.contact_phone ?? "+91 9876543210"}
                  </p>
                </div>
              </div>

              <div className="d-flex gap-3">
                <i className="bi bi-geo-alt-fill fs-4 text-warning"></i>
                <div>
                  <h6>Location</h6>
                  <p className="text-secondary">
                    {content.contact_location ?? "India"}
                  </p>
                </div>
              </div>

            </div>

          </div>

          {/* Contact Form */}
          <div className="col-md-7">

            <form
              className="p-4 border rounded-4 shadow-sm"
              onSubmit={handleSubmit}
            >

              <div className="mb-3">
                <label className="form-label">Your Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  name="subject"
                  className="form-control"
                  placeholder="Enter subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Message</label>
                <textarea
                  name="message"
                  className="form-control"
                  rows="5"
                  placeholder="Write your message..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                className="btn btn-warning w-100 fw-semibold"
              >
                {content.contact_submit_button ?? "Send Message"}
                <i className="bi bi-send ms-2"></i>
              </button>

            </form>

          </div>

        </div>

      </section>

      <Footer />
    </>
  );
}

export default Contact;
