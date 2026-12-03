# Browser: cache localstorage fetch

# Browser Storage aur Networking Notes (Hinglish)

Is file mein 9 topics hain: **Cookies/localStorage/sessionStorage, IndexedDB aur Cache Storage, JSON, HTTP (methods, status, headers, body), Fetch API, Same-Origin Policy aur CORS, Preflight aur Credentialed requests, Authentication aur storage security, HTTP caching.** Har topic mein **Explanation, How to use, When to use / When NOT to use, Execution flow, Examples (Easy se Hard), Definition, Points to Remember** hain.

## Examples kaise chalaye gaye

Browser aur network wale examples ek local server aur asli Chromium browser mein chalakar verify kiye gaye hain (do alag origins ke saath, taaki CORS, preflight, cookies aur caching real dikhein). Output wahi hai jo asal mein aaya. Padhne mein aasani ke liye:

- URLs ko `https://app.example.com` (frontend) aur `https://api.example.com` (API) se dikhaya hai.
- `console.log` ke objects JSON ki tarah ek line mein dikhte hain (browser examples mein).
- `curl` ke raw responses mein `Connection`, `Keep-Alive` jaisi kam kaam ki lines hata di hain.
- Browser ke asli error message aate hain, jaise `Failed to fetch`.

## Contents

1. Cookies, localStorage aur sessionStorage
2. IndexedDB aur Cache Storage
3. JSON: Parse aur Serialize
4. HTTP: Methods, Status Codes, Headers, Request Body
5. Fetch API aur Response / Error Handling
6. Same-Origin Policy aur CORS
7. Preflight aur Credentialed Requests
8. Authentication aur Browser Storage Security
9. HTTP Caching: Cache-Control, ETag, Last-Modified
10. Final Revision

## Ek nazar mein: ek request ki poori kahani

| Step | Kya hota hai | Topic |
| --- | --- | --- |
| 1 | JS `fetch` chalata hai | 5 |
| 2 | Browser cache check karta hai (fresh ho to server tak jaata hi nahi) | 9 |
| 3 | Cross-origin ho to CORS rules lagte hain, risky ho to preflight (`OPTIONS`) pehle jaata hai | 6, 7 |
| 4 | Request jaati hai: method, headers (cookie/`Authorization`), body (JSON) | 4, 1, 8 |
| 5 | Server status code, headers, body ke saath jawab deta hai | 4 |
| 6 | Browser CORS check karta hai, phir JS ko response deta hai | 6 |
| 7 | JS `res.ok` check karke `res.json()` se data parse karta hai | 5, 3 |
| 8 | Data `localStorage` / IndexedDB / Cache Storage mein save hota hai | 1, 2 |

---

## 1. Cookies, localStorage aur sessionStorage

### Explanation (Hinglish)

Browser mein chhota data save karne ke 3 simple tareeke hain. Teeno **key-value** (naam: value) pairs mein data rakhte hain.

Real-life example:

- **Cookie** = bank ki passbook jo har baar counter (server) par dikhani padti hai. Browser use har request ke saath khud bhej deta hai.
- **localStorage** = ghar ki almirah. Cheez tab tak rehti hai jab tak tum khud na hatao. Sirf tumhare paas rehti hai, server ko nahi jaati.
- **sessionStorage** = hotel room ka locker. Jab tak tab khula hai tab tak rehta hai. Tab band, locker khali.

|  | Cookie | localStorage | sessionStorage |
| --- | --- | --- | --- |
| Size (lagbhag) | ~4 KB per cookie | ~5 MB | ~5 MB |
| Server ko apne aap jaata hai? | **Haan**, har request ke saath | Nahi | Nahi |
| Expiry | `Expires` / `Max-Age` se, warna session khatam hone par | Kabhi nahi (khud hatao) | Tab band hone par |
| Kaun padh sakta hai? | Server, aur JS (agar `HttpOnly` nahi) | Sirf JS | Sirf JS |
| Kahan share hota hai? | Domain + path ke hisaab se (port ignore hota hai) | Same origin ke saare tabs | Sirf **ek tab** (same origin) |

### How to use (Syntax)

```jsx
// localStorage / sessionStorage (dono ka API same hai)
localStorage.setItem("key", "value");   // save (sirf string)
localStorage.getItem("key");            // padho (nahi mila to null)
localStorage.removeItem("key");         // ek hatao
localStorage.clear();                   // sab hatao
localStorage.length;                    // kitni keys hain

// Cookie (JS se)
document.cookie = "name=value; max-age=3600; path=/";
document.cookie;                        // "a=1; b=2" (sirf name=value jode)
```

Cookie ke attributes:

| Attribute | Matlab |
| --- | --- |
| `Max-Age` / `Expires` | Cookie kab tak rahegi. `Max-Age=0` se delete |
| `Path` | Kin URL paths par bhejni hai |
| `Domain` | Kin domains (subdomains) par bhejni hai |
| `Secure` | Sirf HTTPS par bhejo |
| `HttpOnly` | JS (`document.cookie`) is cookie ko padh nahi sakta, sirf server |
| `SameSite` | `Strict` / `Lax` / `None`: doosri site se aayi request ke saath cookie jaayegi ya nahi |

### When to use

- **Cookie:** jo cheez server ko har request mein chahiye (session id, login).
- **localStorage:** UI preferences (theme, language), drafts, chhota cache.
- **sessionStorage:** ek tab ka temporary state (multi-step form ka step).

### When NOT to use

- Sensitive tokens `localStorage` mein (koi bhi injected script padh sakti hai, topic 8 dekho).
- Bada data ya search chahiye ho: IndexedDB use karo.
- `localStorage` server (Node, SSR) par nahi hota. Wahan `localStorage is not defined` error aata hai.

### Execution flow

**Cookie flow (login ke baad):**

1. Server login response mein `Set-Cookie: sid=abc123; HttpOnly` bhejta hai.
2. Browser cookie save kar leta hai.
3. Aage har request same site par jaati hai, browser khud `Cookie: sid=abc123` header laga deta hai.
4. Server cookie se user ko pehchanta hai.

**localStorage flow (theme yaad rakhna):**

```jsx
const theme = localStorage.getItem("theme") ?? "light";
document.body.dataset.theme = theme;
```

1. Page load hota hai, `getItem("theme")` chalta hai.
2. Pehli baar `null` milta hai, to `??` ki wajah se `"light"` use hota hai.
3. User theme badalta hai, tum `setItem("theme", "dark")` karte ho.
4. Next time page khulne par `"dark"` milta hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): localStorage ke basic methods

`setItem`, `getItem`, `removeItem`, `clear`, aur `length`. Jo key nahi hai, uska `getItem` `null` deta hai.

```jsx
localStorage.setItem("theme", "dark");
localStorage.setItem("user", "niru");

console.log(localStorage.getItem("theme"));
console.log(localStorage.getItem("missing"));
console.log(localStorage.length);

localStorage.removeItem("theme");
console.log(localStorage.length);

localStorage.clear();
console.log(localStorage.length);
```

Output:

```
dark
null
2
1
0
```

#### Example 2 (Easy): Storage mein sirf strings jaati hain

Number ya object do to wo string ban jaata hai. Object ko save karne ke liye `JSON.stringify`, wapas lene ke liye `JSON.parse`.

```jsx
localStorage.setItem("count", 5);
localStorage.setItem("wrong", { name: "niru" });

console.log(typeof localStorage.getItem("count"), localStorage.getItem("count"));
console.log(localStorage.getItem("wrong"));

const user = { name: "niru", age: 25 };
localStorage.setItem("user", JSON.stringify(user));
const saved = JSON.parse(localStorage.getItem("user"));
console.log(saved.name, saved.age);
```

Output:

```
string 5
[object Object]
niru 25
```

Bina `JSON.stringify` ke object `[object Object]` ban gaya aur data kho gaya.

#### Example 3 (Medium): localStorage vs sessionStorage: doosra tab

`localStorage` same origin ke saare tabs mein shared hai. `sessionStorage` har tab ka apna hota hai. Neeche Tab 1 mein data save kiya, phir Tab 2 (naya tab, same site) mein padha.

```jsx
// ---- Tab 1 ----
localStorage.setItem("lang", "hi");
sessionStorage.setItem("step", "2");
console.log("tab 1 ne save kiya");

// ---- Tab 2 ----
console.log("localStorage:", localStorage.getItem("lang"));
console.log("sessionStorage:", sessionStorage.getItem("step"));
```

Output:

```
[Tab 1]
tab 1 ne save kiya
[Tab 2]
localStorage: hi
sessionStorage: null
```

Tab 2 ko `localStorage` ka data mila, `sessionStorage` ka nahi (`null`). `sessionStorage` tab band hote hi khatam ho jaata hai.

#### Example 4 (Medium): Cookie ko JS se set aur delete karna

`document.cookie` mein ek baar mein ek hi cookie set hoti hai. `max-age` seconds mein expiry deta hai. `max-age=0` cookie delete kar deta hai.

```jsx
document.cookie = "theme=dark";
document.cookie = "lang=hi; max-age=3600; path=/";
console.log(document.cookie);

document.cookie = "theme=; max-age=0";
console.log(document.cookie);
```

Output:

```
theme=dark; lang=hi
lang=hi
```

`document.cookie` padhne par sirf `name=value` jode milte hain, attributes (jaise `max-age`) nahi dikhte.

#### Example 5 (Medium): Cookie server ko apne aap jaati hai, localStorage nahi

Yahi cookie aur storage ka sabse bada fark hai. Cookie har request ke saath automatically `Cookie` header mein jaati hai. `localStorage` ka data tab tak nahi jaata jab tak tum khud na bhejo.

```jsx
localStorage.setItem("token", "ls-token");
document.cookie = "sid=cookie-token; path=/";

const res = await fetch("/echo-cookie");
console.log(await res.json());
```

Output:

```
{"cookie":"sid=cookie-token"}
```

Server ne sirf cookie dekhi (`sid`). `localStorage` ka `token` server tak gaya hi nahi.

#### Example 6 (Hard): localStorage ke upar expiry (TTL) lagana

`localStorage` ki apni expiry nahi hoti. Hum value ke saath `expiresAt` save karke khud expiry bana sakte hain.

```jsx
const store = {
  set(key, value, ttlMs) {
    localStorage.setItem(key, JSON.stringify({ value, expiresAt: Date.now() + ttlMs }));
  },
  get(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { value, expiresAt } = JSON.parse(raw);
    if (Date.now() > expiresAt) {
      localStorage.removeItem(key);
      return null;
    }
    return value;
  },
};

store.set("profile", { name: "abhi" }, 100);
console.log(store.get("profile"));

await new Promise((r) => setTimeout(r, 150));
console.log(store.get("profile"));
console.log(localStorage.getItem("profile"));
```

Output:

```
{"name":"abhi"}
null
null
```

Expired value `get` karte waqt hata di gayi. Ye pattern cache jaisi cheezon ke liye kaam aata hai.

### Definition

**Cookies are small key-value pairs that the browser stores and automatically sends to the server with matching requests. `localStorage` stores string key-value data per origin with no expiry, and `sessionStorage` stores it per tab for the lifetime of that tab. Neither storage API sends data to the server on its own.**

### Points to Remember

- Teeno mein data **string** hota hai. Object ke liye `JSON.stringify` / `JSON.parse`.
- Cookie har request ke saath **apne aap** server jaati hai. `localStorage` / `sessionStorage` nahi.
- `localStorage` same origin ke saare tabs mein shared hai, `sessionStorage` sirf us tab mein.
- Cookie padhne par sirf `name=value` milta hai. `HttpOnly` cookie `document.cookie` mein dikhti hi nahi.
- Cookie delete karne ke liye `max-age=0`.
- Storage API synchronous hai, bahut bada data daalne se page ruk sakta hai.
- Storage bhar jaaye (quota) ya private mode mein `setItem` error throw kar sakta hai, isliye `try/catch` lagao.
- Doosre tab mein change aaye to `window.addEventListener("storage", ...)` event milta hai.
- Cookies port ko ignore karti hain: `localhost:3000` aur `localhost:4000` ek hi cookie jar share karte hain.

---

## 2. IndexedDB aur Cache Storage

### Explanation (Hinglish)

`localStorage` chhota aur simple hai. Jab bada data, objects, files ya search chahiye ho, browser ke paas do aur options hain.

**IndexedDB** = browser ke andar ek chhota **database**. Isme objects (Date, Blob, file bhi) seedhe save hote hain, index se search hota hai, aur kaam **transactions** mein hota hai. Ye asynchronous hai, isliye page ko block nahi karta.

**Cache Storage** = **Request ke badle Response** save karne wali store. Ye mainly Service Worker ke saath offline apps ke liye hota hai (images, JS files, API responses).

