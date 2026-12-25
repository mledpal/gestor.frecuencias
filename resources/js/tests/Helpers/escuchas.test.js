import {
    aCampoFecha,
    conResumen,
    deCampoFecha,
    formatearEscucha,
    pedir,
    resumenDe,
    unirPaginas,
} from "../../Helpers/escuchas";

test("la hora se muestra en local y vuelve igual a UTC", () => {
    const local = new Date(2026, 11, 5, 9, 7);

    expect(formatearEscucha(local.toISOString())).toBe("05/12/2026 09:07");
    expect(aCampoFecha(local.toISOString())).toBe("2026-12-05T09:07");
    expect(deCampoFecha("2026-12-05T09:07")).toBe(local.toISOString());
    expect(formatearEscucha(null)).toBe("");
});

test("el resumen sale de la primera página", () => {
    expect(
        resumenDe({ data: [{ oida_en: "b" }, { oida_en: "a" }], meta: { total: 7 } })
    ).toEqual({ total_escuchas: 7, ultima_escucha: "b" });
    expect(resumenDe({ data: [], meta: { total: 0 } }).ultima_escucha).toBeNull();
});

test("el resumen cambia solo su contacto", () => {
    const lista = [{ id: 1, nombre: "a" }, { id: 2 }];
    const nueva = conResumen(lista, 1, { total_escuchas: 3 });

    expect(nueva[0]).toEqual({ id: 1, nombre: "a", total_escuchas: 3 });
    expect(nueva[1]).toBe(lista[1]);
    expect(conResumen(lista, 9, {})).toBe(lista);
    expect(conResumen(null, 1, {})).toBeNull();
});

test("al cargar más no se repiten escuchas", () => {
    expect(unirPaginas([{ id: 3 }, { id: 2 }], [{ id: 2 }, { id: 1 }])).toEqual([
        { id: 3 },
        { id: 2 },
        { id: 1 },
    ]);
});

describe("pedir", () => {
    const responder = (status, cuerpo) => {
        global.fetch = jest.fn().mockResolvedValue({
            status,
            ok: status < 400,
            json: async () => cuerpo,
        });
    };

    test("borra enviando POST con el método en la cabecera", async () => {
        responder(204);
        await expect(pedir("/x", "DELETE")).resolves.toEqual({
            estado: 204,
            cuerpo: null,
        });

        const [, config] = global.fetch.mock.calls[0];
        expect(config.method).toBe("post");
        expect(config.headers["X-HTTP-Method-Override"]).toBe("DELETE");
    });

    test("un 422 lleva los errores de cada campo", async () => {
        responder(422, { errors: { gps: ["GPS no válido"] } });
        await expect(pedir("/x", "POST", {})).rejects.toMatchObject({
            message: "GPS no válido",
            campos: { gps: "GPS no válido" },
        });
    });

    test("sin conexión da un mensaje legible", async () => {
        global.fetch = jest.fn().mockRejectedValue(new TypeError("fallo"));
        await expect(pedir("/x")).rejects.toThrow("No se pudo conectar");
    });
});
