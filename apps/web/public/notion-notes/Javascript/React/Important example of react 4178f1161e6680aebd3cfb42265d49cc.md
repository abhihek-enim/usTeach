# Important example of react

# **React Todo Application – Line-by-Line Explanation**

In this example, we are building a simple Todo application where users can:

1. Add new tasks.
2. Display existing tasks.
3. Remove individual tasks.

Concepts covered: `useState`, controlled inputs, form handling, spread operator, `map()`, `filter()` and immutability.

## **1. Import useState**

```
import { useState } from "react";
```

**What are we doing?**

Importing the `useState` Hook from React.

**Why?**

We need to maintain two pieces of data:

- List of tasks.
- Current input value.

Whenever these values change, React should update the UI.

**Definition:** `useState` is a React Hook that allows functional components to maintain and update state.

## **2. Creating the Component**

```
export default function Label() {
```

**What are we doing?**

Creating a functional component named `Label`.

**Why?**

React applications are built using reusable components. This component represents our Todo application.

## **3. Creating Tasks State**

```
const [tasks, setTasks] = useState(["niru ka task"]);
```

**What are we doing?**

Creating a state variable named `tasks` with an initial array containing one task.

- `tasks`: Stores the current task list.
- `setTasks`: Updates the task list.
- `useState()`: Initializes the state.

**Why?**

We need to dynamically add and remove tasks.

## **4. Creating Input State**

```
const [text, setText] = useState("");
```

**What are we doing?**

Creating another state variable to store whatever the user types in the input field.

**Why?**

We need to track the input value so that we can add it to our tasks array.

Example:

```
text = "Learn React";
```

Now we have two independent states:

- `tasks` → Stores all tasks.
- `text` → Stores the current input value.

## **5. addTask() Function**

```
function addTask(e) {
```

**What are we doing?**

Creating a function that will execute when the user submits the form.

`e` is the event object provided by the browser.

### **5.1 Preventing Page Reload**

```
e.preventDefault();
```

**What are we doing?**

Preventing the browser's default form submission behaviour.

**Why?**

Normally, submitting an HTML form can reload the page. We don't want that in our React application.

We want React to update the state without reloading the page.

### **5.2 Validating Input**

```
if (!text.trim()) return;
```

**What are we doing?**

Checking whether the input is empty or contains only spaces.

Breakdown:

```
text.trim()
```

Removes spaces from the beginning and end of a string.

```
"     ".trim() // ""
```

An empty string is falsy in JavaScript.

Therefore:

```
!"" // true
```

If the input is empty, `return` terminates the function.

**Why?**

To prevent empty tasks from being added.

### **5.3 Adding a New Task**

There are two approaches.

**Approach 1: Using Spread and Push**

```
let newArr = [...tasks];

newArr.push(text);

setTasks(newArr);
```

Explanation:

1. `[...tasks]` creates a shallow copy of the existing array.
2. `push(text)` adds the new task to the copied array.
3. `setTasks(newArr)` updates React state.

**Why create a copy?**

We should not directly mutate React state. Creating a new array helps React detect the state change.

**Approach 2: Direct Spread Operator**

```
setTasks([...tasks, text]);
```

This is a shorter approach.

It creates a new array containing:

- All existing tasks.
- The newly entered task.

Example:

```
tasks = ["Task 1", "Task 2"];
text = "Learn React";

setTasks([...tasks, text]);

// Result:
["Task 1", "Task 2", "Learn React"]
```

Both approaches are valid.

### **5.4 Clearing the Input**

```
setText("");
```

**What are we doing?**

Resetting the input state to an empty string.

**Why?**

After successfully adding a task, we want the input field to become empty.

## **6. removeTask() Function**

```
function removeTask(index) {
```

**What are we doing?**

Creating a function that removes a particular task.

`index` identifies which task the user wants to delete.

Example:

| Index | Task |
| --- | --- |
| 0 | Task 1 |
| 1 | Task 2 |
| 2 | Task 3 |

If the user clicks Remove on Task 2, the function receives `index = 1`.

