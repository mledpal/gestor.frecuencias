import {
    MOTIVOS,
    nombreMotivo,
    sinResueltas,
    sinUsuario,
} from "../../Helpers/moderacion";

test("los motivos tienen nombre y uno desconocido se muestra tal cual", () => {
    expect(MOTIVOS).toHaveLength(8);
    expect(nombreMotivo("acoso")).toBe("Acoso o amenazas");
    expect(nombreMotivo("nuevo")).toBe("nuevo");
});

test("al bloquear se quitan los contactos de ese usuario", () => {
    const contactos = [
        { id: 1, user_id: 5 },
        { id: 2, user_id: 6 },
    ];
    expect(sinUsuario(contactos, 5)).toEqual([contactos[1]]);
    expect(sinUsuario(null, 5)).toBeNull();
});

test("al resolver desaparecen todas las denuncias sobre lo mismo", () => {
    const denuncias = [
        { id: 1, tipo: "comentario", elemento_id: 9 },
        { id: 2, tipo: "comentario", elemento_id: 9 },
        { id: 3, tipo: "mensaje", elemento_id: 9 },
    ];
    expect(sinResueltas(denuncias, denuncias[0])).toEqual([denuncias[2]]);
});
