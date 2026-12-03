# array: map, filter, reduce, some any

# JavaScript Array Methods Notes: map, filter, reduce, some, every

Is file mein 5 array methods hain: `map`, `filter`, `reduce`, `some`, `every`. Har method ke saath: introduction, syntax, kab use karein, kab nahi, execution flow, aur **10 examples (Easy se Hard)**. Saare outputs real Node run se liye gaye hain.

> **`any` ke baare mein:** JS arrays mein `any()` method nahi hota. Uska kaam `some()` karta hai, aur uska ulta `every()`. Isliye dono notes mein hain. `Promise.any()` alag cheez hai.
> 

## Contents

1. `map()`
2. `filter()`
3. `reduce()`
4. `some()`
5. `every()`
6. Final Revision

## Overview: kaunsa method kab?

| Method | Return karta hai | Original array badalta hai? | Kab use karein |
| --- | --- | --- | --- |
| `map(fn)` | Naya array, **same length** | Nahi | Har item ko transform karna |
| `filter(fn)` | Naya array, **chhoti ya barabar length** | Nahi | Kuch items chun lena |
| `reduce(fn, init)` | **Ek single value** | Nahi | Sab ko ek value mein jodna |
| `some(fn)` | `true` / `false` | Nahi | Koi ek match? |
| `every(fn)` | `true` / `false` | Nahi | Sab match? |

Callback ke parameters sabke liye `(element, index, array)` hain. `reduce` mein pehle `accumulator` aata hai.

---

## 1. `map()`

### Introduction (Explanation in Hinglish)

`map()` array ke **har element** par ek function chalata hai, aur har result se ek **naya array** banata hai. Original array change nahi hota. Naya array hamesha original array jitni hi length ka hota hai.

Real-life example: factory ki conveyor belt. Har item ek machine se guzarta hai (jaise paint hota hai), aur painted item naye belt par aata hai. Original items waise ke waise rehte hain.

### How to use (Syntax)

```jsx
const newArray = array.map((element, index, array) => {
  return newValue;
});
```

| Callback parameter | Matlab |
| --- | --- |
| `element` | Abhi jo item process ho raha hai |
| `index` | Us item ki position (0 se shuru) |
| `array` | Poora original array |
- Callback jo value `return` karta hai, wahi naye array mein jaati hai.
- `index` aur `array` optional hain. Zyadatar `element` hi kaafi hota hai.

### When to use

- Jab **har item ko transform** karna ho (1 item in, 1 item out).
- Objects ke array se ek field nikaalni ho (jaise sirf names).
- Data ko ek shape se doosri shape mein badalna ho (API response → UI data).
- React mein list render karne ke liye (`items.map(...)`).

### When NOT to use

- Sirf side effect chahiye (print, save): `forEach()` use karo.
- Kuch items hatane hain: `filter()` use karo.
- Poore array se ek single value chahiye (sum, count): `reduce()` use karo.
- Agar `map()` ka result use hi nahi kar rahe, to `map()` galat tool hai.

### Execution flow

```jsx
const result = [1, 2, 3].map((n) => n * 2);
```

1. JavaScript ek naya khaali array banata hai (original jitni length ka).
2. Index `0` par callback `(1, 0, array)` ke saath chalta hai. Return `2` naye array mein index `0` par jaata hai.
3. Index `1` par callback `(2, 1, array)` chalta hai. Return `4`.
4. Index `2` par callback `(3, 2, array)` chalta hai. Return `6`.
5. Naya array `[2, 4, 6]` return hota hai. Original `[1, 2, 3]` waisa hi rehta hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): Double every number

Sabse simple use: har number ko 2 se multiply karo.

```jsx
const numbers = [1, 2, 3, 4];
const doubled = numbers.map((n) => n * 2);

console.log(doubled);
console.log(numbers); // original safe
```

Output:

```
[ 2, 4, 6, 8 ]
[ 1, 2, 3, 4 ]
```

`map()` ne naya array diya aur `numbers` ko touch nahi kiya.

#### Example 2 (Easy): Transform strings

Har string ko uppercase karo.

```jsx
const names = ["niru", "abhi"];
const upper = names.map((name) => name.toUpperCase());

console.log(upper);
```

Output:

```
[ 'NIRU', 'ABHI' ]
```

#### Example 3 (Easy): Pull one field out of objects

Objects ke array se sirf ek property nikaalna. Ye `map()` ka sabse common real-world use hai.

```jsx
const users = [
  { id: 1, name: "niru", age: 25 },
  { id: 2, name: "abhi", age: 27 },
];

const names = users.map((user) => user.name);
const ids = users.map((user) => user.id);

console.log(names);
console.log(ids);
```

Output:

```
[ 'niru', 'abhi' ]
[ 1, 2 ]
```

#### Example 4 (Medium): Use the index parameter

Callback ka doosra parameter `index` hota hai. Numbered list banane mein kaam aata hai.

```jsx
const tasks = ["wake up", "study", "code"];
const numbered = tasks.map((task, index) => `${index + 1}. ${task}`);

console.log(numbered);
```

Output:

```
[ '1. wake up', '2. study', '3. code' ]
```

`index` `0` se shuru hota hai, isliye humne `index + 1` likha.

#### Example 5 (Medium): Create new objects without mutating

Har object ki copy banao aur ek naya field jodo. `{ ...product }` original ko safe rakhta hai (immutable update).

```jsx
const products = [
  { name: "pen", price: 100 },
  { name: "book", price: 250 },
  { name: "bag", price: 40 },
];

const withTax = products.map((p) => ({
  ...p,
  priceWithTax: Math.round(p.price * 1.18),
}));

console.log(withTax);
console.log(products[0]); // original object unchanged
```

Output:

