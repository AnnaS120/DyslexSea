import React, { useState } from "react";
import { FaEnvelope, FaPaperPlane, FaCheckCircle } from "react-icons/fa";
import "./contactForm.css";

export default function ContactForm() {
  const [message, setMessage] = useState("");
  const [isSent, setIsSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();

    // Temporary frontend submission.
    // We will connect this to the backend later.
    console.log("Support message submitted:", message);

    setMessage("");
    setIsSent(true);
  }

  function handleNewMessage() {
    setIsSent(false);
  }

  return (
    <section className="contact-card">
      {isSent ? (
        <div className="message-success">
          <FaCheckCircle className="success-icon" />

          <h2>Message sent!</h2>

          <p>
            Thank you for contacting us. Our support team will get back to you
            by email using the address registered to your account.
          </p>

          <button
            type="button"
            className="send-message-button"
            onClick={handleNewMessage}
          >
            Send another message
          </button>
        </div>
      ) : (
        <>
          <div className="contact-heading">
            <FaEnvelope className="contact-icon" />

            <div>
              <h2>Contact us</h2>
              <p>
                Send us a message and our support team will get back to you by
                email using the address registered to your account.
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
        </>
      )}
    </section>
  );
}
