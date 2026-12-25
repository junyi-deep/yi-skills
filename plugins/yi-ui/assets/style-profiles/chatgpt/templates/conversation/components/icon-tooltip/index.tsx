'use client'
import { useEffect } from 'react'
import { ensureTips } from './controller.js'
export default function IconTooltip() {
  useEffect(ensureTips, [])
  return null
}
