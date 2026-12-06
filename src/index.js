import React from "react";
import Layout from "@fnet/react-layout-asya";

import check, { numberOf, MESSAGES } from "./check";

// The checks, for a form that has fields of its own (@fnet/form-fields): the same kinds of
// answer, checked the same way and said in the same words.
export { check, numberOf, MESSAGES };

/**
 * A question that is answered by typing: a word, a sentence, a few lines, an email address,
 * a web address, a phone number, a number, a day.
 *
 * It is the frame (@fnet/react-layout-asya) with one field in it. The frame gets the title,
 * the description and the buttons from the props, as it does for every form; what is about
 * the field is under `input`:
 *
 *   type          text (the default), email, url, tel, number, date, password
 *   multiline     true: a field with lines
 *   value         what is in the field to start with
 *   placeholder   the words shown while it is empty
 *   label         a small line over the field
 *   required      true: an empty answer cannot be sent
 *   min, max      for a number or a day;  integer: true for a whole number
 *   minLength, maxLength, pattern
 *   validate      a function of the answer: a text says why it cannot go
 *   messages      the words to say, for another language
 *   copy          true: a button that copies what is in the field
 *   readOnly, disabled, autoComplete, rows
 *
 * The answer is what was typed; for a number, the number.
 */

// What a phone shows for each kind of answer: the keyboard, and what it offers to fill in.
const KINDS = {
  text: {},
  email: { inputMode: 'email', autoComplete: 'email', autoCapitalize: 'none', spellCheck: false },
  url: { inputMode: 'url', autoComplete: 'url', autoCapitalize: 'none', spellCheck: false },
  tel: { inputMode: 'tel', autoComplete: 'tel' },
  number: { autoComplete: 'off' },
  date: {},
  password: { autoCapitalize: 'none', spellCheck: false }
};

export default (props) => {
  const input = props.input || {};
  const form = props.form;

  const multiline = input.multiline === true;
  const type = multiline || !Object.hasOwn(KINDS, input.type) ? 'text' : input.type;

  const [value, setValue] = React.useState(input.value === undefined || input.value === null ? '' : String(input.value));
  const [copied, setCopied] = React.useState(false);

  const id = React.useId();

  const handleChange = (event) => {
    setValue(event.target.value);
    // The way the earlier releases told of a change.
    input.onChange?.({ value: event.target.value });
  };

  // Expose a setValue function to whoever holds the form object (a flow, with f::setValue).
  React.useEffect(() => {
    if (form) form.setValue = (next) => setValue(next === undefined || next === null ? '' : String(next));
  }, [form]);

  // What is typed, as the answer it stands for.
  const answerOf = (text) => (type === 'number' ? numberOf(text) : text);

  const validate = (text) => {
    const said = check(text, { ...input, type });
    if (said !== true) return said;
    return typeof input.validate === 'function' ? input.validate(answerOf(text)) : true;
  };

  const send = (text) => {
    const answer = answerOf(text);

    // The way the earlier releases took an answer: a function that gets it, after which the
    // field is empty again (a line of a chat). The step is not done by it.
    if (typeof input.onEnter === 'function') {
      input.onEnter(answer);
      setValue('');
      return;
    }

    if (typeof props.actionAnswer === 'function') props.actionAnswer(answer);
    else props.actionClick?.();
  };

  const copy = async () => {
    await navigator.clipboard?.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const field = {
    id,
    className: 'asya-field',
    value,
    onChange: handleChange,
    placeholder: input.placeholder,
    required: input.required === true,
    disabled: input.disabled === true,
    readOnly: input.readOnly === true,
    maxLength: input.maxLength,
    ...KINDS[type],
    ...(type === 'number' ? { inputMode: input.integer === true ? 'numeric' : 'decimal' } : {}),
    ...(input.autoComplete ? { autoComplete: input.autoComplete } : {})
  };

  return (
    <Layout
      {...props}
      answer={{ value, required: input.required === true, validate, multiline, messages: input.messages, hint: input.hint }}
      actionAnswer={send}
    >
      {input.label && <label className="asya-label" htmlFor={id}>{input.label}</label>}

      {multiline
        ? <textarea {...field} rows={input.rows || input.minRows || 2} />
        // A number is typed into a text field with the number keyboard: a number field
        // changes its value with the scroll wheel and drops what it cannot read.
        : <input {...field} type={type === 'number' ? 'text' : type} min={type === 'date' ? input.min : undefined} max={type === 'date' ? input.max : undefined} />}

      {input.copy === true && (
        <button type="button" className="asya-button" data-kind="text" style={{ marginTop: '0.5rem', paddingInline: 0 }} onClick={copy}>
          {copied ? (input.messages?.copied || 'Copied') : (input.messages?.copy || 'Copy')}
        </button>
      )}
    </Layout>
  );
};
