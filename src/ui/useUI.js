import { createContext, useContext } from 'react'

// { lang, t(en, ar), go(page, id), theme, ... } — provided once in App.jsx.
export const UIContext = createContext(null)
export const useUI = () => useContext(UIContext)