```
[
  { name: 'pen', price: 100, priceWithTax: 118 },
  { name: 'book', price: 250, priceWithTax: 295 },
  { name: 'bag', price: 40, priceWithTax: 47 }
]
{ name: 'pen', price: 100 }
```

Arrow function se object return karna ho to bracket lagao: `({ ... })`. Warna `{}` ko function body samjha jaata hai.

#### Example 6 (Medium): Convert types (and the parseInt trap)

Strings ko numbers mein badalna. `map(parseInt)` ek famous bug hai kyunki `map` callback ko `(value, index, array)` deta hai, aur `parseInt` ka doosra argument radix hota hai.

```jsx
const input = ["1", "2", "3"];

console.log(input.map(Number));                  // safe
console.log(input.map((s) => parseInt(s, 10)));  // safe
console.log(input.map(parseInt));                // bug
```

Output:

```
[ 1, 2, 3 ]
[ 1, 2, 3 ]
[ 1, NaN, NaN ]
```

`parseInt('2', 1)` aur `parseInt('3', 2)` invalid radix ki wajah se `NaN` dete hain. Hamesha `Number` ya `parseInt(s, 10)` use karo.

#### Example 7 (Medium): Conditional transform

Har item ke liye condition ke hisaab se alag value return karo (ternary operator ke saath).

```jsx
const scores = [72, 35, 90, 40];
const results = scores.map((score) => (score >= 40 ? "pass" : "fail"));

console.log(results);
```

Output:

```
[ 'pass', 'fail', 'pass', 'pass' ]
```

Dhyan do ki `map()` hamesha utne hi items deta hai jitne input mein the. Yahan 4 scores aaye, to 4 results mile.

#### Example 8 (Hard): Turn an object into a query string

`Object.entries()` object ko `[key, value]` pairs ke array mein badalta hai. Phir `map()` har pair ko string banata hai, aur `join()` unhe jodta hai. Yahan destructuring `([key, value])` bhi use ho rahi hai.

```jsx
// explanation 
const params = { page: 2, limit: 10, sort: "name" };

const paramArr= Object.entries(params);

// [ [ 'page', 2 ], [ 'limit', 10 ], [ 'sort', 'name' ] ]

const resultArr=paramArr.map(([key,value], index)=>{

return `${key}=${value}`
})

//['page=10','limit=10','sort=name']

resultArr.join('&')
      

// page=2&limit=10&sort="name"

//short form
const params = { page: 2, limit: 10, sort: "name" };

const query = Object.entries(params)
  .map(([key, value]) => `${key}=${value}`)
  .join("&");

console.log(query);

```

Output:

```
page=2&limit=10&sort=name
```

#### Example 9 (Hard): Nested map (matrix)

Array ke andar array ho (2D grid), to har row ke andar bhi `map()` lagana padta hai.

```jsx
const grid = [
  [1, 2, 3],
  [4, 5, 6],
];

const squared = grid.map((row) => row.map((n) => n * n));

console.log(squared);
```

Output:

```
[ [ 1, 4, 9 ], [ 16, 25, 36 ] ]
```

Bahar wala `map` rows par chalta hai, andar wala `map` har row ke numbers par.

#### Example 10 (Hard): Use the whole array (look at neighbours)

Callback ko `array` parameter bhi milta hai, isliye hum pichhla ya agla item dekh sakte hain. Yahan har item ke saath uska previous aur next bhi jod rahe hain. Nahi hone par `??` se `null` dete hain.

```jsx
const days = ["Mon", "Tue", "Wed"];

const withNeighbours = days.map((day, i, all) => ({
  day,
  previous: all[i - 1] ?? null,
  next: all[i + 1] ?? null,
}));

console.log(withNeighbours);
```

Output:

```
[
  { day: 'Mon', previous: null, next: 'Tue' },
  { day: 'Tue', previous: 'Mon', next: 'Wed' },
  { day: 'Wed', previous: 'Tue', next: null }
]
```

Ye pattern tab kaam aata hai jab har item ko apne aas-paas ke items ke saath compare ya combine karna ho.

const arr=[{name:'niru',age:16},{name:'abhi',age:18}];

// return an array which has an addon property 'canVote' true/false based on age.

const result= arr.map((element)=>{

return {...element,canVote:element.age >= 18 ? true:false}  });

### Definition

**`map()` creates a new array by calling a callback on every element of the original array and collecting the returned values. It does not change the original array, and the new array always has the same length.**

### Points to Remember

- `map()` hamesha naya array return karta hai, original array nahi badalta.
- Naye array ki length original ke barabar hoti hai.
- Callback ko `(element, index, array)` milta hai.
- Callback mein `return` zaroori hai. `{}` wale arrow function mein `return` bhoolne par poora array `undefined` se bhar jaata hai.
- Object return karne ke liye arrow mein `({ ... })` likho.
- Objects ko update karte waqt `{ ...item, field: value }` use karo, taaki original mutate na ho.
- `map(parseInt)` galat result deta hai. `map(Number)` use karo.
- Sirf side effect ke liye `map()` mat use karo, wahan `forEach()` sahi hai.
- `map()` ke baad `filter()` ya `reduce()` chain kar sakte ho.

---

## 2. `filter()`

### Introduction (Explanation in Hinglish)

`filter()` array ke har element par ek **condition** check karta hai, aur sirf wahi elements rakhta hai jinke liye condition `true` aati hai. Result ek **naya array** hota hai jo original se chhota (ya barabar) ho sakta hai. Original array change nahi hota.

Real-life example: chhanni (sieve). Aate mein se sirf bareek aata neeche girta hai, moti cheezein upar reh jaati hain. Yahan tumhari condition decide karti hai ki kya neeche girega (naye array mein jaayega).

### How to use (Syntax)

```jsx
const newArray = array.filter((element, index, array) => {
  return condition; // true = rakho, false = hatao
});
```

