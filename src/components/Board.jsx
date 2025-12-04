import { useState, useEffect, useRef } from "react";
import Line from "./Line.jsx";
import Keyboard from "./Keyboard.jsx";
const api = "/api/api/fe/wordle-words";
export default function Board() {
  const [word, setWord] = useState("");
  const [loading, setLoading] = useState(Array(6).fill(false));
  const boardRef = useRef(null);
  const keyboardRef = useRef(null);
  const popupRef = useRef(null);
  const keyRef = useRef(Array.from({ length: 3 }, () => Array(10).fill(null)));
  const tileRef = useRef(Array.from({ length: 6 }, () => Array(5).fill(null)));
  const ROWS = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"],
  ];

  const findWord = () => {
    if (word == "") {
      const fetchData = async () => {
        try {
          const response = await fetch(api);
          if (!response.ok) {
            c;
            throw new Error("Error connecting to api");
          }
          const data = await response.json();
          setWord(data[Math.floor(Math.random() * data.length)]);
        } catch (err) {
          console.log(err);
        }
      };

      fetchData();
    }
  };
  useEffect(findWord, [word]);

  const wordExists = async (userInput) => {
    try {
      setLoading((prev) => {
        const arr = [...prev];
        arr[currentRow] = true;
        return arr;
      });
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${userInput}`
      );

      setLoading((prev) => {
        const arr = [...prev];
        arr[currentRow] = false;
        return arr;
      });
      return response.ok;
    } catch (err) {
      console.log(err);
    }
  };

  const [win, setWin] = useState(false);
  const [inputCount, setInputCount] = useState(0);
  const [currentRow, setCurrentRow] = useState(0);
  const [letterArray, setLetterArray] = useState(
    Array.from({ length: 6 }, () => Array(5).fill(""))
  );

  const [successArray, setSuccessArray] = useState(
    Array.from({ length: 6 }, () => Array(5).fill("transparent"))
  );

  const [keyboard, setKeyboard] = useState([]);
  const [anim, setAnim] = useState(Array(6).fill("none"));

  const playAgain = () => {
    setWord("");
    boardRef.current.style.filter = "blur(0px)";
    keyboardRef.current.style.filter = "blur(0px)";
    popupRef.current.style.display = "none";
    setInputCount(0);
    setCurrentRow(0);
    setLetterArray(Array.from({ length: 6 }, () => Array(5).fill("")));
    setSuccessArray(
      Array.from({ length: 6 }, () => Array(5).fill("transparent"))
    );
    setKeyboard([]);
    setWin(false);
  };

  const blur = () => {
    setTimeout(() => {
      boardRef.current.style.filter = "blur(10px)";
      keyboardRef.current.style.filter = "blur(10px)";
      popupRef.current.style.display = "flex";
    }, 1000);
  };

  const check = (userWord = "") => {
    const arr = [...successArray[currentRow]];
    let arrK = [...keyboard];
    let counter = {};
    word.split("").forEach((w) => {
      const key = w;
      counter[key] = (counter[key] || 0) + 1;
    });

    for (let i = 0; i < 5; i++) {
      let status;
      if (userWord[i] !== word[i]) {
        arr[i] = "rgb(0, 0, 0)";
        status = "Not Found";
      }
      if (word.includes(userWord[i])) {
        if (counter[userWord[i]] > 0) {
          arr[i] = "rgb(216, 176, 17)";
          counter[[userWord[i]]]--;
        }
        status = "Partially Found";
      }
      if (userWord[i] == word[i]) {
        arr[i] = "rgb(1, 88, 0)";
        status = "Found";
      }

      const obj = {
        letter: userWord[i],
        status: status,
      };
      let letter = userWord[i];
      let idx;
      let exists = arrK.some((key, index) => {
        if (key.letter == letter) {
          idx = index;
          return true;
        } else {
          return false;
        }
      });
      if (exists) {
        if (status == "Found") {
          let arrKcopy = [...arrK];
          arrKcopy[idx].status = status;
          arrK = [...arrKcopy];
        }
      } else arrK.push(obj);
    }

    setKeyboard(() => {
      let newArr = [...arrK];
      let repeatIndex = [];
      for (let i = 0; i < arrK.length; i++) {
        for (let j = 0; j < arrK.length; j++) {
          if (i !== j) {
            if (newArr[i].letter == newArr[j].letter) {
              let index = i > j ? j : i;
              repeatIndex.push(index);
            }
          }
        }
      }
      newArr = newArr.filter((_, i) => {
        let state = true;

        for (let j = 0; j < repeatIndex.length; j++) {
          if (i == repeatIndex[j]) {
            state = false;
            break;
          }
        }

        return state;
      });
      return newArr;
    });

    setSuccessArray((prev) => {
      const newArray = [...prev];
      newArray[currentRow] = [...arr];
      return newArray;
    });

    const isWin = arr.every((el) => el === "rgb(1, 88, 0)");
    setWin(isWin);
    console.log(word);
  };

  const handleKeyDown = async (event) => {
    const key = event.key.toUpperCase();
    if (key == "BACKSPACE" && inputCount > 0) {
      setLetterArray((prev) => {
        const newArr = [...prev];
        newArr[currentRow] = [...prev[currentRow]];
        newArr[currentRow][inputCount - 1] = "";
        return newArr;
      });
      setInputCount((prev) => prev - 1);
      tileRef.current[currentRow][inputCount - 1].style.transform =
        "scale(0.9)";
      setTimeout(() => {
        tileRef.current[currentRow][inputCount - 1].style.transform =
          "scale(1)";
      }, 50);
    } else if (/^[A-Z]$/.test(key) && inputCount < 5) {
      setLetterArray((prev) => {
        const newArr = [...prev];
        newArr[currentRow] = [...prev[currentRow]];
        newArr[currentRow][inputCount] = key;
        return newArr;
      });

      let indexI = 0;
      let indexY = 0;
      let found = false;
      for (let i = 0; i < ROWS.length; i++) {
        for (let y = 0; y < ROWS[i].length; y++) {
          if (ROWS[i][y] == key) {
            indexI = i;
            indexY = y;
            found = true;
            break;
          }
          if (found) break;
        }
      }

      tileRef.current[currentRow][inputCount].style.transform = "scale(1.1)";
      keyRef.current[indexI][indexY].style.transform = "scale(1.3)";
      setTimeout(() => {
        keyRef.current[indexI][indexY].style.transform = "scale(1)";
        tileRef.current[currentRow][inputCount].style.transform = "scale(1)";
      }, 50);

      setInputCount((prev) => prev + 1);
    } else if (key === "ENTER" && inputCount === 5) {
      const word = letterArray[currentRow].join("");
      console.log(wordExists(word));
      if (await wordExists(word)) {
        setCurrentRow((prev) => prev + 1);
        setInputCount(0);
        check(word);
        setAnim((prev) => {
          const newArr = [...prev];
          newArr[currentRow] = "0.2s bounce linear";
          return newArr;
        });
      } else {
        setAnim((prev) => {
          const newArr = [...prev];
          newArr[currentRow] = "0.5s lockIn linear";
          return newArr;
        });
      }
    }
  };
  useEffect(() => {
    if (win) blur();
    if (currentRow <= 5) {
      window.addEventListener("keydown", handleKeyDown);
    } else blur();
    return () => {
      if (currentRow <= 5) {
        window.removeEventListener("keydown", handleKeyDown);
      }
    };
  }, [inputCount, letterArray, currentRow]);

  return (
    <div id="content">
      <h1>Wordle Clone Project</h1>
      <div id="board" ref={boardRef}>
        {letterArray.map((item, i) => {
          return (
            <Line
              key={i}
              line={item}
              background={successArray[i]}
              loading={loading[i]}
              animation={anim[i]}
              ref={tileRef}
              index={i}
            />
          );
        })}
      </div>
      <div ref={keyboardRef}>
        <Keyboard
          keyboard={keyboard}
          func={handleKeyDown}
          keyRef={keyRef}
          ROWS={ROWS}
        />
      </div>
      <div id="popup" ref={popupRef}>
        <p>{win ? "Great job!" : "Better luck next time!"}</p>
        <p>{`The word was ${word}`}</p>
        <button onClick={playAgain}>Play Again</button>
      </div>
    </div>
  );
}
