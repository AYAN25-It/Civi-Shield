import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {

  return (

    <div className="bg-[#020817] text-white min-h-screen">

      {/* SIDEBAR */}
      <Sidebar />


      {/* NAVBAR */}
      <Navbar />


      {/* PAGE CONTENT */}
      <main className="ml-64">

        {/* extra spacing below navbar */}
        <div className="pt-24 px-8 pb-8">

          {children}

        </div>

      </main>

    </div>

  );

};

export default Layout;