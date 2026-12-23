import unittest

from psa_van206.capture import Frame, parse_frame


class ParseFrameTests(unittest.TestCase):
    def test_parses_valid_json_line(self) -> None:
        frame = parse_frame(
            '{"timestamp":"2026-12-22T12:00:00Z",'
            '"identifier":"0x123","data":"01 A0 FF"}'
        )
        self.assertEqual(
            frame,
            Frame(
                timestamp="2026-12-22T12:00:00Z",
                identifier="0x123",
                data=bytes.fromhex("01 A0 FF"),
            ),
        )

    def test_normalizes_integer_identifier(self) -> None:
        frame = parse_frame(
            '{"timestamp":"t","identifier":291,"data":"01"}'
        )
        self.assertEqual(frame.identifier, "291")

    def test_rejects_non_object_json(self) -> None:
        with self.assertRaisesRegex(ValueError, "objeto JSON"):
            parse_frame("[]")

    def test_rejects_invalid_hex_payload(self) -> None:
        with self.assertRaisesRegex(ValueError, "bytes hexadecimais"):
            parse_frame(
                '{"timestamp":"t","identifier":"id","data":"not-hex"}'
            )

    def test_rejects_boolean_identifier(self) -> None:
        with self.assertRaisesRegex(ValueError, "identifier"):
            parse_frame(
                '{"timestamp":"t","identifier":true,"data":"01"}'
            )


if __name__ == "__main__":
    unittest.main()
