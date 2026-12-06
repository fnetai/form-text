---
tags:
  - form-text
  - flownet
  - index
  - form
  - ux

summary: |
  The index for `@fnet/form-text` (repo `fnetai/form-text`): the Flownet form for a question
  answered by typing: text, lines, an email address, a web address, a phone number, a number, a
  day. It names the reference document, the tests and the demo page.

queries:
  # Questions
  - "What is the fnetai/form-text repo?"
  - "Where is the documentation of @fnet/form-text?"
  - "Which version of @fnet/form-text do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/form-text documents"
  - "fnetai/form-text documents"

  # Imperative/task forms
  - "Find the document for a text question in a form"
---

# `@fnet/form-text`

The Flownet form for a question that is answered by typing. One word, `type`, says the kind
of answer (text, email, url, tel, number, date), and from it follow the keyboard a phone
shows, the check, and the value the flow gets. It is the frame of a screen
(`@fnet/react-layout-asya`) with one field in it.

The documents describe `@fnet/form-text` 0.2.13, on `@fnet/react-layout-asya` 0.2.3, built
with the Flownet CLI after 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/form-text.md` | the reference: the step in a flow and its result, every key of `input`, each kind of answer with what is accepted and what is answered, the messages and other languages, a check of its own, the exported checks, the form object, what changed from 0.2.11, limits, symptoms |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js` (the form) and `check.js` (the checks, with their messages) |
| `tests/` | `text.test.mjs`: each kind of answer typed into the form in a DOM and sent |
| `app/` | a demo page with one screen for each kind |
