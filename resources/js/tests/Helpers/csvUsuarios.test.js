import { csvUsuarios } from "@/Helpers/csvUsuarios";

const filas = (usuarios) => csvUsuarios(usuarios).split("\r\n");

test("lleva BOM, cabecera y una fila por usuario", () => {
    const [cabecera, fila, final] = filas([
        { username: "ana", contactos_count: 0, isAdmin: true },
    ]);

    expect(cabecera.startsWith("\uFEFFUsuario;Nombre;")).toBe(true);
    expect(fila).toBe("ana;;;;;;;0;;;;Sí;No;;");
    expect(final).toBe("");
});

test("protege separadores, comillas y fórmulas", () => {
    const [, fila] = filas([
        { username: "=1+1", nombre: 'Ana "la; radio"', apellidos: "@x" },
    ]);

    expect(fila.startsWith(`'=1+1;"Ana ""la; radio""";'@x;`)).toBe(true);
});
