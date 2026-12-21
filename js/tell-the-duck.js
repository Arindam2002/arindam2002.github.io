// "Tell the duck": you explain your problem and the duck listens, like a rubber duck should.
// Nothing you type leaves the page unless you choose to email it.

const PLAIN_REPLIES = [
  'And then what happened?',
  'What did you try?',
  'Say that again, slower.',
  'Hm.',
  'When did it last work?',
];

// The first topic that matches gets its reply, unless the duck has just said it.
const TOPICS = [
  [/\b(hire|hiring|role|job|position|salary|recruit|freelance|contract|consult)/i, 'You’re hiring? Ari should hear this.'],
  [/\bcache/i, 'It’s always the cache.'],
  [/\bdns\b/i, 'It’s always DNS.'],
  [/\b(gpu|cuda|server|vllm|rack)/i, 'Did you try turning it off and on again?'],
  [/\bclaude\b/i, 'Claude talks back. I don’t.'],
  [/\b(agent|llm|prompt|ai|model)s?\b/i, 'What did it do that you didn’t ask for?'],
  [/\b(kafka|queue)/i, 'Which end is stuck?'],
  [/my machine/i, 'Then ship your machine.'],
  [/\b(urgent|asap|deadline|today)\b/i, 'Okay, breathe. What happened first?'],
  [/\b(hi|hello|hey|namaste)\b/i, 'Hi. What’s on your mind?'],
  [/\bquack/i, 'Quack.'],
  [/\bthank/i, 'I didn’t do anything. That’s the trick.'],
];

export function setUpTellTheDuck(form, { reply, emailLink, duck, animate }) {
  const input = form.elements.line;
  const address = emailLink.href;
  const lines = [];
  let plainTurn = 0;

  function answer(line) {
    if (lines.length === 4) return 'This sounds like one for Ari.';
    const topic = TOPICS.find(([pattern]) => pattern.test(line));
    if (topic && !reply.textContent.includes(topic[1])) return topic[1];
    return PLAIN_REPLIES[plainTurn++ % PLAIN_REPLIES.length];
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const line = input.value.trim();
    if (!line) {
      input.focus();
      return;
    }
    lines.push(line);
    input.value = '';
    input.placeholder = 'Go on';
    reply.textContent = answer(line);
    duck?.talk();
    if (animate) {
      reply.animate(
        [{ transform: 'translateY(.4em)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' },
      );
    }

    const subject = encodeURIComponent('I told your duck');
    const body = encodeURIComponent(`Here’s what I told the duck:\n\n${lines.join('\n')}\n\n`);
    emailLink.href = `${address}?subject=${subject}&body=${body}`;
    emailLink.hidden = false;
  });

  // The duck nods along and watches the words as you type them.
  input.addEventListener('input', () => {
    const box = input.getBoundingClientRect();
    duck?.listen(box.left + Math.min(box.width, 24 + input.value.length * 10), box.top + scrollY + 20);
  });
}
