import Navbar from "./components/Navbar";
import Home from "./components/Home";
import QRType from "./components/Code-Generator";
import { useState } from "react";
import Footer from "./components/Footer";

function App(){

  const [theme ,setTheme] =  useState("dark");

  function changeTheme(){
    const newTheme = theme === "light" ? "dark" : "light";

    setTheme(newTheme);


    document.documentElement.setAttribute("data-theme", newTheme);
  }

  return(


    <>
    <Navbar theme={theme} changeTheme={changeTheme} />
    <Home />
    <QRType />
    <Footer />
    </>
  )
}

export default App;