Real-life example: `localStorage` ek sticky note hai. IndexedDB ek poori filing cabinet hai jisme folders (object stores) hain aur index register hai. Cache Storage ek photocopy rack hai: jo document pehle mangwaya tha uski copy rakhi hai, dobara mangwane ki zaroorat nahi.

|  | localStorage | IndexedDB | Cache Storage |
| --- | --- | --- | --- |
| Kya rakhta hai | Strings | Objects, files, Dates | Request/Response pairs |
| Size | ~5 MB | Bahut zyada (disk ke hisaab se) | Bahut zyada |
| API | Synchronous | Asynchronous | Asynchronous (promises) |
| Search | Nahi | Key aur index se | URL se match |
| Mainly kis liye | Chhoti settings | Offline data, large data | Offline assets/API responses |

Important shabd (IndexedDB):

| Shabd | Matlab |
| --- | --- |
| Database | Poora database, uska ek naam aur **version** hota hai |
| Object store | Table jaisa, records ka group |
| Key / `keyPath` | Har record ki unique pehchaan (jaise `id`) |
| Index | Kisi aur field se search karne ke liye (jaise `city`) |
| Transaction | Operations ka group, `readonly` ya `readwrite`. Ya poora hota hai ya kuch nahi |

### How to use (Syntax)

```jsx
// IndexedDB (purana event style API)
const req = indexedDB.open("app-db", 1);                  // naam, version
req.onupgradeneeded = () => {                             // sirf naya/upgrade hone par
  const store = req.result.createObjectStore("users", { keyPath: "id" });
  store.createIndex("by_city", "city");
};
req.onsuccess = () => {
  const db = req.result;
  const tx = db.transaction("users", "readwrite");
  tx.objectStore("users").add({ id: 1, name: "niru" });
};

// Store ke methods: add, put, get, getAll, delete, count, index("by_city").getAll("Noida")

// Cache Storage (promises)
const cache = await caches.open("v1");
await cache.put(request, response);
await cache.match(request);       // Response ya undefined
await cache.delete(request);
```

### When to use

- **IndexedDB:** offline-first app, bada data, files/blobs, kisi field se search, structured records.
- **Cache Storage:** Service Worker ke saath offline pages, static files, API responses ka copy.

### When NOT to use

- Chhoti si setting (theme) ke liye IndexedDB overkill hai, `localStorage` kaafi hai.
- Auth token jaisi sensitive cheez ke liye dono sahi jagah nahi (JS padh sakti hai).
- Cache Storage ko `HTTP cache` mat samjho. Wo alag hai aur Cache Storage mein koi cheez apne aap expire nahi hoti, tumhe khud saaf karna padta hai.

### Execution flow

**IndexedDB open karna:**

1. `indexedDB.open("app-db", 1)` chalta hai aur ek request return karta hai.
2. Agar database pehle nahi tha (ya version badha), `onupgradeneeded` chalta hai. **Stores aur indexes sirf yahin ban sakte hain.**
3. Phir `onsuccess` chalta hai, `req.result` mein `db` milta hai.
4. `db.transaction(...)` se transaction banta hai, usi se store milta hai.
5. Transaction ke andar ke saare requests poore hone par `tx.oncomplete` chalta hai. Koi ek fail ho to `tx.onabort` aur sab wapas.

**Cache-first (Cache Storage):**

1. Pehle `cache.match(url)` se cache dekho.
2. Mila to wahi return karo (network nahi gaya).
3. Nahi mila to `fetch(url)` karo, response ki `clone()` cache mein `put` karo, aur original return karo.

### Examples (Easy to Hard)

#### Example 1 (Easy): IndexedDB: database kholna, add aur get

IndexedDB ka API purane callback style ka hai. Isliye pehle ek chhota promise helper banate hain (`open` aur `run`). **Ye helper aage ke examples mein bhi wahi rahega.**

```jsx
const open = (name) => new Promise((resolve, reject) => {
  const req = indexedDB.open(name, 1);
  req.onupgradeneeded = () => req.result.createObjectStore("users", { keyPath: "id" });
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
const run = (db, mode, fn) => new Promise((resolve, reject) => {
  const tx = db.transaction("users", mode);
  const req = fn(tx.objectStore("users"));
  tx.oncomplete = () => resolve(req.result);
  tx.onerror = () => reject(tx.error);
});

const db = await open("app-db-1");

await run(db, "readwrite", (store) => store.add({ id: 1, name: "niru", city: "Noida" }));
const user = await run(db, "readonly", (store) => store.get(1));

console.log(user);
```

Output:

```
{"id":1,"name":"niru","city":"Noida"}
```

`keyPath: "id"` ka matlab hai har record ki primary key uska `id` field hai.

#### Example 2 (Easy): Cache Storage: put, match, keys, delete

Cache Storage **Request ke badle Response** save karta hai (key = URL). Ye mainly Service Workers aur offline apps ke liye hota hai. `caches` ek global object hai.

```jsx
const cache = await caches.open("v1");

await cache.put("/hello.txt", new Response("hello niru"));

const res = await cache.match("/hello.txt");
console.log(await res.text());

const keys = await cache.keys();
console.log(keys.map((r) => new URL(r.url).pathname));

console.log(await cache.delete("/hello.txt"));
console.log(await cache.match("/hello.txt"));
console.log(await caches.keys());
```

Output:

```
hello niru
["/hello.txt"]
true
undefined
["v1"]
```

Delete ke baad `match` `undefined` deta hai. Cache ka naam (`v1`) alag se list hota hai.

#### Example 3 (Medium): getAll, put (update), delete, count

CRUD ke saare operations. `put` agar key pehle se hai to update karta hai, warna naya add karta hai.

```jsx
const open = (name) => new Promise((resolve, reject) => {
  const req = indexedDB.open(name, 1);
  req.onupgradeneeded = () => req.result.createObjectStore("users", { keyPath: "id" });
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
const run = (db, mode, fn) => new Promise((resolve, reject) => {
  const tx = db.transaction("users", mode);
  const req = fn(tx.objectStore("users"));
  tx.oncomplete = () => resolve(req.result);
  tx.onerror = () => reject(tx.error);
});

const db = await open("app-db-2");

await run(db, "readwrite", (s) => s.add({ id: 1, name: "niru" }));
await run(db, "readwrite", (s) => s.add({ id: 2, name: "abhi" }));
await run(db, "readwrite", (s) => s.add({ id: 3, name: "dev" }));

await run(db, "readwrite", (s) => s.put({ id: 2, name: "abhi shukla" }));
await run(db, "readwrite", (s) => s.delete(3));

console.log(await run(db, "readonly", (s) => s.getAll()));
console.log(await run(db, "readonly", (s) => s.count()));
```

Output:

```
[{"id":1,"name":"niru"},{"id":2,"name":"abhi shukla"}]
2
```

#### Example 4 (Medium): Index se search karna

Primary key ke alawa kisi aur field se search karna ho to **index** banate hain. Index database banate waqt (`onupgradeneeded` mein) hi banta hai.

```jsx
const open = () => new Promise((resolve, reject) => {
  const req = indexedDB.open("app-db-3", 1);
  req.onupgradeneeded = () => {
    const store = req.result.createObjectStore("users", { keyPath: "id" });
    store.createIndex("by_city", "city");
  };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
const req2p = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

const db = await open();
const tx = db.transaction("users", "readwrite");
const store = tx.objectStore("users");
store.add({ id: 1, name: "niru", city: "Noida" });
store.add({ id: 2, name: "abhi", city: "Delhi" });
store.add({ id: 3, name: "dev", city: "Noida" });

const noida = await req2p(store.index("by_city").getAll("Noida"));
console.log(noida.map((u) => u.name));
```

Output:

```
["niru","dev"]
```

#### Example 5 (Hard): Transaction: sab ya kuch nahi

Ek transaction ke andar koi bhi operation fail ho jaaye to **poora transaction rollback** ho jaata hai. `add` duplicate key par fail hota hai, `put` overwrite karta hai.

```jsx
const open = (name) => new Promise((resolve, reject) => {
  const req = indexedDB.open(name, 1);
  req.onupgradeneeded = () => req.result.createObjectStore("users", { keyPath: "id" });
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
const run = (db, mode, fn) => new Promise((resolve, reject) => {
  const tx = db.transaction("users", mode);
  const req = fn(tx.objectStore("users"));
  tx.oncomplete = () => resolve(req.result);
  tx.onerror = () => reject(tx.error);
});

const db = await open("app-db-4");
await run(db, "readwrite", (s) => s.add({ id: 1, name: "niru" }));

// ek transaction mein: pehle naya add, phir duplicate add
const tx = db.transaction("users", "readwrite");
const store = tx.objectStore("users");
store.add({ id: 2, name: "abhi" });                 // ye theek hai
const bad = store.add({ id: 1, name: "duplicate" }); // id 1 pehle se hai

bad.onerror = () => console.log("add fail:", bad.error.name);
await new Promise((resolve) => (tx.onabort = tx.oncomplete = resolve));

console.log("count:", await run(db, "readonly", (s) => s.count()));
console.log(await run(db, "readonly", (s) => s.get(2)));
```

Output:

```
add fail: ConstraintError
count: 1
undefined
```

Duplicate add fail hua, to transaction abort ho gaya aur `id: 2` ka add bhi wapas ho gaya (`get(2)` ne `undefined` diya). Count `1` hi raha.

#### Example 6 (Hard): Cache-first fetch

Offline apps ka classic pattern: pehle cache dekho, nahi mila to network se lo aur cache mein daal do. Response ka body ek hi baar padh sakte hain, isliye cache mein `res.clone()` daalte hain.

```jsx
async function cacheFirst(url) {
  const cache = await caches.open("api-v1");
  const cached = await cache.match(url);
  if (cached) return cached.json();

  const res = await fetch(url);
  await cache.put(url, res.clone());
  return res.json();
}

console.log(await cacheFirst("https://api.example.com/api/users"));
console.log(await cacheFirst("https://api.example.com/api/users"));

const hits = await (await fetch("https://api.example.com/api/hits")).json();
console.log("server ko request gayi:", hits.users, "baar");
```

Output:

```
[{"id":1,"name":"niru"},{"id":2,"name":"abhi"}]
[{"id":1,"name":"niru"},{"id":2,"name":"abhi"}]
server ko request gayi: 1 baar
```

Dono baar same data mila, par server ko sirf **ek** baar request gayi. Doosri baar Cache Storage se aaya.

### Definition

**IndexedDB is an asynchronous, transactional, object-based database built into the browser, supporting indexes and large structured data. Cache Storage is a browser store, managed by your own code, that maps Requests to Responses, mainly used by service workers for offline support.**

### Points to Remember

- IndexedDB **asynchronous** hai (page block nahi hota) aur transactions use karta hai.
- Stores aur indexes sirf `onupgradeneeded` (version badalne) mein ban sakte hain.
- `add` duplicate key par fail hota hai (`ConstraintError`), `put` overwrite/insert karta hai.
- Transaction ke andar ek bhi request fail ho to poora transaction rollback hota hai.
- IndexedDB ka native API callback style ka hai. Asli projects mein `idb` ya `Dexie` jaisi library use hoti hai.
- Cache Storage mein keys **URL/Request** hote hain, values **Response**.
- Response body ek hi baar padh sakte ho, isliye `cache.put(url, res.clone())`.
- Cache Storage apne aap expire ya update nahi hota. Version naam (`v1`, `v2`) rakh kar purani cache khud delete karo.
- Dono same-origin tak seemit hain. Browser storage kam hone par data hata sakta hai (`navigator.storage.persist()` se protect kar sakte ho).
- Cache Storage ke liye secure context (HTTPS ya localhost) chahiye.

---

## 3. JSON: Parse aur Serialize

### Explanation (Hinglish)

**JSON** (JavaScript Object Notation) data ko **text** ki shakal mein likhne ka standard format hai. Server aur browser ek doosre ko data isi text format mein bhejte hain, kyunki network par objects nahi, text jaata hai. Ye JavaScript jaisa dikhta hai, par ek alag, zyada strict format hai jise har language samajhti hai.

- **Serialization** (`JSON.stringify`): JS value → JSON text.
- **Parsing** (`JSON.parse`): JSON text → JS value.

Real-life example: parcel bhejna. Saaman (object) ko box mein pack karna `stringify` hai. Receiver ka box kholkar saaman nikaalna `parse` hai.

JSON ke rules:

| Rule | Example |
| --- | --- |
| Keys hamesha double quotes mein | `{"name": "niru"}` (`{name: 1}` galat) |
| Strings double quotes mein | `"abhi"` (`'abhi'` galat) |
| Allowed values | object, array, string, number, `true`, `false`, `null` |
| Trailing comma nahi | `[1, 2,]` galat |
| Comments nahi | `// ...` galat |
| `undefined`, function, `NaN` nahi | Ye JSON ka hissa hi nahi hain |

