import { createContext, useContext, useState } from 'react'

const MascotColorContext = createContext({
  color: '#2f7ee0',
  setColor: () => {},
})

export function MascotColorProvider({ children }) {
  const [color, setColor] = useState('#2f7ee0')
  return (
    <MascotColorContext.Provider value={{ color, setColor }}>
      {children}
    </MascotColorContext.Provider>
  )
}

export function useMascotColor() {
  return useContext(MascotColorContext)
}
