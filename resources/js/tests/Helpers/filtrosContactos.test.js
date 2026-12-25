import {
    FILTROS_VACIOS,
    filtrarContactos,
    ordenarContactos,
    tiposPresentes,
} from "../../Helpers/filtrosContactos";

const aviacion = { id: 2, nombre: "Aviación" };
const ure = { id: 8, nombre: "URE" };

const contactos = [
    {
        id: 1,
        nombre: "Aeropuerto Sevilla",
        frecuencia: { frecuencia: "134.800" },
        localizacion: { localidad: "Sevilla" },
        tipo_id: 2,
        tipo: aviacion,
        favorito: 1,
        comprobado: 1,
        privado: 0,
        fecha: "2024-05-01",
    },
    {
        id: 2,
        nombre: "Activación Cástulo",
        frecuencia: { frecuencia: "145.675" },
        localizacion: { localidad: "Linares", provincia: "Jaén" },
        tipo_id: 8,
        tipo: ure,
        favorito: 1,
        comprobado: 0,
        privado: 1,
        fecha: null,
    },
    {
        id: 3,
        nombre: "ACARS",
        frecuencia: { frecuencia: "94.900" },
        localizacion: null,
        tipo_id: 2,
        tipo: aviacion,
        favorito: 0,
        comprobado: 1,
        privado: 0,
        fecha: "2025-01-01",
    },
];

test("ordena por última escucha con los no oídos al final", () => {
    const oidos = [
        { id: 1, ultima_escucha: null },
        { id: 2, ultima_escucha: "2026-12-05T08:00:00.000000Z" },
        { id: 3, ultima_escucha: "2026-11-30T23:00:00.000000Z" },
    ];

    expect(
        ids(ordenarContactos(oidos, { campo: "escucha", descendente: true }))
    ).toEqual([2, 3, 1]);
    expect(
        ids(ordenarContactos(oidos, { campo: "escucha", descendente: false }))
    ).toEqual([3, 2, 1]);
});

const ids = (lista) => lista.map((c) => c.id);
const filtrar = (filtros, texto) =>
    ids(filtrarContactos(contactos, { ...FILTROS_VACIOS, ...filtros }, texto));

test("sin filtros se ven todos", () => {
    expect(filtrar({})).toEqual([1, 2, 3]);
});

test("los filtros de grupos distintos se combinan", () => {
    expect(filtrar({ estados: ["favorito"], tipos: [2] })).toEqual([1]);
    expect(filtrar({ estados: ["favorito", "privado"] })).toEqual([2]);
});

test("los del mismo grupo se suman", () => {
    expect(filtrar({ estados: ["publico", "privado"] })).toEqual([1, 2, 3]);
    expect(filtrar({ tipos: [2, 8] })).toEqual([1, 2, 3]);
});

test("el texto ignora acentos y mayúsculas y admite coma decimal", () => {
    expect(filtrar({}, "castulo JAEN")).toEqual([2]);
    expect(filtrar({}, "145,67")).toEqual([2]);
    expect(filtrar({}, "castulo sevilla")).toEqual([]);
});

test("la frecuencia se ordena como número y lo vacío va al final", () => {
    const orden = (campo, descendente) =>
        ids(ordenarContactos(contactos, { campo, descendente }));

    expect(orden("frecuencia", false)).toEqual([3, 1, 2]);
    expect(orden("fecha", false)).toEqual([1, 3, 2]);
    expect(orden("fecha", true)).toEqual([3, 1, 2]);
});

test("los tipos salen sin repetir", () => {
    expect(tiposPresentes(contactos)).toEqual([aviacion, ure]);
});
