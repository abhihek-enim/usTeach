# Questions

# JavaScript Core Concepts — 40 Interview Questions (Easy → Hard)

**Topics:** `var` / `let` / `const`, Data Types, Type Coercion, Functions, Arrow Functions, Execution Context, Scope Chain.

## Interview ki tarah kaise practice karein

- Har question ka jawab **bol kar** do, jaise interviewer ke saamne bol rahe ho. Sirf output likh dena kaafi nahi hota, **kyun** wo output aaya ye batana zaroori hai.
- Har question ke neeche **Follow-up** hai. Interviewer aksar pehla jawab sunne ke baad yahi poochta hai.
- Question types:
    - **[Guess the Output]**: output batao aur reason samjhao.
    - **[Find the Error]**: bug dhundho, kyun hota hai batao, aur fix likho.
    - **[Fill the Blanks]**: `___` ki jagah sahi code likho.
    - **[Explain]**: concept apne shabdon mein samjhao (example ke saath).
- Answer key nahi hai. Pehle khud socho, phir code chalakar check karo.
- Jahan likha ho "non-strict mode", wahan code normal script ki tarah chalao.

---

## Easy (Q1 – Q13)

**Q1. [Explain] `var`, `let`, `const`**

`var`, `let` aur `const` mein kya farak hai? Scope, redeclaration, reassignment aur hoisting ke basis par samjhao.

*Follow-up: "Kya `const` ka matlab hai ki object immutable hai?" Example ke saath batao.*

---

**Q2. [Guess the Output]**

```jsx
if (true) {
  var a = 1;
  let b = 2;
  const c = 3;
}

console.log(a);
console.log(typeof b);
console.log(typeof c);
```

*Follow-up: `console.log(b)` likhte to kya hota? `typeof b` error kyun nahi deta?*

---

**Q3. [Find the Error]**

```jsx
const user = { name: "Riya" };

user.name = "Sam";
console.log(user.name);

user = { name: "Alex" };
console.log(user.name);
```

*Follow-up: Kaun si line error deti hai aur kaun si nahi? Dono mein farak kya hai?*

---

**Q4. [Guess the Output]**

```jsx
console.log(
  typeof 42,
  typeof "hi",
  typeof true,
  typeof undefined,
  typeof null,
  typeof [],
  typeof function () {},
  typeof Symbol(),
  typeof 10n
);
```

*Follow-up: `typeof null` `"object"` kyun deta hai? Array ko sahi tareeke se kaise check karoge?*

---

**Q5. [Explain] `undefined` vs `null`**

`undefined` aur `null` mein kya farak hai? Dono kab milte hain? `null == undefined` aur `null === undefined` ka result kya hota hai?

*Follow-up: Function ke default parameter par dono ka kya asar padta hai?*

---

**Q6. [Guess the Output]**

```jsx
console.log("5" + 2, "5" - 2, true + true, +"", +"abc");
```

*Follow-up: `+` aur `-` operator string ke saath alag kyun behave karte hain?*

---

**Q7. [Guess the Output]**

```jsx
const values = [0, "0", "", " ", null, [], {}];

console.log(values.filter(Boolean).length);
```

*Follow-up: JavaScript mein saari falsy values kaun si hain? Ginke batao.*

---

**Q8. [Fill the Blanks]**

```jsx
// name na diya jaye to "Guest" use ho
function greet(name ___) {
  return "Hello, " + name;
}

console.log(greet("Riya")); // "Hello, Riya"
console.log(greet());       // "Hello, Guest"
```

*Follow-up: `greet(null)` kya return karega? Default `null` par kyun nahi lagta?*

---

**Q9. [Guess the Output]**

```jsx
console.log(x);
var x = 5;
console.log(x);
```

*Follow-up: Agar `var` ki jagah `let` hota to? Hoisting `var` aur `let` mein kaise alag hai?*

---

**Q10. [Find the Error]**

```jsx
const makePoint = (x, y) => { x, y };

console.log(makePoint(1, 2));
```

*Follow-up: Output kya aayega aur kyun? Fix kya hoga?*

---

**Q11. [Explain] Arrow function vs Normal function**

Arrow function aur normal function mein teen mukhya farak batao (`this`, `arguments`, constructor).

*Follow-up: Object ke method ke liye arrow function kyun nahi use karna chahiye?*

---

**Q12. [Guess the Output]**

```jsx
const x = "global";

function outer() {
  const x = "outer";

  function inner() {
    return x;
  }

  return inner();
}

console.log(outer(), x);
```

*Follow-up: Is process ko kya kehte hain? Agar `outer` ke andar `x` na hota to?*

---

**Q13. [Explain] Execution Context aur Call Stack**

