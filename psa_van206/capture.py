import json
from dataclasses import dataclass


@dataclass(frozen=True)
class Frame:
    timestamp: str
    identifier: str
    data: bytes


def parse_frame(line: str) -> Frame:
    record = json.loads(line)
    if not isinstance(record, dict):
        raise ValueError("cada linha deve conter um objeto JSON")

    timestamp = record.get("timestamp")
    identifier = record.get("identifier")
    data = record.get("data")

    if not isinstance(timestamp, str) or not timestamp.strip():
        raise ValueError("'timestamp' deve ser uma string não vazia")
    if not isinstance(identifier, (str, int)) or isinstance(identifier, bool):
        raise ValueError("'identifier' deve ser uma string ou inteiro")
    if isinstance(identifier, str) and not identifier.strip():
        raise ValueError("'identifier' não pode ser vazio")
    if not isinstance(data, str):
        raise ValueError("'data' deve ser uma string hexadecimal")

    try:
        payload = bytes.fromhex(data)
    except ValueError as exc:
        raise ValueError("'data' deve conter bytes hexadecimais") from exc

    return Frame(timestamp=timestamp, identifier=str(identifier), data=payload)