- Callback ko `true` ya `false` (ya truthy/falsy value) return karna hota hai.
- `true` aaya to element naye array mein jaata hai, `false` aaya to nahi.
- Elements ki values change nahi hoti. Filter sirf select karta hai, transform nahi.

### When to use

- Jab **kuch items select ya remove** karne ho (search, filter by status, remove by id).
- Falsy values (`null`, `0`, `""`) saaf karni hon.
- Do arrays ka common ya different part nikaalna ho.
- React state se item delete karna ho (immutable delete).

### When NOT to use

- Sirf ek item chahiye (pehla match): `find()` use karo.
- Sirf yes/no jaanna hai ki koi item match karta hai ya nahi: `some()` use karo.
- Items ko badalna hai: `map()` use karo.

### Execution flow

```jsx
const result = [1, 2, 3, 4].filter((n) => n % 2 === 0);
```

1. JavaScript ek naya khaali array banata hai.
2. `1` ke liye callback `1 % 2 === 0` check karta hai. `false`, to `1` skip.
3. `2` ke liye `true`, to `2` naye array mein push.
4. `3` ke liye `false`, skip.
5. `4` ke liye `true`, push.
6. Naya array `[2, 4]` return hota hai. Original `[1, 2, 3, 4]` waisa hi rehta hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): Keep even numbers

Sabse simple filter: sirf even numbers rakho.

```jsx
const numbers = [1, 2, 3, 4, 5, 6];
const evens = numbers.filter((n) => n % 2 === 0);

console.log(evens);
console.log(numbers); // original safe
```

Output:

```
[ 2, 4, 6 ]
[ 1, 2, 3, 4, 5, 6 ]
```

#### Example 2 (Easy): Numbers greater than a value

Condition mein koi bhi comparison chal sakta hai.

```jsx
const prices = [5, 12, 30, 8, 45];
const expensive = prices.filter((price) => price > 10);

console.log(expensive);
```

Output:

```
[ 12, 30, 45 ]
```

#### Example 3 (Easy): Remove falsy values

`Boolean` function ko seedha callback bana sakte hain. Ye `0`, ``, `null`, `undefined`, `NaN` sab hata deta hai.

```jsx
const messy = [0, 1, "", "niru", null, undefined, NaN, "abhi"];
const clean = messy.filter(Boolean);

console.log(clean);
```

Output:

```
[ 1, 'niru', 'abhi' ]
```

Dhyan do: `0` bhi hat gaya. Agar `0` valid value hai, to `Boolean` filter mat lagao, `x != null` jaisi condition use karo.

#### Example 4 (Medium): Filter objects by a property

Objects ke array mein se kisi property ke basis par select karna. Real apps mein sabse common use.

```jsx
const users = [
  { name: "niru", active: true },
  { name: "abhi", active: false },
  { name: "dev", active: true },
];

const activeUsers = users.filter((user) => user.active);

console.log(activeUsers);
```

Output:

```
[ { name: 'niru', active: true }, { name: 'dev', active: true } ]
```

#### Example 5 (Medium): Filter strings by a rule

Strings ke methods (`startsWith`, `length`, `includes`) condition mein use kar sakte hain.

```jsx
const words = ["apple", "banana", "avocado", "cherry", "apricot"];

console.log(words.filter((w) => w.startsWith("a")));
console.log(words.filter((w) => w.length > 6));
```

Output:

```
[ 'apple', 'avocado', 'apricot' ]
[ 'avocado', 'apricot' ]
```

#### Example 6 (Medium): Remove duplicates using the index

Callback ka `index` aur `array` parameter yahan kaam aata hai. Ek value tabhi rakho jab uska pehla index wahi ho jo abhi ka index hai.

```jsx
const nums = [1, 2, 2, 3, 1, 4, 3];

const unique = nums.filter((value, index, all) => all.indexOf(value) === index);
// 

console.log(unique);

const nums = [5, 1, 2, 2, 3, 1, 4, 3, 5];

const unique = nums.filter((value, index, all) => all.indexOf(value) === index);
/*
5 0 === 0  true
1 1 === 1  true 
2 2 === 2 true
2 2 === 3 false [duplicate]
3 4 === 4 true 
1 1=== 5 false
4  6===6 true
3  4===7 false 
5  0 === 8 false duplicate 
[5,1,2,3,4]

*/

console.log(unique);

```

Output:

```
[ 1, 2, 3, 4 ]
```

`indexOf` hamesha pehli occurrence ka index deta hai. Duplicate ke liye ye index current `index` se chhota hota hai, to wo hat jaata hai. (Modern shortcut: `[...new Set(nums)]`.)

#### Example 7 (Medium): Search with a query (case-insensitive)

Search box ka classic logic. Dono taraf `toLowerCase()` karke compare karo, aur khaali query par sab dikhao.

```jsx
const people = ["Niru Sharma", "Abhi Sharma", "Neha Singh", "Dev Singh"];

function search(list, query) {
  const q = query.trim().toLowerCase();
  if (q === "") return list;
  return list.filter((name) => name.toLowerCase().includes(q));
}

console.log(search(people, "ne"));
console.log(search(people, "ABHI"));
console.log(search(people, ""));
```

Output:

```
[ 'Neha Singh' ]
[ 'Abhi Verma' ]
[ 'Niru Sharma', 'Abhi Verma', 'Neha Singh', 'Dev Nair' ]
```

#### Example 8 (Hard): Multiple conditions (AND / OR)

`&&` se saari conditions pass honi chahiye, `||` se koi ek. Brackets se grouping saaf rakho.

```jsx
const products = [
  { name: "laptop", price: 900, inStock: true },
  { name: "mouse", price: 20, inStock: true },
  { name: "monitor", price: 300, inStock: false },
  { name: "cable", price: 5, inStock: true },
];

const affordableInStock = products.filter((p) => p.inStock && p.price < 500);
const cheapOrOut = products.filter((p) => p.price < 10 || !p.inStock);

console.log(affordableInStock.map((p) => p.name));
console.log(cheapOrOut.map((p) => p.name));
```

