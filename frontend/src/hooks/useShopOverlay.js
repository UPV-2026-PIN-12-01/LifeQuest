import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

export function useShopOverlay(hostPath) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const shopOpen = params.get('shop') === '1'

  function closeShop() {
    navigate(hostPath)
  }

  function openShop() {
    navigate(`${hostPath}?shop=1`)
  }

  function toggleShop() {
    if (shopOpen) closeShop()
    else openShop()
  }

  useEffect(() => {
    if (!shopOpen) return undefined
    function onKey(event) {
      if (event.key === 'Escape') navigate(hostPath)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shopOpen, hostPath, navigate])

  return { shopOpen, openShop, closeShop, toggleShop }
}
