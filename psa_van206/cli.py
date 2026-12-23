import argparse
import json
from collections import Counter
from pathlib import Path

from psa_van206.capture import parse_frame


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Valida e resume uma captura PSA VAN em formato JSON Lines."
    )
    parser.add_argument("capture", type=Path, help="arquivo JSON Lines de captura")
    args = parser.parse_args()

    counts: Counter[str] = Counter()
    total = 0

    try:
        with args.capture.open(encoding="utf-8") as capture:
            for line_number, line in enumerate(capture, start=1):
                if not line.strip():
                    continue
                try:
                    frame = parse_frame(line)
                except (json.JSONDecodeError, ValueError) as exc:
                    parser.error(f"{args.capture}:{line_number}: {exc}")
                counts[frame.identifier] += 1
                total += 1
    except OSError as exc:
        parser.error(f"não foi possível ler {args.capture}: {exc}")

    print(f"Quadros válidos: {total}")
    print("Quadros por identificador:")
    for identifier, count in sorted(counts.items()):
        print(f"  {identifier}: {count}")


if __name__ == "__main__":
    main()