Output:

```
[ 'mouse', 'cable' ]
[ 'monitor', 'cable' ]
```

#### Example 9 (Hard): Immutable delete and array intersection

Item ko id se hatana (React state mein common) aur do arrays ke common items nikaalna. Dono `filter()` se ho jaate hain, original arrays safe rehte hain.

```jsx
const todos = [
  { id: 1, text: "study" },
  { id: 2, text: "code" },
  { id: 3, text: "sleep" },
];

const afterDelete = todos.filter((todo) => todo.id !== 2);
console.log(afterDelete.map((t) => t.id));
console.log(todos.length); // original still 3

const a = [1, 2, 3, 4];
const b = [3, 4, 5];
console.log(a.filter((x) => b.includes(x)));  // intersection
console.log(a.filter((x) => !b.includes(x))); // difference
```

Output:

```
[ 1, 3 ]
3
[ 3, 4 ]
[ 1, 2 ]
```

#### Example 10 (Hard): Filter using nested data with some()

Condition ke andar doosra array method bhi chal sakta hai. Yahan har user ke `orders` ke andar `some()` se check karte hain ki koi unpaid order hai ya nahi.

```jsx
const users = [
  { name: "niru", orders: [{ paid: true }, { paid: true }] },
  { name: "abhi", orders: [{ paid: true }, { paid: false }] },
  { name: "dev", orders: [] },
];

const hasUnpaid = users.filter((user) => user.orders.some((order) => !order.paid));

console.log(hasUnpaid.map((u) => u.name));
```

Output:

```
[ 'abhi' ]
```

`dev` ke orders khaali hain, to `some()` `false` deta hai aur `dev` filter ho jaata hai.

### Definition

**`filter()` creates a new array containing only the elements for which the callback returns a truthy value. It does not change the original array or the elements themselves, and the new array can be shorter than the original.**

### Points to Remember

- `filter()` naya array return karta hai, original nahi badalta.
- Callback `true` (truthy) ya `false` (falsy) return karta hai. `true` = rakho.
- Result ki length 0 se original ki length tak kuch bhi ho sakti hai.
- Callback ko `(element, index, array)` milta hai. Duplicate hatane mein `index` aur `array` kaam aate hain.
- `filter(Boolean)` saari falsy values (`0` bhi) hata deta hai.
- Elements ko badalna ho to `map()`, sirf pehla match chahiye to `find()`, sirf yes/no chahiye to `some()`.
- Immutable delete ka pattern: `list.filter((item) => item.id !== id)`.
- Condition mein `&&` (AND) aur `||` (OR) se multiple rules laga sakte ho.
- Nested array par check ke liye condition ke andar `some()` ya `every()` use kar sakte ho.

---

## 3. `reduce()`

### Introduction (Explanation in Hinglish)

`reduce()` poore array ko **ek single value** mein badal deta hai. Wo value number, string, object, array, kuch bhi ho sakti hai. Isme ek **accumulator** hota hai, jo ek chhote bag ki tarah har step par update hota rehta hai, aur aakhir mein wahi bag tumhe mil jaata hai.

Real-life example: dukaan ka cashier. Customer ka saaman ek-ek karke scan hota hai, aur ek running total badhta rehta hai. Aakhir mein final bill (single value) milta hai.

`reduce()` sabse powerful array method hai. `map()` aur `filter()` bhi `reduce()` se banaye ja sakte hain.

### How to use (Syntax)

```jsx
const result = array.reduce((accumulator, element, index, array) => {
  return newAccumulator;
}, initialValue);
```

| Part | Matlab |
| --- | --- |
| `accumulator` | Ab tak ka jama hua result (pichhli call ka return value) |
| `element` | Abhi ka item |
| `index`, `array` | Optional, `map()` jaise |
| `initialValue` | Accumulator ki shuruaati value (doosra argument) |
- Callback ko **hamesha accumulator return karna** hota hai. Jo return karoge, wahi agli call mein `accumulator` banega.
- `initialValue` dena best practice hai.

### When to use

- Ek array se **single value** nikaalni ho: sum, product, maximum, average.
- Array ko **object** mein badalna ho: count by key, group by, lookup by id.
- Nested arrays ko flatten karna ho.
- Functions ki chain (pipeline) banani ho.
- Ek hi pass mein kai results (min, max, total) nikaalne ho.

### When NOT to use

- Simple transform ya select ke liye `map()` / `filter()` zyada readable hain.
- Agar reduce ke andar bahut complex logic aa jaaye, to ek normal `for...of` loop zyada saaf ho sakta hai.

### Execution flow

```jsx
const total = [10, 20, 30].reduce((acc, n) => acc + n, 0);
```

1. `initialValue` `0` hai, to `acc = 0` se shuru.
2. Pehla element `10`: `acc + n = 0 + 10`, return `10`. Ab `acc = 10`.
3. Doosra element `20`: `10 + 20`, return `30`. Ab `acc = 30`.
4. Teesra element `30`: `30 + 30`, return `60`. Ab `acc = 60`.
5. Elements khatam, to final `acc = 60` return hota hai.

**Agar `initialValue` na do:** `acc` pehla element ban jaata hai aur loop doosre element se shuru hota hai. Khaali array par bina `initialValue` ke `TypeError` aata hai. Isliye hamesha `initialValue` do.

### Examples (Easy to Hard)

#### Example 1 (Easy): Sum of numbers

Classic example: saare numbers ko jodo. `0` se shuru karte hain.

```jsx
const numbers = [10, 20, 30];
const total = numbers.reduce((acc, n) => acc + n, 0);

console.log(total);
```

Output:

```
60
```

#### Example 2 (Easy): Product of numbers

