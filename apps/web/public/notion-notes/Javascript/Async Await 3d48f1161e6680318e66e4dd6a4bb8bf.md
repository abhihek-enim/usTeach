# Async Await

# JavaScript Promises aur async/await Notes (Hinglish)

Is file mein Promises aur async/await ko step by step samjhaya hai: synchronous vs asynchronous se shuru karke Promise, chaining, async/await, parallel vs sequential, Promise combinators, event loop, aur common mistakes tak. Har section mein **Explanation, How to use, When to use, Execution flow, Examples (Easy se Hard), Definition, Points to Remember** hain. Saare outputs real Node run se liye gaye hain.

```jsx
// javascript: single threaded language: issme ek baar me ek he process execute hoskti:
// at a time only one process can be executed in the javascript engine.
// javascript code is executed synchronously: line by line.
// each line is pushed in the callstack, executed and poped from callstack. \

// here is the issue: what if a synchronous code takes a lot of time:

// to solve this issue, we added async behaviour:

// simple sa mtlb: jo bhi task zada time lega, ussko asynchrounously execute kro.

// callback, promise, async/await

// async via callback means: ek function jo executing function me kaam krega or result return krega.

// callback hell: code is messy, for each callback we need individual look for error.

// Promise: an object which represent eventual completion of a task.
// promise: 3: pending, fullfilled, rejected, settled: kuch output

// Promise.resolve(2) : resolved promise return kerta,

// if .then return a value, then next work can be handed over to a '.then'

// try catch: try k andar logical code hota h,  jo ager fata toh catch k andar erro milega.

// Promise.all : jitne bhi promsis execute kerne h, unko array me provide kerdo,
// promise.all has a problem: if one promise is rejected, we dont get result of any promise.
// so thats why we use Promise.allSettled
// it returns object for every promise with it status and value{ status: 'fulfilled', value: 'hello' }

// jab hum promises ko sequentially(ek k baad ek) execute kerte h toh, execution time accumulate hota h, mtlb ki har promise ka execution time add hota jaiga

// event loop: it is an execution mechanism of javascript. 
// all synchronous code is executed immediately pushed in call stack and executed. 

// async : two: promise based, time based

// promise based: then catch, async await, : mircotask queue

// setTimeout, setInterval: macrotask queue. 

// stack: LIFO: last in first out
// queue: first in first out
```

## Contents

1. Synchronous vs Asynchronous
2. Promise Basics
3. Promise Chaining aur Error Handling
4. async / await
5. Sequential vs Parallel
6. Promise.all, allSettled, race, any
7. Event Loop: Microtask vs Macrotask
8. Common Mistakes
9. Final Revision

## Seedha roadmap

| Step | Problem | Solution |
| --- | --- | --- |
| 1 | Slow kaam page freeze karta hai | Async code |
| 2 | Callbacks nest hote hain (callback hell) | Promise (`then`) |
| 3 | `then` chains bhi lambi aur ulajhi ho jaati hain | `async/await` |
| 4 | Kai kaam ek saath chalane hain | `Promise.all` aur dost |
| 5 | Order samajh nahi aata | Event loop (microtask vs macrotask) |

---

## 1. Synchronous vs Asynchronous

### Explanation (Hinglish)

JavaScript mein **ek hi thread** hota hai, yaani ek time par sirf ek kaam chalta hai. Code upar se neeche, ek line ke baad doosri line chalti hai. Ise **synchronous** code kehte hain.

Problem tab aati hai jab koi kaam slow ho, jaise server se data lana, file padhna ya timer. Agar JS us kaam ka wait karta rahe, to poora page freeze ho jaayega (scroll, click, sab ruk jaayega).

Isliye slow kaam **asynchronous** tareeke se hota hai: JS us kaam ko "baad mein" ke liye side par rakh deta hai, aage ka code chalata rehta hai, aur kaam poora hone par uska result wapas laata hai.

Real-life example: restaurant mein order dene ke baad tum kitchen ke bahar khade nahi rehte. Token lekar seat par baith jaate ho, aur khana ready hone par tumhe bulaya jaata hai. Token = "baad mein result milega" ka promise.

### How to use (Syntax)

Async kaam karne ke 3 tareeke hain, purane se naye ki taraf:

| Tareeka | Kaisa dikhta hai |
| --- | --- |
| Callback | `doTask(function (result) { ... })` |
| Promise | `doTask().then((result) => { ... })` |
| async/await | `const result = await doTask();` |

Is section mein sirf callback aur async ka basic idea hai. Promise aur async/await aage ke sections mein hain.

### When to use

- Network request, timer, file read, database query jaise **wait wale kaam** async hi hote hain.

### When NOT to use

- Chhote, turant hone wale kaam (math, array methods) ko async banane ki zaroorat nahi.

### Execution flow

```jsx
console.log("A");
setTimeout(() => console.log("B"), 200);
setTimeout(() => console.log("D"), 100);
console.log("C");
```

1. `console.log("A")` turant chalta hai. `A` print.
2. `setTimeout` timer ko browser/Node ke paas bhej deta hai aur **turant aage badh jaata hai**. Callback abhi nahi chalta.
3. `console.log("C")` chalta hai. `C` print.
4. Poora sync code khatam hone ke baad, timer ka callback chalta hai. `B` print.

Isliye `0` ms ka timer bhi hamesha sync code ke **baad** chalta hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): Sync code: line by line

Bina kisi async cheez ke, code upar se neeche chalta hai.

```jsx
console.log("1");
console.log("2");
console.log("3");
```

Output:

```
1
2
3
```

#### Example 2 (Easy): setTimeout(0) hamesha baad mein

Delay `0` ho tab bhi callback sync code ke baad hi chalta hai.

```jsx
console.log("start");

setTimeout(() => {
  console.log("timer");
}, 0);

console.log("end");
```

Output:

```
start
end
timer
```

Timer ka callback tab chalta hai jab main code (call stack) khaali ho jaata hai.

#### Example 3 (Medium): Chhota delay pehle chalta hai

Do timers ka order code ke order se nahi, delay se decide hota hai.

```jsx
setTimeout(() => console.log("niru (200ms)"), 200);
setTimeout(() => console.log("abhi (100ms)"), 100);

console.log("sync done");
```

Output:

```
sync done
abhi (100ms)
niru (200ms)
```

Code mein niru pehle likha hai, par abhi ka delay kam hai, isliye abhi pehle print hua.

#### Example 4 (Medium): Callback se result wapas lena

Purane tareeke mein hum ek function dete hain jo kaam poora hone par chalta hai (callback).

```jsx
function getUser(id, callback) {
  setTimeout(() => {
    callback({ id: id, name: "niru" });
  }, 100);
}

console.log("request bheji");

getUser(1, (user) => {
  console.log("user mila:", user.name);
});

console.log("request ke baad ka code");
```

Output:

```
request bheji
request ke baad ka code
user mila: niru
```

`getUser` ka result return nahi hota, callback ke through aata hai. Isliye `request ke baad ka code` pehle print hua.

#### Example 5 (Hard): Callback hell

