# Functions and Execution:

# JavaScript Functions & Execution — Complete Notes

> Simple Hinglish explanations, execution flow, definitions aur points to remember. Har section pichhle section par build hota hai, isliye order mein padho.
> 

## Table of Contents

1. [Function banane ke tareeke](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#1-function-banane-ke-tareeke)
2. [Parameters, Arguments, Return aur Default Values](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#2-parameters-arguments-return-aur-default-values)
3. [Execution Context aur Call Stack](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#3-execution-context-aur-call-stack)
4. [Lexical Scope aur Scope Chain](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#4-lexical-scope-aur-scope-chain)
5. [Closures](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#5-closures)
6. [Callbacks aur Higher-Order Functions](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#6-callbacks-aur-higher-order-functions)
7. [Pure Functions aur Side Effects](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#7-pure-functions-aur-side-effects)
8. [`this` Keyword aur Invocation Rules](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#8-this-keyword-aur-invocation-rules)
9. [`call()`, `apply()`, `bind()`](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#9-call-apply-bind)
10. [Recursion aur Stack Overflow](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#10-recursion-aur-stack-overflow)
11. [Final Revision](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#11-final-revision)

---

## 1. Function banane ke tareeke

### Explanation (Hinglish)

Function ek reusable code ka block hai. Ek baar likho, jitni baar chahiye utni baar chalao.

JavaScript mein function ek **value** bhi hota hai. Matlab tum function ko variable mein rakh sakte ho, dusre function ko de sakte ho, aur function se return bhi kar sakte ho.

Function banane ke 3 main tareeke hain:

1. Function Declaration
2. Function Expression
3. Arrow Function

### A. Function Declaration

```jsx
function greet(name) {
  return "Hello, " + name;
}

console.log(greet("Riya")); // "Hello, Riya"
```

Declaration ki khaas baat: ise definition se **pehle** bhi call kar sakte ho.

```jsx
console.log(square(4)); // 16

function square(n) {
  return n * n;
}
```

**Execution flow**

1. Code run hone se pehle JavaScript poora scope scan karta hai (creation phase).
2. `square` function poora (naam aur body ke saath) memory mein aa jaata hai.
3. Ab code chalta hai. `square(4)` call hota hai, function pehle se ready hai, isliye `16` milta hai.

Is behavior ko **hoisting** kehte hain.

### B. Function Expression

Yahan function ek value ki tarah variable mein rakha jaata hai.

```jsx
const add = function (a, b) {
  return a + b;
};

console.log(add(2, 3)); // 5
```

Expression ko definition se pehle call karoge to error aayega:

```jsx
console.log(typeof early); // "undefined"

try {
  early();
} catch (e) {
  console.log(e.message); // "early is not a function"
}

var early = function () {
  return 1;
};
```

**Execution flow**

1. Creation phase mein `var early` ban jaata hai, value `undefined`.
2. `early()` call hota hai. Lekin `early` abhi `undefined` hai, function nahi. Isliye `TypeError: early is not a function`.
3. Function ki assignment baad wali line par hoti hai.

Agar `let` ya `const` se banao, to variable initialize hone se pehle Temporal Dead Zone (TDZ) mein hota hai:

```jsx
try {
  later();
} catch (e) {
  console.log(e.name); // "ReferenceError"
}

const later = function () {
  return 1;
};
```

**Declaration vs Expression**

|  | Declaration | Expression |
| --- | --- | --- |
| Syntax | `function f() {}` | `const f = function () {}` |
| Hoisting | Poora function hoist hota hai | Sirf variable hoist hota hai |
| Definition se pehle call | Chalta hai | Error aata hai |

### C. Named Function Expression

Expression ko naam bhi de sakte ho. Ye naam sirf function ke **andar** dikhta hai. Recursion aur debugging ke kaam aata hai.

```jsx
const fact = function inner(n) {
  return n <= 1 ? 1 : n * inner(n - 1);
};

console.log(fact(5));      // 120
console.log(typeof inner); // "undefined" (bahar nahi dikhta)
```

### D. Arrow Function

Arrow function chhota syntax hai:

```jsx
const add = (a, b) => a + b; // ek expression: return automatic
const square = (n) => n * n; // ek parameter: () optional hai
const hello = () => "hi";    // koi parameter nahi: () zaroori

const full = (a, b) => {     // {} body hai to return khud likhna padega
  const sum = a + b;
  return sum;
};

console.log(add(2, 3), square(4), hello(), full(1, 2)); // 5 16 "hi" 3
```

Object return karna ho to bracket lagao, warna `{}` ko function body samjha jaata hai:

```jsx
const makeUser = (name) => ({ name });
const broken = (name) => { name };

console.log(makeUser("Riya")); // { name: "Riya" }
console.log(broken("Riya"));   // undefined
```

**Arrow function normal function se alag kaise hai:**

| Behavior | Normal function | Arrow function |
| --- | --- | --- |
| Apna `this` | Haan (call ke tareeke se decide hota hai) | Nahi (bahar wale scope ka `this` use karta hai) |
| Apna `arguments` | Haan | Nahi |
| `new` se use kar sakte hain | Haan | Nahi |

```jsx
const Car = () => {};

try {
  new Car();
} catch (e) {
  console.log(e.message); // "Car is not a constructor"
}
```

`this` ki poori detail Section 8 mein hai.

### E. IIFE (Immediately Invoked Function Expression)

Jo function define hote hi turant chal jaata hai. Private scope banane ke kaam aata hai.

```jsx
(function () {
  var secret = 42;
  console.log("IIFE chala", secret); // "IIFE chala 42"
})();

console.log(typeof secret); // "undefined"
```

Bracket `( ... )` isliye lagate hain taaki JavaScript ise declaration nahi, expression samjhe.

### Definition

**A function is a reusable block of code that is also a value in JavaScript. It can be created as a declaration (fully hoisted), as an expression (only the variable is hoisted), or as an arrow function (a shorter expression with no own `this`, `arguments` or constructor ability).**

### Points to Remember

- JavaScript mein function ek value hai: assign, pass aur return kar sakte ho.
- Declaration poori hoist hoti hai, isliye definition se pehle call chalta hai.
- Expression mein sirf variable hoist hota hai. `var` ke saath `TypeError`, `let`/`const` ke saath `ReferenceError`.
- Named function expression ka naam sirf function ke andar dikhta hai.
- Arrow function ka apna `this` aur `arguments` nahi hota, aur ise `new` se use nahi kar sakte.
- Arrow se object return karna ho to `() => ({ ... })` likho.
- `{}` body wale arrow function mein `return` khud likhna padta hai.
- IIFE define hote hi chalta hai aur private scope deta hai.

---

## 2. Parameters, Arguments, Return aur Default Values

### Explanation (Hinglish)

Function ko data dene aur result lene ke tareeke:

- **Parameter:** function banate waqt likha hua naam.
- **Argument:** function call karte waqt diya hua asli value.

```jsx
function add(a, b) { // a, b parameters
  return a + b;
}

add(2, 3); // 2, 3 arguments
```

JavaScript argument count check nahi karta:

```jsx
function show(a, b) {
  console.log(a, b);
}

show(1);       // 1 undefined (kam arguments: baaki undefined)
show(1, 2, 3); // 1 2 (zyada arguments: named parameters ignore karte hain)
```

### Return value

`return` value wapas deta hai aur function wahin khatam ho jaata hai. `return` nahi likha to `undefined` milta hai.

```jsx
function a() { return 5; }
function b() {}
function c() { return; }

console.log(a(), b(), c()); // 5 undefined undefined
```

Ek se zyada values return karni hon to object ya array use karo:

```jsx
function minMax(arr) {
  return { min: Math.min(...arr), max: Math.max(...arr) };
}

const { min, max } = minMax([4, 1, 9]);
console.log(min, max); // 1 9
```

**Common bug: `return` ke baad naya line**

```jsx
function bad() {
  return
  {
    a: 1
  };
}

function good() {
  return {
    a: 1
  };
}

console.log(bad());  // undefined
console.log(good()); // { a: 1 }
```

JavaScript `return` ke turant baad naya line dekhta hai to wahin semicolon laga deta hai (ASI). Isliye `return` ke saath value usi line se shuru karo.

### Default parameters

Argument na mile (ya `undefined` ho) to default value use hoti hai:

```jsx
function greet(name = "dost") {
  return "Hello, " + name;
}

console.log(greet("Riya"));    // "Hello, Riya"
console.log(greet());          // "Hello, dost"
console.log(greet(undefined)); // "Hello, dost"
```

**Default sirf `undefined` par lagta hai.** `null`, `0`, `""` par nahi:

```jsx
function show(x = 10) {
  return x;
}

console.log(show(null)); // null
console.log(show(0));    // 0
console.log(show(""));   // ""
```

**Default har call par naya evaluate hota hai:**

```jsx
function add(item, list = []) {
  list.push(item);
  return list;
}

console.log(add(1)); // [1]
console.log(add(2)); // [2] (pichhli call ka array share nahi hua)
```

Default mein pichhle parameters use kar sakte ho, aage wale nahi:

```jsx
function ok(a, b = a * 2) {
  return b;
}

console.log(ok(5)); // 10

function bad(a = b, b) {
  return a;
}

try {
  bad();
} catch (e) {
  console.log(e.name); // "ReferenceError" (b abhi TDZ mein hai)
}
```

### Rest aur Spread

**Rest (`...args`)** baaki saare arguments ko ek array mein jama karta hai. Ye function definition mein likhte hain.

```jsx
function sum(...nums) {
  return nums.reduce((acc, n) => acc + n, 0);
}

console.log(sum(1, 2, 3, 4)); // 10
console.log(sum());           // 0
```

Rest hamesha **aakhri** parameter hota hai:

```jsx
function f(first, ...others) {
  console.log(first, others);
}

f(1, 2, 3); // 1 [2, 3]
```

**Spread (`...arr`)** array ko alag-alag arguments mein failata hai. Ye function call mein likhte hain.

```jsx
const nums = [5, 1, 9];
console.log(Math.max(...nums)); // 9
```

Yaad rakhne ka tareeka: **Rest = jama karna**, **Spread = failana**.

### `arguments` object

Normal function ke andar `arguments` naam ka array-jaisa object hota hai:

```jsx
function old() {
  console.log(arguments.length, arguments[0]);
}

old("a", "b"); // 2 "a"
```

Ye asli array nahi hai aur arrow function mein hota bhi nahi. Naye code mein rest parameters use karo.

### Destructured parameters

Object ko seedha parameter mein khol sakte ho. Options wale functions mein ye pattern bahut use hota hai:

```jsx
function createUser({ name, age = 18, role = "user" } = {}) {
  return { name, age, role };
}

console.log(createUser({ name: "Riya" })); // { name: "Riya", age: 18, role: "user" }
console.log(createUser());                 // { name: undefined, age: 18, role: "user" }
```

Aakhir mein `= {}` isliye hai taaki bina argument ke call karne par destructuring fail na ho.

### Objects reference se pass hote hain

```jsx
function rename(user) {
  user.name = "Sam"; // original object badal gaya
}

const u = { name: "Riya" };
rename(u);
console.log(u.name); // "Sam"
```

Primitive ki value copy hoti hai, object ka reference copy hota hai.

### Definition

**Parameters are the names a function declares, arguments are the values passed when it is called, and the return value is what the function gives back (`undefined` if nothing is returned). Default parameters fill in `undefined` arguments, and rest parameters collect extra arguments into an array.**

### Points to Remember

- Parameter = definition ka naam. Argument = call ki value.
- Kam arguments par baaki parameters `undefined` hote hain. Zyada arguments ignore hote hain.
- `return` ke bina function `undefined` deta hai.
- `return` ke baad value usi line se shuru karo, warna ASI se `undefined` milta hai.
- Default value sirf `undefined` par lagti hai, `null` par nahi.
- Default har call par naya evaluate hota hai.
- Default mein sirf pichhle parameters use kar sakte ho.
- Rest definition mein jama karta hai (aakhri parameter). Spread call mein failata hai.
- Arrow function mein `arguments` nahi hota, rest use karo.
- Object argument ko function ke andar badloge to bahar bhi badlega.

---

## 3. Execution Context aur Call Stack

### Explanation (Hinglish)

JavaScript **single-threaded** hai. Matlab ek time par ek hi kaam chalta hai. Engine ko yaad rakhna padta hai ki abhi kaun sa function chal raha hai aur wo khatam hone ke baad kahan wapas jaana hai. Isi ke liye do cheezein hain:

- **Execution Context:** code chalane ke liye banaya gaya environment.
- **Call Stack:** execution contexts ki list jo bataati hai kaun sa function abhi chal raha hai.

### Execution Context kya hota hai?

Jab code chalna shuru hota hai, to global code ke liye **Global Execution Context** banta hai. Jab bhi koi function call hota hai, uske liye ek naya **Function Execution Context** banta hai.

Har execution context mein ye cheezein hoti hain:

1. Local variables aur functions (us function ka apna data).
2. Bahar wale scope ka link (scope chain).
3. `this` ki value.

```jsx
var x = 10;

function greet() {
  var y = 20;
  console.log(x + y);
}

greet(); // 30
```

**Execution flow**

1. Global Execution Context banta hai.
2. Creation phase: `x` ko `undefined` mil jaata hai, aur `greet` function poora memory mein aa jaata hai.
3. Execution phase: `x = 10` assign hota hai.
4. `greet()` call hota hai, to uska naya Function Execution Context banta hai.
5. `greet` ke andar `y = 20` initialize hota hai.
6. `x + y` evaluate hota hai. `y` function ke apne context se milta hai, `x` bahar wale (global) scope se.
7. `30` print hota hai.
8. Function khatam hone par uska context hat jaata hai aur control wapas caller ke paas aa jaata hai.

### Do phases: Creation aur Execution

Har context do phases mein kaam karta hai:

- **Creation phase:** engine pehle poora code scan karke variables aur functions ke liye jagah banata hai. Yahi hoisting ka asli matlab hai.
- **Execution phase:** ab code line by line chalta hai aur values assign hoti hain.

```jsx
function demo() {
  console.log(a); // undefined
  var a = 5;
  console.log(a); // 5
}

demo();
```

Pehli `console.log` ko `undefined` isliye mila ki creation phase mein `a` ban chuka tha, par value execution phase mein baad mein aayi.

### Call Stack kya hota hai?

Call stack ek **stack** (dher) hai jisme LIFO rule chalta hai: **Last In, First Out**. Plates ke dher ki tarah: jo plate sabse baad mein rakhi, wahi sabse pehle uthegi.

- Function call hua → uska context stack ke upar **push** hota hai.
- Function return hua → wo context stack se **pop** hota hai.

```jsx
function third() {
  console.log("third");
}

function second() {
  third();
  console.log("second");
}

function first() {
  second();
  console.log("first");
}

first();
```

Output:

```
third
second
first
```

**Stack step by step**

| Step | Kya hua | Stack (neeche se upar) |
| --- | --- | --- |
| 1 | `first()` call hua | global, `first` |
| 2 | `first` ne `second()` call kiya | global, `first`, `second` |
| 3 | `second` ne `third()` call kiya | global, `first`, `second`, `third` |
| 4 | `third` ne print kiya aur return hua | global, `first`, `second` |
| 5 | `second` ne print kiya aur return hua | global, `first` |
| 6 | `first` ne print kiya aur return hua | global |

`third` sabse baad mein call hua, isliye sabse pehle khatam hua. Yahi LIFO hai.

### Har call ka apna context

Same function ko do baar call karo to do alag contexts bante hain, isliye local variables alag rehte hain:

```jsx
function f(n) {
  const local = n * 10;
  return local;
}

console.log(f(1)); // 10
console.log(f(2)); // 20
```

### Stack Overflow

Call stack ki ek limit hoti hai. Agar function bina ruke khud ko call karta rahe, to stack bharta jaata hai aur limit paar ho jaati hai:

```jsx
function forever() {
  forever();
}

try {
  forever();
} catch (e) {
  console.log(e instanceof RangeError); // true
  console.log(e.message);               // "Maximum call stack size exceeded"
}
```

Limit engine par depend karti hai. Chrome/Node (V8) mein ye kuch hazaar frames (lagbhag 10 hazaar ke aas-paas) hoti hai.

### Async code aur stack

`setTimeout` ya Promise ke callbacks seedhe stack par nahi chalte. Wo pehle queue mein wait karte hain. Jab call stack **khaali** ho jaata hai, tab event loop unhe stack par daalta hai.

```jsx
console.log("1");

setTimeout(() => console.log("2"), 0);

console.log("3");
```

Output:

```
1
3
2
```

`setTimeout(fn, 0)` ka matlab "stack khaali hote hi chalao" hai, "abhi turant" nahi. (Async ki poori detail async notes mein hai.)

### Definition

**An execution context is the environment created to run code (one global context, plus a new one for every function call), holding its variables, its link to the outer scope and its `this`. The call stack is the structure that tracks these contexts: a call pushes a new context on top and a return pops it, so the most recent call always finishes first (LIFO).**

### Points to Remember

- JavaScript single-threaded hai: ek time par ek hi call stack, ek hi kaam.
- Global code ke liye ek Global Execution Context hota hai.
- Har function call ka alag Function Execution Context banta hai.
- Context ke do phases: creation (hoisting yahin hoti hai) aur execution.
- Function call = context push. Function return = context pop. Rule LIFO hai.
- Function create karna aur function call karna alag events hain. Context call par banta hai.
- Bina ruke recursion se `RangeError: Maximum call stack size exceeded` aata hai.
- Async callbacks tab chalte hain jab stack khaali ho aur event loop unhe uthaye.

---

## 4. Lexical Scope aur Scope Chain

### Explanation (Hinglish)

**Scope** batata hai ki ek variable code ki kis jagah se access ho sakta hai.

**Lexical scope** ka matlab: variable kahan accessible hai, ye is baat se tay hota hai ki function code mein **kahan likha gaya hai**. Ye is baat se tay nahi hota ki function **kahan se call hua**.

Jab JavaScript koi variable dhundhta hai, to pehle current scope mein dekhta hai. Wahan nahi mila to ek level bahar jaata hai, phir ek aur bahar, aur global tak. Is poore sequence ko **scope chain** kehte hain.

```jsx
let value = "global";

function outer() {
  let value = "outer";

  function inner() {
    console.log(value);
  }

  inner();
}

outer(); // "outer"
```

**Execution flow**

1. `inner()` call hota hai aur `value` print karna hai.
2. Pehle `inner` ke apne scope mein `value` dhundha. Nahi mila.
3. Ek level bahar, `outer` ke scope mein dhundha. `value = "outer"` mil gaya.
4. Search wahin ruk gayi. Global wala `value` dekha hi nahi gaya.

### Chain ki lambi example

```jsx
const a = "global-a";

function one() {
  const b = "one-b";

  function two() {
    const c = "two-c";

    function three() {
      console.log(a, b, c); // "global-a" "one-b" "two-c"
    }

    three();
  }

  two();
}

one();
```

`three` mein `a`, `b`, `c` kuch nahi hai. Engine chain par chadhta hai: `three` → `two` (c mila) → `one` (b mila) → global (a mila).

Variable chain mein kahin nahi mila to `ReferenceError`:

```jsx
function f() {
  console.log(nothing); // ReferenceError: nothing is not defined
}

f();
```

Chain sirf **bahar ki taraf** chalti hai. Andar ke variable bahar se nahi dikhte:

```jsx
function outer() {
  const hidden = 1;
}

outer();
console.log(typeof hidden); // "undefined"
```

### Definition location vs Calling location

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
```

`show` global scope mein likha gaya hai. `run()` ke andar se call karne se `show` ka scope nahi badalta. Isliye `"local"` nahi, `"global"` print hota hai.

- **Definition location** scope chain tay karti hai.
- **Calling location** scope chain par asar nahi daalti. (Ye sirf `this` ke liye matter karti hai, Section 8 mein.)

### Shadowing

Andar aur bahar same naam ho to sabse paas wala variable milta hai. Isko shadowing kehte hain.

```jsx
const x = "bahar";

function f() {
  const x = "andar";
  console.log(x); // "andar"
}

f();
console.log(x); // "bahar" (bahar wala safe hai)
```

### Free variable

Jo variable function ke andar declare nahi hua par function use kar raha hai, wo **free variable** hai. Engine use scope chain se dhundhta hai.

```jsx
const rate = 0.18;

function tax(price) {
  return price * rate; // rate free variable hai
}

console.log(tax(100)); // 18
```

### Definition

**Lexical scope means a variable's accessibility is determined by where the code is written in the source, not by where it is called. The scope chain is the sequence of scopes the engine searches, from the current scope outward to the global scope, and the first matching name wins.**

### Points to Remember

- Lexical scope code ke structure par depend karta hai, call ki jagah par nahi.
- Lookup current scope se shuru hota hai aur bahar ki taraf chalta hai.
- Pehla matching variable milte hi search ruk jaati hai.
- Same naam ho to sabse paas wala jeetta hai (shadowing).
- Chain mein kuch nahi mila to `ReferenceError`.
- Bahar wala scope andar ke variables nahi dekh sakta.
- Lexical scope hi closures ka base hai (agla section).

---

## 5. Closures

### Explanation (Hinglish)

Pehle ek sawaal: Section 3 mein dekha ki function khatam hone par uska execution context hat jaata hai. To agar inner function bahar nikal jaaye aur baad mein call ho, kya wo outer function ke variables use kar sakta hai?

Haan, kar sakta hai. Yahi **closure** hai.

Inner function jab banta hai, tab wo apne bahar wale scope ke variables ka **link** apne saath rakh leta hai. Outer function khatam ho jaaye tab bhi wo link bana rehta hai.

Real-life example: tum doosre shehar chale gaye par tumhare phone mein ghar ke contacts saath aaye. Ghar nahi hai, par contacts tumhare paas hain.

```jsx
function outer() {
  let count = 0;

  return function inner() {
    count++;
    console.log(count);
  };
}

const counter = outer();

counter(); // 1
counter(); // 2
counter(); // 3
```

**Execution flow**

1. `outer()` call hota hai. `count` ko `0` mila.
2. `inner` function banta hai. Wo `count` ko use karta hai, isliye `count` se juda rehta hai.
3. `outer()` `inner` ko return karke khatam ho jaata hai. Normally `count` ko khatam ho jaana chahiye tha.
4. Par `inner` ab bhi `count` use kar sakta hai, isliye `count` zinda rehta hai.
5. `counter` ab `inner` function ko point karta hai.
6. Har `counter()` call usi `count` ko badhata hai: 1, 2, 3.

### Closure value nahi, binding capture karta hai

Closure variable ki value ki copy nahi leta. Wo **variable se hi juda rehta hai**. Isliye variable baad mein badle to closure ko naya value dikhta hai.

```jsx
function outer() {
  let value = 10;

  const inner = () => {
    console.log(value);
  };

  value = 20;

  return inner;
}

const fn = outer();
fn(); // 20
```

`inner` banne ke time `value` `10` tha, par closure ne `10` ki photo nahi li. Wo same variable ko dekhta hai, jiski current value `20` hai.

### Same call ke closures state share karte hain

```jsx
function createCounter() {
  let count = 0;

  return {
    increment() {
      count++;
    },
    getCount() {
      return count;
    },
  };
}

const counter = createCounter();

counter.increment();
counter.increment();

console.log(counter.getCount()); // 2
```

`increment` aur `getCount` dono same `count` variable ko use karte hain, isliye ek ka change doosre ko dikhta hai. Bahar se `counter.count` direct nahi mil sakta, ye **private state** hai.

### Alag calls ka alag state

```jsx
const a = createCounter();
const b = createCounter();

a.increment();
a.increment();
b.increment();

console.log(a.getCount(), b.getCount()); // 2 1
```

Har `createCounter()` call naya `count` banata hai. Isliye `a` aur `b` ek doosre se independent hain.

| Operation | `a` count | `b` count |
| --- | --- | --- |
| Shuruat | 0 | 0 |
| `a.increment()` | 1 | 0 |
| `a.increment()` | 2 | 0 |
| `b.increment()` | 2 | 1 |

### Closures ke practical uses

**1. Function factory:** ek template se alag-alag functions banana.

```jsx
function multiplier(factor) {
  return (n) => n * factor;
}

const double = multiplier(2);
const triple = multiplier(3);

console.log(double(5)); // 10
console.log(triple(5)); // 15
```

`double` ko `factor = 2` yaad hai aur `triple` ko `factor = 3`.

**2. `once`:** function sirf ek baar chale.

```jsx
function once(fn) {
  let done = false;
  let result;

  return function (...args) {
    if (!done) {
      done = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

const init = once(() => {
  console.log("run");
  return 5;
});

console.log(init(), init()); // "run" (sirf ek baar), phir 5 5
```

**3. `memoize`:** pehle ka result yaad rakhna.

```jsx
function memoize(fn) {
  const cache = new Map();

  return (n) => {
    if (cache.has(n)) return cache.get(n);
    const result = fn(n);
    cache.set(n, result);
    return result;
  };
}

const fib = memoize((n) => (n < 2 ? n : fib(n - 1) + fib(n - 2)));
console.log(fib(50)); // 12586269025
```

`cache` closure ke andar hai aur har call ke beech zinda rehta hai.

**4. `debounce`:** user ke rukne ke baad hi function chalao (search box mein useful).

```jsx
function debounce(fn, ms) {
  let timer;

  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

const search = debounce((q) => console.log("search:", q), 300);
search("a");
search("ab");
search("abc");
// 300ms baad sirf ek baar: "search: abc"
```

### Closures in loops: `var` vs `let`

**Problem: `var` ke saath**

```jsx
for (var i = 0; i < 3; i++) {
  setTimeout(() => {
    console.log(i);
  }, 100);
}
```

Output:

```
3
3
3
```

**Execution flow**

1. `var i` function-scoped hai, isliye poore loop mein sirf **ek** `i` hai.
2. Loop teen baar chalta hai aur har baar ek callback schedule karta hai. Callback abhi chalta nahi.
3. Loop khatam hone par `i = 3` ho chuka hai.
4. Ab callbacks chalte hain. Teeno usi ek `i` ko padhte hain, jo `3` hai.

**Fix 1: `let`.** `for` loop mein `let` har iteration ke liye naya `i` banata hai.

```jsx
for (let i = 0; i < 3; i++) {
  setTimeout(() => {
    console.log(i);
  }, 100);
}
```

Output:

```
0
1
2
```

**Fix 2: IIFE.** Har iteration ki value alag parameter mein pass karo.

```jsx
for (var i = 0; i < 3; i++) {
  ((i) => {
    setTimeout(() => console.log(i), 100);
  })(i);
}
```

Output:

```
0
1
2
```

Yahan problem closure ki nahi hai. Problem ye hai ki teeno callbacks **ek hi variable share** kar rahe the.

### Common misconceptions

1. **"Closure value ki copy leta hai."** Nahi, wo variable se juda rehta hai.
2. **"Closure sirf return kiye function mein hota hai."** Nahi. Har function closure hai. Callbacks aur event handlers bhi closures hain.
3. **"Closure memory leak karta hai."** Zaroori nahi. Jab tak closure zinda hai, uske variables zinda rehte hain. Closure ka koi reference na bache to garbage collector sab saaf kar deta hai.

### Definition

**A closure is a function together with its retained access to the variables of the scope where it was created, so it can use those variables even after the outer function has finished running. Closures keep access to the bindings themselves, not copies of their values.**

### Points to Remember

- Closure = function + uske bahar wale scope ke variables ka link.
- Outer function khatam hone ke baad bhi inner function ke use kiye hue variables zinda rehte hain.
- Closure binding capture karta hai, snapshot nahi. Variable badle to closure ko naya value dikhta hai.
- Same call ke closures state share karte hain. Alag calls ka state alag hota hai.
- Uses: private state, function factory, `once`, `memoize`, `debounce`.
- `var` + loop + async callback = sab callbacks ek hi variable dekhte hain (`3 3 3`). `let` se `0 1 2`.
- Closure sirf return kiye gaye functions tak limited nahi hai.
- Closure ka reference khatam ho jaaye to garbage collector variables saaf kar deta hai.

---

## 6. Callbacks aur Higher-Order Functions

### Explanation (Hinglish)

Function ek value hai (Section 1), isliye hum use dusre function ko de sakte hain ya function se return kar sakte hain.

- **Callback:** wo function jo argument ke roop mein diya jaata hai, taaki dusra function use baad mein call kare.
- **Higher-order function (HOF):** wo function jo ya to function ko argument mein leta hai, ya function return karta hai.

Real-life example: tum courier wale ko parcel dete ho aur kehte ho "delivery ke baad is number par call kar dena". Wo "call karna" callback hai. Courier wala higher-order function ki tarah kaam kar raha hai, jo sahi waqt par tumhara diya hua kaam chalata hai.

```jsx
function repeat(times, action) { // repeat = higher-order function
  for (let i = 0; i < times; i++) {
    action(i);                   // action = callback
  }
}

repeat(3, (i) => console.log("Hello", i));
```

Output:

```
Hello 0
Hello 1
Hello 2
```

**Execution flow**

1. `repeat(3, callback)` call hota hai. Arrow function `action` parameter mein aa jaata hai.
2. Loop `i = 0` par `action(0)` call karta hai, to callback "Hello 0" print karta hai.
3. Aise hi `i = 1` aur `i = 2` par.
4. Loop khatam, function khatam.

### Array ke built-in HOFs

```jsx
const nums = [1, 2, 3, 4, 5];

console.log(nums.map((n) => n * 2));              // [2, 4, 6, 8, 10]
console.log(nums.filter((n) => n % 2 === 0));     // [2, 4]
console.log(nums.reduce((acc, n) => acc + n, 0)); // 15
console.log(nums.find((n) => n > 3));             // 4
console.log(nums.some((n) => n > 4));             // true
console.log(nums.every((n) => n > 0));            // true
```

| Method | Kya karta hai |
| --- | --- |
| `map` | Har item badal kar naya array deta hai |
| `filter` | Condition pass karne wale items ka naya array deta hai |
| `reduce` | Saare items ko jod kar ek value deta hai |
| `find` | Pehla matching item deta hai |
| `some` / `every` | Koi ek / saare items condition pass karte hain ya nahi (true/false) |
| `forEach` | Har item par kaam karta hai, kuch return nahi karta |

### `map` khud bana ke samjho

```jsx
function myMap(arr, callback) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    result.push(callback(arr[i], i, arr));
  }
  return result;
}

console.log(myMap([1, 2, 3], (x) => x * 2)); // [2, 4, 6]
```

**Execution flow**

1. `result = []` banta hai.
2. Har item ke liye callback ko `(value, index, array)` diye jaate hain.
3. Callback ka return value `result` mein push hota hai.
4. Aakhir mein `result` return hota hai.

Dhyan rakho ki callback ko **teen** arguments milte hain. Ye baat neeche ke bug mein kaam aayegi.

`filter` aur `reduce` bhi isi tarah banaye ja sakte hain:

```jsx
function myFilter(arr, predicate) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    if (predicate(arr[i], i, arr)) result.push(arr[i]);
  }
  return result;
}

function myReduce(arr, reducer, initial) {
  let acc = initial;
  for (let i = 0; i < arr.length; i++) {
    acc = reducer(acc, arr[i], i, arr);
  }
  return acc;
}

console.log(myFilter([1, 2, 3, 4], (n) => n > 2));       // [3, 4]
console.log(myReduce([1, 2, 3, 4], (a, n) => a + n, 0)); // 10
```

### Function return karne wale HOFs

```jsx
function greaterThan(limit) {
  return (n) => n > limit;
}

console.log([1, 5, 10, 15].filter(greaterThan(8))); // [10, 15]
```

Yahan closure aur HOF saath kaam kar rahe hain: `greaterThan(8)` ek function return karta hai jise `limit = 8` yaad hai.

### Sync callback vs Async callback

**Sync callback:** usi call ke andar turant chalta hai (`map`, `filter`, `forEach`).

```jsx
console.log("pehle");
[1, 2].forEach((n) => console.log("callback", n));
console.log("baad mein");
```

Output:

```
pehle
callback 1
callback 2
baad mein
```

**Async callback:** baad mein chalta hai, jab stack khaali ho (`setTimeout`, events, network).

```jsx
console.log("pehle");
setTimeout(() => console.log("callback"), 0);
console.log("baad mein");
```

Output:

```
pehle
baad mein
callback
```

### Error-first callback aur callback hell

Purane Node.js mein convention tha: callback ka pehla argument error hota hai.

```jsx
function readData(id, callback) {
  setTimeout(() => {
    if (id < 0) callback(new Error("Invalid id"));
    else callback(null, { id });
  }, 100);
}

readData(1, (err, data) => {
  if (err) return console.log("Error:", err.message);
  console.log("Data:", data); // Data: { id: 1 }
});
```

Jab ek ke baad ek kaam karna ho, to callbacks ek ke andar ek nest hote jaate hain. Ise **callback hell** kehte hain:

```jsx
readData(1, (e1, a) => {
  readData(2, (e2, b) => {
    readData(3, (e3, c) => {
      console.log(a, b, c); // padhna mushkil, error handling baar-baar
    });
  });
});
```

Iska solution Promises aur async/await hain (alag notes mein).

### Common bugs

**Bug 1: `map(parseInt)`**

```jsx
console.log(["1", "2", "3"].map(parseInt)); // [1, NaN, NaN]
```

`map` callback ko `(value, index, array)` deta hai. `parseInt(value, radix)` ka doosra argument radix hai. Isliye asal mein ye calls hoti hain:

1. `parseInt("1", 0)` → `1`
2. `parseInt("2", 1)` → `NaN` (radix 1 valid nahi)
3. `parseInt("3", 2)` → `NaN` (binary mein `3` digit nahi hota)

Fix:

```jsx
console.log(["1", "2", "3"].map((s) => parseInt(s, 10))); // [1, 2, 3]
console.log(["1", "2", "3"].map(Number));                 // [1, 2, 3]
```

**Bug 2: khaali array par `reduce`**

```jsx
try {
  [].reduce((a, b) => a + b);
} catch (e) {
  console.log(e.name); // "TypeError" (initial value nahi di)
}

console.log([].reduce((a, b) => a + b, 0)); // 0
```

Hamesha `reduce` ko initial value do.

**Bug 3: `sort` bina comparator ke**

```jsx
console.log([10, 9, 1].sort());                // [1, 10, 9] (string ki tarah sort hua)
console.log([10, 9, 1].sort((a, b) => a - b)); // [1, 9, 10]
```

### Definition

**A callback is a function passed as an argument to be called later, and a higher-order function is a function that takes a function as an argument or returns a function. Built-ins like `map`, `filter` and `reduce` handle the looping, while the callback decides what happens to each item.**

### Points to Remember

- Callback = argument ke roop mein diya gaya function.
- Higher-order function = function leta hai ya function return karta hai.
- `map` naya array deta hai, `filter` chuna hua array, `reduce` ek value, `forEach` kuch nahi.
- Array callbacks ko `(value, index, array)` milta hai, isliye `map(parseInt)` galat result deta hai.
- `reduce` ko hamesha initial value do, warna khaali array par `TypeError`.
- `sort()` bina comparator ke string order se sort karta hai.
- Sync callback turant chalta hai. Async callback baad mein chalta hai.
- Callback hell ka solution Promises aur async/await hain.

---

## 7. Pure Functions aur Side Effects

### Explanation (Hinglish)

Calculator mein `2 + 3` dabao to hamesha `5` aata hai, kab bhi dabao. Aur calculator tumhare ghar ka kuch badalta nahi. Ye pure function ki tarah kaam karta hai.

Pure function ki 2 shartein hain:

1. **Same input → same output.** Output sirf arguments par depend karta hai (random, time, global variable, network par nahi).
2. **Koi side effect nahi.** Function bahar ki kisi cheez ko badalta nahi.

```jsx
function add(a, b) {
  return a + b;
}

console.log(add(2, 3)); // 5, hamesha
```

### Side effect kya hota hai?

Return value ke alawa function ka bahar ki duniya par koi bhi asar:

- Global variable badalna
- Argument ke object ya array ko mutate karna
- `console.log`, DOM update, file, network, database ka kaam
- `Math.random()` ya `Date.now()` jaisi badalti cheezein padhna

### Impure ko pure banana

**Example 1: bahari variable par depend**

```jsx
let taxRate = 0.1;

function priceWithTax(price) {
  return price * (1 + taxRate); // taxRate badla to output badlega
}

console.log(priceWithTax(100)); // 110
taxRate = 0.2;
console.log(priceWithTax(100)); // 120 (same input, alag output)
```

Pure version (sab kuch parameter se):

```jsx
function priceWithTax(price, taxRate) {
  return price * (1 + taxRate);
}

console.log(priceWithTax(100, 0.1)); // 110
console.log(priceWithTax(100, 0.2)); // 120
```

**Example 2: argument ko mutate karna**

Pure version (naya array return karo):

```jsx
function addItem(cart, item) {
  cart.push(item); // side effect: original array badal gaya
  return cart;
}

const cart = ["milk"];
addItem(cart, "bread");
console.log(cart); // ["milk", "bread"]
```

```jsx
function addItem(cart, item) {
  return [...cart, item];
}

const cart2 = ["milk"];
const next = addItem(cart2, "bread");

console.log(cart2); // ["milk"]
console.log(next);  // ["milk", "bread"]
```

**Example 3: random value**

```jsx
function rollDice() {
  return Math.floor(Math.random() * 6) + 1; // impure: har baar alag
}
```

Random value bahar se pass karo, to function pure aur testable ho jaata hai:

```jsx
function rollDice(random) {
  return Math.floor(random * 6) + 1;
}

console.log(rollDice(0.5));  // 4
console.log(rollDice(0.99)); // 6
```

### Pure functions kyun achhe hain?

- **Predictable:** output sirf input se tay hota hai.
- **Easy to test:** bina setup ke seedha test.
- **Cacheable:** same input ka result yaad rakh sakte ho (memoization, Section 5).
- **Safe:** kisi aur code ko tod nahi sakte.
- **React ke liye zaroori:** components aur reducers pure hone chahiye.

Reducer pure function ka classic example hai:

```jsx
function counterReducer(state, action) {
  switch (action.type) {
    case "increment":
      return { ...state, count: state.count + 1 };
    default:
      return state;
  }
}

const s0 = { count: 0 };
const s1 = counterReducer(s0, { type: "increment" });

console.log(s0.count, s1.count); // 0 1
```

### Side effects zaroori bhi hain

Screen par kuch dikhana, server se data lana: ye sab side effects hain, aur real app inke bina nahi chalti. Isliye strategy ye hai: **logic ko pure rakho, side effects ko alag patli layer mein rakho.**

```jsx
// Pure logic
function formatGreeting(name) {
  return `Hello, ${name}!`;
}

// Side effect sirf yahan
function showGreeting(name) {
  console.log(formatGreeting(name));
}

showGreeting("Riya"); // "Hello, Riya!"
```

### Pitfall: pure dikhta hai par nahi hai

```jsx
function sumAll(nums) {
  nums.sort(); // sort original array ko badal deta hai
  return nums.reduce((a, n) => a + n, 0);
}
```

Result sahi hai par argument mutate ho gaya. `push`, `sort`, `reverse`, `splice` original array badalte hain. Copy par kaam karo: `[...nums].sort()`.

### Definition

**A pure function depends only on its arguments and produces only its return value, so the same input always gives the same output. A side effect is any observable change outside the function, such as mutating arguments or globals, I/O, randomness or time.**

### Points to Remember

- Pure = same input → same output + koi side effect nahi.
- Side effects: bahari state badalna, argument mutate karna, I/O, DOM, `Math.random`, `Date.now`.
- Bahari variable ko parameter bana do to function pure ho jaata hai.
- Argument mutate mat karo. Naya object ya array return karo.
- Pure functions test karne, cache karne aur samajhne mein aasaan hote hain.
- React reducers aur components pure hone chahiye.
- Side effects zaroori hain, bas unhe alag patli layer mein rakho.
- `sort`, `reverse`, `splice` jaise mutating methods pure function ko impure bana dete hain.

---

## 8. `this` Keyword aur Invocation Rules

### Explanation (Hinglish)

`this` ek special keyword hai jo batata hai ki function **kis object ke liye** chal raha hai.

Sabse zaroori baat: **normal function mein `this` ka value tab tay hota hai jab function call hota hai.** Ye is baat se tay nahi hota ki function kahan likha gaya hai. Ye lexical scope se alag mechanism hai.

Real-life example: "main" shabd. Main bolun to "main" = mujhe. Tum bolo to "main" = tumhe. Shabd wahi hai, matlab bolne wale se badalta hai. `this` bhi isi tarah call karne wale se badalta hai.

### Function call karne ke 4 tareeke

**Rule 1: Default call (seedha `fn()`)**

```jsx
function show() {
  console.log(this);
}

show(); // non-strict: globalThis (browser mein window)
```

Strict mode mein seedhi call par `this` `undefined` hota hai:

```jsx
"use strict";

function showStrict() {
  console.log(this);
}

showStrict(); // undefined
```

Modules aur classes ka code by default strict mode mein hota hai.

**Rule 2: Method call (`obj.fn()`)**

Dot ke **baayein** wala object `this` banta hai:

```jsx
const user = {
  name: "Riya",
  greet() {
    console.log("Hi, " + this.name);
  },
};

user.greet(); // "Hi, Riya"
```

**Execution flow**

1. `user.greet()` property reference ke through call hua.
2. Dot ke baayein `user` hai, isliye `this = user`.
3. `this.name` = `"Riya"`.

Nested object mein sabse paas wala object milta hai:

```jsx
const a = { name: "A", inner: { name: "B", who() { return this.name; } } };
console.log(a.inner.who()); // "B"
```

**Rule 3: Explicit binding (`call`, `apply`, `bind`)**

Tum khud `this` batate ho (detail Section 9 mein):

```jsx
function intro() {
  return this.name;
}

console.log(intro.call({ name: "Sam" })); // "Sam"
```

**Rule 4: `new` binding**

`new` ke saath call karne par ek naya khaali object banta hai aur wahi `this` hota hai:

```jsx
function Person(name) {
  this.name = name;
}

const p = new Person("Riya");
console.log(p.name); // "Riya"
```

### Priority order

Jab ek se zyada rules lage hon:

**`new` > explicit (`call/apply/bind`) > method call (`obj.fn()`) > default**

```jsx
function who() {
  return this.name;
}

const obj = { name: "obj", who };

console.log(obj.who());                      // "obj"
console.log(obj.who.call({ name: "call" })); // "call" (explicit method call ko harata hai)
```

### Arrow function ka `this`

Arrow function ka apna `this` hota hi nahi. Wo jahan likha gaya hai, wahan ka `this` use karta hai (scope chain ki tarah). Isliye `call`, `apply`, `bind` ya `obj.fn()` se bhi arrow ka `this` nahi badalta.

```jsx
const user = {
  name: "Riya",

  greetLater() {
    setTimeout(() => {
      console.log(this.name);
    }, 100);
  },
};

user.greetLater(); // "Riya"
```

**Execution flow**

1. `user.greetLater()` normal method hai, to uska `this = user`.
2. Arrow callback apna `this` nahi banata, wo `greetLater` ka `this` use karta hai.
3. 100ms baad callback chalta hai aur wahi `this = user` use karta hai.
4. `"Riya"` print hota hai.

Arrow function ko object method banana galat hai:

```jsx
const o = {
  name: "o",
  arrowMethod: () => this.name, // this = bahar ka, o nahi
  normalMethod() {
    return this.name;
  },
};

console.log(o.normalMethod()); // "o"
```

### Sabse common bug: `this` kho jaana

```jsx
"use strict";

const user = {
  name: "Riya",
  greet() {
    return this === undefined ? "this gaya" : this.name;
  },
};

const g = user.greet;

console.log(user.greet()); // "Riya"
console.log(g());          // "this gaya"
```

Method ko object se alag karke variable mein rakho ya callback mein pass karo, to dot nahi rehta, aur `this` kho jaata hai.

`g()` seedhi call hai (Rule 1), isliye strict mode mein `this` `undefined` hai.

Callbacks mein bhi yehi hota hai:

```jsx
setTimeout(user.greet, 100); // function alag karke diya, this kho gaya
```

Ek aur example:

```jsx
"use strict";

const o = {
  f() {
    return this === o;
  },
};

console.log(o.f());      // true
console.log((o.f)());    // true
console.log((0, o.f)()); // false (comma expression function value nikaal leta hai, object se link toot jaata hai)
```

**Fix 1: `bind`**

```jsx
const bound = user.greet.bind(user);
console.log(bound()); // "Riya"
```

**Fix 2: arrow wrapper**

```jsx
setTimeout(() => user.greet(), 100); // dot ke saath call, this = user
```

### Normal function callback mein `this`

```jsx
"use strict";

const team = {
  name: "Dev",
  members: ["A", "B"],
  show() {
    this.members.forEach(function (m) {
      console.log(m, this); // callback seedha call hota hai, this = undefined
    });
  },
};

team.show();
// A undefined
// B undefined
```

Fix: arrow function use karo, jo `show` ka `this` use karega.

```jsx
const team2 = {
  name: "Dev",
  members: ["A", "B"],
  show() {
    this.members.forEach((m) => console.log(m, this.name));
  },
};

team2.show();
// A Dev
// B Dev
```

### Classes mein `this`

```jsx
class Counter {
  count = 0;

  inc() {
    this.count++;
    return this.count;
  }

  incArrow = () => {
    this.count++;
    return this.count;
  };
}

const c = new Counter();
const { inc, incArrow } = c;

console.log(c.inc());    // 1
console.log(incArrow()); // 2 (arrow field ka this hamesha c)

try {
  inc(); // alag karne par this = undefined (class strict mode mein hoti hai)
} catch (e) {
  console.log(e.name); // "TypeError"
}
```

React class components mein event handlers ko isi wajah se `bind` ya arrow field banana padta tha.

### Definition

**For a normal function, `this` is decided at call time by how the function is invoked: `new` creates a fresh object, `call/apply/bind` set it explicitly, `obj.fn()` sets it to `obj`, and a plain call gives `undefined` in strict mode (or the global object otherwise). An arrow function has no own `this` and uses the one from its surrounding scope.**

### Points to Remember

- `this` call ke tareeke se tay hota hai, function likhne ki jagah se nahi. Arrow function isse alag hai.
- 4 rules: default, method call, explicit, `new`.
- Priority: `new` > explicit > method call > default.
- Seedhi call par strict mode mein `this` `undefined`, non-strict mode mein global object.
- `obj.fn()` mein dot ke baayein wala sabse paas ka object `this` hota hai.
- Method ko variable mein rakhne ya callback mein dene par `this` kho jaata hai.
- Fix: `bind`, arrow wrapper, ya (class mein) arrow field.
- Arrow function `call/apply/bind` se bhi apna `this` nahi badalta.
- Arrow function ko object ka method mat banao.
- `this` aur lexical scope alag mechanisms hain.

---

## 9. `call()`, `apply()`, `bind()`

### Explanation (Hinglish)

Teeno ka kaam ek hi hai: function ko **explicitly** batana ki `this` kya hoga. Farak ye hai ki function kab chalta hai aur arguments kaise dete ho.

| Method | Function kab chalta hai | Arguments | Result |
| --- | --- | --- | --- |
| `fn.call(thisArg, a, b)` | Turant | Alag-alag (comma se) | Function ka result |
| `fn.apply(thisArg, [a, b])` | Turant | Array mein | Function ka result |
| `fn.bind(thisArg, a)` | Baad mein | Alag-alag (kuch pehle se bhare ja sakte hain) | Naya function |

Yaad rakhne ka tareeka: **A**pply = **A**rray, **C**all = **C**omma, **B**ind = naya function jo **B**aad mein chalega.

### `call()`

```jsx
function greet(city, country) {
  return `${this.name} from ${city}, ${country}`;
}

const user = { name: "Riya" };

console.log(greet.call(user, "Noida", "India")); // "Riya from Noida, India"
```

**Execution flow**

1. `greet.call(user, "Noida", "India")` function ko turant chalata hai.
2. Pehla argument `user` `this` ban jaata hai.
3. Baaki arguments `city` aur `country` mein jaate hain.

### `apply()`

```jsx
console.log(greet.apply(user, ["Noida", "India"])); // "Riya from Noida, India"
```

Sirf arguments array mein dene ka farak hai. Pehle `apply` ka bada use array ko arguments ki tarah dena tha:

```jsx
const nums = [1, 5, 3];

console.log(Math.max.apply(null, nums)); // 5
console.log(Math.max(...nums));          // 5 (aaj ke code mein spread use karo)
```

`Math.max` ko `this` ki zaroorat nahi, isliye `null` diya.

### `bind()`

`bind` function ko chalata nahi, ek **naya function** return karta hai jisme `this` fix ho chuka hota hai.

```jsx
const boundGreet = greet.bind(user, "Noida");

console.log(boundGreet("India")); // "Riya from Noida, India"
console.log(boundGreet.name);     // "bound greet"
```

**Execution flow**

1. `greet.bind(user, "Noida")` naya function banata hai. `this = user` aur `city = "Noida"` pehle se fix.
2. Original `greet` badalta nahi.
3. `boundGreet("India")` call hone par original `greet` chalta hai: `this = user`, `city = "Noida"`, `country = "India"`.

`bind` ka sabse bada use `this` kho jaane wali problem solve karna hai (Section 8):

```jsx
const obj = {
  name: "obj",
  show() {
    return this.name;
  },
};

const fixed = obj.show.bind(obj);
console.log(fixed()); // "obj"
```

### Partial application

`bind` mein `this` ke baad ke arguments pehle se bhar sakte ho:

```jsx
function multiply(a, b) {
  return a * b;
}

const double = multiply.bind(null, 2);

console.log(double(5));     // 10
console.log(double.length); // 1 (ab ek hi parameter baaki hai)
```

### Method borrowing

Doosre ka method udhaar lekar chalana:

```jsx
const person1 = { name: "Riya", hello() { return "Hi " + this.name; } };
const person2 = { name: "Sam" };

console.log(person1.hello.call(person2)); // "Hi Sam"
```

Array-jaisi cheez par array method chalana:

```jsx
const arrayLike = { 0: "a", 1: "b", length: 2 };
const arr = Array.prototype.slice.call(arrayLike);

console.log(arr);                // ["a", "b"]
console.log(Array.isArray(arr)); // true
```

### `bind` ke special rules

**1. Bound `this` replace nahi hota.**

```jsx
function who() {
  return this.name;
}

const first = who.bind({ name: "first" });
const second = first.bind({ name: "second" });

console.log(second());                    // "first"
console.log(first.call({ name: "call" })); // "first"
```

Ek baar bind ho gaya to baad ka `bind`, `call` ya `apply` `this` ko nahi badalta.

**2. `new` bound `this` ko harata hai.**

```jsx
function Point(x, y) {
  this.x = x;
  this.y = y;
}

const BoundPoint = Point.bind({ ignored: true }, 1);
const pt = new BoundPoint(2);

console.log(pt.x, pt.y);          // 1 2
console.log(pt instanceof Point); // true
```

**3. Arrow function par `this` nahi badalta.** Arrow ka `this` lexical hota hai, isliye `call/apply/bind` use ignore karte hain.

**4. `call(null)` ka `this`.** Non-strict mode mein global object ban jaata hai, strict mode mein `null` hi rehta hai.

```jsx
function sloppy() {
  return this === globalThis;
}

function strictFn() {
  "use strict";
  return this;
}

console.log(sloppy.call(null));   // true
console.log(strictFn.call(null)); // null
```

### Common bug: `call` ko callback ki jagah dena

```jsx
setTimeout(function () {
  console.log(this.name);
}.call({ name: "Riya" }), 100);
```

Yahan `.call(...)` function ko **turant chala deta hai**. Uska return value `undefined` hai, to `setTimeout` ko callback ki jagah `undefined` milta hai. Callback baad mein chalana ho to `bind` use karo:

```jsx
setTimeout(
  function () {
    console.log(this.name);
  }.bind({ name: "Riya" }),
  100
);
```

### Khud ka `bind` (interview mein poochha jaata hai)

```jsx
Function.prototype.myBind = function (context, ...presetArgs) {
  const fn = this;

  return function (...laterArgs) {
    return fn.apply(context, [...presetArgs, ...laterArgs]);
  };
};

function add(a, b) {
  return this.base + a + b;
}

const addTo10 = add.myBind({ base: 10 }, 1);
console.log(addTo10(2)); // 13
```

**Execution flow**

1. `add.myBind({ base: 10 }, 1)` call hota hai. `this` (yahan `add` function) `fn` mein save hota hai.
2. Naya function return hota hai, jo `context` aur `presetArgs` ko closure se yaad rakhta hai.
3. `addTo10(2)` par `fn.apply(context, [1, 2])` chalta hai, yaani `add` ko `this = { base: 10 }`, `a = 1`, `b = 2` milta hai.
4. `10 + 1 + 2 = 13`.

Ye simple version hai (`new` ke saath bound function ko sahi nahi sambhalta). Asli idea: **bind = closure + apply.**

### Definition

**`call()` and `apply()` invoke a function immediately with a specified `this` value (arguments passed individually for `call`, as an array for `apply`), while `bind()` returns a new function with `this` (and optionally some arguments) permanently fixed.**

### Points to Remember

- `call` = turant chalta hai + arguments comma se. `apply` = turant chalta hai + arguments array mein. `bind` = naya function, baad mein chalta hai.
- `Math.max.apply(null, arr)` ki jagah aaj `Math.max(...arr)` likhte hain.
- `bind` original function ko modify nahi karta.
- Bound function ka `this` baad ke `bind`, `call`, `apply` se replace nahi hota.
- `new` bound `this` ko override kar deta hai.
- Arrow function ka lexical `this` in methods se nahi badalta.
- `bind` se partial application hoti hai (`multiply.bind(null, 2)`).
- `setTimeout(fn.call(obj), ms)` galat hai kyunki wo `fn` ko turant chala deta hai. `fn.bind(obj)` use karo.
- `bind` ek closure + `apply` hai.

---

## 10. Recursion aur Stack Overflow

### Explanation (Hinglish)

**Recursion** matlab function khud ko call kare, har baar ek **chhoti problem** ke saath.

Real-life example: Russian dolls. Badi doll kholo to andar chhoti doll, usse kholo to usse bhi chhoti, jab tak sabse chhoti doll (jo khulti nahi) na mil jaaye. Har step mein kaam wahi hai, bas size chhota hota jaata hai, aur ek jagah ruk jaana hai.

Recursion ke 2 zaroori hisse:

1. **Base case:** wo condition jahan function ruk jaata hai.
2. **Recursive case:** function khud ko chhoti problem ke saath call karta hai.

```jsx
function countdown(n) {
  if (n === 0) {
    console.log("Khatam!");
    return;
  }

  console.log(n);
  countdown(n - 1);
}

countdown(3);
```

Output:

```
3
2
1
Khatam!
```

**Execution flow**

1. `countdown(3)`: `n` zero nahi hai, `3` print karo, `countdown(2)` call karo.
2. `countdown(2)`: `2` print karo, `countdown(1)` call karo.
3. `countdown(1)`: `1` print karo, `countdown(0)` call karo.
4. `countdown(0)`: base case mil gaya. "Khatam!" print karo aur return.
5. Ab ek-ek karke saare calls return hote hain (stack khaali hota hai).

### Factorial

`n! = n × (n-1)!` aur `0! = 1`.

```jsx
function factorial(n) {
  if (n <= 1) return 1;          // base case
  return n * factorial(n - 1);   // recursive case
}

console.log(factorial(5));  // 120
console.log(factorial(20)); // 2432902008176640000
console.log(factorial(25)); // 1.5511210043330986e+25 (bahut bada number, exponent form mein)
```

**`factorial(3)` stack ke saath**

| Step | Kya hota hai |
| --- | --- |
| 1 | `factorial(3)` → `3 * factorial(2)` ka wait karta hai |
| 2 | `factorial(2)` → `2 * factorial(1)` ka wait karta hai |
| 3 | `factorial(1)` → base case, `1` return |
| 4 | `factorial(2)` ko `1` mila → `2 * 1 = 2` return |
| 5 | `factorial(3)` ko `2` mila → `3 * 2 = 6` return |

Pehle calls neeche utarti hain (stack bharta hai), phir results upar wapas aate hain (stack khaali hota hai). Ye Section 3 ka call stack hai.

### Sum examples

```jsx
function sumTo(n) {
  if (n === 0) return 0;
  return n + sumTo(n - 1);
}

console.log(sumTo(5)); // 15

function sumArray(arr) {
  if (arr.length === 0) return 0;
  const [first, ...rest] = arr;
  return first + sumArray(rest);
}

console.log(sumArray([1, 2, 3, 4])); // 10
```

### Fibonacci: naive recursion kyun slow hai

```jsx
function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}

console.log(fib(10)); // 55
```

Problem: wahi sub-problems baar-baar solve hote hain. `fib(20)` ke liye lagbhag **21,891 calls** hoti hain, aur `n` badhne par calls bahut tezi se badhti hain.

Solution: **memoization** (Section 5):

```jsx
const memoFib = (() => {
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

console.log(memoFib(50)); // 12586269025
```

JavaScript numbers `2^53` tak hi exact hote hain, isliye `fib(79)` se aage result exact nahi rehta. Bahut bade `n` ke liye `BigInt` use karo.

### Nested data par recursion

Jab data khud nested ho (folder ke andar folder, comments ke andar replies), recursion natural fit hai:

```jsx
function flatten(arr) {
  const result = [];

  for (const item of arr) {
    if (Array.isArray(item)) {
      result.push(...flatten(item));
    } else {
      result.push(item);
    }
  }

  return result;
}

console.log(flatten([1, [2, [3, [4]], 5]])); // [1, 2, 3, 4, 5]
```

(Built-in option: `arr.flat(Infinity)`.)

### Common bugs

**1. Base case bhool jaana**

```jsx
function broken(n) {
  return n + broken(n - 1); // kabhi nahi rukta
}

try {
  broken(5);
} catch (e) {
  console.log(e.name, "-", e.message);
  // RangeError - Maximum call stack size exceeded
}
```

**2. Recursive call ka `return` bhool jaana**

```jsx
function sumToBad(n) {
  if (n === 0) return 0;
  n + sumToBad(n - 1); // return nahi likha
}

console.log(sumToBad(3)); // undefined
```

**3. Problem chhoti nahi ho rahi**

```jsx
function loop(n) {
  if (n === 0) return;
  loop(n); // n same hai, base case kabhi nahi aayega
}
```

### Stack Overflow

Har recursive call call stack par ek naya context jodti hai (Section 3). Bahut gehri recursion, chahe logic sahi ho, limit paar kar sakti hai:

```jsx
function sum(n) {
  return n === 0 ? 0 : n + sum(n - 1);
}

console.log(sum(5000)); // 12502500

try {
  sum(1000000);
} catch (e) {
  console.log(e.name); // "RangeError"
}
```

Asli limit engine par depend karti hai. Aam taur par kuch hazaar se lekar lagbhag 10 hazaar frames.

### Tail Call Optimization (TCO): ek common misconception

**Tail call** wo hai jahan recursive call function ka **aakhri kaam** ho:

```jsx
function sumTail(n, acc = 0) {
  if (n === 0) return acc;
  return sumTail(n - 1, acc + n); // aakhri kaam: tail call
}
```

ES6 standard TCO define karta hai (stack frame reuse, stack nahi badhta). Lekin **V8 (Chrome aur Node.js) mein ye implement nahi hai**, isliye `sumTail(100000)` Node mein bhi `RangeError` deta hai. Sirf Safari (JavaScriptCore) isko support karta hai. Production code mein TCO par bharosa mat karo.

### Gehri recursion ke alternatives

**1. Loop** (sabse simple aur tez):

```jsx
function sumLoop(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) total += i;
  return total;
}

console.log(sumLoop(1000000)); // 500000500000
```

**2. Trampoline:** function khud ko call karne ki jagah agla step ek function ki shakal mein return karta hai, aur ek loop use chalata hai. Stack gehra nahi hota.

```jsx
const trampoline = (fn) => (...args) => {
  let result = fn(...args);
  while (typeof result === "function") {
    result = result();
  }
  return result;
};

const sumT = trampoline(function step(n, acc = 0) {
  return n === 0 ? acc : () => step(n - 1, acc + n);
});

console.log(sumT(100000)); // 5000050000
```

**3. Explicit stack:** apna array stack bana kar recursion ko loop mein badal do (DFS mein common hai).

### Kab recursion, kab loop?

| Recursion achhi hai | Loop achha hai |
| --- | --- |
| Tree ya nested structure (folders, DOM, JSON) | Simple counting ya summing |
| Divide and conquer (merge sort, binary search) | Bahut gehra (lakhon) iteration |
| Backtracking (permutations, puzzles) | Performance zaroori ho |

### Definition

**Recursion is a technique where a function solves a problem by calling itself on a smaller version of the problem until a base case stops it. Every pending call occupies a call stack frame, so a missing base case or very deep recursion causes `RangeError: Maximum call stack size exceeded`.**

### Points to Remember

- Recursion = function khud ko chhoti problem par call karta hai.
- Do cheezein zaroori: base case aur recursive case (jo base case ki taraf badhe).
- Har call stack par ek frame jodti hai, isliye gehri recursion se `RangeError` aata hai.
- Aam bugs: base case bhoolna, `return` bhoolna, problem chhoti na karna.
- Naive `fib` bahut slow hai (`fib(20)` mein ~21,891 calls). Memoization se fast.
- JavaScript numbers `2^53` tak exact hain, bade factorial ya fibonacci mein precision ki dikkat (BigInt use karo).
- V8 mein tail call optimization nahi hai, tail-recursive code bhi overflow kar sakta hai.
- Gehri recursion ke liye loop, trampoline ya explicit stack use karo.
- Tree, folder, JSON jaise nested data ke liye recursion natural hai.

---

## 11. Final Revision

### Core Mental Models

1. **Function:** reusable code block jo ek value bhi hai. Declaration poori hoist hoti hai, expression mein sirf variable.
2. **Arrow Function:** apna `this`, `arguments` nahi, `new` nahi.
3. **Parameters/Arguments:** parameter = naam, argument = value. Default sirf `undefined` par lagta hai.
4. **Execution Context:** har call ke liye banta hai. Creation phase mein hoisting, execution phase mein code chalta hai.
5. **Call Stack:** LIFO. Call = push, return = pop.
6. **Lexical Scope:** variable access code ke structure se tay hota hai, call ki jagah se nahi.
7. **Scope Chain:** lookup current scope se bahar ki taraf chalta hai.
8. **Closure:** function + bahar ke scope ke variables ka link. Binding capture hoti hai, copy nahi.
9. **Callback aur HOF:** function leta ya return karta hai. `map(parseInt)` jaise bugs yaad rakho.
10. **Pure Function:** same input → same output, koi side effect nahi.
11. **`this`:** call ke tareeke se tay hota hai: `new` > explicit > method call > default.
12. **`call/apply/bind`:** `this` ko explicitly set karte hain. `bind` naya function deta hai.
13. **Recursion:** base case + chhoti problem. Gehri recursion se stack overflow.

### Quick Summary Table

| Topic | Ek line mein |
| --- | --- |
| Function ke tareeke | Declaration poori hoist, expression mein sirf variable, arrow ka apna `this` nahi |
| Parameters | Default sirf `undefined` par, rest jama karta hai, spread failata hai |
| Execution Context / Call Stack | Har call ka alag context, LIFO stack, overflow par `RangeError` |
| Lexical Scope | Scope likhne ki jagah se tay hota hai |
| Closure | Function bahar ke variables se juda rehta hai, binding capture hoti hai |
| Callbacks / HOF | Functions values hain, `map/filter/reduce` ke bugs yaad rakho |
| Pure Functions | Same input → same output, side effects alag rakho |
| `this` | Call ke tareeke se tay hota hai |
| `call/apply/bind` | Explicit `this`, `bind` naya function deta hai |
| Recursion | Base case zaroori, gehri recursion mein overflow |

### The Most Important Distinction

**Lexical scope variable lookup tay karta hai (function kahan likha gaya). Normal function ka `this` call ke tareeke se tay hota hai (function kaise call hua). Arrow function `this` bahar ke scope se leta hai. Closure function ko uske bahar ke scope ke variables tak access deta hai, even after outer function khatam ho jaaye.**

[Questions:](Functions%20and%20Execution/Questions%203fa8f1161e6680119592f08e8d0754f7.md)