Product ke liye shuruaat `1` se karte hain (kyunki `0` se shuru karoge to result hamesha 0 hoga).

```jsx
const numbers = [2, 3, 4];
const product = numbers.reduce((acc, n) => acc * n, 1);

console.log(product);
```

Output:

```
24
```

`initialValue` operation ke hisaab se chuno: jodne ke liye `0`, guna karne ke liye `1`.

#### Example 3 (Easy): Sum a field from objects

Cart ka total nikaalna: har item ki price aur quantity ka guna, phir sab ka jod.

```jsx
const cart = [
  { name: "pen", price: 10, qty: 3 },
  { name: "book", price: 150, qty: 1 },
  { name: "bag", price: 400, qty: 2 },
];

const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

console.log(total);
```

Output:

```
980
```

Yahan `acc` number hai, aur har step par `item.price * item.qty` jud raha hai: 30 + 150 + 800.

#### Example 4 (Medium): Find the maximum

`Math.max` ke bina maximum nikaalna. Accumulator mein ab tak ka sabse bada number rakhte hain.

```jsx
const numbers = [4, 9, 2, 7];
const max = numbers.reduce((best, n) => (n > best ? n : best), numbers[0]);

console.log(max);
```

Output:

```
9
```

Yahan `initialValue` array ka pehla element hai, taaki negative numbers par bhi sahi chale.

#### Example 5 (Medium): Count frequency (array to object)

Ab accumulator ek **object** hai. Har word ke liye uska count badhate hain.

```jsx
const fruits = ["apple", "banana", "apple", "cherry", "banana", "apple"];

const counts = fruits.reduce((acc, fruit) => {
  acc[fruit] = (acc[fruit] ?? 0) + 1;
  return acc;
}, {});

console.log(counts);
```

Output:

```
{ apple: 3, banana: 2, cherry: 1 }
```

`acc[fruit] ?? 0` ka matlab: pehli baar dikha to `0` maan lo, phir `+ 1`. Callback ke end mein `return acc` mat bhoolna.

#### Example 6 (Medium): Flatten an array of arrays

Accumulator ek array hai, aur har step par `concat` se naya array banta hai.

```jsx
const nested = [[1, 2], [3], [4, 5, 6]];
const flat = nested.reduce((acc, arr) => acc.concat(arr), []);
console.log(flat);
```

Output:

```
[ 1, 2, 3, 4, 5, 6 ]
```

Built-in alternative: `nested.flat()`. `reduce` se samajhna isliye zaroori hai kyunki isse tum custom flatten bhi likh sakte ho.

#### Example 7 (Medium): Group items by a key

Interview ka favourite. Objects ko kisi property ke basis par groups mein baanto. Har group ka ek array hota hai.

```jsx
const people = [
  { name: "niru", city: "Noida" },
  { name: "dev", city: "Delhi" },
  { name: "abhi", city: "Noida" },
  { name: "neha", city: "Delhi" },
];

const byCity = people.reduce((acc, person) => {
  const key = person.city;
  if (!acc[key]) acc[key] = [];
  acc[key].push(person.name);
  return acc;
}, {});

console.log(byCity);
```

Output:

```
{ Noida: [ 'niru', 'dev' ], Delhi: [ 'abhi', 'neha' ] }
```

#### Example 8 (Hard): Build a lookup object by id

Array ko object mein badlo, taaki id se turant item mil jaaye (har baar `find()` chalane ki zaroorat nahi).

```jsx
const users = [
  { id: 101, name: "niru" },
  { id: 102, name: "abhi" }, 
  { id: 103, name: "dev" },
];

const byId = users.reduce((acc, user) => {
  acc[user.id] = user;
  return acc;
}, {});

console.log(byId[102]);
console.log(Object.keys(byId));
```

Output:

```
{ id: 102, name: 'abhi' }
[ '101', '102', '103' ]
```

Ye pattern React/Redux mein normalized data ke liye bahut use hota hai.

#### Example 9 (Hard): Pipeline: compose functions with reduce

Accumulator kuch bhi ho sakta hai, even ek value jo functions ki list se baar-baar guzarti hai. Ye `pipe` function ka asli rup hai.

```jsx
const pipe = (...fns) => (input) => fns.reduce((value, fn) => fn(value), input);

const addOne = (n) => n + 1;
const double = (n) => n * 2;
const square = (n) => n * n;

const process = pipe(addOne, double, square);

console.log(process(3)); // ((3 + 1) * 2) ^ 2
```

Output:

```
64
```

Flow: `3` → `addOne` → `4` → `double` → `8` → `square` → `64`. Har function ka output agle function ka input banta hai.

#### Example 10 (Hard): One pass, many results (stats)

Ek hi `reduce` mein min, max, total, count aur average nikaalna. Accumulator ek object hai jisme sab kuch ek saath update hota hai.

```jsx
const marks = [72, 35, 90, 58, 66];

const stats = marks.reduce(
  (acc, m) => ({
    min: Math.min(acc.min, m),
    max: Math.max(acc.max, m),
    total: acc.total + m,
    count: acc.count + 1,
  }),
  { min: Infinity, max: -Infinity, total: 0, count: 0 }
);

stats.average = stats.total / stats.count;

console.log(stats);
```

Output:

```
{ min: 35, max: 90, total: 321, count: 5, average: 64.2 }
```

`min` ke liye `Infinity` se aur `max` ke liye `-Infinity` se shuru karte hain, taaki pehla number hamesha jeete.

### Definition

**`reduce()` runs a callback on each element of an array, passing along an accumulator, and returns a single final value built from all the elements. The accumulator starts as `initialValue` (or the first element if none is given) and becomes whatever the callback returns on each step.**

### Points to Remember