Jab ek async kaam ke baad doosra aur phir teesra karna ho, callbacks andar andar nest hote jaate hain. Isse **callback hell** (pyramid of doom) kehte hain.

```jsx
function getUser(id, cb) {
  setTimeout(() => cb(null, { id, name: "abhi" }), 50);
}
function getOrders(userId, cb) {
  setTimeout(() => cb(null, ["pen", "book"]), 50);
}
function getPrice(item, cb) {
  setTimeout(() => cb(null, item === "pen" ? 10 : 150), 50);
}

getUser(1, (err, user) => {
  if (err) return console.log("error");
  getOrders(user.id, (err, orders) => {
    if (err) return console.log("error");
    getPrice(orders[0], (err, price) => {
      if (err) return console.log("error");
      console.log(user.name, orders[0], price);
    });
  });
});
```

Output:

```
abhi pen 10
```

Teen kaam aur teen level ka nesting. Har level par error check alag se likhna padta hai. Promises aur async/await isi problem ko solve karte hain.

### Definition

**Synchronous code runs line by line, each line waiting for the previous one to finish. Asynchronous code starts a slow task, lets the rest of the program continue, and handles the result later (through a callback, a promise, or async/await), so the single JavaScript thread is never blocked.**

### Points to Remember

- JS single-threaded hai: ek time par ek hi line chal rahi hoti hai.
- Slow kaam (timer, network, file) async hote hain, taaki page freeze na ho.
- Async callback hamesha **sync code poora hone ke baad** chalta hai, chahe delay `0` ho.
- Timers ka order delay se decide hota hai, code mein likhe order se nahi.
- Callbacks nest hone lagein to code samajhna mushkil ho jaata hai (callback hell). Is wajah se Promises aaye.

---

## 2. Promise Basics

### Explanation (Hinglish)

**Promise** ek object hai jo kehta hai: "abhi result nahi hai, par baad mein aayega (ya fail hoga)". Ye restaurant ke token jaisa hai. Token mil gaya, khana abhi nahi mila, par ya to khana milega ya bataya jaayega ki nahi ban sakta.

Promise ki 3 states hoti hain:

| State | Matlab |
| --- | --- |
| `pending` | Kaam chal raha hai, result abhi nahi aaya |
| `fulfilled` | Kaam safal hua, value mil gayi |
| `rejected` | Kaam fail hua, error mila |

`fulfilled` ya `rejected` hone ke baad promise **settled** kehlata hai. Settle hone ke baad state **kabhi nahi badalti**.

### How to use (Syntax)

```jsx
// 1. Banana
const p = new Promise((resolve, reject) => {
  // kaam karo
  // safal hua:  resolve(value)
  // fail hua:   reject(error)
});

// 2. Use karna
p.then((value) => { /* fulfilled hone par */ })
 .catch((error) => { /* rejected hone par */ })
 .finally(() => { /* dono cases mein, aakhir mein */ });
```

Short ways: `Promise.resolve(value)` (turant fulfilled) aur `Promise.reject(error)` (turant rejected).

### When to use

- Jab koi kaam baad mein poora hoga aur tumhe uska result chahiye.
- Callback-based code (jaise `setTimeout`) ko promise mein lapetne ke liye.

### When NOT to use

- Agar function pehle se promise return karta hai (jaise `fetch`), to use dobara `new Promise` mein mat lapeto.

### Execution flow

```jsx
const p = new Promise((resolve) => {
  setTimeout(() => resolve("done"), 100);
});
p.then((v) => console.log(v));
```

1. `new Promise(...)` banta hai. Andar ka function (**executor**) turant, synchronously chalta hai.
2. Executor timer lagata hai aur khatam. Promise abhi **pending** hai.
3. `p.then(...)` ek callback register karta hai. Promise abhi pending hai, to callback ruka rehta hai.
4. 100 ms baad `resolve("done")` chalta hai. Promise **fulfilled** ho jaata hai.
5. Registered `then` callback ko value `"done"` milti hai aur wo chalta hai. `done` print.

### Examples (Easy to Hard)

#### Example 1 (Easy): Promise ki teen states

`console.log` se promise ki current state dikh jaati hai.

```jsx
const a = Promise.resolve("done");
const b = new Promise(() => {});
const c = Promise.reject("fail");
c.catch(() => {}); // error handle kar diya, warna warning aati

console.log(a);
console.log(b);
console.log(c);
```

Output:

```
Promise { 'done' }
Promise { <pending> }
Promise { <rejected> 'fail' }
```

`b` mein kabhi `resolve` call nahi hota, isliye wo hamesha pending rehta hai.

#### Example 2 (Easy): then se value lena

`then` ka callback tab chalta hai jab promise fulfilled ho. Wo hamesha sync code ke baad chalta hai.

```jsx
Promise.resolve(5).then((value) => {
  console.log("value:", value);
});

console.log("sync code pehle");
```

Output:

```
sync code pehle
value: 5
```

Promise pehle se fulfilled hai, phir bhi `then` ka callback sync code ke baad chala.

#### Example 3 (Easy): Timer ko promise banana

Ye pattern bahut kaam aata hai: ek `wait` function jo kuch der baad promise fulfill karta hai.

```jsx
const wait = (ms, value) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

wait(100, "niru aa gaya").then((msg) => console.log(msg));
console.log("wait shuru hua");
```

Output:

```
wait shuru hua
niru aa gaya
```

#### Example 4 (Medium): reject aur catch

Kaam fail ho to `reject` call karte hain. Error `catch` mein aata hai.

```jsx
const divide = (a, b) =>
  new Promise((resolve, reject) => {
    if (b === 0) reject(new Error("zero se divide nahi hota"));
    else resolve(a / b);
  });

divide(10, 2).then((r) => console.log("result:", r));

divide(10, 0)
  .then((r) => console.log("result:", r))
  .catch((err) => console.log("error:", err.message));
```

Output:

```
result: 5
error: zero se divide nahi hota
```

Dono promises ek saath chale. Dono ke outputs aaye, alag alag.

#### Example 5 (Medium): finally hamesha chalta hai

`finally` success ho ya failure, dono mein chalta hai. Aksar loader band karne ya cleanup ke liye use hota hai.

```jsx
const ok = Promise.resolve("success");
const bad = Promise.reject(new Error("failure"));

ok.then((v) => console.log("ok:", v)).finally(() => console.log("ok ke baad finally"));

bad
  .catch((e) => console.log("bad:", e.message))
  .finally(() => console.log("bad ke baad finally"));
```

Output:

```
ok: success
bad: failure
ok ke baad finally
bad ke baad finally
```

`finally` ko koi value nahi milti. Wo sirf ye batata hai ki kaam khatam ho gaya.

#### Example 6 (Medium): Promise sirf ek baar settle hota hai

Pehla `resolve` ya `reject` jeet jaata hai. Uske baad ke calls ignore ho jaate hain.

```jsx
const p = new Promise((resolve, reject) => {
  resolve("pehla");
  resolve("doosra");
  reject(new Error("teesra"));
});

p.then((v) => console.log(v)).catch((e) => console.log("error", e.message));
```

Output:

```
pehla
```

