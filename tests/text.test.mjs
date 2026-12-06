// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Form = lib.default;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
const key = (element, name, more = {}) => act(async () => {
  element.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));
});
const type = (text) => act(async () => {
  const field = q('.asya-field');
  const proto = field.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(field, text);
  field.dispatchEvent(new window.Event('input', { bubbles: true }));
});

// Draw the form, type each text, send, and collect what was answered or said.
async function ask(input, texts) {
  const answers = [];
  const screen = await draw(h(Form, { title: 'Q', input, actionAnswer: (value) => answers.push(value) }));
  const said = [];
  for (const text of texts) {
    await type(text);
    await click(q('.asya-button'));
    said.push(q('.asya-message')?.textContent ?? null);
  }
  await screen.remove();
  return { answers, said };
}

test('a question answered by typing: the frame, one field, and OK', async () => {
  const answers = [];
  const screen = await draw(h(Form, {
    title: 'What should we call you?',
    description: 'Your first name is enough.',
    input: { placeholder: 'Type your answer here', label: 'Name' },
    actionAnswer: (value) => answers.push(value)
  }));

  assert.equal(q('.asya-title').textContent, 'What should we call you?');
  const field = q('input.asya-field');
  assert.equal(field.type, 'text');
  assert.equal(field.placeholder, 'Type your answer here');
  assert.equal(q('label.asya-label').textContent, 'Name');
  assert.equal(q('label.asya-label').htmlFor, field.id);
  assert.equal(q('.asya-button').textContent, 'OK');

  await type('Ada');
  await key(field, 'Enter');
  assert.deepEqual(answers, ['Ada']);

  await screen.remove();
});

test('the value to start with, and required', async () => {
  const answers = [];
  const screen = await draw(h(Form, { title: 'Q', input: { value: 'Ada', required: true }, actionAnswer: (value) => answers.push(value) }));
  assert.equal(q('.asya-field').value, 'Ada');

  await type('');
  await click(q('.asya-button'));
  assert.equal(q('.asya-message').textContent, 'Please fill this in.');
  assert.deepEqual(answers, []);

  await type('Grace');
  await click(q('.asya-button'));
  assert.deepEqual(answers, ['Grace']);
  await screen.remove();
});

test('multiline: a field with lines; Enter is a new line, Ctrl or Cmd with Enter sends', async () => {
  const answers = [];
  const screen = await draw(h(Form, { title: 'Q', input: { multiline: true, rows: 4 }, actionAnswer: (value) => answers.push(value) }));
  const field = q('textarea.asya-field');
  assert.equal(field.rows, 4);

  await type('one\ntwo');
  await key(field, 'Enter');
  assert.deepEqual(answers, []);
  await key(field, 'Enter', { ctrlKey: true });
  assert.deepEqual(answers, ['one\ntwo']);
  await screen.remove();
});

test('email: the keyboard for it, and an address is checked', async () => {
  const screen = await draw(h(Form, { title: 'Q', input: { type: 'email' } }));
  const field = q('.asya-field');
  assert.equal(field.type, 'email');
  assert.equal(field.getAttribute('inputmode'), 'email');
  assert.equal(field.getAttribute('autocomplete'), 'email');
  await screen.remove();

  const { answers, said } = await ask({ type: 'email' }, ['ada', 'ada@', 'ada@example', 'ada@example.com', '']);
  assert.deepEqual(said.slice(0, 3), Array(3).fill('That does not look like an email address.'));
  assert.deepEqual(answers, ['ada@example.com', ''], 'an answer that is not required may be empty');
});

test('url: an address as people type it, with or without https://', async () => {
  const { answers, said } = await ask({ type: 'url' }, ['flownet', 'two words.com', 'flownet.ai', 'https://flownet.ai/docs?x=1']);
  assert.deepEqual(said.slice(0, 2), Array(2).fill('That does not look like a web address.'));
  assert.deepEqual(answers, ['flownet.ai', 'https://flownet.ai/docs?x=1']);
});

test('tel: digits, with the signs people write between them', async () => {
  const { answers, said } = await ask({ type: 'tel' }, ['call me', '12345', '+31 (0)6 1234-5678']);
  assert.deepEqual(said.slice(0, 2), Array(2).fill('That does not look like a phone number.'));
  assert.deepEqual(answers, ['+31 (0)6 1234-5678']);
});

test('number: the answer is a number; a comma is a decimal point; min, max and integer are held', async () => {
  const screen = await draw(h(Form, { title: 'Q', input: { type: 'number' } }));
  assert.equal(q('.asya-field').type, 'text', 'typed into a text field');
  assert.equal(q('.asya-field').getAttribute('inputmode'), 'decimal');
  await screen.remove();

  let result = await ask({ type: 'number', min: 1, max: 10 }, ['abc', '0', '11', '2,5', ' 7 ']);
  assert.deepEqual(result.said.slice(0, 3), ['Please enter a number.', 'Please enter 1 or more.', 'Please enter 10 or less.']);
  assert.deepEqual(result.answers, [2.5, 7]);

  result = await ask({ type: 'number', integer: true }, ['2.5', '-3']);
  assert.deepEqual(result.said[0], 'Please enter a whole number.');
  assert.deepEqual(result.answers, [-3]);
});