Execution context kya hota hai? Ye kab banta hai? Call stack ka isse kya relation hai?

*Follow-up: Agar function bina ruke khud ko call kare to kya hota hai? Kaun sa error aata hai?*

---

## Medium (Q14 – Q27)

**Q14. [Guess the Output]**

```jsx
let x = "outer";

{
  try {
    console.log(x);
  } catch (e) {
    console.log(e.name);
  }

  let x = "inner";
  console.log(x);
}

console.log(x);
```

*Follow-up: Bahar wala `x = "outer"` block ke andar kyun nahi dikha? Temporal Dead Zone kya hai?*

---

**Q15. [Guess the Output]**

```jsx
const a = [];
for (var i = 0; i < 3; i++) {
  a.push(() => i);
}

const b = [];
for (let j = 0; j < 3; j++) {
  b.push(() => j);
}

console.log(a.map((f) => f()), b.map((f) => f()));
```

*Follow-up: `a` ke teeno functions same value kyun dete hain? `var` ke saath ye bug IIFE se kaise fix hoga?*

## Question 1 — Type Coercion & Evaluation

```
console.log([] + {});
console.log({} + []);
console.log([] == false);
console.log([] === false);
```

Explain the output of each line.

## Question 2 — Scope, Hoisting & TDZ

```
var x = 10;

function test() {
  console.log(x);
  let x = 20;
  console.log(x);
}

test();
```

What happens? Explain why.

## Question 3 — Primitive vs Reference Types

```
let a = { value: 10 };
let b = a;

a = { value: 20 };

console.log(b.value);

b.value = 30;

console.log(a.value);
console.log(b.value);
```

Predict all three outputs. Explain reassignment versus mutation.

## Question 4 — Type Coercion & Equality

```
console.log(null == 0);
console.log(null >= 0);
console.log(null > 0);
console.log(undefined == null);
```

Predict all four outputs. Why do the first three comparisons behave differently?

## Question 5 — Truthiness & Short-Circuiting

```
console.log(0 || "A");
console.log(0 && "A");
console.log(null ?? "B");
console.log("" ?? "C");
console.log("" || "C");
```

Predict all five outputs. Explain the difference between `||` and `??`.

## Question 6 — `typeof`, `NaN` & Type Conversion

```
console.log(typeof null);
console.log(typeof NaN);
console.log(NaN === NaN);
console.log(Number.isNaN("hello"));
console.log(isNaN("hello"));
```

Predict all five outputs. Why do `Number.isNaN()` and global `isNaN()` behave differently?

## Question 7 — Hoisting & Function Scope

```
var x = 1;

function demo() {
  console.log(x);

  if (true) {
    var x = 2;
    let y = 3;
  }

  console.log(x);
  console.log(typeof y);
}

demo();
console.log(x);
```

Predict all four outputs. Explain why the inner `x` shadows the outer variable and why `typeof y` does not throw.

## Question 8 — Equality, References & Mutation

```
const a = [1, 2];
const b = [1, 2];
const c = a;

console.log(a == b);
console.log(a === c);

a.push(3);

console.log(c.length);
console.log(a == c);
```

Predict all four outputs. Why can arrays with identical contents compare unequal?

## Question 9 — Type Coercion & the `+` Operator

```
console.log(1 + true);
console.log(1 + null);
console.log(1 + undefined);
console.log("5" - true);
console.log([] + []);
console.log([] + {});
```

Predict all six outputs. Explain how `+` differs from `-`.

## Question 10 — Truthiness, Default Values & Nullish Coalescing

```
function getValue(value) {
  return value || 10;
}

function getValueStrict(value) {
  return value ?? 10;
}

console.log(getValue(0));
console.log(getValueStrict(0));
console.log(getValue(""));
console.log(getValueStrict(""));
console.log(getValue(false));
console.log(getValueStrict(false));
```

Predict all six outputs. Which operator preserves `0`, `""`, and `false`?

## Question 11 — Scope, Closures & Loop Variables

```
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var:", i), 0);
}

for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("let:", j), 0);
}
```

List all six output lines in order. Explain why the `var` and `let` callbacks behave differently.

## Question 12 — Type Conversion & Equality

```
console.log([] == 0);
console.log([0] == 0);
console.log(["0"] == false);
console.log([null] == 0);
console.log([1, 2] == "1,2");
```

Predict all five outputs. Explain how JavaScript converts each array before comparing it.

---

**Q16. [Guess the Output]**

```jsx
var a = 1;

function f() {
  console.log(a);

  if (false) {
    var a = 2;
  }
}

f();
```

*Follow-up: `if (false)` ka code kabhi chalta hi nahi, phir bhi `var a` ka asar kyun hua?*

---

**Q17. [Find the Error]**

