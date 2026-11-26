
import DashboardTopbar from "./DashboardTopbar";
import Navbar_section from "./Navbar_section";

function DashboardPageLayout({ title, children }) {
  return (
    <>
      <Navbar_section />
      <div className="dashboard-wrapper">

      <main className="dashboard-main container">
        <DashboardTopbar />

        <div className="dashboard-content container">
          <h5 className="mb-3">{title}</h5>
          {children}
        </div>
      </main>
      </div>
    </>
  );
}

export default DashboardPageLayout;