test('date: a day, written year-month-day, between the first and the last day allowed', async () => {
  const screen = await draw(h(Form, { title: 'Q', input: { type: 'date', min: '2026-01-01', max: '2026-12-31' } }));
  assert.equal(q('.asya-field').type, 'date');
  assert.equal(q('.asya-field').min, '2026-01-01');
  await screen.remove();

  const { answers, said } = await ask({ type: 'date', min: '2026-01-01', max: '2026-12-31' }, ['2025-12-31', '2027-01-01', '2026-12-06']);
  assert.deepEqual(said.slice(0, 2), ['Please pick 2026-01-01 or a later day.', 'Please pick 2026-12-31 or an earlier day.']);
  assert.deepEqual(answers, ['2026-12-06']);
});

test('minLength, pattern, and a validate of its own', async () => {
  let result = await ask({ minLength: 3 }, ['ab', 'abc']);
  assert.deepEqual(result.said[0], 'Please use at least 3 characters.');
  assert.deepEqual(result.answers, ['abc']);

  result = await ask({ pattern: '[A-Z]{2}\\d{4}' }, ['ab1234', 'AB1234']);
  assert.deepEqual(result.said[0], 'This answer is not in the form that is asked for.');
  assert.deepEqual(result.answers, ['AB1234']);

  result = await ask({ validate: (value) => (value === 'taken' ? 'That name is taken.' : true) }, ['taken', 'free']);
  assert.deepEqual(result.said[0], 'That name is taken.');
  assert.deepEqual(result.answers, ['free']);
});

test('the words can be given', async () => {
  const { said } = await ask({ type: 'number', min: 18, required: true, messages: { number: 'Bir sayı girin.', min: 'En az {n} olmalı.', required: 'Lütfen doldurun.' } }, ['on', '17', '']);
  assert.deepEqual(said, ['Bir sayı girin.', 'En az 18 olmalı.', 'Lütfen doldurun.']);
});

test('a flow changes what is in the field through the form object', async () => {
  const form = {};
  const screen = await draw(h(Form, { title: 'Q', form }));
  await act(async () => { form.setValue('from the flow'); });
  assert.equal(q('.asya-field').value, 'from the flow');
  await act(async () => { form.setValue(null); });
  assert.equal(q('.asya-field').value, '');
  await screen.remove();
});

test('the ways of the earlier releases: onChange hears each change, onEnter takes the answer and empties the field', async () => {
  const heard = [];
  const lines = [];
  const answers = [];
  const screen = await draw(h(Form, {
    title: 'Chat',
    input: { onChange: (change) => heard.push(change), onEnter: (value) => lines.push(value) },
    actionAnswer: (value) => answers.push(value)
  }));

  await type('hello');
  assert.deepEqual(heard, [{ value: 'hello' }]);

  await key(q('.asya-field'), 'Enter');
  assert.deepEqual(lines, ['hello']);
  assert.equal(q('.asya-field').value, '');
  assert.deepEqual(answers, [], 'the step is not done by it');

  await screen.remove();
});

test('without actionAnswer (a flow built by an earlier CLI) sending says the step is done', async () => {
  const calls = [];
  const screen = await draw(h(Form, { title: 'Q', input: { value: 'Ada' }, actionClick: () => calls.push('done') }));
  await click(q('.asya-button'));
  assert.deepEqual(calls, ['done']);
  await screen.remove();
});

test('copy: a button that copies what is in the field', async () => {
  const copied = [];
  // The component says navigator, which in a browser is the window's; here it is the runtime's.
  Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText: async (text) => { copied.push(text); } }, configurable: true });

  const screen = await draw(h(Form, { title: 'Your code', input: { value: 'A1B2', readOnly: true, copy: true } }));
  const button = [...document.querySelectorAll('button')].find(element => element.textContent === 'Copy');
  assert.ok(button);
  assert.equal(q('.asya-field').readOnly, true);

  await click(button);
  assert.deepEqual(copied, ['A1B2']);
  assert.equal(button.textContent, 'Copied');
  await screen.remove();
});

test('the checks are exported, for a form with fields of its own', () => {
  const { check, numberOf, MESSAGES } = lib;
  assert.equal(check('ada@example.com', { type: 'email' }), true);
  assert.equal(check('ada', { type: 'email' }), MESSAGES.email);
  assert.equal(check('5', { type: 'number', min: 10 }), 'Please enter 10 or more.');
  assert.equal(numberOf('2,5'), 2.5);
  assert.ok(Number.isNaN(numberOf('two')));
});
