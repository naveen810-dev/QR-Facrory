
import { useState, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";

function QRType() {

    const [qrtype, setQrType] = useState("website");

    const [qrSize, setQrSize] = useState(200);
    const [qrPadding, setQrPadding] = useState(2);
    const [qrColor, setQrColor] = useState("#000000");
    const [qrBackground, setQrBackground] = useState("#FFFFFF");
    const [level, setLevel] = useState("H");

    const [qrData, setQrData] = useState("");
    const [generated, setGenerated] = useState(false);

    const [fileName, setFileName] = useState("QR-Factory");

    const [logo, setLogo] = useState("");
    const [logoSize, setLogoSize] = useState(20);
    const [logoError, setLogoError] = useState("");

    const qrRef = useRef(null);
    const resultRef = useRef(null);

    // Generate QR Code
    function generateQR(e) {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        let data = "";

        if (qrtype === "website") {
            data = formData.get("link")?.trim();
        }

        else if (qrtype === "text") {
            data = formData.get("txt")?.trim();
        }

        else if (qrtype === "email") {
            data = `mailto:${formData.get("mail")?.trim()}`;
        }

        else if (qrtype === "phone") {
            data = `tel:${formData.get("phn")?.trim()}`;
        }

        else if (qrtype === "contact") {

            const name = formData.get("name")?.trim();
            const phone = formData.get("phno")?.trim() || "";
            const email = formData.get("mail2")?.trim() || "";
            const company = formData.get("company")?.trim() || "";

            data = [
                "BEGIN:VCARD",
                "VERSION:3.0",
                `FN:${name}`,
                `TEL:${phone}`,
                `EMAIL:${email}`,
                `ORG:${company}`,
                "END:VCARD"
            ].join("\n");
        }

        else if (qrtype === "wifi") {

            const ssid = formData.get("ssid")?.trim();
            const password = formData.get("pass") || "";
            const security = formData.get("wifiSecurity");

            const escapeWifi = (value) =>
                value.replace(/([\\;,:"])/g, "\\$1");

            data = security === "nopass"
                ? `WIFI:T:nopass;S:${escapeWifi(ssid)};;`
                : `WIFI:T:${security};S:${escapeWifi(ssid)};P:${escapeWifi(password)};;`;
        }

        if (!data) {
            alert("Please enter the required details.");
            return;
        }

        setQrData(data);
        setGenerated(true);

        // Scroll to QR Preview
        requestAnimationFrame(() => {
            resultRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        });
    }


    // Upload Logo
    function uploadLogo(e) {

        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/png",
            "image/jpeg",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setLogoError("Only PNG, JPG, JPEG and WebP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setLogoError("Logo size must be below 2 MB.");
            e.target.value = "";
            return;
        }

        setLogoError("");

        const reader = new FileReader();

        reader.onload = () => {
            setLogo(reader.result);
        };

        reader.onerror = () => {
            setLogoError("Unable to read this image.");
        };

        reader.readAsDataURL(file);
    }


    // Remove Logo
    function removeLogo() {

        setLogo("");
        setLogoError("");

        const fileInput = document.getElementById("uploadFile");

        if (fileInput) {
            fileInput.value = "";
        }
    }


    // Download QR as PNG
    function downloadQR() {

        const svg = qrRef.current?.querySelector("svg");

        if (!svg) {
            alert("Generate a QR code first.");
            return;
        }

        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(svg);

        const svgBlob = new Blob(
            [svgString],
            { type: "image/svg+xml;charset=utf-8" }
        );

        const svgURL = URL.createObjectURL(svgBlob);
        const image = new Image();

        image.onload = () => {

            const scale = 3;

            const canvas = document.createElement("canvas");

            canvas.width = image.width * scale;
            canvas.height = image.height * scale;

            const context = canvas.getContext("2d");

            if (!context) {
                URL.revokeObjectURL(svgURL);
                alert("Unable to create the image.");
                return;
            }

            context.scale(scale, scale);
            context.drawImage(image, 0, 0);

            canvas.toBlob((blob) => {

                URL.revokeObjectURL(svgURL);

                if (!blob) {
                    alert("Unable to download the QR image.");
                    return;
                }

                const downloadURL = URL.createObjectURL(blob);
                const link = document.createElement("a");

                const safeName = fileName.trim()
                    .replace(/[<>:"/\\|?*]/g, "-") || "QR-Factory";

                link.href = downloadURL;
                link.download = `${safeName}.png`;

                document.body.appendChild(link);
                link.click();
                link.remove();

                URL.revokeObjectURL(downloadURL);

            }, "image/png");
        };

        image.onerror = () => {
            URL.revokeObjectURL(svgURL);
            alert("Unable to process the QR image.");
        };

        image.src = svgURL;
    }


    // Calculate Logo Size
    const actualLogoSize = (Number(qrSize) * logoSize) / 100;


    return (

        <section className="QRType" id="qr">

            <div className="ipFunction">

                {/* BASIC DETAILS */}
                <div className="basic">

                    <h2>Basic Details</h2>

                    <div className="typeCards">

                        {[
                            "website",
                            "text",
                            "email",
                            "contact",
                            "phone",
                            "wifi"
                        ].map((type) => (

                            <div className="typeCard" key={type}>

                                <label htmlFor={type}>
                                    {type === "wifi"
                                        ? "Wi-Fi"
                                        : type.charAt(0).toUpperCase() + type.slice(1)}
                                </label>

                                <input
                                    type="radio"
                                    id={type}
                                    name="ipType"
                                    value={type}
                                    checked={qrtype === type}
                                    onChange={(e) => {
                                        setQrType(e.target.value);
                                        setGenerated(false);
                                    }}
                                />

                            </div>

                        ))}

                    </div>


                    {/* INPUT FORM */}
                    <div className="ipForm">

                        <form onSubmit={generateQR}>

                            {qrtype === "website" && (
                                <>
                                    <label htmlFor="link">URL / Link *</label>

                                    <input
                                        type="url"
                                        id="link"
                                        name="link"
                                        placeholder="https://example.com"
                                        required
                                    />
                                </>
                            )}

                            {qrtype === "text" && (
                                <>
                                    <label htmlFor="txt">Text Content *</label>

                                    <textarea
                                        id="txt"
                                        name="txt"
                                        placeholder="Enter your text..."
                                        required
                                    />
                                </>
                            )}

                            {qrtype === "email" && (
                                <>
                                    <label htmlFor="mail">Email *</label>

                                    <input
                                        type="email"
                                        id="mail"
                                        name="mail"
                                        placeholder="example@mail.com"
                                        required
                                    />
                                </>
                            )}

                            {qrtype === "contact" && (
                                <>
                                    <label htmlFor="name">Name *</label>

                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        placeholder="John"
                                        required
                                    />

                                    <label htmlFor="phno">Phone Number</label>

                                    <input
                                        type="tel"
                                        id="phno"
                                        name="phno"
                                        placeholder="+91 9876543210"
                                    />

                                    <label htmlFor="mail2">Email</label>

                                    <input
                                        type="email"
                                        id="mail2"
                                        name="mail2"
                                        placeholder="example@mail.com"
                                    />

                                    <label htmlFor="company">Company</label>

                                    <input
                                        type="text"
                                        id="company"
                                        name="company"
                                        placeholder="ABC Inc."
                                    />
                                </>
                            )}

                            {qrtype === "phone" && (
                                <>
                                    <label htmlFor="phn">Phone Number *</label>

                                    <input
                                        type="tel"
                                        id="phn"
                                        name="phn"
                                        placeholder="+91 9876543210"
                                        required
                                    />
                                </>
                            )}

                            {qrtype === "wifi" && (
                                <>
                                    <label htmlFor="ssid">Network Name (SSID) *</label>

                                    <input
                                        type="text"
                                        id="ssid"
                                        name="ssid"
                                        placeholder="My Wi-Fi"
                                        required
                                    />

                                    <label htmlFor="pass">Password</label>

                                    <input
                                        type="password"
                                        id="pass"
                                        name="pass"
                                        placeholder="Enter password"
                                    />

                                    <label htmlFor="wifiSecurity">
                                        Encryption / Security
                                    </label>

                                    <select
                                        name="wifiSecurity"
                                        id="wifiSecurity"
                                    >
                                        <option value="WPA">WPA / WPA2</option>
                                        <option value="WEP">WEP</option>
                                        <option value="nopass">No Password</option>
                                    </select>
                                </>
                            )}

                            <button
                                type="submit"
                                id="generate-btn"
                            >
                                Generate QR Code
                            </button>

                        </form>

                    </div>

                </div>


                {/* ADVANCED SETTINGS */}
                <div className="advanceSettings">

                    <h2>Advanced Settings</h2>

                    <div className="settings">

                        {/* FILE NAME */}
                        <div className="setting">

                            <label htmlFor="fileName">
                                QR Code Image Name
                            </label>

                            <input
                                type="text"
                                id="fileName"
                                value={fileName}
                                onChange={(e) => setFileName(e.target.value)}
                                placeholder="QR-Factory"
                            />

                        </div>


                        {/* QR SIZE */}
                        <div className="setting">

                            <label htmlFor="qrSize">QR Size</label>

                            <select
                                id="qrSize"
                                value={qrSize}
                                onChange={(e) => setQrSize(Number(e.target.value))}
                            >
                                <option value={150}>150 × 150</option>
                                <option value={200}>200 × 200</option>
                                <option value={250}>250 × 250</option>
                                <option value={300}>300 × 300</option>
                            </select>

                        </div>


                        {/* QR PADDING */}
                        <div className="setting">

                            <label htmlFor="qrpad">QR Padding</label>

                            <select
                                id="qrpad"
                                value={qrPadding}
                                onChange={(e) => setQrPadding(Number(e.target.value))}
                            >
                                <option value={2}>2 modules</option>
                                <option value={3}>3 modules</option>
                                <option value={4}>4 modules</option>
                                <option value={5}>5 modules</option>
                                <option value={6}>6 modules</option>
                            </select>

                        </div>


                        {/* QR COLORS */}
                        <div className="setting colorSetting">

                            <div>
                                <label htmlFor="qrClr">QR Colour</label>

                                <input
                                    type="color"
                                    id="qrClr"
                                    value={qrColor}
                                    onChange={(e) => setQrColor(e.target.value)}
                                />
                            </div>

                            <div>
                                <label htmlFor="qrbackClr">Background Colour</label>

                                <input
                                    type="color"
                                    id="qrbackClr"
                                    value={qrBackground}
                                    onChange={(e) => setQrBackground(e.target.value)}
                                />
                            </div>

                        </div>


                        {/* ERROR CORRECTION */}
                        <div className="setting errorSetting">

                            {[
                                { value: "L", percent: "7%" },
                                { value: "M", percent: "15%" },
                                { value: "Q", percent: "25%" },
                                { value: "H", percent: "30%" }
                            ].map((item) => (

                                <div className="error" key={item.value}>

                                    <label htmlFor={`level-${item.value}`}>
                                        <h3>{item.value}</h3>
                                        <span>{item.percent}</span>
                                    </label>

                                    <input
                                        type="radio"
                                        id={`level-${item.value}`}
                                        name="error"
                                        value={item.value}
                                        checked={level === item.value}
                                        onChange={(e) => setLevel(e.target.value)}
                                    />

                                </div>

                            ))}

                        </div>


                        {/* LOGO UPLOAD */}
                        <div className="logoUpload">

                            <label htmlFor="uploadFile">
                                Upload Logo
                            </label>

                            <div className="fileUpload">

                                <span>
                                    {logo ? "Logo Uploaded" : "Click To Upload Logo"}
                                </span>

                                <input
                                    type="file"
                                    id="uploadFile"
                                    accept="image/png, image/jpeg, image/webp"
                                    onChange={uploadLogo}
                                />

                            </div>

                            <small>
                                PNG, JPG, JPEG, WebP · Max 2 MB
                            </small>

                            {logoError && (
                                <p className="logoError">{logoError}</p>
                            )}


                            {/* LOGO SIZE */}
                            {logo && (
                                <div className="logoSizeSetting">

                                    <div className="logoSizeHeading">

                                        <label htmlFor="logoSize">
                                            Logo Size
                                        </label>

                                        <span>{logoSize}%</span>

                                    </div>

                                    <input
                                        type="range"
                                        id="logoSize"
                                        min="10"
                                        max="30"
                                        step="1"
                                        value={logoSize}
                                        onChange={(e) => setLogoSize(Number(e.target.value))}
                                    />

                                    <div className="sliderValues">
                                        <span>Small · 10%</span>
                                        <span>Large · 30%</span>
                                    </div>

                                    <small>
                                        Actual logo size: {Math.round(actualLogoSize)} px
                                    </small>

                                </div>
                            )}


                            {/* LOGO PREVIEW */}
                            {logo && (
                                <div className="uploadedLogo">

                                    <img
                                        src={logo}
                                        alt="Uploaded logo"
                                    />

                                    <button
                                        type="button"
                                        onClick={removeLogo}
                                    >
                                        Remove Logo
                                    </button>

                                </div>
                            )}

                        </div>

                    </div>

                </div>

            </div>


            {/* QR PREVIEW */}
            <div className="result" id="result" ref={resultRef}>

                <div className="resultCard">

                    <div className="resultImage" ref={qrRef}>

                        {generated ? (

                            <QRCodeSVG
                                value={qrData}
                                size={Number(qrSize)}
                                fgColor={qrColor}
                                bgColor={qrBackground}
                                level={level}
                                marginSize={qrPadding}

                                imageSettings={
                                    logo
                                        ? {
                                            src: logo,
                                            width: actualLogoSize,
                                            height: actualLogoSize,
                                            excavate: true
                                        }
                                        : undefined
                                }
                            />

                        ) : (

                            <img
                                src="/Images/Purple QR Code on Transparent Grid.png"
                                alt="QR Code Preview"
                            />

                        )}

                    </div>


                    <h2>QR Code Preview</h2>

                    <p>
                        {generated
                            ? "Your QR is Ready!"
                            : "Your QR will show here"}
                    </p>


                    {generated && (
                        <button
                            type="button"
                            onClick={downloadQR}
                        >
                            Download QR Code
                        </button>
                    )}

                </div>

            </div>

        </section>
    );
}

export default QRType;
