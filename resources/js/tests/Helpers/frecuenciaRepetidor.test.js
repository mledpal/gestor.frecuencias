import { frecuenciaRepetidor } from "../../Helpers/frecuenciaRepetidor";

const contacto = (direccion, offset) => ({
    frecuencia: { frecuencia: "145.7125" },
    repetidor: { direccion, offset },
});

test("suma o resta el offset", () => {
    expect(frecuenciaRepetidor(contacto("-", "0.600"))).toBe("145.1125");
    expect(frecuenciaRepetidor(contacto("+", "0.600"))).toBe("146.3125");
});

test("no ejecuta código guardado en el offset", () => {
    expect(
        frecuenciaRepetidor(contacto("+", "(globalThis.atacado = true, 1)"))
    ).toBe("");
    expect(globalThis.atacado).toBeUndefined();
});

test("devuelve vacío si falta el offset", () => {
    expect(frecuenciaRepetidor(contacto("+", null))).toBe("");
});