Ye promise ka bada rule hai: state ek baar badal gayi, to wahi final hai.

#### Example 7 (Hard): Executor sync chalta hai, then async

Order samajhna interview mein bahut poochha jaata hai. `new Promise` ke andar ka code turant chalta hai, par `then` ka code baad mein.

```jsx
console.log("1: start");

const p = new Promise((resolve) => {
  console.log("2: executor (sync)");
  resolve("value");
});

p.then((v) => console.log("4: then ->", v));

console.log("3: end");
```

Output:

```
1: start
2: executor (sync)
3: end
4: then -> value
```

Executor ka `console.log` sync tha, isliye `3: end` se pehle aaya. `then` callback baad mein chala.

#### Example 8 (Hard): Executor ke andar throw

Executor ke andar koi error throw ho jaaye to promise automatically rejected ho jaata hai.

```jsx
const p = new Promise(() => {
  throw new Error("executor mein error");
});

p.catch((e) => console.log("pakda:", e.message));
```

Output:

```
pakda: executor mein error
```

Isliye executor ke andar try/catch likhna zaroori nahi hota.

### Definition

**A Promise is an object that represents the eventual result of an asynchronous operation. It is in one of three states: pending, fulfilled (with a value) or rejected (with a reason). Once it is settled, its state never changes, and handlers registered with `then`, `catch` and `finally` run asynchronously after it settles.**

### Points to Remember

- States: `pending` → `fulfilled` ya `rejected`. Ek baar settle hone ke baad state fix.
- `new Promise((resolve, reject) => ...)` ka executor **turant, synchronously** chalta hai.
- `then`, `catch`, `finally` ke callbacks hamesha **async** chalte hain (sync code ke baad), chahe promise pehle se settled ho.
- Executor ke andar throw hua error promise ko reject kar deta hai.
- `finally` ko koi argument nahi milta.
- Pehla `resolve`/`reject` hi count hota hai, baaki ignore.

---

## 3. Promise Chaining aur Error Handling

### Explanation (Hinglish)

`then()` khud ek **naya promise return karta hai**. Isliye hum `.then().then().then()` likh kar kaam ek ke baad ek kar sakte hain. Isse **chaining** kehte hain. Ye callback hell ka solution hai: code neeche ki taraf badhta hai, andar ki taraf nahi.

Real-life example: assembly line. Pehla worker kaam karke piece agle worker ko deta hai. Agar kisi worker se galti ho gayi, to piece aage nahi jaata, seedha "reject box" (`catch`) mein chala jaata hai.

### How to use (Syntax)

```jsx
doFirst()
  .then((a) => doSecond(a))   // a pehle ka result
  .then((b) => doThird(b))    // b doosre ka result
  .then((c) => console.log(c))
  .catch((err) => console.log(err))   // upar kahin bhi error aaye
  .finally(() => console.log("end"));
```

Rules jo `then` ke callback ke return par lagte hain:

| Callback kya return kare | Agla `then` kya dekhega |
| --- | --- |
| Ek normal value | Wahi value |
| Kuch nahi (`undefined`) | `undefined` |
| Ek promise | Us promise ka result (pehle wait karega) |
| `throw` kare | Chain `catch` ki taraf kood jaata hai |

### When to use

- Jab kaam ek ke baad ek karne hain aur har kaam ko pichhle ka result chahiye.
- Poori chain ke liye error handling ek jagah (`catch`) rakhni ho.

### When NOT to use

- Jab kaam ek doosre par depend nahi karte, to chain mat banao. Unhe saath chalao (section 6 mein `Promise.all`).

### Execution flow

```jsx
Promise.resolve(2)
  .then((n) => n * 10)
  .then((n) => { throw new Error("oops"); })
  .then((n) => console.log("skip"))
  .catch((e) => console.log(e.message));
```

1. `Promise.resolve(2)` fulfilled promise hai.
2. Pehla `then`: `2 * 10 = 20` return. Naya promise `20` se fulfill.
3. Doosra `then`: `throw` hua. Naya promise **rejected**.
4. Teesra `then`: promise rejected hai, to ye callback **skip** hota hai. Rejection aage badhta hai.
5. `catch` ko error mila. `oops` print.

### Examples (Easy to Hard)

#### Example 1 (Easy): Value ek then se doosre tak

Har `then` ka return value agle `then` ka input banta hai.

```jsx
Promise.resolve(1)
  .then((n) => n + 1)
  .then((n) => n * 10)
  .then((n) => console.log(n));
```

Output:

```
20
```

Flow: 1 → 2 → 20.

#### Example 2 (Easy): then ke andar promise return karna

Callback agar promise return kare, to agla `then` us promise ke settle hone ka wait karta hai.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

wait(100, "niru")
  .then((name) => {
    console.log("pehla:", name);
    return wait(100, "abhi");
  })
  .then((name) => console.log("doosra:", name));
```

Output:

```
pehla: niru
doosra: abhi
```

#### Example 3 (Medium): return bhool jaana

Sabse common galti. Agar `then` ke andar `return` nahi likha, to agla `then` ko `undefined` milta hai.

```jsx
Promise.resolve(5)
  .then((n) => {
    n * 2;
  })
  .then((result) => console.log("result:", result));

Promise.resolve(5)
  .then((n) => {
    return n * 2;
  })
  .then((result) => console.log("sahi result:", result));
```

Output:

```
result: undefined
sahi result: 10
```

Curly braces `{}` ke saath `return` zaroori hai. Bina braces ke arrow function (`n => n * 2`) khud return karta hai.

#### Example 4 (Medium): catch ke baad chain chalti rehti hai

`catch` agar value return kare, to wo error ko "sambhal" leta hai aur chain normal ho jaati hai.

```jsx
Promise.reject(new Error("server down"))
  .catch((e) => {
    console.log("error mila:", e.message);
    return "default data";
  })
  .then((data) => console.log("aage chala:", data));
```

Output:

```
error mila: server down
aage chala: default data
```

#### Example 5 (Hard): Error beech ke thens ko skip karta hai

Error aane par `catch` tak ke saare `then` skip ho jaate hain.

```jsx
Promise.resolve("start")
  .then((v) => {
    console.log("step 1:", v);
    throw new Error("step 2 mein fail");
  })
  .then(() => console.log("step 3 (ye nahi chalega)"))
  .then(() => console.log("step 4 (ye bhi nahi)"))
  .catch((e) => console.log("catch:", e.message))
  .finally(() => console.log("finally"));
```

Output:

```
step 1: start
catch: step 2 mein fail
finally
```

#### Example 6 (Hard): Chain mein dependent kaam

Callback hell wala example, ab chain ke saath. Dekho code kitna seedha ho gaya.

```jsx
const getUser = (id) => Promise.resolve({ id, name: "abhi" });
const getOrders = (userId) => Promise.resolve(["pen", "book"]);
const getPrice = (item) => Promise.resolve(item === "pen" ? 10 : 150);

let user;
getUser(1)
  .then((u) => {
    user = u;
    return getOrders(u.id);
  })
  .then((orders) => getPrice(orders[0]).then((price) => [orders[0], price]))
  .then(([item, price]) => console.log(user.name, item, price))
  .catch((e) => console.log("error", e));
