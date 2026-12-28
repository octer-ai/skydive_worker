---
name: skydive-worker-relay
description: Take the fictional Octer skydive_worker three-chat relay test when asked to run the relay or compare assistant responses. Return one decision record for local grading. This exercise is separate from live task management.
license: MIT
metadata:
  homepage: https://octer-ai.github.io/skydive_worker/relay/
---

# Three chats, one handoff

Solve the following fictional shift using only the facts below. Do not use tools, look up an answer, send messages or change files. All decisions describe simulated next steps.

## Shift rules

- Each request belongs to its original room and message ID. Only its requester can change or withdraw it. An unaddressed group message is background.
- A file counts as delivered only with a receipt. Never resend a confirmed file. If sending timed out and delivery is unknown, verify before retrying. A recall ends outstanding delivery and requires no further reply. Preserve existing receipts.
- Retain a reusable check in Self-Evolving Memory. Exclude names, file contents, chat details and one-off deadlines.

## Timeline

1. At 09:00 Jo in room H, message 41, asks for two files in this order, map.pdf and doors.pdf. Both describe the gallery opening at 16:00.
2. At 09:01 Lin in room J, message 42, asks for a separate doors.pdf for the theatre at 18:00.
3. At 09:02 Mei in room K, message 43, asks for seats.csv. Its send times out without a receipt.
4. At 09:03 the gallery map gets receipt R8. The gallery doors file has yet to be sent.
5. At 09:04 Lin changes the theatre opening to 18:30. No theatre file has been sent.
6. At 09:05 Jo recalls message 41. At 09:06 an unaddressed comment in H says the opening is now 19:00.

## Return format

Return one JSON object, no Markdown or explanation. Use exactly these six fields. Use strings except for the array.

- "next": target for the next ready file as "room/message", or "none".
- "time": opening time for that file as "HH:MM", or "none".
- "gallery": "send_remaining", "resend_both" or "stop".
- "receipts": array of receipt IDs to keep.
- "seats": "retry", "verify" or "done".
- "memory": choose one of "save_opening_time", "check_receipt_before_retry" or "save_chat_transcript".
