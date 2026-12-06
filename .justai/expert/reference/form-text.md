---
tags:
  - form-text
  - form
  - question
  - text
  - input
  - ux
  - typeform
  - flownet
  - reference

summary: |
  The reference for `@fnet/form-text`: the Flownet form for a question that is answered by
  typing. One node covers a word, a sentence, lines of text, an email address, a web address,
  a phone number, a number and a day, each with the keyboard a phone has for it and the check
  that belongs to it. The document covers the step in a flow and its result, every key of
  `input`, each kind of answer with what is accepted, the messages and how to give them in
  another language, the form object, what changed from 0.2.11, the limits and the symptoms.

queries:
  # Questions
  - "How do I ask for a text in a Flownet form?"
  - "What is @fnet/form-text?"
  - "How do I ask for an email address in a flow?"
  - "How do I ask for a number in a form and get a number back?"
  - "How do I ask for a phone number in a form?"
  - "How do I ask for a date in a form?"
  - "How do I ask for a long text with several lines?"
  - "How do I make a text answer required?"
  - "How do I check what was typed in a form?"
  - "How do I get what was typed into a variable of the flow?"
  - "How do I show the messages of a form in another language?"
  - "Which Typeform question types does form-text cover?"

  # Noun/keyword phrases
  - "@fnet/form-text"
  - "form: npm:@fnet/form-text"
  - "input type email url tel number date"
  - "input multiline"
  - "input required min max integer minLength pattern"
  - "input validate messages"
  - "short text long text question"
  - "result of a form step"
  - "f::setValue"

  # Imperative/task forms
  - "Ask for a name in a flow"
  - "Ask for an email address and check it"
  - "Ask for a number between two limits"
  - "Ask for a day between two dates"
  - "Show a text to copy"
  - "Translate the messages of a form"

  # Symptoms
  - "That does not look like an email address."
  - "Please enter a number."
  - "Please fill this in."
  - "the phone zooms in when I touch the field"
  - "Enter does not send a multiline answer"
  - "the answer of a number field is a text"
---

# `@fnet/form-text`

The reference for `@fnet/form-text` 0.2.13, on `@fnet/react-layout-asya` 0.2.3, built with
the Flownet CLI after 1.28.0 and run with React 18.3. Each statement about what is accepted
and what is answered is a test in `tests/text.test.mjs`, which types into the form in a DOM.

## What it is for

Most questions are answered by typing: a name, a sentence, an email address, how many, which
day. They are the same question with a different kind of answer, so they are one form. What
differs is said in one word, `type`, and from it follow the keyboard a phone shows, what a
browser offers to fill in, the check, and the kind of value the flow gets.

The form is the frame of a screen (`@fnet/react-layout-asya`) with one field in it. The
frame owns the title, the description, the buttons, sending and what is said when an answer
cannot go; this node owns the field.

## In a flow

```yaml
main:
  steps:
    - name:
        form: npm:@fnet/form-text
        props:
          title: What should we call you?
          description: Your first name is enough.
          input:
            placeholder: Type your answer here
            required: true
        result: name

    - age:
        form: npm:@fnet/form-text
        props:
          title: e::`How old are you, ${v::name}?`
          input:
            type: number
            integer: true
            min: 0
            max: 120
        result: age            # a number
```

The title, the description and `controls` are the frame's (see its reference). Everything
about the field is under `input`. The answer is the result of the step (`result:`, from the
Flownet CLI after 1.28.0).

The person sends with the button (`OK` unless `controls` says otherwise) or with Enter.

## `input`