```jsx
function isObject(v) {
  return typeof v === "object";
}

console.log(isObject({}), isObject([]), isObject(null));
```

*Follow-up: Ye function sirf plain objects ke liye `true` dena chahiye. Sahi version likho.*

---

**Q18. [Guess the Output]**

```jsx
console.log(
  0.1 + 0.2 === 0.3,
  0.1 + 0.2,
  9007199254740992 === 9007199254740993,
  typeof NaN,
  Number.MAX_SAFE_INTEGER
);
```

*Follow-up: Ye floating point ki problem kyun hoti hai? Bade integers ke liye kya use karoge?*

---

**Q19. [Guess the Output]**

```jsx
console.log("3" + 4 + 5, 3 + 4 + "5", "10" - "4", "10" + -"4", [2] * [3]);
```

*Follow-up: Har expression ko step by step trace karke batao ki kab string aur kab number ban raha hai.*

---

**Q20. [Guess the Output]**

```jsx
console.log([] == ![], "" == 0, "0" == false, "" == "0");
```

*Follow-up: `==` ke rules kya hain? Isliye kaun sa operator default use karna chahiye?*

---

**Q21. [Guess the Output]**

```jsx
function f(a, b = a + 1, c = b * 2) {
  return [a, b, c];
}

console.log(f(1), f(1, undefined, 5), f(1, null));
```

*Follow-up: `f(1, null)` mein `b` `null` kyun raha? Default values kab apply hoti hain?*

---

**Q22. [Find the Error]**

```jsx
console.log(sum(2, 3));

var sum = function (a, b) {
  return a + b;
};
```

*Follow-up: Ye `ReferenceError` nahi, `TypeError` kyun deta hai? `function sum(a, b) {...}` (declaration) hota to kya hota?*

---

**Q23. [Guess the Output]** (non-strict mode)

```jsx
const obj = {
  name: "A",
  regular() {
    return this.name;
  },
  arrow: () => this === obj,
  nested() {
    return [1].map(() => this.name)[0];
  },
};

console.log(obj.regular(), obj.arrow(), obj.nested());
```

*Follow-up: `nested` mein arrow function ko `this` kahan se mila? Agar wahan normal function hota to?*

---

**Q24. [Fill the Blanks]**

```jsx
// Kitne bhi numbers lo aur unka sum return karo (arrow function use karo)
const sum = (___) => nums.reduce((acc, n) => acc + n, 0);

console.log(sum(1, 2, 3)); // 6
console.log(sum());        // 0
```

*Follow-up: Arrow function mein `arguments` kyun nahi milta? Rest parameter ka fayda kya hai?*

---

**Q25. [Guess the Output]**

```jsx
function test() {
  console.log(typeof inner, typeof val);

  var val = 1;

  function inner() {}
}

test();
```

*Follow-up: Creation phase aur execution phase ke terms mein explain karo ki ye output kyun aaya.*

---

**Q26. [Guess the Output]**

```jsx
let value = "global";

function show() {
  console.log(value);
}

function run() {
  let value = "local";
  show();
}

run();

const obj = { value: "obj", show };
obj.show();
```

*Follow-up: `show` ko `value` kahan se mila? Lexical scope aur `this` mein kya farak hai?*

---

**Q27. [Guess the Output]**

```jsx
function make() {
  let c = 0;
  return () => ++c;
}

const a = make();
const b = make();

console.log(a(), a(), b(), a());
```

*Follow-up: `a` aur `b` ka `c` alag kyun hai? Ye closure ka kaun sa behavior hai?*

---

## Hard (Q28 – Q40)

**Q28. [Guess the Output]**

```jsx
function f(a) {
  console.log(a);

  var a = 2;
  console.log(a);

  function a() {}
  console.log(a);
}

f(1);
```

*Follow-up: Parameter `a`, `var a` aur function `a` teeno ek hi naam hain. Creation phase mein kaun jeetta hai, aur execution phase mein kya badalta hai?*

---

**Q29. [Guess the Output]**

```jsx
const fns = [];

for (let i = 0; i < 3; i++) {
  fns.push(() => i);
  i++;
}

console.log(fns.map((f) => f()));
```

*Follow-up: `let` har iteration ke liye naya binding banata hai. Phir loop body mein `i++` karne se closure ki value kab tak badalti rehti hai?*

---

**Q30. [Guess the Output]**

```jsx
function f(a = b, b = 1) {
  return a;
}

try {
  f();
} catch (e) {
  console.log(e.name);
}

function g(a = 1, b = a) {
  return b;
}

console.log(g(), g(5), g(undefined, 7));
```

*Follow-up: Default parameters kis order mein evaluate hote hain? Isko TDZ se kaise jodoge?*

---

**Q31. [Guess the Output]**

