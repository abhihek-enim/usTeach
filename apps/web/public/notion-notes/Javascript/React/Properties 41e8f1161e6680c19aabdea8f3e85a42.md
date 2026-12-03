# Properties:

# React Props & Component Communication — Complete Notes (Topics 47 to 52)

> Hinglish explanations, examples, execution flow aur key takeaways. Har example ek alag component hai: file copy karo aur `App.jsx` mein `<ComponentName />` render karo.
> 

## Table of Contents

1. Passing Functions as Props (Topic 47)
2. Child to Parent Communication (Topic 48)
3. Lifting State Up (Topic 49)
4. Props Drilling (Topic 50)
5. Component Composition (Topic 51)
6. Children Prop (`props.children`) (Topic 52)
7. Final Revision
8. Practice Exercises

---

## 47. Passing Functions as Props

### Explanation (Hinglish)

React mein props ke through sirf data hi nahi, **functions bhi pass** kar sakte hain.

Jab parent component kisi child component ko function prop ke roop mein deta hai, toh child us function ko call kar sakta hai. Isse child parent mein define kiya hua behaviour trigger kar sakta hai.

Example: Parent ke paas counter state hai aur child ke paas button hai. Parent increment function banayega aur child ko prop ke through dega. Child button click hone par us function ko call karega.

**File: `FunctionAsProp.jsx`**

```
import { useState } from "react";

function IncrementButton({ onIncrement }) {
  return (
    <button onClick={onIncrement}>
      Increment
    </button>
  );
}

export default function FunctionAsProp() {
  const [count, setCount] = useState(0);

  function handleIncrement() {
    setCount((prev) => prev + 1);
  }

  return (
    <div>
      <h2>Count: {count}</h2>

      <IncrementButton onIncrement={handleIncrement} />
    </div>
  );
}
```

### Understanding the important part

```
<IncrementButton onIncrement={handleIncrement} />
```

Yahan `handleIncrement` function child ko prop ke through pass ho raha hai. Hum function ko call nahi kar rahe; hum uska reference pass kar rahe hain.

```
<button onClick={onIncrement}>
```

Child button ke click event par received function execute karta hai.

### Execution flow

1. `FunctionAsProp` parent component render hota hai aur `count = 0` state initialize hoti hai.
2. Parent `handleIncrement` function define karta hai.
3. Parent `handleIncrement` ko `onIncrement` prop ke through `IncrementButton` child ko pass karta hai.
4. Child ko function prop ke roop mein milta hai.
5. User child ke button par click karta hai.
6. Child ka `onClick` parent ka `handleIncrement` function execute karta hai.
7. `setCount((prev) => prev + 1)` parent ki state update karta hai.
8. Parent re-render hota hai aur updated count screen par dikhta hai.

### Definition

**Passing functions as props means sending a function from a parent component to a child component so that the child can execute the parent's behaviour.**

### Points to Remember

- Props ke through values ke saath functions bhi pass kar sakte hain.
- Function prop ka naam commonly `onSomething` pattern follow karta hai, jaise `onClick`, `onDelete`, `onSave`.
- Function reference pass karo: `onIncrement={handleIncrement}`.
- `onIncrement={handleIncrement()}` likhne se function render ke waqt hi call ho jayega; event handler ke liye generally ye galat hai.
- Child function ko call kar sakta hai, lekin parent ka state directly access ya modify nahi karta. Parent apna setter use karta hai.
- Callback function ke through child parent-defined behaviour trigger kar sakta hai.

---

## 48. Child to Parent Communication

### Explanation (Hinglish)

React mein props ka data flow normally **parent se child** ki taraf hota hai. Child parent ko directly props ke through data pass nahi karta.

Lekin child parent ko information bhej sakta hai by calling a **callback function** jo parent ne child ko prop ke through diya hota hai.

Example: Search input child component mein hai. User query enter karta hai. Child submit hone par query ko parent ke `onSearch` callback ke through bhejta hai. Parent received query ko state mein store karta hai.

