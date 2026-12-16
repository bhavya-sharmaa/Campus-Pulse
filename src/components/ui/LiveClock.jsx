import React, { useState, useEffect } from 'react';

const formatTime = () =>
  new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

/**
 * Isolated live clock component so ticking every second does not re-render parent App/Navbar trees.
 */
function LiveClock() {
  const [time, setTime] = useState(formatTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(formatTime());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="pulse-time" aria-label="Current local time">
      <span>{time}</span>
    </div>
  );
}

export default React.memo(LiveClock);