### How to use (Syntax)

```jsx
JSON.stringify(value, replacer, space)
// replacer: function ya keys ka array (kya include/badalna hai)
// space:    indentation (jaise 2)

JSON.parse(text, reviver)
// reviver: function(key, value) jo har value ko badal sakta hai
```

### When to use

- API request/response body.
- Object ko `localStorage` ya file mein save karna.
- Config files, data exchange.

### When NOT to use

- Date, Map, Set, function, `undefined`, class instances, circular objects ya `BigInt` ko seedha save karna ho. Ye ya to hat jaate hain, ya type badal jaata hai, ya error aata hai (`BigInt` aur circular par `TypeError`).
- Deep copy ke liye `JSON.parse(JSON.stringify(x))` ki jagah `structuredClone(x)`.

### Execution flow

**`JSON.stringify(value)` andar kya karta hai:**

1. Agar value ka `toJSON()` method hai, pehle wo chalta hai.
2. Replacer (agar diya hai) har key-value par chalta hai.
3. Object ki jin properties ki value `undefined`, function ya Symbol hai, wo **skip** hoti hain. Array mein wahi cheezein `null` ban jaati hain.
4. `NaN` / `Infinity` `null` ban jaate hain. Date `toJSON()` se string ban jaati hai.
5. Final string return hoti hai.

**`JSON.parse(text)` andar kya karta hai:**

1. Text ko JSON ke strict rules se check karta hai. Galat ho to `SyntaxError` throw.
2. Sahi ho to JS value banata hai.
3. Reviver diya hai to andar ki values se shuru karke bahar tak har value par chalta hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): JSON.parse aur JSON.stringify

`parse` text ko JS value banata hai. `stringify` JS value ko JSON text banata hai.

```jsx
const text = '{"name":"niru","age":25,"skills":["js","react"]}';

const obj = JSON.parse(text);
console.log(obj.name, obj.skills[1]);
console.log(typeof text, typeof obj);

console.log(JSON.stringify({ name: "abhi", active: true }));
console.log(JSON.stringify([1, "a", null]));
```

Output:

```
niru react
string object
{"name":"abhi","active":true}
[1,"a",null]
```

#### Example 2 (Easy): Pretty print aur sirf kuch keys

`JSON.stringify(value, replacer, space)`. Teesra argument indentation deta hai. Doosre argument mein keys ki list do to sirf wahi keys aati hain.

```jsx
const user = { name: "niru", age: 25, city: "Noida" };

console.log(JSON.stringify(user, null, 2));
console.log(JSON.stringify(user, ["name", "city"]));
```

Output:

```
{
  "name": "niru",
  "age": 25,
  "city": "Noida"
}
{"name":"niru","city":"Noida"}
```

#### Example 3 (Medium): Galat JSON par SyntaxError

`JSON.parse` galat text par `SyntaxError` throw karta hai. JSON strict hai: single quotes, trailing comma, `undefined`, comments allowed nahi.

```jsx
const bad = [
  "{'name': 'niru'}",      // single quotes
  '{"name": "niru",}',     // trailing comma
  '{"name": undefined}',   // undefined
  "",                      // khaali
  '{"name": "niru"}',      // sahi
];

for (const text of bad) {
  try {
    JSON.parse(text);
    console.log("ok   ->", text);
  } catch (e) {
    console.log(e.name, "->", text);
  }
}
```

Output:

```
SyntaxError -> {'name': 'niru'}
SyntaxError -> {"name": "niru",}
SyntaxError -> {"name": undefined}
SyntaxError ->
ok   -> {"name": "niru"}
```

Server se aaya data ya `localStorage` ka data hamesha `try/catch` mein parse karo.

#### Example 4 (Medium): stringify kya badal deta hai ya hata deta hai

JSON sirf object, array, string, number, boolean aur null jaanta hai. Baaki cheezein hat jaati hain ya badal jaati hain.

```jsx
const data = {
  a: undefined,
  b: () => 1,
  c: Symbol("x"),
  d: NaN,
  e: Infinity,
  f: new Date(0),
  g: null,
  h: new Map([[1, 2]]),
  i: new Set([1]),
};

console.log(JSON.stringify(data));
console.log(JSON.stringify([undefined, function () {}]));
```

Output:

```
{"d":null,"e":null,"f":"1970-01-01T00:00:00.000Z","g":null,"h":{},"i":{}}
[null,null]
```

Object mein `undefined`, function aur Symbol wali keys **hat** gayi. Array mein wo `null` ban gaye. `NaN`/`Infinity` `null` ban gaye. `Date` string ban gayi. `Map` aur `Set` khaali `{}` ban gaye.

#### Example 5 (Medium): Replacer function aur toJSON

Sensitive data (jaise password) bahar jaane se rokne ke liye replacer function ya `toJSON` use hota hai.

```jsx
const user = { name: "niru", password: "secret123", age: 25 };

// 1. replacer function: key aur value dono milte hain
const safe = JSON.stringify(user, (key, value) => (key === "password" ? undefined : value));
console.log(safe);

// 2. toJSON: object khud batata hai ki wo kaisa dikhega
const account = {
  name: "abhi",
  password: "pass456",
  toJSON() {
    return { name: this.name };
  },
};
console.log(JSON.stringify(account));
```

Output:

```
{"name":"niru","age":25}
{"name":"abhi"}
```

#### Example 6 (Hard): Reviver: text se wapas Date banana

JSON mein Date nahi hoti, string hoti hai. `JSON.parse` ka doosra argument (reviver) har key-value par chalta hai aur value badal sakta hai.

```jsx
const text = '{"name":"niru","createdAt":"2026-11-01T00:00:00.000Z"}';

const plain = JSON.parse(text);
console.log(typeof plain.createdAt);

const revived = JSON.parse(text, (key, value) =>
  key === "createdAt" ? new Date(value) : value
);
console.log(revived.createdAt instanceof Date, revived.createdAt.getUTCFullYear());
```

Output:

```
string
true 2026
```

#### Example 7 (Hard): JSON se deep copy vs structuredClone

`JSON.parse(JSON.stringify(x))` ek purana deep copy trick hai, par ye data kho deta hai aur circular reference par fail hota hai. `structuredClone` behtar hai.

```jsx
const original = { name: "niru", joined: new Date(0), nick: undefined, tags: new Set(["a"]) };

const viaJson = JSON.parse(JSON.stringify(original));
console.log(viaJson);

const viaStructured = structuredClone(original);
console.log(viaStructured.joined instanceof Date, viaStructured.tags instanceof Set);

const circular = { name: "abhi" };
circular.self = circular;

try {
  JSON.stringify(circular);
} catch (e) {
  console.log("JSON:", e.name);
}
console.log("structuredClone:", structuredClone(circular).self.name);
```

Output:

```
{ name: 'niru', joined: '1970-01-01T00:00:00.000Z', tags: {} }
true true
JSON: TypeError
structuredClone: abhi
```

`structuredClone` Date aur Set ko sahi rakhta hai aur circular reference bhi sambhal leta hai. Dono functions copy nahi kar sakte.

### Definition

**JSON is a text-based, language-independent data format. `JSON.stringify` converts a JavaScript value into a JSON string, and `JSON.parse` converts a valid JSON string back into a JavaScript value, throwing a `SyntaxError` if the text is not valid JSON.**

### Points to Remember

- JSON text hai, object nahi. `typeof JSON.stringify(obj)` `"string"` hai.
- Keys aur strings **double quotes** mein. Single quotes, trailing comma, comments, `undefined` allowed nahi.
- `JSON.parse` hamesha `try/catch` mein karo agar text bharose ka nahi hai.
- `stringify` mein `undefined`, function, Symbol wali keys hat jaati hain. Array mein `null` ban jaate hain.
- `NaN` aur `Infinity` `null` ban jaate hain. `Date` ISO string ban jaati hai. `Map` / `Set` `{}` ban jaate hain.
- `Date` wapas pane ke liye reviver use karo.
- `BigInt` aur circular reference par `stringify` `TypeError` deta hai.
- Bahut bade integers (2^53 se bade) `parse` karte waqt precision kho dete hain.
- Network par `Content-Type: application/json` header lagana hota hai.
- Sensitive keys hatane ke liye replacer function ya `toJSON`.

---

## 4. HTTP: Methods, Status Codes, Headers, Request Body

### Explanation (Hinglish)

**HTTP** browser (client) aur server ke beech baat karne ka tareeka hai. Client **request** bhejta hai, server **response** deta hai. HTTP **stateless** hai: server pichhli request yaad nahi rakhta, isliye har request mein sab zaroori info (cookie, token) saath jaati hai.

Real-life example: restaurant. Tum order slip (request) dete ho: kya chahiye (method + URL), kuch special instruction (headers), aur details (body). Waiter bill/khana (response) laata hai: kaam hua ya nahi (status code), khane ki details (headers), aur khana (body).

**Request ka structure:**

```
POST /api/items HTTP/1.1          <- method, path, version
Host: api.example.com             <- headers
Content-Type: application/json
Authorization: Bearer <token>
                                  <- khaali line
{"name":"pen"}                    <- body
```

**Response ka structure:**

```
HTTP/1.1 201 Created              <- version, status code, status text
Content-Type: application/json    <- headers
Location: /api/items/1
                                  <- khaali line
{"id":1,"name":"pen"}             <- body
```

**Methods:**

| Method | Kaam | Body? | Safe? | Idempotent? |
| --- | --- | --- | --- | --- |
| `GET` | Data padhna | Nahi | Haan | Haan |
| `POST` | Naya record banana / action chalana | Haan | Nahi | **Nahi** |
| `PUT` | Poora record replace karna | Haan | Nahi | Haan |
| `PATCH` | Record ka sirf kuch hissa badalna | Haan | Nahi | Zaroori nahi |
| `DELETE` | Record hatana | Aam taur par nahi | Nahi | Haan |
| `HEAD` | `GET` jaisa, par sirf headers | Nahi | Haan | Haan |
| `OPTIONS` | Server kya allow karta hai (CORS preflight bhi yahi) | Nahi | Haan | Haan |

*Safe* = server ka data nahi badalta. *Idempotent* = wahi request kai baar bhejne par bhi final state wahi.

**Status code families:**

| Range | Matlab | Common codes |
| --- | --- | --- |
| 1xx | Information | `101 Switching Protocols` (WebSocket) |
| **2xx** | Success | `200 OK`, `201 Created`, `204 No Content` |
| **3xx** | Redirect | `301 Moved Permanently`, `302 Found`, `304 Not Modified` |
| **4xx** | Client ki galti | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `422 Unprocessable`, `429 Too Many Requests` |
| **5xx** | Server ki galti | `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout` |

`401` = "tum kaun ho, pata nahi" (login nahi hua ya token galat). `403` = "tum kaun ho pata hai, par tumhe ijazat nahi".

**Zaroori headers:**

| Header | Kaun bhejta hai | Kaam |
| --- | --- | --- |
| `Content-Type` | Dono | Body ka format (`application/json`) |
| `Accept` | Request | Client kaun sa format chahta hai |
| `Authorization` | Request | Login proof (`Bearer <token>`) |
| `Cookie` / `Set-Cookie` | Request / Response | Cookies |
| `Origin` | Request | Request kis origin se aayi (CORS) |
| `Cache-Control`, `ETag` | Response | Caching (topic 9) |
| `Location` | Response | Redirect ya naye record ka URL |

**Request body ke formats:**

| Format | `Content-Type` | Kab |
| --- | --- | --- |
| JSON | `application/json` | APIs |
| URL-encoded form | `application/x-www-form-urlencoded` | Simple HTML forms |
| Multipart | `multipart/form-data` | File upload |
| Text / binary | `text/plain`, `application/octet-stream` | Raw data |

### How to use (Syntax)

```jsx
const res = await fetch("https://api.example.com/api/items", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
  body: JSON.stringify({ name: "pen" }),
});
```

### When to use (kaun sa method)

- Data padhna: `GET`. Naya banana: `POST`. Poora badalna: `PUT`. Thoda badalna: `PATCH`. Hatana: `DELETE`.
- `GET` mein body mat bhejo, filters ke liye query string (`?city=Noida`) use karo.

### When NOT to use

- `GET` se data badalne wala kaam mat karo (browsers aur crawlers `GET` ko safe maante hain).
- Password ya token URL (query string) mein mat bhejo, wo logs aur history mein reh jaata hai.

### Execution flow

