import { useEffect, useState } from "react"
import { formatCountdown } from "../utils/date"

export function useCountdown(targetDate) {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTick((current) => current + 1)
    }, 30000)

    return () => window.clearInterval(timer)
  }, [])

  void tick
  return formatCountdown(targetDate)
}
