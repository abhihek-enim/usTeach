# POST Full example

```jsx
import { useState } from "react";

export default function App() {
  // 1. Form data
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    category: "",
  });

  // 2. Stores individual field validation errors
  const [errors, setErrors] = useState({});

  // 3. API request states
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // 4. Stores the successfully created product response
  const [createdProduct, setCreatedProduct] = useState(null);

  // ---------------------------------
  // VALIDATION FUNCTION
  // ---------------------------------

  function validateForm() {
    const newErrors = {}; // empty object to save error for every input

    const title = formData.title.trim(); // removes whitespace left and right side of input

    // Validation 1: Check whether title is empty 
    

    if (!title) { // here we check for empty input
      newErrors.title = "Product title is required.";
    }
    // {title: "Product title is required."}

    // Interview concept:
    // trim() removes leading and trailing whitespace.
    // Without trim(), a value containing only spaces
    // could incorrectly pass a simple required check.

    // Validation 2: Check minimum title length
    else if (title.length < 3) {
      newErrors.title = "Title must contain at least 3 characters.";
    }

    // Interview concept:
    // We validate the actual meaningful text after trimming.
    // This prevents users from submitting extremely short titles.

    // Validation 3: Check maximum title length
    else if (title.length > 80) {
      newErrors.title = "Title cannot exceed 80 characters.";
    }

    // Interview concept:
    // Maximum length prevents unnecessarily long input.
    // In real projects, the limit should match the backend
    // or database constraints.

    // ---------------------------------
    // PRICE VALIDATION
    // ---------------------------------

    const rawPrice = formData.price.trim();
    const price = Number(rawPrice);
    
    // Validation 4: Check whether price is empty
    if (!rawPrice) {
      newErrors.price = "Price is required.";
    }
    // "" 

    // Interview concept:
    // We check for an empty string BEFORE converting it to a number.
    // Number("") returns 0, so converting first could hide
    // the difference between an empty input and an actual zero.

    // Validation 5: Check whether price is a valid number
    else if (!Number.isFinite(price)) {
      newErrors.price = "Please enter a valid numeric price.";
    }

    // Interview concept:
    // Number.isFinite() rejects NaN, Infinity and -Infinity.
    // This ensures that the price is a finite JavaScript number.

    // Validation 6: Check whether price is greater than zero
    else if (price <= 0) {
      newErrors.price = "Price must be greater than 0.";
    }

    // Interview concept:
    // A product cannot have a zero or negative price under
    // our application's business rules.
    // This is business validation, not just type validation.

    // ---------------------------------
    // CATEGORY VALIDATION
    // ---------------------------------

    const category = formData.category.trim();

    // Validation 7: Check whether category is empty
    if (!category) {
      newErrors.category = "Product category is required.";
    }

    // Interview concept:
    // We use trim() to reject whitespace-only values.
    // A non-empty category helps keep product data meaningful.

    // Store all validation errors together
    setErrors(newErrors);

    // If there are no errors, the form is valid
    //{}
    // true
    // false
    //  
    return Object.keys(newErrors).length === 0; 
  }

  // ---------------------------------
  // HANDLE INPUT CHANGES
  // ---------------------------------

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear the edited field's old error message
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    // Clear previous API messages when the user edits the form
    setSubmitError("");
    setCreatedProduct(null);
  }

  // ---------------------------------
  // HANDLE FORM SUBMISSION
  // ---------------------------------

  async function handleSubmit(e) {
    e.preventDefault();

    setSubmitError("");
    setCreatedProduct(null);

    // Validate before making the API request
    if (!validateForm()) {
      return;
    }

    // Prepare the data to send to the API
    const newProduct = {
      title: formData.title.trim(),
      price: Number(formData.price),
      category: formData.category.trim(),
    };

    try {
      setLoading(true);

      const response = await fetch("https://dummyjson.com/products/add", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(newProduct),
      });

      // Check HTTP response status
      if (!response.ok) {
        throw new Error(`Request failed with status: ${response.status}`);
      }

      // Parse API response
      const data = await response.json();

      // Store response in React state
      setCreatedProduct(data);

      // Reset form after successful submission
      setFormData({
        title: "",
        price: "",
        category: "",
      });

      setErrors({});
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  // ---------------------------------
  // JSX
  // ---------------------------------

  return (
    <div style={{ maxWidth: "500px", margin: "40px auto" }}>
      <h1>Add Product</h1>

      <form onSubmit={handleSubmit} noValidate>
        {/* PRODUCT TITLE */}

        <div>
          <label>Product Title</label>

          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter product title"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "title-error" : undefined}
          />

          {errors.title && (
            <p id="title-error" style={{ color: "red" }}>
              {errors.title}
            </p>
          )}
        </div>

        {/* PRODUCT PRICE */}

        <div>
          <label>Product Price</label>

          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            placeholder="Enter product price"
            min="0"
            step="0.01"
            aria-invalid={Boolean(errors.price)}
            aria-describedby={errors.price ? "price-error" : undefined}
          />

          {errors.price && (
            <p id="price-error" style={{ color: "red" }}>
              {errors.price}
            </p>
          )}
        </div>

        {/* PRODUCT CATEGORY */}

        <div>
          <label>Product Category</label>

          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            placeholder="Enter category"
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? "category-error" : undefined}
          />

          {errors.category && (
            <p id="category-error" style={{ color: "red" }}>
              {errors.category}
            </p>
          )}
        </div>

        {/* SUBMIT BUTTON */}

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Add Product"}
        </button>
      </form>

      {/* API ERROR */}

      {submitError && <p style={{ color: "red" }}>API Error: {submitError}</p>}

      {/* SUCCESS RESPONSE */}

      {createdProduct && (
        <div>
          <h2>Product Added Successfully!</h2>

          <p>ID: {createdProduct.id}</p>
          <p>Title: {createdProduct.title}</p>
          <p>Price: ${createdProduct.price}</p>
          <p>Category: {createdProduct.category}</p>
        </div>
      )}
    </div>
  );
}

```