1. Tum `fetch(url, options)` chalate ho.
2. Browser domain ko IP mein badalta hai (DNS), server se connection banata hai (HTTPS ho to TLS handshake).
3. Browser request bhejta hai (method, path, headers, body). Is URL ki cookies aur cache rules bhi lagte hain.
4. Server request process karta hai aur response bhejta hai (status, headers, body).
5. Browser response JS ko deta hai (CORS check ke baad).

### Examples (Easy to Hard)

#### Example 1 (Easy): Ek HTTP response kaisa dikhta hai (raw)

`curl -si` response ka status line, headers aur body sab dikha deta hai. Pehli line status hai, phir headers (`Name: value`), phir ek khaali line, phir body.

```bash
curl -si https://api.example.com/api/users
```

Output:

```
HTTP/1.1 200 OK
Access-Control-Allow-Origin: *
X-Total: 2
Content-Type: application/json

[{"id":1,"name":"niru"},{"id":2,"name":"abhi"}]
```

Kuch kam kaam ke headers (`Connection`, `Keep-Alive`) hata diye hain. `Content-Type` batata hai body JSON hai. `X-Total` ek custom header hai.

#### Example 2 (Easy): Status codes ka matlab fetch mein

Status code ki pehli digit family batati hai. `res.ok` tab `true` hota hai jab status 200 se 299 ke beech ho.

```jsx
const codes = [200, 201, 204, 400, 401, 403, 404, 500];

for (const code of codes) {
  const res = await fetch("https://api.example.com/api/status/" + code);
  console.log(code, res.status, res.ok, res.statusText);
}
```

Output:

```
200 200 true OK
201 201 true Created
204 204 true No Content
400 400 false Bad Request
401 401 false Unauthorized
403 403 false Forbidden
404 404 false Not Found
500 500 false Internal Server Error
```

400, 401, 403, 404, 500 par `fetch` **reject nahi hua**, bas `ok: false` mila. Ye fetch ka bada behavior hai (agle topic mein detail mein).

#### Example 3 (Medium): Request body ke formats

Server ko `Content-Type` header se pata chalta hai ki body kaise parse karni hai. Teen common formats: JSON, URL-encoded form, aur multipart form.

```jsx
const url = "https://api.example.com/api/echo";

// 1. JSON
let res = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "niru" }),
});
let data = await res.json();
console.log(data.method, data.contentType, data.body);

// 2. URL-encoded form
res = await fetch(url, { method: "POST", body: new URLSearchParams({ name: "niru", city: "Noida" }) });
data = await res.json();
console.log(data.contentType, data.body);

// 3. multipart form (files ke liye)
const form = new FormData();
form.append("name", "niru");
res = await fetch(url, { method: "POST", body: form });
data = await res.json();
console.log(data.contentType.split(";")[0]);
```

Output:

```
POST application/json {"name":"niru"}
application/x-www-form-urlencoded;charset=UTF-8 name=niru&city=Noida
multipart/form-data
```

`URLSearchParams` aur `FormData` dene par `Content-Type` fetch khud set kar deta hai. JSON ke liye header khud likhna padta hai.

#### Example 4 (Medium): Request headers bhejna aur response headers padhna

Headers case-insensitive hote hain. Login ke baad token aksar `Authorization` header mein bhejte hain.

```jsx
const res = await fetch("https://api.example.com/api/echo", {
  headers: { Authorization: "Bearer my-jwt-token", Accept: "application/json" },
});

console.log(res.headers.get("content-type"));
console.log(res.headers.get("Content-Type"));
console.log(res.headers.get("x-missing"));

const data = await res.json();
console.log(data.authorization);
```

Output:

```
application/json
application/json
null
Bearer my-jwt-token
```

#### Example 5 (Hard): Methods aur idempotency: POST vs PUT vs DELETE

**Idempotent** matlab: wahi request kai baar bhejo to bhi server ki final state wahi rahe. `GET`, `PUT`, `DELETE` idempotent hain. `POST` nahi hai: har baar naya record banta hai.

```jsx
const base = "https://api.example.com/api/items";
const json = { "Content-Type": "application/json" };

// POST do baar -> do alag records
let r1 = await fetch(base, { method: "POST", headers: json, body: JSON.stringify({ name: "pen" }) });
let r2 = await fetch(base, { method: "POST", headers: json, body: JSON.stringify({ name: "pen" }) });
console.log("POST:", r1.status, (await r1.json()).id, r2.status, (await r2.json()).id);

// PUT do baar -> state same
for (let i = 0; i < 2; i++) {
  const r = await fetch(base + "/1", { method: "PUT", headers: json, body: JSON.stringify({ name: "book" }) });
  console.log("PUT:", r.status, JSON.stringify(await r.json()));
}

// DELETE do baar -> pehli baar 204, doosri baar 404
for (let i = 0; i < 2; i++) {
  const r = await fetch(base + "/1", { method: "DELETE" });
  console.log("DELETE:", r.status);
}

console.log("bacha:", JSON.stringify(await (await fetch(base)).json()));
```

Output:

```
POST: 201 1 201 2
PUT: 200 {"id":1,"name":"book"}
PUT: 200 {"id":1,"name":"book"}
DELETE: 204
DELETE: 404
bacha: [{"id":2,"name":"pen"}]
```

Status ka bhi dhyan do: `POST` ne `201 Created` diya, `DELETE` ne `204 No Content` (body nahi). Doosre `DELETE` par `404` aaya, par server ki **state** same rahi (item 1 gayab), isliye DELETE idempotent hai.

### Definition

**HTTP is a stateless request-response protocol. A request consists of a method, URL, headers and an optional body. A response consists of a status code, headers and an optional body. The method states the intended action, the status code states the outcome, and headers carry metadata such as content type, authorization and caching rules.**

### Points to Remember

- HTTP stateless hai: har request mein cookie/token saath jaana chahiye.
- `GET`, `PUT`, `DELETE` idempotent hain. `POST` nahi.
- `201` naya record bana, `204` kaam hua par body nahi, `304` cache wali copy use karo.
- `401` = login nahi/galat. `403` = login hai par ijazat nahi. `404` = nahi mila. `500` = server ka bug.
- `Content-Type` batata hai ki body kaise parse karni hai. JSON ke liye `application/json`.
- `FormData` aur `URLSearchParams` dene par `fetch` `Content-Type` khud set karta hai. JSON string ke liye khud likho.
- `fetch` redirects (301/302) apne aap follow karta hai.
- Sensitive data URL mein nahi, body ya header mein bhejo.
- HTTPS = HTTP + TLS (data encrypted).

---

## 5. Fetch API aur Response / Error Handling

### Explanation (Hinglish)

`fetch()` JS se network request bhejne ka modern tareeka hai (purane `XMLHttpRequest` ki jagah). Ye **promise** return karta hai.

Samajhne wali sabse zaroori baat: fetch ka kaam **do steps** mein hota hai.

1. `await fetch(url)` tab complete hota hai jab server ke **headers** (status code) aa jaayein. Tumhe **Response** object milta hai.
2. Body padhna (`res.json()`, `res.text()`) ek **alag promise** hai.

Real-life example: courier. Courier ka darwaze par aana (Response aaya, status mil gaya) alag step hai. Parcel kholkar andar ka saaman dekhna (`json()`) alag step hai.

**Error handling ka sabse bada rule:**

| Situation | `fetch` ka promise |
| --- | --- |
| Network fail (server band, internet nahi, CORS block, DNS fail) | **Reject** hota hai (`TypeError`) |
| Server ne `404`, `500` diya | **Fulfill** hota hai, `res.ok` `false` hota hai |
| Abort / timeout | Reject (`AbortError` / `TimeoutError`) |
| `res.json()` par body valid JSON nahi | `res.json()` reject (`SyntaxError`) |

Isliye `res.ok` **khud check karna padta hai**. (`axios` jaisi libraries non-2xx par khud error throw karti hain, `fetch` nahi.)

### How to use (Syntax)

```jsx
const res = await fetch(url, {
  method: "GET",            // GET, POST, PUT, PATCH, DELETE
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
  credentials: "same-origin", // "omit" | "same-origin" | "include"
  mode: "cors",             // "cors" | "same-origin" | "no-cors"
  cache: "default",         // "default" | "no-store" | "reload" | "no-cache" | "force-cache"
  signal: controller.signal // cancel/timeout ke liye
});

res.status;   // 200
res.ok;       // true agar status 200-299
res.headers.get("content-type");
await res.json();   // ya .text(), .blob(), .formData(), .arrayBuffer()
```

### When to use

- Browser (aur Node 18+) se kisi bhi HTTP API ko call karna.

### When NOT to use

- Upload progress (percent) dikhani ho: `XMLHttpRequest` ya streams chahiye. `fetch` mein seedha upload progress event nahi hota.

### Execution flow

```jsx
const res = await fetch(url);
if (!res.ok) throw new Error("HTTP " + res.status);
const data = await res.json();
```

1. `fetch(url)` request bhejta hai. Promise **pending**.
2. Server ke response ke headers aate hi promise Response ke saath **fulfill** hota hai (body abhi download ho rahi ho sakti hai).
3. `res.ok` check hota hai. 404/500 hua to hum khud error throw karte hain.
4. `res.json()` poori body padhta hai aur parse karta hai. Phir data mil jaata hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): fetch ka basic use

`fetch` ek promise return karta hai jo **Response** object se fulfill hota hai. Body padhne ke liye `res.json()` (ye bhi promise hai).

```jsx
const res = await fetch("https://api.example.com/api/users");
console.log(res.status, res.ok);

const users = await res.json();
console.log(users.map((u) => u.name));
```

Output:

```
200 true
["niru","abhi"]
```

#### Example 2 (Easy): 404 par fetch reject nahi hota

Sabse badi galatfehmi. `fetch` tab hi reject hota hai jab **network fail ho** (request server tak ya server se wapas pahunch hi na paye). HTTP error status (404, 500) par wo normal fulfill hota hai. Isliye `res.ok` khud check karna padta hai.

```jsx
try {
  const res = await fetch("https://api.example.com/api/status/404");
  console.log("fetch fulfill hua, status:", res.status, "ok:", res.ok);
} catch (e) {
  console.log("catch chala (ye nahi chalna chahiye)");
}
```

Output:

```
fetch fulfill hua, status: 404 ok: false
```

#### Example 3 (Medium): Network error par fetch reject hota hai

Server band ho, internet na ho, ya CORS block kare: in sab par `fetch` `TypeError` ke saath reject hota hai.

```jsx
try {
  await fetch("http://localhost:9/nothing-here");
} catch (e) {
  console.log(e.name, "->", e.message);
}
```

Output:

```
TypeError -> Failed to fetch
```

Chrome mein message `Failed to fetch` hota hai (Node mein `fetch failed`). Error se pata nahi chalta ki asli wajah kya thi.

#### Example 4 (Medium): request() helper jo HTTP errors ko throw kare

Roz ke kaam ke liye ek chhota wrapper likhte hain jo `!res.ok` par error throw kare. Phir `try/catch` ek hi tareeke se kaam karta hai.

```jsx
async function request(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = new Error("HTTP " + res.status);
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

console.log(await request("https://api.example.com/api/users"));
console.log(await request("https://api.example.com/api/status/204"));

try {
  await request("https://api.example.com/api/status/404");
} catch (e) {
  console.log("error:", e.message, e.status);
}
```

Output:

```
[{"id":1,"name":"niru"},{"id":2,"name":"abhi"}]
null
error: HTTP 404 404
```

`204 No Content` mein body nahi hoti, isliye `res.json()` chalane se error aata. Wo case alag se sambhala.

#### Example 5 (Hard): Timeout aur cancel: AbortController

Slow request ko band karne ke liye `signal` dete hain. `AbortSignal.timeout(ms)` time ke baad khud abort kar deta hai. Manual cancel ke liye `AbortController`.

```jsx
const slow = "https://api.example.com/api/slow";   // ye 500ms leta hai

try {
  await fetch(slow, { signal: AbortSignal.timeout(100) });
} catch (e) {
  console.log("timeout:", e.name);
}

const controller = new AbortController();
const promise = fetch(slow, { signal: controller.signal });
controller.abort();
try {
  await promise;
} catch (e) {
  console.log("cancel:", e.name);
}
```

Output:

```
timeout: TimeoutError
cancel: AbortError
```

React mein component unmount hone par purani request cancel karne ke liye yahi pattern use hota hai.

#### Example 6 (Hard): Response body sirf ek baar padh sakte ho

Body ek stream hai. Ek baar `json()` ya `text()` chalane ke baad wo consume ho jaati hai. Do baar padhna ho to `res.clone()` pehle hi kar lo.

