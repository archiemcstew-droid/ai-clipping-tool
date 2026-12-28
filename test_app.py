import unittest

from app import (
    _safe_clip_stem,
    normalize_candidates,
    parse_timestamp,
    transcript_timecodes,
)


class TimestampTests(unittest.TestCase):
    def test_parses_hours_minutes_seconds_and_fraction(self):
        self.assertEqual(parse_timestamp("01:02:03.500"), 3723.5)

    def test_parses_minute_second_timestamp(self):
        self.assertEqual(parse_timestamp("02:05"), 125)

    def test_collects_timestamps_from_subtitle_text(self):
        self.assertEqual(
            transcript_timecodes("00:00:01,250 --> 00:00:03,500\nA line"),
            [1.25, 3.5],
        )


class CandidateTests(unittest.TestCase):
    def test_clip_filename_stem_cannot_escape_output_folder(self):
        self.assertEqual(_safe_clip_stem("../../My clip"), "My-clip")

    def test_accepts_candidates_using_explicit_transcript_boundaries(self):
        transcript = "00:00:10 Opening line\n00:00:18 The punchline\n00:00:25 End"
        result = {
            "clips": [
                {
                    "start_time": "00:00:10",
                    "end_time": "00:00:25",
                    "title": "The payoff",
                    "hook": "A surprising opening",
                    "reason": "The setup leads to a complete punchline.",
                }
            ]
        }

        clips = normalize_candidates(result, transcript, 30)

        self.assertEqual((clips[0]["start"], clips[0]["end"]), (10, 25))
        self.assertEqual(clips[0]["title"], "The payoff")

    def test_rejects_invented_or_out_of_range_boundaries(self):
        transcript = "00:00:10 Opening line\n00:00:18 The punchline\n00:00:25 End"
        result = {
            "clips": [
                {
                    "start_time": "00:00:11",
                    "end_time": "00:00:25",
                    "title": "Invented boundary",
                },
                {
                    "start_time": "00:00:10",
                    "end_time": "00:01:00",
                    "title": "Beyond video",
                },
            ]
        }

        with self.assertRaisesRegex(ValueError, "valid clip boundaries"):
            normalize_candidates(result, transcript, 30)


if __name__ == "__main__":
    unittest.main()
