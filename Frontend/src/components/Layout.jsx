import { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout({ children, fullBleed = false }) {
  const [search, setSearch] = useState("");

  return (
    <div style={shell}>
      <Navbar search={search} setSearch={setSearch} />
      <main style={fullBleed ? fullMain : constrainedMain}>
        {children && typeof children === "function"
          ? children(search)
          : children}
      </main>
      <Footer />
    </div>
  );
}

const shell = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  background: "var(--bg)"
};

const fullMain = {
  flex: 1,
  width: "100%"
};

const constrainedMain = {
  flex: 1,
  width: "100%",
  maxWidth: "1400px",
  margin: "0 auto",
  padding: "0 20px"
};