- `reduce()` poore array ko ek single value mein badalta hai (number, string, object ya array).
- Callback ko `(accumulator, element, index, array)` milta hai.
- Callback ko **accumulator return karna hi padta hai**, warna agli call mein `undefined` aa jaata hai.
- Hamesha `initialValue` do. Khaali array par bina `initialValue` ke `TypeError` aata hai.
- `initialValue` operation ke hisaab se: sum ke liye `0`, product ke liye `1`, group/count ke liye `{}`, flatten ke liye `[]`.
- Count, group by, lookup by id, flatten, pipe: sab `reduce()` ke classic patterns hain.
- Accumulator object ya array ho to ya to usi ko mutate karke return karo, ya har step par naya banao. Dono tareeke chalte hain.
- Bahut complex logic ke liye simple `for...of` loop zyada readable ho sakta hai.

---

## 4. `some()` (aur "any" ka sach)

> **Note:** JavaScript arrays mein `any()` naam ka method **hota hi nahi**. Uska kaam `some()` karta hai ("koi ek bhi item match kare"). `Promise.any()` alag cheez hai, wo promises ke liye hai, array ke liye nahi.
> 

### Introduction (Explanation in Hinglish)

`some()` check karta hai ki array mein **kam se kam ek item** condition poori karta hai ya nahi. Jawab sirf `true` ya `false`.

Real-life example: class mein poochna "kya koi ek bhi student late aaya hai?" Ek bhi mil gaya to jawab "haan", turant. Baaki students ko dekhne ki zaroorat nahi.

### How to use (Syntax)

```jsx
const result = array.some((element, index, array) => {
  return condition; // true ya false
});
```

- Pehla item jis par callback `true` return kare, wahin `some()` ruk jaata hai aur `true` deta hai. Ise **short-circuit** kehte hain.
- Agar kisi item par `true` nahi mila, to result `false`.

### When to use

- "Koi ek bhi match hai kya?" wale sawal: koi admin hai? koi field invalid hai? koi duplicate hai?
- Sirf haan/na chahiye, item khud nahi.

### When NOT to use

- Match hua item chahiye ho to `find()` use karo.
- Seedhi value ki barabari check karni ho to `includes()` simple hai.
- Saare matching items chahiye ho to `filter()`.

### Execution flow

```jsx
[1, 3, 4, 7].some((n) => n % 2 === 0);
```

1. `1`: even nahi, `false`, aage badho.
2. `3`: even nahi, `false`, aage badho.
3. `4`: even hai, `true`. Yahin ruk jao.
4. `7` kabhi check hi nahi hota. Final result `true`.

**Khaali array par:** koi item hai hi nahi, to `some()` hamesha `false` deta hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): Is there any even number?

Sabse simple use. Ek bhi even mil jaye to `true`.

```jsx
const numbers = [1, 3, 5, 8, 9];

console.log(numbers.some((n) => n % 2 === 0));
console.log([1, 3, 5].some((n) => n % 2 === 0));
```

Output:

```
true
false
```

#### Example 2 (Easy): Any value above 100?

Threshold cross hua ya nahi, ye check karna.

```jsx
const prices = [45, 80, 120, 60];

console.log(prices.some((p) => p > 100));
```

Output:

```
true
```

#### Example 3 (Easy): Is a name in the list?

Strings ke saath bhi same logic chalta hai.

```jsx
const team = ["niru", "abhi", "dev"];

console.log(team.some((name) => name === "abhi"));
console.log(team.some((name) => name === "zoya"));
```

Output:

```
true
false
```

Sirf barabari check karni ho to `team.includes("abhi")` zyada chhota hai.

#### Example 4 (Medium): Is any user an admin?

Objects ki array mein property ke basis par check.

```jsx
const users = [
  { name: "niru", role: "user" },
  { name: "abhi", role: "admin" },
  { name: "dev", role: "user" },
];

console.log(users.some((u) => u.role === "admin"));
```

Output:

```
true
```

#### Example 5 (Medium): Empty array gives false

Ek chhoti magar important baat: khaali array par `some()` hamesha `false` hota hai, kyunki match karne wala koi item hai hi nahi.

```jsx
console.log([].some((x) => x > 0));
console.log([].some(() => true));
```

Output:

```
false
false
```

Condition kuch bhi ho, result `false` hi rahega.

#### Example 6 (Medium): Form validation: any invalid field?

Real-life: form submit karne se pehle dekhna ki koi field galat to nahi.

```jsx
const fields = [
  { name: "email", value: "niru@mail.com" },
  { name: "phone", value: "" },
  { name: "city", value: "Noida" },
];

const hasEmpty = fields.some((f) => f.value.trim() === "");

console.log(hasEmpty);
console.log(hasEmpty ? "Form mein khaali field hai" : "Form theek hai");
```

Output:

```
true
Form mein khaali field hai
```

#### Example 7 (Medium): Proof of short-circuit

Ek counter se dekhte hain ki `some()` kitne items check karta hai.

```jsx
const numbers = [1, 3, 4, 7, 9, 11];
let checks = 0;

const found = numbers.some((n) => {
  checks++;
  return n % 2 === 0;
});

console.log(found);
console.log(checks);
```

Output:

```
true
3
```

Chhe items mein se sirf teen check hue. `4` milte hi `some()` ruk gaya. Isliye bade arrays mein ye `filter(...).length > 0` se tez hai.

#### Example 8 (Hard): Detect NaN in data

Data mein koi galat number hai kya? `Number.isNaN` ko seedha callback bana sakte ho.

```jsx
const clean = [10, 20, 30].map(Number);
const dirty = ["10", "abc", "30"].map(Number);

console.log(clean.some(Number.isNaN));
console.log(dirty.some(Number.isNaN));
```

Output:

```
false
true
```

`Number.isNaN` ek function hai, to usko callback ki jagah seedha pass kar sakte ho.

#### Example 9 (Hard): Nested some: any user has an unpaid order