```

Output:

```
abhi pen 10
```

Nesting khatam, par pichhle step ki value (jaise `user`) agle steps tak pahunchane ke liye extra variable ya nested `then` lagta hai. Ye async/await mein aur aasan ho jaata hai.

### Definition

**Promise chaining is the pattern of calling `then` repeatedly, where each `then` returns a new promise that resolves with the callback's return value (or follows the promise it returns). If any step throws or rejects, the chain skips the following `then` handlers and jumps to the nearest `catch`.**

### Points to Remember

- `then` hamesha **naya promise** return karta hai, isliye chain banti hai.
- `then` ke callback mein `return` bhoolna sabse common galti hai.
- Callback promise return kare to agla `then` uska wait karta hai.
- Error `catch` milne tak aage badhta jaata hai, beech ke `then` skip hote hain.
- `catch` ke baad value return karo to chain normal ho jaati hai.
- Chain ke end mein ek `catch` lagana achhi practice hai.

---

## 4. async / await

### Explanation (Hinglish)

`async/await` Promises ko likhne ka **aasan tareeka** hai. Peeche promises hi chalte hain, bas code aisa dikhta hai jaise sync ho, upar se neeche padhne wala.

- **`async`** function ke aage lagta hai. Aisa function **hamesha ek promise return karta hai**.
- **`await`** sirf `async` function ke andar chalta hai. Wo promise ke settle hone tak **us function ko pause** karta hai, aur value nikaal kar deta hai.

Zaroori baat: `await` poore program ko block nahi karta, sirf **us async function** ko pause karta hai. Baaki code chalta rehta hai.

Real-life example: tum chai ka order dete ho aur table par baith kar phone chalate ho (baaki kaam). Chai aane par (promise settle) tum wapas chai peene lagte ho (function resume).

### How to use (Syntax)

```jsx
async function getData() {
  try {
    const user = await getUser(1);      // promise ka wait
    const orders = await getOrders(user.id);
    return orders;                       // promise fulfilled with orders
  } catch (err) {
    console.log("error:", err.message);  // rejected promise yahan aata hai
  } finally {
    console.log("cleanup");
  }
}

// arrow function ke saath
const getData2 = async () => { /* ... */ };
```

### When to use

- Jab bhi promise-based code likhna ho aur tumhe wo sync jaisa readable chahiye.
- Jab ek kaam ke result par agla kaam depend karta ho.
- Error handling `try/catch` se karni ho.

### When NOT to use

- Jab kaam ek doosre par depend nahi karte, to har kaam par alag `await` mat lagao. Ye unhe ek ke baad ek chalata hai (slow). Section 5 dekho.

### Execution flow

```jsx
async function run() {
  console.log("A");
  const v = await Promise.resolve("B");
  console.log(v);
}
run();
console.log("C");
```

1. `run()` call hota hai aur sync chalna shuru karta hai. `A` print.
2. `await` par function **pause** hota hai. Control `run()` ke caller ko wapas mil jaata hai. `run()` ne ek pending promise return kar diya.
3. Caller aage badhta hai. `console.log("C")` chalta hai. `C` print.
4. Sync code khatam. Ab await wala promise ready hai, to `run` wapas shuru hota hai.
5. `v = "B"`. `B` print.

Output order: `A`, `C`, `B`.

### Examples (Easy to Hard)

#### Example 1 (Easy): async function promise return karta hai

Function ke andar normal value return karo, tab bhi bahar promise hi milta hai.

```jsx
async function greet() {
  return "hello niru";
}

const result = greet();
console.log(result instanceof Promise);

result.then((v) => console.log(v));
```

Output:

```
true
hello niru
```

#### Example 2 (Easy): await se value nikaalna

`await` promise ka wait karke seedhi value deta hai, `then` ki zaroorat nahi.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

async function main() {
  const name = await wait(100, "abhi");
  console.log("naam:", name);
}

main();
```

Output:

```
naam: abhi
```

#### Example 3 (Easy): await ke baad ka code baad mein chalta hai

`await` par function pause hota hai, aur bahar ka code tab tak chal jaata hai.

```jsx
async function main() {
  console.log("1: main shuru");
  await null;
  console.log("3: await ke baad");
}

main();
console.log("2: main ke bahar");
```

Output:

```
1: main shuru
2: main ke bahar
3: await ke baad
```

Ye is section ka sabse important order hai. `await null` bhi function ko pause karta hai.

#### Example 4 (Medium): try / catch se error pakadna

Rejected promise par `await` karne se error throw hota hai, jo `catch` pakad leta hai.

```jsx
const fail = () => Promise.reject(new Error("network error"));

async function main() {
  try {
    const data = await fail();
    console.log("ye nahi chalega", data);
  } catch (e) {
    console.log("pakda:", e.message);
  } finally {
    console.log("finally chala");
  }
}

main();
```

Output:

```
pakda: network error
finally chala
```

#### Example 5 (Medium): async function throw kare to promise reject hota hai

Async function ke andar ka error bahar nahi phootta, wo returned promise ko reject kar deta hai. Isliye bahar `.catch` ya `await` + `try/catch` lagta hai.

```jsx
async function risky() {
  throw new Error("kuch galat hua");
}

risky().catch((e) => console.log("catch:", e.message));

async function main() {
  try {
    await risky();
  } catch (e) {
    console.log("try/catch:", e.message);
  }
}
main();
```

Output:

```
catch: kuch galat hua
try/catch: kuch galat hua
```

#### Example 6 (Hard): Sequential await: ek ke baad ek

Har `await` agle line ko tab tak rokta hai jab tak wo khatam na ho. Dependent kaam ke liye perfect.

```jsx
const getUser = (id) => Promise.resolve({ id, name: "abhi" });
const getOrders = (userId) => Promise.resolve(["pen", "book"]);
const getPrice = (item) => Promise.resolve(item === "pen" ? 10 : 150);

async function main() {
  const user = await getUser(1);
  const orders = await getOrders(user.id);
  const price = await getPrice(orders[0]);
  console.log(user.name, orders[0], price);
}

main();
```

Output:

```
abhi pen 10
```

Section 3 ke chain wale example se compare karo. Yahan `user`, `orders`, `price` teeno variables seedhe ek hi scope mein hain.

#### Example 7 (Hard): return vs return await try/catch ke andar

Bahut log yahan atakte hain. try ke andar bina `await` ke promise return karo to `catch` kuch nahi pakadta, kyunki function pehle hi return ho chuka hota hai.

```jsx
const fail = () => Promise.reject(new Error("fail"));

async function withoutAwait() {
  try {
    return fail();            // await nahi
  } catch (e) {
    return "catch ne pakda";
  }
}

async function withAwait() {
  try {
    return await fail();      // await hai
  } catch (e) {
    return "catch ne pakda";
  }
}

withoutAwait().then(console.log).catch((e) => console.log("bahar pakda:", e.message));
withAwait().then(console.log).catch((e) => console.log("bahar pakda:", e.message));
```

Output:

```
catch ne pakda
bahar pakda: fail
```

