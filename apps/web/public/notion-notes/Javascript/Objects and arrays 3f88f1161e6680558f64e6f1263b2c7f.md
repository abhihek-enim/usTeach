# Objects and arrays

# JavaScript Objects & Arrays — Complete Notes

> Simple Hinglish explanations, execution flow, definitions aur points to remember. Har section pichhle section par build hota hai, isliye order mein padho.
> 

## Table of Contents

1. [Object Creation, Property Access aur Destructuring](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#1-object-creation-property-access-aur-destructuring)
2. [Spread aur Rest Syntax (`...`)](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#2-spread-aur-rest-syntax-)
3. [Optional Chaining (`?.`) aur Nullish Coalescing (`??`)](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#3-optional-chaining--aur-nullish-coalescing-)
4. [Array Mutation aur Non-Mutating Operations](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#4-array-mutation-aur-non-mutating-operations)
5. [Final Revision](https://claude.ai/chat/419e2918-9466-4424-8f90-a1dbc3a21e3d#5-final-revision)

---

## 1. Object Creation, Property Access aur Destructuring

### Explanation (Hinglish)

Object related information ko **key-value pairs** ke roop mein store karta hai. Ek contact card ki tarah socho: naam, age, role, sab ek hi card par likhe hain, aur har cheez ka ek label (key) hai.

```jsx
const user = {
  name: "Abhishek",
  age: 25,
  role: "Developer",
};
```

Yahan `name`, `age`, `role` keys hain aur `"Abhishek"`, `25`, `"Developer"` unki values.

### Property Access

Property ko access karne ke 2 tareeke hain.

**Dot notation:** jab property ka naam pehle se pata ho.

```jsx
console.log(user.name); // "Abhishek"
```

**Bracket notation:** jab property ka naam variable mein ho (dynamic), ya naam mein special characters hon.

```jsx
const key = "name";

console.log(user[key]); // "Abhishek"
console.log(user.key);  // undefined

const data = { "first-name": "Riya" };
console.log(data["first-name"]); // "Riya" (dot notation yahan kaam nahi karega)
```

**Execution flow**

1. `user[key]` mein JavaScript pehle `key` variable ki value nikalta hai: `"name"`.
2. Phir `user["name"]` access karta hai aur `"Abhishek"` milta hai.
3. `user.key` mein JavaScript `key` ko variable nahi, balki literal property naam `"key"` samajhta hai.
4. `user` mein `"key"` naam ki property nahi hai, isliye `undefined` milta hai.

### Missing Properties

Jo property object mein nahi hai, use access karne par error nahi aata, `undefined` milta hai.

```jsx
const user = {};

console.log(user.age);      // undefined
console.log("age" in user); // false
```

Lekin dhyan rakho: property exist karti ho aur uski value `undefined` ho, ye bhi possible hai.

```jsx
const user = { age: undefined };

console.log(user.age);      // undefined
console.log("age" in user); // true
```

Dono cases mein `user.age` `undefined` deta hai. Farak sirf `in` operator se pata chalta hai.

`in` operator **prototype chain** ko bhi check karta hai:

```jsx
console.log("toString" in {});           // true (Object.prototype se aaya)
console.log(Object.hasOwn({}, "toString")); // false (object ki apni property nahi)
console.log(Object.hasOwn({ a: 1 }, "a"));  // true
```

Sirf object ki **apni** property check karni ho to `Object.hasOwn()` use karo.

### Object Destructuring

Object ki properties ko seedha variables mein nikaalne ka short tareeka.

```jsx
const user = {
  name: "Abhishek",
  age: 25,
};

const { name, age } = user;

console.log(name); // "Abhishek"
console.log(age);  // 25
```

**Execution flow**

1. JavaScript `user` mein `name` naam ki property dhundhta hai aur uski value `name` variable mein daalta hai.
2. Wahi `age` ke saath hota hai.
3. Naye variables ke naam property ke naam se match hone chahiye.

### Renaming

Variable ka naam alag rakhna ho to `property: variableName` likho.

```jsx
const { name: userName } = user;

console.log(userName); // "Abhishek"
```

- `name` wo property hai jo `user` se padhi ja rahi hai.
- `userName` wo naya variable hai jo declare ho raha hai.

### Default Values

Property na mile to default value use hoti hai.

```jsx
const { age = 18 } = {};

console.log(age); // 18
```

**Default sirf `undefined` par lagta hai** (property missing ho ya value `undefined` ho). `null` par nahi:

```jsx
const { age = 18 } = { age: null };

console.log(age); // null
```

Ye wahi rule hai jo function default parameters ka hai.

### Destructuring deep copy nahi karta

```jsx
const user = {
  address: {
    city: "Noida",
  },
};

const { address } = user;

address.city = "Delhi";

console.log(user.address.city); // "Delhi"
```

**Execution flow**

1. `address` variable mein `user.address` ka **reference** aata hai, naya object nahi.
2. `address` aur `user.address` dono ek hi object ko point karte hain.
3. `address.city = "Delhi"` us shared object ko badal deta hai.
4. Isliye `user.address.city` bhi `"Delhi"` dikhata hai.

Nested object ko ek saath nikaalna ho to:

```jsx
const { address: { city } } = user;

console.log(city); // "Delhi"
```

Yahan `city` ek string hai (primitive), isliye wo value ki copy hai.

### Definition

**An object stores related data as key-value pairs. Properties are accessed with dot notation (known name) or bracket notation (dynamic name). Object destructuring extracts properties into variables, supports renaming and default values (applied only when the value is `undefined`), and does not deep-copy nested objects.**

### Points to Remember

- Object key-value pairs ka collection hai.
- Dot notation known naam ke liye. Bracket notation dynamic naam ya special characters ke liye.
- `user.key` literal `"key"` property dhundhta hai. `user[key]` variable `key` ki value use karta hai.
- Missing property `undefined` deti hai, error nahi.
- Property exist kare aur value `undefined` ho, ye bhi possible hai. Farak `in` se pata chalta hai.
- `in` prototype chain bhi check karta hai. Apni property ke liye `Object.hasOwn()`.
- Destructuring: `const { name, age } = user`. Rename: `{ name: userName }`.
- Default value sirf `undefined` par lagti hai, `null` par nahi.
- Destructuring nested objects ko deep copy nahi karta, reference share hota hai.

---

## 2. Spread aur Rest Syntax (`...`)

### Explanation (Hinglish)

`...` ka syntax ek hi hai, par kaam **position** ke hisaab se alag hota hai:

- **Spread:** values ko **failata** (expand karta) hai.
- **Rest:** bachi hui values ko **jama** (collect) karta hai.

Yaad rakhne ka tareeka: agar `...` value **de raha** hai (call ya literal mein) to spread. Agar `...` value **le raha** hai (parameter ya destructuring mein) to rest.

### Object Spread

Object ki shallow copy banata hai.

```jsx
const user = {
  name: "Abhishek",
  age: 25,
};

const copy = { ...user };

console.log(copy);          // { name: "Abhishek", age: 25 }
console.log(copy === user); // false
```

`copy` ek **naya** object hai, isliye `===` se compare karne par `false` aata hai.

### Property Overwriting

Spread ke baad likhi hui property pehle wali ko overwrite karti hai. **Order matter karta hai.**

```jsx
const user = { name: "Abhishek", age: 25 };

const updated = {
  ...user,
  age: 30,
};

console.log(updated.age); // 30
```

Order ulta kar do to result badal jaata hai:

```jsx
const updated2 = {
  age: 30,
  ...user,
};

console.log(updated2.age); // 25
```

**Execution flow**

1. Pehli example: `...user` se `age: 25` aata hai, phir `age: 30` usse overwrite kar deta hai. Result `30`.
2. Doosri example: pehle `age: 30` set hota hai, phir `...user` aata hai aur `age: 25` se overwrite kar deta hai. Result `25`.

Ye pattern immutable update ke liye bahut use hota hai: `{ ...old, field: newValue }`.

### Shallow Copy

```jsx
const original = {
  name: "Abhishek",
  address: {
    city: "Noida",
  },
};

const copy = { ...original };

copy.name = "Developer";
copy.address.city = "Delhi";

console.log(original.name);         // "Abhishek"
console.log(original.address.city); // "Delhi"
```

**Execution flow**

1. `{ ...original }` naya top-level object banata hai. Uski `name` ek string ki copy hai.
2. `address` ke andar ka object copy nahi hota. `copy.address` aur `original.address` ek hi object ko point karte hain.
3. `copy.name = "Developer"` sirf `copy` ko badalta hai. `original.name` safe rehta hai.
4. `copy.address.city = "Delhi"` shared object ko badalta hai. Isliye `original.address.city` bhi `"Delhi"` ho jaata hai.

```jsx
let obj = {
  name: "niru",
  age: 20,
  subject: {
    english: 90,
    hindi: 80,
    math: 70,
  },
};

const copyObj = JSON.parse(JSON.stringify(obj));
// jab hum stringify ka use kerte h toh obj phele string me convert hota h, then jab hum parse ka use kerte h toh nya object retun kerta h
```

console.log(copyObj == obj); 

Top-level properties independent hain, par nested object shared hai.

Agar nested update karna ho aur original ko safe rakhna ho, to us nested level ko bhi spread karo:

```jsx
const state = { user: { name: "Riya" }, tags: ["a"] };

const next = {
  ...state,
  user: { ...state.user, name: "Sam" },
};

console.log(state.user.name);          // "Riya"
console.log(next.user.name);           // "Sam"
console.log(state.tags === next.tags); // true (jo nahi badla wo share hota hai, aur theek hai)
```

### Array Spread

Array ke elements ko doosre array ya function call mein failata hai.

```jsx
const numbers = [1, 2, 3];

const copy = [...numbers];

console.log(copy);              // [1, 2, 3]
console.log([...numbers, 4]);   // [1, 2, 3, 4]
console.log([0, ...numbers]);   // [0, 1, 2, 3]
```

Array elements ko function ke alag-alag arguments ki tarah pass karna:

```jsx
const nums = [10, 20, 30];

console.log(Math.max(...nums)); // 30
```

`Math.max(...nums)` asal mein `Math.max(10, 20, 30)` ban jaata hai.

### Rest Parameters

Function ke bache hue arguments ko ek array mein jama karta hai.

```jsx
function sum(...numbers) {
  return numbers.reduce((total, number) => total + number, 0);
}

console.log(sum(10, 20, 30)); // 60
```

Rest parameter hamesha **aakhri** parameter hona chahiye:

```jsx
function example(first, ...remaining) {
  console.log(first);
  console.log(remaining);
}

example(10, 20, 30);
// 10
// [20, 30]
```

**Execution flow**

1. `example(10, 20, 30)` call hota hai.
2. `first` ko pehla argument `10` milta hai.
3. Baaki arguments `20, 30` ek array mein jama hokar `remaining` mein aate hain: `[20, 30]`.

### Object Rest Properties

Destructuring mein jo properties alag se nahi nikaali, unhe ek naye object mein jama karta hai.

```jsx
const user = {
  name: "Abhishek",
  age: 25,
  role: "Developer",
};

const { name, ...details } = user;

console.log(name);    // "Abhishek"
console.log(details); // { age: 25, role: "Developer" }
```

Array destructuring mein bhi rest chalta hai:

```jsx
const [head, ...tail] = [1, 2, 3];

console.log(head); // 1
console.log(tail); // [2, 3]
```

### Spread vs Rest: ek nazar mein

|  | Spread | Rest |
| --- | --- | --- |
| Kaam | Values ko failata hai | Bachi values ko jama karta hai |
| Kahan likhte hain | Function call, array literal, object literal | Function parameter, destructuring |
| Example | `Math.max(...nums)` | `function sum(...nums) {}` |
| Result | Alag-alag values | Ek array ya object |

### Definition

**Spread (`...`) expands the elements of an array or the own enumerable properties of an object into another array, object or function call, creating shallow copies. Rest (`...`) collects the remaining arguments or properties into a single array or object.**

### Points to Remember

- Spread failata hai, rest jama karta hai. Dono ka syntax `...` hi hai.
- Object aur array spread dono **shallow copy** banate hain.
- Nested objects shared reh sakte hain. Nested update ke liye us level ko bhi spread karo.
- Object spread mein baad wali property pehle wali ko overwrite karti hai. Order matter karta hai.
- Object spread sirf object ki apni enumerable properties copy karta hai.
- Rest parameter hamesha aakhri hona chahiye.
- `{ name, ...details } = user` mein `details` mein bachi hui properties aati hain.
- `{ ...old, field: newValue }` immutable update ka common pattern hai.

---

## 3. Optional Chaining (`?.`) aur Nullish Coalescing (`??`)

### Explanation (Hinglish)

Real data mein aksar kuch properties missing hoti hain (jaise API response mein). Agar missing cheez ke andar ghusne ki koshish karo to program crash ho jaata hai. Ye do operators isi problem ko solve karte hain:

- `?.` **safe access** deta hai (crash nahi hota).
- `??` **fallback value** deta hai (sirf tab jab value `null` ya `undefined` ho).

### The Problem

`null` ya `undefined` ki property access karne par `TypeError` aata hai.

```jsx
const user = {};

console.log(user.address.city); // TypeError: Cannot read properties of undefined (reading 'city')
```

**Execution flow**

1. `user.address` missing hai, isliye `undefined` milta hai.
2. Ab `undefined.city` access karne ki koshish hoti hai.
3. `undefined` ki koi property nahi hoti, isliye `TypeError` aata hai.

### Optional Chaining (`?.`)

`?.` ke pehle wali value `null` ya `undefined` ho to chain wahin ruk jaati hai aur result `undefined` aata hai. Error nahi aata.

```jsx
const user = {};

console.log(user.address?.city); // undefined
```

Nested access:

```jsx
const data = {
  profile: {
    address: {
      city: "Noida",
    },
  },
};

console.log(data.profile?.address?.city); // "Noida"
```

**Short-circuit:** `?.` jahan ruk gaya, uske baad ka poora chain skip ho jaata hai:

```jsx
const u = {};

console.log(u.profile?.address.city); // undefined (profile missing hai, to .address.city evaluate hi nahi hua)
```

`?.` ke teen forms hain:

```jsx
user?.name;        // property access
arr?.[0];          // bracket access
fn?.();            // function call

const arr = null;
console.log(arr?.[0]); // undefined
```

### Optional Method Calls

```jsx
const config = {};

config.onSuccess?.(); // koi error nahi, call skip ho gayi
```

`onSuccess` `null` ya `undefined` ho to call skip hoti hai. Lekin value function na ho to phir bhi error aata hai:

```jsx
const config2 = {
  onSuccess: 10,
};

config2.onSuccess?.(); // TypeError: config2.onSuccess is not a function
```

Kyunki `10` `null`/`undefined` nahi hai, to `?.` ne chain roki nahi, aur `10()` call karne par error aaya. Optional chaining types validate nahi karta.

### Nullish Coalescing (`??`)

Left side `null` ya `undefined` ho tabhi right side ki value deta hai.

```jsx
const name = null ?? "Guest";

console.log(name); // "Guest"
```

### `||` vs `??`

| Value | `value || "Default"` | `value ?? "Default"` |
| --- | --- | --- |
| `undefined` | `"Default"` | `"Default"` |
| `null` | `"Default"` | `"Default"` |
| `0` | `"Default"` | `0` |
| `false` | `"Default"` | `false` |
| `""` | `"Default"` | `""` |
| `"Hello"` | `"Hello"` | `"Hello"` |
- `||` **saari falsy values** par fallback deta hai.
- `??` sirf `null` aur `undefined` par fallback deta hai.

### Practical Example

```jsx
const settings = {
  volume: 0,
};

console.log(settings.volume || 50); // 50 (galat: 0 valid volume hai)
console.log(settings.volume ?? 50); // 0  (sahi)
```

**Execution flow**

1. `settings.volume` `0` hai, jo falsy hai.
2. `||` falsy dekhte hi right side `50` return kar deta hai, jabki user ne jaan-boojh kar volume `0` rakha tha.
3. `??` sirf `null`/`undefined` ko "missing" maanta hai. `0` missing nahi hai, isliye `0` hi rehta hai.

Jab `0`, `false` ya `""` valid values ho sakti hon, tab `??` use karo.

### Dono ko saath use karna

```jsx
const response = {};

const city = response.data?.user?.address?.city ?? "Unknown";

console.log(city); // "Unknown"
```

`?.` safely nested value tak jaata hai (missing ho to `undefined`), aur `??` us `undefined` ko fallback se replace kar deta hai.

### `??` ko `||` / `&&` ke saath mix karna

`??` ko `||` ya `&&` ke saath bina brackets ke mix karna **SyntaxError** hai. Brackets lagana zaroori hai:

```jsx
const value = 0;
const fallback = null;
const anotherFallback = 5;

const result = (value || fallback) ?? anotherFallback;

console.log(result); // 5
```

### Definition

**Optional chaining (`?.`) stops a property access, bracket access or function call when the value before it is `null` or `undefined`, returning `undefined` instead of throwing. Nullish coalescing (`??`) returns its right-hand operand only when the left-hand operand is `null` or `undefined`.**

### Points to Remember

- `null`/`undefined` ki property access karne par `TypeError` aata hai.
- `?.` chain ko `null`/`undefined` par rok deta hai aur `undefined` return karta hai.
- `?.` short-circuit karta hai: ruka to baaki chain evaluate nahi hota.
- Forms: `obj?.prop`, `arr?.[0]`, `fn?.()`.
- `obj.method?.()` tab call skip karta hai jab `method` `null`/`undefined` ho. Non-function value par phir bhi `TypeError`.
- `?.` types validate nahi karta.
- `??` sirf `null`/`undefined` par fallback deta hai. `0`, `false`, `""` ko valid maanta hai.
- `||` saari falsy values par fallback deta hai.
- `a?.b?.c ?? "default"` ek common combined pattern hai.
- `??` ko `||`/`&&` ke saath mix karne par brackets zaroori hain, warna SyntaxError.

---

## 4. Array Mutation aur Non-Mutating Operations

### Explanation (Hinglish)

**Mutation** ka matlab hai existing array ko hi badal dena.

```jsx
const numbers = [1, 2, 3];

numbers.push(4);

console.log(numbers); // [1, 2, 3, 4]
```

Yahan `numbers` wahi purana array hai, bas uske andar ek element add ho gaya.

Alternative **non-mutating** operations hain jo original ko chhue bina **naya** array/result return karti hain.

### `const` array ko immutable nahi banata

```jsx
const numbers = [1, 2, 3];

numbers.push(4); // allowed

numbers = [5, 6]; // TypeError: Assignment to constant variable.
```

`const` sirf variable ki **binding** ko lock karta hai (dobara assign nahi kar sakte). Referenced array ke andar ka data badalna phir bhi allowed hai.

### Common Mutating Methods

| Method | Behavior |
| --- | --- |
| `push()` | End mein elements add karta hai |
| `pop()` | Aakhri element hatata hai |
| `unshift()` | Shuru mein elements add karta hai |
| `shift()` | Pehla element hatata hai |
| `splice()` | Elements add, remove ya replace karta hai |
| `sort()` | Existing array ko sort karta hai |
| `reverse()` | Existing array ko ulta karta hai |

```jsx
const numbers = [3, 1, 2];

numbers.sort();

console.log(numbers); // [1, 2, 3] (original badal gaya)
```

`sort()` original array ko badalta hai **aur** wahi array return karta hai:

```jsx
const nums = [3, 1, 2];
const sorted = nums.sort();

console.log(sorted === nums); // true (dono same array hain)
```

`splice()` ka example:

```jsx
const a = [1, 2, 3, 4];

const removed = a.splice(1, 2); // index 1 se 2 elements hatao

console.log(removed); // [2, 3]
console.log(a);       // [1, 4]
```

### Non-Mutating Operations

Ye original array ko nahi badalte, naya result return karte hain.

| Method | Behavior |
| --- | --- |
| `slice()` | Ek hisse ki shallow copy return karta hai |
| `concat()` | Arrays ko jod kar naya array deta hai |
| `map()` | Transform kiye hue results ka naya array deta hai |
| `filter()` | Select kiye hue elements ka naya array deta hai |
| `toSorted()` | Sorted copy deta hai |
| `toReversed()` | Reversed copy deta hai |
| `toSpliced()` | Modified copy deta hai |

```jsx
const numbers = [3, 1, 2];

const sorted = numbers.toSorted();

console.log(numbers); // [3, 1, 2] (original safe)
console.log(sorted);  // [1, 2, 3]
```

```jsx
const c = [1, 2, 3, 4];

console.log(c.slice(1, 3));        // [2, 3]
console.log(c);                    // [1, 2, 3, 4] (original safe)
console.log([3, 1, 2].toReversed()); // [2, 1, 3]
console.log([1, 2, 3, 4].toSpliced(1, 2)); // [1, 4]
```

(`toSorted`, `toReversed`, `toSpliced` naye ES2023 methods hain. Purane environments mein `[...arr].sort()` use karo.)

### Assignment array ko copy nahi karta

```jsx
const original = [1, 2, 3];
const a = original;
const b = [...original];

a.push(4);
b.push(5);

console.log(original); // [1, 2, 3, 4]
console.log(a);        // [1, 2, 3, 4]
console.log(b);        // [1, 2, 3, 5]
```

**Execution flow**

1. `const a = original` sirf reference copy karta hai. `a` aur `original` ek hi array ko point karte hain.
2. `const b = [...original]` naya array banata hai. `b` alag array hai.
3. `a.push(4)` shared array ko badalta hai, isliye `original` mein bhi `4` dikhta hai.
4. `b.push(5)` sirf `b` ko badalta hai.

### Equality aur Object Identity

```jsx
const a = [1, 2, 3];
const b = [...a];

console.log(a === b);                // false
console.log([1, 2, 3] === [1, 2, 3]); // false
```

Arrays **identity** se compare hote hain, contents se nahi. Do alag arrays jinme same values hon, wo bhi strictly equal nahi hote.

### Array ki Shallow Copy

```jsx
const a = [{ value: 1 }];
const b = [...a];

b[0].value = 10;

console.log(a[0].value); // 10
```

Arrays alag hain, par unke andar ka pehla object shared hai.

**Element replace karna alag behave karta hai:**

```jsx
const c = [{ value: 1 }];
const d = [...c];

d[0] = { value: 2 };

console.log(c[0].value);     // 1
console.log(d[0].value);     // 2
console.log(c[0] === d[0]);  // false
```

**Execution flow**

1. Pehli example: `b[0]` aur `a[0]` ek hi object ko point karte hain. `b[0].value = 10` us **shared object ko mutate** karta hai, isliye `a[0].value` bhi `10` hai.
2. Doosri example: `d[0] = { value: 2 }` `d` array ki slot ko ek **naya object point** karwata hai. `c[0]` abhi bhi purane object ko point karta hai.

Yaani object ko mutate karna aur slot ko replace karna alag cheezein hain.

### React mein relevance

React state ko mutate nahi karte. Naya array/object banate hain, taaki React change detect kar sake.

```jsx
const [items, setItems] = useState([1, 2, 3]);

// Item add karna
setItems((previous) => [...previous, 4]);

// Item hatana
setItems((previous) => previous.filter((item) => item !== 2));

// Items transform karna
setItems((previous) => previous.map((item) => item * 2));
```

Ye sab naye arrays banate hain, isliye state changes track karna aasaan hota hai. Lekin nested objects ko independent update karna ho to unhe bhi copy karna padega (Section 2).

### Definition

**Mutation means changing an existing array in place (`push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`). Non-mutating operations (`slice`, `concat`, `map`, `filter`, `toSorted`, `toReversed`, `toSpliced`) return new results and leave the original unchanged. `const` only prevents reassigning the variable, not mutating the array, and arrays are compared by identity, not by contents.**

### Points to Remember

- Mutation = existing array ko badalna.
- `const` binding ko lock karta hai, array ko immutable nahi banata.
- Mutating methods: `push`, `pop`, `unshift`, `shift`, `splice`, `sort`, `reverse`.
- `sort()` aur `reverse()` original ko badalte hain aur wahi array return karte hain.
- Non-mutating: `slice`, `concat`, `map`, `filter`, `toSorted`, `toReversed`, `toSpliced`.
- `const b = a` array copy nahi karta, sirf reference copy karta hai.
- `[...arr]` ek naya array (shallow copy) banata hai.
- `===` arrays ko identity se compare karta hai, contents se nahi.
- Shallow copy mein elements ke andar ke objects shared rehte hain.
- Shared object ko mutate karna aur slot mein naya object daalna alag baatein hain.
- React state mein mutate nahi karte. `[...prev, x]`, `filter`, `map` se naya array banate hain.

---

## 5. Final Revision

### Core Mental Models

1. **Objects:** keys ke zariye access hone wali properties ka collection.
2. **Destructuring:** property values ko variables mein nikaalta hai. Nested objects deep-copy nahi hote.
3. **Spread:** values ko failata hai. Arrays/objects banane par shallow copy deta hai.
4. **Rest:** bache hue arguments ya properties ko jama karta hai.
5. **Optional chaining:** `null`/`undefined` ke baad access rok deta hai.
6. **Nullish coalescing:** sirf `null`/`undefined` par fallback deta hai.
7. **Mutation:** existing array ya object ko badalna.
8. **Non-mutating operations:** original ko chhue bina naya result dena.
9. **References:** alag arrays/objects bhi nested objects share kar sakte hain.
10. **Identity:** `===` object ki identity compare karta hai, structure nahi.

### Quick Summary Table

| Topic | Ek line mein |
| --- | --- |
| Property access | Dot = known naam, bracket = dynamic naam. Missing property `undefined` deti hai |
| Destructuring | `const { name: n = "x" } = obj`. Default sirf `undefined` par |
| Spread | Failata hai, shallow copy banata hai, baad wali property jeetti hai |
| Rest | Jama karta hai, hamesha aakhri |
| `?.` | Safe access, short-circuit, `undefined` return |
| `??` | Sirf `null`/`undefined` par fallback (`0`/`false`/`""` safe) |
| Array mutation | `push/pop/shift/unshift/splice/sort/reverse` original badalte hain |
| Non-mutating | `slice/concat/map/filter/toSorted/...` naya result dete hain |
| Copy | `=` copy nahi karta, spread shallow copy karta hai |
| Equality | Arrays/objects identity se compare hote hain |

### The Most Important Distinction

**Variable ko dobara assign karna (`=`), object ko mutate karna, aur naya copy banana teen alag cheezein hain. `const` sirf pehli ko rokta hai. Spread sirf top level ki copy banata hai. Nested data ko safe rakhne ke liye jis level ko badalna hai, us level ko bhi copy karna padta hai.**