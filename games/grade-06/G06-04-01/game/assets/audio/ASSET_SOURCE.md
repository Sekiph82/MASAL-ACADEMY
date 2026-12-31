# Original announcement audio

- File: `school-assembly-announcement.wav` (9 seconds, PCM 16-bit, 48 kHz, stereo)
- Content: original fictional school intercom announcement generated for this game.
- Transcript: “Good morning, students. The school assembly starts at nine o’clock in the main hall. Please bring your class banner. Ms. Lee will speak first.”
- Generation metadata: `school-assembly-announcement.dat`.
- Learners only listen and choose responses. The game does not record or score student speech.
- The generated voice was not audibly reviewed in this environment; technical file properties and browser loading are checked. Human voice/audio review remains open before acceptance.
- No MEB assessment item is represented by this fictional announcement.

## Independent transfer announcement

- File: `republic-day-assembly-announcement.wav` (original locally synthesized offline for G06-04-01-L006).
- Transcript: “Attention, students. Our Republic Day assembly begins at ten in the morning in the school garden. Please bring the blue class banner. Class leaders, help your groups line up.”
- Voice: Windows `System.Speech` installed English voice `Microsoft Mark`; no network or paid API was used.
- Use: original fictional school content, not an MEB question. Learners listen and choose details; the app does not record or score student speech.
- Review: generated voice naturalness, pronunciation and age suitability remain pending human review. File existence and browser playback tests do not close that gate.

## Listening meaning model announcement

- File: `republic-day-meaning-announcement.wav` (16.23 seconds, PCM 16-bit, 22.05 kHz, mono).
- Transcript: “Good morning, students. The Republic Day assembly begins in the main hall. The flag team is hanging red and white decorations, and the choir is practising the national anthem. The library group meets in the reading corner after lunch.”
- Voice: Windows `System.Speech` installed English voice `Microsoft Mark`, rate -1; generated locally offline without network or paid API.
- Use: original fictional content for L007 model practice, not an MEB question. The student checks a scene prediction, classifies celebration details and compares details with the scene. No speech recording or scoring.
- SHA-256: `3ee59175f165035b3c7bcca4c639126e2e7fd64bdae0eb5571d854aa9face85c`.
- Review: pronunciation, naturalness, intelligibility and age suitability still require human listening review.

## Class-helper responsibility guided announcement

- File: `class-helper-book-duty-announcement.wav` (15.49 seconds, PCM 16-bit, 22.05 kHz, mono).
- Transcript: “Class helpers, listen carefully. Reading time is over. Storybooks are still on the group tables. The next class starts soon, and the library shelf has space for every book. Please make the classroom ready.”
- Voice: Windows `System.Speech` installed English voice `Microsoft Mark`, rate -1; generated locally offline without network or paid API.
- Use: original fictional content for L008 guided ENG.6.1.L3.d-e practice. Learners connect the finished routine, books left on tables and shelf space, then infer the class helper's next action. No learner speech recording or scoring.
- SHA-256: `d807d472377dd2f4faa16cfeca7ba2e2f58097a26280478e075886f01a0dd15c`.
- Review: pronunciation, naturalness, intelligibility and age suitability still require human listening review. This is not an MEB assessment item.

## Class-leader assembly independent announcement

- File: `class-leader-assembly-announcement.wav` (about 16.5 seconds, PCM 16-bit, 22.05 kHz, mono).
- Transcript: “Good morning, class. We are getting ready for the school assembly. I will check our class list, take the school flag, and help everyone line up. We will leave the classroom only when every student is ready.”
- Voice: Windows `System.Speech` installed English voice `Microsoft David Desktop`, rate -1; generated locally offline without network or paid API. Reproducible command: `powershell -NoProfile -File games/grade-06/G06-04-01/design/scripts/generate-class-leader-assembly-announcement.ps1`.
- Use: original fictional content for L009 independent ENG.6.1.L3.f-g practice. Learners classify relevant details, order the class leader's actions and apply the group-readiness meaning to a new situation. The app does not record or score student speech.
- SHA-256: `c04a1b876279a1ee186d186e486f5fcb1d0f4f064629dd4c2dc8a13d39db642b`.
- Review: pronunciation, naturalness, intelligibility and age suitability still require human listening review. This is not an MEB assessment item.

## L011 quiet-entry announcement source

