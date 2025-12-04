import "./Board.css";
import React, { useState, useEffect } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
export default React.memo(function Line({
  line,
  background,
  loading,
  animation,
  ref,
  index,
}) {
  const [background1, setBackground1] = useState(Array(5).fill("none"));
  useEffect(() => {
    line.forEach((_, i) => {
      setTimeout(() => {
        setBackground1((prev) => {
          const newArr = [...prev];
          newArr[i] = background[i];
          return newArr;
        });
      }, i * 100);
    });
  }, [line, background, loading, animation]);

  return (
    <>
      {!loading ? (
        <div className="line">
          {line.map((letter, i) => (
            <div
              key={i}
              className="tile"
              style={{
                animation: animation + " " + i * 0.1 + "s",
                backgroundColor: background1[i],
              }}
              ref={(el) => (ref.current[index][i] = el)}
            >
              {letter}
            </div>
          ))}
        </div>
      ) : (
        <div className="line">
          {line.map((_, i) => (
            <div className="tile">
              <Skeleton
                count={1}
                key={i}
                width={70}
                height={70}
                baseColor="#2c2c2c"
                highlightColor="#555"
                style={{ marginBottom: "7px" }}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
});