Do levels ka check: kisi bhi user ke kisi bhi order ka `paid` false hai kya?

```jsx
const users = [
  { name: "niru", orders: [{ id: 1, paid: true }, { id: 2, paid: true }] },
  { name: "abhi", orders: [{ id: 3, paid: true }, { id: 4, paid: false }] },
];

const anyUnpaid = users.some((u) => u.orders.some((o) => !o.paid));

console.log(anyUnpaid);
```

Output:

```
true
```

Bahar wala `some` users par, andar wala `some` har user ke orders par chalta hai.

#### Example 10 (Hard): hasDuplicates helper

Interview classic: array mein duplicate hai ya nahi. Idea: agar kisi item ka pehla index uske apne index se alag hai, to wo pehle aa chuka hai.

```jsx
const hasDuplicates = (arr) => arr.some((x, i) => arr.indexOf(x) !== i);

console.log(hasDuplicates([1, 2, 3, 4]));
console.log(hasDuplicates([1, 2, 3, 2]));
console.log(hasDuplicates([]));
```

Output:

```
false
true
false
```

Is tareeke mein har item ke liye `indexOf` chalta hai, to ye bade arrays mein dheema hai. Bade data ke liye `new Set(arr).size !== arr.length` tez hai.

### some vs find vs includes

| Method | Kya return karta hai | Kab use karein |
| --- | --- | --- |
| `some(fn)` | `true` / `false` | Condition ke basis par "koi hai kya?" |
| `find(fn)` | Pehla matching item (ya `undefined`) | Match hua item khud chahiye |
| `includes(x)` | `true` / `false` | Seedhi value ki barabari |

### Definition

**`some()` tests whether at least one element in the array passes the test implemented by the callback. It returns `true` as soon as one element passes (short-circuit), and `false` if none do, including for an empty array.**

### Points to Remember

- JS arrays mein `any()` nahi hota. Uska kaam `some()` karta hai. `Promise.any()` alag hai.
- `some()` sirf `true` ya `false` deta hai.
- Pehla match milte hi ruk jaata hai (short-circuit).
- Khaali array par hamesha `false`.
- Callback ko `(element, index, array)` milta hai.
- Item chahiye to `find()`, saare matching items chahiye to `filter()`.

---

## 5. `every()`

### Introduction (Explanation in Hinglish)

`every()` check karta hai ki array ke **saare items** condition poori karte hain ya nahi. Jawab `true` ya `false`. Ye `some()` ka jodidaar hai.

Real-life example: exam result. "Kya saare students pass hue?" Ek bhi fail mila to jawab "nahi", turant.

### How to use (Syntax)

```jsx
const result = array.every((element, index, array) => {
  return condition; // true ya false
});
```

- Pehla item jis par callback `false` return kare, wahin `every()` ruk jaata hai aur `false` deta hai (short-circuit).
- Agar sab items par `true` aaya, to result `true`.

### When to use

- "Sab theek hai kya?" wale sawal: saari fields bhari hain? sab numbers positive hain? sab orders paid hain?
- Validation: pehle sab check, phir aage badho.

### When NOT to use

- Sirf "koi ek" chahiye to `some()`.
- Failing items ki list chahiye ho to `filter()` use karo (jaise `filter(x => !cond(x))`).

### Execution flow

```jsx
[2, 4, 5, 6].every((n) => n % 2 === 0);
```

1. `2`: even hai, `true`, aage badho.
2. `4`: even hai, `true`, aage badho.
3. `5`: even nahi, `false`. Yahin ruk jao.
4. `6` kabhi check hi nahi hota. Final result `false`.

**Khaali array par:** koi item condition tod hi nahi sakta, to `every()` hamesha `true` deta hai. (Ise "vacuous truth" kehte hain.)

### Examples (Easy to Hard)

#### Example 1 (Easy): Are all numbers even?

Sabse simple use. Ek bhi odd mila to `false`.

```jsx
console.log([2, 4, 6, 8].every((n) => n % 2 === 0));
console.log([2, 4, 5, 8].every((n) => n % 2 === 0));
```

Output:

```
true
false
```

#### Example 2 (Easy): Are all numbers positive?

Data validation ka common pattern.

```jsx
const amounts = [10, 25, 3, 99];
const withZero = [10, 0, 5];

console.log(amounts.every((n) => n > 0));
console.log(withZero.every((n) => n > 0));
```

Output:

```
true
false
```

#### Example 3 (Easy): Are all strings non-empty?

Har string mein kuch likha hona chahiye.

```jsx
const names = ["niru", "abhi", "dev"];
const withBlank = ["niru", "", "dev"];

console.log(names.every((s) => s.length > 0));
console.log(withBlank.every((s) => s.length > 0));
```

Output:

```
true
false
```

#### Example 4 (Medium): Are all users adults?

Objects ki array par property check.

```jsx
const users = [
  { name: "niru", age: 25 },
  { name: "abhi", age: 31 },
  { name: "dev", age: 17 },
];

console.log(users.every((u) => u.age >= 18));
console.log(users.slice(0, 2).every((u) => u.age >= 18));
```

Output:

```
false
true
```

#### Example 5 (Medium): Empty array gives true

`some()` ka ulta. Khaali array mein koi item rule tod nahi sakta, isliye `every()` `true` deta hai.

```jsx
console.log([].every((x) => x > 100));
console.log([].every(() => false));
```

Output:

```
true
true
```

Ye interview mein bahut pucha jaata hai. Condition kuch bhi ho, khaali array par `every()` hamesha `true` aur `some()` hamesha `false` hota hai.

#### Example 6 (Medium): Short-circuit proof

Counter se dekhte hain ki `every()` kitne items check karta hai.

```jsx
const numbers = [2, 4, 5, 6, 8, 10];
let checks = 0;

const result = numbers.every((n) => {
  checks++;
  return n % 2 === 0;
});

console.log(result);
console.log(checks);
```

