// The blackboard pages for chapter 8. Same format as lessons.js. Optional: the film never needs them.

export const LESSONS8 = {
  attention: {
    chapter: '8',
    title: 'Attention',
    eyebrow: 'Blackboard',
    big: 'Every word looks at the other words, decides who matters to it, and takes over a share of what they carry.',
    body: [
      'Before attention, a word\'s meaning was passed along the sentence, one word at a time. In 2014 Bahdanau, Cho and Bengio let a translating machine look straight back at the words it needed. In 2017 eight people at Google built a machine that does it on every floor and dropped the passing along. They called it the Transformer.',
      'The whole step is O = softmax(QKᵀ / √d) V: match, share, mix.',
    ],
  },
  qkv: {
    chapter: '8',
    title: 'Query, key, value',
    eyebrow: 'Blackboard',
    big: 'Three short lists made from one word: what it looks for, what it has, and what it tells.',
    body: [
      'Each word\'s card x is multiplied by three learned tables: q = xW_Q, k = xW_K, v = xW_V. In the small GPT-2 a card has 768 numbers, and each of the three lists has 64.',
      'The names come from databases: you send a query, it finds a key, you get a value. It is only a picture. Nobody tells a real machine what to look for, and its lists rarely mean anything as tidy as “doubtful”.',
      'The match is divided by √d, here √64 = 8. Long lists give big matches, and without that the loudest word would take everything and learning would stall.',
    ],
  },
  position: {
    chapter: '8',
    title: 'Position',
    eyebrow: 'Blackboard',
    big: 'Attention does not see order. So every word also has to carry where it stands.',
    body: [
      'Shuffle the words, and every match stays the same. The 2017 paper added a pattern of waves to each card, a different one for every place in the sentence.',
      'Most of today\'s machines turn the queries and keys by an angle that grows with the position (RoPE, 2021). Then a match also says how far apart two words are.',
    ],
  },
  heads: {
    chapter: '8',
    title: 'Attention heads',
    eyebrow: 'Blackboard',
    big: 'Several attentions side by side on one floor, each with its own tables, each looking for something else.',
    body: [
      'GPT-2 small has 12 heads on each of 12 floors: 144. DeepSeek R1 has 128 on each of 61: 7,808. The results of one floor are laid side by side and mixed by one more table, W_O.',
      'In GPT-2, one head on the third floor ties “American” to “flag”. One on the eleventh lets the last word look back at “flag”, “red” and “white”, just before the machine says “blue”.',
    ],
  },
  cache: {
    chapter: '8',
    title: 'KV cache',
    eyebrow: 'Blackboard',
    big: 'The keys and values of every word so far, kept in memory so they are worked out only once.',
    body: [
      'A new word adds one row to the page of matches. That row needs its own query and everybody\'s keys and values. The old queries are never needed again.',
      'The size is 2 · d_h · n · n_h · l numbers. For a machine built like DeepSeek R1 with ordinary attention that is 4 MB for every word, or 400 GB for a chat of 100,000.',
    ],
  },
  mla: {
    chapter: '8',
    title: 'Multi-head latent attention',
    eyebrow: 'Blackboard',
    big: 'Keep one short note per word, and let every head read it with its own table.',
    body: [
      'DeepSeek, 2024. The keys and values of all heads are squeezed into one list of 576 numbers per word and floor. Each head has its own tables to unfold it, so heads can still differ. The cache shrinks 57 times for the sizes of R1.',
      'Unfolding would cost extra work. But X W_Q (note · W_UK)ᵀ is the same as X (W_Q W_UKᵀ) noteᵀ, and the part in brackets can be worked out once, before anybody asks anything.',
      'The film calls the note 576 numbers. In the real machine 512 of them are the shared note and 64 carry the position.',
    ],
  },
};
