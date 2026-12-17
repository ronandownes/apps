/* Standard normal tables use hundredths of z and four decimal places of cumulative area.
   The cumulative areas are evaluated using Simpson integration and rounded to four places. */
export const clip = (n, a, b) => Math.max(a, Math.min(b, n));
export const roundZ = (x) => (Math.sign(x) * Math.round(Math.abs(x) * 100 + 1e-10)) / 100;
export const zText = (n) => (Math.abs(n) < 0.00001 ? 0 : n).toFixed(2).replace('-', '−');
export const pText = (n) => (Math.round(n) / 10000).toFixed(4);
export const signText = (n) => (n < 0 ? '−' : '+');
export function cdf(z) {
  if (z === 0) return 0.5;
  if (z >= 8) return 1;
  if (z <= -8) return 0;
  // Simpson integration for tails outside the printed table.
  const x = Math.abs(z),
    N = 256,
    h = x / N;
  let sum = 1 + Math.exp((-x * x) / 2);
  for (let k = 1; k < N; k++) sum += (k % 2 ? 4 : 2) * Math.exp(-((k * h) ** 2) / 2);
  let p = 0.5 + (sum * h) / (3 * Math.sqrt(2 * Math.PI));
  p = clip(p, 0.5, 1);
  return z < 0 ? 1 - p : p;
}
export const table = Object.freeze(Array.from({ length: 310 }, (_, i) => Math.round(cdf(i / 100) * 10000)));
export const idx = (z) => clip(Math.round(Math.abs(z) * 100), 0, 309);
export const tableArea = (z) => table[idx(z)];
export const left = (z) => (z < 0 ? 10000 - tableArea(z) : tableArea(z));
export const right = (z) => 10000 - left(z);
export const interval = (a, b) => left(Math.max(a, b)) - left(Math.min(a, b));
export const pageOf = (z) => (idx(z) <= 109 ? 36 : 37);
// Keep entered probabilities as ten-thousandths. Compare printed entries as
// integers so equally close values are not lost to floating-point rounding.
export function inverse(p, preferredIndex = null) {
  if (!Number.isInteger(p) || p < 10 || p > 9990)
    throw new RangeError('Outside the printed probability range');
  const target = Math.max(p, 10000 - p),
    sign = p < 5000 ? -1 : 1;
  let lo = 0,
    hi = 4;
  if (target === 5000) hi = 0;
  for (let n = 0; n < 36 && lo < hi; n++) {
    const mid = (lo + hi) / 2;
    if (cdf(mid) < target / 10000) lo = mid;
    else hi = mid;
  }
  const exact = (sign * (lo + hi)) / 2;
  const distance = Math.min(...table.map((v) => Math.abs(v - target)));
  const matches = [];
  table.forEach((v, i) => {
    if (Math.abs(v - target) === distance) matches.push(i);
  });
  // Keep a deliberate cell choice when rounded areas are repeated. Otherwise
  // use the closest to the numerical quantile among all equally good matches.
  const error = (i) => Math.abs(i / 100 - Math.abs(exact));
  const index = matches.includes(preferredIndex)
    ? preferredIndex
    : matches.reduce((a, b) => (error(a) <= error(b) ? a : b));
  return { z: (sign * index) / 100, index, tableValue: table[index], target, exact, matches, distance };
}
export function oneMinusQuestion(n = rand(1, 9999)) {
  const answer = 10000 - n;
  return probability(
    '1.0000 − ' + pText(n) + ' = ?',
    answer,
    [n, answer - 1, answer + 10, answer - 100, answer + 1],
    'Subtract in ten-thousandths. 10,000 − ' +
      n +
      ' = ' +
      answer +
      '. Check by adding ' +
      pText(n) +
      ' + ' +
      pText(answer) +
      ' = 1.0000.',
    null,
    false,
  );
}
export const zScore = (x, mean, sd) => (x - mean) / sd;
export const twoTail = (z) => 2 * right(Math.abs(z));
export const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (a) => a[rand(0, a.length - 1)];
export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = rand(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const Q = (prompt, answer, distractors, why, visual = null, tableHint = true, category = 'Calculation') => {
  let options = [...new Set([String(answer), ...distractors.map(String)])];
  if (options.length !== 4)
    throw new Error('Question must have four distinct options: ' + prompt + ' ' + options);
  return { prompt, answer: String(answer), options: shuffle(options), why, visual, tableHint, category };
};
const probability = (prompt, value, candidates, why, visual, tableHint = true) => {
  let all = [
    value,
    ...candidates,
    clip(value + 500, 0, 10000),
    clip(value - 500, 0, 10000),
    2500,
    7500,
    5000,
    10000,
    0,
  ];
  let opts = [...new Set(all.map((x) => Math.round(x)))].filter((x) => x >= 0 && x <= 10000).slice(0, 4);
  return Q(prompt, pText(value), opts.slice(1).map(pText), why, visual, tableHint);
};
const nz = () => rand(12, 245) / 100;
const t = (z, tail = 'left') => ({ kind: 'one', z, tail });
const actual = (z, mu, sd, tail = 'left') => ({ kind: 'one', z, tail, mu, sd });
export const machineSettings = [
  { name: 'A', mu: -8, sd: 2 },
  { name: 'B', mu: 0, sd: 1 },
  { name: 'C', mu: 8, sd: 3 },
];
export const lessons = [
  {
    id: 'curves',
    title: 'Why do normal curves look different?',
    short: 'Compare curves',
    intro: 'Which curve is tallest? Which is widest? Where would you put a mark for the mean of each curve?',
    goal: 'Mark the mean, count in standard deviations and explain how three curves can share one scale.',
  },
  {
    id: 'bell',
    title: 'Bell curve & z-value',
    short: 'Bell curve',
    intro:
      'A z-value tells you how many standard deviations a value lies above or below the mean. Move the point and watch the area to its left.',
    goal: 'Explain the sign of z and why half the area lies on each side of zero.',
  },
  {
    id: 'positive',
    title: 'Positive z · table lookup',
    short: 'Positive z',
    intro:
      'Start with z. Read the units and tenths down the side, then the hundredths across the top. Where they meet, read the area to the left.',
    goal: 'Read z to two decimal places and the probability to four. Explain why 2.10 and 2.01 use different cells.',
  },
  {
    id: 'inverse',
    title: 'Inverse lookup · area to z',
    short: 'Inverse lookup',
    intro:
      'Start with the area to the left. Find it inside the same table on pages 36–37, then use the row and column to recover z.',
    goal: 'Find the nearest printed probability and read the row and column. Explain why two cells can sometimes work.',
  },
  {
    id: 'negative',
    title: 'Negative z · symmetry',
    short: 'Negative z',
    intro:
      'The curve is symmetric about zero. Reflect the shaded left tail to see which positive tail has exactly the same area.',
    goal: 'Use symmetry to explain why P(Z ≤ −a) = 1 − P(Z ≤ a) for a positive value of a.',
  },
  {
    id: 'complement',
    title: 'One minus a probability',
    short: 'One minus',
    intro: 'The whole area is 1. If one part is known, subtract it from 1 to find the remaining part.',
    goal: 'Subtract from 1.0000 and add the two probabilities to check your answer.',
  },
  {
    id: 'right',
    title: 'Right-hand tail',
    short: 'Right tail',
    intro:
      'Find the area to the left first. The area to the right is what remains when you subtract that area from 1.',
    goal: 'Recognise greater than, above, exceeds and at least; find the correct tail for either sign of z.',
  },
  {
    id: 'between',
    title: 'Between two z-values',
    short: 'Between',
    intro:
      'Find the cumulative area at each boundary, then subtract the smaller cumulative area from the larger.',
    goal: 'Calculate P(a < Z < b) for any combination of positive, negative and zero boundaries.',
  },
  {
    id: 'standardise',
    title: 'From x to z',
    short: 'Standardise',
    intro:
      'Subtract the mean, then divide by the standard deviation. This puts a value on the standard normal scale.',
    goal: 'Convert x, μ and σ into z before looking up an area; reverse the calculation for a cut-off.',
  },
  {
    id: 'p_value',
    title: 'Two-tailed p-value',
    short: 'p-value',
    intro:
      'Under a null model, a two-tailed p-value is the combined probability of a statistic at least as extreme as the observed value, in either direction.',
    goal: 'Use symmetry and the table: p = 2[1 − Φ(|z|)].',
  },
  {
    id: 'literacy',
    title: 'Literacy & formative assessment',
    short: 'Literacy',
    intro:
      'Check the language, symbols, diagram and mathematical reasoning. Choose the most precise statement.',
    goal: 'Explain the mathematics, not just carry out a calculation.',
  },
  {
    id: 'exam',
    title: 'Past-paper application',
    short: 'Past papers',
    intro:
      'Apply the skills in the context of authentic Higher Level examination tasks. Original questions are linked by year and question number.',
    goal: 'Select the correct method, then solve a full examination-style problem.',
  },
];
const L = [
  [
    'Which value is the same as 2.1 to two decimal places?',
    '2.10',
    '2.01',
    '2.11',
    '2.00',
    'The zero holds the hundredths place. Row 2.1 and column 0.00 give 2.10.',
  ],
  [
    'Which description fits the integral on page 36?',
    'Area under the curve from the far left up to z.',
    'Height of the curve at z.',
    'Total area to the right of z.',
    'Distance from the mean to z.',
    'The upper limit marks where the shading stops. The integral adds areas under the density.',
  ],
  [
    'Why can two z-values have the same printed area?',
    'The table rounds probabilities to four decimal places.',
    'The two points are the same distance from zero.',
    'The curve stops at 3.00.',
    'The exact cumulative probability stops increasing.',
    'For example, 3.08 and 3.09 both give 0.9990 on the printed page.',
  ],
  [
    'How are 0.9821 and 0.0179 related?',
    'They add to 1.',
    'They are equal after rounding.',
    'One is negative.',
    'They are z-values on opposite sides of the mean.',
    'They are complementary areas, so 1 − 0.9821 = 0.0179.',
  ],
  [
    'What does a z-value of +1.4 tell us?',
    'The value is 1.4 standard deviations above the mean.',
    'The value is 1.4 units above the mean.',
    'The probability is 1.4.',
    'The mean is 1.4.',
    'A z-score measures distance in standard deviation units, not the original units.',
  ],
  [
    'What does a z-value of −1.2 mean?',
    'The value is 1.2 standard deviations below the mean.',
    'The probability is negative.',
    'The value itself must be negative.',
    'The standard deviation is −1.2.',
    'A negative z-value describes position below the mean. It is not a negative probability.',
  ],
  [
    'What does z = 0 represent?',
    'The mean of the distribution.',
    'A probability of zero.',
    'No observations.',
    'The smallest observation.',
    'The mean is the origin of the standard normal scale.',
  ],
  [
    'What is the total area under a normal probability density curve?',
    '1',
    '0.5',
    '2',
    '100',
    'Area represents probability. All possible outcomes together have probability 1.',
  ],
  [
    'How much area lies below the mean of a normal distribution?',
    '0.5000',
    '0.0000',
    '1.0000',
    'It depends on the standard deviation.',
    'Symmetry divides the total area of 1 into two equal halves.',
  ],
  [
    'What is the standard deviation of Z in the standard normal distribution?',
    '1',
    '0',
    '0.5',
    'It depends on μ.',
    'Standardisation makes the mean 0 and the standard deviation 1.',
  ],
  [
    'Which statement is true about the mean of Z?',
    'It is 0.',
    'It is 1.',
    'It is 0.5.',
    'It is always the original mean.',
    'Z has mean 0 by definition.',
  ],
  [
    'What does the shaded area to the left of z represent?',
    'P(Z ≤ z)',
    'P(Z > z)',
    'The height of the curve at z',
    'The standard deviation',
    'The area to the left is the cumulative probability.',
  ],
  [
    'What does Φ(1.25) represent?',
    'The probability that Z is at most 1.25.',
    'The probability that Z exceeds 1.25.',
    'The probability that Z equals exactly 1.25.',
    'The original mean of X.',
    'Φ(z) is cumulative area to the left of z.',
  ],
  [
    'In a continuous normal distribution, why is P(Z < a) equal to P(Z ≤ a)?',
    'A single point has probability zero.',
    'The curve always has height zero at a.',
    'The standard deviation equals zero.',
    'Because a must be positive.',
    'Changing inclusion of a single boundary does not change the area.',
  ],
  [
    'Which expression means “at most 1.7”?',
    'P(Z ≤ 1.7)',
    'P(Z ≥ 1.7)',
    'P(Z = 1.7)',
    'P(Z > 1.7)',
    'At most means less than or equal to.',
  ],
  [
    'Which expression means “exceeds 0.6”?',
    'P(Z > 0.6)',
    'P(Z < 0.6)',
    'P(Z = 0.6)',
    'P(Z ≤ 0.6)',
    'Exceeds means greater than.',
  ],
  [
    'Which expression means “between −1 and 2”?',
    'P(−1 < Z < 2)',
    'P(Z < −1 or Z > 2)',
    'P(Z < −1)',
    'P(Z > 2)',
    'Between means the area enclosed by the two boundaries.',
  ],
  [
    'Which statement is true about a normal density curve?',
    'The probability over an interval is the area beneath the curve.',
    'The probability equals the height at the right boundary.',
    'The height at every point equals 1.',
    'All outcomes are equally likely over equal intervals.',
    'Density is not itself probability; integrate area over the interval.',
  ],
  [
    'The normal curve is symmetric about which value?',
    'Its mean.',
    'Its standard deviation.',
    'Its largest value.',
    'Its cumulative probability.',
    'The two sides of the distribution mirror one another about μ.',
  ],
  [
    'What does a positive z-value tell us?',
    'The observation is above the mean.',
    'The observation is positive in its original units.',
    'The probability is above 1.',
    'The standard deviation is positive only for this observation.',
    'A z-score describes relative position.',
  ],
  [
    'What do the rows of the printed z-table show?',
    'Units and tenths of a non-negative z-value.',
    'Probabilities to one decimal place.',
    'The original mean and standard deviation.',
    'Negative z-values only.',
    'Read the units and tenths down the first column.',
  ],
  [
    'Which column should be used for z = 1.37?',
    '0.07',
    '0.37',
    '1.30',
    '0.03',
    'The hundredths digit is 7, so use the 0.07 heading; row 1.3.',
  ],
  [
    'Which row should be used for z = 0.84?',
    '0.8',
    '0.4',
    '0.84',
    '0.0',
    'The row is units and tenths; column 0.04 gives 0.84.',
  ],
  [
    'What is on page 37 of the Formulae and Tables booklet?',
    'The continuation of the positive cumulative normal table.',
    'A separate table of negative z-values.',
    'A separate inverse-normal table.',
    'The binomial distribution formula.',
    'Pages 36 and 37 are the same table; page 37 begins at z = 1.1.',
  ],
  [
    'What is the relationship between Φ(−a) and Φ(a), for a > 0?',
    'Φ(−a) = 1 − Φ(a)',
    'Φ(−a) = −Φ(a)',
    'Φ(−a) = Φ(a)',
    'Φ(−a) = 1 + Φ(a)',
    'Reflect the area; the two complementary areas sum to 1.',
  ],
  [
    'Which probability equals P(Z < −1.4)?',
    'P(Z > 1.4)',
    'P(Z < 1.4)',
    'P(Z > −1.4)',
    'P(Z = 1.4)',
    'Reflect both boundary and shaded region about zero.',
  ],
  [
    'Which calculation gives the area to the right of a positive z?',
    '1 − Φ(z)',
    'Φ(z)',
    '−Φ(z)',
    '1 + Φ(z)',
    'The two tails partition the total area of one.',
  ],
  [
    'Which probability is larger than 0.5?',
    'P(Z < 0.8)',
    'P(Z < −0.8)',
    'P(Z > 0.8)',
    'P(Z = 0.8)',
    'A positive boundary has more than half of the total area to its left.',
  ],
  [
    'The probability in a left tail is 0.92. What is the right tail?',
    '0.08',
    '0.92',
    '1.92',
    '−0.08',
    'The total probability is 1; subtract 0.92 from 1.',
  ],
  [
    'What does the 90th percentile mean?',
    'About 90% of observations are below or equal to that value.',
    '90% of observations are above that value.',
    'The value of z is 90.',
    'The probability at the single value is 90%.',
    'A percentile specifies a cumulative proportion.',
  ],
  [
    'You are given a cumulative probability and asked for z. What do you do?',
    'Find the nearest area inside the table and read its row and column.',
    'Read the probability as a z-value on the left edge.',
    'Subtract the standard deviation from the probability.',
    'Always divide the given probability by two.',
    'Read the same table backwards; first reflect if the area is below 0.5.',
  ],
  [
    'The required left area is 0.10. What table value should you search for?',
    '0.90',
    '0.10',
    '−0.10',
    '0.50',
    'Complement the small left area to use the positive table; the result is a negative z.',
  ],
  [
    'A value lies at the 25th percentile. Is its z-score positive or negative?',
    'Negative.',
    'Positive.',
    'Zero.',
    'Not possible to tell.',
    'A cumulative probability of 0.25 is below the mean, so z < 0.',
  ],
  [
    'Which formula converts an observation to a z-score?',
    'z = (x − μ) / σ',
    'z = (x + μ) / σ',
    'z = (μ − x) / σ',
    'z = xσ + μ',
    'Subtract the mean first, then divide by σ.',
  ],
  [
    'What is μ in the standardising formula?',
    'The population mean.',
    'The observed value.',
    'The standard deviation.',
    'The probability.',
    'μ represents the mean from which the distance is measured.',
  ],
  [
    'What is σ in the standardising formula?',
    'The population standard deviation.',
    'The sample size.',
    'The mean.',
    'The observed value.',
    'σ provides the unit of distance on the standardised scale.',
  ],
  ['If x = μ, what is the z-score?', '0', '1', '−1', 'σ', 'The numerator x − μ equals zero.'],
  [
    'How do you recover x after finding a z-score?',
    'x = μ + zσ',
    'x = z − μ',
    'x = (z − μ) / σ',
    'x = μ + z / σ',
    'Multiply z by the standard deviation and add the mean.',
  ],
  [
    'What does a probability of 0.0359 correspond to as a percentage?',
    '3.59%',
    '0.0359%',
    '35.9%',
    '96.41%',
    'Multiply a proportion by 100 to obtain a percentage.',
  ],
  [
    'How do we calculate the probability between two z-values a < b?',
    'Φ(b) − Φ(a)',
    'Φ(a) − Φ(b)',
    'Φ(a) + Φ(b)',
    '1 − Φ(a) − Φ(b)',
    'Subtract the left area at a from the left area at b.',
  ],
  [
    'How much probability lies at exactly one value on a continuous normal curve?',
    'Zero.',
    'The curve height at that value.',
    'Half of the total area.',
    'It must be 1.',
    'A point has no width and therefore no area.',
  ],
  [
    'In a two-tailed test, which outcomes are counted as extreme?',
    'Statistics at least as far from zero as observed, on either side.',
    'Only statistics to the right of zero.',
    'Only values between the two symmetric boundaries.',
    'Only the exact observed statistic.',
    'A two-tailed p-value combines both tails.',
  ],
  [
    'Which expression gives a two-tailed p-value for z?',
    '2[1 − Φ(|z|)]',
    'Φ(z)',
    '1 − Φ(|z|)',
    '2Φ(|z|)',
    'Find the positive right tail and double it.',
  ],
  [
    'What does a p-value measure?',
    'Probability, under H₀, of a statistic at least as extreme as observed.',
    'Probability that H₀ is true.',
    'Probability that H₀ is false.',
    'The proportion of all measurements with the exact observed value.',
    'The probability is conditional on the null model.',
  ],
  [
    'A smaller p-value provides what kind of evidence?',
    'Stronger evidence against H₀, under the assumptions.',
    'Proof that H₀ is false.',
    'Proof that H₀ is true.',
    'Evidence that the standard deviation is zero.',
    'It indicates less compatibility with the null model, not proof.',
  ],
  [
    'What is meant by the 5% significance level?',
    'A preselected threshold for evidence against H₀.',
    'The probability that this null hypothesis is true.',
    'The sample standard deviation.',
    'Exactly 5% of the observations were incorrect.',
    'The significance level is a decision threshold, not the probability of H₀.',
  ],
];
export const literacyCount = L.length;
export function literacyQuestion(i = rand(0, L.length - 1)) {
  let a = L[i];
  return Q(a[0], a[1], a.slice(2, 5), a[5], null, false, 'Literacy');
}
function zChoices(z) {
  let vals = [z, -z, z + 0.1, z - 0.1, z + 0.01, z - 0.01, 0, 1.96, -1.96].map(
    (v) => Math.round(v * 100) / 100,
  );
  return [...new Set(vals)]
    .filter((x) => Math.abs(x) <= 3.09)
    .slice(0, 4)
    .map(zText);
}
const curveIdeas = [
  [
    'Only the mean changes, from −8 ml to 0 ml. What happens to the normal curve?',
    'It moves 8 ml to the right.',
    ['It moves 8 ml to the left.', 'It gets taller.', 'It gets wider.'],
    'The peak follows the mean. The standard deviation stays the same, so the width stays the same.',
  ],
  [
    'Keep the mean fixed. Increase the standard deviation from 1 ml to 3 ml. What happens on the same axes?',
    'The curve gets wider and lower.',
    ['It gets wider and taller.', 'It gets narrower and taller.', 'It moves 2 ml to the right.'],
    'The values spread out. The whole area stays at 1, so the peak drops.',
  ],
  [
    'On the same axes, B is taller and narrower than C. Which normal curve has more area under it?',
    'They have equal areas.',
    ['B, because it is taller.', 'C, because it is wider.', 'It depends on their means.'],
    'Each whole curve represents all possible outcomes. Its area is 1.',
  ],
  [
    'You subtract the mean from every value. What have you achieved so far?',
    'The new mean is 0.',
    ['The new standard deviation is 0.', 'The new standard deviation must be 1.', 'All the values are positive.'],
    'The centre moves to zero. The distances between values stay the same.',
  ],
  [
    'You have moved the mean to zero. How can you make one standard deviation count as one step on the new scale?',
    'Divide each centred value by the standard deviation.',
    ['Multiply by the standard deviation.', 'Subtract the standard deviation.', 'Divide by the original mean.'],
    'If each step is 3 ml, a gap of 6 ml counts as 6 ÷ 3 = 2 steps.',
  ],
  [
    'A distribution is skewed to the right. You standardise it using z = (x − μ) / σ. What happens to the shape?',
    'It still has a long right tail.',
    ['It becomes a normal curve.', 'The tail moves to the left.', 'The two sides become mirror images.'],
    'This form of normalisation changes the centre and the unit of measurement. It preserves the shape.',
  ],
  [
    'On machine A, −4 ml is two steps above the mean. Machine C has mean error 8 ml and standard deviation 3 ml. Which error on C has the same z-score?',
    '14 ml',
    ['2 ml', '10 ml', '11 ml'],
    'Count two steps of 3 ml to the right from 8 ml. Both errors have z = 2, even though one is negative.',
  ],
  [
    'After you standardise all three normal curves, where are their peaks and how big is one step?',
    'All peak at 0. One step is 1.',
    ['All peak at 1. One step is 1.', 'All peak at 0. The step sizes still differ.', 'The peaks still differ. One step is 1.'],
    'Subtracting each mean puts the peaks at zero. Dividing by each standard deviation gives a common step of 1.',
  ],
];

function curveQuestion() {
  const { name, mu, sd } = pick(machineSettings);
  const number = (v) => String(v).replace('-', '−');
  const ml = (v) => number(v) + ' ml';
  const context = `Machine ${name} has mean error ${ml(mu)} and standard deviation ${ml(sd)}.`;
  const ask = (prompt, answer, choices, why) => Q(prompt, answer, choices, why, null, false, 'Compare curves');
  switch (rand(0, 5)) {
    case 0:
      return ask(
        `Machine ${name} fills bottles with an average of ${ml(500 + mu)}. The error is the fill minus 500 ml. Where is the centre of its error curve?`,
        ml(mu),
        [500 + mu, mu - sd, mu + sd].map(ml),
        `${500 + mu} − 500 = ${number(mu)}. The centre shows the mean error in ml.`,
      );
    case 1: {
      const n = rand(1, 3), side = pick([-1, 1]), z = n * side;
      const direction = side < 0 ? 'left' : 'right';
      const steps = n === 1 ? 'one step' : n + ' steps';
      return ask(
        `${context} Mark a step for each standard deviation. Which value is ${steps} to the ${direction} of the mean?`,
        ml(mu + z * sd),
        [mu, mu - z * sd, mu + side * (n === 1 ? 2 : n - 1) * sd].map(ml),
        `Start at ${ml(mu)} and move ${steps} of ${ml(sd)} to the ${direction}. You reach ${ml(mu + z * sd)}.`,
      );
    }
    case 2: {
      const z = rand(-3, 3), x = mu + z * sd;
      const choices = [...new Set([0, -z, z - 1, z + 1, 2])].filter((v) => v !== z && Math.abs(v) <= 3);
      return ask(
        `${context} What is the z-score for an error of ${ml(x)}?`,
        number(z),
        choices.slice(0, 3).map(number),
        z === 0
          ? 'The error is exactly at the mean, so you move zero steps.'
          : `The error is ${ml(Math.abs(x - mu))} ${z < 0 ? 'below' : 'above'} the mean. Count in steps of ${ml(sd)} to get z = ${number(z)}.`,
      );
    }
    default:
      return ask(...pick(curveIdeas));
  }
}
function forStep(id) {
  if (id === 'curves') return curveQuestion();
  const pos = id === 'positive' ? rand(1, 309) / 100 : nz(),
    zz = zText(pos),
    neg = -pos,
    p = tableArea(pos),
    q = 10000 - p;
  switch (id) {
    case 'bell':
      return pick([
        () =>
          Q(
            'Which expression correctly describes the shaded region?',
            'P(Z < ' + zz + ')',
            ['P(Z > ' + zz + ')', 'P(Z = ' + zz + ')', 'P(Z < ' + zText(-pos) + ')'],
            'The region is all points left of the boundary, not the height.',
            t(pos),
          ),
        () =>
          Q(
            'What is the meaning of the marked z-value ' + zText(neg) + '?',
            'The value is ' + zz + ' standard deviations below the mean.',
            [
              'The value is ' + zz + ' standard deviations above the mean.',
              'The probability is ' + zText(neg) + '.',
              'The standard deviation is ' + zz + '.',
            ],
            'The negative sign indicates below the mean.',
            t(neg, 'none'),
            false,
          ),
        () => literacyQuestion(rand(0, 9)),
      ])();
    case 'complement':
      return oneMinusQuestion();
    case 'positive': {
      if (pos < 2.9 && rand(0, 3) === 0) {
        let a = idx(pos),
          row = Math.floor(a / 10) / 10,
          col = (a % 10) / 100;
        return Q(
          'Which row and column give z = ' + zz + '?',
          row.toFixed(1) + ' and ' + col.toFixed(2),
          [
            row.toFixed(1) + ' and ' + ((((a % 10) + 1) % 10) / 100).toFixed(2),
            (row + 0.1).toFixed(1) + ' and ' + col.toFixed(2),
            (row + 0.2).toFixed(1) + ' and ' + col.toFixed(2),
          ],
          'The row is units and tenths; the column is the hundredths.',
          t(pos),
          true,
          'Table reading',
        );
      }
      return probability(
        'Use the table to find P(Z ≤ ' + zz + ').',
        p,
        [q, tableArea(pos + 0.1), tableArea(pos - 0.1)],
        'Look up row ' +
          (Math.floor(idx(pos) / 10) / 10).toFixed(1) +
          ' and column ' +
          ((idx(pos) % 10) / 100).toFixed(2) +
          '. The cumulative area is ' +
          pText(p) +
          '.',
        t(pos),
      );
    }
    case 'negative': {
      if (rand(0, 1) === 0)
        return Q(
          'You need P(Z ≤ ' +
            zText(neg) +
            '). The table gives ' +
            pText(p) +
            ' for ' +
            zz +
            '. Which calculation is correct?',
          '1 − ' + pText(p),
          [pText(p), '1 + ' + pText(p), '−' + pText(p)],
          'Reflect the negative boundary to ' +
            zz +
            '. The required area is its complementary area: 1 − ' +
            pText(p) +
            ' = ' +
            pText(q) +
            '.',
          t(neg),
          true,
          'Calculation choice',
        );
      return probability(
        'Find P(Z ≤ ' + zText(neg) + ').',
        q,
        [p, tableArea(pos + 0.1), 5000 - q],
        'Look up ' +
          zz +
          ': ' +
          pText(p) +
          '. Reflect and subtract: 1 − ' +
          pText(p) +
          ' = ' +
          pText(q) +
          '.',
        t(neg),
      );
    }
    case 'right': {
      const z = pick([pos, neg]),
        l = left(z),
        r = right(z),
        zt = zText(z);
      if (rand(0, 1) === 0)
        return Q(
          'Which calculation gives P(Z > ' + zt + ')?',
          '1 − ' + pText(l),
          [pText(l), '1 + ' + pText(l), '−' + pText(l)],
          'The right tail complements the left tail. ' +
            (z < 0 ? 'The left tail first requires symmetry. ' : '') +
            '1 − ' +
            pText(l) +
            ' = ' +
            pText(r) +
            '.',
          t(z, 'right'),
          true,
          'Calculation choice',
        );
      return probability(
        pick([
          'Find P(Z > ' + zt + ').',
          'What is the probability that Z exceeds ' + zt + '?',
          'Find the area to the right of ' + zt + '.',
        ]),
        r,
        [l, tableArea(pos + 0.1), tableArea(pos - 0.1)],
        z < 0
          ? 'Reflect: P(Z > ' + zt + ') = Φ(' + zText(-z) + ') = ' + pText(r) + '.'
          : 'Use the table and complement: 1 − ' + pText(l) + ' = ' + pText(r) + '.',
        t(z, 'right'),
      );
    }
    case 'between': {
      let a = pick([-nz(), -nz(), nz()]),
        b = pick([-nz(), nz(), nz()]);
      if (a === b) b += 0.05;
      if (a > b) [a, b] = [b, a];
      let l = left(a),
        r = left(b),
        v = r - l;
      if (rand(0, 2) === 0)
        return Q(
          'Which calculation gives P(' + zText(a) + ' < Z < ' + zText(b) + ')?',
          pText(r) + ' − ' + pText(l),
          [pText(l) + ' − ' + pText(r), pText(r) + ' + ' + pText(l), '1 − ' + pText(l)],
          'The area to the left of the upper boundary includes the lower area. Subtract the lower cumulative area.',
          { kind: 'between', a, b },
          true,
          'Calculation choice',
        );
      return probability(
        'Use the table to find P(' + zText(a) + ' < Z < ' + zText(b) + ').',
        v,
        [r, l, 10000 - v],
        'Upper cumulative area ' +
          pText(r) +
          ' minus lower cumulative area ' +
          pText(l) +
          ' = ' +
          pText(v) +
          '.',
        { kind: 'between', a, b },
      );
    }
    case 'inverse': {
      let z = pick([pos, -pos]),
        p = left(z);
      let cand = zChoices(z);
      const a = idx(z),
        row = (Math.floor(a / 10) / 10).toFixed(1),
        col = ((a % 10) / 100).toFixed(2);
      return Q(
        'The area to the left of z is ' + pText(p) + '. Find z to 2 decimal places.',
        zText(z),
        cand.slice(1),
        z < 0
          ? 'Find the complement 1 − ' +
              pText(p) +
              ' = ' +
              pText(10000 - p) +
              ' in the table. Row ' +
              row +
              ' plus column ' +
              col +
              ' gives the distance. Use the negative sign to get z = ' +
              zText(z) +
              '.'
          : 'Find ' +
              pText(p) +
              ' inside the table. Row ' +
              row +
              ' plus column ' +
              col +
              ' gives z = ' +
              zText(z) +
              '.',
        null,
        true,
        'Inverse lookup',
      );
    }
    case 'standardise': {
      const z = pick([-2, -1.5, -1.25, -0.75, -0.5, 0.5, 0.75, 1, 1.25, 1.5, 2]),
        mu = rand(8, 24) * 5,
        sd = pick([4, 8, 12, 16, 20]),
        x = mu + sd * z;
      let ch = zChoices(z);
      if (rand(0, 2) === 0)
        return Q(
          'A normally distributed variable has mean ' + mu + ' and SD ' + sd + '. Find z for x = ' + x + '.',
          zText(z),
          ch.slice(1),
          'z = (' + x + ' − ' + mu + ') / ' + sd + ' = ' + zText(z) + '.',
          null,
          false,
          'Standardisation',
        );
      const tail = pick(['left', 'right']),
        v = tail === 'left' ? left(z) : right(z);
      if (rand(0, 3) === 0) {
        let opts = [x, mu - sd * z, x + sd, x - sd, mu, mu + 2 * sd, mu - 2 * sd];
        opts = [...new Set(opts)].slice(0, 4);
        return Q(
          'X is normally distributed with mean ' +
            mu +
            ' and SD ' +
            sd +
            '. Given P(X ≤ x) = ' +
            pText(left(z)) +
            ', find x.',
          x,
          opts.slice(1),
          'Use the table backwards: z = ' +
            zText(z) +
            '. Then x = μ + zσ = ' +
            mu +
            ' + (' +
            zText(z) +
            ') × ' +
            sd +
            ' = ' +
            x +
            '.',
          null,
          true,
          'Inverse application',
        );
      }
      return probability(
        'X is normally distributed with mean ' +
          mu +
          ' and SD ' +
          sd +
          '. Find P(X ' +
          (tail === 'left' ? '≤' : '>') +
          ' ' +
          x +
          ').',
        v,
        [10000 - v, 5000, tableArea(Math.abs(z) + 0.1)],
        'z = (' +
          x +
          ' − ' +
          mu +
          ') / ' +
          sd +
          ' = ' +
          zText(z) +
          '. ' +
          (tail === 'left' ? 'Left' : 'Right') +
          ' area = ' +
          pText(v) +
          '.',
        null,
      );
    }
    case 'p_value': {
      let z = pick([0.8, 1.2, 1.5, 1.8, 2.1, 2.4, 2.6, -1.2, -2.1]),
        v = twoTail(z),
        r = right(Math.abs(z));
      if (rand(0, 1) === 0)
        return probability(
          'A two-tailed z-test gives z = ' + zText(z) + '. Find the p-value using the table.',
          v,
          [r, 10000 - v, tableArea(z)],
          'p = 2 × (1 − ' + pText(tableArea(z)) + ') = 2 × ' + pText(r) + ' = ' + pText(v) + '.',
          t(z, 'both'),
        );
      return Q(
        'A two-tailed z-test has p-value ' +
          pText(v) +
          '. At the 5% significance level, what is the decision?',
        v <= 500 ? 'Reject H₀.' : 'Do not reject H₀.',
        [
          v <= 500 ? 'Do not reject H₀.' : 'Reject H₀.',
          'H₀ is proved true.',
          'The probability H₀ is true equals ' + pText(v) + '.',
        ],
        'Compare p with 0.05. ' +
          (v <= 500
            ? 'The p-value is smaller, so reject H₀.'
            : 'The p-value is greater, so do not reject H₀.') +
          ' This is not a probability that H₀ is true.',
        t(z, 'both'),
        false,
        'Interpretation',
      );
    }
    case 'literacy':
      return literacyQuestion();
    default:
      return forStep(pick(['positive', 'negative', 'right', 'between', 'inverse', 'standardise', 'p_value']));
  }
}
export function question(id) {
  return forStep(id);
}
export const paperLinks = [
  {
    y: 2018,
    q: 2,
    page: 4,
    part: '(a), (b)',
    focus: 'Inverse area lookup; compare standardised exam scores.',
    steps: ['inverse', 'standardise'],
  },
  {
    y: 2017,
    q: 8,
    page: 12,
    part: '(a)',
    focus: 'Normal weight probability and a cut-off.',
    steps: ['positive', 'negative', 'right', 'inverse', 'standardise'],
  },
  {
    y: 2019,
    q: 8,
    page: 20,
    part: '(a)(ii)–(iii)',
    focus: 'Normal tail and percentile.',
    steps: ['right', 'inverse', 'standardise'],
  },
  {
    y: 2020,
    q: 8,
    page: 19,
    part: '(a)–(b)(i)',
    focus: 'Standard normal area and normal aptitude scores.',
    steps: ['positive', 'bell', 'between', 'standardise'],
  },
  {
    y: 2021,
    q: 8,
    page: 19,
    part: '(a), (b)',
    focus: 'Cut-off, interval, and two-tailed test.',
    steps: ['between', 'inverse', 'standardise', 'p_value'],
  },
  {
    y: 2022,
    q: 10,
    page: 28,
    part: '(a), (e)',
    focus: 'Normal race-time probabilities and percentile reasoning.',
    steps: ['right', 'inverse', 'standardise'],
  },
  {
    y: 2023,
    q: 8,
    page: 20,
    part: '(a)',
    focus: 'Lower-tail game-score probability.',
    steps: ['negative', 'positive', 'standardise'],
  },
  {
    y: 2024,
    q: 7,
    page: 16,
    part: '(a)',
    focus: 'Normal age distribution and percentile.',
    steps: ['positive', 'negative', 'inverse', 'standardise'],
  },
  {
    y: 2025,
    q: 10,
    page: 27,
    part: '(a), (c)',
    focus: 'Empirical rule, normal upper tail, test statistic and p-value.',
    steps: ['bell', 'right', 'standardise', 'p_value'],
  },
  {
    y: 2026,
    q: 10,
    page: 28,
    part: '(a)',
    focus: 'Normal spending distribution and 90th percentile.',
    steps: ['right', 'inverse', 'standardise'],
  },
  {
    y: 2026,
    q: 2,
    page: 6,
    part: '(b), (c)',
    focus: 'Confidence interval, hypothesis test and p-value interpretation.',
    steps: ['p_value', 'literacy'],
  },
  {
    y: 2015,
    q: 2,
    page: 4,
    part: '(a)–(c)',
    focus: 'Confidence interval, hypothesis test and p-value.',
    steps: ['p_value', 'literacy'],
  },
].map((r) => ({
  ...r,
  url:
    'https://archive.maths.nuim.ie/staff/dmalone/StateExamPapers/Maths-LC-H-' +
    r.y +
    '-P2.pdf#page=' +
    r.page,
}));