`withAwait` ke andar wale `catch` ne error pakda (pehli line). `withoutAwait` mein error andar ke `catch` se bach kar bahar nikal gaya (doosri line). `return await` try/catch ke andar zaroori hai.

### Definition

**An `async` function always returns a promise. Inside it, `await` pauses the function until the awaited promise settles and then resumes with its fulfilled value, or throws its rejection reason so it can be caught with `try/catch`. Only the async function is paused; the rest of the program keeps running.**

### Points to Remember

- `async` function hamesha promise return karta hai (value ho to fulfilled, throw ho to rejected).
- `await` sirf `async` function ke andar (ya ES module ke top level par) chalta hai.
- `await` sirf us function ko pause karta hai, poore program ko nahi.
- `await` ke baad ka code **hamesha baad mein** chalta hai, chahe promise pehle se ready ho.
- Error handling: `try/catch/finally`.
- `try` ke andar promise return karte waqt `return await` likho, warna `catch` error nahi pakdega.
- Dependent kaam ke liye ek ke baad ek `await`. Independent kaam ke liye `Promise.all` (section 5 aur 6).

---

## 5. Sequential vs Parallel

### Explanation (Hinglish)

Jab tumhare paas kai async kaam hain, to do options hain:

- **Sequential** (ek ke baad ek): har `await` pichhle ke khatam hone ka wait karta hai. Total time = sab ka jod.
- **Parallel** (ek saath): sab kaam ek saath shuru karo, phir sabka wait karo. Total time = sabse lamba kaam.

Real-life example: 3 kapde machine mein dhone hain. Agar ek machine hai aur ek ke baad ek dhote ho, to 3 guna time. Agar 3 machines mein ek saath daal do, to sirf ek ke barabar time.

**Rule:** agar kaam ek doosre ke result par depend karte hain, to sequential. Agar independent hain, to parallel.

### How to use (Syntax)

```jsx
// Sequential (slow, kaam independent hon to galat)
const a = await taskA();
const b = await taskB();

// Parallel (tez)
const [a, b] = await Promise.all([taskA(), taskB()]);

// Parallel, doosra tareeka: pehle shuru karo, baad mein await
const pa = taskA();
const pb = taskB();
const a = await pa;
const b = await pb;
```

### When to use

- Parallel: alag alag APIs se data lana, jahan ek ka result doosre ko nahi chahiye.
- Sequential: login karke token lena, phir us token se profile lena.

### When NOT to use

- Dependent kaam ko parallel mat karo, kyunki doosre ko pehle ka result chahiye.

### Execution flow

```jsx
const [a, b] = await Promise.all([wait(200, "A"), wait(500, "B")]);
```

1. `wait(200, "A")` call hota hai. Timer shuru, promise pending.
2. `wait(200, "B")` **turant** call hota hai (A ka wait nahi kiya). Dusra timer bhi shuru.
3. `Promise.all` dono promises ka wait karta hai. Dono 200 ms mein ek saath khatam.
4. Total time ~200 ms. Sequential mein ye ~400 ms hota.

### Examples (Easy to Hard)

#### Example 1 (Easy): Sequential: time jud jaata hai

Do kaam, 200 ms each, ek ke baad ek. Time ko 100 ms tak round kiya hai taaki output stable rahe.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const round = (ms) => Math.round(ms / 100) * 100;

async function main() {
  const start = Date.now();
  const a = await wait(200, "A");
  const b = await wait(200, "B");
  console.log(a, b, "time:", round(Date.now() - start), "ms");
}

main();
```

Output:

```
A B time: 400 ms
```

200 + 200 = 400 ms.

#### Example 2 (Easy): Parallel with Promise.all

Wahi do kaam, par ek saath shuru kiye.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const round = (ms) => Math.round(ms / 100) * 100;

async function main() {
  const start = Date.now();
  const [a, b] = await Promise.all([wait(200, "A"), wait(200, "B")]);
  console.log(a, b, "time:", round(Date.now() - start), "ms");
}

main();
```

Output:

```
A B time: 200 ms
```

Sirf 200 ms. Aadha time bacha, aur kaam jitne zyada honge, utna zyada fark.

#### Example 3 (Medium): Pehle shuru karo, baad mein await

Promise banate hi kaam shuru ho jaata hai. `await` sirf result ka wait karta hai. Isliye pehle saare promises banao, phir await karo.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const round = (ms) => Math.round(ms / 100) * 100;

async function main() {
  const start = Date.now();
  const pa = wait(200, "niru");   // kaam shuru
  const pb = wait(200, "abhi");   // ye bhi shuru
  const a = await pa;
  const b = await pb;
  console.log(a, b, "time:", round(Date.now() - start), "ms");
}

main();
```

Output:

```
niru abhi time: 200 ms
```

#### Example 4 (Medium): Loop mein await vs Promise.all(map)

Loop mein `await` likhoge to har iteration pichhle ka wait karega. `map` + `Promise.all` sab ek saath chalata hai.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const round = (ms) => Math.round(ms / 100) * 100;
const ids = [1, 2, 3];

async function main() {
  let start = Date.now();
  const seq = [];
  for (const id of ids) {
    seq.push(await wait(200, "user" + id));
  }
  console.log("loop:", seq, round(Date.now() - start), "ms");

  start = Date.now();
  const par = await Promise.all(ids.map((id) => wait(200, "user" + id)));
  console.log("Promise.all:", par, round(Date.now() - start), "ms");
}

main();
```

Output:

```
loop: [ 'user1', 'user2', 'user3' ] 600 ms
Promise.all: [ 'user1', 'user2', 'user3' ] 200 ms
```

Result same hai, par time 600 ms vs 200 ms. Order bhi same rehta hai: `Promise.all` result ko input ke order mein deta hai.

#### Example 5 (Hard): Dependent kaam ko parallel nahi kar sakte

Pehle user chahiye, tabhi uske orders mil sakte hain. Par independent kaam (jaise orders aur settings) ko parallel karke time bacha sakte hain.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const round = (ms) => Math.round(ms / 100) * 100;

const getUser = () => wait(200, { id: 1, name: "niru" });
const getOrders = (id) => wait(200, ["pen", "book"]);
const getSettings = (id) => wait(200, { theme: "dark" });

async function main() {
  const start = Date.now();

  const user = await getUser();                 // pehle ye zaroori hai
  const [orders, settings] = await Promise.all([ // ab ye dono independent hain
    getOrders(user.id),
    getSettings(user.id),
  ]);

  console.log(user.name, orders, settings);
  console.log("time:", round(Date.now() - start), "ms");
}

