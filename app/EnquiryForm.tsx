"use client";

import { useEffect, useState, FormEvent } from "react";

const ORDER_TYPES = [
  "Home order",
  "Gift box",
  "Weddings and parties",
  "Corporate bulk",
  "Café partnership",
];

export default function EnquiryForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState("Home order");
  const [quantity, setQuantity] = useState("");
  const [date, setDate] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onSelectItem = (e: Event) => {
      const item = (e as CustomEvent<string>).detail;
      if (item) {
        setOrderType("Home order");
        setQuantity((prev) => (prev ? prev : `1x ${item}`));
        setSubmitted(false);
      }
    };
    window.addEventListener("tiramisu:select-item", onSelectItem);
    return () => window.removeEventListener("tiramisu:select-item", onSelectItem);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const whatsappText = encodeURIComponent(
    `Hi Tiramisu by Tarannum! I'd like to enquire:\n` +
      `Name: ${name || "-"}\n` +
      `Phone: ${phone || "-"}\n` +
      `Order type: ${orderType}\n` +
      `Quantity: ${quantity || "-"}\n` +
      `Date: ${date || "-"}`
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#2E1B12]/15 bg-[#2E1B12]/[0.03] p-6 sm:p-8"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-name" className="text-sm font-medium text-[#2E1B12]">
            Name
          </label>
          <input
            id="enq-name"
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSubmitted(false);
            }}
            placeholder="Your name"
            className="h-11 rounded-xl border border-[#2E1B12]/20 bg-[#FAF3E8] px-3.5 text-sm text-[#2E1B12] placeholder:text-[#2E1B12]/45 focus:outline-none focus:border-[#8C3B1A]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-phone" className="text-sm font-medium text-[#2E1B12]">
            Phone
          </label>
          <input
            id="enq-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setSubmitted(false);
            }}
            placeholder="+91 98765 43210"
            className="h-11 rounded-xl border border-[#2E1B12]/20 bg-[#FAF3E8] px-3.5 text-sm text-[#2E1B12] placeholder:text-[#2E1B12]/45 focus:outline-none focus:border-[#8C3B1A]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-type" className="text-sm font-medium text-[#2E1B12]">
            Order type
          </label>
          <select
            id="enq-type"
            value={orderType}
            onChange={(e) => {
              setOrderType(e.target.value);
              setSubmitted(false);
            }}
            className="h-11 rounded-xl border border-[#2E1B12]/20 bg-[#FAF3E8] px-3 text-sm text-[#2E1B12] focus:outline-none focus:border-[#8C3B1A]"
          >
            {ORDER_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="enq-qty" className="text-sm font-medium text-[#2E1B12]">
            Quantity
          </label>
          <input
            id="enq-qty"
            type="text"
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value);
              setSubmitted(false);
            }}
            placeholder="e.g. 6 boxes"
            className="h-11 rounded-xl border border-[#2E1B12]/20 bg-[#FAF3E8] px-3.5 text-sm text-[#2E1B12] placeholder:text-[#2E1B12]/45 focus:outline-none focus:border-[#8C3B1A]"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="enq-date" className="text-sm font-medium text-[#2E1B12]">
            Date
          </label>
          <input
            id="enq-date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setSubmitted(false);
            }}
            className="h-11 rounded-xl border border-[#2E1B12]/20 bg-[#FAF3E8] px-3.5 text-sm text-[#2E1B12] focus:outline-none focus:border-[#8C3B1A]"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="px-6 py-3 rounded-full bg-[#8C3B1A] text-[#FAF3E8] text-sm font-semibold hover:bg-[#8C3B1A]/90 transition-colors cursor-pointer"
        >
          Send enquiry
        </button>

        <a
          href={`https://wa.me/?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 rounded-full border border-[#2E1B12]/30 text-[#2E1B12] text-sm font-semibold hover:border-[#2E1B12] transition-colors"
        >
          Message on WhatsApp
        </a>
      </div>

      {submitted && (
        <p className="mt-4 text-sm font-medium text-[#8C3B1A]">
          Thank you, {name || "friend"} — your enquiry is noted. You can also tap
          Message on WhatsApp above for an instant reply.
        </p>
      )}
    </form>
  );
}
