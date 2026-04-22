import { useState, useCallback } from "react";
import { Trash2, Plus, Download, FileText } from "lucide-react";

const PRODUCTS = [
  { name: "Pet Coke", price: 4500 },
  { name: "Peach", price: 6200 },
  { name: "Fearless", price: 5000 },
  { name: "Predator", price: 5000 },
  { name: "Reaktor", price: 4200 },
  { name: "Cheetah", price: 3600 },
  { name: "Nutri Milk", price: 5500 },
  { name: "Dudu Yoghurt", price: 6800 },
  { name: "Yugo", price: 6900 },
  { name: "Monster", price: 21500 },
  { name: "Pop Power", price: 2800 },
  { name: "Pop Cola", price: 2250 },
  { name: "Lacasera Small", price: 2800 },
  { name: "Lacasera Big", price: 4200 },
  { name: "Planet Small", price: 2500 },
  { name: "Planet Big", price: 4200 },
  { name: "Maltina Can", price: 11800 },
  { name: "Malt Pet", price: 5200 },
  { name: "Malta Guinness", price: 11800 },
];

interface OrderItem {
  productIdx: number;
  qtyStr: string; // raw input string so user can clear and retype freely
}

function getQty(item: OrderItem): number {
  const n = parseInt(item.qtyStr, 10);
  return isNaN(n) || n < 1 ? 0 : n;
}

function fmt(n: number) {
  return "₦" + Number(n).toLocaleString("en-NG");
}

