// src/context/DeviceContext.jsx
import { createContext, useContext, useState, useEffect } from 'react'
import { getDeviceType } from '../data/constants'

const DeviceContext = createContext(null)

export function DeviceProvider({ children }) {
  const [device, setDevice] = useState(getDeviceType())
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)
  const [windowHeight, setWindowHeight] = useState(window.innerHeight)
  const [isLandscape, setIsLandscape] = useState(window.innerWidth > window.innerHeight)

  useEffect(() => {
    const handler = () => {
      setDevice(getDeviceType())
      setWindowWidth(window.innerWidth)
      setWindowHeight(window.innerHeight)
      setIsLandscape(window.innerWidth > window.innerHeight)
    }
    window.addEventListener('resize', handler)
    window.addEventListener('orientationchange', handler)
    return () => {
      window.removeEventListener('resize', handler)
      window.removeEventListener('orientationchange', handler)
    }
  }, [])

  return (
    <DeviceContext.Provider value={{
      device,
      isMobile:  device === 'mobile',
      isTablet:  device === 'tablet',
      isDesktop: device === 'desktop',
      windowWidth,
      windowHeight,
      isLandscape,
      isSmallScreen: windowWidth < 640,
    }}>
      {children}
    </DeviceContext.Provider>
  )
}

export const useDevice = () => useContext(DeviceContext)
