import { useEffect } from 'react'
import { useRakshaWebSocket } from '../../hooks/useWebSocket'

export function GlobalWebSocket() {
  // Mount this once at the app root so the WS is always active
  // and broadcasts 'raksha-emergency' & 'raksha-location' to all components
  useRakshaWebSocket({})
  return null
}
