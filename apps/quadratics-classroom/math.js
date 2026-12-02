/**
 * Exact integer algebra for the classroom quadratic boards.
 * A question represents (a x + b)(c x + d), with a and c non-zero.
 * No DOM, network, external libraries, or random state is used here.
 */

const MINUS = '\u2212';

function gcdOf(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function coefficients(q) {
  const values = ['a', 'b', 'c', 'd'].map(key => Number(q[key]));
  if (!values.every(Number.isSafeInteger) || values[0] === 0 || values[2] === 0) {
    throw new RangeError('Use whole-number coefficients, with non-zero coefficients of x in both brackets.');
  }
  const [a, b, c, d] = values;
  const results = [a * c, a * d, b * c, b * d, a * d + b * c];
  if (!results.every(Number.isSafeInteger)) {
    throw new RangeError('Choose smaller whole-number coefficients so the algebra stays exact.');
  }
  return { a, b, c, d };
}

function numberHTML(n) {
  if (Object.is(n, -0) || n === 0) return '0';
  return n < 0 ? MINUS + String(-n) : String(n);
}

function unsignedTerm(n, power) {
  if (power === 0) return String(n);
  const variable = power === 1 ? 'x' : 'x<sup>' + power + '</sup>';
  return (n === 1 ? '' : String(n)) + variable;
}

function termHTML(n, power = 0) {
  return (n < 0 ? MINUS : '') + unsignedTerm(Math.abs(n), power);
}

/** Preserve zero terms only when they help show all four products. */
function sumHTML(terms, preserveZeros = false) {
  const selected = preserveZeros ? terms : terms.filter(([n]) => n !== 0);
  if (selected.length === 0) return '0';
  return selected.map(([n, power], index) => {
    const body = unsignedTerm(Math.abs(n), power);
    if (index === 0) return (n < 0 ? MINUS : '') + body;
    return (n < 0 ? ' ' + MINUS + ' ' : ' + ') + body;
  }).join('');
}

function linearHTML(a, b) {
  return sumHTML([[a, 1], [b, 0]]);
}

function quadraticHTML(A, B, C) {
  return sumHTML([[A, 2], [B, 1], [C, 0]]);
}

function scalarPrefix(n) {
  if (n === 1) return '';
  if (n === -1) return MINUS;
  return numberHTML(n);
}

function outsideHTML(scalar, inside) {
  return scalar === 1 ? inside : scalarPrefix(scalar) + '(' + inside + ')';
}

function signedOperand(n) {
  return n < 0 ? '(' + numberHTML(n) + ')' : numberHTML(n);
}

function rawProductsHTML(q) {
  const products = [
    ['ac', termHTML(q.a, 1), termHTML(q.c, 1)],
    ['ad', termHTML(q.a, 1), termHTML(q.d)],
    ['bc', termHTML(q.b), termHTML(q.c, 1)],
    ['bd', termHTML(q.b), termHTML(q.d)]
  ];
  return products.map(([kind, left, right]) =>
    '<span class="cross-product product-' + kind + '" data-product="' + kind + '">(' +
    left + ') \u00d7 (' + right + ')</span>'
  ).join(' + ');
}

/**
 * Primitive factors with positive leading coefficients. Any overall sign is
 * carried by scalar. By Gauss's lemma, |scalar| is the polynomial's HCF.
 */
function primitive(q) {
  const { a, b, c, d } = coefficients(q);
  const firstHCF = gcdOf(a, b);
  const secondHCF = gcdOf(c, d);
  const firstScalar = firstHCF * Math.sign(a);
  const secondScalar = secondHCF * Math.sign(c);
  const inner = {
    a: a / firstScalar,
    b: b / firstScalar,
    c: c / secondScalar,
    d: d / secondScalar
  };
  return {
    ...inner,
    firstHCF,
    secondHCF,
    firstScalar,
    secondScalar,
    scalar: firstScalar * secondScalar,
    A: inner.a * inner.c,
    B: inner.a * inner.d + inner.b * inner.c,
    C: inner.b * inner.d
  };
}

/** Exact, reduced plain-text fraction, using a Unicode minus. */
export function fractionText(n, d = 1) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) {
    throw new RangeError('A fraction needs whole numbers and a non-zero denominator.');
  }
  if (n === 0) return '0';
  if (d < 0) { n = -n; d = -d; }
  const common = gcdOf(n, d);
  n /= common;
  d /= common;
  return numberHTML(n) + (d === 1 ? '' : '/' + d);
}