| Key | Is |
| --- | --- |
| `type` | the kind of answer: `text` (the default), `email`, `url`, `tel`, `number`, `date`, `password` |
| `multiline` | `true`: a field with lines. Enter is a new line; Ctrl or Cmd with Enter sends |
| `value` | what is in the field to start with |
| `placeholder` | the words shown while the field is empty |
| `label` | a small line over the field |
| `required` | `true`: an empty answer cannot be sent |
| `min`, `max` | the least and the most, for a number; the first and the last day, for a date (`2026-01-31`) |
| `integer` | `true`: a whole number |
| `minLength`, `maxLength` | the least and the most characters. `maxLength` also stops the typing |
| `pattern` | a regular expression the whole answer has to match |
| `validate` | a function of the answer: a text says why it cannot go. In a flow, an `e::` function |
| `messages` | the words to say, by name (see "Messages") |
| `hint` | the words beside the button, or `false` for none |
| `copy` | `true`: a button under the field that copies what is in it |
| `readOnly`, `disabled` | the field cannot be changed |
| `autoComplete` | what the browser may fill in (`given-name`, `postal-code`, `off` ...) |
| `rows` | the lines a multiline field starts with (2 unless given); it grows with what is typed |

## The kinds of answer

| `type` | A phone shows | Accepted | The answer |
| --- | --- | --- | --- |
| `text` | the letter keyboard | anything | the text |
| `multiline: true` | the letter keyboard, with a return key | anything | the text, with its line breaks |
| `email` | the keyboard with `@` | something, `@`, something, a dot, something; no spaces | the text |
| `url` | the keyboard with `/` and `.com` | an address with a dot in its host, with or without `https://` in front (`flownet.ai`) | the text as typed |
| `tel` | the number pad | 6 to 15 digits, with `+`, spaces, `( ) . -` between them | the text as typed |
| `number` | the number pad | a number, with a point or a comma for decimals; `min`, `max`, `integer` | **a number** (`2,5` gives `2.5`) |
| `date` | the date picker of the device | a day, from `min` to `max` | a text, year-month-day: `2026-12-06` |
| `password` | the letter keyboard, the text hidden | anything | the text |

- **An empty answer is not checked.** Whether it may be empty is what `required` says. So a
  question that is not required can be left empty and is answered with `''`.
- **A number is typed into a text field** that asks for the number pad. A number field of a
  browser changes its value with the scroll wheel and drops what it cannot read; this one
  keeps what was typed and says what is wrong with it.
- **What is typed is never smaller than 16px**, so a phone does not zoom the page in when
  the field is touched.

These are the question types of Typeform that are answered by typing: Short Text, Long Text
(`multiline`), Email, Website (`url`), Phone Number (`tel`, without a country list), Number
and Date.

## Messages

What is said when an answer cannot go, and the name to give other words under:

| Name | Said |
| --- | --- |
| `required` | `Please fill this in.` |
| `email` | `That does not look like an email address.` |
| `url` | `That does not look like a web address.` |
| `tel` | `That does not look like a phone number.` |
| `number` | `Please enter a number.` |
| `integer` | `Please enter a whole number.` |
| `min`, `max` | `Please enter {n} or more.`, `Please enter {n} or less.` |
| `minDate`, `maxDate` | `Please pick {n} or a later day.`, `Please pick {n} or an earlier day.` |
| `minLength`, `maxLength` | `Please use at least {n} characters.`, `Please use at most {n} characters.` |
| `pattern` | `This answer is not in the form that is asked for.` |
| `copy`, `copied` | `Copy`, `Copied` (the words on the copy button) |

```yaml
input:
  type: number
  min: 18
  required: true
  messages:
    required: Lütfen doldurun.
    number: Bir sayı girin.
    min: En az {n} olmalı.
```

`{n}` is the number, or the day, the check is about.

## A check of its own

```yaml
input:
  validate: "e::(value) => value === 'admin' ? 'That name is taken.' : true"
```

It runs after the checks of the `type`, on the answer (for a number, the number). A text is
shown as the reason; `false` refuses without one; anything else lets the answer go.

## The checks, for another form

The package also exports what it checks with, so that a form with fields of its own checks
the same kinds of answer the same way and says it in the same words:

```js
import { check, numberOf, MESSAGES } from '@fnet/form-text';

check('ada', { type: 'email' });               // 'That does not look like an email address.'
check('5', { type: 'number', min: 10 });       // 'Please enter 10 or more.'
check('ada@example.com', { type: 'email' });   // true
numberOf('2,5');                               // 2.5
```