function fmtDate(d: string) {
  if (!d) return "—";
  const [y, m, day] = d.split("-");
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${day} ${months[+m - 1]} ${y}`;
}

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

function dueDateISO() {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().split("T")[0];
}

export default function InvoicePage() {
  const [invNum, setInvNum] = useState("INV-001");
  const [invDate, setInvDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(dueDateISO());
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custLocation, setCustLocation] = useState("");
  const [discount, setDiscount] = useState("");
  const [deposit, setDeposit] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<OrderItem[]>([{ productIdx: 0, qtyStr: "1" }]);

  const addItem = useCallback(() => {
    setItems((prev) => [...prev, { productIdx: 0, qtyStr: "1" }]);
  }, []);

  const removeItem = useCallback((idx: number) => {
    setItems((prev) => prev.length === 1 ? prev : prev.filter((_, i) => i !== idx));
  }, []);

  const updateProduct = useCallback((idx: number, val: number) => {
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, productIdx: val } : item));
  }, []);

  const updateQtyStr = useCallback((idx: number, val: string) => {
    // Only allow digits (no minus, no decimal)
    const sanitized = val.replace(/[^0-9]/g, "");
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, qtyStr: sanitized } : item));
  }, []);

  const handleQtyBlur = useCallback((idx: number) => {
    // On blur, if empty or 0, reset to "1"
    setItems((prev) => prev.map((item, i) => {
      if (i !== idx) return item;
      const n = parseInt(item.qtyStr, 10);
      return { ...item, qtyStr: (!n || n < 1) ? "1" : String(n) };
    }));
  }, []);

  const discountNum = parseFloat(discount) || 0;
  const depositNum = parseFloat(deposit) || 0;

  const subtotal = items.reduce((s, item) => {
    return s + PRODUCTS[item.productIdx].price * getQty(item);
  }, 0);
  const total = subtotal - discountNum;
  const balance = total - depositNum;

  const handlePrint = () => window.print();

  return (
    <div style={{ fontFamily: "'Jost', sans-serif", background: "#111", minHeight: "100vh" }}>

      {/* ===== FORM PANEL ===== */}
      <div
        className="no-print"
        style={{
          background: "#1A1A1A",
          borderBottom: "1px solid rgba(201,168,76,0.2)",
          padding: "28px 24px",
        }}
      >
        {/* Brand header */}
        <div style={{ marginBottom: "4px" }}>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem", fontWeight: 700, color: "#C9A84C", letterSpacing: "2px", margin: 0 }}>
            Emerson Global
          </h1>
          <p style={{ fontSize: "0.63rem", color: "#888", letterSpacing: "2px", textTransform: "uppercase", marginTop: "3px" }}>
            Invoice Generator
          </p>
        </div>

        {/* Responsive form grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0 32px" }}>

          {/* Column 1: Invoice + Customer */}
          <div>
            <SectionLabel>Invoice Details</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <FieldWrap label="Invoice No.">
                <input
                  data-testid="input-invoice-number"
                  type="text"
                  value={invNum}
                  onChange={(e) => setInvNum(e.target.value)}
                  style={inputStyle}
                />
              </FieldWrap>
              <FieldWrap label="Date">
                <input
                  data-testid="input-inv-date"
                  type="date"
                  value={invDate}
                  onChange={(e) => setInvDate(e.target.value)}
                  style={inputStyle}
                />
              </FieldWrap>
            </div>
            <FieldWrap label="Due Date">
              <input
                data-testid="input-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={inputStyle}
              />
            </FieldWrap>

            <SectionLabel>Customer Details</SectionLabel>
            <FieldWrap label="Customer Name">
              <input
                data-testid="input-customer-name"
                type="text"
                placeholder="e.g. Amina Bello"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                style={inputStyle}
              />
            </FieldWrap>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <FieldWrap label="Phone">
                <input
                  data-testid="input-customer-phone"
                  type="text"
                  placeholder="08012345678"
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  style={inputStyle}
                />
              </FieldWrap>
              <FieldWrap label="Location">
                <input
                  data-testid="input-customer-location"
                  type="text"
                  placeholder="e.g. Kano"
                  value={custLocation}
                  onChange={(e) => setCustLocation(e.target.value)}
                  style={inputStyle}
                />
              </FieldWrap>
            </div>
          </div>

          {/* Column 2: Items */}
          <div>
            <SectionLabel>Order Items</SectionLabel>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 90px 36px", gap: "6px", marginBottom: "6px" }}>
              <span style={colHdrStyle}>Product</span>
              <span style={{ ...colHdrStyle, textAlign: "center" }}>Cartons</span>
              <span />
            </div>

            {items.map((item, i) => (
              <div
                key={i}
                data-testid={`row-item-${i}`}
                style={{ display: "grid", gridTemplateColumns: "2fr 90px 36px", gap: "6px", marginBottom: "8px", alignItems: "center" }}
              >
                <select
                  data-testid={`select-product-${i}`}
                  value={item.productIdx}
                  onChange={(e) => updateProduct(i, +e.target.value)}
                  style={{ ...inputStyle, padding: "8px 10px", fontSize: "0.8rem" }}
                >
                  {PRODUCTS.map((p, pi) => (
                    <option key={pi} value={pi} style={{ background: "#2A2A2A" }}>
                      {p.name} — ₦{p.price.toLocaleString()}/ctn
                    </option>
                  ))}
                </select>

                <input
                  data-testid={`input-qty-${i}`}
                  type="text"
                  inputMode="numeric"
                  value={item.qtyStr}
                  onChange={(e) => updateQtyStr(i, e.target.value)}
                  onBlur={() => handleQtyBlur(i)}
                  style={{ ...inputStyle, padding: "8px 10px", fontSize: "0.88rem", textAlign: "center" }}
                />

                <button
                  data-testid={`button-remove-item-${i}`}
                  onClick={() => removeItem(i)}
                  disabled={items.length === 1}
                  style={{
                    width: "36px",
                    height: "36px",
                    background: "none",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "4px",
                    color: items.length === 1 ? "#333" : "#888",
                    cursor: items.length === 1 ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}

            <button
              data-testid="button-add-item"
              onClick={addItem}
              style={{
                width: "100%",
                background: "none",
                border: "1px dashed #C9A84C",
                color: "#C9A84C",
                borderRadius: "4px",
                padding: "8px",
                fontFamily: "'Jost', sans-serif",
                fontSize: "0.8rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                marginTop: "4px",
              }}
            >
              <Plus size={14} /> Add Product
            </button>
          </div>

          {/* Column 3: Summary + Notes + Button */}
          <div>
            <SectionLabel>Summary</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <FieldWrap label="Discount (₦)">
                <input
                  data-testid="input-discount"
                  type="text"
                  inputMode="numeric"
                  value={discount}
                  placeholder="0"
                  onChange={(e) => setDiscount(e.target.value.replace(/[^0-9.]/g, ""))}
                  style={inputStyle}
                />
              </FieldWrap>
              <FieldWrap label="Deposit Paid (₦)">
                <input
                  data-testid="input-deposit"
                  type="text"
                  inputMode="numeric"
                  value={deposit}
                  placeholder="0"
                  onChange={(e) => setDeposit(e.target.value.replace(/[^0-9.]/g, ""))}
                  style={inputStyle}
                />
              </FieldWrap>
            </div>
            <FieldWrap label="Notes">
              <textarea
                data-testid="textarea-notes"
                placeholder="e.g. Thank you for your order! Delivery within 24 hours."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </FieldWrap>

            <button
              data-testid="button-download-pdf"
              onClick={handlePrint}
              style={{
                width: "100%",
                background: "#C9A84C",
                color: "#0D0D0D",
                border: "none",
                borderRadius: "5px",
                padding: "12px",
                fontFamily: "'Jost', sans-serif",
                fontSize: "0.84rem",
                fontWeight: 500,
                letterSpacing: "2px",
                textTransform: "uppercase",
                cursor: "pointer",
                marginTop: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              <Download size={15} /> Download PDF Invoice
            </button>
          </div>

        </div>
      </div>

      {/* ===== PREVIEW PANEL ===== */}
      <div
        style={{
          background: "#1C1C1C",
          padding: "32px 24px",
        }}
      >
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <FileText size={14} style={{ color: "#888" }} />
            <span style={{ fontSize: "0.63rem", letterSpacing: "3px", textTransform: "uppercase", color: "#888" }}>
              Live Preview
            </span>
          </div>
          <button
            data-testid="button-download-top"
            onClick={handlePrint}
            style={{
              background: "#C9A84C",
              color: "#0D0D0D",
              border: "none",
              borderRadius: "4px",
              padding: "7px 16px",
              fontFamily: "'Jost', sans-serif",
              fontSize: "0.72rem",
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <Download size={12} /> Download PDF
          </button>
        </div>

        {/* INVOICE DOCUMENT */}
        <div
          data-testid="invoice-preview"
          className="print-full"
          style={{
            background: "white",
            color: "#1A1A1A",
            padding: "48px",
            borderRadius: "2px",
            maxWidth: "700px",
            margin: "0 auto",
            boxShadow: "0 8px 40px rgba(0,0,0,0.5)",
            fontFamily: "'Jost', sans-serif",
          }}
        >
          {/* Invoice header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px", paddingBottom: "20px", borderBottom: "3px solid #0D0D0D" }}>
            <div>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.75rem", fontWeight: 700, color: "#C9A84C", letterSpacing: "1px", margin: 0 }}>
                Emerson Global
              </h2>
              <div style={{ fontSize: "0.7rem", color: "#888", letterSpacing: "1px", marginTop: "2px" }}>
                Trade · Retail · E-Commerce
              </div>
              <div style={{ fontSize: "0.76rem", color: "#444", marginTop: "10px", lineHeight: 1.75 }}>
                09060584228<br />
                Maiduguri, Borno, Nigeria<br />
                RC No. 9486752
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "2.4rem", fontWeight: 700, color: "#0D0D0D", textTransform: "uppercase", letterSpacing: "3px", lineHeight: 1 }}>
                Invoice
              </div>
              <div data-testid="text-invoice-number" style={{ fontSize: "0.73rem", color: "#C9A84C", letterSpacing: "1px", marginTop: "6px" }}>
                #{invNum}
              </div>
              <div style={{ fontSize: "0.73rem", color: "#888", marginTop: "4px", lineHeight: 1.6 }}>
                Date: {fmtDate(invDate)}<br />
                Due: {fmtDate(dueDate)}
              </div>
            </div>
          </div>

          {/* Parties */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px", marginBottom: "32px" }}>
            <div>
              <div style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#C9A84C", marginBottom: "6px" }}>Billed To</div>
              <div data-testid="text-customer-name" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.1rem", fontWeight: 600, color: "#0D0D0D", marginBottom: "3px" }}>
                {custName || "Customer Name"}
              </div>
              <div style={{ fontSize: "0.76rem", color: "#555", lineHeight: 1.65 }}>
                {custPhone && <span>{custPhone}<br /></span>}
                {custLocation && <span>{custLocation}</span>}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#C9A84C", marginBottom: "6px" }}>From</div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.1rem", fontWeight: 600, color: "#0D0D0D", marginBottom: "3px" }}>
                Emerson Global Enterprises
              </div>
              <div style={{ fontSize: "0.76rem", color: "#555", lineHeight: 1.65 }}>
                CAC Registered Business<br />
                RC No. 9486752
              </div>
            </div>
          </div>

          {/* Items table */}
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "24px" }}>
            <thead>
              <tr>
                {["Product", "Quantity", "Unit Price", "Amount"].map((h, i) => (
                  <th
                    key={h}
                    style={{
                      fontSize: "0.6rem",
                      letterSpacing: "2px",
                      textTransform: "uppercase",
                      color: "#888",
                      padding: "8px 0",
                      borderBottom: "1px solid #E0D8CC",
                      textAlign: i === 0 ? "left" : "right",
                      fontWeight: 500,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                const p = PRODUCTS[item.productIdx];
                const qty = getQty(item);
                const amount = p.price * qty;
                return (
                  <tr key={i} data-testid={`row-invoice-item-${i}`}>
                    <td style={{ padding: "11px 0", borderBottom: "1px solid #F0EBE3", fontSize: "0.84rem", color: "#1A1A1A", fontWeight: 500 }}>{p.name}</td>
                    <td style={{ padding: "11px 0", borderBottom: "1px solid #F0EBE3", fontSize: "0.84rem", color: "#444", textAlign: "right" }}>
                      {qty} carton{qty !== 1 ? "s" : ""}
                    </td>
                    <td style={{ padding: "11px 0", borderBottom: "1px solid #F0EBE3", fontSize: "0.84rem", color: "#444", textAlign: "right" }}>{fmt(p.price)}</td>
                    <td style={{ padding: "11px 0", borderBottom: "1px solid #F0EBE3", fontSize: "0.84rem", color: "#444", textAlign: "right" }}>{fmt(amount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Totals */}
          <div style={{ marginLeft: "auto", width: "230px" }}>
            <div style={totRowStyle}>
              <span>Subtotal</span>
              <span data-testid="text-subtotal">{fmt(subtotal)}</span>
            </div>
            {discountNum > 0 && (
              <div style={totRowStyle}>
                <span>Discount</span>
                <span data-testid="text-discount">− {fmt(discountNum)}</span>
              </div>
            )}
            {depositNum > 0 && (
              <div style={totRowStyle}>
                <span>Deposit Paid</span>
                <span data-testid="text-deposit">− {fmt(depositNum)}</span>
              </div>
            )}
            <div style={{ ...totRowStyle, borderTop: "2px solid #0D0D0D", marginTop: "8px", paddingTop: "10px", fontFamily: "'Cormorant Garamond', serif", fontSize: "1.12rem", fontWeight: 700, color: "#0D0D0D" }}>
              <span>Balance Due</span>
              <span data-testid="text-balance">{fmt(balance)}</span>
            </div>
          </div>

          {/* Payment details */}
          <div style={{ marginTop: "32px", paddingTop: "18px", borderTop: "1px solid #E0D8CC" }}>
            <div style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#C9A84C", marginBottom: "8px" }}>Payment Details</div>
            <div style={{ fontSize: "0.78rem", color: "#444", lineHeight: 1.8 }}>
              Bank: <strong>OPay</strong>&nbsp;&nbsp;|&nbsp;&nbsp;Account Name: <strong>Emmanuel Daniel</strong>
            </div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.3rem", fontWeight: 700, color: "#0D0D0D", letterSpacing: "2px", marginTop: "4px" }}>
              9060584228
            </div>
          </div>

          {/* Notes */}
          {notes && (
            <div style={{ marginTop: "20px", background: "#F7F4EF", borderRadius: "3px", padding: "14px 16px" }}>
              <div style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#888", marginBottom: "5px" }}>Notes</div>
              <p style={{ fontSize: "0.78rem", color: "#555", lineHeight: 1.65, margin: 0 }}>{notes}</p>
            </div>
          )}

          {/* Footer */}
          <div style={{ marginTop: "28px", textAlign: "center", fontSize: "0.68rem", color: "#aaa", letterSpacing: "1px" }}>
            Emerson Global Enterprises · RC No. 9486752 · Maiduguri, Nigeria
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: "0.62rem", letterSpacing: "3px", textTransform: "uppercase", color: "#C9A84C", margin: "18px 0 10px", paddingBottom: "6px", borderBottom: "1px solid rgba(201,168,76,0.2)" }}>
      {children}
    </div>
  );
}

function FieldWrap({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "10px" }}>
      <label style={{ display: "block", fontSize: "0.65rem", letterSpacing: "1px", textTransform: "uppercase", color: "#888", marginBottom: "5px" }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "#2A2A2A",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "5px",
  padding: "9px 12px",
  fontFamily: "'Jost', sans-serif",
  fontSize: "0.86rem",
  color: "#E8E4DC",
  outline: "none",
};

const colHdrStyle: React.CSSProperties = {
  fontSize: "0.6rem",
  letterSpacing: "1.5px",
  textTransform: "uppercase",
  color: "#888",
};

const totRowStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  padding: "5px 0",
  fontSize: "0.82rem",
  color: "#555",
};
