# Variables, Types, and Scope

# Variables, Types, and Scope — Hinglish Deep-Dive Notes

> **Goal:** JavaScript ke variables, types aur scope ka ek saaf mental model banana, taaki rules ratne na padein aur "yeh aisa kyun hua?" ka jawab khud nikal sako.
> 

## Contents

1. `var`, `let`, aur `const`
2. Global, function, aur block scope
3. Hoisting aur Temporal Dead Zone
4. Primitive aur reference values
5. Data types, `null`, `undefined`, aur `NaN`
6. Type coercion, truthy/falsy values, `==`, `===`
7. `Object.is()` aur equality edge cases
8. Mutation, immutability, aur shared references
9. Shallow copying aur deep copying

---

## Topic 1: `var`, `let`, aur `const`

### Teen keywords, teen alag rules

Variable banane ke JavaScript mein teen tareeke hain: `var`, `let` aur `const`. Teeno ka basic kaam ek hi hai: ek **naam** ko ek **value** se jodna, yaani ek **binding** banana. Yaad rakho, variable koi box nahi hai, wo naam aur value ke beech ka jodd hai.

Farak sirf teen sawaalon ke jawab mein hai:

1. Yeh binding **kahan tak dikhti hai?** (scope)
2. Isse **dobara declare** kiya ja sakta hai ya nahi?
3. Isse **reassign** kiya ja sakta hai ya nahi?

### `var` — purana tareeka

ES6 (2015) se pehle sirf `var` hi tha. Iske teen khaas rules hain.

**1. Function scoped:** `var` block (`{}`) ko nahi maanta. Wo sirf function ki boundary maanta hai.

```jsx
function demo() {
  if (true) {
    var a = 1;
  }
  console.log(a); // 1  ← block ke bahar bhi dikh raha hai
}

demo();
```

**2. Dobara declare ho sakta hai:** koi error nahi aata, aur isi wajah se bugs chhup jaate hain.

```jsx
var user = "Riya";
// ... 200 lines baad kisi aur ne wahi naam phir likh diya ...
var user = "Rahul";   // ✅ koi warning nahi, purani value chupchap badal gayi
console.log(user);    // "Rahul"
```

**3. `undefined` ke saath hoist hota hai:** declaration se pehle use karo to error nahi aata, `undefined` milta hai (iski poori kahani Topic 3 mein hai).

```jsx
console.log(x);   // undefined
var x = 5;
```

Ek aur baat: browser ke classic `<script>` mein top-level par `var x = 1` likhne se `window.x` bhi ban jaata hai. `let` aur `const` aisa nahi karte. (ES modules aur Node ke files mein top-level `var` global object par nahi lagta, wahan module scope hota hai.)

