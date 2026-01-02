import { useState, useEffect } from "react";

export function useCountdown(endTime: number) {
  const [timeLeft, setTimeLeft] = useState(endTime - Date.now());

  useEffect(() => {
    // Update every second
    const interval = setInterval(() => {
      setTimeLeft(endTime - Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [endTime]);

  // Calculate days, hours, minutes, seconds
  const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

  // Format time string
  let formattedTime = "";
  if (days > 0) {
    formattedTime = `${days}d ${hours}h`;
  } else if (hours > 0) {
    formattedTime = `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    formattedTime = `${minutes}m ${seconds}s`;
  } else if (seconds > 0) {
    formattedTime = `${seconds}s`;
  } else {
    formattedTime = "Ended";
  }

  return {
    timeLeft,
    days,
    hours,
    minutes,
    seconds,
    formattedTime,
    isExpired: timeLeft <= 0,
  };
}
