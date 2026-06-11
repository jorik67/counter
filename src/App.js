import { useState, useEffect, useRef } from "react";

function App() {
  // 1. Загрузка данных из LocalStorage
  const [value, setValue] = useState(() => Number(localStorage.getItem("clicker_value")) || 0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem("clicker_highscore")) || 0);

  // Состояния для комбо-множителя
  const [combo, setCombo] = useState(1);
  const [clickCount, setClickCount] = useState(0);
  const comboTimeout = useRef(null);

  // 2. Движок комбо (вызывается при каждом обычном клике)
  const triggerCombo = () => {
    setClickCount((prev) => {
      const nextCount = prev + 1;
      // Каждые 5 быстрых кликов повышают множитель комбо
      if (nextCount >= 15) setCombo(10);
      else if (nextCount >= 10) setCombo(5);
      else if (nextCount >= 5) setCombo(2);
      return nextCount;
    });

    // Сбрасываем таймер ожидания, если игрок продолжает быстро кликать
    if (comboTimeout.current) clearTimeout(comboTimeout.current);

    // Если игрок затих на 1.2 секунды — комбо сгорает
    comboTimeout.current = setTimeout(() => {
      setCombo(1);
      setClickCount(0);
    }, 1200);
  };

  // 3. Изменение значения с учетом ЛИМИТА НА МИНУС и КОМБО
  const changeValue = (amount) => {
    // Если прибавляем 1 или -1 (обычный клик) — применяем комбо-множитель
    const finalAmount = (amount === 1 || amount === -1) ? amount * combo : amount;
    
    setValue((prev) => {
      const newValue = prev + finalAmount;
      // Запрещаем уходить ниже нуля
      return newValue < 0 ? 0 : newValue;
    });

    // Активируем комбо-систему для обычных кликов
    if (amount === 1 || amount === -1) {
      triggerCombo();
    }
  };

  // Кнопка РИСК (Казино 50/50)
  const playRisk = () => {
    if (value === 0) {
      alert("У тебя 0 жира, рисковать нечем!");
      return;
    }
    const isWin = Math.random() < 0.5;
    if (isWin) {
      setValue((prev) => prev * 2);
      alert("🔥 УДВОЕНИЕ! Фортуна на твоей стороне!");
    } else {
      setValue((prev) => Math.floor(prev / 2));
      alert("💀 СЛИВ! Казино забрало половину твоего жира.");
    }
  };

  // Обычный сброс (Рекорд НЕ стирается!)
  const reset = () => setValue(0);

  // Очистка таймера при размонтировании компонента
  useEffect(() => {
    return () => {
      if (comboTimeout.current) clearTimeout(comboTimeout.current);
    };
  }, []);

  // 4. Синхронизация рекордов и баланса в LocalStorage
  useEffect(() => {
    localStorage.setItem("clicker_value", value);
    if (value > highScore) {
      setHighScore(value);
      localStorage.setItem("clicker_highscore", value);
    }
  }, [value, highScore]);

  // 5. ДИНАМИЧЕСКИЕ ЗВАНИЯ (ТИТУЛЫ)
  const getTitle = () => {
    if (value === 0) return "🦴 Дрыщ";
    if (value < 5000) return "💪 Начинающий Качок";
    if (value < 100000) return "🏋️ Завсегдатай Качалки";
    if (value < 1000000) return "👑 Босс Качалки";
    return "🐋 ГИГА-ЖИРОБАС";
  };

  // Стили интерфейса
  const baseBtn = { color: "white", border: "none", padding: "12px 20px", borderRadius: "8px", fontSize: "18px", fontWeight: "bold", cursor: "pointer", margin: "5px", boxShadow: "0 4px 6px rgba(0,0,0,0.3)", transition: "all 0.1s" };
  const minusStyle = { ...baseBtn, backgroundColor: "#e74c3c" };
  const plusStyle = { ...baseBtn, backgroundColor: "#27ae60" };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", gap: "20px", fontFamily: "sans-serif", backgroundColor: "#1a1a1a", color: "white", userSelect: "none" }}>
      
      {/* Вывод Рекорда и Титула */}
      <div style={{ textAlign: "center", backgroundColor: "#222", padding: "15px 30px", borderRadius: "15px", border: "1px solid #333" }}>
        <div style={{ fontSize: "14px", color: "#aaa" }}>🏆 Максимальный Рекорд: <b style={{ color: "#f1c40f" }}>{highScore}</b></div>
        <div style={{ fontSize: "22px", fontWeight: "bold", marginTop: "5px", color: "#9b59b6" }}>{getTitle()}</div>
      </div>

      {/* Индикатор Комбо */}
      <div style={{ height: "30px", fontSize: "20px", fontWeight: "bold", color: "#e67e22", transition: "all 0.2s", transform: combo > 1 ? "scale(1.2)" : "scale(1)", opacity: combo > 1 ? 1 : 0 }}>
        🔥 СЕРИЯ КЛИКОВ! МНОЖИТЕЛЬ: X{combo}
      </div>

      {/* Главный блок управления счетом */}
      <div style={{ backgroundColor: "#222", padding: "30px", borderRadius: "20px", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", textAlign: "center" }}>
        <button style={minusStyle} onClick={() => changeValue(-1000)}>-1000</button>
        <button style={minusStyle} onClick={() => changeValue(-1)}>-</button>
        
        <span style={{ fontSize: value >= 1000000 ? "64px" : "48px", fontWeight: "bold", color: "#2ecc71", margin: "0 20px", display: "inline-block", minWidth: "140px" }}>{value}</span>
        
        <button style={plusStyle} onClick={() => changeValue(1)}>+</button>
        <button style={plusStyle} onClick={() => changeValue(1000)}>+1000</button>
      </div>

      {/* Кнопки жестких действий */}
      <div style={{ display: "flex", gap: "10px" }}>
        <button style={{ ...baseBtn, backgroundColor: "#9b59b6" }} onClick={() => changeValue(1000000)}>НЕ жирный (+1М)</button>
        <button style={{ ...baseBtn, backgroundColor: "#d35400", textTransform: "uppercase", letterSpacing: "1px" }} onClick={playRisk}>🎰 РИСК (50/50)</button>
      </div>

      {/* Кнопка сброса */}
      <div>
        <button style={{ backgroundColor: "#111", color: "#f1c40f", border: "3px solid #f1c40f", padding: "12px 40px", borderRadius: "12px", fontSize: "20px", fontWeight: "bold", cursor: "pointer", textTransform: "uppercase" }} onClick={reset}>жирный сброс</button>
      </div>

    </div>
  );
}

export default App;

