import { Navigate } from 'react-router-dom'

export default function InventarioPage() {
  return <Navigate to="/character?sheet=inventory" replace />
}
