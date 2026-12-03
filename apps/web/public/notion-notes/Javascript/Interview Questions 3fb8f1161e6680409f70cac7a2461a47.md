# Interview Questions:

# JavaScript Interview Questions with Model Answers

**Coverage:** Variables and Scope, Data Types and References, Type Coercion and Equality, Functions, Execution Context and Closures, `this` / `call` / `apply` / `bind`, Recursion, Objects and Arrays, Async JavaScript.

## How to use this file

- Each answer is written the way you would **say it in an interview**: start with the short answer, then add detail or a small example.
- Do not memorize the wording. Learn the structure: one-line definition, how it works, a tiny example, and the common trap.
- Questions marked **(Trap)** are the ones interviewers use to check whether you really understand the concept.
- All code examples were run and checked in Node.js.

## Contents

1. [Variables and Scope](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#1-variables-and-scope) (Q1–Q8)
2. [Data Types, References and Copying](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#2-data-types-references-and-copying) (Q9–Q17)
3. [Type Coercion and Equality](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#3-type-coercion-and-equality) (Q18–Q24)
4. [Functions](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#4-functions) (Q25–Q31)
5. [Execution Context, Scope and Closures](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#5-execution-context-scope-and-closures) (Q32–Q38)
6. [`this`, `call`, `apply`, `bind`](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#6-this-call-apply-bind) (Q39–Q44)
7. [Recursion](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#7-recursion) (Q45–Q47)
8. [Objects and Arrays](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#8-objects-and-arrays) (Q48–Q55)
9. [Async JavaScript](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#9-async-javascript) (Q56–Q64)

---

## 1. Variables and Scope

### Q1. What is the difference between `var`, `let` and `const`?

**Answer:**

- `var` is function-scoped. It can be redeclared and reassigned. It is hoisted and initialized with `undefined`.
- `let` is block-scoped. It can be reassigned but not redeclared in the same scope. It is hoisted but stays in the Temporal Dead Zone until its declaration line runs.
- `const` is block-scoped like `let`, must be initialized when declared, and cannot be reassigned.
- In practice: use `const` by default, `let` when the value must change, and avoid `var`.

```jsx
if (true) {
  var a = 1;
  let b = 2;
}
console.log(a);        // 1
console.log(typeof b); // "undefined" (b does not exist outside the block)
```

---

### Q2. What is hoisting?

**Answer:** Hoisting is the behavior where declarations are registered before any code runs. Technically, during the creation phase of an execution context, the engine scans the code and sets up memory for variables and functions. The code is not physically moved.

- `var`: hoisted and initialized to `undefined`, so reading it early gives `undefined`.
- `let` / `const`: hoisted but not initialized, so reading them early throws a `ReferenceError` (Temporal Dead Zone).
- Function declarations: fully hoisted, so you can call them before they are defined.
- Function expressions: only the variable is hoisted, not the function.

```jsx
console.log(sayHi()); // "hi"  (declaration, fully hoisted)
function sayHi() { return "hi"; }

console.log(typeof f1); // "undefined"
f1();                   // TypeError: f1 is not a function
var f1 = function () {};
```

---

### Q3. What is the Temporal Dead Zone (TDZ)? **(Trap)**

**Answer:** The TDZ is the time between entering a scope and the line where a `let` or `const` variable is declared. During this time the variable exists but is uninitialized, and any access throws a `ReferenceError`.

An important detail: even `typeof` throws inside the TDZ, while `typeof` on a variable that was never declared safely returns `"undefined"`.

```jsx
console.log(typeof neverDeclared); // "undefined"

console.log(typeof tdz);           // ReferenceError: Cannot access 'tdz' before initialization
let tdz = 1;
```

TDZ also affects default parameters: `function f(a = b, b) {}` throws when `b` is read before it is initialized.

---

### Q4. Does `const` make an object immutable? How do you make one immutable?

**Answer:** No. `const` only prevents **reassigning the variable**. The object it points to can still be changed.

```jsx
const user = { name: "niru" };
user.name = "abhi";  // allowed
// user = {};        // TypeError: Assignment to constant variable
```

`Object.freeze()` stops changes to the object, but it is **shallow**: nested objects can still be changed. For deep immutability you need a recursive freeze or an immutable-data approach (copy on every update).

```jsx
const cfg = Object.freeze({ a: 1, inner: { x: 1 } });
cfg.a = 2;        // ignored (throws in strict mode)
cfg.inner.x = 2;  // works, because freeze is shallow
```

---

### Q5. Explain global, function and block scope. What is shadowing?

**Answer:**

- **Global scope:** variables declared outside any function or block.
- **Function scope:** variables declared inside a function are visible only in that function (`var`, `let`, `const` all respect this).
- **Block scope:** `let` and `const` inside `{ }` are visible only in that block. `var` ignores blocks.
- **Shadowing:** an inner variable with the same name hides the outer one inside its scope. The outer variable is not changed.

```jsx
const x = "outer";
function f() {
  const x = "inner"; // shadows the outer x
  return x;
}
console.log(f(), x); // "inner" "outer"
```

---

### Q6. Why does a `var` loop with closures print the same value, and how do you fix it? **(Trap)**

**Answer:** `var` is function-scoped, so the whole loop shares **one** `i`. Every closure created in the loop points to that same variable. By the time the closures run, the loop has finished and `i` is the final value.

`let` in a `for` loop creates a **new binding per iteration**, so each closure gets its own `i`.

```jsx
var a = [];
for (var i = 0; i < 3; i++) a.push(() => i);

let b = [];
for (let j = 0; j < 3; j++) b.push(() => j);

console.log(a.map((f) => f())); // [3, 3, 3]
console.log(b.map((f) => f())); // [0, 1, 2]
```

Older fix: wrap the body in an IIFE and pass `i` as an argument.

---

### Q7. What is an IIFE and why is it used?

**Answer:** An Immediately Invoked Function Expression is a function that is defined and run in the same step. It creates a private scope, so variables inside do not leak into the outer scope. Before `let`, `const` and modules existed, it was the standard way to avoid polluting the global scope and to create closures in loops.

```jsx
(function () {
  var secret = 42;
  console.log(secret); // 42
})();
console.log(typeof secret); // "undefined"
```

---

### Q8. What happens if you assign to a variable that was never declared?

**Answer:** In normal (sloppy) mode, JavaScript silently creates a **global variable**. This is called an accidental global and is a common source of bugs. In strict mode (and inside ES modules and classes), it throws a `ReferenceError`. This is one of the reasons to use strict mode and linters.

```jsx
"use strict";
count = 5; // ReferenceError: count is not defined
```

---

## 2. Data Types, References and Copying

### Q9. What are the data types in JavaScript? What is the difference between primitive and reference types?

**Answer:** There are seven primitive types: `string`, `number`, `boolean`, `undefined`, `null`, `symbol` and `bigint`. Everything else is an `object` (arrays, functions, dates, maps and so on).

- **Primitives** are immutable and are copied **by value**. Comparing them compares the actual values.
- **Objects** are stored by **reference**. A variable holds a reference to the object, so copying the variable copies the reference. `===` compares identity, not contents.

```jsx
let a = 1, b = a;
b = 2;
console.log(a, b); // 1 2

const o1 = { x: 1 }, o2 = o1;
o2.x = 2;
console.log(o1.x); // 2 (same object)
```

---

### Q10. What is the difference between `undefined` and `null`?

**Answer:** `undefined` means "no value has been assigned": it is what JavaScript gives you for uninitialized variables, missing properties, missing arguments and functions that return nothing. `null` means "intentionally empty": a value a developer sets on purpose.

`null == undefined` is `true`, but `null === undefined` is `false`. They also behave differently with default values: a default parameter applies for `undefined` but not for `null`.

---

### Q11. Why does `typeof null` return `"object"`? **(Trap)**

**Answer:** It is a historical bug from the first version of JavaScript, where values were tagged by type and `null` happened to get the same tag as objects. It cannot be fixed without breaking existing websites, so it stays. To check for a real object, test `value !== null && typeof value === "object"`. To check for arrays, use `Array.isArray()`.

```jsx
console.log(typeof null);       // "object"
console.log(typeof []);         // "object"
console.log(Array.isArray([])); // true
```

---

### Q12. Is JavaScript pass-by-value or pass-by-reference? **(Trap)**

**Answer:** JavaScript is always **pass-by-value**. For objects, the value that gets copied is the **reference**. So a function can mutate the original object through its parameter, but reassigning the parameter does not affect the caller's variable.

```jsx
function change(o) {
  o.x = 99;      // mutates the shared object
  o = { x: 0 };  // only changes the local parameter
}

const obj = { x: 1 };
change(obj);
console.log(obj.x); // 99
```

---

### Q13. Why is `NaN !== NaN`? How do you check for `NaN`?

**Answer:** By the IEEE 754 standard, `NaN` is not equal to anything, including itself. `typeof NaN` is `"number"`. To check for it, use `Number.isNaN(value)`, which does not coerce. The global `isNaN()` first converts the value to a number, so `isNaN("abc")` returns `true`, which is misleading. `Object.is(NaN, NaN)` also returns `true`.

```jsx
console.log(NaN === NaN);          // false
console.log(Number.isNaN("abc"));  // false (it is a string, not NaN)
console.log(isNaN("abc"));         // true (coerced to NaN first)
console.log(Object.is(NaN, NaN));  // true
```

---

### Q14. Why is `0.1 + 0.2 !== 0.3`? How do you deal with it?

**Answer:** JavaScript numbers are 64-bit floating point (IEEE 754). Some decimal fractions, like 0.1, cannot be represented exactly in binary, so small rounding errors appear. For comparisons, check that the difference is smaller than a tiny tolerance (`Number.EPSILON`). For money, work in the smallest unit (paise or cents) as integers. For integers beyond `Number.MAX_SAFE_INTEGER` (2^53 − 1), use `BigInt`.

```jsx
console.log(0.1 + 0.2);                                  // 0.30000000000000004
console.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON); // true
```

---

### Q15. What is the difference between a shallow copy and a deep copy? How do you make each?

**Answer:** A **shallow copy** duplicates only the top level. Nested objects are still shared with the original. A **deep copy** duplicates the whole structure, so nothing is shared.

- Shallow: spread (`{ ...obj }`, `[...arr]`), `Object.assign`, `slice`.
- Deep: `structuredClone()` (built in), or a library like Lodash `cloneDeep`.
- `JSON.parse(JSON.stringify(x))` also works for plain data, but it drops `undefined` and functions, turns `NaN` into `null`, converts `Date` to a string, and fails on `BigInt` and circular references.
- `structuredClone` handles `Date`, `Map`, `Set` and circular references, but throws on functions and loses class prototypes.

```jsx
const o = { name: "niru", address: { city: "Noida" } };
const c = { ...o };
c.name = "abhi";
c.address.city = "Delhi";
console.log(o.name, o.address.city); // "niru" "Delhi" (nested object is shared)
```

---

### Q16. What is mutation, and why does immutability matter?

**Answer:** Mutation means changing an existing object or array in place (`obj.x = 1`, `arr.push(2)`). Immutability means never changing existing data and instead creating a new copy with the change.

It matters because shared references make mutation risky: one part of the code can silently change data used elsewhere. Immutable updates make code more predictable and easier to debug, and they make change detection cheap: React can tell that state changed just by comparing references (`Object.is`), instead of comparing deep contents.

```jsx
const state = { user: { name: "niru" }, tags: ["x"] };
const next = { ...state, user: { ...state.user, name: "abhi" } };
console.log(state.user.name, next.user.name); // "niru" "abhi"
console.log(state.tags === next.tags);        // true (unchanged parts are safely shared)
```

---

### Q17. What is the difference between `const`, `Object.freeze` and `Object.seal`?

**Answer:**

- `const`: locks the **variable binding**. The object can still change.
- `Object.seal(obj)`: you can modify existing properties, but cannot add or delete properties.
- `Object.freeze(obj)`: no adding, deleting or modifying properties. It is shallow.

In strict mode, a blocked change throws a `TypeError`. In sloppy mode it fails silently. Frozen arrays throw on methods like `push()` in both modes.

---

## 3. Type Coercion and Equality

### Q18. What is type coercion? What is the difference between implicit and explicit coercion?

**Answer:** Type coercion is the conversion of a value from one type to another. **Explicit** coercion is done on purpose, using `Number("5")`, `String(5)` or `Boolean(x)`. **Implicit** coercion happens automatically when an operator or comparison needs a different type, for example `"5" * 2` or `if (value)`.

The coercion rules are fixed and predictable. Bugs come from not knowing them. The three target types are string, number and boolean.

---

### Q19. What is the difference between `==` and `===`? **(Trap)**

**Answer:** `===` (strict equality) compares value and type with no coercion. `==` (loose equality) converts the operands to a common type before comparing, using a complicated set of rules. I use `===` by default. The one common accepted use of `==` is `value == null`, which checks for both `null` and `undefined`.

```jsx
console.log(1 == "1");   // true
console.log(1 === "1");  // false
console.log(0 == "");    // true
console.log([] == false); // true
console.log(null == undefined);  // true
console.log(null === undefined); // false
```

---

### Q20. What are the falsy values in JavaScript?

**Answer:** There are exactly eight: `false`, `0`, `-0`, `0n` (BigInt zero), `""` (empty string), `null`, `undefined` and `NaN`. Everything else is truthy, including `"0"`, `"false"`, `" "`, `[]` and `{}`.

```jsx
console.log(Boolean("0"), Boolean([]), Boolean({}), Boolean(" ")); // true true true true
```

---

### Q21. How does the `+` operator decide between addition and concatenation? **(Trap)**

**Answer:** If either operand is a string after converting objects to primitives, `+` does string concatenation. Otherwise it converts both to numbers and adds. Other arithmetic operators (`-`, `*`, `/`) always convert to numbers. Objects and arrays are first converted to a primitive using `valueOf` / `toString`.

```jsx
console.log("5" + 3);      // "53"
console.log("5" - 3);      // 2
console.log([] + []);      // "" (both become empty strings)
console.log([] + {});      // "[object Object]"
console.log(true + 1);     // 2
console.log(null + 1);     // 1
console.log(undefined + 1); // NaN
console.log(+"", +"abc");  // 0 NaN
```

---

### Q22. Why is `null == 0` false but `null >= 0` true? **(Trap)**

**Answer:** They follow different rules. With `==`, `null` is only loosely equal to `undefined` (and itself), so `null == 0` is `false`. The relational operators (`>`, `>=`, `<`, `<=`) convert both sides to numbers, and `null` becomes `0`, so `null >= 0` is `true` while `null > 0` is `false`. The lesson is not to rely on these comparisons and to check for `null` explicitly.

```jsx
console.log(null == 0, null >= 0, null > 0); // false true false
```

---

### Q23. What is `Object.is()` and how is it different from `===`?

**Answer:** `Object.is(a, b)` is "SameValue" equality. It behaves like `===` except in two cases: `Object.is(NaN, NaN)` is `true` (while `NaN === NaN` is `false`), and `Object.is(0, -0)` is `false` (while `0 === -0` is `true`). React uses `Object.is` to compare state values and hook dependencies. Methods like `Array.prototype.includes`, `Set` and `Map` use a similar variant called SameValueZero, which treats `+0` and `-0` as equal but `NaN` as equal to itself.

```jsx
console.log([NaN].includes(NaN));    // true
console.log([NaN].indexOf(NaN));     // -1  (indexOf uses ===)
console.log(Object.is(0, -0), 0 === -0); // false true
```

---

### Q24. What is the difference between `||` and `??`?

**Answer:** `||` returns the right side when the left side is **falsy** (any of the eight falsy values). `??` (nullish coalescing) returns the right side only when the left side is `null` or `undefined`. Use `??` when `0`, `false` or `""` are valid values.

```jsx
const settings = { volume: 0 };
console.log(settings.volume || 50); // 50 (wrong, 0 was valid)
console.log(settings.volume ?? 50); // 0  (correct)
```

Note: you cannot mix `??` with `||` or `&&` without parentheses; it is a syntax error.

---

## 4. Functions

### Q25. What is the difference between a function declaration, a function expression and an arrow function?

**Answer:**

- **Declaration:** `function greet() {}`. It is fully hoisted, so it can be called before the line where it is defined.
- **Expression:** `const greet = function () {}`. Only the variable is hoisted, not the function. Calling it early gives a `TypeError` with `var` and a `ReferenceError` with `let` / `const`.
- **Arrow function:** `const greet = () => {}`. A shorter expression form that has no own `this`, no own `arguments`, and cannot be used with `new`.

---

### Q26. How are arrow functions different from normal functions?

**Answer:**

1. **`this`:** an arrow function has no own `this`. It uses the `this` of the surrounding scope (lexical `this`). A normal function's `this` depends on how it is called.
2. **`arguments`:** arrow functions have no own `arguments` object. Use rest parameters instead.
3. **Constructor:** arrow functions cannot be called with `new` and have no `prototype`.
4. `call`, `apply` and `bind` cannot change an arrow function's `this`.

```jsx
const A = () => {};
try { new A(); } catch (e) { console.log(e.message); } // "A is not a constructor"
```

Practical rule: use arrow functions for callbacks (they keep the outer `this`), and normal functions or method syntax for object methods and constructors.

---

### Q27. What does it mean that functions are "first-class citizens"?

**Answer:** Functions are values, like numbers or strings. You can assign them to variables, store them in arrays and objects, pass them as arguments, and return them from other functions. This is what makes callbacks, higher-order functions and closures possible.

---

### Q28. How do default parameters work? **(Trap)**

**Answer:**

- A default is used only when the argument is `undefined` (missing or explicitly `undefined`). It is **not** used for `null`, `0`, `""` or `false`.
- Defaults are evaluated **on every call**, so `list = []` creates a fresh array each time.
- A default can use earlier parameters, but not later ones (later ones are still in the TDZ).

```jsx
function f(x = 10) { return x; }
console.log(f(undefined), f(null), f(0)); // 10 null 0

function add(item, list = []) {
  list.push(item);
  return list;
}
console.log(add(1), add(2)); // [1] [2]  (not shared between calls)
```

---

### Q29. What is the difference between rest and spread? What is the `arguments` object?

**Answer:** Both use `...`, but they do opposite things. **Rest** *collects* values into an array (in function parameters or destructuring), and must be last. **Spread** *expands* values (in function calls and array/object literals).

```jsx
function sum(...nums) { return nums.reduce((a, n) => a + n, 0); } // rest
console.log(sum(1, 2, 3));            // 6
console.log(Math.max(...[4, 9, 2]));  // 9 (spread)
```

`arguments` is an array-like object available in normal functions (not arrows) holding all passed arguments. It is not a real array, so rest parameters are preferred in modern code.

---

### Q30. What is a pure function? What is a side effect?

**Answer:** A pure function returns the same output for the same input and has no side effects. A side effect is any observable change outside the function: mutating its arguments or global state, logging, DOM or network calls, reading random values or the current time.

Pure functions are easy to test, easy to cache (memoization), and safe to reuse. React components and reducers are expected to be pure. Real programs need side effects, so the goal is to keep the logic pure and isolate side effects in a thin layer.

```jsx
// Impure: depends on and changes outside state
function addItem(cart, item) { cart.push(item); return cart; }

// Pure: returns a new array
function addItemPure(cart, item) { return [...cart, item]; }
```

---

### Q31. What is a callback? What is a higher-order function? **(Trap: `map(parseInt)`)**

**Answer:** A **callback** is a function passed to another function to be called later. A **higher-order function (HOF)** is a function that takes a function as an argument, returns a function, or both. `map`, `filter` and `reduce` are HOFs: they handle the looping, and your callback decides what happens to each item.

The classic trap: array callbacks receive `(value, index, array)`. So passing a function that accepts extra optional parameters can behave unexpectedly.

```jsx
console.log(["1", "2", "3"].map(parseInt));
// [1, NaN, NaN]
// because map calls parseInt("1", 0), parseInt("2", 1), parseInt("3", 2)

console.log(["1", "2", "3"].map((s) => parseInt(s, 10))); // [1, 2, 3]
```

Other traps: `reduce` on an empty array without an initial value throws a `TypeError`, and `sort()` without a comparator sorts numbers as strings (`[10, 9, 1].sort()` gives `[1, 10, 9]`).

---

## 5. Execution Context, Scope and Closures

### Q32. What is an execution context?

**Answer:** An execution context is the environment in which JavaScript code is evaluated. There is one **global** execution context, and a new **function** execution context is created every time a function is called. Each context holds the variables and functions of that scope, a reference to the outer scope (for the scope chain), and the value of `this`.

It runs in two phases:

1. **Creation phase:** the engine sets up memory. `var` gets `undefined`, `let`/`const` are uninitialized (TDZ), and function declarations are stored fully. This is what hoisting really is.
2. **Execution phase:** code runs line by line and values are assigned.

---

### Q33. What is the call stack? What causes a stack overflow?

**Answer:** The call stack is a LIFO (last in, first out) structure that tracks which function is currently running. Calling a function pushes a new execution context on top. Returning pops it off. JavaScript is single-threaded, so it has one call stack and runs one thing at a time.

A stack overflow happens when frames are added faster than they are removed, usually from recursion without a base case, or recursion that is simply too deep. The engine throws `RangeError: Maximum call stack size exceeded`. In V8 the limit is roughly ten thousand frames, depending on frame size.

```jsx
function forever() { forever(); }
try { forever(); } catch (e) { console.log(e.name); } // "RangeError"
```

---

### Q34. What is lexical scope? What is the scope chain?

**Answer:** Lexical scope means a function's access to variables is decided by **where the function is written** in the source code, not by where it is called. The scope chain is the lookup path: the engine looks for a variable in the current scope, then in the enclosing scope, and so on up to the global scope. The first match wins. If nothing is found, it throws a `ReferenceError`.

```jsx
const name = "global";

function makeGreeter() {
  const name = "maker";
  return function () { return name; };
}

function caller() {
  const name = "caller";
  return makeGreeter()();
}

console.log(caller()); // "maker" (the returned function uses the scope where it was written)
```

---

### Q35. What is the difference between lexical scope and dynamic scope? Is `this` lexical?

**Answer:** In dynamic scope, a function would look up variables in the scope of whoever **called** it. JavaScript does not do that for variables: it uses lexical scope. `this` is the exception, because it is determined by **how the function is called** (the call site), which behaves like dynamic scoping. Arrow functions are the exception to the exception: their `this` is lexical.

A good one-line summary: variables are resolved by where the code is written; `this` is resolved by how the function is called (except for arrow functions).

---

### Q36. What is a closure?

**Answer:** A closure is a function together with the variables of the scope where it was created. It lets the function keep using those variables even after the outer function has finished. Every function in JavaScript forms a closure, but it becomes visible when an inner function is returned or passed elsewhere.

```jsx
function makeCounter() {
  let count = 0;
  return () => ++count;
}

const a = makeCounter();
const b = makeCounter();
console.log(a(), a(), b()); // 1 2 1  (each call to makeCounter has its own count)
```

---

### Q37. Does a closure capture the value or the variable? Do closures cause memory leaks? **(Trap)**

**Answer:** A closure captures the **variable (binding)**, not a copy of its value. If the variable changes after the closure is created, the closure sees the new value.

```jsx
function outer() {
  let v = 10;
  const read = () => v;
  v = 20;
  return read;
}
console.log(outer()()); // 20
```

On memory: closures keep the variables they use alive for as long as the closure itself is reachable. That is normal and not a leak. Problems appear when you hold on to a closure that references large data longer than needed (for example, a forgotten event listener). Once nothing references the closure, the garbage collector frees everything.

---

### Q38. Where are closures used in practice?

**Answer:**

- **Private state / encapsulation:** hide variables and expose only functions to read or change them.
- **Function factories:** `multiplier(2)` returns a function that remembers `2`.
- **`once`:** run a function only the first time.
- **`memoize`:** cache results in a variable that persists between calls.
- **`debounce` / `throttle`:** remember the timer between calls.
- **Callbacks and event handlers:** they remember the data from where they were created.

```jsx
function once(fn) {
  let done = false, result;
  return function (...args) {
    if (!done) { done = true; result = fn.apply(this, args); }
    return result;
  };
}
```

---

## 6. `this`, `call`, `apply`, `bind`

### Q39. How is the value of `this` determined?

**Answer:** For normal functions, `this` is decided at **call time** by how the function is invoked. Four rules, in order of priority:

1. **`new`:** `this` is the newly created object.
2. **Explicit:** `call`, `apply` or `bind` sets `this` directly.
3. **Method call:** `obj.method()` sets `this` to `obj` (the object to the left of the dot).
4. **Default:** a plain `fn()` call gives `undefined` in strict mode, or the global object in sloppy mode.

Arrow functions do not have their own `this`; they use the `this` of the enclosing scope.

---

### Q40. Why does `this` get lost when a method is passed as a callback, and how do you fix it? **(Trap)**

**Answer:** When you take a method out of its object (`const g = user.greet`, or `setHandler(user.greet)`), the call no longer has the object on its left, so it becomes a plain call and the `this` is lost. There are three common fixes:

1. `bind`: `user.greet.bind(user)`.
2. Wrap it in an arrow function: `() => user.greet()`.
3. In classes, define the method as an arrow-function class field.

```jsx
"use strict";
const user = { name: "niru", greet() { return this === undefined ? "lost" : this.name; } };

const g = user.greet;
console.log(user.greet());        // "niru"
console.log(g());                 // "lost"
console.log(user.greet.bind(user)()); // "niru"
```

A related detail: `(0, user.greet)()` also loses `this`, because the comma expression returns the plain function value.

---

### Q41. What is the difference between `call`, `apply` and `bind`?

**Answer:** All three set `this` explicitly.

- `fn.call(thisArg, a, b)`: runs the function **immediately**, arguments passed one by one.
- `fn.apply(thisArg, [a, b])`: runs the function **immediately**, arguments passed as an **array**.
- `fn.bind(thisArg, a)`: does **not** run it. It returns a **new function** with `this` (and optionally some leading arguments) fixed.

```jsx
function add(a, b) { return this.base + a + b; }
const ctx = { base: 10 };

console.log(add.call(ctx, 1, 2));    // 13
console.log(add.apply(ctx, [1, 2])); // 13
console.log(add.bind(ctx, 1)(2));    // 13
```

Memory trick: **A**pply takes an **A**rray, **C**all takes **C**omma-separated arguments, **B**ind returns a function to run later.

---

### Q42. What are the subtle rules of `bind`? **(Trap)**

**Answer:**

- A bound function keeps its **first** binding. Binding again, or using `call` / `apply` on it, does not change `this`.
- `new` overrides the bound `this`: calling `new` on a bound function creates a fresh object.
- `bind` can pre-fill arguments (partial application): `multiply.bind(null, 2)` creates a "double" function.
- A bound function's name is `"bound fnName"`.
- Arrow functions ignore the `this` passed through `call`, `apply` and `bind`.

```jsx
function who() { return this.n; }
const first = who.bind({ n: "A" });
console.log(first.call({ n: "B" }));       // "A"
console.log(first.bind({ n: "C" })());     // "A"

function P(x) { this.x = x; }
const BP = P.bind({ ignored: true });
console.log(new BP(5).x);                  // 5
```

---

### Q43. How does `this` behave in arrow functions, and why shouldn't you use them as object methods?

**Answer:** An arrow function takes `this` from where it is **defined**. Inside a method, that is useful: callbacks inside the method keep the object's `this`. But if you define the method itself as an arrow function in an object literal, its `this` is the surrounding scope (module or global), not the object.

```jsx
const team = {
  name: "abhi",
  list: ["a"],
  show() {
    return this.list.map((x) => x + this.name); // arrow keeps show's this
  },
};
console.log(team.show()); // ["aabhi"]
```

---

### Q44. How would you implement `bind` yourself? (Common coding question)

**Answer:** `bind` is a closure plus `apply`. Save the original function, return a new function that remembers the context and the preset arguments, and call the original with `apply` when the new function runs.

```jsx
Function.prototype.myBind = function (context, ...presetArgs) {
  const fn = this;
  return function (...laterArgs) {
    return fn.apply(context, [...presetArgs, ...laterArgs]);
  };
};

function add(a, b) { return this.base + a + b; }
const addTo10 = add.myBind({ base: 10 }, 1);
console.log(addTo10(2)); // 13
```

Mention the limitation: this simple version does not handle `new` on the bound function. A complete polyfill checks whether the call was made with `new` and, if so, ignores the bound `this`.

---

## 7. Recursion

### Q45. What is recursion? What are the essential parts?

**Answer:** Recursion is when a function solves a problem by calling itself on a smaller version of the same problem. Every recursive function needs:

1. A **base case**: a condition where it stops and returns directly.
2. A **recursive case**: a call to itself with input that moves toward the base case.

```jsx
function factorial(n) {
  if (n <= 1) return 1;          // base case
  return n * factorial(n - 1);   // recursive case
}
console.log(factorial(5)); // 120
```

Common bugs: missing base case (stack overflow), forgetting to `return` the recursive call (result is `undefined`), and not making the problem smaller.

---

### Q46. Why does deep recursion cause a stack overflow? Does JavaScript optimize tail calls? **(Trap)**

**Answer:** Each pending recursive call keeps a frame on the call stack until it returns. With very deep recursion, the stack limit is exceeded and the engine throws `RangeError: Maximum call stack size exceeded`.

The ES6 specification describes tail call optimization (TCO), but **V8 (Chrome and Node.js) does not implement it**; only Safari does. So a tail-recursive function can still overflow in Node. Safe alternatives for very deep problems: use a loop, use a trampoline (return the next step as a function and run it in a loop), or use an explicit stack.

```jsx
// Trampoline: no deep stack growth
const trampoline = (fn) => (...args) => {
  let result = fn(...args);
  while (typeof result === "function") result = result();
  return result;
};

const sum = trampoline(function step(n, acc = 0) {
  return n === 0 ? acc : () => step(n - 1, acc + n);
});
console.log(sum(100000)); // 5000050000
```

---

### Q47. Why is naive recursive Fibonacci slow, and how do you fix it?

**Answer:** Naive Fibonacci recomputes the same sub-problems again and again, so the number of calls grows exponentially. `fib(20)` already makes 21,891 calls. The fix is **memoization**: store results of sub-problems in a cache (a closure variable) and reuse them, which makes it linear.

```jsx
const fib = (() => {
  const cache = new Map();
  const f = (n) => {
    if (n < 2) return n;
    if (cache.has(n)) return cache.get(n);
    const r = f(n - 1) + f(n - 2);
    cache.set(n, r);
    return r;
  };
  return f;
})();

console.log(fib(50)); // 12586269025
```

Note: numbers lose precision beyond 2^53, so very large Fibonacci values need `BigInt`.

---

## 8. Objects and Arrays

### Q48. What is the difference between dot notation and bracket notation? How do you check if a property exists?

**Answer:** Use **dot notation** when the property name is known and a valid identifier. Use **bracket notation** when the name is dynamic (stored in a variable) or contains special characters. `user.key` looks for a property literally named `"key"`, while `user[key]` uses the value of the variable `key`.

To check existence: `"age" in obj` checks the object and its prototype chain, `Object.hasOwn(obj, "age")` checks only the object's own properties. A property can exist with the value `undefined`, so `obj.age === undefined` is not a reliable existence check.

```jsx
console.log("toString" in {});              // true  (inherited)
console.log(Object.hasOwn({}, "toString")); // false
console.log("age" in { age: undefined });   // true
```

---

### Q49. How does destructuring work? Does it copy nested objects?

**Answer:** Destructuring extracts values from objects or arrays into variables. You can rename (`{ name: userName }`), set defaults (`{ age = 18 }`), and collect the rest (`{ a, ...others }`). A default applies only when the value is `undefined`, not `null`. Destructuring does **not** deep-copy: if you destructure a nested object, you get a reference to the same object.

```jsx
const user = { name: "niru", address: { city: "Noida" } };

const { name: userName, role = "dev", ...rest } = user;
console.log(userName, role); // "niru" "dev"

const { age = 18 } = { age: null };
console.log(age); // null (default not applied)

const { address } = user;
address.city = "Delhi";
console.log(user.address.city); // "Delhi" (same object)
```

---

### Q50. What is the difference between spread and rest? Does spread make a deep copy?

**Answer:** Rest collects values into an array or object, and spread expands them. If `...` is *giving* values (in a call or literal), it is spread. If it is *receiving* values (in a parameter list or destructuring), it is rest. Spread makes only a **shallow copy**. Also, in object spread the order matters: later properties overwrite earlier ones.

```jsx
const user = { name: "niru", age: 25 };
console.log({ ...user, age: 30 }.age); // 30
console.log({ age: 30, ...user }.age); // 25
```

---

### Q51. What is optional chaining? How is it different from `&&` and `??`?

**Answer:** Optional chaining (`?.`) safely accesses a property, index or method call. If the value before `?.` is `null` or `undefined`, the whole chain stops and returns `undefined` instead of throwing a `TypeError`. It short-circuits, so the rest of the chain is not evaluated. It only guards against `null` / `undefined`; it does not check types, so calling a non-function with `?.()` still throws.

`&&` checks for any falsy value (including `0` and `""`), which is often too broad. `??` provides a fallback for `null` / `undefined`. They are often combined:

```jsx
const response = {};
const city = response.data?.user?.address?.city ?? "Unknown";
console.log(city); // "Unknown"

const config = { onSuccess: 10 };
config.onSuccess?.(); // TypeError: not a function (10 is not null/undefined)
```

---

### Q52. Which array methods mutate the original array? What is the `sort()` gotcha? **(Trap)**

**Answer:**

- **Mutating:** `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`.
- **Non-mutating (return a new array or value):** `map`, `filter`, `slice`, `concat`, `toSorted`, `toReversed`, `toSpliced` (the last three are ES2023).

`sort()` has two gotchas. It mutates the original array and returns the same array. And without a comparator it sorts values as **strings**, so numbers come out in the wrong order.

```jsx
console.log([10, 9, 1].sort());                 // [1, 10, 9]
console.log([10, 9, 1].sort((a, b) => a - b));  // [1, 9, 10]

const original = [3, 1, 2];
const sorted = original.toSorted();
console.log(original, sorted);                  // [3, 1, 2] [1, 2, 3]
```

In React state, use the non-mutating versions or copy first (`[...arr].sort()`).

---

### Q53. Why is `[1] === [1]` false?

**Answer:** Arrays and objects are compared by **identity** (do both sides refer to the same object in memory?), not by contents. Each array literal creates a new object, so two separate arrays are never `===` even when their elements are identical. To compare contents, you need a deep-equal function or a library.

```jsx
const a = [1, 2, 3];
const b = [...a];
console.log(a === b);  // false
console.log(a === a);  // true
```

---

### Q54. What is the problem with copying an array of objects using spread?

**Answer:** `[...arr]` creates a new array, but the objects inside are the same references. Mutating an inner object through the copy changes the original too. Replacing an element in the copy (`copy[0] = newObj`) does not affect the original, because that only changes which object the copy's slot points to.

```jsx
const a = [{ v: 1 }];
const b = [...a];

b[0].v = 2;        // mutates the shared object
console.log(a[0].v); // 2

b[0] = { v: 5 };   // replaces the slot in b only
console.log(a[0].v); // 2
```

To change an item without touching the original: `arr.map((x) => (x.id === id ? { ...x, v: 5 } : x))`.

---

### Q55. How do you update nested state immutably (for example in React)?

**Answer:** Copy every level along the path you are changing, and reuse everything else. Spread each level, or use `map` / `filter` for arrays. Unchanged parts are shared on purpose, which is safe because nobody mutates them and it keeps updates cheap. For deeply nested state, libraries like Immer let you write mutating-style code that produces immutable updates.

```jsx
const state = { user: { name: "niru" }, tags: ["x"] };

const next = {
  ...state,
  user: { ...state.user, name: "abhi" },
};

console.log(state.user.name, next.user.name); // "niru" "abhi"
console.log(state.tags === next.tags);        // true (unchanged part reused)

// Arrays in React state
// setItems((prev) => [...prev, 4]);                    // add
// setItems((prev) => prev.filter((i) => i !== 2));     // remove
// setItems((prev) => prev.map((i) => i * 2));          // transform
```

---

## 9. Async JavaScript

### Q56. JavaScript is single-threaded. How does it handle asynchronous work? Explain the event loop.

**Answer:** JavaScript runs your code on a single thread with one call stack, so a long synchronous task blocks everything else. Asynchronous work (timers, network requests, file I/O) is handed to the environment (browser APIs or Node.js), which does it outside the main thread. When it finishes, its callback is put in a queue. The **event loop** continuously checks: if the call stack is empty, it takes the next task from the queues and pushes it on the stack.

There are two main queues:

- **Microtask queue:** promise callbacks (`.then`, `.catch`, code after `await`) and `queueMicrotask`.
- **Macrotask (task) queue:** timers (`setTimeout`, `setInterval`), I/O and UI events.

After each task, the event loop runs **all** microtasks before taking the next macrotask.

---

### Q57. What is the order of output? (Microtasks vs macrotasks) **(Trap)**

```jsx
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
```

**Answer:** The output is `1`, `4`, `3`, `2`.

1. `"1"` and `"4"` are synchronous, so they run first on the call stack.
2. The `setTimeout` callback goes to the macrotask queue, even with a 0 ms delay.
3. The promise callback goes to the microtask queue.
4. When the stack is empty, all microtasks run first (`"3"`), then the next macrotask (`"2"`).

So `setTimeout(fn, 0)` does not mean "run immediately"; it means "run after the current code and all microtasks".

---

### Q58. What is a Promise? What are its states?

**Answer:** A Promise is an object that represents the eventual result of an asynchronous operation. It has three states:

- **Pending:** the operation has not finished yet.
- **Fulfilled:** it finished successfully, with a value.
- **Rejected:** it failed, with a reason (usually an `Error`).

Fulfilled and rejected together are called **settled**. A promise settles only once, and its state and value never change afterward. You consume it with `.then()` for success, `.catch()` for errors and `.finally()` for cleanup. `.then()` returns a new promise, which is what enables chaining.

```jsx
const p = new Promise((resolve, reject) => {
  // work happens here
  resolve("done");
});
p.then((v) => console.log(v)); // "done" (runs later as a microtask)
```

---

### Q59. What is the difference between callbacks, promises and async/await?

**Answer:**

- **Callbacks:** you pass a function to be called when the work finishes. Nested callbacks become hard to read ("callback hell"), and error handling is repeated at every level.
- **Promises:** an object representing the result. They support chaining and a single error path with `.catch()`.
- **async/await:** syntax on top of promises. It lets asynchronous code read like synchronous code, and you handle errors with `try/catch`.

They are not separate technologies. async/await is built on promises, and promises were introduced to improve on callbacks.

---

### Q60. How do `async` and `await` work? Does `await` block the thread?

**Answer:** An `async` function always returns a **promise**. Whatever you `return` becomes the fulfilled value, and a thrown error becomes a rejection. `await` can be used inside an async function (or at the top level of a module). It pauses *that function* until the promise settles, then resumes it and gives you the result. It does **not** block the thread: while that function waits, the event loop keeps running other code. The code after `await` continues later as a microtask.

```jsx
const getNumber = async () => 1;
console.log(getNumber() instanceof Promise); // true
```

---

### Q61. How do you handle errors in async code? What is an unhandled rejection?

**Answer:** With promises, attach `.catch()` at the end of the chain. With async/await, wrap the `await` in `try/catch` (and use `finally` for cleanup). If a promise is rejected and nothing handles it, it becomes an **unhandled rejection**, which logs a warning in browsers and can crash the process in modern Node.js. So always handle rejections.

```jsx
async function load() {
  try {
    await Promise.reject(new Error("fail"));
  } catch (e) {
    console.log("caught", e.message); // "caught fail"
  }
}
load();
```

A common mistake is forgetting `await`, which means the rejection escapes the `try/catch`.

---

### Q62. What is the difference between `Promise.all`, `allSettled`, `race` and `any`?

**Answer:**

- **`Promise.all`**: waits for all promises to fulfill and returns an array of results in the original order. If **any** promise rejects, it rejects immediately with that reason (the other promises keep running, but their results are ignored).
- **`Promise.allSettled`**: waits for all to settle and never rejects. Each result is `{ status, value }` or `{ status, reason }`.
- **`Promise.race`**: settles as soon as the first promise settles, whether fulfilled or rejected.
- **`Promise.any`**: fulfills with the first **fulfilled** promise. It rejects with an `AggregateError` only if all of them reject.

```jsx
const results = await Promise.allSettled([Promise.resolve(1), Promise.reject("x")]);
console.log(results);
// [{ status: "fulfilled", value: 1 }, { status: "rejected", reason: "x" }]
```

Use `all` when every result is required, `allSettled` when you want all outcomes regardless of failure, `race` for timeouts, and `any` for "first success wins".

---

### Q63. Why doesn't `await` work inside `forEach`? **(Trap)**

**Answer:** `forEach` ignores the promises returned by its callback. It calls an async callback for each item, does not wait for any of them, and returns immediately. So the code after `forEach` runs before the async work finishes.

```jsx
async function run() {
  [1, 2, 3].forEach(async (n) => {
    await null;
    console.log("item", n);
  });
  console.log("done");
}
run();
// done
// item 1
// item 2
// item 3
```

Fixes: use a `for...of` loop with `await` for sequential work, or `await Promise.all(items.map(async (item) => ...))` to run them in parallel and wait for all.

---

### Q64. How do you run async operations sequentially versus in parallel?

**Answer:** If operations are independent, start them all at once and wait together with `Promise.all`; total time is roughly the slowest one. If each depends on the previous result, `await` them one after another; total time is the sum.

```jsx
const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

// (inside an async function)

// Sequential: about 100 ms
await delay(50);
await delay(50);

// Parallel: about 50 ms
await Promise.all([delay(50), delay(50)]);
```

A common mistake is awaiting independent operations one by one inside a loop, which makes the code needlessly slow.

---

## Quick Interview Strategy

1. **Start with a one-line definition**, then explain how it works, then show a tiny example.
2. **Name the trap** if there is one ("a common mistake here is..."). It shows depth.
3. **Connect concepts:** hoisting comes from the creation phase of the execution context; closures come from lexical scope; `this` is the exception to lexical resolution.
4. **If you do not know something, reason from the rules** (call stack, scope chain, event loop) instead of guessing.
5. For output questions, **trace step by step out loud**. The interviewer is grading your reasoning, not just the final answer.

[HTML CSS](Interview%20Questions/HTML%20CSS%204138f1161e66806bbe16e3e531e5febe.md)

[Interview speaking questions](Interview%20Questions/Interview%20speaking%20questions%204148f1161e6680d5b57fda151dc242bd.md)