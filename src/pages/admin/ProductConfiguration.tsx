import { useState } from "react";
import type { FormEvent } from "react";

export default function ProductConfiguration() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    try {
      const parsed = new URL(url);

      if (
        !["http:", "https:"].includes(parsed.protocol) ||
        parsed.username ||
        parsed.password
      ) {
        throw new Error("Invalid URL");
      }

      setMessage(
        "Configuration validated. Saving requires API integration."
      );
    } catch {
      setMessage(
        "Enter a valid product URL without embedded credentials."
      );
    }
  };

  return (
    <>
      <div className="md-heading">
        <div className="md-eyebrow">
          ADMIN CONFIGURATION
        </div>

        <h1>Configure product</h1>

        <p>
          Add an approved sandbox product for MetaMate.
        </p>
      </div>

      <form
        className="md-panel md-form"
        onSubmit={handleSubmit}
      >
        <label>
          Product name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter product name"
          />
        </label>

        <label>
          Product URL
          <input
            required
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://sandbox.example.com"
          />
        </label>

        <label>
          Product description
          <textarea
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
          />
        </label>

        <button className="md-primary" type="submit">
          Validate configuration
        </button>

        {message && <p role="status">{message}</p>}
      </form>
    </>
  );
}