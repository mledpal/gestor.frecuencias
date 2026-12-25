import { describirCelda, horaPunta, nivel } from "@/Helpers/actividad";

const celdas = (...valores) => {
    const vacias = Array.from({ length: 7 }, () => Array(24).fill(0));
    valores.forEach(([dia, hora, n]) => (vacias[dia][hora] = n));
    return vacias;
};

describe("actividad", () => {
    it("reparte la intensidad sin dejar una escucha en el nivel cero", () => {
        expect([0, 1, 20, 21, 100].map((n) => nivel(n, 100))).toEqual([
            0, 1, 1, 2, 5,
        ]);
        expect(nivel(1, 1)).toBe(5);
    });

    it("describe una casilla", () => {
        expect(describirCelda(2, 9, 1)).toBe(
            "Miércoles, 09:00–09:59 · 1 escucha"
        );
        expect(describirCelda(6, 23, 0)).toBe(
            "Domingo, 23:00–23:59 · 0 escuchas"
        );
    });

    it("solo señala la hora punta si es única", () => {
        expect(horaPunta(celdas([1, 5, 3], [2, 6, 1]))).toEqual({
            dia: 1,
            hora: 5,
            n: 3,
        });
        expect(horaPunta(celdas([1, 5, 3], [2, 6, 3]))).toBeNull();
        expect(horaPunta(celdas())).toBeNull();
    });
});
