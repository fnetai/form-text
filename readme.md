# @fnet/form-text

The Flownet form for a question that is answered by typing: a word, a sentence, lines of
text, an email address, a web address, a phone number, a number, a day.

```yaml
- name:
    form: npm:@fnet/form-text
    props:
      title: What should we call you?
      input:
        placeholder: Type your answer here
        required: true
    result: name

- guests:
    form: npm:@fnet/form-text
    props:
      title: How many are coming?
      input: { type: number, integer: true, min: 1, max: 10 }
    result: guests        # a number
```

One word, `type`, says the kind of answer: `text`, `email`, `url`, `tel`, `number`, `date`,
`password`, and `multiline: true` for lines. From it follow the keyboard a phone shows, the
check, and the value the flow gets.

- `required`, `min`, `max`, `integer`, `minLength`, `maxLength`, `pattern`, and a `validate`
  of your own. What cannot be sent is not sent, and the reason is shown.
- `messages` gives the words in another language.
- Sent with the button or with Enter (Ctrl or Cmd with Enter in a field with lines).
- A plain field in the frame of `@fnet/react-layout-asya`: readable on any screen, dark when
  the reader's screen is, no Material UI.

As a React component:

```jsx
import FormText from '@fnet/form-text';

<FormText title="Email?" input={{ type: 'email', required: true }} actionAnswer={(email) => ...} />
```

The reference:
[.justai/expert/reference/form-text.md](https://github.com/fnetai/form-text/blob/main/.justai/expert/reference/form-text.md).
