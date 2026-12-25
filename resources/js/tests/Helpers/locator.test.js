import {
    cardinal,
    distanciaKm,
    formatearDistancia,
    leerGps,
    locator,
    posicionDe,
    rumbo,
} from "@/Helpers/locator";

const MADRID = { lat: 40.4168, lng: -3.7038 };
const BARCELONA = { lat: 41.3874, lng: 2.1686 };

describe("locator", () => {
    // Los mismos casos están en LocatorTest.php y en los tests de la app.
    it.each([
        ["38.0902883, -3.6244309", "IM88ec"],
        ["48.14666,11.60833", "JN58td"],
        ["-34.91,-56.21166", "GF15vc"],
        ["90,180", "RR99xx"],
        ["-90,-180", "AA00aa"],
    ])("%s → %s", (gps, esperado) => {
        expect(locator(leerGps(gps))).toBe(esperado);
    });

    it.each([null, "", "Linares", "91,0", "0,181", "38,", "1,2,3"])(
        "no acepta %p",
        (gps) => expect(leerGps(gps)).toBeNull()
    );
});

describe("distancia y rumbo", () => {
    it("mide por el círculo máximo", () => {
        expect(distanciaKm(MADRID, BARCELONA)).toBeCloseTo(505, -1);
        expect(rumbo(MADRID, BARCELONA)).toBe(76);
        expect(rumbo(BARCELONA, MADRID)).toBe(260);
    });

    it("cruza el antimeridiano por el lado corto", () => {
        const [a, b] = [{ lat: 0, lng: 179.5 }, { lat: 0, lng: -179.5 }];
        expect(distanciaKm(a, b)).toBeCloseTo(111.2, 0);
        expect(rumbo(a, b)).toBe(90);
    });

    it("nombra los ocho rumbos", () => {
        expect([0, 22, 23, 90, 225, 337, 338, 359].map(cardinal)).toEqual(
            ["N", "N", "NE", "E", "SO", "NO", "N", "N"]
        );
    });

    it("ajusta la unidad", () => {
        expect([0.85, 4.23, 42.4, 1234.5, 12345].map(formatearDistancia)).toEqual(
            ["850 m", "4,2 km", "42 km", "1.235 km", "12.345 km"]
        );
    });
});

describe("posicionDe", () => {
    it("sin ubicación propia solo da el locator", () => {
        expect(posicionDe("38.0902883, -3.6244309", null)).toEqual({
            locator: "IM88ec",
            distancia: null,
            rumbo: null,
        });
    });

    it("en el mismo sitio no hay rumbo", () => {
        expect(posicionDe("38.09, -3.62", "38.09, -3.62")).toMatchObject({
            distancia: "0 m",
            rumbo: null,
        });
    });

    it("sin coordenadas del contacto no hay nada que mostrar", () => {
        expect(posicionDe("", "38.09, -3.62")).toBeNull();
    });
});