> **Paribhasha (Apt definition):** `var` declares a function-scoped binding that can be redeclared and reassigned, is hoisted and initialized to `undefined`, and (in a classic browser script's top level) also becomes a property of the global object.
> 

### `let` — block scoped aur reassign ho sakne wala

`let` ES6 mein aaya, `var` ki dikkatein door karne ke liye.

```jsx
let count = 1;
count = 2;           // ✅ reassign allowed

let count = 3;       // ❌ SyntaxError: Identifier 'count' has already been declared
```

`let` **block scoped** hai. Jis `{}` mein declare hua, wahin tak dikhta hai:

```jsx
if (true) {
  let b = 2;
  console.log(b);    // 2
}
console.log(b);      // ❌ ReferenceError: b is not defined
```

Aur `let` declaration se pehle access karne par error deta hai (TDZ, Topic 3).

> **Paribhasha (Apt definition):** `let` declares a block-scoped binding that can be reassigned but not redeclared in the same scope, and that cannot be accessed before its declaration is executed.
> 

### `const` — block scoped aur reassign nahi ho sakta

`const` bhi `let` ki tarah block scoped hai, par uski binding **dobara kisi aur value se nahi jodi ja sakti**. Isliye declare karte hi value dena zaroori hai.

```jsx
const city;           // ❌ SyntaxError: Missing initializer in const declaration

const PI = 3.14159;
PI = 3;               // ❌ TypeError: Assignment to constant variable.
```

Ek bahut common galatfehmi: **`const` ka matlab "value badal nahi sakti" nahi hai. Matlab hai "binding badal nahi sakti".**

```jsx
const user = { name: "Riya" };

user.name = "Rahul";     // ✅ allowed, object ke andar ka data badla
user = { name: "Sam" };  // ❌ TypeError, binding ko naye object se jodne ki koshish
```

Object ko sach mein badalne se rokna ho to `Object.freeze` chahiye (Topic 8 mein).

> **Paribhasha (Apt definition):** `const` declares a block-scoped binding that must be initialized and can never be reassigned. It protects the binding, not the value, so an object held in a `const` can still be mutated.
> 

### Loop mein sabse bada farak

Yeh teeno ka sabse famous fark loops mein dikhta hai:

```jsx
const fns1 = [];
for (var i = 0; i < 3; i++) {
  fns1.push(() => i);
}
console.log(fns1.map((f) => f()));   // [3, 3, 3]

const fns2 = [];
for (let j = 0; j < 3; j++) {
  fns2.push(() => j);
}
console.log(fns2.map((f) => f()));   // [0, 1, 2]
```

Kyun? `var i` poore function mein **ek hi binding** hai. Loop khatam hote tak wo `3` ho chuki hoti hai, aur teeno arrow functions usi ek `i` ko dekhte hain. `let j` ke saath har iteration ko **apni nayi binding** milti hai, isliye har function apna alag `j` yaad rakhta hai. (Yeh closures ka classic example hai, uski kahani aage Functions wale notes mein aayegi.)

Aur `const` ke saath:

```jsx
for (const x of [1, 2]) {
  console.log(x);          // ✅ 1, 2 — har iteration mein nayi const binding
}

for (const k = 0; k < 2; k++) { }   // ❌ TypeError: Assignment to constant variable.
```

`for...of` mein har round nayi binding banti hai, isliye `const` chalta hai. Classic `for` mein `k++` reassign hai, isliye `const` fail ho jaata hai.

### Teeno ek table mein

|  | `var` | `let` | `const` |
| --- | --- | --- | --- |
| Scope | Function | Block | Block |
| Dobara declare | ✅ | ❌ | ❌ |
| Reassign | ✅ | ✅ | ❌ |
| Declaration se pehle access | `undefined` milta hai | `ReferenceError` (TDZ) | `ReferenceError` (TDZ) |
| Declare karte hi value zaroori | Nahi | Nahi | Haan |
| Browser script top-level par `window` property | Haan | Nahi | Nahi |

### Kab kaunsa use karein?

- **Default `const`.** Zyadatar variables kabhi reassign nahi hote. `const` padhne waale ko batata hai ki "yeh binding nahi badlegi".
- **`let` tab jab reassign zaroori ho**, jaise loop counter ya accumulator.
- **`var` naye code mein avoid karo.** Purane code ko samajhne ke liye uske rules jaanna kaafi hai.

### Closure (is topic ka nichod)

> **Paribhasha (Apt definition):** `var`, `let` and `const` all create bindings between a name and a value; they differ in scope (function vs block), in whether the binding can be redeclared or reassigned, and in how they behave before initialization. Modern code defaults to `const`, uses `let` when reassignment is needed, and avoids `var`.
> 

### Yaad rakhne wale points

- Teeno bindings banate hain. Variable koi box nahi hota.
- `var` function scoped hai, `let` aur `const` block scoped hain.
- `var` dobara declare ho sakta hai, `let` aur `const` nahi.
- `const` binding ko lock karta hai, object ke andar ke data ko nahi.
- `const` ke liye declare karte hi value dena zaroori hai.
- Loop mein `var` ek shared binding banata hai, `let` har iteration ke liye nayi binding banata hai.
- Default `const` likho, zaroorat padne par `let`, aur `var` se bacho.

---

## Topic 2: Global, function, aur block scope

### Scope kya hai?

Scope ko ek **ghar ke kamron** ki tarah socho. Kamre ke andar baitha insaan kamre ki cheezein bhi dekh sakta hai aur ghar ke hall ki bhi. Par hall mein khada insaan kamre ke andar ki cheezein nahi dekh sakta. Yaani **andar wala bahar dekh sakta hai, bahar wala andar nahi.**

Technically: **scope wo region hai jahan ek identifier (naam) visible aur use karne layak hota hai.**

JavaScript mein teen mukhya scopes hain: global, function, aur block.

### 1. Global scope

Jo cheez kisi function ya block ke bahar declare hoti hai, wo global scope mein hoti hai, aur program ke har hisse se dikhti hai.

```jsx
const appName = "Notes App";   // global

function showName() {
  console.log(appName);        // ✅ function ke andar se bhi dikh raha hai
}

showName();                    // "Notes App"
```

Global scope ki dikkat yeh hai ki sab kuch ek hi jagah hota hai, to **naam takraane ka khatra** rehta hai. Isliye global variables kam se kam rakhne chahiye.

Global object ko `globalThis` kehte hain (browser mein `window`, Node mein `global`).

### 2. Function scope

Function ke andar declare hui cheezein (parameters, `var`, `let`, `const`, inner functions) function ke bahar nahi dikhti. Aur **har call par naya scope** banta hai.

```jsx
function calculate() {
  const tax = 18;
  var discount = 10;
  return tax + discount;
}

calculate();
console.log(tax);        // ❌ ReferenceError: tax is not defined
console.log(discount);   // ❌ ReferenceError: discount is not defined
```

### 3. Block scope

`{}` ke andar `let`, `const` aur `class` ki bindings us block tak seemit rehti hain. `if`, `for`, `while`, `try/catch` ya akele `{}` blocks, sab block scope banate hain.

```jsx
{
  let a = 1;
  const b = 2;
  var c = 3;
}

console.log(a);   // ❌ ReferenceError
console.log(b);   // ❌ ReferenceError
console.log(c);   // 3 ← var block ko ignore karta hai
```

Block scope ka fayda: variable sirf utni der zinda rehta hai jitni zaroorat hai.

```jsx
for (let i = 0; i < 3; i++) {
  // i sirf is loop ke andar hai
}
console.log(i);   // ❌ ReferenceError
```

### Lookup ki direction: andar se bahar

Jab tum koi naam use karte ho, JavaScript pehle **current scope** mein dhundhta hai, na mile to **ek level bahar**, fir aur bahar, global tak. Is rasta ko scope chain kehte hain (iski poori kahani Functions wale notes mein aayegi).

```jsx
const level1 = "global";

function outer() {
  const level2 = "outer";

  function inner() {
    const level3 = "inner";
    console.log(level3, level2, level1);   // "inner" "outer" "global"
  }

  inner();
  console.log(level3);                      // ❌ ReferenceError (bahar se andar nahi dikhta)
}

outer();
```

### Shadowing: andar ka naam bahar ke naam ko "dhak" deta hai

```jsx
const name = "Global";

function greet() {
  const name = "Local";     // yeh naya, alag binding hai
  console.log(name);        // "Local"
}

greet();
console.log(name);          // "Global" — bahar wala bilkul nahi badla
```

Inner `name` ne outer `name` ko **shadow** kiya. Dono alag bindings hain, isliye ek ka badlav doosre ko nahi chhoota.

### Accidental global: bina declare kiye assign karna

```jsx
function setup() {
  leaked = 5;          // koi let/const/var nahi likha
}

setup();
console.log(typeof leaked);   // "number" ← sloppy mode mein global ban gaya!
```

Normal (sloppy) mode mein JavaScript chupchap ek global bana deta hai. Strict mode (`"use strict"`), ES modules aur classes ke andar yeh `ReferenceError` deta hai, jo bugs pakadne ke liye acchi baat hai.

```jsx
function setup() {
  "use strict";
  leaked = 5;          // ❌ ReferenceError: leaked is not defined
}
```

### Module scope

ES modules mein file ka top-level **global nahi, module scope** hota hai. Matlab ek file ke variables doosri file ko tab tak nahi dikhte jab tak `export`/`import` na ho.

### Purana trick: IIFE se scope banana

Block scope aane se pehle log ek function turant chalakar private scope banate the (IIFE, Immediately Invoked Function Expression):

```jsx
(function () {
  var secret = "andar hi rahega";
})();

console.log(typeof secret);   // "undefined"
```

Ab `{ let ... }` se yahi kaam aasaani se ho jaata hai, par purane code mein IIFE bahut dikhta hai.

### Teeno ek table mein

| Scope | Kaun banata hai | Kaun see karta hai |
| --- | --- | --- |
| Global | Top-level declarations | Poora program |
| Function | Har function call | Function ke andar ka code (aur uske inner functions) |
| Block | `{}` ke andar `let`, `const`, `class` | Sirf wo block (aur uske andar ke blocks) |

### Closure (is topic ka nichod)

> **Paribhasha (Apt definition):** *Scope* is the region of code where an identifier is visible. JavaScript has global scope (top-level), function scope (each function call) and block scope (`{}` for `let`, `const` and `class`); lookups go from the innermost scope outward, so inner code can see outer bindings but not the reverse, and an inner binding with the same name *shadows* the outer one.
> 

### Yaad rakhne wale points

- Andar wala bahar dekh sakta hai, bahar wala andar nahi.
- `var` function scoped hai, `let`, `const` aur `class` block scoped hain.
- Har function call naya function scope banata hai.
- Naam dhundhna hamesha current scope se shuru hota hai aur bahar ki taraf badhta hai.
- Shadowing mein inner aur outer alag bindings hote hain.
- Bina `let`/`const`/`var` ke assign karne par sloppy mode mein accidental global ban jaata hai, strict mode mein error aata hai.
- Global variables kam rakho, naam takraane ka khatra rehta hai.

---

## Topic 3: Hoisting aur Temporal Dead Zone

### Pehle ek mithak todte hain

Aksar kaha jaata hai: "Hoisting matlab declarations code mein upar chali jaati hain." **Yeh sach nahi hai.** Code kahin move nahi hota. Asli baat yeh hai ki JavaScript code chalane se pehle ek **taiyaari (creation) phase** chalata hai, jisme wo saari declarations ko dekh leta hai aur unki bindings bana leta hai. Phir **execution phase** mein code line by line chalta hai.

Isko ek **classroom** ki tarah socho. Class shuru hone se pehle teacher attendance register mein sab bachchon ke naam pehle se likh leta hai (**bindings creation**). Phir class chalti hai, aur har bachcha apni baari aane par "present" bolta hai (**initialization**, jab declaration line execute hoti hai).

- **`var`** wale bachche ke naam ke saath teacher turant "absent" (`undefined`) likh deta hai. Tum use bulao to jawab aata hai: `undefined`.
- **`let`/`const`** wale bachche ke naam ke aage "abhi aaya nahi" likha hota hai. Uski baari aane se pehle usse baat karna **mana hai**. Zabardasti ki to `ReferenceError`. Yehi **Temporal Dead Zone (TDZ)** hai.

### `var` ka hoisting

```jsx
console.log(x);   // undefined
var x = 10;
console.log(x);   // 10
```

Creation phase mein `x` ki binding bani aur `undefined` se initialize ho gayi. Isliye pehla `console.log` bina error ke `undefined` print karta hai. Execution phase mein `x = 10` hone par value badli.

### Function declarations: poori tarah hoist hoti hain

Function declaration ka **naam aur body dono** creation phase mein ready ho jaate hain. Isliye function ko define karne se pehle bhi call kar sakte ho.

```jsx
sayHi();   // ✅ "Hi!" — kaam karta hai

function sayHi() {
  console.log("Hi!");
}
```

### Function expressions: variable ke rules follow karte hain

Jab function ko variable mein rakhte ho, to wo variable apne `var`/`let`/`const` ke rules se hoist hota hai. Function body **hoist nahi hoti**.

```jsx
greetVar();   // ❌ TypeError: greetVar is not a function
var greetVar = function () { console.log("Hello"); };
```

`greetVar` ki binding `undefined` ke saath ban chuki thi, aur `undefined()` call karne par "not a function" aata hai.

```jsx
greetLet();   // ❌ ReferenceError: Cannot access 'greetLet' before initialization
let greetLet = function () { console.log("Hello"); };
```

Yahan binding TDZ mein thi. Arrow functions bhi isi tarah variable ke rules follow karte hain.

### `let`, `const`, `class` aur TDZ

`let`, `const` aur `class` bhi **hoist hote hain** (unki bindings creation phase mein ban jaati hain). Par wo **uninitialized** rehte hain jab tak execution declaration line tak na pahunche. Creation se initialization tak ka yeh gap **Temporal Dead Zone** hai.

```jsx
console.log(y);   // ❌ ReferenceError: Cannot access 'y' before initialization
let y = 20;

new Person();     // ❌ ReferenceError: Cannot access 'Person' before initialization
class Person {}
```

TDZ tab khatam hota hai jab declaration line **execute** hoti hai, sirf parse hone par nahi.

### TDZ ka ek dilchasp pehlu: shadowing

```jsx
let name = "Outer";

function show() {
  console.log(name);   // ❌ ReferenceError!
  let name = "Inner";
}

show();
```

Tum soch sakte ho ki wo bahar wala `"Outer"` print karega. Par function ke andar bhi `let name` hai, to function ki apni `name` binding creation phase mein ban gayi aur abhi TDZ mein hai. JavaScript bahar nahi dekhta, seedha error deta hai.

### `typeof` aur TDZ

```jsx
typeof neverDeclared;   // "undefined" — jo declare hi nahi hua uspe typeof safe hai
```

```jsx
typeof inTdz;           // ❌ ReferenceError (TDZ mein typeof bhi nahi bachata)
let inTdz = 1;
```

Pehle zamane mein `typeof` ko "hamesha safe" maana jaata tha. TDZ ne is rule mein ek apvaad bana diya.

### Default parameters mein bhi TDZ

```jsx
function f(a = b, b) { }
f();   // ❌ ReferenceError: Cannot access 'b' before initialization
```

Parameters left se right initialize hote hain. `a` ka default `b` ko use kar raha hai, par `b` abhi initialize nahi hua.

### Ek tricky edge case: function vs `var` ka mukabla

```jsx
function test() {
  console.log(typeof foo);   // "function"
  var foo = 1;
  function foo() {}
}

test();
```

Creation phase mein function declarations pehle initialize hoti hain. Same naam ka `var foo` banta to hai, par wo already-initialized function ko `undefined` se overwrite nahi karta. Isliye `typeof foo` `"function"` aata hai. Execution phase mein `foo = 1` chalne par hi value badalti hai.

### TDZ hai kyun?

TDZ **bugs pakadne ke liye** hai. `var` ke saath "declare karne se pehle use kar liya aur `undefined` mil gaya" jaise chupe hue bug aate the. TDZ aise galat order ko seedha error bana deta hai. `const` ke liye bhi yeh zaroori hai: agar `const` pehle `undefined` hota aur baad mein value milti, to wo "kabhi na badalne wala" kaise rehta?

### Summary table

| Declaration | Creation phase mein | Declaration se pehle access |
| --- | --- | --- |
| `var` | Binding banti hai, `undefined` se initialize | `undefined` |
| `let` / `const` | Binding banti hai, uninitialized | `ReferenceError` (TDZ) |
| `class` | Binding banti hai, uninitialized | `ReferenceError` (TDZ) |
| Function declaration | Binding banti hai, function body ke saath initialize | Kaam karta hai |
| Function expression | Us variable ke rules | `var`: `TypeError`, `let`/`const`: `ReferenceError` |

### Closure (is topic ka nichod)

> **Paribhasha (Apt definition):** *Hoisting* is the observable result of the creation phase, in which JavaScript creates bindings for all declarations in a scope before running any code: `var` bindings are initialized to `undefined`, function declarations are initialized with their body, and `let`, `const` and `class` bindings stay uninitialized. The *Temporal Dead Zone* is the span between a `let`/`const`/`class` binding's creation and the execution of its declaration, during which any access throws a `ReferenceError`.
> 

### Yaad rakhne wale points

- Hoisting ka matlab code ka upar jaana nahi, bindings ka pehle se ban jaana hai.
- `var` `undefined` ke saath hoist hota hai, `let`/`const`/`class` hoist hote hain par uninitialized (TDZ).
- Function declaration poori tarah hoist hoti hai, isliye define karne se pehle call ho sakti hai.
- Function expression ya arrow function variable ke rules follow karta hai: `var` ke saath `TypeError`, `let`/`const` ke saath `ReferenceError`.
- TDZ declaration line execute hone par khatam hota hai.
- Inner scope mein same naam ka `let` ho to bahar wala variable bhi TDZ error se nahi bachta.
- `typeof` undeclared naam par `"undefined"` deta hai, par TDZ wale naam par `ReferenceError`.
- TDZ ek feature hai: galat order wale bugs ko chupne nahi deta.

---

## Topic 4: Primitive aur reference values

### Do tarah ki values

JavaScript ki har value ya to **primitive** hoti hai ya **reference (object)**. Copy karte waqt, compare karte waqt aur function ko dete waqt kya hoga, yeh is farak se hi decide hota hai.

|  | Primitive | Reference (Object) |
| --- | --- | --- |
| Kaun | string, number, bigint, boolean, undefined, null, symbol | object, array, function, Date, Map, Set, RegExp... |
| Copy karne par | Value ki copy banti hai | Reference ki copy banti hai |
| Compare hota hai | Value se | Reference se (kya yeh wahi object hai?) |
| Andar se badal sakta hai? | Nahi (immutable) | Haan (mutable) |

### Primitives: value seedhe copy hoti hai

```jsx
let a = 10;
let b = a;
b = 20;

console.log(a, b);   // 10 20
```

Isko **photocopy** ki tarah socho. Tumne apne notes ki photocopy kisi ko di. Wo usme kuch bhi likhe, tumhare original par asar nahi padta.

### Primitives immutable hote hain

"Immutable" ka matlab hai primitive value ko **andar se badla nahi ja sakta**. Strings is cheez ka sabse accha example hain:

```jsx
let s = "abc";
s[0] = "x";            // chupchap ignore ho jaata hai
console.log(s);        // "abc"

s = s.toUpperCase();   // naya string bana, aur s ko us naye string se jod diya
console.log(s);        // "ABC"
```

Strict mode mein `s[0] = "x"` seedha `TypeError: Cannot assign to read only property '0' of string 'abc'` deta hai.

Dhyan do: variable `s` reassign ho sakta hai, par string `"abc"` khud kabhi nahi badli. `toUpperCase()` ne ek **naya string** banaya. Strings ke saare methods yahi karte hain.

### Reference values: reference copy hota hai

Object banane par variable ke paas object ka **reference** hota hai (ek tarah ka address). Copy karne par wahi reference copy hota hai, object nahi.

Isko **Google Doc ke link** ki tarah socho. Link doosre ko bhej diya, par document ek hi hai. Koi bhi edit kare, dono ko dikhega.

```jsx
const a = { score: 10 };
const b = a;           // reference copy hua, object ek hi hai

b.score = 20;
console.log(a.score);  // 20
```

### Compare karna: value se ya reference se?

```jsx
console.log("hi" === "hi");        // true  — primitive hai, value same hai

const p = { x: 1 };
const q = { x: 1 };
const r = p;

console.log(p === q);              // false — content same, par do alag objects
console.log(p === r);              // true  — ek hi object ke do reference
```

### Function ko dete waqt: reference ki copy jaati hai

JavaScript hamesha **pass-by-value** hai. Primitive ke case mein value ki copy jaati hai, aur object ke case mein **reference ki copy** jaati hai. Isi wajah se function object ko **mutate** kar sakta hai, par bahar wali binding ko **reassign** nahi kar sakta.

```jsx
function changeName(person) {
  person.name = "Rahul";        // mutation: wahi object badla, bahar bhi dikhega
}

function replacePerson(person) {
  person = { name: "Sam" };     // reassignment: sirf local parameter naye object par gaya
}

const user = { name: "Riya" };

changeName(user);
console.log(user.name);   // "Rahul"

replacePerson(user);
console.log(user.name);   // "Rahul"  ← replacePerson ka koi asar nahi
```

Aur primitive ke saath:

```jsx
function increment(n) {
  n++;
}

let count = 1;
increment(count);
console.log(count);   // 1  ← function ne apni copy badli
```

### Primitives par methods kaise chalte hain?

`"abc".toUpperCase()` likhte ho, to sawaal uthta hai: primitive ke paas method kahan se aaya? JavaScript us waqt **temporarily ek wrapper object** banata hai, method chalata hai, aur phir wrapper hata deta hai. Tumhari original value primitive hi rehti hai.

`new String("abc")` jaise constructors se **sach mein ek object** ban jaata hai, jise use karne se bachna chahiye:

```jsx
typeof "abc"               // "string"
typeof new String("abc")   // "object"
new String("a") === "a"    // false  (ek object hai, ek primitive)
```

### Stack aur heap ke baare mein ek note

Kai jagah kaha jaata hai ki "primitives stack mein rehte hain aur objects heap mein". Yeh ek **simplified picture** hai. Engine ke andar asli storage alag ho sakta hai. Behavior samajhne ke liye yeh model kaafi hai: **"primitive ki value copy hoti hai, object ka reference copy hota hai."**

### Closure (is topic ka nichod)

> **Paribhasha (Apt definition):** Primitive values (string, number, bigint, boolean, undefined, null, symbol) are immutable, copied by value and compared by value; reference values (objects, arrays, functions) are accessed through references, so copying or passing them copies the reference, and two such values are equal only if they refer to the same object.
> 

### Yaad rakhne wale points

- Primitive copy karne par naya, independent value milta hai.
- Object copy karne par sirf reference copy hota hai, object ek hi rehta hai.
- Strings immutable hain: `s[0] = "x"` kuch nahi karta, aur `toUpperCase()` jaise methods naya string return karte hain.
- `===` primitives ko value se, objects ko reference se compare karta hai.
- JavaScript hamesha pass-by-value hai. Objects ke case mein reference ki copy jaati hai.
- Function argument object ko mutate kar sakta hai, par caller ki binding reassign nahi kar sakta.
- `new String()`, `new Number()` jaise wrapper constructors use mat karo.

---

## Topic 5: Data types, `null`, `undefined`, aur `NaN`

### JavaScript ke 8 types

| Type | Example | `typeof` ka result |
| --- | --- | --- |
| Undefined | `undefined` | `"undefined"` |
| Null | `null` | `"object"` (purana bug) |
| Boolean | `true`, `false` | `"boolean"` |
| Number | `42`, `3.14`, `NaN`, `Infinity` | `"number"` |
| BigInt | `10n` | `"bigint"` |
| String | `"hi"` | `"string"` |
| Symbol | `Symbol("id")` | `"symbol"` |
| Object | `{}`, `[]`, functions, `Date` | `"object"` (functions ke liye `"function"`) |

Pehle saat **primitive** hain, aur aakhri **Object** hai.

### `typeof` ke chhote-moti jhatke

```jsx
typeof null            // "object"    ← JavaScript ke shuruaati design ka bug
typeof NaN             // "number"    ← NaN number type ki hi value hai
typeof []              // "object"    ← array alag type nahi, object hai
typeof function () {}  // "function"  ← function bhi object hai, par typeof alag batata hai
typeof class {}        // "function"
typeof new Date()      // "object"
```

Sahi checks:

```jsx
Array.isArray([])      // true   ← array pehchanne ka sahi tareeka
x === null             // true agar x null hai (typeof se nahi hoga)
```

### `undefined`: "yahan value abhi mili hi nahi"

`undefined` aksar **JavaScript khud** deta hai, jab kahin kuch nahi milta:

```jsx
let a;                       // declare kiya, value nahi di
console.log(a);              // undefined

const obj = {};
console.log(obj.missing);    // undefined (aisi property hai hi nahi)

function f(x) { return x; }
console.log(f());            // undefined (argument diya hi nahi)

function g() { }
console.log(g());            // undefined (return statement nahi hai)
```

### `null`: "jaan-boojhkar khaali"

`null` aksar **programmer** likhta hai, ye batane ke liye ki "is jagah abhi koi value nahi hai."

```jsx
let selectedUser = null;     // abhi koi user select nahi hua
```

Ek form ki tarah socho. `undefined` ka matlab hai "yeh sawaal abhi bhara hi nahi gaya." `null` ka matlab hai "yeh sawaal bhara gaya hai, aur jawab hai: koi nahi."

### `undefined` aur `null` mein farak

|  | `undefined` | `null` |
| --- | --- | --- |
| Kaun deta hai | Zyadatar JavaScript | Zyadatar programmer |
| `typeof` | `"undefined"` | `"object"` (quirk) |
| `Number(x)` | `NaN` | `0` |
| JSON mein | Key hat jaati hai | `null` ke roop mein rehta hai |
| Default parameter | Default value lag jaati hai | Default **nahi** lagti |
| `==` se compare | `null == undefined` → `true` |  |

```jsx
function greet(name = "Guest") {
  return "Hi " + name;
}

greet(undefined);   // "Hi Guest"  ← default laga
greet(null);        // "Hi null"   ← null ek value maani gayi, default nahi laga

JSON.stringify({ a: undefined, b: null });   // '{"b":null}'
```

### `||` aur `??` ka farak

`||` **har falsy value** par fallback deta hai. `??` sirf **`null` aur `undefined`** par.

```jsx
0 || 10          // 10    ← 0 falsy hai, isliye fallback aa gaya
0 ?? 10          // 0     ← 0 valid value hai, null/undefined nahi
"" ?? "x"        // ""
null ?? "d"      // "d"
```

Jab `0` ya `""` valid value ho sakti hai (jaise quantity ya khaali text), tab `??` use karo.

### `NaN`: ek chhoti si yaad

`NaN` ka matlab hai Not-a-Number, yaani invalid number result (jaise `0 / 0` ya `Number("abc")`). Iska type `"number"` hai, aur ye khud se bhi barabar nahi hota (`NaN === NaN` → `false`). Check karne ke liye `Number.isNaN(x)` use karo. Poori kahani Topic 7 mein hai.

### Number ke kuch quirks

JavaScript ke saare numbers (BigInt ko chhodke) **64-bit floating point** hote hain. Isse kuch ajeeb baatein nikalti hain:

```jsx
0.1 + 0.2                              // 0.30000000000000004
0.1 + 0.2 === 0.3                      // false
Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON   // true ← floating point compare ka sahi tareeka

Number.MAX_SAFE_INTEGER                // 9007199254740991
2 ** 53 === 2 ** 53 + 1                // true ← is limit ke baad precision kho jaati hai

1 / 0                                  // Infinity
-1 / 0                                 // -Infinity
```

Bahut bade integers ke liye **BigInt** use hota hai (number ke aage `n` lagao):

```jsx
const big = 9007199254740993n;         // exact rehta hai
10n + 1;                               // ❌ TypeError: Cannot mix BigInt and other types
10n + 1n;                              // 11n ✅
```

### `Symbol` ek line mein

`Symbol` ek **unique** value banata hai. `Symbol("a") === Symbol("a")` hamesha `false` hota hai. Aksar object ke private-jaise keys banane mein kaam aata hai.

### "Value missing hai ya nahi" kaise check karein?

```jsx
x === undefined               // sirf undefined
x === null                    // sirf null
x == null                     // null YA undefined, dono (ek accepted use of ==)
typeof x === "undefined"      // undeclared variable par bhi safe
```

Aur nested property mein error se bachne ke liye **optional chaining**:

```jsx
const user = {};

console.log(user.address.city);    // ❌ TypeError: Cannot read properties of undefined (reading 'city')
console.log(user.address?.city);   // undefined ✅ error nahi aaya
```

### Closure (is topic ka nichod)

> **Paribhasha (Apt definition):** JavaScript has seven primitive types (Undefined, Null, Boolean, Number, BigInt, String, Symbol) and one Object type. `undefined` means a value was never provided, `null` means an intentional absence, and `NaN` is a Number-type value representing an invalid numeric result. `typeof null` returning `"object"` is a historical quirk, and numbers are 64-bit floats, so decimal arithmetic can be inexact.
> 

### Yaad rakhne wale points

- 7 primitive types aur 1 Object type. Arrays, functions, dates sab Object hain.
- `typeof null` `"object"` deta hai (quirk), `typeof NaN` `"number"`, `typeof function(){}` `"function"`.
- Array check karne ke liye `Array.isArray()`, `null` check ke liye `x === null`.
- `undefined` = "kuch mila nahi", `null` = "jaan-boojhkar khaali".
- Default parameter sirf `undefined` par lagta hai, `null` par nahi.
- `??` sirf `null`/`undefined` par fallback deta hai, `||` har falsy value par.
- `0.1 + 0.2 !== 0.3`. Floating point compare ke liye epsilon use karo.
- `Number.MAX_SAFE_INTEGER` ke baad precision jaati hai, bade integers ke liye BigInt.
- Nested data ke liye `?.` use karo, taaki `undefined.property` ka error na aaye.

---

## Topic 6: Type coercion, truthy/falsy values, `==`, `===`

### Coercion kya hai? (recap)

Jab ek operation mein alag-alag types milte hain, JavaScript values ko **fixed rules** ke hisaab se ek type se doosre mein badalta hai. Isko **type coercion** kehte hain. Teen target types hote hain: **Number, String, Boolean**.

- **Explicit coercion:** tum khud badalte ho, jaise `Number("5")`, `String(5)`, `Boolean(0)`.
- **Implicit coercion:** JavaScript apne aap badalta hai, jaise `"5" * 2`.

Coercion **random nahi** hota. Specification mein har operator ka algorithm likha hai.

### Conversion cheat sheet

**Number mein convert (`Number(value)`):**

| Value | Result |
| --- | --- |
| `"42"` | `42` |
| `"  12  "` | `12` (aage-peeche ke spaces hat jaate hain) |
| `""` | `0` |
| `"12px"` | `NaN` |
| `"0x10"` | `16` |
| `true` / `false` | `1` / `0` |
| `null` | `0` |
| `undefined` | `NaN` |
| `[]` | `0` |
| `[5]` | `5` |
| `[1, 2]` | `NaN` |
| `{}` | `NaN` |

Ek chhota note: `parseInt("12px")` `12` deta hai (jahan tak valid characters hain wahan tak padhta hai), jabki `Number("12px")` `NaN` deta hai.

**String mein convert (`String(value)`):**

```jsx
String(null)        // "null"
String(undefined)   // "undefined"
String(true)        // "true"
String([1, 2])      // "1,2"
String([])          // ""
String({})          // "[object Object]"
```

### Boolean mein convert: truthy aur falsy

Sirf **8 values falsy** hain. Baaki sab kuch **truthy** hai.

**Falsy list:** `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`

**Chauka dene wale truthy cases:**

```jsx
Boolean("0")                // true   ← non-empty string hai
Boolean("false")            // true   ← non-empty string hai
Boolean([])                 // true   ← khaali array bhi object hai
Boolean({})                 // true
Boolean(function () {})     // true
Boolean(new Boolean(false)) // true   ← wrapper object hai
```

Yaad rakhne ka asaan tareeka: **falsy ki list chhoti hai (8). Jo isme nahi, wo truthy.**

### `+` operator ke rules

1. Agar **koi bhi operand string** hai, to `+` **concatenation** karta hai.
2. Warna wo **number addition** karta hai.
3. Evaluation **left se right** hota hai.

```jsx
1 + 2 + "3"      // "33"   (pehle 1+2=3, fir 3+"3")
"1" + 2 + 3      // "123"  (pehle "1"+2="12", fir "12"+3)
"5" + 2          // "52"
true + true      // 2
[] + []          // ""
[] + {}          // "[object Object]"
```

Baaki arithmetic operators (`-`, `*`, `/`, `%`, `**`) **hamesha number** par kaam karte hain:

```jsx
"5" - 2          // 3
"5" * "2"        // 10
```

**Unary `+`** kisi bhi value ko number mein badalne ka chhota tareeka hai:

```jsx
+"5"             // 5
+""              // 0
+[]              // 0
+{}              // NaN
+true            // 1
+null            // 0
+undefined       // NaN
```

### Objects ka primitive banna

Object ko `+` ya string ke context mein use karte ho, to JavaScript pehle usse primitive mein badalta hai. Iske liye wo `valueOf()` aur `toString()` ko try karta hai. Kaun pehle chalega, wo context par depend karta hai:

- **Number ya default context** (`+`, , ): pehle `valueOf()`, na ho to `toString()`.
- **String context** (template literal, `String(obj)`): pehle `toString()`.

```jsx
const o = { valueOf() { return 42; } };

o + 1;        // 43               ← valueOf use hua
o * 2;        // 84
`${o}`;       // "[object Object]" ← template literal ne toString use kiya
```

Arrays ka `toString()` elements ko comma se jodta hai, isliye `[1, 2] + [3]` ka result `"1,23"` aata hai. `Date` ek special case hai: usme default context bhi string ban jaata hai, isliye `new Date() + 1` string concatenation karta hai.

### Truthy/falsy kaam mein kaise aata hai

`if (value)` ke andar JavaScript value ko Boolean banata hai. Isme ek common bug:

```jsx
const count = 0;

if (count) {
  // ❌ 0 falsy hai, yeh block nahi chalega, chahe 0 valid count ho
}

if (count !== undefined) {
  // ✅ jab 0 valid ho, tab seedha compare karo
}
```

`&&`, `||` aur `??` **boolean nahi, asli operand return karte hain**:

```jsx
"a" && "b"      // "b"    pehla truthy hai, to doosra return
"" && "b"       // ""     pehla falsy hai, to wahi return (doosra dekha hi nahi)
0 || "x"        // "x"    pehla falsy hai, to doosra return
"" || null      // null
null ?? "d"     // "d"
```

Isse do common patterns bante hain:

```jsx
const name = input || "Guest";          // default value (par 0 ya "" bhi replace ho jaayenge)
const city = user && user.address;      // guard: user hai tabhi aage badho
```

Doosre operand ko **short-circuit** karke skip bhi kar diya jaata hai, isliye side effects wala code wahan nahi chalta.

### Comparison operators (`<`, `>`, `<=`, `>=`) bhi coerce karte hain

```jsx
"10" < "9"        // true   ← dono strings, dictionary order mein compare ("1" < "9")
10 < "9"          // false  ← ek number hai, to "9" number ban gaya: 10 < 9
null >= 0         // true   ← relational operators null ko 0 bana dete hain
null > 0          // false
null == 0         // false  ← par == ka rule alag hai, wo null ko number nahi banata!
undefined >= 0    // false  ← undefined NaN ban jaata hai
```

Yeh `null >= 0` waali pehli hai: `>=` coerce karta hai, jabki `==` mein `null` sirf `undefined` ke barabar hota hai. Isiliye `null >= 0` `true` hai par `null == 0` `false`.

### `==` aur `===` ek jhalak mein

- **`===` (strict):** type aur value dono same hone chahiye. Koi coercion nahi.
- **`==` (loose):** type alag ho to pehle coerce karta hai, fir compare.

```jsx
5 === "5"     // false
5 == "5"      // true
0 == ""       // true
0 === ""      // false
```

Rule of thumb: **default `===` use karo.** Ek hi jagah `==` accepted hai: `x == null` (null aur undefined dono pakadne ke liye). Dono ke edge cases (`NaN`, `-0`, `Object.is`) agle topic mein detail se aayenge.

### Closure (is topic ka nichod)

> **Paribhasha (Apt definition):** *Type coercion* is JavaScript converting values between Number, String and Boolean according to fixed specification rules: `+` concatenates if either operand is a string and otherwise adds, other arithmetic operators convert to numbers, objects become primitives via `valueOf()`/`toString()`, and in a Boolean context only the eight falsy values (`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`) become `false`. Logical operators return one of their operands rather than a Boolean.
> 

### Yaad rakhne wale points

- Coercion fixed rules se hota hai, random nahi.
- Falsy sirf 8 hain: `false`, `0`, `0`, `0n`, `""`, `null`, `undefined`, `NaN`. Baaki sab truthy (`"0"`, `"false"`, `[]`, `{}` bhi).
- `+` ke ek bhi side par string ho to concatenation, nahi to addition. Evaluation left se right.
- , , `/`, `%` hamesha number banate hain.
- `Number("12px")` `NaN` deta hai, `parseInt("12px")` `12`.
- Objects primitive banne ke liye `valueOf()`/`toString()` use karte hain, context ke hisaab se order badalta hai.
- `&&`, `||`, `??` boolean nahi, asli value return karte hain.
- `"10" < "9"` string compare hai (true), `10 < "9"` number compare (false).
- `null >= 0` `true` hai par `null == 0` `false`.
- Default `===` use karo. `x == null` ek accepted exception hai.

---

## Topic 7: `Object.is()` aur equality edge cases

> Topic 6 mein humne `==` aur `===` ki jhalak dekhi thi. Ab dekhte hain ki `NaN`, `-0` aur objects ke saath equality kaise kaam karti hai, aur `Object.is()` kab alag jawab deta hai.
> 

### Section 1: Equality ke teen tareeke — pehle ek jhalak

#### Sawaal simple hai, jawab thoda ulajha hua

"Kya yeh do values barabar hain?" Yeh sawaal har program mein baar-baar aata hai. Par JavaScript mein iske teen alag jawab ho sakte hain, kyunki "barabar" ki teen alag definitions hain:

| Tareeka | Naam | Ek line mein |
| --- | --- | --- |
| `==` | Loose equality | Type alag ho to pehle convert (coerce) karo, fir compare karo |
| `===` | Strict equality | Type aur value dono same hone chahiye, koi conversion nahi |
| `Object.is()` | SameValue | Kya yeh do values bilkul identical hain? |

Zyadatar cases mein `===` aur `Object.is()` ka jawab same aata hai. Farak sirf kuch edge cases mein dikhta hai, aur yeh poora topic unhi edge cases ke baare mein hai.

#### `===` ka recap

```jsx
5 === 5        // true
5 === "5"      // false (type alag hai)
"a" === "a"    // true (strings value se compare hoti hain)
```

`===` pehle type dekhta hai. Type alag hai to seedha `false`. Type same hai to value compare karta hai. Bas itna.

#### `==` ka recap

```jsx
5 == "5"       // true ("5" ko number banaya, fir compare kiya)
```

`==` pehle dono values ko ek common type mein convert karta hai, fir compare karta hai. Yeh conversion kaise hota hai, uski kahani Section 7 mein aayegi.

> **Paribhasha (Apt definition):** JavaScript has three equality comparisons: `==` (loose equality, which coerces types before comparing), `===` (strict equality, which requires the same type and value with no coercion), and `Object.is()` (SameValue comparison, which asks whether two values are identical). They agree on most inputs and differ only on specific edge cases.
> 

---

### Section 2: `===` bhi kabhi-kabhi "jhooth" bolta hai

#### Do edge cases jahan `===` ka jawab ajeeb lagta hai

```jsx
NaN === NaN    // false  ← ek value khud ke barabar nahi?
+0 === -0      // true   ← do alag cheezein, par barabar?
```

Dono results pehli nazar mein galat lagte hain:

- `NaN` apne aap se bhi barabar nahi nikla.
- `+0` aur `0` alag hain (aage dekhenge), par `===` unhe barabar bata raha hai.

`Object.is()` inhi do jagah `===` se alag jawab deta hai:

```jsx
Object.is(NaN, NaN)   // true
Object.is(0, -0)      // false
```

Baaki har jagah `Object.is()` aur `===` ka jawab same hota hai.

| Comparison | `===` | `Object.is()` |
| --- | --- | --- |
| `NaN` vs `NaN` | `false` | `true` |
| `+0` vs `-0` | `true` | `false` |
| Baaki sab | same | same |

Ab dono edge cases ko ek-ek karke samajhte hain.

> **Paribhasha (Apt definition):** `===` and `Object.is()` give identical results for every pair of values except two: `NaN` vs `NaN` (`===` says `false`, `Object.is()` says `true`) and `+0` vs `-0` (`===` says `true`, `Object.is()` says `false`).
> 

---

### Section 3: `NaN` — jo khud se bhi barabar nahi

#### `NaN` kya hai?

`NaN` ka matlab hai **Not-a-Number**, yaani ek aisi numeric value jo koi valid number nahi hai. Yeh tab banta hai jab koi math operation ka koi meaningful result nahi hota:

```jsx
0 / 0                // NaN
Number("abc")        // NaN
parseInt("xyz")      // NaN
Math.sqrt(-1)        // NaN
undefined + 1        // NaN
```

Ek funny baat: `NaN` ka type khud `"number"` hai.

```jsx
typeof NaN   // "number"
```

Yaani "Not-a-Number" ek number type ki hi special value hai.

#### `NaN !== NaN` kyun hai?

Socho do students ne alag-alag galat answer likhe. Ek ne `0 / 0` nikala, doosre ne `"abc"` ko number banane ki koshish ki. Dono ke answers "invalid" hain, par kya dono ek hi galat answer hain? Nahi. Dono alag-alag tareeke se fail hue the.

IEEE 754 standard (jo almost har language ke floating-point numbers ka rulebook hai) yahi rule banata hai: **`NaN` kisi bhi value ke barabar nahi hota, khud ke bhi nahi.** JavaScript is rule ko follow karta hai.

```jsx
NaN === NaN      // false
NaN == NaN       // false
NaN !== NaN      // true
```

#### Toh `NaN` ko check kaise karein?

Ek galti bahut log karte hain:

```jsx
if (value === NaN) {
  // ❌ yeh kabhi true nahi hoga
}
```

Kyunki `NaN === NaN` hamesha `false` hai, yeh condition kabhi nahi chalegi. Sahi tareeke:

```jsx
Number.isNaN(NaN)       // true   ✅ sabse clear tareeka
Object.is(value, NaN)   // true   ✅ yeh bhi kaam karta hai
value !== value         // true   ✅ trick: sirf NaN khud se alag hota hai
```

#### Purana `isNaN()` ek jaal hai

Global `isNaN()` pehle value ko number mein **convert** karta hai, fir check karta hai. Isliye wo kuch ajeeb results deta hai:

```jsx
isNaN("hello")          // true   ← "hello" ko number banaya to NaN aaya
Number.isNaN("hello")   // false  ← "hello" khud NaN nahi, wo ek string hai

isNaN(undefined)        // true
Number.isNaN(undefined) // false
```

`Number.isNaN()` koi conversion nahi karta. Wo sirf poochta hai: "kya yeh value sach mein `NaN` hai?" Isliye hamesha `Number.isNaN()` use karo.

> **Paribhasha (Apt definition):** `NaN` is a numeric value representing an invalid number result, and by the IEEE 754 rule it is not equal to any value, including itself. To detect it reliably use `Number.isNaN(x)` or `Object.is(x, NaN)`, never `x === NaN`, and prefer `Number.isNaN()` over the global `isNaN()`, which coerces its argument first.
> 

---

### Section 4: `+0` aur `0` — ek zero ke do roop

#### JavaScript mein zero do tarah ka hota hai

IEEE 754 mein zero ke do versions hote hain: **`+0`** aur **`-0`**. Dono "zero" hain, par unme ek chhota sa farak chhupa hai: value zero tak positive side se pahunchi ya negative side se.

Socho speedometer `0` dikha raha hai. Par gaadi aage rukte hue zero pe aayi thi ya peeche? Wo direction ka hint `-0` mein bacha reh jaata hai.

Isse sabse saaf tareeke se dekha ja sakta hai:

```jsx
1 / 0     // Infinity
1 / -0    // -Infinity
```

Dono "zero" se divide ho rahe hain, par answers ulte hain. Yeh `-0` ke hone ka asli saboot hai.

#### `0` banta kaise hai?

```jsx
-0                    // seedha likh do
0 * -1                // -0
-5 * 0                // -0
-5 % 5                // -0
Math.round(-0.4)      // -0 (negative number ko zero tak round kiya)
```

Yaani agar tum kabhi negative numbers ke saath calculation kar rahe ho, to `-0` chupchap aa sakta hai.

#### `===` ko farak nahi dikhta, `Object.is()` ko dikhta hai

```jsx
0 === -0             // true   ← === ke liye dono "zero" hain
Object.is(0, -0)     // false  ← Object.is ke liye dono alag hain
Object.is(-0, -0)    // true
Object.is(0, 0)      // true
```

#### `0` ko dhundhna aur uska chupna

- `0` ko detect karne ka tareeka:

```jsx
Object.is(x, -0)             // true agar x sach mein -0 hai
x === 0 && 1 / x < 0         // purana tareeka, same kaam
```

Aur ek baat dhyan mein rakho: `-0` ka sign string ya JSON mein convert hote hi gayab ho jaata hai.

```jsx
String(-0)            // "0"
JSON.stringify(-0)    // "0"
```

`console.log(-0)` browser/Node mein aksar `-0` dikhata hai, par string banate hi sign kho jaata hai. Isliye data serialize karte waqt `-0` ki jaankari lost ho sakti hai.

> **Paribhasha (Apt definition):** JavaScript numbers have two zeros, `+0` and `-0`, which `===` treats as equal but `Object.is()` treats as different. `-0` can arise from operations like `0 * -1` or `Math.round(-0.4)`, can be detected with `Object.is(x, -0)`, and loses its sign when converted to a string or JSON.
> 

---

### Section 5: `Object.is()` — SameValue comparison

#### Rule ek hi hai

`Object.is(a, b)` bilkul `===` ki tarah kaam karta hai, bas do jagah alag hai: `NaN` ko `NaN` ke barabar maanta hai, aur `+0` ko `-0` ke barabar nahi maanta.

Aur ek zaroori baat: **`Object.is()` koi type coercion nahi karta**, bilkul `===` ki tarah.

```jsx
Object.is(25, 25)                    // true
Object.is("hi", "hi")                // true
Object.is(25, "25")                  // false  (coercion nahi hota)
Object.is(null, null)                // true
Object.is(undefined, undefined)      // true
Object.is(null, undefined)           // false  (alag types)
Object.is(NaN, NaN)                  // true   ← === se alag
Object.is(0, -0)                     // false  ← === se alag
Object.is(10n, 10n)                  // true   (BigInt)
Object.is(Symbol("a"), Symbol("a"))  // false  (har Symbol unique hota hai)
```

Last example ko dhyan se dekho. Dono ka description `"a"` hai, par `Symbol()` har baar ek **nayi unique value** banata hai. Isliye `Object.is()` aur `===` dono `false` dete hain.

#### Strings value se compare hoti hain

```jsx
Object.is("hello", "hello")   // true
```

Strings primitive hain, isliye unki **value** compare hoti hai, reference nahi.

> **Paribhasha (Apt definition):** `Object.is(a, b)` performs the SameValue comparison: it behaves like `===` with no type coercion, except that it treats `NaN` as equal to `NaN` and treats `+0` and `-0` as different.
> 

---

### Section 6: Objects aur reference equality

#### Objects ko `===` kaise compare karta hai?

Pichhle notes mein humne dekha tha ki object ki binding ek **reference** hold karti hai. Isliye jab do objects ko `===` ya `Object.is()` se compare karte ho, to JavaScript yeh dekhta hai: **"kya dono ek hi object ko point kar rahe hain?"** Content se koi matlab nahi.

```jsx
const a = { id: 1 };
const b = { id: 1 };
const c = a;

a === b           // false  (content same hai, par do alag objects hain)
a === c           // true   (c ne a ka hi reference liya)

Object.is(a, b)   // false
Object.is(a, c)   // true
```

Arrays aur functions bhi objects hain, to unke saath bhi yahi hota hai:

```jsx
[] === []                      // false
[1, 2] === [1, 2]              // false
(() => {}) === (() => {})      // false
```

Yeh common bug hai: log array ya object ko `===` se compare karke sochte hain ki content check ho raha hai.

#### Content compare karna ho to?

JavaScript mein deep content comparison ke liye koi built-in operator nahi hai. Options:

```jsx
// Simple data ke liye chal jaata hai, par key order matter karta hai
JSON.stringify({ a: 1, b: 2 }) === JSON.stringify({ a: 1, b: 2 })  // true
JSON.stringify({ a: 1, b: 2 }) === JSON.stringify({ b: 2, a: 1 })  // false ⚠️
```

Isme `undefined`, functions aur `NaN` jaisi values bhi sahi tarah handle nahi hoti (`NaN` ban jaata hai `null`). Zyada reliable kaam ke liye apna deep-equal function likho ya koi library use karo.

> **Paribhasha (Apt definition):** For objects (including arrays and functions), `===` and `Object.is()` compare references, not contents: two objects are equal only if both bindings refer to the very same object. Comparing contents requires a deep-equality function, since JavaScript has no built-in operator for it.
> 

---

### Section 7: `==` ke edge cases — coercion ki duniya

#### `==` kaise decide karta hai?

Jab types alag hote hain, `==` ek fixed set of rules follow karta hai (random nahi hota, specification mein likha hai). Simple form mein:

1. **Types same hain** to `===` jaisa hi kaam hota hai.
2. **`null` aur `undefined`** aapas mein `==` se barabar hain, par baaki kisi bhi value se nahi.
3. **Number vs String:** string ko number banaya jaata hai.
4. **Boolean kisi se bhi compare ho:** boolean pehle number banta hai (`true` → `1`, `false` → `0`), fir rule dobara lagta hai.
5. **Object vs primitive:** object ko primitive mein convert karte hain (jaise array `[1,2]` → `"1,2"`), fir rule dobara lagta hai.

#### Ajeeb lagne wale results, ab reason ke saath

```jsx
"" == 0            // true    ("" → 0)
"0" == false       // true    (false → 0, "0" → 0)
"" == false        // true    (dono 0 ban gaye)
null == undefined  // true    (rule 2)
null == 0          // false   (null sirf undefined ke barabar hai)
[] == false        // true    ([] → "" → 0, false → 0)
[] == ![]          // true    (![] false hai, upar wala case)
[1, 2] == "1,2"    // true    (array → "1,2")
NaN == NaN         // false   (NaN yahan bhi barabar nahi)
```

#### `==` transitive nahi hai

Math mein agar `A = B` aur `B = C`, to `A = C` hona chahiye. `==` mein yeh nahi hota:

```jsx
"0" == false   // true
false == ""    // true
"0" == ""      // false  ← dono strings hain, koi conversion hi nahi hua!
```

Isi wajah se `==` risky maana jaata hai: tumhe har baar sochna padta hai ki kaun si conversion chal rahi hai.

#### Ek jagah `==` ka accepted use

```jsx
if (value == null) {
  // value null ho YA undefined ho, dono pakad leta hai
}
```

Yeh `value === null || value === undefined` ka chhota rup hai. Isko kai teams jaan-boojh kar allow karti hain. Baaki jagah `===` hi use karo.

> **Paribhasha (Apt definition):** `==` compares values by first coercing them to a common type using fixed specification rules: `null` equals only `undefined`, strings become numbers, booleans become numbers, and objects become primitives. Because these conversions are not transitive (`"0" == false` and `false == ""` are true, yet `"0" == ""` is false), `===` is preferred, with `value == null` as the one common exception.
> 

---

### Section 8: Chauthi algorithm — SameValueZero (`includes`, `Set`, `Map`)

#### JavaScript ke andar ek aur comparison chhupa hai

Specification mein ek chautha comparison hai jise **SameValueZero** kehte hain. Yeh `Object.is()` jaisa hi hai, bas ek farak ke saath: yeh **`+0` aur `-0` ko barabar** maanta hai. `NaN` ko to yeh bhi `NaN` ke barabar maanta hai.

Yeh aksar chupke se kaam karta hai, in jagahon par:

- `Array.prototype.includes()`
- `Set`
- `Map` (keys ke liye)

#### `indexOf` vs `includes`

```jsx
const arr = [NaN];

arr.indexOf(NaN)     // -1    (indexOf === use karta hai, to NaN nahi milta)
arr.includes(NaN)    // true  (includes SameValueZero use karta hai)

[-0].includes(0)     // true  (+0 aur -0 barabar maane gaye)
[-0].indexOf(0)      // 0     (=== ke liye bhi barabar hain)
```

#### `Set` aur `Map`

```jsx
new Set([NaN, NaN]).size    // 1  (dono NaN ek hi maane gaye)
new Set([0, -0]).size       // 1  (+0 aur -0 ek hi maane gaye)

const map = new Map();
map.set(NaN, "mila");
map.get(NaN);               // "mila"  (NaN key ban sakta hai aur milta bhi hai)
```

#### `switch` mein `===` chalta hai

`switch` har case ko `===` se compare karta hai. Isliye `NaN` ke saath yeh kabhi match nahi karta:

```jsx
switch (NaN) {
  case NaN:
    console.log("match");
    break;
  default:
    console.log("no match");   // yeh chalega
}
```

#### React ka connection

React state aur dependency arrays ko compare karne ke liye `Object.is()` use karta hai. Isliye:

```jsx
const [user, setUser] = useState({ name: "Riya" });

user.name = "Rahul";   // object mutate kiya
setUser(user);         // wahi reference diya
// Object.is(purana, naya) true hai, to React ko "koi change nahi" dikhta
```

Naya object bhejna zaroori hai: `setUser({ ...user, name: "Rahul" })`. Yeh mutation vs reassignment ka wahi farak hai jo pehle padha tha.

> **Paribhasha (Apt definition):** SameValueZero is the comparison used by `Array.prototype.includes`, `Set` and `Map`. It matches `Object.is()` except that it treats `+0` and `-0` as equal, and like `Object.is()` it treats `NaN` as equal to `NaN`, which is why `[NaN].includes(NaN)` is `true` while `[NaN].indexOf(NaN)` is `-1`.
> 

---

### Section 9: Chaaron comparisons ek table mein

| Values | `==` | `===` | `Object.is()` | SameValueZero |
| --- | --- | --- | --- | --- |
| `NaN` vs `NaN` | `false` | `false` | `true` | `true` |
| `+0` vs `-0` | `true` | `true` | `false` | `true` |
| `"1"` vs `1` | `true` | `false` | `false` | `false` |
| `null` vs `undefined` | `true` | `false` | `false` | `false` |
| `{}` vs `{}` (alag objects) | `false` | `false` | `false` | `false` |
| Ek hi object, do bindings | `true` | `true` | `true` | `true` |

#### Mental model: har comparison alag sawaal poochta hai

- **`==`** poochta hai: "convert karke dekhein to kya yeh barabar lagte hain?"
- **`===`** poochta hai: "kya type aur value dono same hain?"
- **`Object.is()`** poochta hai: "kya yeh bilkul wahi cheez hai?"
- **SameValueZero** poochta hai: "kya yeh wahi cheez hai, `+0` aur `0` ka farak chhodke?"

---

### Section 10: Kab kya use karein?

| Situation | Kya use karein |
| --- | --- |
| Normal comparison | `===` |
| `NaN` check karna | `Number.isNaN(x)` |
| `-0` detect karna | `Object.is(x, -0)` |
| `null` ya `undefined` check | `x == null` (ya `x === null || x === undefined`) |
| Array mein value hai ya nahi | `includes()` (ye `NaN` bhi dhundh leta hai) |
| Exact identity chahiye (library code, framework internals) | `Object.is()` |
| Objects ka content compare | Deep-equal function ya library |

#### Common galtiyan aur unke fix

**1. `NaN` ko `===` se check karna**

```jsx
if (x === NaN) { }          // ❌ kabhi true nahi hoga
if (Number.isNaN(x)) { }    // ✅
```

**2. Global `isNaN()` pe bharosa karna**

```jsx
isNaN("abc")           // true  ❌ confusing, "abc" NaN nahi hai
Number.isNaN("abc")    // false ✅
```

**3. Array mein `NaN` dhundhne ke liye `indexOf`**

```jsx
[NaN].indexOf(NaN)     // -1   ❌
[NaN].includes(NaN)    // true ✅
```

**4. Objects ko `===` se content ke liye compare karna**

```jsx
{ a: 1 } === { a: 1 }   // ❌ false, alag objects hain
```

**5. `==` ke result ko bina soche maan lena**

```jsx
[] == false             // true, par isse kuch pata nahi chalta ❌
Array.isArray(x) && x.length === 0   // ✅ jo sach mein chahiye wo seedha likho
```

---

### Closure (is topic ka nichod)

> **Paribhasha (Apt definition):** JavaScript's equality is not one rule but a family: `==` compares after coercion, `===` compares type and value strictly, `Object.is()` compares for true identity (differing from `===` only on `NaN` and `±0`), and SameValueZero (used by `includes`, `Set`, `Map`) sits between them. For objects, all of them compare references, never contents.
> 

### Yaad rakhne wale points

- `===` aur `Object.is()` sirf **do jagah** alag hain: `NaN` aur `+0`/`0`.
- `NaN === NaN` `false` hai, par `Object.is(NaN, NaN)` `true` hai.
- `0 === -0` `true` hai, par `Object.is(0, -0)` `false` hai.
- `NaN` check karne ke liye hamesha `Number.isNaN()` use karo, `=== NaN` kabhi nahi.
- Global `isNaN()` pehle convert karta hai, isliye `isNaN("abc")` `true` deta hai.
- `1 / 0` `Infinity` hai aur `1 / -0` `Infinity`, yahi `0` ke hone ka saboot hai.
- `0` ka sign `String()` aur `JSON.stringify()` mein kho jaata hai.
- Objects, arrays aur functions **reference** se compare hote hain, content se nahi.
- `==` transitive nahi hai (`"0" == false`, `false == ""`, par `"0" != ""`).
- `null == undefined` `true` hai, par `null` kisi aur value ke barabar nahi.
- `includes`, `Set` aur `Map` SameValueZero use karte hain: `NaN` mil jaata hai, `+0` aur `0` ek maane jaate hain.
- `switch` aur `indexOf` `===` use karte hain, isliye wahan `NaN` match nahi hota.
- React `Object.is()` se compare karta hai, isliye state mutate karke wahi reference bhejne par update nahi dikhta.

---

## Topic 8: Mutation, immutability, aur shared references

### Ek hi Google Doc ka link, do logon ke paas

Socho tumne ek Google Doc ka link do doston ko bheja. Document **ek hi hai**. Ek dost ne usme kuch likha, to dusre ko wahi dikhega. Objects aur arrays aise hi kaam karte hain: jab do variables ek hi object ko point karte hain, to ek ke zariye kiya badlav doosre ko bhi dikhta hai. Isi ko **shared reference** kehte hain, aur isse bugs bahut nikalte hain.

### Shared reference ke teen common bugs

**Bug 1: Function argument ko chupchap badal deta hai**

```jsx
function addItem(cart, item) {
  cart.push(item);        // ❌ original array badal diya
  return cart;
}

const myCart = ["milk"];
const newCart = addItem(myCart, "bread");

console.log(myCart);              // ["milk", "bread"]  ← original bhi badal gaya
console.log(myCart === newCart);  // true — dono ek hi array hain
```

**Bug 2: `fill([])` se banaye hue sab arrays ek hi hain**

```jsx
const grid = Array(3).fill([]);   // teeno jagah ek hi khaali array ka reference
grid[0].push(1);

console.log(grid);                // [[1], [1], [1]]  ← sab mein 1 aa gaya!
```

Fix: har jagah naya array banao.

```jsx
const grid = Array.from({ length: 3 }, () => [])
grid[0].push(1);

console.log(grid);                // [[1], [], []] ✅
```

**Bug 3: Array ko copy kiya, par andar ke objects share ho gaye**

```jsx
const users = [{ name: "Riya" }];
const copy = [...users];          // naya array, par andar wahi object

copy[0].name = "Sam";
console.log(users[0].name);       // "Sam"  ← original object badal gaya
```

Isi ka poora hal Topic 9 (shallow vs deep copy) mein hai.

Ek achhi baat: **default parameters har call par naye evaluate hote hain**, isliye wahan shared reference ki dikkat nahi aati:

```jsx
function f(list = []) {
  list.push(1);
  return list;
}

console.log([f(), f()]);   // [[1], [1]]  ← har call ko apna naya [] mila
```

### Mutation aur reassignment: ek aur baar

|  | Kya badalta hai | Dusre references par asar |
| --- | --- | --- |
| **Mutation** (`obj.x = 1`, `arr.push(1)`) | Object ke andar ka data | Haan, sabko dikhta hai |
| **Reassignment** (`obj = newObj`) | Sirf us ek binding ka target | Nahi, baaki references purane object par hi rehte hain |

Sawaal jo khud se poochna: **"Main object badal raha hoon ya binding?"**

### Immutability kya hai? `const` immutability nahi hai

**Immutable** ka matlab hai ki ek baar bana hua object badla nahi ja sakta. `const` sirf **binding** ko lock karta hai, object ko nahi:

```jsx
const arr = [1, 2];
arr.push(3);         // ✅ chalta hai
console.log(arr);    // [1, 2, 3]
```

Object ko sach mein lock karne ke liye `Object.freeze()` hai:

```jsx
const config = Object.freeze({ theme: "dark", nested: { size: 10 } });

config.theme = "light";       // chupchap ignore (strict mode mein TypeError)
console.log(config.theme);    // "dark"

config.nested.size = 99;      // ✅ chal gaya!
console.log(config.nested.size);   // 99
```

Dekha? **`Object.freeze` shallow hai.** Sirf upar ki level lock hoti hai, andar ke objects khule rehte hain.

```jsx
"use strict";
const o = Object.freeze({ y: 1 });
o.y = 2;
// ❌ TypeError: Cannot assign to read only property 'y' of object '#<Object>'
```

Frozen array par `push` jaise methods **hamesha** error dete hain:

```jsx
const a = Object.freeze([1]);
a.push(2);   // ❌ TypeError: Cannot add property 1, object is not extensible
```

Teen levels hain:

| Method | Naye properties jodna | Existing badalna | Delete karna |
| --- | --- | --- | --- |
| Normal object | ✅ | ✅ | ✅ |
| `Object.seal(o)` | ❌ | ✅ | ❌ |
| `Object.freeze(o)` | ❌ | ❌ | ❌ |

Poori tarah (nested) lock karna ho to ek recursive function:

```jsx
function deepFreeze(obj) {
  Object.values(obj).forEach((value) => {
    if (typeof value === "object" && value !== null) {
      deepFreeze(value);
    }
  });
  return Object.freeze(obj);
}
```

### Immutable tareeke se update karna

Frozen object ko badal nahi sakte, to update ka tareeka hai **naya object banao jisme badlav ho**.

**Objects:**

```jsx
const user = { name: "Riya", age: 30 };

const updated = { ...user, age: 31 };   // naya object, user bilkul safe
console.log(user.age);                  // 30
console.log(updated.age);               // 31
```

**Nested object (sirf wahi path copy karo jo badal raha hai):**

```jsx
const state = { user: { name: "Riya", tags: ["a"] }, count: 1 };

const next = {
  ...state,
  user: { ...state.user, name: "Sam" },
};

console.log(state.user.name);                    // "Riya"  ← purana safe
console.log(next.user.name);                     // "Sam"
console.log(state.user.tags === next.user.tags); // true  ← jo nahi badla wo share hota hai (theek hai)
```

**Arrays:**

```jsx
const nums = [1, 2, 3];

const added = [...nums, 4];                       // [1, 2, 3, 4]
const removed = nums.filter((n) => n !== 2);      // [1, 3]
const doubled = nums.map((n) => n * 2);           // [2, 4, 6]

console.log(nums);                                // [1, 2, 3]  ← original safe
```

### Array ke methods: kaun badalta hai, kaun nahi

| Original array **badalte** hain | Naya array **return** karte hain (original safe) |
| --- | --- |
| `push`, `pop`, `shift`, `unshift` | `map`, `filter`, `slice`, `concat` |
| `splice`, `sort`, `reverse`, `fill` | `[...arr]` (spread) |
|  | `toSorted`, `toReversed`, `toSpliced`, `with` (ES2023, naye engines mein) |

`sort()` ke saath do jhatke:

```jsx
const nums = [10, 9, 1];
nums.sort();                  // original array badal gaya
console.log(nums);            // [1, 10, 9]  ← numbers ko strings maan ke sort kiya!

nums.sort((a, b) => a - b);   // comparator do: sahi numeric sorting
console.log(nums);            // [1, 9, 10]
```

Original ko bachana ho to `[...nums].sort(...)` ya `nums.toSorted(...)` use karo.

### Immutability chahiye hi kyun?

- **Predictability:** function tumhara data chupchap nahi badalega.
- **Change detection:** agar data kabhi mutate nahi hota, to "kuch badla ya nahi" check karna sirf reference compare karna hai (`===` ya `Object.is`). React isi par chalta hai.
- **History/undo:** purane versions safe rehte hain, to undo aasaan hai.
- **Shared reference bugs** khatam ho jaate hain.

Aur ek balanced baat: **har jagah immutability zaroori nahi.** Agar tum function ke andar apna hi naya banaya hua array badal rahe ho, aur wo bahar share nahi hua, to mutation bilkul theek hai. Bahut bade data par baar-baar copy banana mehenga padta hai, wahan Immer jaisi libraries kaam aati hain.

### Closure (is topic ka nichod)

> **Paribhasha (Apt definition):** *Mutation* changes an object's contents in place, which is visible through every reference to it; *immutability* means never changing an object after creation and instead producing a new object for each change. `const` only prevents reassigning a binding, `Object.freeze` locks an object shallowly, and immutable updates are written with spread, `map`, `filter` and similar non-mutating tools.
> 

### Yaad rakhne wale points

- Do variables ek hi object ko point karein to ek ka mutation doosre ko dikhta hai.
- Function ko object do to wo use mutate kar sakta hai. Agar original bachana hai to copy par kaam karo.
- `Array(n).fill([])` mein sab elements ek hi array hain. `Array.from({ length: n }, () => [])` use karo.
- Default parameter har call par naya evaluate hota hai.
- `const` immutability nahi hai, sirf binding lock karta hai.
- `Object.freeze` shallow hai. `Object.seal` naye properties aur delete rokta hai par existing badalne deta hai.
- Immutable update: object ke liye `{ ...obj, key: value }`, array ke liye `[...arr, x]`, `filter`, `map`.
- `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill` original badalte hain.
- `sort()` default mein string order se sort karta hai (`[10, 9, 1]` → `[1, 10, 9]`), numbers ke liye comparator do.
- Apne local naye data par mutation theek hai. Shared data par immutable raho.

---

## Topic 9: Shallow copying aur deep copying

### `const b = a` copy nahi hai

Pichhle topic ka sabak: `const b = a` karne par object copy nahi hota, sirf reference copy hota hai. Asli copy banane ke do level hain:

- **Shallow copy:** sirf upar ki level ka naya object banta hai. Andar ke nested objects **share** hote hain.
- **Deep copy:** poora tree naya banta hai, nested objects bhi alag.

Isko ek **photo album** ki tarah socho. Shallow copy mein tumne album ka naya cover banaya, par andar ki photos wahi purani hain. Deep copy mein har photo ka bhi naya print nikaala.

### Shallow copy ke tareeke

**Objects ke liye:**

```jsx
const copy1 = { ...original };
const copy2 = Object.assign({}, original);
```

**Arrays ke liye:**

```jsx
const copy1 = [...arr];
const copy2 = arr.slice();
const copy3 = Array.from(arr);
const copy4 = arr.concat();
```

Yeh sab **shallow** hain. Top level independent hai, nested level share:

```jsx
const original = { name: "Riya", address: { city: "Delhi" } };
const copy = { ...original };

copy.name = "Sam";               // top-level: original safe
copy.address.city = "Mumbai";    // nested: original bhi badal gaya!

console.log(original.name);                       // "Riya"
console.log(original.address.city);               // "Mumbai"  ← ❌
console.log(original.address === copy.address);   // true  ← wahi nested object
```

Kab shallow copy kaafi hai? Jab data **flat** ho (sirf primitives), ya jab tum sirf upar ki level badal rahe ho.

> **Paribhasha (Apt definition):** A *shallow copy* creates a new top-level object or array whose entries are copied as-is, so nested objects are still shared with the original. Spread (`{ ...obj }`, `[...arr]`), `Object.assign`, `slice` and `Array.from` all make shallow copies.
> 

### Deep copy tareeka 1: `structuredClone()`

Modern JavaScript (browsers aur Node ke naye versions) mein built-in deep copy hai:

```jsx
const original = { name: "Riya", address: { city: "Delhi" }, tags: ["a", "b"] };
const copy = structuredClone(original);

copy.address.city = "Mumbai";
copy.tags.push("c");

console.log(original.address.city);   // "Delhi"       ← safe
console.log(original.tags);           // ["a", "b"]    ← safe
```

Yeh in cheezon ko sahi tarah copy karta hai: nested objects/arrays, `Date`, `Map`, `Set`, `RegExp`, typed arrays, aur **circular references** bhi.

```jsx
const o = { d: new Date(0), m: new Map([[1, { a: 1 }]]) };
o.self = o;                          // circular reference

const c = structuredClone(o);
console.log(c.d instanceof Date);    // true
console.log(c.m instanceof Map);     // true
console.log(c.self === c);           // true  ← circular structure bhi sahi copy hua
```

Par iski limits hain:

```jsx
structuredClone({ f() {} });
// ❌ DataCloneError: f(){} could not be cloned.   ← functions copy nahi hote

class Person { greet() {} }
const p = structuredClone(new Person());
console.log(p instanceof Person);    // false  ← prototype/methods kho gaye, plain object ban gaya
```

Getters ki jagah unki **value** copy hoti hai (property normal data property ban jaati hai), aur DOM nodes copy nahi hote.

### Deep copy tareeka 2: `JSON.parse(JSON.stringify(x))`

Purana aur popular trick. Chalta hai, par **sirf JSON-safe data** ke liye:

```jsx
const copy = JSON.parse(JSON.stringify(original));
```

Yeh kya kya tod deta hai:

| Original mein | JSON trick ke baad |
| --- | --- |
| `undefined` value (object mein) | Key hi gayab |
| `undefined` / function (array mein) | `null` ban jaata hai |
| Functions (object mein) | Key gayab |
| `NaN`, `Infinity` | `null` |
| `Date` | String (ISO format) |
| `Map`, `Set` | `{}` (khaali object) |
| `BigInt` | `TypeError: Do not know how to serialize a BigInt` |
| Circular reference | `TypeError: Converting circular structure to JSON` |

```jsx
JSON.stringify({ a: undefined, b: null, c: NaN, d: () => 1, e: new Date(0) });
// '{"b":null,"c":null,"e":"1970-01-01T00:00:00.000Z"}'
```

Matlab Date wapas Date nahi bante, wo string ban jaate hain. Isliye agar data mein Date, Map, Set ya `undefined` hai, to `structuredClone` use karo.

### Deep copy tareeka 3: khud ka recursive function (samajhne ke liye)

```jsx
function deepClone(value) {
  if (value === null || typeof value !== "object") return value;   // primitive ya function: waise hi
  if (Array.isArray(value)) return value.map(deepClone);

  const copy = {};
  for (const key of Object.keys(value)) {
    copy[key] = deepClone(value[key]);
  }
  return copy;
}
```

Yeh simple plain objects aur arrays ke liye theek hai, par `Date`, `Map`, `Set` ya circular references ko handle nahi karta (circular par to infinite recursion se stack overflow ho jaata hai). Production mein `structuredClone` ya `lodash.cloneDeep` jaisi tested library use karo.

### Practical tareeka: sirf badalne wala hissa copy karo

Aksar tumhe poora deep copy chahiye hi nahi. Jo hissa badal raha hai, bas uska path copy karo (Topic 8 ka nested spread). Baaki hissa share hota hai, aur wo safe hai kyunki tum use kabhi mutate nahi kar rahe:

```jsx
const state = { user: { name: "Riya", tags: ["a"] }, count: 1 };
const next = { ...state, user: { ...state.user, name: "Sam" } };

console.log(state.user.name);                     // "Riya"
console.log(next.user.name);                      // "Sam"
console.log(state.user.tags === next.user.tags);  // true — share hua, aur theek hai
```

React/Redux state updates isi pattern par chalte hain, kyunki ye tez bhi hai aur safe bhi.

### Kab kya use karein?

| Situation | Kya use karein |
| --- | --- |
| Flat object ya array copy karna | Spread (`{ ...obj }`, `[...arr]`) |
| Nested data mein ek jagah badlav | Nested spread (sirf wahi path copy) |
| Poora independent copy, plain/structured data | `structuredClone()` |
| JSON-safe simple data, purana environment | `JSON.parse(JSON.stringify(x))`, par limits yaad rakho |
| Class instances, functions, special objects | Apna clone method ya library (`lodash.cloneDeep`) |

### Common galtiyan

```jsx
// ❌ Spread ko deep copy samajhna
const copy = { ...state };
copy.user.name = "x";                // state.user bhi badal gaya

// ❌ Array of objects ko [...arr] se "deep" copy samajhna
const list2 = [...list];
list2[0].done = true;                // list[0] bhi badal gaya

// ❌ Date wale data par JSON trick
const c = JSON.parse(JSON.stringify({ at: new Date() }));
console.log(c.at instanceof Date);   // false, string ban gaya
```

### Closure (is topic ka nichod)

> **Paribhasha (Apt definition):** A *shallow copy* duplicates only the top level of an object or array, so nested objects stay shared; a *deep copy* duplicates the whole structure so nothing is shared. `structuredClone()` is the built-in deep copy (handling dates, maps, sets and circular references but not functions or class prototypes), while `JSON.parse(JSON.stringify(x))` works only for JSON-safe data.
> 

### Yaad rakhne wale points

- `const b = a` copy nahi hai. Asli copy ke liye spread, `slice`, `structuredClone` jaise tareeke chahiye.
- Spread, `Object.assign`, `slice`, `Array.from` sab **shallow** copy banate hain.
- Shallow copy mein top level independent hota hai, nested objects share hote hain.
- `structuredClone()` deep copy karta hai, circular references aur `Date`/`Map`/`Set` ke saath. Functions par `DataCloneError` deta hai aur class instances ko plain object bana deta hai.
- JSON trick `undefined`, functions, `NaN` tod deta hai, `Date` ko string bana deta hai, `Map`/`Set` ko `{}`, aur `BigInt`/circular par error deta hai.
- Hand-written deep clone circular references par stack overflow karta hai.
- Aksar poora deep copy nahi chahiye. Sirf badalne wala path copy karo, baaki share karna safe hai.
- Array of objects ko `[...arr]` se copy karne par objects abhi bhi share hote hain.

---

## Is file ka ek nazar mein summary

| Topic | Ek line mein |
| --- | --- |
| `var`, `let`, `const` | Teeno bindings banate hain, farak scope, redeclare aur reassign mein hai. Default `const`. |
| Scopes | Andar wala bahar dekhta hai, bahar wala andar nahi. |
| Hoisting aur TDZ | Bindings pehle se ban jaati hain. `var` `undefined` hota hai, `let`/`const` TDZ mein. |
| Primitive vs reference | Primitive ki value copy hoti hai, object ka reference copy hota hai. |
| Data types | 7 primitives + Object. `undefined` = mila nahi, `null` = jaan-boojh kar khaali. |
| Coercion | Fixed rules. Falsy sirf 8 hain. Default `===`. |
| `Object.is()` | `===` se sirf `NaN` aur `±0` par alag. |
| Mutation aur immutability | Shared reference mein ek ka badlav sabko dikhta hai. Naya object banake update karo. |
| Shallow vs deep copy | Spread shallow hai. Deep ke liye `structuredClone`. |