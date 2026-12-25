import {
    AJUSTES_SDR,
    aHercios,
    enFrecuencia,
    escuchaDe,
    modoContacto,
    modoSdr,
    pedirSdr,
    sintoniaDe,
    vigilancia,
} from "../../Helpers/sdr";

const contacto = (id, frecuencia, modo, mas = {}) => ({
    id,
    frecuencia: { frecuencia },
    modo: modo ? { nombre: modo } : null,
    ...mas,
});

test("cada modo tiene su equivalente en SDR#", () => {
    expect(modoSdr("FM", 145.5)).toBe("NFM");
    expect(modoSdr("DMR", 438)).toBe("NFM");
    expect(modoSdr("FT8", 14.074)).toBe("USB");
    expect(modoSdr("SSTV", 14.23)).toBe("USB");
    expect(modoSdr("SSTV", 145.8)).toBe("NFM");
    // Sin modo se deduce solo donde no hay duda.
    expect(modoSdr(undefined, 98.4)).toBe("WFM");
    expect(modoSdr("UNK", 118.1)).toBe("AM");
    expect(modoSdr(undefined, 27.215)).toBeNull();
    expect(modoContacto("NFM")).toBe("FM");
    expect(modoContacto("USB")).toBe("USB");
    expect(modoContacto("RAW")).toBeNull();
});

test("recupera los canales de 6,25 kHz solo en FM", () => {
    expect(aHercios("446.006", "NFM")).toBe(446006250);
    expect(aHercios("438.2125", "NFM")).toBe(438212500);
    expect(aHercios("145.500", "NFM")).toBe(145500000);
    expect(aHercios("145.501", "NFM")).toBe(145501000);
    expect(aHercios("14.0742", "USB")).toBe(14074200);
    expect(aHercios("", "NFM")).toBeNull();
    expect(sintoniaDe(contacto(1, null, "FM"))).toBeNull();
});

test("en la frecuencia salen los más cercanos, aunque sean varios", () => {
    const lista = [
        contacto(1, "145.500", "FM"),
        contacto(2, "145.500", null),
        contacto(3, "145.501", "FM"),
        contacto(4, "14.0742", "USB"),
    ];
    const ids = (hz, modo) => enFrecuencia(lista, hz, modo).map((c) => c.id);

    expect(ids(145500400, "NFM")).toEqual([1, 2]);
    expect(ids(145501000, "NFM")).toEqual([3]);
    expect(ids(145510000, "NFM")).toEqual([]);
    expect(ids(14074600, "USB")).toEqual([4]);
    expect(ids(14074800, "USB")).toEqual([]);
    expect(enFrecuencia(null, 1, "NFM")).toEqual([]);
});

test("la vigilancia lleva los elegidos y su revisión cambia con los datos", () => {
    const lista = [
        contacto(1, "145.500", "FM", { favorito: 1 }),
        contacto(2, "145.600", "FM", { favorito: 0 }),
        contacto(3, "", "FM"),
    ];
    const elegidos = (escanear) =>
        vigilancia(lista, { ...AJUSTES_SDR, escanear }, "a")
            .canales.filter((c) => c.escanear)
            .map((c) => c.id);

    expect(elegidos("favoritos")).toEqual([1]);
    expect(elegidos("todos")).toEqual([1, 2]);
    expect(elegidos([2, 99])).toEqual([2]);

    const revision = (ajustes, cuenta = "a") =>
        vigilancia(lista, { ...AJUSTES_SDR, ...ajustes }, cuenta).revision;
    expect(revision({})).toBe(revision({}));
    expect(revision({ umbral: 13 })).not.toBe(revision({}));
    expect(revision({}, "b")).not.toBe(revision({}));
    // La clave nunca viaja en los datos.
    expect(
        JSON.stringify(vigilancia(lista, { ...AJUSTES_SDR, clave: "xyz" }, "a"))
    ).not.toContain("xyz");
});

test("la escucha conserva la hora y el identificador de la detección", () => {
    expect(
        escuchaDe({ uuid: "u", inicio: "2026-07-01T10:00:00Z", snr: 23.4 })
    ).toEqual({
        uuid: "u",
        oida_en: "2026-07-01T10:00:00Z",
        origen: "sdr",
        notas: "SDR#: señal de 23 dB",
    });
});

test("explica si falta SDR# o si rechaza la orden", async () => {
    AbortSignal.timeout ??= () => undefined;
    const conexion = { puerto: 8173, clave: "k" };

    global.fetch = jest.fn().mockRejectedValue(new TypeError());
    await expect(pedirSdr(conexion, "estado")).rejects.toThrow("Ábrelo");

    global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: "No llega" }),
    });
    await expect(pedirSdr(conexion, "sintonizar", {})).rejects.toThrow(
        "No llega"
    );
    expect(global.fetch.mock.calls[0][0]).toBe(
        "http://localhost:8173/sintonizar"
    );
    expect(global.fetch.mock.calls[0][1].method).toBe("POST");
});
