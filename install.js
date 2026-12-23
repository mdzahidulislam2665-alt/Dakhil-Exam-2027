
let deferredPrompt = null;

const installButton = document.createElement("button");

installButton.id = "install-app-btn";
installButton.textContent = "⬇ Install App";
installButton.style.cssText = `
    display: none;
    width: 100%;
    margin: 15px 0;
    padding: 15px;
    background: linear-gradient(135deg,#5479ff,#35d9e8);
    color: white;
    border: none;
    border-radius: 14px;
    font-size: 15px;
    font-weight: bold;
`;

document.addEventListener("DOMContentLoaded", () => {
    const header = document.getElementById("header");

    if (header) {
        header.appendChild(installButton);
    }
});

window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();

    deferredPrompt = event;

    installButton.style.display = "block";
});

installButton.addEventListener("click", async () => {

    if (!deferredPrompt) {
        alert("Please use Chrome menu > Install app or Add to Home screen.");
        return;
    }

    deferredPrompt.prompt();

    const result = await deferredPrompt.userChoice;

    if (result.outcome === "accepted") {
        installButton.textContent = "✓ Installation Started";
    }

    deferredPrompt = null;
    installButton.style.display = "none";
});

window.addEventListener("appinstalled", () => {
    installButton.style.display = "none";
    console.log("Dakhil Exam-2027 Installed!");
});