**File: `ChildToParent.jsx`**

```
import { useState } from "react";

function SearchInput({ onSearch }) {
  const [query, setQuery] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(query.trim());
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search something"
      />

      <button type="submit">Search</button>
    </form>
  );
}

export default function ChildToParent() {
  const [searchText, setSearchText] = useState("");

  function handleSearch(valueFromChild) {
    setSearchText(valueFromChild);
  }

  return (
    <div>
      <SearchInput onSearch={handleSearch} />

      <p>Search query: {searchText || "Nothing searched yet"}</p>
    </div>
  );
}
```

### Understanding the important part

Parent callback child ko deta hai:

```
<SearchInput onSearch={handleSearch} />
```

Child callback ko data ke saath call karta hai:

```
onSearch(query.trim());
```

Parent callback ka parameter child se bheji hui value receive karta hai:

```
function handleSearch(valueFromChild) {
  setSearchText(valueFromChild);
}
```

### Execution flow

1. Parent `searchText` state ko empty string se initialize karta hai.
2. Parent `handleSearch` function define karta hai.
3. Parent `handleSearch` ko `onSearch` prop ke through child ko deta hai.
4. Child apni local `query` state mein input value manage karta hai.
5. User search text enter karke Search button click karta hai.
6. Child ka form submit handler `preventDefault()` call karta hai.
7. Child `onSearch(query.trim())` call karke entered value parent ko bhejta hai.
8. Parent ka `handleSearch` callback value receive karta hai.
9. Parent `setSearchText()` se apni state update karta hai.
10. Parent re-render hota hai aur received search text display hota hai.

### Definition

**Child-to-parent communication is a pattern in which a child sends information to its parent by calling a callback function received through props.**

### Points to Remember

- React mein props ka normal flow parent to child hota hai.
- Child-to-parent communication ke liye callback function use hota hai.
- Parent callback define karta hai aur child ko prop ke through pass karta hai.
- Child callback call karte waqt data as an argument bhej sakta hai.
- Parent callback ke parameter mein child se bheja gaya data receive hota hai.
- Child ko parent ka state setter directly pass karna zaroori nahi; usually a purpose-specific callback pass karna cleaner hota hai.

---

## 49. Lifting State Up

### Explanation (Hinglish)

**Lifting State Up** ka matlab hai state ko child component se uske nearest common parent component mein move karna, taaki multiple components usi shared state ko use aur update kar sakein.

Suppose ek page mein do sibling components hain:

- `ColorPicker`: User ko color select karne deta hai.
- `ColorPreview`: Selected color display karta hai.

Agar selected color ki state sirf `ColorPicker` ke andar hogi, toh `ColorPreview` us state ko directly access nahi kar sakta.

Solution: State ko common parent mein rakho. Parent selected color ko dono children ko props ke through dega. Picker callback ke through parent ko change batayega, aur parent updated color preview ko pass karega.

**File: `LiftingStateUp.jsx`**

```
import { useState } from "react";

function ColorPicker({ selectedColor, onColorChange }) {
  const colors = ["red", "blue", "green", "orange"];

  return (
    <div>
      <h3>Select a color</h3>

      {colors.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onColorChange(color)}
          disabled={selectedColor === color}
        >
          {color}
        </button>
      ))}
    </div>
  );
}

function ColorPreview({ color }) {
  return (
    <div>
      <h3>Preview</h3>
      <div
        style={{
          width: "120px",
          height: "80px",
          backgroundColor: color,
        }}
      />
      <p>Selected color: {color}</p>
    </div>
  );
}

export default function LiftingStateUp() {
  const [selectedColor, setSelectedColor] = useState("red");

  return (
    <div>
      <ColorPicker
        selectedColor={selectedColor}
        onColorChange={setSelectedColor}
      />

      <ColorPreview color={selectedColor} />
    </div>
  );
}
```

### Understanding the important part

State common parent mein rakhi gayi hai:

```
const [selectedColor, setSelectedColor] = useState("red");
```

Parent same state dono children ko pass karta hai:

