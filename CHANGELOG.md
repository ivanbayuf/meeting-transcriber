# Changelog

## Unreleased

### Improved
- Recording uses 55–60% less CPU, with the same look:

  | % of one core | 1.5.0 | Now |
  |---|---|---|
  | Recording, card closed | 25.5% | 10.1% |
  | Recording, card open | 40.9% | 18.3% |

  Measured on a 10-core MacBook Pro (120 Hz) with simulated audio, so capture itself is not included.
- The glow and waveform draw at a true 30 fps (they were running at the display's 120 fps).
- The glow and waveform stop drawing once hidden.

### Removed
- Unused mic-level meter and duration timer in the recorder.
