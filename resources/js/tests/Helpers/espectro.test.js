import {
    agruparSenales,
    bandasConContactos,
    encajarRango,
    marcasEje,
    rangoDeContactos,
    zoomRango,
} from "../../Helpers/espectro";
import { puntosMapa } from "../../Helpers/puntosMapa";

const contacto = (mhz, gps) => ({
    frecuencia: { frecuencia: String(mhz) },
    localizacion: { gps },
});

test("el rango abarca todos los contactos con margen", () => {
    const { desde, hasta } = rangoDeContactos([contacto(100), contacto(200)]);
    expect(desde).toBeCloseTo(96);
    expect(hasta).toBeCloseTo(204);
    expect(rangoDeContactos([])).toBeNull();
});

test("una sola frecuencia da un tramo con anchura", () => {
    const { desde, hasta } = rangoDeContactos([contacto(145.5)]);
    expect(hasta - desde).toBeCloseTo(0.1);
});

test("el zoom mantiene el ancla y no se sale de los límites", () => {
    const limites = { desde: 0, hasta: 100 };
    const cerca = zoomRango(limites, 0.5, 0.5, limites);
    expect(cerca).toEqual({ desde: 25, hasta: 75 });
    expect(zoomRango(cerca, 10, 0.5, limites)).toEqual(limites);
    expect(encajarRango({ desde: 90, hasta: 110 }, limites)).toEqual({
        desde: 80,
        hasta: 100,
    });
});

test("agrupa las señales pegadas y las separa al ampliar", () => {
    const lista = [contacto(145.5), contacto(145.6), contacto(160)];
    const lejos = agruparSenales(lista, { desde: 100, hasta: 200 }, 1000);
    expect(lejos.map((s) => s.contactos.length)).toEqual([2, 1]);
    const cerca = agruparSenales(lista, { desde: 145, hasta: 146 }, 1000);
    expect(cerca.map((s) => s.contactos.length)).toEqual([1, 1]);
});

test("las marcas del eje usan los decimales justos", () => {
    const etiquetas = (rango) =>
        marcasEje(rango, 1000).map((m) => m.etiqueta);
    expect(etiquetas({ desde: 0, hasta: 1000 })[1]).toBe("100");
    expect(etiquetas({ desde: 145, hasta: 146 })[1]).toBe("145.1");
    expect(etiquetas({ desde: 145, hasta: 145.2 })[1]).toBe("145.02");
});

test("cada frecuencia cae en una sola banda", () => {
    const nombres = bandasConContactos([contacto(108), contacto(146)]).map(
        (b) => b.nombre
    );
    expect(nombres).toEqual(["Aérea", "VHF"]);
});

test("el mapa agrupa por coordenadas y descarta las inválidas", () => {
    const puntos = puntosMapa([
        contacto(100, "38.09,-3.63"),
        contacto(101, "38.09, -3.63"),
        contacto(102, ""),
        contacto(103, null),
    ]);
    expect(puntos).toHaveLength(1);
    expect(puntos[0].contactos).toHaveLength(2);
});