```jsx
const price = {
  [Symbol.toPrimitive](hint) {
    return hint === "number" ? 42 : hint === "string" ? "forty-two" : "default";
  },
};

console.log(+price, `${price}`, price + "", price * 2, price === "default");
```

*Follow-up: Object ko primitive mein badalte waqt `"default"`, `"number"` aur `"string"` hints kab use hote hain? `valueOf` / `toString` ka order kya hai?*

---

**Q32. [Guess the Output]** (non-strict mode)

```jsx
let s = "abc";
s[0] = "X";
console.log(s);

const n = new Number(5);
console.log(typeof n, n === 5, n == 5, n + 1);
```

*Follow-up: Strings immutable kyun hain? Strict mode mein `s[0] = "X"` par kya hota? Wrapper object kab banta hai?*

---

**Q33. [Guess the Output]**

```jsx
const a = { x: 1 };
const b = a;

b.x = 2;
console.log(a.x, a === b, { x: 2 } === { x: 2 });

function change(o) {
  o = { x: 99 };
}

change(a);
console.log(a.x);
```

*Follow-up: JavaScript pass-by-value hai ya pass-by-reference? Is example se justify karo.*

---

**Q34. [Guess the Output]**

```jsx
console.log(
  0 === -0,
  Object.is(0, -0),
  [0].includes(-0),
  1 / -0,
  NaN === NaN,
  [NaN].indexOf(NaN)
);
```

*Follow-up: `includes` aur `indexOf` NaN par alag kyun behave karte hain? `Object.is` kab use karoge?*

---

**Q35. [Fill the Blanks]**

```jsx
// Private counter banao (module pattern): bahar se `count` seedha access na ho
const counter = (function () {
  let ___ = 0;

  return {
    inc() {
      return ++___;
    },
    get() {
      return ___;
    },
  };
})___;

counter.inc();
counter.inc();
console.log(counter.get());   // 2
console.log(counter.count);   // undefined
```

*Follow-up: `count` bahar se kyun nahi dikhta, phir bhi `inc` use kaise kar paata hai? Is pattern ke bina private state kaise banate the, aur aaj kaise banate hain?*

---

**Q36. [Find the Error]** (non-strict mode)

```jsx
const timer = {
  seconds: 0,
  tick() {
    this.seconds++;
    return this.seconds;
  },
};

const run = timer.tick;

console.log(timer.tick());
console.log(run());
console.log(timer.seconds);
```

*Follow-up: `run()` se `1` ke bajaye kuch aur kyun aata hai? `run()` mein `this` kya hai? Do alag tareeke se fix karo.*

---

**Q37. [Guess the Output]**

```jsx
var funcs = [];

for (var i = 0; i < 3; i++) {
  funcs.push(
    (function (n) {
      return function () {
        return n + i;
      };
    })(i)
  );
}

console.log(funcs.map((f) => f()));
```

*Follow-up: IIFE ne `n` ko to fix kar diya par `i` nahi. Kyun? Isko poori tarah sahi karne ka sabse simple tareeka kya hai?*

---

**Q38. [Guess the Output]**

```jsx
function total(x, y) {
  return helper(x) + helper(y);
}

try {
  console.log(total(2, 3));
} catch (e) {
  console.log(e.name);
}

var helper = function (n) {
  return n * 2;
};

console.log(total(2, 3));
```

*Follow-up: Pehli call fail kyun hui aur doosri kyun chali? Creation phase mein `helper` ki value kya thi? Call stack mein kaun-kaun se functions push hue, order mein batao.*

---

**Q39. [Fill the Blanks]**

```jsx
// memoize(fn): jis input ke liye result ek baar nikal gaya, dobara fn mat chalao

function memoize(fn) {
  const ___ = new Map();

  return function (n) {
    if (___.has(n)) return ___.get(n);

    const result = fn(n);
    ___.set(n, result);
    return result;
  };
}

let calls = 0;
const square = memoize((n) => {
  calls++;
  return n * n;
});

square(4);
square(4);
square(5);

console.log(calls); // 2
```

*Follow-up: Agar `new Map()` returned function ke andar hota to kya hota? Ye closure ke kis rule se related hai?*

---

**Q40. [Explain] Scope vs Execution Context**

Scope aur execution context mein kya farak hai? Kya ye same cheez hain?

Is code ko dekh kar samjhao ki function ke call hone par aur function ke define hone par alag-alag kya hota hai:

```jsx
function outer() {
  let count = 0;

  return function inner() {
    count++;
    return count;
  };
}

const counter = outer();
counter();
counter();
```

*Follow-up: `outer()` ka execution context khatam hone ke baad bhi `count` kaise zinda hai? "Scope chain" yahan kya role play karti hai?*