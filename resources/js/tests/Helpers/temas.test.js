import { aplicarTema, temaDePagina } from "../../Helpers/temas";

describe("temaDePagina", () => {
    test("usa el tema del usuario", () => {
        expect(
            temaDePagina({ component: "Profile/Edit", props: { tema: "acero" } })
        ).toBe("acero");
    });

    test("la pantalla principal también usa el tema del usuario", () => {
        expect(
            temaDePagina({ component: "Inicio", props: { tema: "acero" } })
        ).toBe("acero");
    });

    test("ignora valores desconocidos o ausentes", () => {
        expect(
            temaDePagina({ component: "Auth/Login", props: { tema: "fucsia" } })
        ).toBe("grafito");
        expect(temaDePagina({ component: "Auth/Login", props: {} })).toBe(
            "grafito"
        );
    });
});

test("aplicarTema escribe data-tema en <html>", () => {
    aplicarTema("aluminio");
    expect(document.documentElement.dataset.tema).toBe("aluminio");
});
