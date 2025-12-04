import "./Keyboard.css";
import React from "react";

export default function Keyboard({ keyboard, func, keyRef, ROWS }) {
  const getKeyColor = (letter) => {
    const objKey = keyboard.find((item) => item.letter === letter);
    if (objKey) {
      if (objKey.status === "Found") return "rgb(1, 88, 0)";
      if (objKey.status === "Partially Found") return "rgb(216, 176, 17)";
      if (objKey.status === "Not Found") return "rgb(0, 0, 0)";
    }
    return "#555"; // default color
  };

  return (
    <div className="keyboard">
      <div className="row">
        <div className="key space"></div>
      </div>

      {ROWS.map((row, rowIndex) => (
        <div className="row" key={rowIndex}>
          {rowIndex === 2 && (
            <div
              className="key wide"
              onClick={() => func({ key: "BACKSPACE" })}
            >
              Delete
            </div>
          )}
          {row.map((letter, i) => (
            <div
              key={letter}
              className="key"
              style={{ background: getKeyColor(letter) }}
              onClick={() => func({ key: letter })}
              ref={(el) => (keyRef.current[rowIndex][i] = el)}
            >
              {letter}
            </div>
          ))}
          {rowIndex === 2 && (
            <div className="key wide" onClick={() => func({ key: "ENTER" })}>
              Enter
            </div>
          )}
        </div>
      ))}

      <div className="row">
        <div className="key space"></div>
      </div>
    </div>
  );
}