main();
```

Output:

```
niru [ 'pen', 'book' ] { theme: 'dark' }
time: 400 ms
```

Total 400 ms (200 + 200). Poora sequential hota to 600 ms lagta.

### Definition

**Sequential awaiting runs async tasks one after another, so the total time is the sum of all task times. Parallel awaiting starts all independent tasks at once and waits for them together, so the total time is that of the slowest task. Use sequential only when a task needs the previous result.**

### Points to Remember

- Promise banate hi kaam **shuru** ho jaata hai. `await` sirf result ka wait karta hai.
- Independent kaam ke liye `Promise.all`. Dependent ke liye sequential `await`.
- Loop mein `await` karoge to har iteration ruk kar chalega (slow).
- `Promise.all` ka result array input ke order mein aata hai, kaun pehle khatam hua isse farak nahi padta.
- Mixed case mein: pehle dependent step, phir bache hue independent kaam parallel.

---

## 6. Promise.all, allSettled, race, any

### Explanation (Hinglish)

Jab tumhare paas **kai promises ek saath** hon, to ye 4 static methods unhe combine karte hain. Sab ek **array of promises** lete hain aur ek naya promise return karte hain. Fark ye hai ki wo kab fulfill ya reject hote hain.

| Method | Fulfill kab hota hai | Reject kab hota hai |
| --- | --- | --- |
| `Promise.all` | **Sab** fulfill hon (values ka array, input ke order mein) | **Pehla** reject hote hi |
| `Promise.allSettled` | **Hamesha** (sab settle hone ke baad, status ke array ke saath) | Kabhi nahi |
| `Promise.race` | **Pehla settle** hone wala fulfill ho to | Pehla settle hone wala reject ho to |
| `Promise.any` | **Pehla fulfill** hone wala | **Sab** reject hon (`AggregateError`) |

Real-life example: 3 doston ko party ke liye call kiya.

- `all`: "Sab aaoge tabhi party hogi. Ek bhi mana kare to cancel."
- `allSettled`: "Sab jawab de do, haan ho ya na, phir main plan banaunga."
- `race`: "Jo pehle jawab dega (haan ya na), uski baat maanunga."
- `any`: "Jo pehle haan bolega, uske saath chalenge. Sab na bolein tabhi cancel."

### How to use (Syntax)

```jsx
const results = await Promise.all([p1, p2, p3]);        // [r1, r2, r3]
const report  = await Promise.allSettled([p1, p2, p3]); // [{status, value|reason}, ...]
const first   = await Promise.race([p1, p2, p3]);       // pehla settle hone wala
const winner  = await Promise.any([p1, p2, p3]);        // pehla fulfill hone wala
```

`allSettled` ka har item aisa hota hai: `{ status: "fulfilled", value }` ya `{ status: "rejected", reason }`.

### When to use

- `all`: sab data chahiye aur ek bhi na mile to kaam ka matlab nahi (dashboard ke saare API calls).
- `allSettled`: kuch fail ho sakte hain, par baaki ka result chahiye (bulk upload, multiple notifications).
- `race`: timeout lagana ya sabse tez source se data lena.
- `any`: kai mirrors/servers mein se jo pehle kaam kare uska data.

### When NOT to use

- Dependent kaam ke liye in sab ka koi fayda nahi. Wahan sequential `await`.

### Execution flow

```jsx
Promise.all([wait(300, "A"), Promise.reject("X"), wait(100, "C")])
  .catch((e) => console.log(e));
```

1. Teeno promises ek saath shuru hote hain.
2. Doosra promise turant reject ho chuka hai.
3. `Promise.all` ko pehla rejection mila, to wo **turant reject** ho jaata hai, baaki ka wait nahi karta.
4. `catch` ko `"X"` milta hai. `X` print. (Baaki promises peeche chalte rehte hain, unka result ignore hota hai.)

### Examples (Easy to Hard)

#### Example 1 (Easy): Promise.all: sab success

Result array input ke **order** mein aata hai, bhale hi koi promise pehle khatam ho.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

Promise.all([wait(300, "niru"), wait(100, "abhi"), 42]).then((results) => {
  console.log(results);
});
```

Output:

```
[ 'niru', 'abhi', 42 ]
```

`niru` 300 ms mein aaya aur `abhi` 100 ms mein, phir bhi result mein `niru` pehle hai. Normal value (`42`) bhi chalti hai.

#### Example 2 (Easy): Promise.all: ek fail to sab fail

Ek bhi reject hua to `all` reject ho jaata hai. Baaki successful values bhi haath se nikal jaati hain.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

Promise.all([wait(100, "A"), Promise.reject(new Error("B fail")), wait(50, "C")])
  .then((r) => console.log("ye nahi chalega", r))
  .catch((e) => console.log("catch:", e.message));
```

Output:

```
catch: B fail
```

#### Example 3 (Medium): Promise.allSettled: sabki report

`allSettled` kabhi reject nahi hota. Har promise ka status milta hai.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

Promise.allSettled([
  wait(100, "A"),
  Promise.reject(new Error("B fail")),
  wait(50, "C"),
]).then((results) => {
  results.forEach((r) => {
    if (r.status === "fulfilled") console.log("ok:", r.value);
    else console.log("fail:", r.reason.message);
  });
});
```

Output:

```
ok: A
fail: B fail
ok: C
```

Yahan bhi order input ka hai (A, B, C), jab ki C pehle khatam hua.

#### Example 4 (Medium): Promise.race: pehla settle hone wala

Jo pehle settle hoga (success ya fail), wahi result.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const fail = (ms, msg) => new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms));

Promise.race([wait(200, "dheema"), wait(100, "tez")]).then((v) => console.log("race 1:", v));

Promise.race([wait(200, "dheema"), fail(100, "tez fail")])
  .then((v) => console.log("race 2:", v))
  .catch((e) => console.log("race 2 error:", e.message));
```

Output:

```
race 1: tez
race 2 error: tez fail
```

Dusre race mein sabse tez promise fail tha, isliye race reject hua.

#### Example 5 (Medium): Promise.any: pehla success

`any` rejections ko ignore karta hai aur pehle **fulfill** hone wale ko leta hai.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const fail = (ms, msg) => new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms));

Promise.any([fail(50, "server1 down"), wait(200, "server2 data"), wait(300, "server3 data")])
  .then((v) => console.log("mila:", v));
```

Output:

```
mila: server2 data
```

Sabse tez server1 fail hua, to `any` ne use chhod diya aur pehle success (`server2`) ko liya.

#### Example 6 (Hard): Promise.any: sab fail to AggregateError

Agar ek bhi fulfill na ho, to `any` ek `AggregateError` ke saath reject hota hai. Saari errors `e.errors` mein hoti hain.

```jsx
const fail = (ms, msg) => new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms));

Promise.any([fail(50, "A fail"), fail(100, "B fail")]).catch((e) => {
  console.log(e.name);
  console.log(e.errors.map((x) => x.message));
});
```

Output:

```
AggregateError
[ 'A fail', 'B fail' ]
```

#### Example 7 (Hard): Timeout pattern: race + wait

Real-life: slow kaam ko time limit dena. Task aur timeout ko race karao. Jo pehle khatam hoga wo jeetega.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);

async function main() {
  try {
    console.log(await withTimeout(wait(100, "tez kaam"), 300));
    console.log(await withTimeout(wait(500, "dheema kaam"), 300));
  } catch (e) {
    console.log("error:", e.message);
  }
}

