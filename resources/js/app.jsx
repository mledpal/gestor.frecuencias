import "./bootstrap";
import "../css/app.css";

import { createRoot } from "react-dom/client";
import { createInertiaApp, http, router } from "@inertiajs/react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import { StrictMode } from "react";
import { aplicarTema, temaDePagina } from "./Helpers/temas";
import { comoPost } from "./Helpers/metodoHttp";

const appName = "Gestor de Frecuencias";

// El servidor pone data-tema en la primera carga; al navegar con Inertia no se
// regenera el <html>, así que se actualiza aquí.
router.on("navigate", ({ detail }) => aplicarTema(temaDePagina(detail.page)));

http.onRequest(comoPost);

createInertiaApp({
    title: (title) =>
        title ? `${title} | ${appName}` : `${appName} - Gestión de Frecuencias de Radioaficionados`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob("./Pages/**/*.jsx")
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <StrictMode>
                <App {...props} />
            </StrictMode>
        );
    },
    progress: {
        color: "var(--esc-enlace)",
    },
});