```jsx
const res = await fetch("https://api.example.com/api/users");
const copy = res.clone();

console.log(res.bodyUsed);
await res.json();
console.log(res.bodyUsed);

try {
  await res.json();
} catch (e) {
  console.log("dobara padha:", e.name);
}

console.log("clone se:", (await copy.json()).length, "users");
```

Output:

```
false
true
dobara padha: TypeError
clone se: 2 users
```

#### Example 7 (Hard): Parallel requests, kuch fail ho sakte hain

Kai requests ek saath bhejni hon aur kuch ke fail hone par bhi baaki ka result chahiye ho, to `Promise.allSettled` ke saath `res.ok` check karo.

```jsx
const urls = [
  "https://api.example.com/api/users",
  "https://api.example.com/api/status/500",
  "https://api.example.com/api/status/200",
];

const results = await Promise.allSettled(
  urls.map(async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json();
  })
);

results.forEach((r, i) => {
  console.log(i, r.status, r.status === "fulfilled" ? JSON.stringify(r.value) : r.reason.message);
});
```

Output:

```
0 fulfilled [{"id":1,"name":"niru"},{"id":2,"name":"abhi"}]
1 rejected HTTP 500
2 fulfilled {"status":200}
```

### Definition

**`fetch()` is the promise-based browser API for HTTP requests. It resolves with a `Response` object as soon as the response headers arrive, and rejects only on network-level failures, so HTTP error statuses such as 404 or 500 must be detected by checking `res.ok` or `res.status`. The body is read separately with methods like `res.json()`.**

### Points to Remember

- `fetch` sirf **network failure** par reject hota hai. 404/500 par nahi.
- Hamesha `res.ok` check karo (ya `request()` jaisa helper banao).
- Body padhna alag promise hai (`await res.json()`).
- Body **ek hi baar** padh sakte ho. Do baar chahiye to `res.clone()`.
- `204 No Content` par `res.json()` mat chalao.
- JSON bhejne ke liye `Content-Type` header aur `JSON.stringify` khud karo.
- `fetch` mein timeout default nahi hota. `AbortSignal.timeout(ms)` ya `AbortController` use karo.
- Cross-origin request mein cookies tabhi jaati hain jab `credentials: "include"` ho.
- Browser mein network error ka message `Failed to fetch` hota hai, wajah (CORS ya server down) JS ko nahi dikhti. Console mein dekhna padta hai.
- Independent requests ke liye `Promise.all` / `Promise.allSettled`.

---

## 6. Same-Origin Policy aur CORS

### Explanation (Hinglish)

**Origin** = scheme + host + port. Teeno same hon tabhi do URLs same-origin hain.

| URL | `https://app.example.com` se same? | Wajah |
| --- | --- | --- |
| `https://app.example.com/other` | Haan | Sirf path alag |
| `http://app.example.com` | Nahi | Scheme alag |
| `https://api.example.com` | Nahi | Host alag |
| `https://app.example.com:8080` | Nahi | Port alag |

**Same-Origin Policy (SOP)** browser ka security rule hai: ek origin ka JS doosre origin ka **response padh nahi sakta** (by default). Kyun? Maan lo tum bank.com par logged in ho aur ek dusri site evil.com kholte ho. Agar SOP na ho, to evil.com ka JS bank.com ko request bhejke tumhara account data padh leta (kyunki browser tumhari cookies bhej deta).

Real-life example: society ka guard. Tumhare flat mein sirf tumhare block ke log (same origin) aaram se aa sakte hain. Doosre block ka koi aadmi tumhari cheezein dekhna chahe, to guard rok dega, jab tak tum guard ko permission slip (CORS header) na do.

**CORS** (Cross-Origin Resource Sharing) wo tareeka hai jisse **server** browser ko batata hai: "is doosre origin ko mera response padhne do". Yani CORS SOP ko **dheela** karta hai, sakht nahi.

CORS headers:

| Header | Kaun bhejta hai | Matlab |
| --- | --- | --- |
| `Origin` | Browser (request mein) | Request kis origin se aayi |
| `Access-Control-Allow-Origin` | Server | Kaun sa origin allowed (ya `*`) |
| `Access-Control-Allow-Methods` | Server (preflight) | Kaun se methods allowed |
| `Access-Control-Allow-Headers` | Server (preflight) | Kaun se request headers allowed |
| `Access-Control-Allow-Credentials` | Server | Cookies ke saath request allowed |
| `Access-Control-Max-Age` | Server (preflight) | Preflight jawab kitni der yaad rakhna hai |
| `Access-Control-Expose-Headers` | Server | JS ko kaun se response headers dikhane hain |

### How to use (Syntax)

Frontend mein kuch alag likhna nahi padta, bas normal `fetch`. CORS ka kaam **server** ka hai:

```jsx
// Server (Express) par, 'cors' package ke saath (snippet)
import cors from "cors";

app.use(cors({
  origin: ["https://app.example.com"],  // sirf bharose ke origins
  credentials: true,                     // cookies ke liye
}));
```

### When to use

- Tumhara frontend (`app.example.com`) aur API (`api.example.com`) alag origin par hain.
- Public API jo kisi bhi website se call ho sakti hai ().

### When NOT to use

- Same-origin deployment (frontend aur API ek hi origin par, ya reverse proxy ke peeche): CORS ki zaroorat hi nahi.
- Private ya credentialed API par  mat lagao.
- Frontend code mein CORS "fix" nahi hota. `mode: "no-cors"` sirf response chhupa deta hai (example 4).
- Development mein CORS error se bachne ke liye bundler ka **proxy** (Vite `server.proxy`) use karo.

### Execution flow

```jsx
// Page: https://app.example.com
const res = await fetch("https://api.example.com/api/users");
```

1. JS cross-origin request bhejta hai. Browser request mein `Origin: https://app.example.com` header laga deta hai.
2. Request **server tak pahunchti hai** aur server ise process karta hai.
3. Server response mein `Access-Control-Allow-Origin` bhejta hai.
4. Browser check karta hai: header mein ya to  hai, ya hamare origin ka naam hai?
5. **Haan:** response JS ko mil jaata hai. **Nahi:** browser response chhupa leta hai, `fetch` `TypeError: Failed to fetch` ke saath reject hota hai, aur console mein CORS error dikhta hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): Origin kya hota hai: same-origin check

**Origin = scheme (http/https) + host (domain) + port.** Teeno same hon tabhi same-origin. Path alag ho to koi farak nahi padta.

```jsx
const sameOrigin = (a, b) => new URL(a).origin === new URL(b).origin;

const base = "https://shop.example.com/home";

console.log(sameOrigin(base, "https://shop.example.com/profile?id=1"));
console.log(sameOrigin(base, "http://shop.example.com/home"));
console.log(sameOrigin(base, "https://blog.example.com/home"));
console.log(sameOrigin(base, "https://shop.example.com:8080/home"));
console.log(sameOrigin(base, "https://shop.example.com:443/home"));
console.log(new URL(base).origin);
```

Output:

```
true
false
false
false
true
https://shop.example.com
```

Path/query badalne se kuch nahi badla (`true`). Scheme badla (`false`), subdomain badla (`false`), port badla (`false`). `:443` https ka default port hai, isliye wahi origin raha (`true`).

#### Example 2 (Easy): CORS allowed: server ne permission di

Jab page `app.example.com` par ho aur wo `api.example.com` ko call kare, to ye cross-origin hai. Server response mein `Access-Control-Allow-Origin` header bheje to browser JS ko response padhne deta hai.

```jsx
const res = await fetch("https://api.example.com/api/users");

console.log(res.status, res.type);
console.log(res.headers.get("access-control-allow-origin"));
console.log(location.origin);
console.log((await res.json()).length);
```

Output:

```
200 cors
null
https://app.example.com
2
```

`res.type` `cors` hai, yaani ye cross-origin response hai jo permission ke saath mila. Server ne `Access-Control-Allow-Origin: *` bheja tha (koi bhi origin allowed). Is header ko **browser khud check karta hai**; JS ko wo dikhta nahi (`null`), kyunki wo JS ke liye "safe" header nahi hai.

#### Example 3 (Medium): CORS blocked: request gayi, response nahi mila

Server ne CORS header nahi bheja. Browser response JS ko nahi deta aur `fetch` reject ho jaata hai. **Lekin request server tak pahunch chuki hoti hai**, ye bahut important baat hai.

```jsx
try {
  const res = await fetch("https://api.example.com/api/nocors");
  console.log("mila", await res.json());
} catch (e) {
  console.log("blocked:", e.name, "->", e.message);
}

const hits = await (await fetch("https://api.example.com/api/hits")).json();
console.log("server ne request process ki:", hits.nocors, "baar");
```

Output:

```
blocked: TypeError -> Failed to fetch
server ne request process ki: 1 baar
```

CORS server ko **protect nahi karta**, ye browser ka rule hai jo user ke data ko dusri site se bachata hai. Server par request chal chuki thi (state change bhi ho sakta tha). Console mein browser ek CORS error bhi dikhata hai, par JS ko sirf `Failed to fetch` milta hai.

#### Example 4 (Medium): mode: "no-cors" aur opaque response

`no-cors` mode mein request bhej sakte ho, par response **opaque** hota hai: status `0`, body khaali, headers kuch nahi. JS se kuch padh nahi sakte. Ye CORS error ka hal nahi hai.

```jsx
const res = await fetch("https://api.example.com/api/nocors", { mode: "no-cors" });

console.log(res.type, res.status, res.ok);

try {
  await res.json();
} catch (e) {
  console.log("body padhne par:", e.name);
}
```

Output:

```
opaque 0 false
body padhne par: SyntaxError
```

Images/scripts load karne jaise kaamon mein ye mode dikhta hai. Data lene ke liye server par CORS header lagwana hi sahi tareeka hai.

#### Example 5 (Medium): Sab response headers JS ko nahi dikhte

CORS request mein JS ko sirf kuch "safe" headers (jaise `Content-Type`) dikhte hain. Custom headers dikhane ke liye server ko `Access-Control-Expose-Headers` bhejna padta hai.

```jsx
const a = await fetch("https://api.example.com/api/users");
console.log("expose ke bina:", a.headers.get("x-total"), "|", a.headers.get("content-type"));

const b = await fetch("https://api.example.com/api/expose");
console.log("expose ke saath:", b.headers.get("x-total"));
```

Output:

```
expose ke bina: null | application/json
expose ke saath: 2
```

Dono responses mein `X-Total: 2` bheja gaya tha. Pehle mein `Expose-Headers` nahi tha, isliye `null` mila.

#### Example 6 (Hard): CORS sirf browser ka rule hai (Node par nahi)

Server-to-server calls, Postman, curl, mobile apps: inpar CORS lagta hi nahi. Wahi `nocors` endpoint jo browser mein block hua tha, Node mein seedha chal jaata hai.

```jsx
const res = await fetch("https://api.example.com/api/nocors");

console.log(res.status);
console.log(res.headers.get("access-control-allow-origin"));
console.log(await res.json());
```

Output:

```
200
null
{ secret: 'data' }
```

Isliye "CORS error aa raha hai" ka fix frontend code mein nahi, **server ke response headers** mein hota hai (ya dev mein proxy lagao).

#### Example 7 (Hard): Server ke liye allowlist pattern (Vary: Origin)

Production mein `*` ki jagah sirf bharose ke origins ko allow karte hain. Server request ka `Origin` header dekhta hai aur agar allowed ho to wahi origin wapas bhejta hai. `Vary: Origin` batata hai ki response origin ke hisaab se badalta hai (caches ke liye zaroori).

```jsx
const allowed = new Set(["https://app.example.com", "https://admin.example.com"]);

function corsHeaders(origin) {
  if (!allowed.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Vary": "Origin",
  };
}

console.log(corsHeaders("https://app.example.com"));
console.log(corsHeaders("https://evil.example.net"));
```

Output:

```
{
  'Access-Control-Allow-Origin': 'https://app.example.com',
  Vary: 'Origin'
}
{}
```

Allowed origin ko header mila. Anjaan origin ko kuch nahi mila, to browser use block kar dega.

### Definition

**The Same-Origin Policy is a browser security rule that prevents a page from reading responses from a different origin (scheme + host + port). CORS is a mechanism by which a server, using `Access-Control-*` response headers, tells the browser which other origins are allowed to read its responses.**

### Points to Remember

