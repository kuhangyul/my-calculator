import { useState, useEffect } from "react";

const buttons = [
  { label: "C",   type: "clear"   },
  { label: "+/-", type: "sign"    },
  { label: "%",   type: "percent" },
  { label: "÷",   type: "op", value: "/" },
  { label: "7",   type: "num" },
  { label: "8",   type: "num" },
  { label: "9",   type: "num" },
  { label: "×",   type: "op", value: "*" },
  { label: "4",   type: "num" },
  { label: "5",   type: "num" },
  { label: "6",   type: "num" },
  { label: "−",   type: "op", value: "-" },
  { label: "1",   type: "num" },
  { label: "2",   type: "num" },
  { label: "3",   type: "num" },
  { label: "+",   type: "op", value: "+" },
  { label: "0",   type: "num", wide: true },
  { label: ".",   type: "dot" },
  { label: "=",   type: "eq",  wide: true },
];

export default function App() {
  const [current, setCurrent]   = useState("0");
  const [prev, setPrev]         = useState("");
  const [operator, setOperator] = useState("");
  const [justEq, setJustEq]     = useState(false);
  const [activeKey, setActiveKey] = useState(null);

  const calculate = (a, b, op) => {
    const result = { "+": a + b, "-": a - b, "*": a * b, "/": a / b }[op];
    return parseFloat(result.toFixed(10)).toString();
  };

  const handle = (btn) => {
    if (btn.type === "num") {
      if (justEq) { setCurrent(btn.label); setJustEq(false); return; }
      setCurrent(c => c === "0" ? btn.label : c.length < 12 ? c + btn.label : c);
    } else if (btn.type === "dot") {
      if (!current.includes(".")) setCurrent(c => c + ".");
    } else if (btn.type === "clear") {
      setCurrent("0"); setPrev(""); setOperator(""); setJustEq(false);
    } else if (btn.type === "sign") {
      setCurrent(c => String(-parseFloat(c)));
    } else if (btn.type === "percent") {
      setCurrent(c => String(parseFloat(c) / 100));
    } else if (btn.type === "op") {
      if (operator && !justEq) {
        const result = calculate(parseFloat(prev), parseFloat(current), operator);
        setPrev(result); setCurrent("0"); setOperator(btn.value); setJustEq(false);
      } else {
        setPrev(current); setCurrent("0"); setOperator(btn.value); setJustEq(false);
      }
    } else if (btn.type === "eq") {
      if (!operator) return;
      const result = calculate(parseFloat(prev), parseFloat(current), operator);
      setCurrent(result); setPrev(""); setOperator(""); setJustEq(true);
    }
  };

  // 키보드 입력 처리
  useEffect(() => {
    const keyMap = {
      "0": { type: "num", label: "0" },
      "1": { type: "num", label: "1" },
      "2": { type: "num", label: "2" },
      "3": { type: "num", label: "3" },
      "4": { type: "num", label: "4" },
      "5": { type: "num", label: "5" },
      "6": { type: "num", label: "6" },
      "7": { type: "num", label: "7" },
      "8": { type: "num", label: "8" },
      "9": { type: "num", label: "9" },
      ".": { type: "dot",     label: "." },
      "+": { type: "op",      label: "+",  value: "+" },
      "-": { type: "op",      label: "−",  value: "-" },
      "*": { type: "op",      label: "×",  value: "*" },
      "/": { type: "op",      label: "÷",  value: "/" },
      "Enter": { type: "eq",  label: "=" },
      "=":     { type: "eq",  label: "=" },
      "Escape":{ type: "clear", label: "C" },
      "Backspace": { type: "backspace", label: "⌫" },
    };

    const onKeyDown = (e) => {
      const btn = keyMap[e.key];
      if (!btn) return;
      e.preventDefault();
      setActiveKey(btn.label);
      if (btn.type === "backspace") {
        setCurrent(c => c.length > 1 ? c.slice(0, -1) : "0");
      } else {
        handle(btn);
      }
    };

    const onKeyUp = () => setActiveKey(null);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [current, prev, operator, justEq]);

  const opSymbol = { "/": "÷", "*": "×", "-": "−", "+": "+" };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f0f1a" }}>
      <div style={{ background: "#1a1a2e", borderRadius: 20, padding: 24, width: 280, boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>

        {/* 디스플레이 */}
        <div style={{ background: "#0f0f1a", borderRadius: 12, padding: "16px 20px", marginBottom: 16, textAlign: "right" }}>
          <div style={{ fontSize: 13, color: "#666", minHeight: 18, fontFamily: "monospace" }}>
            {prev}{operator ? " " + opSymbol[operator] + " " : ""}
          </div>
          <div style={{ fontSize: 32, color: "#fff", fontFamily: "monospace", fontWeight: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {current}
          </div>
        </div>

        {/* 키보드 힌트 */}
        <div style={{ textAlign: "center", fontSize: 11, color: "#444", marginBottom: 12 }}>
          키보드 숫자 · 기호 · Enter · Esc 사용 가능
        </div>

        {/* 버튼 그리드 */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
          {buttons.map((btn, i) => {
            const isOp    = btn.type === "op";
            const isEq    = btn.type === "eq";
            const isClear = btn.type === "clear" || btn.type === "sign" || btn.type === "percent";
            const bg    = isEq ? "#7c3aed" : isOp ? "#3d3d6b" : "#2a2a3e";
            const color = isEq ? "#fff"    : isOp ? "#a78bfa" : isClear ? "#f87171" : "#fff";
            const isActive = activeKey === btn.label;
            return (
              <button
                key={i}
                onClick={() => handle(btn)}
                style={{
                  gridColumn: btn.wide ? "span 2" : undefined,
                  background: isActive ? (isEq ? "#6d28d9" : "#4a4a7a") : bg,
                  color, border: "none", borderRadius: 10,
                  padding: "16px 0", fontSize: 18, fontWeight: 500, cursor: "pointer",
                  transition: "background 0.1s, transform 0.1s",
                  transform: isActive ? "scale(0.95)" : "scale(1)",
                }}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}