export function model(q) {
  const { a, b, c, d } = coefficients(q);
  const A = a * c;
  const B = a * d + b * c;
  const C = b * d;
  const x = -B / (2 * A);
  const y = (A * x + B) * x + C;
  return {
    A, B, C,
    roots: [-b / a || 0, -d / c || 0],
    vertex: { x: x || 0, y: y || 0 },
    gcd: gcdOf(gcdOf(A, B), C)
  };
}

/** Original input brackets, retained even when the brackets are identical. */
export function factorHTML(q) {
  const { a, b, c, d } = coefficients(q);
  return '(' + linearHTML(a, b) + ')(' + linearHTML(c, d) + ')';
}

export function polynomialHTML(q) {
  const { A, B, C } = model(q);
  return quadraticHTML(A, B, C);
}

/** Fully factorised answer: numerical HCF outside, positive leading terms. */
export function factorisedHTML(q) {
  const p = primitive(q);
  const prefix = scalarPrefix(p.scalar);
  if (p.b === 0 && p.d === 0) return prefix + 'x<sup>2</sup>';
  if (p.b === 0) return prefix + 'x(' + linearHTML(p.c, p.d) + ')';
  if (p.d === 0) return prefix + 'x(' + linearHTML(p.a, p.b) + ')';
  if (p.a === p.c && p.b === p.d) {
    return prefix + '(' + linearHTML(p.a, p.b) + ')<sup>2</sup>';
  }
  return prefix + factorHTML(p);
}

export function expansionSteps(q, method = 'direct') {
  q = coefficients(q);
  const { A, B, C } = model(q);
  const ad = q.a * q.d;
  const bc = q.b * q.c;
  if (method === 'common-first') {
    const p = primitive(q);
    const first = '[' + scalarPrefix(p.firstScalar) + '(' + linearHTML(p.a, p.b) + ')]';
    const second = '[' + scalarPrefix(p.secondScalar) + '(' + linearHTML(p.c, p.d) + ')]';
    const distributed = [[p.A, 2], [p.B, 1], [p.C, 0]].map(([n, power]) =>
      '(' + numberHTML(p.scalar) + ') \u00d7 (' + termHTML(n, power) + ')'
    ).join(' + ');
    return [
      {
        title: 'Start with the two factors',
        html: factorHTML(q),
        note: 'Check each bracket for a common numerical factor before multiplying.'
      },
      {
        title: 'Factor each bracket first',
        html: first + ' \u00d7 ' + second,
        note: 'The bracket HCFs are ' + p.firstHCF + ' and ' + p.secondHCF +
          '. A leading minus is taken outside its bracket as well.'
      },
      {
        title: 'Multiply the numerical factors',
        html: scalarPrefix(p.scalar) + factorHTML(p),
        note: 'Keep the outside factor, ' + numberHTML(p.scalar) + ', until the smaller brackets have been expanded.'
      },
      {
        title: 'Multiply across the remaining brackets',
        html: outsideHTML(p.scalar, rawProductsHTML(p)),
        note: 'Each term in the first bracket multiplies each term in the second bracket: four products.'
      },
      {
        title: 'Simplify and collect inside',
        html: outsideHTML(p.scalar, quadraticHTML(p.A, p.B, p.C)),
        note: 'Collect the two x terms inside. The outside factor still multiplies the whole expression.'
      },
      {
        title: 'Distribute the outside factor',
        html: distributed,
        note: 'Multiply every term by ' + numberHTML(p.scalar) + ', including the constant term.'
      },
      {
        title: 'Write the expanded form',
        html: quadraticHTML(A, B, C),
        note: 'This is the same expression as the original product, written in descending powers of x.'
      }
    ];
  }
  return [
    {
      title: 'Start with the two factors',
      html: factorHTML(q),
      note: 'Multiply terms from different brackets. Do not multiply the two terms inside one bracket together.'
    },
    {
      title: 'Multiply across the brackets',
      html: rawProductsHTML(q),
      note: 'There are four products: first with first, first with last, last with first, and last with last.'
    },
    {
      title: 'Simplify the four products',
      html: sumHTML([[A, 2], [ad, 1], [bc, 1], [C, 0]], true),
      note: 'Multiply the signed numbers carefully. The two middle products are both x terms.'
    },
    {
      title: 'Collect the x terms',
      html: termHTML(A, 2) + ' + (' + numberHTML(ad) + ' + ' + signedOperand(bc) + ')x + (' + numberHTML(C) + ')',
      note: 'The middle coefficient is ' + numberHTML(ad) + ' + ' + signedOperand(bc) + ' = ' + numberHTML(B) + '.'
    },
    {
      title: 'Write the expanded form',
      html: quadraticHTML(A, B, C),
      note: 'Collect like terms only. This is an expression; finding roots would require setting it equal to zero.'
    }
  ];
}

