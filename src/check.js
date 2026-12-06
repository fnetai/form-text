/**
 * Whether what was typed is the kind of answer that was asked for.
 *
 * Each check answers true, or the words to say. The words can be given (input.messages),
 * for another language; {n} in them is the number the check is about.
 */

export const MESSAGES = {
  email: 'That does not look like an email address.',
  url: 'That does not look like a web address.',
  tel: 'That does not look like a phone number.',
  number: 'Please enter a number.',
  integer: 'Please enter a whole number.',
  min: 'Please enter {n} or more.',
  max: 'Please enter {n} or less.',
  minDate: 'Please pick {n} or a later day.',
  maxDate: 'Please pick {n} or an earlier day.',
  minLength: 'Please use at least {n} characters.',
  maxLength: 'Please use at most {n} characters.',
  pattern: 'This answer is not in the form that is asked for.'
};

const say = (messages, name, n) => (messages?.[name] || MESSAGES[name]).replace('{n}', n);

// A number as people type it: a comma or a point for the decimals, spaces allowed around it.
export const numberOf = (text) => {
  const plain = String(text).trim().replace(',', '.');
  if (plain === '' || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(plain)) return NaN;
  return Number(plain);
};

/**
 * Check a text against what the input asks for.
 *
 * @param {string} text - What was typed. An empty answer is not checked here: whether it
 *   may be empty is said by `required`, and the frame asks that.
 * @param {Object} input - The settings of the field: type, min, max, integer, minLength,
 *   maxLength, pattern, messages.
 * @returns {true|string}
 */
export default function check(text, input = {}) {
  const { type = 'text', messages } = input;
  const value = String(text).trim();

  if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return say(messages, 'email');

  if (type === 'url') {
    // An address is also one without https:// in front, as people type it.
    let host;
    try {
      host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`).hostname;
    } catch (error) {
      host = '';
    }
    if (/\s/.test(value) || !/^[^.]+(\.[^.]+)+$/.test(host)) return say(messages, 'url');
  }

  if (type === 'tel') {
    const digits = value.replace(/\D/g, '');
    if (!/^[+]?[\d\s().-]+$/.test(value) || digits.length < 6 || digits.length > 15) return say(messages, 'tel');
  }

  if (type === 'number') {
    const number = numberOf(value);
    if (Number.isNaN(number)) return say(messages, 'number');
    if (input.integer === true && !Number.isInteger(number)) return say(messages, 'integer');
    if (input.min !== undefined && number < Number(input.min)) return say(messages, 'min', input.min);
    if (input.max !== undefined && number > Number(input.max)) return say(messages, 'max', input.max);
  }

  if (type === 'date') {
    // A date is written year-month-day, so the order of the texts is the order of the days.
    if (input.min !== undefined && value < String(input.min)) return say(messages, 'minDate', input.min);
    if (input.max !== undefined && value > String(input.max)) return say(messages, 'maxDate', input.max);
  }

  if (input.minLength !== undefined && value.length < Number(input.minLength)) return say(messages, 'minLength', input.minLength);
  if (input.maxLength !== undefined && value.length > Number(input.maxLength)) return say(messages, 'maxLength', input.maxLength);

  if (input.pattern !== undefined) {
    let pattern;
    try {
      pattern = new RegExp(`^(?:${input.pattern})$`);
    } catch (error) {
      pattern = null;
    }
    if (pattern && !pattern.test(value)) return say(messages, 'pattern');
  }

  return true;
}
