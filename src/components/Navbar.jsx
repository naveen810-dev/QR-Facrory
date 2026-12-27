

function Navbar({theme, changeTheme}){

    return(
        <nav className="navBar">
            <div className="logo">
                <img src={theme === "light" ? "/Images/QR Factory Tech Logo.png" : "/Images/QR Factory Purple Scan Logo.png"} alt="" />
            </div>
            <div className="navActions">
                <button id="themeBtn" onClick={changeTheme} className="theme-Btn">{theme === "light" ? "🌙" : "☀️"}</button>
                <a href="#qr">
                <button className="start">Get Started</button>
                </a>
            </div>
            
        </nav>
    )
}
export default Navbar;