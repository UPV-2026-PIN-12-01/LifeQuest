import { useEffect, useState } from 'react'
import { INITIAL_STATS } from '../data'
import { getJson } from '../services/http.js'
import {
  buyMarketItem,
  getMarket,
  sellMarketItem,
  setItemEquipped,
  upgradeMarketItem,
} from '../services/market.js'

export function useMarketBoard({ onMarketChange } = {}) {
  const [loadedStats, setLoadedStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [market, setMarket] = useState(null)
  const [marketLoading, setMarketLoading] = useState(true)
  const [marketError, setMarketError] = useState('')
  const [pendingAction, setPendingAction] = useState(false)
  const [filter, setFilter] = useState('Todos')
  const [feedback, setFeedback] = useState(null)
  const [statsError, setStatsError] = useState('')

  useEffect(() => {
    let cancelled = false
    getJson('/api/character/stats')
      .then((characterStats) => {
        if (cancelled) return
        setLoadedStats((current) => ({
          ...current,
          ...characterStats,
          xp: characterStats.xpCurrent,
          xpToNext: 2 * characterStats.level + 11,
          knowledge: characterStats.wisdom,
          passive: characterStats.passive,
          passiveDescription: characterStats.passiveDescription,
        }))
      })
      .catch((error) => {
        if (!cancelled) setStatsError(error.message)
      })
      .finally(() => {
        if (!cancelled) setStatsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    getMarket()
      .then((marketData) => {
        if (cancelled) return
        setMarket(marketData)
        setLoadedStats((current) => ({
          ...INITIAL_STATS,
          ...current,
          gold: marketData.gold,
        }))
      })
      .catch((error) => {
        if (!cancelled) setMarketError(error.message)
      })
      .finally(() => {
        if (!cancelled) setMarketLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const currentStats = loadedStats ?? INITIAL_STATS

  function showFeedback(message) {
    setFeedback(message)
    window.setTimeout(() => setFeedback(null), 2200)
  }

  async function applyMarketAction(action, successMessage) {
    setPendingAction(true)
    setMarketError('')
    try {
      const updatedMarket = await action()
      setMarket(updatedMarket)
      setLoadedStats((current) => ({
        ...(current ?? INITIAL_STATS),
        gold: updatedMarket.gold,
      }))
      await onMarketChange?.()
      showFeedback(successMessage)
      return true
    } catch (error) {
      setMarketError(
        error.status === 409
          ? error.message
          : error.message || 'No se pudo completar la acción. Inténtalo de nuevo.',
      )
      return false
    } finally {
      setPendingAction(false)
    }
  }

  function buy(item) {
    return applyMarketAction(
      () => buyMarketItem(item.catalogId),
      `¡${item.name} añadido al inventario!`,
    )
  }

  function sell(id) {
    const item = market?.inventory.find((owned) => owned.id === id)
    if (!item) return
    const salePrice = Math.floor(item.buyPrice * 0.7)
    return applyMarketAction(
      () => sellMarketItem(id),
      `¡${item.name} vendido por ${salePrice} oro!`,
    )
  }

  function toggleEquip(id) {
    const item = market?.inventory.find((owned) => owned.id === id)
    if (!item || item.category === 'Poción') return
    return applyMarketAction(
      () => setItemEquipped(id, !item.equipped),
      item.equipped ? `${item.name} desequipado.` : `¡${item.name} equipado!`,
    )
  }

  function upgrade(id) {
    return applyMarketAction(
      () => upgradeMarketItem(id),
      '¡Objeto mejorado! Sus estadísticas han aumentado.',
    )
  }

  return {
    market,
    marketLoading,
    loadedStats,
    statsLoading,
    marketError,
    statsError,
    currentStats,
    filter,
    setFilter,
    feedback,
    pendingAction,
    buy,
    sell,
    toggleEquip,
    upgrade,
  }
}