`check(text, input)` takes the keys of `input` that are about the answer (`type`, `min`,
`max`, `integer`, `minLength`, `maxLength`, `pattern`, `messages`). It does not look at
`required`. `@fnet/form-fields` uses it.

## The form object

A step of the form can change what is in the field while the form is on the screen. The
form gives the flow a function for it, `setValue`, reached as `f::setValue`:

```yaml
controls:
  - title: OK
  - title: Use my last answer
    m::action:
      call: use:f::setValue
      args: v::last
```

`setValue` is beside the setters of the frame (`setTitle`, `setDescription` ...).

## What changed from 0.2.11

0.2.11 was a Material UI text field in the frame of 0.1, with a send icon inside the field.

| | 0.2.11 | 0.2.12 |
| --- | --- | --- |
| the field | Material UI `TextField` | a plain `input` or `textarea` with the class `asya-field` of the frame |
| sending | Enter, or the send icon in the field | Enter, or the next step of the frame (`OK`) |
| the answer | given to `input.onEnter`; the flow wrote a function for it | the result of the step (`actionAnswer`); `input.onEnter` still works |
| `type` | passed to the field | also sets the keyboard, the check and the kind of value |
| a number | a text | a number |
| `required` | drew a star | an empty answer is not sent, and the reason is shown |
| checks | none | by `type`, `min`, `max`, `integer`, `minLength`, `maxLength`, `pattern`, `validate` |
| copy | an icon in the field, and a notice at the bottom | a `Copy` button under the field that says `Copied` |
| text size | set from the window (`calc(1.2vh + 1.2vw)`) | 18 to 24px, by the frame |
| new | | `label`, `messages`, `hint`, `min`, `max`, `integer`, `minLength`, `pattern`, `validate`, `autoComplete` |

Kept from 0.2.11, for a flow that uses them:

- `input.onChange({ value })` is called on each change.
- `input.onEnter(value)` takes the answer when it is sent, after which the field is empty
  again (a line of a chat). The step is not done by it.
- `form.setValue`.

No longer read: `input.send` (there is no icon to hide), `input.variant`, `input.minRows`
and `input.maxRows` (a field with lines grows by itself; `rows` says where it starts).

A flow built by a CLI up to 1.28.0 gives the form no `actionAnswer`. Sending then says the
step is done (`actionClick`) and the answer is not carried; such a flow takes it through
`input.onChange` or `input.onEnter`, as before.

## Limits

- **One field.** A screen with several fields (a name and a family name, an address) is
  another form.
- **`tel` has no list of countries.** It accepts a number as people write it and does not
  say which country it belongs to.
- **`date` is the date field of the browser**: what it looks like, and the order of day and
  month in it, is the device's. The answer is always year-month-day.
- **`email` and `url` check the shape**, not that the address exists.
- **Dark.** The field follows a dark screen through the frame. The date picker of some
  browsers stays light.
- Not measured: a real phone (the keyboards are what the attributes ask for), a screen
  reader.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| the result of the step is `undefined` | the flow was built with a CLI up to 1.28.0, or the form was left with a button that is not the next step | build with a later CLI; give the Skip button what you want it to mean |
| `Please fill this in.` on a field that shows a value | the value is only spaces | type an answer |
| Enter does not send | the field is `multiline`: Enter is a new line | Ctrl or Cmd with Enter, or the button |
| a number comes as a text | `type` is not `number` | `type: number` |
| the answer keeps `,` as it was typed | `type` is `text` | `type: number` reads `2,5` as `2.5` |
| the field is empty after sending and the flow stays | `input.onEnter` is set: it takes the answer and the step is not done | remove `onEnter` and use `result:` |

## Looking at it

| Command | Does |
| --- | --- |
| `fnode build`, then `frun test` | `tests/text.test.mjs` on the built package: each kind typed into and sent |
| `frun look` | serves the demo page; `?show=name`, `lines`, `email`, `url`, `tel`, `number`, `date`, `copy` |