```
<ColorPicker
  selectedColor={selectedColor}
  onColorChange={setSelectedColor}
/>

<ColorPreview color={selectedColor} />
```

`ColorPicker` callback call karta hai, aur parent state update karta hai:

```
onColorChange(color);
```

### Execution flow

1. Parent `selectedColor` state ko `"red"` se initialize karta hai.
2. Parent current color aur update callback `ColorPicker` ko pass karta hai.
3. Parent current color `ColorPreview` ko bhi pass karta hai.
4. User ColorPicker mein `blue` button click karta hai.
5. Child `onColorChange("blue")` call karta hai.
6. Parent ka `setSelectedColor` state ko `"blue"` kar deta hai.
7. Parent re-render hota hai.
8. Updated prop `ColorPicker` aur `ColorPreview` dono ko milta hai.
9. Preview ka background blue ho jaata hai.

### Definition

**Lifting state up means moving shared state to the nearest common parent so that multiple child components can read and update the same source of truth through props and callbacks.**

### Points to Remember

- Jab sibling components ko same data share karna ho, state ko nearest common parent mein lift karo.
- Parent state ka single source of truth hota hai.
- Parent data ko props ke through children tak bhejta hai.
- Child callback ke through parent ko state change request bhejta hai.
- Har component mein duplicate state rakhne se synchronization problems ho sakti hain.
- State ko unnecessarily bahut high-level component tak lift mat karo; nearest common parent usually best place hota hai.

---

## 50. Props Drilling

### Explanation (Hinglish)

Props drilling tab hoti hai jab data ko parent se kisi deeply nested child tak pahunchane ke liye beech ke multiple components se props pass karne padte hain.

Suppose `App` ke paas `user` data hai aur woh data `UserAvatar` component ko chahiye. Lekin `UserAvatar` tak pahunchne ke liye data ko `Dashboard` aur `UserPanel` se bhi pass karna padta hai.

`Dashboard` aur `UserPanel` ko data khud use nahi karna, phir bhi unhe prop receive karke next child ko forward karna padta hai. Isi ko props drilling kehte hain.

**File: `PropsDrilling.jsx`**

```
function UserAvatar({ user }) {
  return <h3>Welcome, {user.name}</h3>;
}

function UserPanel({ user }) {
  // UserPanel data ko sirf next child tak forward kar raha hai.
  return (
    <section>
      <h2>User Panel</h2>
      <UserAvatar user={user} />
    </section>
  );
}

function Dashboard({ user }) {
  // Dashboard bhi user data ko forward kar raha hai.
  return (
    <main>
      <h1>Dashboard</h1>
      <UserPanel user={user} />
    </main>
  );
}

export default function PropsDrilling() {
  const user = {
    id: 1,
    name: "Abhishek",
  };

  return <Dashboard user={user} />;
}
```

### Execution flow

1. `PropsDrilling` parent ke paas `user` object hai.
2. Parent `user` ko `Dashboard` ke through pass karta hai.
3. `Dashboard` `user` ko receive karta hai, lekin khud use nahi karta.
4. `Dashboard` wahi data `UserPanel` ko forward karta hai.
5. `UserPanel` bhi data ko khud use nahi karta; woh `UserAvatar` ko forward karta hai.
6. `UserAvatar` finally `user.name` ko display karta hai.

### Definition

**Props drilling is the process of passing data through multiple intermediate components just to deliver it to a deeply nested component that needs it.**

### Points to Remember

- Props drilling mein data multiple component levels se pass hota hai.
- Intermediate components ko props sirf forward karne ke liye receive karne pad sakte hain.
- Chhote component trees mein props drilling normal aur acceptable hai.
- Deep or complex component trees mein excessive props drilling code ko harder to maintain bana sakti hai.
- Context API ya state management libraries kuch cases mein props drilling reduce kar sakti hain. Ye alternatives hum aage study karenge.
- Props drilling aur lifting state up same concept nahi hain: lifting state up shared state ki location decide karta hai; props drilling us state/data ko nested components tak pass karne ka pattern hai.