Output:

```
false
3
```

Chhe mein se teen hi check hue. `5` par `false` mila to `every()` ruk gaya.

#### Example 7 (Medium): Form ready to submit?

Real-life: saari required fields bhari hain tabhi submit button chale.

```jsx
const form = { name: "niru", email: "niru@mail.com", city: "Noida" };
const required = ["name", "email", "city", "phone"];

const ready = required.every((key) => Boolean(form[key]));
const readyWithoutPhone = required.slice(0, 3).every((key) => Boolean(form[key]));

console.log(ready);
console.log(readyWithoutPhone);
```

Output:

```
false
true
```

`form.phone` hai hi nahi (`undefined`), isliye pehla result `false` aaya.

#### Example 8 (Hard): Is the array sorted?

`index` parameter ka use: har item ko uske pichhle item se compare karo.

```jsx
const isSorted = (arr) => arr.every((x, i) => i === 0 || arr[i - 1] <= x);

console.log(isSorted([1, 2, 2, 5, 9]));
console.log(isSorted([1, 3, 2, 4]));
console.log(isSorted([]));
```

Output:

```
true
false
true
```

`i === 0 ||` pehle item ke liye hai, jiske peeche koi item nahi hota.

#### Example 9 (Hard): Subset check

Kya `small` ke saare items `big` mein maujood hain?

```jsx
const isSubset = (small, big) => small.every((x) => big.includes(x));

console.log(isSubset([2, 3], [1, 2, 3, 4]));
console.log(isSubset([2, 9], [1, 2, 3, 4]));
console.log(isSubset([], [1, 2]));
```

Output:

```
true
false
true
```

Khaali array har array ka subset hota hai, ye `every()` ke empty-array rule se free mein mil gaya.

#### Example 10 (Hard): Palindrome and nested every

Do alag use ek saath. Pehla: string palindrome hai kya (pehla aur aakhri character, phir doosra aur doosra-aakhri, aise). Doosra: har user ke saare orders paid hain kya.

```jsx
const isPalindrome = (str) => {
  const chars = [...str.toLowerCase()];
  return chars.every((c, i) => c === chars[chars.length - 1 - i]);
};

console.log(isPalindrome("Level"));
console.log(isPalindrome("niru"));

const users = [
  { name: "niru", orders: [{ paid: true }, { paid: true }] },
  { name: "abhi", orders: [{ paid: true }, { paid: false }] },
];

console.log(users.every((u) => u.orders.every((o) => o.paid)));
console.log(users.slice(0, 1).every((u) => u.orders.every((o) => o.paid)));
```

Output:

```
true
false
false
true
```

Nested `every` mein bahar wala users par, andar wala orders par chalta hai. Ek bhi unpaid order mila to poora result `false`.

### some vs every (side by side)

|  | `some()` | `every()` |
| --- | --- | --- |
| Sawal | Koi ek bhi match? | Sab match? |
| Ruk jaata hai jab | Pehla `true` mile | Pehla `false` mile |
| Khaali array par | `false` | `true` |
| Relation | `every(f)` ka matlab hai `!some(x => !f(x))` |  |

### Definition

**`every()` tests whether all elements in the array pass the test implemented by the callback. It returns `false` as soon as one element fails (short-circuit), and `true` if all pass, including for an empty array.**

### Points to Remember

- `every()` sirf `true` ya `false` deta hai.
- Pehla fail milte hi ruk jaata hai (short-circuit).
- Khaali array par hamesha `true`. Yahi `some()` se sabse bada fark hai.
- Callback ko `(element, index, array)` milta hai. `index` se pichhle item se compare kar sakte ho.
- Validation ke liye perfect: "sab theek hai tabhi aage badho".

---

## 6. Final Revision

### Quick decision guide

| Sawal | Method |
| --- | --- |
| Har item ko badalna hai, count wahi rahega | `map` |
| Kuch items chhaantne hain | `filter` |
| Sab se ek value / object banani hai | `reduce` |
| Koi ek bhi match karta hai? | `some` |
| Sab match karte hain? | `every` |

### Empty array cheat sheet

| Call | Result |
| --- | --- |
| `[].map(f)` | `[]` |
| `[].filter(f)` | `[]` |
| `[].reduce(f, 0)` | `0` (initial value) |
| `[].reduce(f)` | `TypeError` |
| `[].some(f)` | `false` |
| `[].every(f)` | `true` |

### Common traps

- `["1", "2", "3"].map(parseInt)` gives `[1, NaN, NaN]`. Wajah: `parseInt` ko `index` bhi mil jaata hai. Sahi tareeka: `.map(Number)` ya `.map((s) => parseInt(s, 10))`.
- `filter(Boolean)` `0`, `""`, `null`, `undefined`, `NaN`, `false` sab hata deta hai. `0` bhi valid ho to dhyan rakho.
- `map` mein `return` bhool gaye to array `undefined` se bhar jaata hai.
- `reduce` mein accumulator return bhool gaye to agli call mein `undefined` aata hai.
- `reduce` bina initial value ke khaali array par `TypeError` deta hai.
- `some` aur `every` short-circuit karte hain, to callback mein side effects par bharosa mat karo.
- `map` ka result use na karna ho to `forEach` use karo.

### Chaining example

```jsx
const orders = [
  { id: 1, amount: 500, paid: true },
  { id: 2, amount: 300, paid: false },
  { id: 3, amount: 200, paid: true },
];

const paidTotal = orders
  .filter((o) => o.paid)
  .map((o) => o.amount)
  .reduce((sum, a) => sum + a, 0);

console.log(paidTotal);
```

Output:

```
700
```

[Questions:](array%20map,%20filter,%20reduce,%20some%20any/Questions%204028f1161e66801ba754fff12696c22a.md)