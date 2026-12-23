import argparse
from pathlib import Path

from PIL import Image

COR_TRACO = (255, 245, 195, 255)
COR_TRANSP = (0, 0, 0, 0)
TAMANHO_REFERENCIA = (1344, 756)

RECORTES = {
    "car-door-front-left.png": (280, 20, 540, 335),
    "car-door-front-right.png": (810, 20, 1060, 335),
    "car-door-rear-left.png": (280, 390, 540, 710),
    "car-door-rear-right.png": (810, 390, 1060, 710),
}


def extrair_sprite(referencia: Image.Image, recorte: tuple[int, int, int, int]) -> Image.Image:
    crop = referencia.crop(recorte).convert("RGB")
    mascara_pixels = bytes(
        255 if vermelho > 220 and verde > 200 and azul > 150 else 0
        for vermelho, verde, azul in crop.getdata()
    )
    mascara = Image.frombytes("L", crop.size, mascara_pixels)
    limites = mascara.getbbox()
    if limites is None:
        raise ValueError("Não foi encontrado o desenho do carro no recorte.")

    mascara = mascara.crop(limites)
    sprite = Image.new("RGBA", mascara.size, COR_TRANSP)
    sprite.putdata(
        [COR_TRACO if pixel else COR_TRANSP for pixel in mascara.getdata()]
    )
    return sprite


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Extrai os quatro ícones de porta da imagem de referência."
    )
    parser.add_argument("referencia", type=Path, help="Imagem PNG de 1344 × 756 pixels")
    args = parser.parse_args()

    with Image.open(args.referencia) as imagem:
        if imagem.size != TAMANHO_REFERENCIA:
            parser.error(
                f"A imagem deve ter {TAMANHO_REFERENCIA[0]} × "
                f"{TAMANHO_REFERENCIA[1]} pixels; recebida: "
                f"{imagem.width} × {imagem.height}."
            )

        assets_dir = Path(__file__).parent / "assets"
        assets_dir.mkdir(exist_ok=True)
        for nome, recorte in RECORTES.items():
            sprite = extrair_sprite(imagem, recorte)
            sprite.save(assets_dir / nome)
            print(f"Gerado: {nome} ({sprite.width} × {sprite.height})")


if __name__ == "__main__":
    main()