---

## 51. Component Composition

### Explanation (Hinglish)

Component composition ka matlab hai chhote, focused components ko combine karke ek larger UI ya feature banana.

React mein hum complex UI ko ek hi bade component mein likhne ke bajaye multiple reusable components mein divide kar sakte hain.

Example: Dashboard page ko alag components se compose kar sakte hain:

- `Header`
- `Sidebar`
- `MainContent`
- `DashboardLayout`

`DashboardLayout` in components ko arrange karta hai. Isse har component ka apna clear responsibility hota hai.

**File: `ComponentComposition.jsx`**

```
function Header() {
  return <header>My Dashboard</header>;
}

function Sidebar() {
  return (
    <aside>
      <p>Home</p>
      <p>Profile</p>
      <p>Settings</p>
    </aside>
  );
}

function MainContent() {
  return (
    <main>
      <h2>Welcome back!</h2>
      <p>This is the main dashboard content.</p>
    </main>
  );
}

function DashboardLayout({ header, sidebar, content }) {
  return (
    <div>
      {header}

      <div style={{ display: "flex", gap: "24px" }}>
        {sidebar}
        {content}
      </div>
    </div>
  );
}

export default function ComponentComposition() {
  return (
    <DashboardLayout
      header={<Header />}
      sidebar={<Sidebar />}
      content={<MainContent />}
    />
  );
}
```

### Understanding the important part

```
<DashboardLayout
  header={<Header />}
  sidebar={<Sidebar />}
  content={<MainContent />}
/>
```

Yahan hum JSX elements ko props ke through `DashboardLayout` ko de rahe hain. React mein JSX element bhi ek value hota hai, isliye use prop ke roop mein pass kar sakte hain.

`DashboardLayout` decide karta hai ki received components ko UI mein kahan render karna hai.

### Execution flow

1. `ComponentComposition` parent render hota hai.
2. Parent `Header`, `Sidebar` aur `MainContent` ke JSX elements create karta hai.
3. Ye elements `DashboardLayout` ko named props ke through pass hote hain.
4. `DashboardLayout` received props ko apne layout mein render karta hai.
5. Final UI multiple small components ko combine karke banta hai.

### Definition

**Component composition is the practice of building complex interfaces by combining smaller, independent and reusable components.**

### Points to Remember

- Large UI ko smaller components mein divide karo.
- Har component ki responsibility clear rakho.
- Components ko props ke through combine aur configure kar sakte hain.
- JSX elements ko bhi props ke through pass kiya ja sakta hai.
- Composition reusability aur maintainability improve karti hai.
- React mein component reuse karne ke liye inheritance ke bajaye composition commonly preferred approach hai.
- `props.children` composition ka ek important mechanism hai; next topic mein detail se dekhenge.

---

## 52. Children Prop (`props.children`)

### Explanation (Hinglish)

`props.children` React ka special prop hai. Jab hum kisi component ke opening aur closing tags ke beech content likhte hain, toh woh content child component ko `children` prop ke through milta hai.

Example:

```
<Card>
  <p>This is card content.</p>
</Card>
```

Yahan `<p>This is card content.</p>` `Card` component ka `children` hai.

Iska use reusable wrapper components banane ke liye hota hai, jaise Card, Modal, Panel, Layout aur Container.

**File: `ChildrenProp.jsx`**

```
function Card({ title, children }) {
  return (
    <section
      style={{
        border: "1px solid gray",
        padding: "16px",
        borderRadius: "8px",
        marginBottom: "12px",
      }}
    >
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export default function ChildrenProp() {
  return (
    <div>
      <Card title="Profile">
        <p>Name: Abhishek</p>
        <p>Role: Developer</p>
      </Card>

      <Card title="Status">
        <p>Account is active.</p>
        <button type="button">View Profile</button>
      </Card>
    </div>
  );
}
```

### Understanding the important part

The component receives `children`:

```
function Card({ title, children }) {
```

The component renders the received content:

