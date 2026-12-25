"""Saca de SDRSharp.exe las bibliotecas que hacen falta para compilar el plugin.

Uso: python .sdr/extraer_refs.py D:/SDR/SDRSharp/SDRSharp.exe
"""

import struct
import sys
import zlib
from pathlib import Path

NECESARIAS = {"SDRSharp.Common.dll", "SDRSharp.Radio.dll", "SDRSharp.PanView.dll"}
# Marca de los ejecutables .NET de un solo fichero; delante va la posición del índice.
MARCA = bytes.fromhex("8b1202b96a612038727b930214d7a03213f5b9e6efae3318ee3b2dce24b36aae")


def leer_texto(datos, pos):
    largo = desplazamiento = 0
    while True:
        byte = datos[pos]
        pos += 1
        largo |= (byte & 127) << desplazamiento
        desplazamiento += 7
        if byte < 128:
            return datos[pos : pos + largo].decode(), pos + largo


datos = Path(sys.argv[1]).read_bytes()
marca = datos.find(MARCA)
if marca < 0:
    sys.exit("No es un ejecutable .NET de un solo fichero")

pos = struct.unpack_from("<q", datos, marca - 8)[0]
version, _, total = struct.unpack_from("<IIi", datos, pos)
_, pos = leer_texto(datos, pos + 12)
if version >= 2:
    pos += 40

destino = Path(__file__).parent / "refs"
destino.mkdir(exist_ok=True)
faltan = set(NECESARIAS)
for _ in range(total):
    inicio, largo = struct.unpack_from("<qq", datos, pos)
    pos += 16
    comprimido = 0
    if version >= 6:
        comprimido = struct.unpack_from("<q", datos, pos)[0]
        pos += 8
    nombre, pos = leer_texto(datos, pos + 1)
    if nombre in NECESARIAS:
        contenido = datos[inicio : inicio + (comprimido or largo)]
        (destino / nombre).write_bytes(zlib.decompress(contenido, -15) if comprimido else contenido)
        faltan.discard(nombre)

print(f"Faltan: {', '.join(sorted(faltan))}" if faltan else f"Extraídas en {destino}")
