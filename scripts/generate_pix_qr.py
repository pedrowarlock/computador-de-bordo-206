from pathlib import Path

import qrcode
import qrcode.image.svg


ASSETS_DIRECTORY = Path(__file__).resolve().parents[1] / "display" / "assets"
PAYLOAD_PATH = ASSETS_DIRECTORY / "pix-payload.txt"
QR_CODE_PATH = ASSETS_DIRECTORY / "pix-support.svg"


def main() -> None:
    payload = PAYLOAD_PATH.read_text(encoding="utf-8").strip()
    qr_code = qrcode.QRCode(
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        border=4,
    )
    qr_code.add_data(payload)
    qr_code.make(fit=True)
    image = qr_code.make_image(
        image_factory=qrcode.image.svg.SvgPathImage,
    )
    image.save(QR_CODE_PATH)


if __name__ == "__main__":
    main()
