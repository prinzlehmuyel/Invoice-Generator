import { useState, useCallback, useEffect } from "react";
import { Trash2, Plus, Download, FileText, BarChart2, X } from "lucide-react";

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
  qtyStr: string;
}

interface SaleRecord {
  invNum: string;
  date: string;
  custName: string;
  custPhone: string;
  custLocation: string;
  items: string;
  subtotal: number;
  discount: number;
  deposit: number;
  balance: number;
  loggedAt: string;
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

function loadSales(): SaleRecord[] {
  try {
    return JSON.parse(localStorage.getItem("emerson_sales") || "[]");
  } catch {
    return [];
  }
}

function saveSales(records: SaleRecord[]) {
  localStorage.setItem("emerson_sales", JSON.stringify(records));
}

export default function InvoicePage() {
  const [activeTab, setActiveTab] = useState<"invoice" | "sales">("invoice");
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
  const [salesLog, setSalesLog] = useState<SaleRecord[]>(loadSales);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const discountNum = parseFloat(discount) || 0;
  const depositNum = parseFloat(deposit) || 0;
  const subtotal = items.reduce((s, item) => s + PRODUCTS[item.productIdx].price * getQty(item), 0);
  const total = subtotal - discountNum;
  const balance = total - depositNum;

  useEffect(() => {
    saveSales(salesLog);
  }, [salesLog]);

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
    const sanitized = val.replace(/[^0-9]/g, "");
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, qtyStr: sanitized } : item));
  }, []);

  const handleQtyBlur = useCallback((idx: number) => {
    setItems((prev) => prev.map((item, i) => {
      if (i !== idx) return item;
      const n = parseInt(item.qtyStr, 10);
      return { ...item, qtyStr: (!n || n < 1) ? "1" : String(n) };
    }));
  }, []);

  const handlePrint = () => window.print();

  const logAndDownload = () => {
    const itemsSummary = items.map(item => {
      const p = PRODUCTS[item.productIdx];
      return `${p.name} x${getQty(item)}`;
    }).join(", ");

    const record: SaleRecord = {
      invNum,
      date: invDate,
      custName: custName || "Unknown",
      custPhone,
      custLocation,
      items: itemsSummary,
      subtotal,
      discount: discountNum,
      deposit: depositNum,
      balance,
      loggedAt: new Date().toISOString(),
    };

    setSalesLog((prev) => [...prev, record]);

    window.print();

    // Auto-increment invoice number
    const match = invNum.match(/^(\D*)(\d+)$/);
    if (match) {
      const next = parseInt(match[2], 10) + 1;
      setInvNum(match[1] + String(next).padStart(match[2].length, "0"));
    }
  };

  const exportCSV = () => {
    if (salesLog.length === 0) return;
    const headers = ["Invoice #","Date","Customer","Phone","Location","Items","Subtotal","Discount","Deposit","Balance Due"];
    const rows = salesLog.map(r => [
      r.invNum, r.date, r.custName, r.custPhone, r.custLocation,
      r.items, r.subtotal, r.discount, r.deposit, r.balance
    ]);
    const totalRevenue = salesLog.reduce((s, r) => s + r.subtotal, 0);
    const totalDiscount = salesLog.reduce((s, r) => s + r.discount, 0);
    const totalDeposit = salesLog.reduce((s, r) => s + r.deposit, 0);
    const totalBalance = salesLog.reduce((s, r) => s + r.balance, 0);

    let csv = headers.join(",") + "\n";
    rows.forEach(row => {
      csv += row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",") + "\n";
    });
    csv += `"","","","","","TOTAL",${totalRevenue},${totalDiscount},${totalDeposit},${totalBalance}\n`;

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Emerson-Sales-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearSales = () => {
    setSalesLog([]);
    setShowClearConfirm(false);
  };

  const totalRevenue = salesLog.reduce((s, r) => s + r.subtotal, 0);
  const totalDiscount = salesLog.reduce((s, r) => s + r.discount, 0);
  const totalBalance = salesLog.reduce((s, r) => s + r.balance, 0);

  return (
    <div style={{ fontFamily: "'Jost', sans-serif", background: "#111", minHeight: "100vh" }}>

      {/* TABS */}
      <div className="no-print" style={{ display: "flex", borderBottom: "1px solid rgba(201,168,76,0.2)", background: "#1A1A1A" }}>
        <button
          data-testid="tab-invoice"
          onClick={() => setActiveTab("invoice")}
          style={{
            padding: "13px 26px",
            fontSize: "0.76rem",
            letterSpacing: "2px",
            textTransform: "uppercase",
            cursor: "pointer",
            background: "none",
            border: "none",
            borderBottom: activeTab === "invoice" ? "2px solid #C9A84C" : "2px solid transparent",
            color: activeTab === "invoice" ? "#C9A84C" : "#888",
            fontFamily: "'Jost', sans-serif",
            display: "flex",
            alignItems: "center",
            gap: "7px",
            transition: "all 0.2s",
          }}
        >
          <FileText size={14} /> Invoice
        </button>
        <button
          data-testid="tab-sales"
          onClick={() => setActiveTab("sales")}
          style={{
            padding: "13px 26px",
            fontSize: "0.76rem",
            letterSpacing: "2px",
            textTransform: "uppercase",
            cursor: "pointer",
            background: "none",
            border: "none",
            borderBottom: activeTab === "sales" ? "2px solid #C9A84C" : "2px solid transparent",
            color: activeTab === "sales" ? "#C9A84C" : "#888",
            fontFamily: "'Jost', sans-serif",
            display: "flex",
            alignItems: "center",
            gap: "7px",
            transition: "all 0.2s",
          }}
        >
          <BarChart2 size={14} /> Sales Log
          {salesLog.length > 0 && (
            <span style={{ background: "#C9A84C", color: "#0D0D0D", borderRadius: "10px", padding: "1px 7px", fontSize: "0.66rem" }}>
              {salesLog.length}
            </span>
          )}
        </button>
      </div>

      {/* ===== INVOICE TAB ===== */}
      {activeTab === "invoice" && (
        <div>
          {/* FORM */}
          <div
            className="no-print"
            style={{ background: "#1A1A1A", borderBottom: "1px solid rgba(201,168,76,0.2)", padding: "28px 24px" }}
          >
            <div style={{ marginBottom: "4px" }}>
              <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem", fontWeight: 700, color: "#C9A84C", letterSpacing: "2px", margin: 0 }}>
                Emerson Global
              </h1>
              <p style={{ fontSize: "0.63rem", color: "#888", letterSpacing: "2px", textTransform: "uppercase", marginTop: "3px" }}>
                Invoice Generator
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0 32px" }}>

              {/* Col 1: Invoice + Customer */}
              <div>
                <SectionLabel>Invoice Details</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <FieldWrap label="Invoice No.">
                    <input data-testid="input-invoice-number" type="text" value={invNum} onChange={(e) => setInvNum(e.target.value)} style={inputStyle} />
                  </FieldWrap>
                  <FieldWrap label="Date">
                    <input data-testid="input-inv-date" type="date" value={invDate} onChange={(e) => setInvDate(e.target.value)} style={inputStyle} />
                  </FieldWrap>
                </div>
                <FieldWrap label="Due Date">
                  <input data-testid="input-due-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} style={inputStyle} />
                </FieldWrap>

                <SectionLabel>Customer Details</SectionLabel>
                <FieldWrap label="Customer Name">
                  <input data-testid="input-customer-name" type="text" placeholder="e.g. Amina Bello" value={custName} onChange={(e) => setCustName(e.target.value)} style={inputStyle} />
                </FieldWrap>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <FieldWrap label="Phone">
                    <input data-testid="input-customer-phone" type="text" placeholder="08012345678" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} style={inputStyle} />
                  </FieldWrap>
                  <FieldWrap label="Location">
                    <input data-testid="input-customer-location" type="text" placeholder="e.g. Kano" value={custLocation} onChange={(e) => setCustLocation(e.target.value)} style={inputStyle} />
                  </FieldWrap>
                </div>
              </div>

              {/* Col 2: Order Items */}
              <div>
                <SectionLabel>Order Items</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 90px 36px", gap: "6px", marginBottom: "6px" }}>
                  <span style={colHdrStyle}>Product</span>
                  <span style={{ ...colHdrStyle, textAlign: "center" }}>Cartons</span>
                  <span />
                </div>
                {items.map((item, i) => (
                  <div key={i} data-testid={`row-item-${i}`} style={{ display: "grid", gridTemplateColumns: "2fr 90px 36px", gap: "6px", marginBottom: "8px", alignItems: "center" }}>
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
                      style={{ width: "36px", height: "36px", background: "none", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "4px", color: items.length === 1 ? "#333" : "#888", cursor: items.length === 1 ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <button
                  data-testid="button-add-item"
                  onClick={addItem}
                  style={{ width: "100%", background: "none", border: "1px dashed #C9A84C", color: "#C9A84C", borderRadius: "4px", padding: "8px", fontFamily: "'Jost', sans-serif", fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginTop: "4px" }}
                >
                  <Plus size={14} /> Add Product
                </button>
              </div>

              {/* Col 3: Summary + Buttons */}
              <div>
                <SectionLabel>Summary</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <FieldWrap label="Discount (₦)">
                    <input data-testid="input-discount" type="text" inputMode="numeric" value={discount} placeholder="0" onChange={(e) => setDiscount(e.target.value.replace(/[^0-9.]/g, ""))} style={inputStyle} />
                  </FieldWrap>
                  <FieldWrap label="Deposit Paid (₦)">
                    <input data-testid="input-deposit" type="text" inputMode="numeric" value={deposit} placeholder="0" onChange={(e) => setDeposit(e.target.value.replace(/[^0-9.]/g, ""))} style={inputStyle} />
                  </FieldWrap>
                </div>
                <FieldWrap label="Notes">
                  <textarea data-testid="textarea-notes" placeholder="e.g. Thank you! Delivery within 24 hours." value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} style={{ ...inputStyle, resize: "vertical" }} />
                </FieldWrap>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "8px" }}>
                  <button
                    data-testid="button-download-pdf"
                    onClick={handlePrint}
                    style={{ background: "#C9A84C", color: "#0D0D0D", border: "none", borderRadius: "5px", padding: "12px", fontFamily: "'Jost', sans-serif", fontSize: "0.8rem", fontWeight: 500, letterSpacing: "1.5px", textTransform: "uppercase", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "7px" }}
                  >
                    <Download size={14} /> Download PDF
                  </button>
                  <button
                    data-testid="button-log-download"
                    onClick={logAndDownload}
                    style={{ background: "#27ae60", color: "white", border: "none", borderRadius: "5px", padding: "12px", fontFamily: "'Jost', sans-serif", fontSize: "0.8rem", fontWeight: 500, letterSpacing: "1.5px", textTransform: "uppercase", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "7px" }}
                  >
                    ✅ Log & Download
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* PREVIEW */}
          <div style={{ background: "#1C1C1C", padding: "32px 24px" }}>
            <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <FileText size={14} style={{ color: "#888" }} />
                <span style={{ fontSize: "0.63rem", letterSpacing: "3px", textTransform: "uppercase", color: "#888" }}>Live Preview</span>
              </div>
              <button
                data-testid="button-download-top"
                onClick={handlePrint}
                style={{ background: "#C9A84C", color: "#0D0D0D", border: "none", borderRadius: "4px", padding: "7px 16px", fontFamily: "'Jost', sans-serif", fontSize: "0.72rem", letterSpacing: "1.5px", textTransform: "uppercase", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
              >
                <Download size={12} /> Download PDF
              </button>
            </div>

            {/* INVOICE DOCUMENT */}
            <div data-testid="invoice-preview" className="print-full" style={{ background: "white", color: "#1A1A1A", padding: "48px", borderRadius: "2px", maxWidth: "700px", margin: "0 auto", boxShadow: "0 8px 40px rgba(0,0,0,0.5)", fontFamily: "'Jost', sans-serif" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px", paddingBottom: "20px", borderBottom: "3px solid #0D0D0D" }}>
                <div>
                  <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.75rem", fontWeight: 700, color: "#C9A84C", letterSpacing: "1px", margin: 0 }}>Emerson Global</h2>
                  <div style={{ fontSize: "0.7rem", color: "#888", letterSpacing: "1px", marginTop: "2px" }}>Trade · Retail · E-Commerce</div>
                  <div style={{ fontSize: "0.76rem", color: "#444", marginTop: "10px", lineHeight: 1.75 }}>
                    09060584228<br />Maiduguri, Borno, Nigeria<br />RC No. 9486752
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "2.4rem", fontWeight: 700, color: "#0D0D0D", textTransform: "uppercase", letterSpacing: "3px", lineHeight: 1 }}>Invoice</div>
                  <div style={{ fontSize: "0.73rem", color: "#C9A84C", letterSpacing: "1px", marginTop: "6px" }}>#{invNum}</div>
                  <div style={{ fontSize: "0.73rem", color: "#888", marginTop: "4px", lineHeight: 1.6 }}>
                    Date: {fmtDate(invDate)}<br />Due: {fmtDate(dueDate)}
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px", marginBottom: "32px" }}>
                <div>
                  <div style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#C9A84C", marginBottom: "6px" }}>Billed To</div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.1rem", fontWeight: 600, color: "#0D0D0D", marginBottom: "3px" }}>{custName || "Customer Name"}</div>
                  <div style={{ fontSize: "0.76rem", color: "#555", lineHeight: 1.65 }}>
                    {custPhone && <span>{custPhone}<br /></span>}
                    {custLocation && <span>{custLocation}</span>}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#C9A84C", marginBottom: "6px" }}>From</div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.1rem", fontWeight: 600, color: "#0D0D0D", marginBottom: "3px" }}>Emerson Global Enterprises</div>
                  <div style={{ fontSize: "0.76rem", color: "#555", lineHeight: 1.65 }}>CAC Registered Business<br />RC No. 9486752</div>
                </div>
              </div>

              <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "24px" }}>
                <thead>
                  <tr>
                    {["Product", "Quantity", "Unit Price", "Amount"].map((h, i) => (
                      <th key={h} style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#888", padding: "8px 0", borderBottom: "1px solid #E0D8CC", textAlign: i === 0 ? "left" : "right", fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => {
                    const p = PRODUCTS[item.productIdx];
                    const qty = getQty(item);
                    return (
                      <tr key={i}>
                        <td style={{ padding: "11px 0", borderBottom: "1px solid #F0EBE3", fontSize: "0.84rem", color: "#1A1A1A", fontWeight: 500 }}>{p.name}</td>
                        <td style={{ padding: "11px 0", borderBottom: "1px solid #F0EBE3", fontSize: "0.84rem", color: "#444", textAlign: "right" }}>{qty} carton{qty !== 1 ? "s" : ""}</td>
                        <td style={{ padding: "11px 0", borderBottom: "1px solid #F0EBE3", fontSize: "0.84rem", color: "#444", textAlign: "right" }}>{fmt(p.price)}</td>
                        <td style={{ padding: "11px 0", borderBottom: "1px solid #F0EBE3", fontSize: "0.84rem", color: "#444", textAlign: "right" }}>{fmt(p.price * qty)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div style={{ marginLeft: "auto", width: "230px" }}>
                <div style={totRowStyle}><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
                {discountNum > 0 && <div style={totRowStyle}><span>Discount</span><span>− {fmt(discountNum)}</span></div>}
                {depositNum > 0 && <div style={totRowStyle}><span>Deposit Paid</span><span>− {fmt(depositNum)}</span></div>}
                <div style={{ ...totRowStyle, borderTop: "2px solid #0D0D0D", marginTop: "8px", paddingTop: "10px", fontFamily: "'Cormorant Garamond', serif", fontSize: "1.12rem", fontWeight: 700, color: "#0D0D0D" }}>
                  <span>Balance Due</span><span>{fmt(balance)}</span>
                </div>
              </div>

              <div style={{ marginTop: "32px", paddingTop: "18px", borderTop: "1px solid #E0D8CC" }}>
                <div style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#C9A84C", marginBottom: "8px" }}>Payment Details</div>
                <div style={{ fontSize: "0.78rem", color: "#444", lineHeight: 1.8 }}>Bank: <strong>OPay</strong>&nbsp;&nbsp;|&nbsp;&nbsp;Account Name: <strong>Emmanuel Daniel</strong></div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.3rem", fontWeight: 700, color: "#0D0D0D", letterSpacing: "2px", marginTop: "4px" }}>9060584228</div>
              </div>

              {notes && (
                <div style={{ marginTop: "20px", background: "#F7F4EF", borderRadius: "3px", padding: "14px 16px" }}>
                  <div style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#888", marginBottom: "5px" }}>Notes</div>
                  <p style={{ fontSize: "0.78rem", color: "#555", lineHeight: 1.65, margin: 0 }}>{notes}</p>
                </div>
              )}

              <div style={{ marginTop: "28px", textAlign: "center", fontSize: "0.68rem", color: "#aaa", letterSpacing: "1px" }}>
                Emerson Global Enterprises · RC No. 9486752 · Maiduguri, Nigeria
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== SALES LOG TAB ===== */}
      {activeTab === "sales" && (
        <div style={{ padding: "32px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.6rem", color: "#C9A84C", margin: 0 }}>Sales Log</h2>
              <p style={{ fontSize: "0.72rem", color: "#888", marginTop: "4px", letterSpacing: "1px" }}>{new Date().toDateString()}</p>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                data-testid="button-export-csv"
                onClick={exportCSV}
                disabled={salesLog.length === 0}
                style={{ background: "#27ae60", color: "white", border: "none", borderRadius: "5px", padding: "10px 18px", fontFamily: "'Jost', sans-serif", fontSize: "0.76rem", letterSpacing: "1.5px", textTransform: "uppercase", cursor: salesLog.length === 0 ? "not-allowed" : "pointer", opacity: salesLog.length === 0 ? 0.5 : 1 }}
              >
                ⬇ Export Excel
              </button>
              <button
                data-testid="button-clear-log"
                onClick={() => setShowClearConfirm(true)}
                disabled={salesLog.length === 0}
                style={{ background: "none", border: "1px solid rgba(255,255,255,0.1)", color: "#888", borderRadius: "5px", padding: "10px 16px", fontFamily: "'Jost', sans-serif", fontSize: "0.76rem", letterSpacing: "1px", textTransform: "uppercase", cursor: salesLog.length === 0 ? "not-allowed" : "pointer", opacity: salesLog.length === 0 ? 0.5 : 1 }}
              >
                Clear Log
              </button>
            </div>
          </div>

          {/* Confirm clear modal */}
          {showClearConfirm && (
            <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
              <div style={{ background: "#1A1A1A", border: "1px solid rgba(201,168,76,0.3)", borderRadius: "8px", padding: "32px", maxWidth: "380px", width: "90%", textAlign: "center" }}>
                <div style={{ fontSize: "1.8rem", marginBottom: "12px" }}>🗑</div>
                <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.3rem", color: "#E8E4DC", marginBottom: "8px" }}>Clear All Records?</h3>
                <p style={{ fontSize: "0.82rem", color: "#888", marginBottom: "24px" }}>This will permanently delete all {salesLog.length} sales records. This cannot be undone.</p>
                <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                  <button onClick={() => setShowClearConfirm(false)} style={{ background: "none", border: "1px solid rgba(255,255,255,0.15)", color: "#888", borderRadius: "5px", padding: "10px 20px", fontFamily: "'Jost', sans-serif", fontSize: "0.8rem", cursor: "pointer" }}>
                    Cancel
                  </button>
                  <button onClick={clearSales} style={{ background: "#c0392b", color: "white", border: "none", borderRadius: "5px", padding: "10px 20px", fontFamily: "'Jost', sans-serif", fontSize: "0.8rem", cursor: "pointer" }}>
                    Yes, Clear All
                  </button>
                </div>
                <button onClick={() => setShowClearConfirm(false)} style={{ position: "absolute", top: "12px", right: "12px", background: "none", border: "none", color: "#888", cursor: "pointer" }}><X size={16} /></button>
              </div>
            </div>
          )}

          {/* Summary Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "16px", marginBottom: "28px" }}>
            {[
              { label: "Total Invoices", value: String(salesLog.length) },
              { label: "Total Revenue", value: fmt(totalRevenue) },
              { label: "Total Discount", value: fmt(totalDiscount) },
              { label: "Balance Due", value: fmt(totalBalance) },
            ].map((card) => (
              <div key={card.label} style={{ background: "#1A1A1A", border: "1px solid rgba(201,168,76,0.2)", borderRadius: "8px", padding: "20px" }}>
                <div style={{ fontSize: "0.63rem", letterSpacing: "2px", textTransform: "uppercase", color: "#888", marginBottom: "8px" }}>{card.label}</div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.5rem", fontWeight: 700, color: "#C9A84C" }}>{card.value}</div>
              </div>
            ))}
          </div>

          {/* Sales Table */}
          {salesLog.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 20px", color: "#888" }}>
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>📋</div>
              <p style={{ fontSize: "1rem", marginBottom: "6px" }}>No sales recorded yet</p>
              <small style={{ fontSize: "0.8rem" }}>Fill an invoice and tap "Log & Download" to record a sale</small>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
                <thead>
                  <tr>
                    {["Invoice #","Date","Customer","Phone","Location","Items","Subtotal","Discount","Deposit","Balance"].map((h) => (
                      <th key={h} style={{ fontSize: "0.6rem", letterSpacing: "2px", textTransform: "uppercase", color: "#888", padding: "10px 12px", borderBottom: "1px solid rgba(201,168,76,0.2)", textAlign: "left", whiteSpace: "nowrap", fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...salesLog].reverse().map((r, i) => (
                    <tr key={i} data-testid={`row-sale-${i}`} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <td style={tdStyle}><span style={{ background: "rgba(201,168,76,0.15)", color: "#C9A84C", borderRadius: "4px", padding: "2px 8px", fontSize: "0.72rem" }}>{r.invNum}</span></td>
                      <td style={tdStyle}>{fmtDate(r.date)}</td>
                      <td style={tdStyle}>{r.custName}</td>
                      <td style={tdStyle}>{r.custPhone || "—"}</td>
                      <td style={tdStyle}>{r.custLocation || "—"}</td>
                      <td style={{ ...tdStyle, fontSize: "0.76rem", color: "#888", maxWidth: "200px" }}>{r.items}</td>
                      <td style={tdStyle}>{fmt(r.subtotal)}</td>
                      <td style={tdStyle}>{r.discount > 0 ? fmt(r.discount) : "—"}</td>
                      <td style={tdStyle}>{r.deposit > 0 ? fmt(r.deposit) : "—"}</td>
                      <td style={{ ...tdStyle, color: "#C9A84C", fontWeight: 500 }}>{fmt(r.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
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
      <label style={{ display: "block", fontSize: "0.65rem", letterSpacing: "1px", textTransform: "uppercase", color: "#888", marginBottom: "5px" }}>{label}</label>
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

const tdStyle: React.CSSProperties = {
  padding: "12px 12px",
  fontSize: "0.84rem",
  color: "#E8E4DC",
  verticalAlign: "top",
};
