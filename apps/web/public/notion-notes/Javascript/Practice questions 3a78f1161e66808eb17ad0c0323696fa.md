# Practice questions

# JavaScript Practice Questions (Easy → Medium)

> Topics Covered:
> 
> - Variables (`var`, `let`, `const`)
> - Hoisting
> - Functions
> - Objects
> - Object Mutation
> - Arrays (Basics)
> - References
> - Scope

---

# 1. What is the output?

```jsx
let a = 10;
let b = a;

b = 20;

console.log(a);
console.log(b);
```

---

# 2. What is the output?

```jsx
const obj = {
  count: 1
};

const another = obj;

another.count = 5;

console.log(obj.count);
```

---

# 3. What is the output?

```jsx
const user = {
  name: "John"
};

user.name = "Alice";

console.log(user);
```

---

# 4. What is the output?

```jsx
const user = {
  name: "John"
};

user = {
  name: "Alice"
};

console.log(user);
```

---

# 5. What is the output?

```jsx
console.log(a);

var a = 10;
```

---

# 6. What is the output?

```jsx
console.log(a);

let a = 10;
```

---

# 7. What is the output?

```jsx
sayHello();

function sayHello() {
  console.log("Hello");
}
```

---

# 8. What is the output?

```jsx
sayHello();

var sayHello = function () {
  console.log("Hello");
};
```

---

# 9. What is the output?

```jsx
var x = 10;

function print() {
  console.log(x);
}

print();
```

---

# 10. What is the output?

```jsx
let x = 10;

function test() {
  let x = 20;
  console.log(x);
}

test();

console.log(x);
```

---

# 11. Find the bug

```jsx
const numbers = [1, 2, 3];

numbers = [4, 5, 6];

console.log(numbers);
```

---

# 12. What is the output?

```jsx
const numbers = [1, 2];

numbers.push(3);

console.log(numbers);
```

---

# 13. What is the output?

```jsx
const arr1 = [1, 2];
const arr2 = arr1;

arr2.push(3);

console.log(arr1);
```

---

# 14. Complete the code

Create a function that returns the sum of two numbers.

```jsx
function add(a, b) {
  // complete
}

console.log(add(5, 8));
```

Expected Output

```
13
```

---

# 15. Complete the code

Return the number of keys in an object.

```jsx
const user = {
  name: "John",
  age: 25,
  city: "Delhi"
};

// complete
```

Expected Output

```
3
```

---

# 16. What is the output?

```jsx
const person = {
  age: 20
};

function update(obj) {
  obj.age = 30;
}

update(person);

console.log(person.age);
```

---

# 17. What is the output?

```jsx
const person = {
  age: 20
};

function update(obj) {
  obj = {
    age: 50
  };
}

update(person);

console.log(person.age);
```

---

# 18. What is the output?

```jsx
function test(a) {
  a = 50;
}

let x = 10;

test(x);

console.log(x);
```

---

# 19. What is the output?

```jsx
var a = 5;

function demo() {
  console.log(a);

  var a = 20;
}

demo();
```

---

# 20. Find the bug

```jsx
function greet(name) {
console.log("Hello " + name)

greet("John");
```

---

# 21. What is the output?

```jsx
const user = {
  name: "John"
};

console.log(user.age);
```

---

# 22. Complete the code

Add a property called `age` with value `25`.

```jsx
const user = {
  name: "John"
};

// complete

console.log(user);
```

---

# 23. What is the output?

```jsx
const a = {
  count: 1
};

const b = {
  count: 1
};

console.log(a === b);
```

---

# 24. What is the output?

```jsx
const a = {
  count: 1
};

const b = a;

console.log(a === b);
```

---

# 25. What is the output?

```jsx
const arr = [1, 2, 3];

console.log(arr.length);
```

---

# 26. Complete the code

Return the last element of the array.

```jsx
function last(arr) {
  // complete
}

console.log(last([10, 20, 30]));
```

Expected Output

```
30
```

---

# 27. Find the bug

```jsx
const user = {
  name: "John"
};

console.log(user.name());
```

---

# 28. What is the output?

```jsx
let a = 10;

{
  let a = 20;
  console.log(a);
}

console.log(a);
```

---

# 29. What is the output?

```jsx
var a = 10;

{
  var a = 20;
}

console.log(a);
```

---

# 30. Mini Challenge — Predict the Output

```jsx
const user = {
  name: "John",
  skills: ["JS"]
};

const another = user;

another.skills.push("React");

another.name = "Alice";

console.log(user);
console.log(another);
```

---

# Bonus Challenge

Predict the output **without running the code**.

```jsx
let person = {
  name: "John"
};

let employee = person;

person = {
  name: "Alice"
};

employee.name = "Bob";

console.log(person.name);
console.log(employee.name);
```

Explain **why** the output occurs in terms of **references** rather than "copying objects."