### **6.1 Using filter()**

```
setTasks(tasks.filter((_, i) => i !== index));
```

**What are we doing?**

Creating a new array that excludes the selected task.

Breakdown:

```
tasks.filter((_, i) => i !== index)
```

- `_` represents the current element, which we don't need.
- `i` represents the current element's index.
- `i !== index` checks whether the current element should be retained.

Example:

```
tasks = ["Task 1", "Task 2", "Task 3"];
index = 1;
```

| Current index | Condition | Result |
| --- | --- | --- |
| 0 | `0 !== 1` | true |
| 1 | `1 !== 1` | false |
| 2 | `2 !== 1` | true |

Result:

```
["Task 1", "Task 3"]
```

Finally, `setTasks()` updates the state with this new array.

**Why filter()?**

`filter()` returns a new array without modifying the original array. This follows React's immutability principle.

## **7. Returning JSX**

```
return (
  <div>
```

We are returning the UI of our Todo application.

### **7.1 Form Submission**

```
<form onSubmit={addTask}>
```

**What are we doing?**

Connecting the form's submit event to the `addTask` function.

When the user submits the form, `addTask()` executes.

### **7.2 Input Field**

```
<input
  value={text}
  onChange={(e) => setText(e.target.value)}
  placeholder="task"
/>
```

Explanation:

`value={text}`

The input value is controlled by React state.

`onChange`

```
onChange={(e) => setText(e.target.value)}
```

Whenever the user types something:

1. `onChange` executes.
2. `e.target.value` retrieves the current input value.
3. `setText()` updates the state.
4. React re-renders the component.

`placeholder="task"`

Displays placeholder text when the input is empty.

This approach is called a **Controlled Component**, because React state controls the input value.

### **7.3 Submit Button**

```
<button type="submit">Add</button>
```

Clicking this button submits the form and triggers `addTask()`.

## **8. Rendering the Task List**

```
<ul>
  {tasks.map((task, index) => (
```

**What are we doing?**

Using JavaScript's `map()` method to iterate over the tasks array and generate a list item for every task.

Example:

```
tasks = ["Task 1", "Task 2", "Task 3"];
```

`map()` executes three times and returns three JSX elements.

### **8.1 Key Prop**

```
<li key={task}>
```

**What are we doing?**

Providing a key to each list item.

**Why?**

React uses keys to identify elements during reconciliation, especially when items are added, removed or reordered.

Note: Using task text as a key is safe only when task values are unique. In real applications, prefer unique IDs.

### **8.2 Displaying the Task**

```
{task}
```

Displays the current task from the `map()` iteration.

### **8.3 Remove Button**

```
<button onClick={() => removeTask(index)}>
  Remove
</button>
```

**What are we doing?**

Passing the current task's index to the `removeTask()` function.

When clicked:

1. `removeTask(index)` executes.
2. `filter()` creates a new array without the selected task.
3. `setTasks()` updates the state.
4. React re-renders the UI.

## **9. Complete Execution Flow**

Suppose the initial state is:

```
tasks = ["niru ka task"];
text = "";
```

**Step 1:** User types `Learn React`.

```
setText("Learn React");
```

**Step 2:** User clicks Add.

```
setTasks([...tasks, text]);
setText("");
```

**Step 3:** Updated tasks:

```
["niru ka task", "Learn React"];
```

**Step 4:** User clicks Remove on the first task.

```
removeTask(0);
```

**Step 5:** `filter()` removes the first task.

Final state:

```
["Learn React"];
```

React automatically updates the UI based on the new state.

## **10. Concepts Covered**

| Concept | Purpose |
| --- | --- |
| `useState` | Managing component state |
| `preventDefault()` | Preventing page reload |
| `trim()` | Input validation |
| Spread operator | Creating a new array |
| `push()` | Adding an element to an array |
| `filter()` | Removing selected elements |
| `map()` | Rendering lists |
| `onChange` | Tracking input changes |
| `onSubmit` | Handling form submission |
| Controlled input | Connecting input to state |
| `key` | Identifying list elements |