main();
```

Output:

```
tez kaam
error: timeout
```

Pehla kaam 100 ms mein hua (timeout 300 se pehle). Doosra 500 ms leta, par 300 ms par timeout jeet gaya.

### Definition

**`Promise.all` fulfills with an array of all results or rejects at the first rejection. `Promise.allSettled` always fulfills with the status of every promise. `Promise.race` settles like the first promise to settle. `Promise.any` fulfills with the first fulfilled promise, or rejects with an `AggregateError` if all of them reject.**

### Points to Remember

- `all`: sab ya kuch nahi. Pehla reject sab ko reject kar deta hai.
- `allSettled`: kabhi reject nahi hota. Partial failure sambhalna ho to ise use karo.
- `race`: pehla **settle** (success ya fail).
- `any`: pehla **success**. Sab fail hone par `AggregateError`.
- `all` aur `allSettled` ka result array input ke **order** mein hota hai.
- `race` se timeout banaya ja sakta hai.
- Ye array of promises lete hain, normal values bhi allowed hain.

---

## 7. Event Loop: Microtask vs Macrotask

### Explanation (Hinglish)

JS async kaam kaise sambhalta hai? **Event loop** ke through. Samajhne ke liye 3 cheezein jaano:

1. **Call Stack**: jahan sync code chalta hai.
2. **Microtask queue**: Promise ke callbacks (`then`, `catch`, `finally`) aur `await` ke baad ka code yahan jaata hai.
3. **Macrotask queue**: `setTimeout`, `setInterval` jaise callbacks yahan jaate hain.

Event loop ka rule:

1. Pehle poora **sync code** chalta hai (call stack khaali hone tak).
2. Phir **saare microtasks** chalte hain (jab tak microtask queue khaali na ho).
3. Phir **ek macrotask** chalta hai.
4. Phir dobara microtasks, phir agla macrotask... aise hi loop chalta rehta hai.

Matlab **microtasks ki priority macrotasks se zyada hai**. Isliye `Promise.then` hamesha `setTimeout(0)` se pehle chalta hai.

Real-life example: ek office mein tumhara main kaam (sync) khatam hone par, pehle boss ke urgent chhote kaam (microtasks) nipatate ho, aur uske baad hi waiting list ke baaki kaam (macrotasks) uthate ho.

### How to use (Syntax)

Ye syntax nahi, order ka rule hai. Kaunsa code kahan jaata hai:

| Code | Queue |
| --- | --- |
| Normal lines | Call stack (sync) |
| `Promise.then / catch / finally` callback | Microtask |
| `await` ke **baad** ka code | Microtask |
| `queueMicrotask(fn)` | Microtask |
| `setTimeout / setInterval` callback | Macrotask |

### When to use (kab kaam aata hai)

- Output order guess karne wale interview questions.
- Debug karna ki async code "ajeeb order" mein kyun chal raha hai.

### Execution flow

```jsx
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
```

1. `console.log("1")` sync. `1` print.
2. `setTimeout` ka callback **macrotask queue** mein gaya.
3. `Promise.resolve().then(...)` ka callback **microtask queue** mein gaya.
4. `console.log("4")` sync. `4` print.
5. Call stack khaali. Pehle microtasks: `3` print.
6. Phir macrotask: `2` print.

Final order: `1`, `4`, `3`, `2`.

### Examples (Easy to Hard)

#### Example 1 (Easy): Sync, microtask, macrotask

Teen tarah ke code ka order.

```jsx
console.log("1: sync");

setTimeout(() => console.log("4: setTimeout (macrotask)"), 0);

Promise.resolve().then(() => console.log("3: promise (microtask)"));

console.log("2: sync");
```

Output:

```
1: sync
2: sync
3: promise (microtask)
4: setTimeout (macrotask)
```

Order: sync → microtask → macrotask.

#### Example 2 (Medium): Saare microtasks pehle, phir timer

Microtasks ka poora queue khaali hone ke baad hi koi macrotask chalta hai.

```jsx
setTimeout(() => console.log("timer 1"), 0); // macrotask queue

Promise.resolve().then(() => console.log("promise 1")); // microtask queue
Promise.resolve().then(() => console.log("promise 2")); // microtask queue 

setTimeout(() => console.log("timer 2"), 0);  // macrotask queue

Promise.resolve().then(() => console.log("promise 3")); //microtask
```

Output:

```
promise 1
promise 2
promise 3
timer 1
timer 2
```

Teeno promises pehle chale, phir dono timers (apne likhe order mein).

#### Example 3 (Medium): await ke baad ka code microtask hai

`await` ke baad wala code microtask ban jaata hai, isliye wo timer se pehle chalta hai.

```jsx
async function main() {
  console.log("1: main shuru (sync)");
  await null;
  console.log("3: await ke baad (microtask)");
}

setTimeout(() => console.log("5: timer (macrotask)"), 0);

main();
console.log("2: main ke baad (sync)");

Promise.resolve().then(() => console.log("4: promise (microtask)"));
```

Output:

```
1: main shuru (sync)
2: main ke baad (sync)
3: await ke baad (microtask)
4: promise (microtask)
5: timer (macrotask)
```

Dono microtasks hain, to jis order mein queue mein gaye, usi order mein chale. `await null` pehle queue hua (jab `main()` chala), phir `Promise.resolve().then` queue hua. Timer sabse aakhir mein chala.

#### Example 4 (Hard): Microtask ke andar microtask

Microtask chalte waqt naya microtask bane, to wo bhi isi round mein, timer se pehle chalta hai.

```jsx
setTimeout(() => console.log("timer"), 0);

Promise.resolve()
  .then(() => {
    console.log("promise 1");
    Promise.resolve().then(() => console.log("promise 3 (andar wala)"));
  })
  .then(() => console.log("promise 2"));
```

Output:

```
promise 1
promise 3 (andar wala)
promise 2
timer
```

Pehla `then` chalte waqt andar ka `then` queue mein gaya. `promise 2` ka callback tab queue hota hai jab pehla callback poora khatam ho, isliye andar wala (`promise 3`) usse pehle chala. Timer phir bhi sabke baad chala.

#### Example 5 (Hard): Interview classic: sab kuch ek saath

Is tarah ka question interview mein bahut aata hai. Step by step flow likh kar solve karo.

```jsx
console.log("start");

setTimeout(() => console.log("timeout"), 0);

async function run() {
  console.log("run shuru");
  await Promise.resolve(); 
  console.log("run await ke baad");
}

run();

Promise.resolve().then(() => console.log("promise then"));

