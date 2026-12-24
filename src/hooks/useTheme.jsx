import React, { useState } from 'react'

export const useTheme = () => {
  const [theme, setTheme] = useState('light')
  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
  return { theme, toggleTheme }
}
