const tasks = [
 [
  {
   "problem": "\\dfrac{x^2-9}{x-3},\\quad x\\ne 3",
   "answer": [
    1,
    3
   ],
   "divisor": [
    1,
    -3
   ],
   "dividend": [
    1,
    0,
    -9
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $2-1=1$, so expect a linear quotient.",
      "$x^2\\div x=x$",
      "$-9\\div (-3)=3$",
      "Check the middle term  $3x-3x=0$",
      "Quotient $x+3$, with $x\\ne3$ in the fraction."
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$x-3=0\\quad\\Rightarrow\\quad x=3$  Use $3$ on the left.",
      "Write $x^2+0x-9$.",
      "Bring down $1$.",
      "Multiply $1\\times 3=3$",
      "Add $0+3=3$",
      "Multiply $3\\times 3=9$",
      "Add $-9+9=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $x+3$, with $x\\ne3$ in the fraction."
     ],
     "rows": [
      [
       "1",
       "0",
       "-9"
      ],
      [
       "",
       "3",
       "9"
      ],
      [
       "1",
       "3",
       "0"
      ]
     ],
     "root": "3",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(x^2+9x+20)\\div (x+4)",
   "answer": [
    1,
    5
   ],
   "divisor": [
    1,
    4
   ],
   "dividend": [
    1,
    9,
    20
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $2-1=1$, so expect a linear quotient.",
      "$x^2\\div x=x$",
      "$20\\div 4=5$",
      "Check the middle term  $5x+4x=9x$",
      "Quotient $x+5$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$x+4=0\\quad\\Rightarrow\\quad x=-4$  Use $-4$ on the left.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $1$.",
      "Multiply $1\\times (-4)=-4$",
      "Add $9+(-4)=5$",
      "Multiply $5\\times (-4)=-20$",
      "Add $20+(-20)=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $x+5$"
     ],
     "rows": [
      [
       "1",
       "9",
       "20"
      ],
      [
       "",
       "-4",
       "-20"
      ],
      [
       "1",
       "5",
       "0"
      ]
     ],
     "root": "-4",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(2x^2-11x-6)\\div (x-6)",
   "answer": [
    2,
    1
   ],
   "divisor": [
    1,
    -6
   ],
   "dividend": [
    2,
    -11,
    -6
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $2-1=1$, so expect a linear quotient.",
      "$2x^2\\div x=2x$",
      "$-6\\div (-6)=1$",
      "Check the middle term  $x-12x=-11x$",
      "Quotient $2x+1$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$x-6=0\\quad\\Rightarrow\\quad x=6$  Use $6$ on the left.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $2$.",
      "Multiply $2\\times 6=12$",
      "Add $-11+12=1$",
      "Multiply $1\\times 6=6$",
      "Add $-6+6=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $2x+1$"
     ],
     "rows": [
      [
       "2",
       "-11",
       "-6"
      ],
      [
       "",
       "12",
       "6"
      ],
      [
       "2",
       "1",
       "0"
      ]
     ],
     "root": "6",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(2x^2-5x-12)\\div (2x+3)",
   "answer": [
    1,
    -4
   ],
   "divisor": [
    2,
    3
   ],
   "dividend": [
    2,
    -5,
    -12
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $2-1=1$, so expect a linear quotient.",
      "$2x^2\\div (2x)=x$",
      "$-12\\div 3=-4$",
      "Check the middle term  $-8x+3x=-5x$",
      "Quotient $x-4$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$2x+3=0\\quad\\Rightarrow\\quad x=-\\frac{3}{2}$. Keep the factor $2$.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $2$.",
      "Multiply $2\\times (-\\frac{3}{2})=-3$",
      "Add $-5+(-3)=-8$",
      "Multiply $(-8)\\times (-\\frac{3}{2})=12$",
      "Add $-12+12=0$  ·  Remainder $0$",
      "$2x+3=2(x+\\frac{3}{2})$. Divide $2x-8$ by $2$.",
      "Quotient $x-4$"
     ],
     "rows": [
      [
       "2",
       "-5",
       "-12"
      ],
      [
       "",
       "-3",
       "12"
      ],
      [
       "2",
       "-8",
       "0"
      ]
     ],
     "root": "-\\frac{3}{2}",
     "variable": "x",
     "scale": 2
    }
   ]
  },
  {
   "problem": "(6x^2-13x+6)\\div (3x-2)",
   "answer": [
    2,
    -3
   ],
   "divisor": [
    3,
    -2
   ],
   "dividend": [
    6,
    -13,
    6
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $2-1=1$, so expect a linear quotient.",
      "$6x^2\\div (3x)=2x$",
      "$6\\div (-2)=-3$",
      "Check the middle term  $-9x-4x=-13x$",
      "Quotient $2x-3$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$3x-2=0\\quad\\Rightarrow\\quad x=\\frac{2}{3}$. Keep the factor $3$.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $6$.",
      "Multiply $6\\times \\frac{2}{3}=4$",
      "Add $-13+4=-9$",
      "Multiply $(-9)\\times \\frac{2}{3}=-6$",
      "Add $6+(-6)=0$  ·  Remainder $0$",
      "$3x-2=3(x-\\frac{2}{3})$. Divide $6x-9$ by $3$.",
      "Quotient $2x-3$"
     ],
     "rows": [
      [
       "6",
       "-13",
       "6"
      ],
      [
       "",
       "4",
       "-6"
      ],
      [
       "6",
       "-9",
       "0"
      ]
     ],
     "root": "\\frac{2}{3}",
     "variable": "x",
     "scale": 3
    }
   ]
  },
  {
   "problem": "(4x^2-11x-3)\\div (4x+1)",
   "answer": [
    1,
    -3
   ],
   "divisor": [
    4,
    1
   ],
   "dividend": [
    4,
    -11,
    -3
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $2-1=1$, so expect a linear quotient.",
      "$4x^2\\div (4x)=x$",
      "$-3\\div 1=-3$",
      "Check the middle term  $-12x+x=-11x$",
      "Quotient $x-3$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$4x+1=0\\quad\\Rightarrow\\quad x=-\\frac{1}{4}$. Keep the factor $4$.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $4$.",
      "Multiply $4\\times (-\\frac{1}{4})=-1$",
      "Add $-11+(-1)=-12$",
      "Multiply $(-12)\\times (-\\frac{1}{4})=3$",
      "Add $-3+3=0$  ·  Remainder $0$",
      "$4x+1=4(x+\\frac{1}{4})$. Divide $4x-12$ by $4$.",
      "Quotient $x-3$"
     ],
     "rows": [
      [
       "4",
       "-11",
       "-3"
      ],
      [
       "",
       "-1",
       "3"
      ],
      [
       "4",
       "-12",
       "0"
      ]
     ],
     "root": "-\\frac{1}{4}",
     "variable": "x",
     "scale": 4
    }
   ]
  },
  {
   "problem": "(6x^2-7x-20)\\div (2x-5)",
   "answer": [
    3,
    4
   ],
   "divisor": [
    2,
    -5
   ],
   "dividend": [
    6,
    -7,
    -20
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $2-1=1$, so expect a linear quotient.",
      "$6x^2\\div (2x)=3x$",
      "$-20\\div (-5)=4$",
      "Check the middle term  $8x-15x=-7x$",
      "Quotient $3x+4$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$2x-5=0\\quad\\Rightarrow\\quad x=\\frac{5}{2}$. Keep the factor $2$.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $6$.",
      "Multiply $6\\times \\frac{5}{2}=15$",
      "Add $-7+15=8$",
      "Multiply $8\\times \\frac{5}{2}=20$",
      "Add $-20+20=0$  ·  Remainder $0$",
      "$2x-5=2(x-\\frac{5}{2})$. Divide $6x+8$ by $2$.",
      "Quotient $3x+4$"
     ],
     "rows": [
      [
       "6",
       "-7",
       "-20"
      ],
      [
       "",
       "15",
       "20"
      ],
      [
       "6",
       "8",
       "0"
      ]
     ],
     "root": "\\frac{5}{2}",
     "variable": "x",
     "scale": 2
    }
   ]
  }
 ],
 [
  {
   "problem": "(x^3+6x^2+11x+6)\\div (x+2)",
   "answer": [
    1,
    4,
    3
   ],
   "divisor": [
    1,
    2
   ],
   "dividend": [
    1,
    6,
    11,
    6
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$6\\div 2=3$",
      "?Two coefficients known. Match $x^2$ in $(x+2)(x^2+bx+3)$.",
      "$b+2=6\\quad\\Rightarrow\\quad b=4$",
      "Check $(x+2)(x^2+4x+3)$ $=x^3+6x^2+11x+6$",
      "Quotient $x^2+4x+3$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$6\\div 2=3$",
      "?Set $x=1$ in $(x+2)(x^2+bx+3)$.",
      "$Q(1)=24\\div 3=8$",
      "$1+b+3=8\\quad\\Rightarrow\\quad b=4$",
      "Check $(x+2)(x^2+4x+3)$ $=x^3+6x^2+11x+6$",
      "Quotient $x^2+4x+3$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$x+2=0\\quad\\Rightarrow\\quad x=-2$  Use $-2$ on the left.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $1$.",
      "Multiply $1\\times (-2)=-2$",
      "Add $6+(-2)=4$",
      "Multiply $4\\times (-2)=-8$",
      "Add $11+(-8)=3$",
      "Multiply $3\\times (-2)=-6$",
      "Add $6+(-6)=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $x^2+4x+3$"
     ],
     "rows": [
      [
       "1",
       "6",
       "11",
       "6"
      ],
      [
       "",
       "-2",
       "-8",
       "-6"
      ],
      [
       "1",
       "4",
       "3",
       "0"
      ]
     ],
     "root": "-2",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(x^3+8x^2+19x+12)\\div (x+3)",
   "answer": [
    1,
    5,
    4
   ],
   "divisor": [
    1,
    3
   ],
   "dividend": [
    1,
    8,
    19,
    12
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$12\\div 3=4$",
      "?Two coefficients known. Match $x^2$ in $(x+3)(x^2+bx+4)$.",
      "$b+3=8\\quad\\Rightarrow\\quad b=5$",
      "Check $(x+3)(x^2+5x+4)$ $=x^3+8x^2+19x+12$",
      "Quotient $x^2+5x+4$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$12\\div 3=4$",
      "?Set $x=1$ in $(x+3)(x^2+bx+4)$.",
      "$Q(1)=40\\div 4=10$",
      "$1+b+4=10\\quad\\Rightarrow\\quad b=5$",
      "Check $(x+3)(x^2+5x+4)$ $=x^3+8x^2+19x+12$",
      "Quotient $x^2+5x+4$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$x+3=0\\quad\\Rightarrow\\quad x=-3$  Use $-3$ on the left.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $1$.",
      "Multiply $1\\times (-3)=-3$",
      "Add $8+(-3)=5$",
      "Multiply $5\\times (-3)=-15$",
      "Add $19+(-15)=4$",
      "Multiply $4\\times (-3)=-12$",
      "Add $12+(-12)=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $x^2+5x+4$"
     ],
     "rows": [
      [
       "1",
       "8",
       "19",
       "12"
      ],
      [
       "",
       "-3",
       "-15",
       "-12"
      ],
      [
       "1",
       "5",
       "4",
       "0"
      ]
     ],
     "root": "-3",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(x^3+x^2-13x+14)\\div (x-2)",
   "answer": [
    1,
    3,
    -7
   ],
   "divisor": [
    1,
    -2
   ],
   "dividend": [
    1,
    1,
    -13,
    14
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$14\\div (-2)=-7$",
      "?Two coefficients known. Match $x^2$ in $(x-2)(x^2+bx-7)$.",
      "$b-2=1\\quad\\Rightarrow\\quad b=3$",
      "Check $(x-2)(x^2+3x-7)$ $=x^3+x^2-13x+14$",
      "Quotient $x^2+3x-7$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$14\\div (-2)=-7$",
      "?Set $x=1$ in $(x-2)(x^2+bx-7)$.",
      "$Q(1)=3\\div (-1)=-3$",
      "$1+b-7=-3\\quad\\Rightarrow\\quad b=3$",
      "Check $(x-2)(x^2+3x-7)$ $=x^3+x^2-13x+14$",
      "Quotient $x^2+3x-7$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$x-2=0\\quad\\Rightarrow\\quad x=2$  Use $2$ on the left.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $1$.",
      "Multiply $1\\times 2=2$",
      "Add $1+2=3$",
      "Multiply $3\\times 2=6$",
      "Add $-13+6=-7$",
      "Multiply $(-7)\\times 2=-14$",
      "Add $14+(-14)=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $x^2+3x-7$"
     ],
     "rows": [
      [
       "1",
       "1",
       "-13",
       "14"
      ],
      [
       "",
       "2",
       "6",
       "-14"
      ],
      [
       "1",
       "3",
       "-7",
       "0"
      ]
     ],
     "root": "2",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(x^3-7x+36)\\div (x+4)",
   "answer": [
    1,
    -4,
    9
   ],
   "divisor": [
    1,
    4
   ],
   "dividend": [
    1,
    0,
    -7,
    36
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$36\\div 4=9$",
      "?Two coefficients known. Match $x^2$ in $(x+4)(x^2+bx+9)$.",
      "$b+4=0\\quad\\Rightarrow\\quad b=-4$",
      "Check $(x+4)(x^2-4x+9)$ $=x^3-7x+36$",
      "Quotient $x^2-4x+9$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$36\\div 4=9$",
      "?Set $x=1$ in $(x+4)(x^2+bx+9)$.",
      "$Q(1)=30\\div 5=6$",
      "$1+b+9=6\\quad\\Rightarrow\\quad b=-4$",
      "Check $(x+4)(x^2-4x+9)$ $=x^3-7x+36$",
      "Quotient $x^2-4x+9$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$x+4=0\\quad\\Rightarrow\\quad x=-4$  Use $-4$ on the left.",
      "Write $x^3+0x^2-7x+36$.",
      "Bring down $1$.",
      "Multiply $1\\times (-4)=-4$",
      "Add $0+(-4)=-4$",
      "Multiply $(-4)\\times (-4)=16$",
      "Add $-7+16=9$",
      "Multiply $9\\times (-4)=-36$",
      "Add $36+(-36)=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $x^2-4x+9$"
     ],
     "rows": [
      [
       "1",
       "0",
       "-7",
       "36"
      ],
      [
       "",
       "-4",
       "16",
       "-36"
      ],
      [
       "1",
       "-4",
       "9",
       "0"
      ]
     ],
     "root": "-4",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(2x^3-3x^2+10x-15)\\div (2x-3)",
   "answer": [
    1,
    0,
    5
   ],
   "divisor": [
    2,
    -3
   ],
   "dividend": [
    2,
    -3,
    10,
    -15
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$2x^3\\div (2x)=x^2$",
      "$-15\\div (-3)=5$",
      "?Two coefficients known. Match $x^2$ in $(2x-3)(x^2+bx+5)$.",
      "$2b-3=-3\\quad\\Rightarrow\\quad b=0$",
      "Check $(2x-3)(x^2+5)$ $=2x^3-3x^2+10x-15$",
      "Quotient $x^2+5$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$2x^3\\div (2x)=x^2$",
      "$-15\\div (-3)=5$",
      "?Set $x=1$ in $(2x-3)(x^2+bx+5)$.",
      "$Q(1)=-6\\div (-1)=6$",
      "$1+b+5=6\\quad\\Rightarrow\\quad b=0$",
      "Check $(2x-3)(x^2+5)$ $=2x^3-3x^2+10x-15$",
      "Quotient $x^2+5$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$2x-3=0\\quad\\Rightarrow\\quad x=\\frac{3}{2}$. Keep the factor $2$.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $2$.",
      "Multiply $2\\times \\frac{3}{2}=3$",
      "Add $-3+3=0$",
      "Multiply $0\\times \\frac{3}{2}=0$",
      "Add $10+0=10$",
      "Multiply $10\\times \\frac{3}{2}=15$",
      "Add $-15+15=0$  ·  Remainder $0$",
      "$2x-3=2(x-\\frac{3}{2})$. Divide $2x^2+10$ by $2$.",
      "Quotient $x^2+5$"
     ],
     "rows": [
      [
       "2",
       "-3",
       "10",
       "-15"
      ],
      [
       "",
       "3",
       "0",
       "15"
      ],
      [
       "2",
       "0",
       "10",
       "0"
      ]
     ],
     "root": "\\frac{3}{2}",
     "variable": "x",
     "scale": 2
    }
   ]
  },
  {
   "problem": "(6x^3-7x^2-9x-2)\\div (2x+1)",
   "answer": [
    3,
    -5,
    -2
   ],
   "divisor": [
    2,
    1
   ],
   "dividend": [
    6,
    -7,
    -9,
    -2
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$6x^3\\div (2x)=3x^2$",
      "$-2\\div 1=-2$",
      "?Two coefficients known. Match $x^2$ in $(2x+1)(3x^2+bx-2)$.",
      "$2b+3=-7\\quad\\Rightarrow\\quad b=-5$",
      "Check $(2x+1)(3x^2-5x-2)$ $=6x^3-7x^2-9x-2$",
      "Quotient $3x^2-5x-2$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$6x^3\\div (2x)=3x^2$",
      "$-2\\div 1=-2$",
      "?Set $x=1$ in $(2x+1)(3x^2+bx-2)$.",
      "$Q(1)=-12\\div 3=-4$",
      "$3+b-2=-4\\quad\\Rightarrow\\quad b=-5$",
      "Check $(2x+1)(3x^2-5x-2)$ $=6x^3-7x^2-9x-2$",
      "Quotient $3x^2-5x-2$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$2x+1=0\\quad\\Rightarrow\\quad x=-\\frac{1}{2}$. Keep the factor $2$.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $6$.",
      "Multiply $6\\times (-\\frac{1}{2})=-3$",
      "Add $-7+(-3)=-10$",
      "Multiply $(-10)\\times (-\\frac{1}{2})=5$",
      "Add $-9+5=-4$",
      "Multiply $(-4)\\times (-\\frac{1}{2})=2$",
      "Add $-2+2=0$  ·  Remainder $0$",
      "$2x+1=2(x+\\frac{1}{2})$. Divide $6x^2-10x-4$ by $2$.",
      "Quotient $3x^2-5x-2$"
     ],
     "rows": [
      [
       "6",
       "-7",
       "-9",
       "-2"
      ],
      [
       "",
       "-3",
       "5",
       "2"
      ],
      [
       "6",
       "-10",
       "-4",
       "0"
      ]
     ],
     "root": "-\\frac{1}{2}",
     "variable": "x",
     "scale": 2
    }
   ]
  },
  {
   "problem": "(6x^3+11x^2-22x+8)\\div (3x-2)",
   "answer": [
    2,
    5,
    -4
   ],
   "divisor": [
    3,
    -2
   ],
   "dividend": [
    6,
    11,
    -22,
    8
   ],
   "xy": false,
   "methods": [
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$6x^3\\div (3x)=2x^2$",
      "$8\\div (-2)=-4$",
      "?Two coefficients known. Match $x^2$ in $(3x-2)(2x^2+bx-4)$.",
      "$3b-4=11\\quad\\Rightarrow\\quad b=5$",
      "Check $(3x-2)(2x^2+5x-4)$ $=6x^3+11x^2-22x+8$",
      "Quotient $2x^2+5x-4$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$6x^3\\div (3x)=2x^2$",
      "$8\\div (-2)=-4$",
      "?Set $x=1$ in $(3x-2)(2x^2+bx-4)$.",
      "$Q(1)=3\\div 1=3$",
      "$2+b-4=3\\quad\\Rightarrow\\quad b=5$",
      "Check $(3x-2)(2x^2+5x-4)$ $=6x^3+11x^2-22x+8$",
      "Quotient $2x^2+5x-4$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$3x-2=0\\quad\\Rightarrow\\quad x=\\frac{2}{3}$. Keep the factor $3$.",
      "Write the coefficients in descending powers of $x$.",
      "Bring down $6$.",
      "Multiply $6\\times \\frac{2}{3}=4$",
      "Add $11+4=15$",
      "Multiply $15\\times \\frac{2}{3}=10$",
      "Add $-22+10=-12$",
      "Multiply $(-12)\\times \\frac{2}{3}=-8$",
      "Add $8+(-8)=0$  ·  Remainder $0$",
      "$3x-2=3(x-\\frac{2}{3})$. Divide $6x^2+15x-12$ by $3$.",
      "Quotient $2x^2+5x-4$"
     ],
     "rows": [
      [
       "6",
       "11",
       "-22",
       "8"
      ],
      [
       "",
       "4",
       "10",
       "-8"
      ],
      [
       "6",
       "15",
       "-12",
       "0"
      ]
     ],
     "root": "\\frac{2}{3}",
     "variable": "x",
     "scale": 3
    }
   ]
  }
 ],
 [
  {
   "problem": "(x^3-64)\\div (x-4)",
   "answer": [
    1,
    4,
    16
   ],
   "divisor": [
    1,
    -4
   ],
   "dividend": [
    1,
    0,
    0,
    -64
   ],
   "xy": false,
   "methods": [
    {
     "kind": "cubes",
     "name": "Difference of cubes",
     "steps": [
      "?Which two quantities have been cubed?",
      "$x^3-64=(x)^3-(4)^3$",
      "$a^3-b^3=(a-b)(a^2+ab+b^2)$",
      "Here $a=x,\\quad b=4,\\quad ab=(x)(4)=4x$",
      "$(x-4)\\big[(x)^2+(x)(4)+(4)^2\\big]$",
      "Quotient $x^2+4x+16$"
     ],
     "rows": null
    },
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$-64\\div (-4)=16$",
      "?Two coefficients known. Match $x^2$ in $(x-4)(x^2+bx+16)$.",
      "$b-4=0\\quad\\Rightarrow\\quad b=4$",
      "Check $(x-4)(x^2+4x+16)$ $=x^3-64$",
      "Quotient $x^2+4x+16$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$-64\\div (-4)=16$",
      "?Set $x=1$ in $(x-4)(x^2+bx+16)$.",
      "$Q(1)=-63\\div (-3)=21$",
      "$1+b+16=21\\quad\\Rightarrow\\quad b=4$",
      "Check $(x-4)(x^2+4x+16)$ $=x^3-64$",
      "Quotient $x^2+4x+16$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$x-4=0\\quad\\Rightarrow\\quad x=4$  Use $4$ on the left.",
      "Write $x^3+0x^2+0x-64$.",
      "Bring down $1$.",
      "Multiply $1\\times 4=4$",
      "Add $0+4=4$",
      "Multiply $4\\times 4=16$",
      "Add $0+16=16$",
      "Multiply $16\\times 4=64$",
      "Add $-64+64=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $x^2+4x+16$"
     ],
     "rows": [
      [
       "1",
       "0",
       "0",
       "-64"
      ],
      [
       "",
       "4",
       "16",
       "64"
      ],
      [
       "1",
       "4",
       "16",
       "0"
      ]
     ],
     "root": "4",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(x^3-125)\\div (x-5)",
   "answer": [
    1,
    5,
    25
   ],
   "divisor": [
    1,
    -5
   ],
   "dividend": [
    1,
    0,
    0,
    -125
   ],
   "xy": false,
   "methods": [
    {
     "kind": "cubes",
     "name": "Difference of cubes",
     "steps": [
      "?Which two quantities have been cubed?",
      "$x^3-125=(x)^3-(5)^3$",
      "$a^3-b^3=(a-b)(a^2+ab+b^2)$",
      "Here $a=x,\\quad b=5,\\quad ab=(x)(5)=5x$",
      "$(x-5)\\big[(x)^2+(x)(5)+(5)^2\\big]$",
      "Quotient $x^2+5x+25$"
     ],
     "rows": null
    },
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$-125\\div (-5)=25$",
      "?Two coefficients known. Match $x^2$ in $(x-5)(x^2+bx+25)$.",
      "$b-5=0\\quad\\Rightarrow\\quad b=5$",
      "Check $(x-5)(x^2+5x+25)$ $=x^3-125$",
      "Quotient $x^2+5x+25$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$x^3\\div x=x^2$",
      "$-125\\div (-5)=25$",
      "?Set $x=1$ in $(x-5)(x^2+bx+25)$.",
      "$Q(1)=-124\\div (-4)=31$",
      "$1+b+25=31\\quad\\Rightarrow\\quad b=5$",
      "Check $(x-5)(x^2+5x+25)$ $=x^3-125$",
      "Quotient $x^2+5x+25$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$x-5=0\\quad\\Rightarrow\\quad x=5$  Use $5$ on the left.",
      "Write $x^3+0x^2+0x-125$.",
      "Bring down $1$.",
      "Multiply $1\\times 5=5$",
      "Add $0+5=5$",
      "Multiply $5\\times 5=25$",
      "Add $0+25=25$",
      "Multiply $25\\times 5=125$",
      "Add $-125+125=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $x^2+5x+25$"
     ],
     "rows": [
      [
       "1",
       "0",
       "0",
       "-125"
      ],
      [
       "",
       "5",
       "25",
       "125"
      ],
      [
       "1",
       "5",
       "25",
       "0"
      ]
     ],
     "root": "5",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(8x^3-1)\\div (2x-1)",
   "answer": [
    4,
    2,
    1
   ],
   "divisor": [
    2,
    -1
   ],
   "dividend": [
    8,
    0,
    0,
    -1
   ],
   "xy": false,
   "methods": [
    {
     "kind": "cubes",
     "name": "Difference of cubes",
     "steps": [
      "?Which two quantities have been cubed?",
      "$8x^3-1=(2x)^3-(1)^3$",
      "$a^3-b^3=(a-b)(a^2+ab+b^2)$",
      "Here $a=2x,\\quad b=1,\\quad ab=(2x)(1)=2x$",
      "$(2x-1)\\big[(2x)^2+(2x)(1)+(1)^2\\big]$",
      "Quotient $4x^2+2x+1$"
     ],
     "rows": null
    },
    {
     "name": "Divide the ends",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$8x^3\\div (2x)=4x^2$",
      "$-1\\div (-1)=1$",
      "?Two coefficients known. Match $x^2$ in $(2x-1)(4x^2+bx+1)$.",
      "$2b-4=0\\quad\\Rightarrow\\quad b=2$",
      "Check $(2x-1)(4x^2+2x+1)$ $=8x^3-1$",
      "Quotient $4x^2+2x+1$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Substitution",
     "steps": [
      "?No remainder. $3-1=2$, so expect a quadratic quotient.",
      "$8x^3\\div (2x)=4x^2$",
      "$-1\\div (-1)=1$",
      "?Set $x=1$ in $(2x-1)(4x^2+bx+1)$.",
      "$Q(1)=7\\div 1=7$",
      "$4+b+1=7\\quad\\Rightarrow\\quad b=2$",
      "Check $(2x-1)(4x^2+2x+1)$ $=8x^3-1$",
      "Quotient $4x^2+2x+1$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": false
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?$2x-1=0\\quad\\Rightarrow\\quad x=\\frac{1}{2}$. Keep the factor $2$.",
      "Write $8x^3+0x^2+0x-1$.",
      "Bring down $8$.",
      "Multiply $8\\times \\frac{1}{2}=4$",
      "Add $0+4=4$",
      "Multiply $4\\times \\frac{1}{2}=2$",
      "Add $0+2=2$",
      "Multiply $2\\times \\frac{1}{2}=1$",
      "Add $-1+1=0$  ·  Remainder $0$",
      "$2x-1=2(x-\\frac{1}{2})$. Divide $8x^2+4x+2$ by $2$.",
      "Quotient $4x^2+2x+1$"
     ],
     "rows": [
      [
       "8",
       "0",
       "0",
       "-1"
      ],
      [
       "",
       "4",
       "2",
       "1"
      ],
      [
       "8",
       "4",
       "2",
       "0"
      ]
     ],
     "root": "\\frac{1}{2}",
     "variable": "x",
     "scale": 2
    },
    {
     "name": "Synthetic with u",
     "kind": "synth",
     "steps": [
      "?Let $u=2x$. $u-1=0\\quad\\Rightarrow\\quad u=1$",
      "Write $u^3+0u^2+0u-1$.",
      "Bring down $1$.",
      "Multiply $1\\times 1=1$",
      "Add $0+1=1$",
      "Multiply $1\\times 1=1$",
      "Add $0+1=1$",
      "Multiply $1\\times 1=1$",
      "Add $-1+1=0$  ·  Remainder $0$",
      "$u^2+u+1$ with $u=2x$.",
      "Quotient $4x^2+2x+1$"
     ],
     "rows": [
      [
       "1",
       "0",
       "0",
       "-1"
      ],
      [
       "",
       "1",
       "1",
       "1"
      ],
      [
       "1",
       "1",
       "1",
       "0"
      ]
     ],
     "root": "1",
     "variable": "u",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(27x^3-8y^3)\\div (3x-2y)",
   "answer": [
    9,
    6,
    4
   ],
   "divisor": [
    3,
    -2
   ],
   "dividend": [
    27,
    0,
    0,
    -8
   ],
   "xy": true,
   "methods": [
    {
     "kind": "cubes",
     "name": "Difference of cubes",
     "steps": [
      "?Which two quantities have been cubed?",
      "$27x^3-8y^3=(3x)^3-(2y)^3$",
      "$a^3-b^3=(a-b)(a^2+ab+b^2)$",
      "Here $a=3x,\\quad b=2y,\\quad ab=(3x)(2y)=6xy$",
      "$(3x-2y)\\big[(3x)^2+(3x)(2y)+(2y)^2\\big]$",
      "Quotient $9x^2+6xy+4y^2$"
     ],
     "rows": null
    },
    {
     "name": "Divide the ends",
     "steps": [
      "?Compare powers of $x$. The quotient has degree $3-1=2$ in $x$.",
      "$27x^3\\div (3x)=9x^2$",
      "$-8y^3\\div (-2y)=4y^2$",
      "?Two coefficients known. Match $x^2y$ in $(3x-2y)(9x^2+bxy+4y^2)$.",
      "$3b-18=0\\quad\\Rightarrow\\quad b=6$",
      "Check $(3x-2y)(9x^2+6xy+4y^2)$ $=27x^3-8y^3$",
      "Quotient $9x^2+6xy+4y^2$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": true
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?Treat $y$ as constant. $3x-2y=0\\quad\\Rightarrow\\quad x=\\frac{2y}{3}$",
      "Write $27x^3+0x^2+0x-8y^3$.",
      "Bring down $27$.",
      "Multiply $27\\times \\frac{2y}{3}=18y$",
      "Add $0+18y=18y$",
      "Multiply $18y\\times \\frac{2y}{3}=12y^2$",
      "Add $0+12y^2=12y^2$",
      "Multiply $12y^2\\times \\frac{2y}{3}=8y^3$",
      "Add $-8y^3+8y^3=0$  ·  Remainder $0$",
      "$3x-2y=3(x-\\frac{2y}{3})$. Divide $27x^2+18xy+12y^2$ by $3$.",
      "Quotient $9x^2+6xy+4y^2$"
     ],
     "rows": [
      [
       "27",
       "0",
       "0",
       "-8y^3"
      ],
      [
       "",
       "18y",
       "12y^2",
       "8y^3"
      ],
      [
       "27",
       "18y",
       "12y^2",
       "0"
      ]
     ],
     "root": "\\frac{2y}{3}",
     "variable": "x",
     "scale": 3
    },
    {
     "name": "Synthetic with u",
     "kind": "synth",
     "steps": [
      "?Let $u=3x$. $u-2y=0\\quad\\Rightarrow\\quad u=2y$",
      "Write $u^3+0u^2+0u-8y^3$.",
      "Bring down $1$.",
      "Multiply $1\\times 2y=2y$",
      "Add $0+2y=2y$",
      "Multiply $2y\\times 2y=4y^2$",
      "Add $0+4y^2=4y^2$",
      "Multiply $4y^2\\times 2y=8y^3$",
      "Add $-8y^3+8y^3=0$  ·  Remainder $0$",
      "$u^2+2uy+4y^2$ with $u=3x$.",
      "Quotient $9x^2+6xy+4y^2$"
     ],
     "rows": [
      [
       "1",
       "0",
       "0",
       "-8y^3"
      ],
      [
       "",
       "2y",
       "4y^2",
       "8y^3"
      ],
      [
       "1",
       "2y",
       "4y^2",
       "0"
      ]
     ],
     "root": "2y",
     "variable": "u",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(x^3-27y^3)\\div (x-3y)",
   "answer": [
    1,
    3,
    9
   ],
   "divisor": [
    1,
    -3
   ],
   "dividend": [
    1,
    0,
    0,
    -27
   ],
   "xy": true,
   "methods": [
    {
     "kind": "cubes",
     "name": "Difference of cubes",
     "steps": [
      "?Which two quantities have been cubed?",
      "$x^3-27y^3=(x)^3-(3y)^3$",
      "$a^3-b^3=(a-b)(a^2+ab+b^2)$",
      "Here $a=x,\\quad b=3y,\\quad ab=(x)(3y)=3xy$",
      "$(x-3y)\\big[(x)^2+(x)(3y)+(3y)^2\\big]$",
      "Quotient $x^2+3xy+9y^2$"
     ],
     "rows": null
    },
    {
     "name": "Divide the ends",
     "steps": [
      "?Compare powers of $x$. The quotient has degree $3-1=2$ in $x$.",
      "$x^3\\div x=x^2$",
      "$-27y^3\\div (-3y)=9y^2$",
      "?Two coefficients known. Match $x^2y$ in $(x-3y)(x^2+bxy+9y^2)$.",
      "$b-3=0\\quad\\Rightarrow\\quad b=3$",
      "Check $(x-3y)(x^2+3xy+9y^2)$ $=x^3-27y^3$",
      "Quotient $x^2+3xy+9y^2$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": true
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?Treat $y$ as constant. $x-3y=0\\quad\\Rightarrow\\quad x=3y$",
      "Write $x^3+0x^2+0x-27y^3$.",
      "Bring down $1$.",
      "Multiply $1\\times 3y=3y$",
      "Add $0+3y=3y$",
      "Multiply $3y\\times 3y=9y^2$",
      "Add $0+9y^2=9y^2$",
      "Multiply $9y^2\\times 3y=27y^3$",
      "Add $-27y^3+27y^3=0$  ·  Remainder $0$",
      "Read the quotient coefficients up to the remainder.",
      "Quotient $x^2+3xy+9y^2$"
     ],
     "rows": [
      [
       "1",
       "0",
       "0",
       "-27y^3"
      ],
      [
       "",
       "3y",
       "9y^2",
       "27y^3"
      ],
      [
       "1",
       "3y",
       "9y^2",
       "0"
      ]
     ],
     "root": "3y",
     "variable": "x",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(8x^3-125y^3)\\div (2x-5y)",
   "answer": [
    4,
    10,
    25
   ],
   "divisor": [
    2,
    -5
   ],
   "dividend": [
    8,
    0,
    0,
    -125
   ],
   "xy": true,
   "methods": [
    {
     "kind": "cubes",
     "name": "Difference of cubes",
     "steps": [
      "?Which two quantities have been cubed?",
      "$8x^3-125y^3=(2x)^3-(5y)^3$",
      "$a^3-b^3=(a-b)(a^2+ab+b^2)$",
      "Here $a=2x,\\quad b=5y,\\quad ab=(2x)(5y)=10xy$",
      "$(2x-5y)\\big[(2x)^2+(2x)(5y)+(5y)^2\\big]$",
      "Quotient $4x^2+10xy+25y^2$"
     ],
     "rows": null
    },
    {
     "name": "Divide the ends",
     "steps": [
      "?Compare powers of $x$. The quotient has degree $3-1=2$ in $x$.",
      "$8x^3\\div (2x)=4x^2$",
      "$-125y^3\\div (-5y)=25y^2$",
      "?Two coefficients known. Match $x^2y$ in $(2x-5y)(4x^2+bxy+25y^2)$.",
      "$2b-20=0\\quad\\Rightarrow\\quad b=10$",
      "Check $(2x-5y)(4x^2+10xy+25y^2)$ $=8x^3-125y^3$",
      "Quotient $4x^2+10xy+25y^2$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": true
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?Treat $y$ as constant. $2x-5y=0\\quad\\Rightarrow\\quad x=\\frac{5y}{2}$",
      "Write $8x^3+0x^2+0x-125y^3$.",
      "Bring down $8$.",
      "Multiply $8\\times \\frac{5y}{2}=20y$",
      "Add $0+20y=20y$",
      "Multiply $20y\\times \\frac{5y}{2}=50y^2$",
      "Add $0+50y^2=50y^2$",
      "Multiply $50y^2\\times \\frac{5y}{2}=125y^3$",
      "Add $-125y^3+125y^3=0$  ·  Remainder $0$",
      "$2x-5y=2(x-\\frac{5y}{2})$. Divide $8x^2+20xy+50y^2$ by $2$.",
      "Quotient $4x^2+10xy+25y^2$"
     ],
     "rows": [
      [
       "8",
       "0",
       "0",
       "-125y^3"
      ],
      [
       "",
       "20y",
       "50y^2",
       "125y^3"
      ],
      [
       "8",
       "20y",
       "50y^2",
       "0"
      ]
     ],
     "root": "\\frac{5y}{2}",
     "variable": "x",
     "scale": 2
    },
    {
     "name": "Synthetic with u",
     "kind": "synth",
     "steps": [
      "?Let $u=2x$. $u-5y=0\\quad\\Rightarrow\\quad u=5y$",
      "Write $u^3+0u^2+0u-125y^3$.",
      "Bring down $1$.",
      "Multiply $1\\times 5y=5y$",
      "Add $0+5y=5y$",
      "Multiply $5y\\times 5y=25y^2$",
      "Add $0+25y^2=25y^2$",
      "Multiply $25y^2\\times 5y=125y^3$",
      "Add $-125y^3+125y^3=0$  ·  Remainder $0$",
      "$u^2+5uy+25y^2$ with $u=2x$.",
      "Quotient $4x^2+10xy+25y^2$"
     ],
     "rows": [
      [
       "1",
       "0",
       "0",
       "-125y^3"
      ],
      [
       "",
       "5y",
       "25y^2",
       "125y^3"
      ],
      [
       "1",
       "5y",
       "25y^2",
       "0"
      ]
     ],
     "root": "5y",
     "variable": "u",
     "scale": 1
    }
   ]
  },
  {
   "problem": "(64x^3-27y^3)\\div (4x-3y)",
   "answer": [
    16,
    12,
    9
   ],
   "divisor": [
    4,
    -3
   ],
   "dividend": [
    64,
    0,
    0,
    -27
   ],
   "xy": true,
   "methods": [
    {
     "kind": "cubes",
     "name": "Difference of cubes",
     "steps": [
      "?Which two quantities have been cubed?",
      "$64x^3-27y^3=(4x)^3-(3y)^3$",
      "$a^3-b^3=(a-b)(a^2+ab+b^2)$",
      "Here $a=4x,\\quad b=3y,\\quad ab=(4x)(3y)=12xy$",
      "$(4x-3y)\\big[(4x)^2+(4x)(3y)+(3y)^2\\big]$",
      "Quotient $16x^2+12xy+9y^2$"
     ],
     "rows": null
    },
    {
     "name": "Divide the ends",
     "steps": [
      "?Compare powers of $x$. The quotient has degree $3-1=2$ in $x$.",
      "$64x^3\\div (4x)=16x^2$",
      "$-27y^3\\div (-3y)=9y^2$",
      "?Two coefficients known. Match $x^2y$ in $(4x-3y)(16x^2+bxy+9y^2)$.",
      "$4b-48=0\\quad\\Rightarrow\\quad b=12$",
      "Check $(4x-3y)(16x^2+12xy+9y^2)$ $=64x^3-27y^3$",
      "Quotient $16x^2+12xy+9y^2$"
     ],
     "kind": "ends",
     "rows": null,
     "xy": true
    },
    {
     "name": "Synthetic division",
     "kind": "synth",
     "steps": [
      "?Treat $y$ as constant. $4x-3y=0\\quad\\Rightarrow\\quad x=\\frac{3y}{4}$",
      "Write $64x^3+0x^2+0x-27y^3$.",
      "Bring down $64$.",
      "Multiply $64\\times \\frac{3y}{4}=48y$",
      "Add $0+48y=48y$",
      "Multiply $48y\\times \\frac{3y}{4}=36y^2$",
      "Add $0+36y^2=36y^2$",
      "Multiply $36y^2\\times \\frac{3y}{4}=27y^3$",
      "Add $-27y^3+27y^3=0$  ·  Remainder $0$",
      "$4x-3y=4(x-\\frac{3y}{4})$. Divide $64x^2+48xy+36y^2$ by $4$.",
      "Quotient $16x^2+12xy+9y^2$"
     ],
     "rows": [
      [
       "64",
       "0",
       "0",
       "-27y^3"
      ],
      [
       "",
       "48y",
       "36y^2",
       "27y^3"
      ],
      [
       "64",
       "48y",
       "36y^2",
       "0"
      ]
     ],
     "root": "\\frac{3y}{4}",
     "variable": "x",
     "scale": 4
    },
    {
     "name": "Synthetic with u",
     "kind": "synth",
     "steps": [
      "?Let $u=4x$. $u-3y=0\\quad\\Rightarrow\\quad u=3y$",
      "Write $u^3+0u^2+0u-27y^3$.",
      "Bring down $1$.",
      "Multiply $1\\times 3y=3y$",
      "Add $0+3y=3y$",
      "Multiply $3y\\times 3y=9y^2$",
      "Add $0+9y^2=9y^2$",
      "Multiply $9y^2\\times 3y=27y^3$",
      "Add $-27y^3+27y^3=0$  ·  Remainder $0$",
      "$u^2+3uy+9y^2$ with $u=4x$.",
      "Quotient $16x^2+12xy+9y^2$"
     ],
     "rows": [
      [
       "1",
       "0",
       "0",
       "-27y^3"
      ],
      [
       "",
       "3y",
       "9y^2",
       "27y^3"
      ],
      [
       "1",
       "3y",
       "9y^2",
       "0"
      ]
     ],
     "root": "3y",
     "variable": "u",
     "scale": 1
    }
   ]
  }
 ]
];