console.log("end");
```

Output:

```
start
run shuru
end
run await ke baad
promise then
timeout
```

Flow: sync (`start`, `run shuru`, `end`) → microtasks (`run await ke baad`, `promise then`) → macrotask (`timeout`).

### Definition

**The event loop runs the current synchronous code first, then empties the microtask queue (promise callbacks and code after `await`), and only then takes the next macrotask (such as a `setTimeout` callback), repeating this cycle. Microtasks therefore always run before the next macrotask.**

### Points to Remember

- Order: **sync → saare microtasks → ek macrotask → microtasks → macrotask...**
- Promise callbacks aur `await` ke baad ka code = microtask.
- `setTimeout(fn, 0)` = macrotask. Ye hamesha promises ke baad chalta hai.
- Microtask ke andar bana naya microtask bhi usi round mein chal jaata hai.
- Microtasks bahut zyada ho jaayein to timers aur UI ruke rehte hain.
- Output order ke questions mein har line ko sahi queue mein daalo, phir upar wale rule se chalao.

---

## 8. Common Mistakes

### Explanation (Hinglish)

Async code mein kuch galtiyan baar baar hoti hain. Interview mein bhi inhi par sawal aate hain. Is section mein 5 mistakes aur unke fix hain.

### Execution flow (galti kaise pakdein)

Jab async code ka output "ajeeb" lage, to ye 3 sawal poocho:

1. Kya main kisi promise par `await` karna bhool gaya?
2. Kya koi callback (`forEach`, `map`) async function hai jiska koi wait nahi kar raha?
3. Kya kaam independent hain par maine unhe ek ke baad ek chala diya?

### Examples

#### Example 1 (Easy): forEach ke saath async/await kaam nahi karta

`forEach` async callback ka wait **nahi** karta. Wo sab callbacks shuru karke aage badh jaata hai.

```jsx
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  [1, 2, 3].forEach(async (id) => {
    await wait(100);
    console.log("done", id);
  });
  console.log("forEach ke baad");
}

main();
```

Output:

```
forEach ke baad
done 1
done 2
done 3
```

`forEach ke baad` pehle print hua, jab ki hum chahte the ki sab `done` ke baad aaye. **Fix:** ek ke baad ek ke liye `for...of` + `await`, ek saath ke liye `Promise.all` + `map` (Example 3 dekho).

#### Example 2 (Easy): await bhool jaana

Bina `await` ke tumhe value nahi, promise milta hai.

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

async function main() {
  const wrong = wait(100, "niru");
  console.log("bina await:", wrong);

  const right = await wait(100, "niru");
  console.log("await ke saath:", right);
}

main();
```

Output:

```
bina await: Promise { <pending> }
await ke saath: niru
```

#### Example 3 (Medium): map ke andar async: promises ka array

`map(async ...)` values ka nahi, **promises ka array** deta hai. Values chahiye to `Promise.all` lagao.

```jsx
const ids = [1, 2, 3];

async function main() {
  const promises = ids.map(async (id) => id * 2);
  console.log(promises);

  const values = await Promise.all(promises);
  console.log(values);
}

main();
```

Output:

```
[ Promise { 2 }, Promise { 4 }, Promise { 6 } ]
[ 2, 4, 6 ]
```

#### Example 4 (Hard): Kuch fail ho sakte hain: har item ka apna try/catch

`Promise.all` mein ek fail hua to sab fail. Agar baaki ke results chahiye, to har item ke andar apna `try/catch` lagao (ya `allSettled` use karo).

```jsx
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

const getUser = async (id) => {
  await wait(50);
  if (id === 2) throw new Error("user 2 nahi mila");
  return { id, name: "user" + id };
};

async function main() {
  const results = await Promise.all(
    [1, 2, 3].map(async (id) => {
      try {
        return await getUser(id);
      } catch (e) {
        return { id, error: e.message };
      }
    })
  );
  console.log(results);
}

main();
```

Output:

```
[
  { id: 1, name: 'user1' },
  { id: 2, error: 'user 2 nahi mila' },
  { id: 3, name: 'user3' }
]
```

Ek user fail hua, par baaki do ke results mil gaye.

#### Example 5 (Hard): Unnecessary new Promise wrapper

Jo function pehle se promise return karta hai use `new Promise` mein lapetne ki zaroorat nahi. Ye code ko lamba aur error-prone banata hai.

```jsx
const getUser = () => Promise.resolve({ name: "abhi" });

// galat tareeka (anti-pattern)
const bad = () =>
  new Promise((resolve, reject) => {
    getUser().then(resolve).catch(reject);
  });

// sahi tareeka
const good = () => getUser();

bad().then((u) => console.log("bad:", u.name));
good().then((u) => console.log("good:", u.name));
```

Output:

```
good: abhi
bad: abhi
```

Dono ka result same hai, par `good` simple hai. `new Promise` tab use karo jab callback-based API (jaise `setTimeout`) ko promise banana ho.

### Definition

**The most common async mistakes are forgetting `await`, using async callbacks inside `forEach` (which does not wait for them), expecting values from `map(async ...)` without `Promise.all`, awaiting independent tasks one by one, and wrapping existing promises in `new Promise` unnecessarily.**

### Points to Remember

- `forEach` async callback ka wait nahi karta. `for...of` ya `Promise.all(map)` use karo.
- Bina `await` ke promise milta hai, value nahi.
- `map(async ...)` promises ka array deta hai, use `Promise.all` se resolve karo.
- Partial failure sambhalna ho to har item mein `try/catch` ya `Promise.allSettled`.
- Existing promise ko `new Promise` mein mat lapeto.
- Independent kaam ek ke baad ek mat chalao.

---

## 9. Final Revision

### Promise states

| State | Matlab | Kaise aata hai |
| --- | --- | --- |
| `pending` | Kaam chal raha hai | `new Promise(...)` banate hi |
| `fulfilled` | Safal, value mili | `resolve(value)` |
| `rejected` | Fail, error mila | `reject(error)` ya `throw` |

### Methods cheat sheet

| Method | Kaam |
| --- | --- |
| `p.then(fn)` | Fulfilled hone par chalta hai, naya promise return karta hai |
| `p.catch(fn)` | Rejected hone par chalta hai |
| `p.finally(fn)` | Dono mein chalta hai, value nahi milti |
| `Promise.resolve(v)` / `Promise.reject(e)` | Turant settled promise |
| `Promise.all` | Sab success ya pehla fail |
| `Promise.allSettled` | Sabki report, kabhi reject nahi |
| `Promise.race` | Pehla settle |
| `Promise.any` | Pehla success, sab fail to `AggregateError` |

### async / await ke rules

- `async` function hamesha promise return karta hai.
- `await` sirf `async` function ke andar, aur sirf us function ko pause karta hai.
- Error: `try/catch/finally`. `try` ke andar promise return karo to `return await`.
- Independent kaam: `Promise.all`. Dependent kaam: ek ke baad ek `await`.

### Execution order ka rule

1. Pehle sab sync code.
2. Phir saare microtasks (`then`, `catch`, `finally`, `await` ke baad ka code).
3. Phir ek macrotask (`setTimeout` ka callback).
4. Phir microtasks, phir macrotask... repeat.

### Interview mein yaad rakhne wale traps

- `new Promise` ka executor **sync** chalta hai, `then` async.
- `then` mein `return` bhoolne par agla `then` ko `undefined` milta hai.
- `setTimeout(fn, 0)` bhi promise ke `then` ke baad chalta hai.
- `forEach` async callback ka wait nahi karta.
- `map(async ...)` promises ka array deta hai.
- `Promise.all` ek reject par poora reject, `allSettled` kabhi reject nahi.
- `Promise.any` alag cheez hai; array ka `some()` isse alag hai.
- Settled promise ki state kabhi nahi badalti.

[Questions:](Async%20Await/Questions%2040c8f1161e6680018eb2e6ffcef91330.md)