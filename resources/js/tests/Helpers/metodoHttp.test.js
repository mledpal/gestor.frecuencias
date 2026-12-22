import { CABECERA_METODO, comoPost } from "@/Helpers/metodoHttp";

describe("comoPost", () => {
    test.each(["put", "patch", "DELETE"])("envía %s como POST", (method) => {
        const config = comoPost({ method, headers: { Accept: "text/html" } });

        expect(config.method).toBe("post");
        expect(config.headers).toEqual({
            Accept: "text/html",
            [CABECERA_METODO]: method.toUpperCase(),
        });
    });

    test.each(["get", "post"])("no toca %s", (method) => {
        const config = { method, headers: {} };

        expect(comoPost(config)).toBe(config);
    });
});
