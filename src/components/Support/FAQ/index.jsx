import React, { useState } from "react";
import { FaQuestionCircle, FaChevronDown } from "react-icons/fa";
import "./faq.css";

const faqItems = [
  {
    question: "What is DyslexSea?",
    answer:
      "DyslexSea is a reading support application designed to make reading and working with documents easier through accessible reading tools and personalised settings.",
  },
  {
    question: "How do I add a word to my dictionary?",
    answer:
      "Open a document, select an unfamiliar word and choose the Add to Dictionary option. The word will then appear in your personal dictionary.",
  },
  {
    question: "Can I change the reading settings?",
    answer:
      "Yes. You can personalise the reading experience using the available display and reading settings.",
  },
  {
    question: "What file types are supported?",
    answer:
      "Currently, DyslexSea supports PDF documents. Additional file formats may be supported in future updates.",
  },
  {
    question: "Is my data kept private and secure?",
    answer:
      "Your documents and personal information should only be handled in accordance with DyslexSea's privacy and security practices. Please refer to the privacy policy for more information.",
  },
];

export default function FAQ() {
  const [activeIndex, setActiveIndex] = useState(null);

  function toggleQuestion(index) {
    setActiveIndex(activeIndex === index ? null : index);
  }

  return (
    <section className="faq-card">
      <div className="faq-heading">
        <FaQuestionCircle className="faq-icon" />

        <div>
          <h2>Frequently Asked Questions</h2>
          <p>Find quick answers to the most common questions.</p>
        </div>
      </div>

      <div className="faq-list">
        {faqItems.map((item, index) => (
          <div className="faq-item" key={index}>
            <button
              className="faq-question"
              onClick={() => toggleQuestion(index)}
              aria-expanded={activeIndex === index}
            >
              <span>{item.question}</span>

              <FaChevronDown
                className={activeIndex === index ? "rotated" : ""}
              />
            </button>

            {activeIndex === index && (
              <div className="faq-answer">
                <p>{item.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
