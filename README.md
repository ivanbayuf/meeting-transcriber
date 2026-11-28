# Meeting Transcriber

**The simplest meeting notes app for macOS.** Press record in the notch, have your
meeting, and get clean minutes in Notion, Google Docs, Markdown or your clipboard.
One free Groq key, nothing to download, no setup beyond that.

<p align="center">
  <img src="docs/preview/record.gif" width="760" alt="Meeting Transcriber in the MacBook notch: press record, the waveform follows the voices, stop, it transcribes and summarises, then Upload to Notion and Saved to Notion.">
</p>

## Why it's different

- **Lives in the notch.** A black island under your menu bar: tap the mic to record,
  watch the waveform move with the conversation, hover it to stop.
- **Notes go where you already work.** Notion, Google Docs, a Markdown folder or the
  clipboard — pick once. Google and Notion connect with a sign-in, no exporting.
- **Minutes, not a transcript dump.** Every meeting becomes the same tidy page:
  Purpose · Key points · Decisions · Action items (checkboxes) · Open questions & risks,
  with an AI-written title so your pages aren't all called "Meeting".
- **You decide what gets saved.** When the notes are ready, choose **Upload** or
  **Discard** — discarding deletes the recording, transcript and notes for good.
- **Long meetings just work.** Every 10 minutes is transcribed and summarised in the
  background while you talk, so even a 2-hour meeting is ready seconds after you stop.
- **Records the whole call.** System audio (Meet, Teams, Zoom, Bluetooth headsets)
  plus your mic — no Screen Recording permission needed.
- **Light and free to run.** No 1 GB model to download; runs on any Apple-silicon Mac
  with macOS 14.2+. A free Groq key covers about 8 hours of meetings a day.
- **Any language, kept as spoken.** Transcription uses Groq's Whisper, so every language
  Whisper supports (about 99 — English, Indonesian, Japanese, Spanish, Hindi, Arabic,
  Chinese, …) is detected automatically, mixed-language meetings included. The notes are
  written in the meeting's own language — never translated to English.

## The journey

<table>
  <tr>
    <td width="50%"><img src="docs/preview/record.gif" alt="Press record in the notch, the waveform follows the voices, stop, then Notes ready and Upload to Notion."></td>
    <td width="50%"><img src="docs/preview/notion.gif" alt="Saved to Notion: one click opens the page with Purpose, Key Points, Decisions, Action Items and Open Questions."></td>
  </tr>
  <tr>
    <td><b>1. Record, then upload.</b> The waveform follows the voices; when the notes are ready, Upload or Discard.</td>
    <td><b>2. Saved where you work.</b> One click opens the page: purpose, key points, decisions, action items.</td>
  </tr>
  <tr>
    <td><img src="docs/preview/suggest.gif" alt="During a meeting, open the island, pick a suggested question and get an answer with timestamped quotes from the transcript."></td>
    <td><img src="docs/preview/question.gif" alt="Type a question about the meeting and get an answer backed by a quote from the transcript."></td>
  </tr>
  <tr>
    <td><b>3. Ask while you record.</b> Suggested questions come from what was actually said.</td>
    <td><b>4. Ask anything about the meeting.</b> Every answer quotes the transcript, with the time.</td>
  </tr>
  <tr>
    <td><img src="docs/preview/cvr.gif" alt="Ask what CVR means: the answer says what the meeting said about it, then the general meaning, labelled Not from the meeting."></td>
    <td><img src="docs/preview/export.gif" alt="Open the Notes tab and choose where notes go: Notion, Google Docs, Markdown file or Copy to clipboard."></td>
  </tr>
  <tr>
    <td><b>5. Explains terms the meeting only mentions.</b> General knowledge is labelled "Not from the meeting".</td>
    <td><b>6. Pick where notes go.</b> Notion, Google Docs, a Markdown folder or the clipboard.</td>
  </tr>
</table>

The clips are rebuilt in React from the app's own SwiftUI values; see [`mockups/`](mockups/).

## Install

Download `MeetingTranscriber.dmg` from Releases, drag the app to Applications,
and follow **READ ME FIRST** inside the disk image (also in
[`DMG-README.txt`](DMG-README.txt)): first open, permissions, Groq key, Notion.

## Limits

With a **free Groq API key** you can process about **8 hours of meetings per day**
(Groq's free plan allows ~8 hours of transcription a day). Meeting length doesn't
matter — a 3-hour workshop works as well as several short calls — only the daily
total does. The limit resets on a rolling 24 hours.

Need more? Upgrade your key to Groq's paid Developer plan (roughly $0.04 per hour
of audio, plus a few cents per summary); the app needs no change.

## Build from source

Requires macOS 14.2+ and Xcode 15+ command-line tools.

```bash
scripts/package.sh
```

This builds `dist.noindex/Meeting Transcriber.app` and `dist.noindex/MeetingTranscriber.dmg` (`.noindex` keeps Spotlight from listing a second copy of the app).
The app is ad-hoc signed, so macOS may ask for System Audio Recording and
Microphone permission again after each new build.

**Google Docs (optional):** create a "Desktop app" OAuth client in Google Cloud
(Drive API enabled, scope `drive.file` only), download its JSON to
`signing/google-oauth.json` (git-ignored), and `package.sh` bakes it into the app.
Without it the app builds fine and Google Docs reports it's unavailable.

## Privacy

Audio is recorded locally, sent only to Groq for transcription, and deleted once
your notes are saved. Your Groq key, Notion connection and Google sign-in are stored in this
Mac's app preferences, never in the app or this repository. Full policy:
[PRIVACY.md](PRIVACY.md).
