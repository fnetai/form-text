import React from "react";

import Form from '../src';

// A page to look at the field with: open it with ?show=<name>.
//   name     a word (the default), required
//   lines    a field with lines
//   email    an email address
//   url      a web address
//   tel      a phone number
//   number   a number between 1 and 10
//   date     a day of 2026
//   copy     a text to copy
const shows = {
  name: { title: "What should we call you?", description: "Your first name is enough.", input: { placeholder: "Type your answer here", required: true, autoComplete: "given-name" } },
  lines: { title: "What could we do better?", description: "As much or as little as you like.", input: { multiline: true, placeholder: "Type here" } },
  email: { title: "Where can we write to you?", input: { type: "email", placeholder: "name@example.com", required: true } },
  url: { title: "Do you have a website?", input: { type: "url", placeholder: "example.com" }, controls: [{ title: "OK" }, { title: "Skip", variant: "text" }] },
  tel: { title: "And a phone number?", input: { type: "tel", placeholder: "+31 6 1234 5678" } },
  number: { title: "How many are coming?", description: "From 1 to 10.", input: { type: "number", integer: true, min: 1, max: 10, required: true } },
  date: { title: "Which day suits you?", input: { type: "date", min: "2026-01-01", max: "2026-12-31", required: true } },
  copy: { title: "Your code", description: "Keep it somewhere safe.", input: { value: "A1B2-C3D4", readOnly: true, copy: true }, controls: [{ title: "Done" }] }
};

export default function App() {
  const name = new URLSearchParams(window.location.search).get("show") || "name";
  const [answer, setAnswer] = React.useState(undefined);
  const show = shows[name] || shows.name;

  if (answer !== undefined) {
    return <Form key="answered" title="Thank you" description={`The answer was ${JSON.stringify(answer)}.`} input={{ value: String(answer ?? ''), readOnly: true }} controls={[{ title: "Again", action: () => setAnswer(undefined) }]} />;
  }

  return <Form key={name} {...show} actionAnswer={(value) => setAnswer(value ?? null)} actionClick={() => setAnswer(null)} />;
}