export function factorisationSteps(q) {
  q = coefficients(q);
  const original = polynomialHTML(q);
  const p = primitive(q);
  const hcf = Math.abs(p.scalar);
  const reduced = quadraticHTML(p.A, p.B, p.C);
  const commonNote = p.scalar < 0
    ? 'The numerical HCF is ' + hcf + '. Take out ' + numberHTML(p.scalar) + ' so the leading coefficient inside is positive.'
    : hcf > 1
      ? 'Divide all three coefficients by the numerical HCF, ' + hcf + ', and keep it outside.'
      : 'The numerical HCF is 1, so no numerical factor needs to be removed.';

  // A zero constant gives a common x factor directly. A middle-term split
  // would obscure that simpler structure, especially for a pure x-squared term.
  if (p.C === 0) {
    const onlySquare = p.B === 0;
    return [
      {
        title: 'Look for a common factor first',
        html: original,
        note: onlySquare
          ? 'There is only an x-squared term. Its numerical HCF is ' + hcf + '.'
          : 'There is no constant term, so both non-zero terms have a common factor of x.'
      },
      {
        title: onlySquare ? 'Write the monomial factors' : 'Take out the common numerical factor and x',
        html: factorisedHTML(q),
        note: onlySquare
          ? 'The expression is already a single monomial; it has no two non-zero terms to group.'
          : 'Divide each term by ' + scalarPrefix(p.scalar) + 'x. The remaining bracket records what is left.'
      },
      {
        title: 'Check by expanding',
        html: factorisedHTML(q) + ' = ' + original,
        note: 'Multiplying back gives the original expression. This identity holds for every value of x.'
      }
    ];
  }

  const m = p.a * p.d;
  const n = p.b * p.c;
  const split = sumHTML([[p.A, 2], [m, 1], [n, 1], [p.C, 0]], true);
  const firstGroup = sumHTML([[p.A, 2], [m, 1]]);
  const secondGroup = sumHTML([[n, 1], [p.C, 0]]);
  const commonBracket = '(' + linearHTML(p.c, p.d) + ')';
  const grouped = termHTML(p.a, 1) + commonBracket +
    (p.b < 0 ? ' ' + MINUS + ' ' : ' + ') +
    (Math.abs(p.b) === 1 ? '' : String(Math.abs(p.b))) + commonBracket;

  return [
    {
      title: 'Check the numerical HCF first',
      html: p.scalar === 1 ? original : original + ' = ' + outsideHTML(p.scalar, reduced),
      note: commonNote
    },
    {
      title: 'Split the middle term',
      html: outsideHTML(p.scalar, split),
      note: 'Inside: ' + numberHTML(m) + ' + ' + signedOperand(n) + ' = ' + numberHTML(p.B) +
        ', and ' + signedOperand(m) + ' \u00d7 ' + signedOperand(n) + ' = ' + numberHTML(p.A * p.C) +
        ', the product of the leading and constant coefficients.'
    },
    {
      title: 'Group the first two and last two terms',
      html: outsideHTML(p.scalar, '(' + firstGroup + ') + (' + secondGroup + ')'),
      note: 'Keep the signs attached to their terms when forming the two groups.'
    },
    {
      title: 'Factor each group',
      html: outsideHTML(p.scalar, grouped),
      note: 'The same bracket now appears in both groups. A negative common factor may be needed in the second group.'
    },
    {
      title: 'Take out the common bracket',
      html: factorisedHTML(q),
      note: p.a === p.c && p.b === p.d
        ? 'The two remaining brackets are identical, so their product can be written as a square.'
        : 'Combine the remaining terms into the other bracket, retaining the numerical factor outside.'
    },
    {
      title: 'Check by expanding',
      html: factorisedHTML(q) + ' = ' + original,
      note: 'Expansion returns the starting expression. No equation has been solved; this equality holds for every x.'
    }
  ];
}

function question(id, values) {
  const [a, b, c, d] = values;
  return Object.freeze({ id, a, b, c, d });
}