- Origin = scheme + host + port. Path/query se origin nahi badalta.
- SOP **response padhne** ko rokta hai. Request bhejna aksar nahi rokta (server tak request jaati hai).
- CORS **browser ka rule** hai. Postman, curl, Node, mobile apps par lagta hi nahi.
- CORS server ko protect nahi karta. API security ke liye authentication/authorization chahiye.
- Fix hamesha **server ke response headers** mein hota hai (ya dev mein proxy).
- `Access-Control-Allow-Origin` mein sirf **ek** origin ya  hota hai. Kai origins ke liye server request ka `Origin` check karke wahi wapas bhejta hai, aur `Vary: Origin` lagata hai.
- `mode: "no-cors"` se opaque response milta hai (status `0`, body khaali). Ye CORS ka solution nahi.
- JS ko custom response headers tabhi dikhte hain jab server `Access-Control-Expose-Headers` bheje.
- JS ko `Access-Control-Allow-Origin` header khud nahi dikhta. Browser use andar check karta hai.
- Console mein asli CORS error dikhta hai, JS ko sirf `Failed to fetch`.

---

## 7. Preflight aur Credentialed Requests

### Explanation (Hinglish)

Har cross-origin request ek jaisi nahi hoti. Jo requests **kam risky** hain (jaise purane HTML form bhej sakte the), unhe browser seedha bhej deta hai. Jo requests **zyada risky** hain, unke liye browser pehle ek **permission check request** bhejta hai, jise **preflight** kehte hain. Ye `OPTIONS` method se hota hai aur browser khud bhejta hai, tumhe code mein kuch nahi likhna.

Real-life example: bhaari saaman courier se bhejne se pehle courier office ko phone karke poochna: "kya aap ye saaman, is raste se, is condition mein accept karoge?". "Haan" mile tabhi saaman bhejte ho.

**Simple request (preflight nahi) tab hoti hai jab:**

- Method `GET`, `HEAD` ya `POST` ho, **aur**
- Sirf safe headers hon (`Accept`, `Accept-Language`, `Content-Language`, `Content-Type`), **aur**
- `Content-Type` sirf `text/plain`, `application/x-www-form-urlencoded` ya `multipart/form-data` ho.

**Preflight tab aata hai jab koi ek bhi cheez isse alag ho:**

- Method `PUT`, `PATCH`, `DELETE` ho.
- Custom header ho (`Authorization`, `X-Token`).
- `Content-Type: application/json` ho.

**Credentials** = cookies, HTTP auth, client certificates. Cross-origin request mein browser inhe **by default nahi bhejta**.

| `credentials` option | Matlab |
| --- | --- |
| `"omit"` | Kabhi nahi bhejna |
| `"same-origin"` (default) | Sirf same-origin requests mein bhejna |
| `"include"` | Cross-origin mein bhi bhejna |

### How to use (Syntax)

**Client:**

```jsx
await fetch("https://api.example.com/api/me", {
  credentials: "include",      // cookies bhejo
  headers: { "X-Token": "abc" } // custom header: preflight aayega
});
```

**Server ko ye karna padta hai:**

```
# Preflight (OPTIONS) ka jawab: 204 ke saath
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET, POST, PUT
Access-Control-Allow-Headers: Content-Type, X-Token
Access-Control-Max-Age: 600

# Credentialed request ke liye (asli response mein)
Access-Control-Allow-Origin: https://app.example.com   <- exact origin, '*' nahi
Access-Control-Allow-Credentials: true
```

### When to use

- JSON APIs, `Authorization` header, `PUT`/`DELETE` calls: preflight aayega, server ko handle karna hoga.
- Login cookie ke saath cross-origin API: `credentials: "include"` aur server par exact origin + `Allow-Credentials`.

### When NOT to use

- Preflight bachane ke liye JSON ko `text/plain` mein bhejna jaisi tricks mat lagao. Server CORS sahi configure karo.
- Credentialed API mein wildcard  mat lagao, wo chalega hi nahi.

### Execution flow

**Preflighted request (JSON POST):**

1. JS `fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, ... })` chalata hai.
2. Browser dekhta hai ki ye "simple" nahi hai. Wo pehle `OPTIONS` request bhejta hai, jisme `Origin`, `Access-Control-Request-Method`, `Access-Control-Request-Headers` hote hain.
3. Server `204` ke saath `Access-Control-Allow-*` headers deta hai.
4. Browser check karta hai ki uska method, headers aur origin allowed hain.
5. **Allowed:** asli `POST` bheja jaata hai (aur preflight jawab `Max-Age` tak yaad rakha jaata hai). **Not allowed:** asli request **bheji hi nahi jaati**, `fetch` reject hota hai.

**Credentialed request:**

1. `fetch(url, { credentials: "include" })` chalta hai.
2. Browser cookie bhej deta hai.
3. Response aane par browser dekhta hai: `Allow-Credentials: true` hai aur `Allow-Origin` exact origin hai ( nahi)? Haan to JS ko response milta hai, nahi to block.

### Examples (Easy to Hard)

**Note:** Neeche cookie wale examples mein dono "sites" asal mein `localhost` ke alag ports hain, jo browser ke liye **same-site** hain. Isliye `SameSite=Lax` cookie bhi chali gayi. Asli alag-alag domains (jaise `app.example.com` aur `api.other.com`) par cookie bhejne ke liye `SameSite=None; Secure` chahiye, aur kai browsers third-party cookies block bhi karte hain.

#### Example 1 (Easy): Simple request: preflight nahi

Kuch requests "simple" hoti hain (GET/HEAD/POST, aur `Content-Type` sirf `text/plain`, form-urlencoded ya multipart, koi custom header nahi). Inke liye browser seedha request bhejta hai, pehle poochta nahi. Server ka log dekhte hain ki kaun si requests aayi.

```jsx
const log = async () => (await (await fetch("https://api.example.com/api/log")).json());

await fetch("https://api.example.com/api/preflight", {
  method: "POST",
  headers: { "Content-Type": "text/plain" },
  body: "hello",
});

console.log(await log());
```

Output:

```
["POST /api/preflight"]
```

Sirf ek `POST` aayi. Koi `OPTIONS` nahi.

#### Example 2 (Medium): JSON body bhejo to preflight aata hai

`Content-Type: application/json` "simple" nahi hai. Isliye browser pehle ek **`OPTIONS` request (preflight)** bhejta hai: "kya main ye request bhej sakta hoon?". Server `204` ke saath permission headers deta hai, tabhi asli request jaati hai.

```jsx
const log = async () => (await (await fetch("https://api.example.com/api/log")).json());

await fetch("https://api.example.com/api/preflight", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "niru" }),
});

console.log(await log());
```

Output:

```
["OPTIONS /api/preflight","POST /api/preflight"]
```

Pehle `OPTIONS`, phir `POST`. Is endpoint ne preflight ke jawab mein ye headers diye: `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods: GET, POST, PUT`, `Access-Control-Allow-Headers: Content-Type, X-Token`, `Access-Control-Max-Age: 600`.

#### Example 3 (Medium): Preflight ki raw OPTIONS request

Browser preflight mein ye teen headers bhejta hai: `Origin`, `Access-Control-Request-Method` (asli request ka method) aur `Access-Control-Request-Headers` (asli request ke custom headers). Yahi request hum `curl` se haath se bhej kar dekhte hain.

```bash
curl -si -X OPTIONS https://api.example.com/api/preflight \
  -H "Origin: https://app.example.com" \
  -H "Access-Control-Request-Method: PUT" \
  -H "Access-Control-Request-Headers: x-token"
```

Output:

```
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET, POST, PUT
Access-Control-Allow-Headers: Content-Type, X-Token
Access-Control-Max-Age: 600
```

Server ne `204` diya (body nahi) aur bataya: kaun sa origin, method aur headers allowed hain, aur is jawab ko `Max-Age` (600 seconds) tak yaad rakhna hai. Browser ye check karta hai ki uski asli request in sab mein aati hai ya nahi.

#### Example 4 (Medium): Preflight kab aata hai aur Max-Age ka kaam

Preflight in cases mein aata hai: `PUT`/`DELETE`/`PATCH` method, custom header (jaise `X-Token`, `Authorization`), ya JSON jaisa Content-Type. `Access-Control-Max-Age` tak browser preflight ka jawab yaad rakhta hai, to wahi request dobara bhejne par `OPTIONS` nahi jaata.

```jsx
const log = async () => (await (await fetch("https://api.example.com/api/log")).json());

const call = () =>
  fetch("https://api.example.com/api/preflight", {
    method: "PUT",
    headers: { "X-Token": "abc" },
    body: "data",
  });

await call();
await call();

console.log(await log());
```

Output:

```
["OPTIONS /api/preflight","PUT /api/preflight","PUT /api/preflight"]
```

Do `PUT` bheje par `OPTIONS` sirf **ek** baar gaya (Max-Age ki wajah se).

#### Example 5 (Medium): Credentialed request: cookies cross-origin bhejna

Cross-origin request mein browser **by default cookies nahi bhejta**. Bhejne ke liye client par `credentials: "include"` chahiye. Neeche pehle login kiya (server ne cookies set kin), phir `/me` ko do tareeke se call kiya.

```jsx
await fetch("https://api.example.com/api/login", { credentials: "include" });

const withCreds = await fetch("https://api.example.com/api/me", { credentials: "include" });
console.log("include:", (await withCreds.json()).cookie);

const without = await fetch("https://api.example.com/api/me");
console.log("default:", (await without.json()).cookie);
```

Output:

```
include: sid=abc123; theme=dark
default: null
```

Server ne `sid` aur `theme` do cookies set kin. `include` ke saath dono gayin, default mein koi nahi gayi. Is endpoint ne `Access-Control-Allow-Origin: https://app.example.com` aur `Access-Control-Allow-Credentials: true` bheja, jo credentialed requests ke liye zaroori hain.

#### Example 6 (Hard): Preflight fail ho to asli request jaati hi nahi

Is endpoint ke preflight jawab mein `Access-Control-Allow-Headers` mein sirf `Content-Type` hai, `X-Token` nahi. Isliye browser asli request bhejta hi nahi.

```jsx
const log = async () => (await (await fetch("https://api.example.com/api/log")).json());

try {
  await fetch("https://api.example.com/api/strict", {
    method: "POST",
    headers: { "X-Token": "abc" },
    body: "data",
  });
  console.log("request poori hui");
} catch (e) {
  console.log("blocked:", e.name, e.message);
}

console.log(await log());
```

Output:

```
blocked: TypeError Failed to fetch
["OPTIONS /api/strict"]
```

Log mein sirf `OPTIONS` hai, `POST` nahi. Simple blocked request (pichhla topic) aur preflight-blocked request mein yahi fark hai: yahan server ka asli kaam hua hi nahi.

#### Example 7 (Hard): Credentials ke saath wildcard * nahi chalta

Credentialed request mein server `Access-Control-Allow-Origin: *` nahi bhej sakta, **exact origin** dena padta hai (aur `Allow-Credentials: true`). Warna browser block kar deta hai.

```jsx
try {
  await fetch("https://api.example.com/api/wildcard-cred", { credentials: "include" });
  console.log("chal gaya");
} catch (e) {
  console.log("blocked:", e.name);
}

// credentials ke bina wahi endpoint chal jaata hai
const res = await fetch("https://api.example.com/api/wildcard-cred");
console.log("bina credentials:", res.status);
```

Output:

```
blocked: TypeError
bina credentials: 200
```

Isliye credentialed API ke liye server ko allowlist (pichhle topic wala pattern) lagana padta hai.

### Definition

**A preflight request is an automatic `OPTIONS` request that the browser sends before a cross-origin request that is not "simple" (for example one with a JSON content type, a custom header, or a method like PUT or DELETE) to ask the server whether the actual request is allowed. A credentialed request is a cross-origin request that includes cookies or other credentials, and it requires the server to respond with an exact allowed origin and `Access-Control-Allow-Credentials: true`.**

### Points to Remember

- Preflight browser **khud** bhejta hai, code mein nahi likhte. Server par `OPTIONS` handle hona zaroori hai.
- JSON `Content-Type`, custom header, ya `PUT`/`PATCH`/`DELETE` preflight trigger karte hain.
- Preflight fail ho to asli request server tak jaati hi nahi.
- `Access-Control-Max-Age` tak browser preflight jawab cache karta hai, isliye har baar `OPTIONS` nahi jaata.
- Preflight ka jawab 2xx hona chahiye aur required `Allow-*` headers hone chahiye.
- Cross-origin cookies ke liye client par `credentials: "include"` zaroori hai.
- Credentialed request mein server `Access-Control-Allow-Origin: *` nahi de sakta. Exact origin + `Access-Control-Allow-Credentials: true`.
- Alag-alag sites ke beech cookie bhejne ke liye cookie par `SameSite=None; Secure` chahiye.
- Network tab mein `OPTIONS` request alag se dikhti hai.

---

## 8. Authentication aur Browser Storage Security

### Explanation (Hinglish)

- **Authentication** = "tum kaun ho?" (login).
- **Authorization** = "tum kya kar sakte ho?" (permissions).

HTTP stateless hai, to login ke baad server ko har request par pehchanna padta hai ki ye wahi user hai. Iske do common tareeke:

|  | Session cookie | Token (JWT) |
| --- | --- | --- |
| Kya hota hai | Server session yaad rakhta hai, browser ko sirf **session id** (cookie) milti hai | Server **signed token** deta hai, jisme user ki info hoti hai |
| Server par state | Haan (session store) | Nahi (token khud proof hai) |
| Kaise bhejte hain | Cookie automatic | Aam taur par `Authorization: Bearer <token>` header |
| Logout / revoke | Aasan (session delete) | Mushkil (token expire hone tak valid), isliye short expiry |

**Token / cookie kahan rakhein? (browser)**

| Jagah | XSS se chori? | CSRF risk? | Reload par rehta hai? |
| --- | --- | --- | --- |
| `HttpOnly` cookie | **Nahi** (JS padh nahi sakti) | **Haan** (cookie auto jaati hai) | Haan |
| `localStorage` | **Haan** (koi bhi script padh sakti hai) | Nahi | Haan |
| `sessionStorage` | **Haan** | Nahi | Tab ke andar |
| JS memory (variable) | Mushkil (par script ussi page par chal rahi ho to use kar sakti hai) | Nahi | **Nahi** |

**Do bade khatre:**

- **XSS (Cross-Site Scripting):** attacker ka script tumhari page par chal jaata hai (galat `innerHTML`, kharab third-party script ya npm package ke raste). Wo `localStorage` padh sakta hai, page ke naam par requests bhej sakta hai.
- **CSRF (Cross-Site Request Forgery):** attacker ki site tumhare browser se tumhari API ko request bhejwati hai, aur browser **cookie khud laga deta hai**. Bachav: `SameSite` cookie (`Lax`/`Strict`), CSRF token, `Origin` header check.

**Bachav ke upay (checklist):**

| Upay | Kisse bachata hai |
| --- | --- |
| `textContent` / framework ka auto-escape, `innerHTML` se bacho | XSS |
| Content Security Policy (CSP) | XSS |
| Cookie par `HttpOnly` | Cookie chori (XSS) |
| Cookie par `Secure` | Cookie ka HTTP par jaana |
| Cookie par `SameSite=Lax/Strict` | CSRF |
| HTTPS har jagah | Raste mein padhna/badalna |
| Short-lived access token + `HttpOnly` refresh cookie | Token chori ka nuksan |
| Server par har request validate karna | Client par bharosa |

### How to use (Syntax)

```jsx
// Session cookie (server set karta hai, JS ko kuch nahi karna):
// Set-Cookie: sid=abc123; HttpOnly; Secure; SameSite=Lax; Path=/
await fetch("/api/me", { credentials: "include" });

// Bearer token header
await fetch("/api/me", { headers: { Authorization: "Bearer " + accessToken } });
```

### When to use

- **HttpOnly cookie + SameSite:** same-site web apps jahan server rendered ya simple session chahiye.
- **Bearer token (memory) + refresh cookie:** SPA jo alag API domain use karta hai, ya mobile/web dono ke liye ek API.

### When NOT to use

- Lambi chalne wala token `localStorage` mein (XSS se seedha chori).
- JWT payload mein secret/password (payload sirf encoded hota hai, encrypted nahi).
- Sirf frontend par "admin" check. Hamesha server par authorization check.
- CORS ko security samajhna. CORS sirf browser mein padhne ko rokta hai, server ko attack se nahi bachata.

### Execution flow

**Login flow (access token + refresh cookie):**

1. User email-password bhejta hai (HTTPS par).
2. Server verify karke do cheezein deta hai: chhota-chala **access token** (response body mein) aur lamba **refresh token** (`HttpOnly; Secure; SameSite` cookie mein).
3. JS access token sirf **memory** (variable) mein rakhta hai.
4. Har API call par `Authorization: Bearer <access token>` header jaata hai.
5. Access token expire hone par JS `credentials: "include"` ke saath refresh endpoint bulata hai. Browser refresh cookie khud bhejta hai, server naya access token deta hai.
6. Page reload par memory khali. Wahi refresh endpoint se naya token mil jaata hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): Set-Cookie ke security flags (raw)

Server cookie `Set-Cookie` header se set karta hai. Flags (`HttpOnly`, `SameSite`, `Secure`, `Path`) cookie ki security decide karte hain.

```bash
curl -si https://api.example.com/api/login | grep -i "^set-cookie"
```

Output:

```
Set-Cookie: sid=abc123; HttpOnly; SameSite=Lax; Path=/
Set-Cookie: theme=dark; Path=/
```

Pehli cookie `sid` (session id) `HttpOnly` aur `SameSite=Lax` hai. Doosri `theme` normal cookie hai. Production mein session cookie par `Secure` bhi hona chahiye (sirf HTTPS par jaaye). Ye local demo HTTP par hai, isliye yahan nahi lagaya.

#### Example 2 (Easy): HttpOnly cookie JS ko dikhti nahi, par server ko jaati hai

`HttpOnly` cookie `document.cookie` se padhi nahi ja sakti. Isliye agar kisi hacker ka script (XSS) tumhari page par chal bhi jaaye, to wo session cookie chura nahi sakta. Browser use request ke saath phir bhi bhejta rehta hai.

```jsx
await fetch("https://api.example.com/api/login", { credentials: "include" });

console.log("JS ko dikhta hai:", document.cookie);

const res = await fetch("https://api.example.com/api/me", { credentials: "include" });
console.log("server ko gaya:", (await res.json()).cookie);
```

Output:

```
JS ko dikhta hai: theme=dark
server ko gaya: sid=abc123; theme=dark
```

`sid` JS ko nahi dikhi, par server ko gayi.

#### Example 3 (Medium): localStorage mein token: koi bhi script padh sakti hai

`localStorage` aur `sessionStorage` JS se padhe jaate hain. Agar tumhare page par ek bhi malicious ya compromised script chal gayi (XSS, kharab npm package, third-party script), to wo token chura sakti hai.

```jsx
await fetch("https://api.example.com/api/login", { credentials: "include" });
localStorage.setItem("token", "jwt-secret-123");

// maan lo ye code kisi injected script ka hai
const stolenFromStorage = localStorage.getItem("token");
const stolenFromCookie = document.cookie;

console.log("localStorage se churaya:", stolenFromStorage);
console.log("cookie se churaya:", stolenFromCookie);
```

Output:

```
localStorage se churaya: jwt-secret-123
cookie se churaya: theme=dark
```

Token `localStorage` se mil gaya, par `HttpOnly` `sid` nahi mili (sirf `theme` dikhi). Isliye sensitive session ya refresh token ke liye `HttpOnly` cookie behtar maani jaati hai.

#### Example 4 (Medium): XSS: innerHTML vs textContent

User ka diya hua text `innerHTML` se page mein daaloge to uske andar ka HTML/JS chal sakta hai. `textContent` use karo, wo text ko sirf text maanta hai.

```jsx
const input = '<img src="x" onerror="window.hacked = true">';

const safe = document.createElement("div");
safe.textContent = input;
document.body.append(safe);
await new Promise((r) => setTimeout(r, 100));
console.log("textContent ke baad hacked:", window.hacked);
console.log(safe.innerHTML);

const unsafe = document.createElement("div");
unsafe.innerHTML = input;
document.body.append(unsafe);
await new Promise((r) => setTimeout(r, 100));
console.log("innerHTML ke baad hacked:", window.hacked);
```

Output:

```
textContent ke baad hacked: undefined
&lt;img src="x" onerror="window.hacked = true"&gt;
innerHTML ke baad hacked: true
```

`textContent` ne tag ko escaped text bana diya (`&lt;img ...&gt;`). `innerHTML` ne asli `<img>` bana diya, jiska `onerror` chal gaya. React `{value}` automatically escape karta hai; `dangerouslySetInnerHTML` aur `innerHTML` mein khud dhyan rakho.

#### Example 5 (Medium): JWT ka payload encrypted nahi hota

JWT teen hisson ka hota hai: `header.payload.signature`. Header aur payload sirf base64url mein **encode** hote hain, encrypt nahi. Koi bhi unhe padh sakta hai. Signature sirf ye batata hai ki token badla gaya ya nahi.

```jsx
const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");

const header = b64({ alg: "HS256", typ: "JWT" });
const payload = b64({ sub: "1", name: "niru", role: "admin" });
const token = header + "." + payload + ".fake-signature";

console.log(token.split(".").length, "hisse");

// payload padhne ke liye kisi key ki zaroorat nahi
const decoded = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
console.log(decoded);
```

Output:

```
3 hisse
{ sub: '1', name: 'niru', role: 'admin' }
```

Isliye JWT ke payload mein password ya secret mat rakho. Aur `role: admin` jaisi cheez par server tabhi bharosa kare jab usne **signature verify** kiya ho, client ke bheje token ko seedha sach na maane.

#### Example 6 (Hard): Token ko memory mein rakhna aur Authorization header bhejna

Ek common safe pattern: short-lived access token **JS ki memory mein** (variable) rakho, aur har request mein `Authorization: Bearer` header se bhejo. Lambi chalne wala refresh token `HttpOnly` cookie mein rahe. Header manually lagta hai, isliye ye cookie ki tarah apne aap kisi doosri site se nahi jaata (CSRF se bachav).

```jsx
// module ke andar private variable, window ya localStorage mein nahi
const auth = (() => {
  let accessToken = null;
  return {
    set: (t) => (accessToken = t),
    fetch: (url, options = {}) =>
      fetch(url, {
        ...options,
        headers: { ...options.headers, ...(accessToken && { Authorization: "Bearer " + accessToken }) },
      }),
  };
})();

const before = await (await auth.fetch("https://api.example.com/api/echo")).json();
console.log("login se pehle:", before.authorization);

auth.set("short-lived-token");
const after = await (await auth.fetch("https://api.example.com/api/echo")).json();
console.log("login ke baad:", after.authorization);

console.log("localStorage:", localStorage.length, "| cookie bheji gayi:", after.cookie);
```

Output:

```
login se pehle: null
login ke baad: Bearer short-lived-token
localStorage: 0 | cookie bheji gayi: null
```

Token variable mein hai, storage mein nahi, aur cookie bhi nahi gayi. Page reload par memory khali ho jaati hai, tab `HttpOnly` refresh cookie se naya access token mangwate hain.

### Definition

**Browser authentication security is about proving who the user is on stateless HTTP and protecting that proof. Credentials should be stored where injected scripts cannot read them (an `HttpOnly` cookie or short-lived in-memory token), cookies should carry `Secure` and `SameSite` flags, and output must be escaped so that attacker-supplied scripts (XSS) cannot run.**

### Points to Remember

- Authentication = kaun ho. Authorization = kya kar sakte ho.
- `HttpOnly` cookie JS ko dikhti nahi, isliye XSS se chori nahi hoti. Par cookie automatic jaati hai, to CSRF ka dhyan: `SameSite` lagao.
- `localStorage` / `sessionStorage` mein rakha token koi bhi script padh sakti hai.
- Cookie flags: `HttpOnly` (JS se chhupao), `Secure` (sirf HTTPS), `SameSite` (cross-site par rokna).
- Access token chhota-chala rakho, refresh token `HttpOnly` cookie mein.
- JWT ka payload encrypted nahi hota. Signature sirf tampering batata hai.
- `innerHTML` mein user input mat daalo. `textContent` ya framework ka auto-escape use karo.
- CORS authentication nahi hai. Server par har request ko verify karo.
- Production mein hamesha HTTPS.
- Third-party scripts aur npm packages bhi tumhare page par chalte hain, to unpar bharosa sochkar karo.

---

## 9. HTTP Caching: Cache-Control, ETag, Last-Modified

### Explanation (Hinglish)

**Caching** ka matlab hai purani response ko dobara use karna, taaki network par baar baar na jaana pade. Isse page tez khulta hai aur data bachta hai.

Real-life example: fridge. Subah ka dahi fridge mein rakha hai (cache). Jab tak "expiry date" nahi aayi (**fresh**), tum bina dukaan gaye use karte ho. Expiry ke baad (**stale**), dukaan se poochte ho: "mera wala dahi abhi bhi theek hai ya naya aaya hai?". Theek hai to wahi use karte ho (`304`), nahi to naya laate ho (`200`).

Do idea hain:

- **Freshness:** response kitni der tak bina poochhe use ho sakti hai (`Cache-Control: max-age`).
- **Validation:** stale hone par server se poochna ki "meri copy abhi bhi sahi hai?" (`ETag` / `Last-Modified`).

**`Cache-Control` ki zaroori directives:**

