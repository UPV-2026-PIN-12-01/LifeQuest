import arquero from '../assets/classes/arquero.svg'
import guerrero from '../assets/classes/guerrero.svg'
import mago from '../assets/classes/mago.svg'
import fotoArquera from '../assets/xek/ranking/foto-arquera.png'
import fotoGuerrero from '../assets/xek/ranking/foto-guerrero.png'
import fotoMago from '../assets/xek/ranking/foto-mago.png'
import bodyArquero from '../assets/xek/char/archer.png'
import bodyGuerrero from '../assets/xek/char/warrior.png'
import bodyMago from '../assets/xek/char/mage.png'

export const PLAYER_CLASSES = [
  {
    id: 'Guerrero',
    name: 'Guerrero',
    icon: '⚔️',
    description: 'Especialista en combate físico y resistencia suprema.',
    stats: 'Fuerza · Vida · Estamina',
    image: guerrero,
    portrait: fotoGuerrero,
    body: bodyGuerrero,
    headX: 0.62,
  },
  {
    id: 'Arquero',
    name: 'Arquero',
    icon: '🏹',
    description: 'Maestro de la velocidad, precisión y agilidad en combate.',
    stats: 'Velocidad · Precisión · Destreza',
    image: arquero,
    portrait: fotoArquera,
    body: bodyArquero,
    headX: 0.38,
  },
  {
    id: 'Mago',
    name: 'Mago',
    icon: '🪄',
    description: 'Experto en conocimiento arcano, magia y sabiduría.',
    stats: 'Conocimiento · Magia · Evasión',
    image: mago,
    portrait: fotoMago,
    body: bodyMago,
    headX: 0.62,
  },
]

export const DEFAULT_PLAYER_CLASS = PLAYER_CLASSES[0].id

export const CLASS_ICONS = [
  '⚔️',
  '🛡️',
  '🏹',
  '💧',
  '✨',
  '💚',
  '🎯',
  '🐉',
  '🔥',
  '🗡️',
  '🪄',
  '💎',
  '👑',
  '☀️',
  '⚡',
  '⛰️',
  '🐺',
  '🦊',
]

export function classById(id) {
  return PLAYER_CLASSES.find((item) => item.id === id) ?? PLAYER_CLASSES[0]
}

export function classPortrait(playerClass) {
  return classById(playerClass).portrait
}

export function playerAvatar(player) {
  return player?.profileUrl || classPortrait(player?.playerClass)
}

export function classBody(playerClass) {
  const item = classById(playerClass)
  return { src: item.body, headX: item.headX, name: item.name }
}