function board(spec) {
  const positive = spec.values.map((values, i) => question(spec.id + '-positive-' + (i + 1), values));
  const paired = spec.pairs.flatMap(([index, signs], i) => {
    const base = spec.values[index];
    const changed = [base[0], base[1] * signs[0], base[2], base[3] * signs[1]];
    return [
      question(spec.id + '-paired-' + (2 * i + 1), base),
      question(spec.id + '-paired-' + (2 * i + 2), changed)
    ];
  });
  return Object.freeze({
    id: spec.id,
    title: spec.title,
    pattern: spec.pattern,
    intention: spec.intention,
    extension: spec.extension,
    positive: Object.freeze(positive),
    paired: Object.freeze(paired)
  });
}

export const BOARDS = Object.freeze([
  board({
    id: 'unit-firsts',
    title: 'Unit firsts',
    pattern: '(x + b)(x + d)',
    intention: 'Connect the sum of the signed constants with the x coefficient, and their product with the constant term.',
    extension: 'Find two different pairs of integer constants with the same sum but different products. What changes in the quadratic?',
    values: [[1, 2, 1, 3], [1, 2, 1, 5], [1, 3, 1, 4], [1, 3, 1, 7], [1, 4, 1, 5], [1, 5, 1, 6]],
    pairs: [[0, [-1, 1]], [2, [1, -1]], [4, [-1, -1]]]
  }),
  board({
    id: 'unit-lasts',
    title: 'Unit lasts',
    pattern: '(ax \u00b1 1)(cx \u00b1 1)',
    intention: 'Track how the two signs affect the middle coefficient and the constant when both constant terms have magnitude one.',
    extension: 'Choose the coefficients so the x term disappears with opposite constant signs. Explain why your choice works.',
    values: [[2, 1, 3, 1], [2, 1, 5, 1], [3, 1, 4, 1], [3, 1, 7, 1], [4, 1, 5, 1], [5, 1, 6, 1]],
    pairs: [[0, [1, -1]], [2, [-1, 1]], [4, [-1, -1]]]
  }),
  board({
    id: 'unit-diagonal',
    title: 'Unit diagonal',
    pattern: '(x + b)(cx \u00b1 1)',
    intention: 'Recognise two coefficients of magnitude one on the same diagonal, and add their signed product to the other middle product.',
    extension: 'Can the x coefficient be zero when |b| and c are both greater than one? Use the two middle products to justify your answer.',
    values: [[1, 2, 3, 1], [1, 3, 2, 1], [1, 2, 5, 1], [1, 4, 3, 1], [1, 3, 5, 1], [1, 5, 2, 1]],
    pairs: [[0, [-1, 1]], [2, [1, -1]], [4, [-1, -1]]]
  }),
  board({
    id: 'unit-factor',
    title: 'Unit factor',
    pattern: '(ax + b)(x \u00b1 1)',
    intention: 'Use the simple x-plus-or-minus-one bracket to see how the middle coefficient combines the first bracket\u2019s two coefficients.',
    extension: 'For a factor of x \u2212 1, predict a root of the graph before expanding. Explain what happens when x = 1.',
    values: [[2, 3, 1, 1], [3, 2, 1, 1], [2, 5, 1, 1], [3, 4, 1, 1], [4, 3, 1, 1], [5, 2, 1, 1]],
    pairs: [[0, [-1, 1]], [2, [1, -1]], [4, [-1, -1]]]
  }),
  board({
    id: 'common-factor',
    title: 'Common factors first',
    pattern: 'g(ax + b) \u00d7 h(cx + d)',
    intention: 'Take out each bracket\u2019s HCF, expand the smaller factors, and distribute the outside number at the end.',
    extension: 'Compare direct expansion with taking out the bracket HCFs first. Explain why both methods give the same answer.',
    values: [[2, 4, 3, 9], [2, 6, 7, 14], [4, 6, 6, 10], [6, 4, 3, 9], [4, 8, 6, 18], [6, 9, 10, 15]],
    pairs: [[0, [-1, 1]], [2, [1, -1]], [5, [-1, -1]]]
  }),
  board({
    id: 'perfect-squares',
    title: 'Perfect squares',
    pattern: '(ax + b)\u00b2 or (ax \u2212 b)\u00b2',
    intention: 'See why two equal cross-factor products combine to make the middle term in the perfect-square identity.',
    extension: 'Explain why (ax + b)\u00b2 contains 2abx. Point to the two products from different brackets that make it.',
    values: [[1, 2, 1, 2], [1, 3, 1, 3], [2, 1, 2, 1], [3, 1, 3, 1], [2, 3, 2, 3], [3, 2, 3, 2]],
    pairs: [[0, [-1, -1]], [2, [-1, -1]], [4, [-1, -1]]]
  })
]);
