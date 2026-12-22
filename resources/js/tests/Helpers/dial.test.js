import { marcasDial, posicionDial } from "../../Helpers/dial";

test("la frecuencia activa queda en el centro del dial", () => {
    expect(posicionDial(145.7125, 145.7125)).toBe(0.5);
    expect(posicionDial(146.7125, 145.7125)).toBeCloseTo(1);
});

test("las marcas mayores van cada medio megahercio", () => {
    const mayores = marcasDial(145.7125).filter((m) => m.mayor);
    expect(mayores.map((m) => m.mhz)).toEqual([145, 145.5, 146, 146.5]);
});

test("no hay marcas por debajo de cero ni faltan sin frecuencia activa", () => {
    expect(marcasDial(0.5).every((m) => m.mhz >= 0)).toBe(true);
    expect(marcasDial(null).length).toBeGreaterThan(0);
});