```
<div>{children}</div>
```

The parent decides what content goes inside the Card:

```
<Card title="Profile">
  <p>Name: Abhishek</p>
  <p>Role: Developer</p>
</Card>
```

### Execution flow

1. Parent `ChildrenProp` component render hota hai.
2. Parent `Card` component ko `title` prop aur JSX content pass karta hai.
3. Card ke opening aur closing tags ke beech ka JSX `children` prop mein receive hota hai.
4. `Card` component `title` ko heading mein render karta hai.
5. `{children}` ke through received JSX apni position par render hota hai.
6. Same `Card` component ko different content ke saath reuse kiya ja sakta hai.

### Definition

**`props.children` is a special React prop that contains the content placed between a component's opening and closing tags.**

### Points to Remember

- Component ke tags ke beech likha content `props.children` mein receive hota hai.
- `children` ek normal prop ki tarah render kiya ja sakta hai: `{children}`.
- Children text, JSX elements, components, ya inka combination ho sakte hain.
- `children` prop reusable wrapper components banane mein useful hai.
- Parent decide karta hai ki wrapper component ke andar kya content render hoga.
- `children` ka naam React convention hai; ise destructuring se access kar sakte hain: `function Card({ children })`.
- `props.children` aur named JSX props dono composition ke useful patterns hain.

---

## Final Revision

### Core mental models

1. Parent function ko prop ke through child ko de sakta hai.
2. Child received callback ko call karke parent-defined behaviour trigger kar sakta hai.
3. Child callback ke argument ke through parent ko data bhej sakta hai.
4. Shared state ko nearest common parent mein move karna lifting state up kehlata hai.
5. Parent state ko props ke through children tak pass karta hai; child callback ke through update request bhej sakta hai.
6. Props drilling mein data multiple intermediate components se forward hota hai.
7. Component composition ka matlab smaller components ko combine karke larger UI banana hai.
8. JSX elements ko named props ke through pass kiya ja sakta hai.
9. `props.children` component ke opening aur closing tags ke beech ka content receive karta hai.
10. Props drilling, lifting state up aur component composition related hain, lekin inka purpose alag hai.

### Important differences

| Concept | Meaning |
| --- | --- |
| Passing Functions as Props | Parent function ko child ko prop ke through deta hai. |
| Child to Parent Communication | Child callback call karke parent ko information bhejta hai. |
| Lifting State Up | Shared state ko nearest common parent mein move karna. |
| Props Drilling | Data ko multiple intermediate components se pass karna. |
| Component Composition | Multiple smaller components ko combine karke UI banana. |
| `props.children` | Parent ke component tags ke beech ka content receive karna. |

### Interview questions

1. How can a parent pass a function to a child component?
2. How does a child communicate with its parent in React?
3. What is a callback prop?
4. What is lifting state up, and when should we use it?
5. What is the nearest common parent?
6. What is props drilling? Is it always bad?
7. How can Context API help with props drilling?
8. What is component composition?
9. What is the difference between passing JSX as a named prop and using `props.children`?
10. What kind of content can `props.children` contain?

---

## Practice Exercises

### Exercise 1: Function Props

Create a parent component with a `count` state. Create two child buttons:

- One button increments the count.
- One button resets the count to zero.

Pass both functions from parent to child using props.

### Exercise 2: Child to Parent Communication

Create a child component containing an input and a Submit button. When the user submits the input, send its value to the parent through a callback prop. Display the submitted value in the parent.

### Exercise 3: Lifting State Up

Create two sibling components:

- `FontSizeControls`: buttons to increase and decrease font size.
- `TextPreview`: displays text using the selected font size.

Keep font-size state in their common parent.

### Exercise 4: Props Drilling

Create this component structure:

`App → Dashboard → Profile → UserDetails`

Keep a `user` object in `App` and pass it down until `UserDetails` displays the user's name and email.

### Exercise 5: Component Composition and Children

Create a reusable `Panel` component. Use it multiple times with different titles and different JSX content inside it. Receive the inner content using `props.children`.