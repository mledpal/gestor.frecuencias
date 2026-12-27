import {
    contarPorFiltro,
    filtrarUsuarios,
    ordenarUsuarios,
    sePuedeAvisar,
} from "@/Helpers/filtrosUsuarios";

const ahora = new Date(2026, 11, 27, 12, 0);
const hace = (dias, horas = 0) =>
    new Date(ahora.getTime() - (dias * 24 + horas) * 3600000).toISOString();

const usuarios = [
    {
        id: 1,
        username: "Zoilo",
        email: "zoilo@example.com",
        indicativo: "EA7ABC",
        ip: "10.0.0.7",
        conectado_en: hace(0, 1),
        created_at: hace(500),
        contactos_count: 2,
        dosPasos: true,
        denuncias_pendientes_count: 0,
        localizacion: { localidad: "Linares", provincia: "Jaén" },
    },
    {
        id: 2,
        username: "ana",
        conectado_en: hace(0, 13),
        created_at: hace(10),
        contactos_count: 10,
        dosPasos: false,
        denuncias_pendientes_count: 3,
    },
    {
        id: 3,
        username: "Bea",
        conectado_en: hace(400),
        aviso_inactividad_en: hace(30),
        created_at: null,
        contactos_count: 0,
        dosPasos: false,
        denuncias_pendientes_count: 0,
    },
];

const ids = (lista) => lista.map((u) => u.id);
const filtrar = (claves, texto) =>
    ids(filtrarUsuarios(usuarios, claves, texto, ahora));

test("hoy empieza a medianoche, no hace 24 horas", () => {
    expect(filtrar(["hoy"])).toEqual([1]);
    expect(filtrar(["semana"])).toEqual([1, 2]);
});

test("filtra por inactividad", () => {
    expect(filtrar(["inactivo3m"])).toEqual([3]);
    expect(filtrar(["inactivo1a"])).toEqual([3]);
});

test("los grupos se combinan y dentro de cada uno se suman", () => {
    expect(filtrar(["mes", "sinDosPasos"])).toEqual([2]);
    expect(filtrar(["conContactos", "sinContactos"])).toEqual([1, 2, 3]);
    expect(filtrar(["denuncias"])).toEqual([2]);
    expect(filtrar(["denuncias", "sinContactos"])).toEqual([]);
});

test("busca en todos los datos sin distinguir acentos", () => {
    expect(filtrar([], "ea7abc jaen")).toEqual([1]);
    expect(filtrar([], "10.0.0.7")).toEqual([1]);
    expect(filtrar([], "ANA")).toEqual([2]);
});

test("ordena y deja al final lo que no tiene el dato", () => {
    const orden = (campo, descendente) =>
        ids(ordenarUsuarios(usuarios, { campo, descendente }));

    expect(orden("conexion", true)).toEqual([1, 2, 3]);
    expect(orden("nombre", false)).toEqual([2, 3, 1]);
    expect(orden("registro", true)).toEqual([2, 1, 3]);
    expect(orden("registro", false)).toEqual([1, 2, 3]);
    expect(orden("contactos", true)).toEqual([2, 1, 3]);
});

test("altas del mes, avisados y plazo vencido", () => {
    expect(filtrar(["altasMes"])).toEqual([2]);
    expect(filtrar(["avisados"])).toEqual([3]);
    expect(filtrar(["plazoVencido"])).toEqual([3]);
    expect(
        filtrarUsuarios(
            [{ ...usuarios[2], aviso_inactividad_en: hace(29) }],
            ["plazoVencido"],
            "",
            ahora
        )
    ).toEqual([]);
    expect(contarPorFiltro(usuarios, ["altasMes", "semana"], ahora)).toEqual({
        altasMes: 1,
        semana: 2,
    });
});

test("solo se avisa a inactivos sin avisar que no administren", () => {
    const inactivo = { ...usuarios[2], aviso_inactividad_en: null };

    expect(sePuedeAvisar(inactivo, ahora)).toBe(true);
    expect(sePuedeAvisar({ ...inactivo, isAdmin: true }, ahora)).toBe(false);
    expect(sePuedeAvisar(usuarios[2], ahora)).toBe(false);
    expect(sePuedeAvisar(usuarios[0], ahora)).toBe(false);
});