- File: `quiet-entry-announcement.wav` (original fictional school announcement, synthesized locally).
- Transcript: “Good morning, students. Please enter quietly. The assembly begins in the main hall. Check the class list before you take your place.”
- Voice: Windows System.Speech English voice, generated offline without a paid API.
- Generation: `powershell -NoProfile -File games/grade-06/G06-04-01/design/scripts/generate-quiet-entry-announcement.ps1`.
- SHA-256: `B8E98BBF0C4A34209C303632FCBA019563E328FCE4FDE5E8DEAB1101C0060EA4`.
- Human pronunciation, naturalness, intelligibility and age-suitability review remains open. This is original fictional content, not an MEB item.

## L012 visitor-guide announcement source

- File: `visitor-guide-announcement.wav` (original fictional school announcement, synthesized locally).
- Transcript: “Hello, students. A new student is at the front door. The assembly meeting place is now the school garden. Please show the visitor the way. Look at the school map before you leave.”
- Voice: Windows System.Speech Microsoft David Desktop, rate -1; generated offline without a paid API.
- Generation: `powershell -NoProfile -File games/grade-06/G06-04-01/design/scripts/generate-visitor-guide-announcement.ps1`.
- SHA-256: `26124D830141D7A46802E5395E1C805924C7F76B59156831EB1609C391964A21`.
- Human pronunciation, naturalness, intelligibility and age-suitability review remains open. This is original fictional content, not an MEB item.

## L013 permission-request listening model

- File: `permission-request-model.wav` (original fictional classroom sentence, synthesized locally).
- Transcript: “May I work in pairs for this activity, please?”
- Voice: Windows System.Speech English voice, generated offline without a paid API.
- Generation: `powershell -NoProfile -File games/grade-06/G06-04-01/design/scripts/generate-permission-request-model.ps1`.
- SHA-256: `362F9BB3C7FB87D4AA999EE34F818176E2EFF6A41FC34F165B4EE51284FDD366`.
- Use: model-stage listening recognition for G06-04-01-L013, connecting polite permission wording to pair work. The game does not require speech, record a learner, or award independent pronunciation mastery. This is original fictional content, not an MEB item.
- Review: pronunciation, naturalness, intelligibility and age-suitability review remains open.

## L014 positive-statement intonation model

- File: `positive-statement-model.wav` (original fictional classroom sentence, synthesized locally).
- Transcript: “Students listen while the teacher is speaking.”
- Voice: Windows System.Speech English voice, generated offline without a paid API.
- Generation: `powershell -NoProfile -File games/grade-06/G06-04-01/design/scripts/generate-positive-statement-model.ps1`.
- SHA-256: `54470E6C99A756047A10A6D84E2B2DB4B3D7EDFDA8200AF65F0550A99F3AA57B`.
- Use: guided recognition of positive-statement intonation for G06-04-01-L014 and connection to the classroom-listening rule. No speaking, recording, or independent oral mastery is required or claimed. This is original fictional content, not an MEB item.
- Review: human listening must confirm that the synthesized voice clearly models the target falling statement contour, as well as pronunciation, naturalness, intelligibility and age suitability.

## L015 class-leader duty listening model

- File: `class-leader-duty-model.wav` (original fictional classroom sentence, synthesized locally).
- Transcript: “A class leader helps their group line up for assembly.”
- Voice: Windows System.Speech English voice, generated offline without a paid API.
- Generation: `powershell -NoProfile -File games/grade-06/G06-04-01/design/scripts/generate-class-leader-duty-model.ps1`.
- SHA-256: `21AE8FABB01030EE971B70C989F3C529843839570E5C7590E8A9B9242DC7AB4E`.
- Use: independent non-speaking practice proxy for reconstructing a new school-responsibility sentence from audio and selecting a positive-statement contour. No microphone, speech recording, or spontaneous oral mastery is assessed or claimed. This is original fictional content, not an MEB item.
- Review: human listening must confirm the positive-statement contour, pronunciation, naturalness, intelligibility and age suitability; the alignment to P1.e requires curriculum/teacher review.

## Classroom supply requests (L174)

`classroom-supply-request.mp3` and `art-club-supply-request.mp3` were made offline on 2026-12-31 with the Windows System.Speech English voice (Microsoft David) from `design/scripts/generate-supply-requests.ps1`, then encoded with ffmpeg (48 kbit/s mono). No third-party audio. They replace the live device voice. Nobody has listened to them yet (see `design/DINLENECEK_SESLER.md`).
