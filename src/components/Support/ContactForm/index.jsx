import React, { useState } from "react";
import { FaEnvelope, FaPaperPlane } from "react-icons/fa";
import "./contactForm.css";

export default function ContactForm() {
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    console.log("Support message submitted:", message);

    // connect this to the backend later.

    setMessage("");
  }

  return (
    <section className="contact-card">
      <div className="contact-heading">
        <FaEnvelope className="contact-icon" />

        <div>
          <h2>Contact us</h2>
          <p>
            Send us a message and our support team will get back to you by email
            using the address registered to your account.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <label htmlFor="message">Your message</label>

        <textarea
          id="message"
          name="message"
          placeholder="How can we help?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows="6"
          required
        />

        <button type="submit" className="send-message-button">
          <FaPaperPlane />
          Send message
        </button>
      </form>
    </section>
  );
}