| Directive | Matlab |
| --- | --- |
| `max-age=N` | N seconds tak response fresh hai, server se poochne ki zaroorat nahi |
| `no-cache` | Store kar sakte ho, par **har baar server se revalidate** karna padega. (Naam bhramak hai: iska matlab "cache mat karo" **nahi** hai) |
| `no-store` | Kabhi store mat karo (sensitive data) |
| `public` / `private` | Shared caches (CDN) mein bhi store ho sakta hai / sirf user ke browser mein |
| `immutable` | Fresh rehte waqt kabhi change nahi hoga, revalidate mat karo |
| `s-maxage=N` | Sirf shared caches (CDN) ke liye max-age |
| `stale-while-revalidate=N` | Stale copy turant dikha do aur peeche background mein naya le aao |

**Validators (stale hone par poochne ke liye):**

| Response header | Browser ki agli request mein | Server ka jawab |
| --- | --- | --- |
| `ETag: "v1"` (content ka version-id) | `If-None-Match: "v1"` | Same hai to `304 Not Modified` (body nahi), warna `200` + naya data |
| `Last-Modified: <date>` | `If-Modified-Since: <date>` | Nahi badla to `304`, warna `200` |

### How to use (Syntax)

Ye headers **server** bhejta hai. Browser baaki kaam khud karta hai.

```
# Hashed static file (app.3f9a1c.js): saal bhar cache, kabhi change nahi
Cache-Control: public, max-age=31536000, immutable

# HTML page: har baar check karo
Cache-Control: no-cache
ETag: "v1"

# Sensitive data
Cache-Control: no-store
```

Client se control (fetch):

```jsx
fetch(url, { cache: "no-store" });   // cache bypass
fetch(url, { cache: "reload" });     // network se lo aur cache update karo
```

### When to use

- Static files (JS, CSS, images) jinke naam mein hash hota hai: lamba `max-age` + `immutable`.
- API ya HTML jo kabhi badal sakta hai: `no-cache` + `ETag` (har baar sasta check).
- Bank, medical jaisa personal data: `no-store`.

### When NOT to use

- User-specific data par `public` mat lagao (CDN dusre user ko dikha sakta hai). `private` ya `no-store`.
- Lambe `max-age` ke saath **bina hash wale** file naam mat rakho, nahi to update users tak nahi pahunchega.

### Execution flow

Browser ko ek URL ka resource chahiye:

1. **Cache mein nahi hai:** network se lo, response store karo (agar allowed ho).
2. **Cache mein hai aur fresh (`max-age` baaki hai):** seedha cache se do. **Server ko request jaati hi nahi.**
3. **Cache mein hai par stale (ya `no-cache`):** conditional request bhejo (`If-None-Match` / `If-Modified-Since`).
    - Server `304`: cache wali copy fresh maan lo aur use karo (body download nahi hui).
    - Server `200`: naya response lo aur cache update karo.

JS ko hamesha final response milta hai (`200`). Revalidation ka `304` browser andar hi sambhal leta hai.

### Examples (Easy to Hard)

#### Example 1 (Easy): Cache headers kaise dikhte hain

Server response ke headers browser ko batate hain ki response kitni der store karna hai (`Cache-Control`) aur baad mein check kaise karna hai (`ETag`, `Last-Modified`).

```bash
curl -si https://api.example.com/api/cache | grep -i "^cache-control"
curl -si https://api.example.com/api/etag | grep -iE "^(etag|cache-control)"
curl -si https://api.example.com/api/lm | grep -iE "^(last-modified|cache-control)"
```

Output:

```
Cache-Control: max-age=60
ETag: "v1"
Cache-Control: no-cache
Last-Modified: Wed, 21 Oct 2026 07:28:00 GMT
Cache-Control: no-cache
```

`max-age=60`: 60 seconds tak response **fresh** hai, server se poochne ki zaroorat nahi. `no-cache`: store ho sakta hai, par har baar server se **revalidate** karna padega. `ETag` response ka version-id hai, `Last-Modified` uska time.

#### Example 2 (Easy): max-age: doosri baar server tak jaati hi nahi

Fresh response browser ke HTTP cache se turant mil jaata hai. Server counter badhta hi nahi.

```jsx
const a = await (await fetch("https://api.example.com/api/cache")).json();
const b = await (await fetch("https://api.example.com/api/cache")).json();

console.log(a, b);

const hits = await (await fetch("https://api.example.com/api/hits")).json();
console.log("server ne request process ki:", hits.cache, "baar");
```

Output:

```
{"n":1} {"n":1}
server ne request process ki: 1 baar
```

Dono baar `n: 1` mila aur server ko sirf ek request gayi.

#### Example 3 (Medium): no-store: kabhi store nahi hota

`no-store` ka matlab hai browser is response ko save hi na kare (bank statement, personal data jaisi cheezein). Har baar server ko request jaati hai.

```jsx
const a = await (await fetch("https://api.example.com/api/nostore")).json();
const b = await (await fetch("https://api.example.com/api/nostore")).json();

console.log(a, b);
```

Output:

```
{"n":1} {"n":2}
```

Counter `1` se `2` hua, yaani dono baar server tak gaya.

#### Example 4 (Medium): Conditional request: 304 Not Modified

Revalidation mein browser purana `ETag` `If-None-Match` mein (ya `Last-Modified` ko `If-Modified-Since` mein) bhejta hai. Agar data nahi badla to server body ke bina `304` deta hai, aur browser apni saved copy use karta hai. Bandwidth bachti hai.

```bash
curl -si https://api.example.com/api/etag -H 'If-None-Match: "v1"'

echo ---

curl -si https://api.example.com/api/lm -H 'If-Modified-Since: Wed, 21 Oct 2026 07:28:00 GMT'
```

Output:

```
HTTP/1.1 304 Not Modified
Access-Control-Allow-Origin: *
ETag: "v1"
Cache-Control: no-cache

---
HTTP/1.1 304 Not Modified
Access-Control-Allow-Origin: *
Last-Modified: Wed, 21 Oct 2026 07:28:00 GMT
Cache-Control: no-cache
```

Dono responses mein status `304` hai aur body nahi hai. Agar `ETag` ya date alag hoti, to server `200` ke saath poora data bhejta.

#### Example 5 (Hard): Browser mein revalidation kaise dikhta hai

Browser khud `If-None-Match` lagata hai aur `304` aane par JS ko saved copy `200` ke saath deta hai. Isliye JS ko 304 kabhi dikhta hi nahi. Server ke counters hi sach batate hain.

```jsx
const first = await fetch("https://api.example.com/api/etag");
console.log("pehli:", first.status, JSON.stringify(await first.json()));

const second = await fetch("https://api.example.com/api/etag");
console.log("doosri:", second.status, JSON.stringify(await second.json()));

const hits = await (await fetch("https://api.example.com/api/hits")).json();
console.log("poora data bheja gaya:", hits.etag, "baar");
console.log("304 diya gaya:", hits.etag304, "baar");
```

Output:

```
pehli: 200 {"data":"report"}
doosri: 200 {"data":"report"}
poora data bheja gaya: 1 baar
304 diya gaya: 1 baar
```

Doosri baar server tak request gayi (`no-cache` ke wajah se), par server ne sirf `304` diya (body nahi). JS ko phir bhi poora data mila.

#### Example 6 (Hard): fetch ka cache option se control

`fetch` ke `cache` option se tum browser ke HTTP cache ko control kar sakte ho: `"default"` (normal rules), `"no-store"` (cache bypass), `"reload"` (hamesha network se lo aur cache update karo), `"force-cache"` (stale bhi chalega).

```jsx
const get = async (options) => (await (await fetch("https://api.example.com/api/cache", options)).json()).n;

console.log("default:", await get());
console.log("default (cache se):", await get());
console.log("reload (network):", await get({ cache: "reload" }));
console.log("default (ab naya cache):", await get());
```

Output:

```
default: 1
default (cache se): 1
reload (network): 2
default (ab naya cache): 2
```

`reload` ne cache ko bypass karke server se naya response (`n: 2`) liya aur cache bhi update kar diya, isliye agli default call ko `2` mila.

### Definition

**HTTP caching lets a browser or intermediary reuse stored responses. `Cache-Control` defines how long a response stays fresh and whether it may be stored. When a stored response is stale, validators (`ETag` with `If-None-Match`, or `Last-Modified` with `If-Modified-Since`) let the server answer `304 Not Modified` instead of resending the body.**

### Points to Remember

- `max-age=N`: N seconds tak server ko poochna nahi. Is dauran server ko request hi nahi jaati.
- `no-cache` ka matlab "cache mat karo" **nahi**, "har baar revalidate karo" hai. Cache mat karna ho to `no-store`.
- `ETag` / `If-None-Match` aur `Last-Modified` / `If-Modified-Since` se `304` milta hai (body bachti hai).
- `ETag` zyada bharose ka validator hai (content ke hisaab se), `Last-Modified` second-level date par tikta hai.
- Static files ko hashed naam do (`app.3f9a1c.js`) aur lamba `max-age` + `immutable` do. Update par naam badal jaata hai (cache busting).
- HTML ke liye aam taur par `no-cache`, taaki naya deploy turant dikhe.
- User-specific response par `private` (ya `no-store`), `public` nahi.
- `Vary` header batata hai ki response kin request headers par depend karta hai (jaise `Vary: Origin`).
- Hard refresh (Ctrl+Shift+R) browser cache bypass karta hai.
- HTTP cache (browser apne aap) aur Cache Storage (tum khud code se) alag cheezein hain.
- Agar `Cache-Control` na ho aur sirf `Last-Modified` ho, to browser apni marzi se (heuristic) cache kar sakta hai.

---

## 10. Final Revision

### Storage ek nazar mein

|  | Cookie | localStorage | sessionStorage | IndexedDB | Cache Storage |
| --- | --- | --- | --- | --- | --- |
| Size | ~4 KB | ~5 MB | ~5 MB | Bahut zyada | Bahut zyada |
| Server ko jaata hai | Haan | Nahi | Nahi | Nahi | Nahi |
| Expiry | Set karne par | Kabhi nahi | Tab band | Kabhi nahi | Kabhi nahi |
| API | String | Sync | Sync | Async | Async |
| Kya rakhta hai | Strings | Strings | Strings | Objects/files | Response |

### HTTP quick sheet

| Cheez | Yaad rakho |
| --- | --- |
| Idempotent | `GET`, `PUT`, `DELETE`. `POST` nahi |
| Status | `2xx` ok, `3xx` redirect, `4xx` client ki galti, `5xx` server ki galti |
| `401` vs `403` | `401` pehchaan nahi. `403` pehchaan hai par ijazat nahi |
| `201` / `204` / `304` | Bana / body nahi / cache wali copy use karo |

### fetch ke 5 rules

1. `fetch` sirf network failure par reject hota hai. `404/500` par nahi, `res.ok` check karo.
2. Body padhna alag promise hai aur sirf ek baar (`clone()` se do baar).
3. JSON bhejne ke liye `Content-Type` aur `JSON.stringify` khud.
4. Timeout ke liye `AbortSignal.timeout`.
5. Cross-origin cookies ke liye `credentials: "include"`.

### CORS aur preflight ek line mein

- Origin = scheme + host + port.
- CORS server ka permission slip hai, browser use enforce karta hai.
- JSON / custom header / `PUTDELETE` par preflight (`OPTIONS`) aata hai.
- Credentials ke saath  nahi chalta.
- Blocked CORS request server tak pahunch sakti hai, bas JS ko response nahi milta.

### Security ek line mein

- Sensitive token `localStorage` mein nahi. `HttpOnly` cookie ya memory.
- Cookie flags: `HttpOnly`, `Secure`, `SameSite`.
- `innerHTML` mein user input nahi.
- JWT payload encrypted nahi hota.
- CORS authentication nahi hai.

### Caching ek line mein

- `max-age`: fresh, server ko request nahi.
- `no-cache`: revalidate (`ETag` / `Last-Modified` se `304`).
- `no-store`: store hi mat karo.
- Hashed static files: lamba `max-age` + `immutable`.

### Interview mein yaad rakhne wale traps

- `no-cache` ka matlab "cache mat karo" nahi hai.
- `fetch` 404 par reject nahi hota.
- `localStorage` mein sirf strings jaati hain (`[object Object]` wali galti).
- `sessionStorage` har tab ka alag hai, `localStorage` saare tabs mein shared.
- `JSON.stringify` `undefined`, function, Symbol hata deta hai aur Date ko string bana deta hai.
- CORS error mein request server tak pahunch chuki hoti hai.
- Preflight fail ho to asli request bheji hi nahi jaati.
- CORS Postman / Node / curl par lagta hi nahi.
- `HttpOnly` cookie `document.cookie` mein nahi dikhti par request ke saath jaati hai.
- `Access-Control-Allow-Origin: *` credentialed requests ke saath kaam nahi karta.