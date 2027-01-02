import { useEffect, useRef } from "react"
import { createScene } from "./scene/createScene"

function App() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return
    return createScene(containerRef.current)
  }, [])

  return <div ref={containerRef} className="viewport" />
}

export default App