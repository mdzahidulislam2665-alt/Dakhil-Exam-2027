
if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            const registration = await navigator.serviceWorker.register("./sw.js");

            console.log("Service Worker Registered Successfully!");

            // Check for updates every 60 seconds
            setInterval(() => {
                registration.update();
            }, 60000);

            registration.addEventListener("updatefound", () => {

                const newWorker = registration.installing;

                if (!newWorker) return;

                newWorker.addEventListener("statechange", () => {

                    if (
                        newWorker.state === "installed" &&
                        navigator.serviceWorker.controller
                    ) {
                        const updateNow = confirm(
                            "A new version is available. Update now?"
                        );

                        if (updateNow) {
                            newWorker.postMessage({
                                action: "SKIP_WAITING"
                            });
                        }
                    }

                });

            });

            navigator.serviceWorker.addEventListener("controllerchange", () => {
                window.location.reload();
            });

        } catch (error) {

            console.error("Service Worker Error:", error);

        }

    });

}
