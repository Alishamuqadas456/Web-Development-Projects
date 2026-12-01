/* =========================================================
   SHOPEASE PAGE LOADER
   Loads each /pages/*.html into its placeholder,
   THEN loads script.js so all DOM lookups succeed.
   ========================================================= */

document.addEventListener("DOMContentLoaded", async () => {

    const placeholders = document.querySelectorAll("[data-page]");

    try {
        // Load all page fragments in parallel
        await Promise.all(
            Array.from(placeholders).map(async (placeholder) => {
                const name = placeholder.getAttribute("data-page");
                const response = await fetch(`pages/${name}.html`);

                if (!response.ok) {
                    throw new Error(`Failed to load pages/${name}.html`);
                }

                placeholder.innerHTML = await response.text();
            })
        );

        // IMPORTANT: Load script.js AFTER fragments are in place,
        // so document.getElementById() calls inside script.js work.
        await loadScript("js/script.js");

        // Trigger a hashchange so script.js shows the right page
        // (in case the user opened index.html#products directly)
        window.dispatchEvent(new HashChangeEvent("hashchange"));

    } catch (error) {
        console.error("ShopEase page loading error:", error);
        document.getElementById("pages").innerHTML = `
            <div style="text-align:center;padding:80px 20px;color:#c00;font-family:sans-serif;">
                <h2>Could not load pages</h2>
                <p>Make sure you are running this through a local server
                   (e.g. VS Code Live Server), not by double-clicking index.html.</p>
            </div>
        `;
    }
});


/* Dynamically load an external JS file and wait for it */
function loadScript(src) {
    return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = resolve;
        s.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.body.appendChild(s);
    });
}