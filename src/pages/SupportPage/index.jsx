import React from "react";
import "./supportPage.css";
// import { ContactForm, FAQ } from "../../components";
import ContactForm from "../../components/Support/ContactForm";
import FAQ from "../../components/Support/FAQ";
import BackLink from "../../components/Backlink";

export default function Support() {
  return (
    <main className="support-layout">
      <BackLink />
      <div className="support-page">
        <div className="support-heading">
          <h1>Support</h1>
          <p>Get help, find answers, or get in touch with us.</p>
        </div>

        <div className="support-content">
          <ContactForm />
          <FAQ />
        </div>
      </div>
    </main>
  );
}
