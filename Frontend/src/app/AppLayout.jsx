import React from "react";
import Nav from "../features/Shared/Components/Nav";
import Footer from "../features/Shared/Components/Footer";
import { Outlet } from "react-router";

const AppLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#fbf9f6]">
      <Nav />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default AppLayout;
