import { createContext, useContext } from 'react'

// Registre du monde 3D : scène du GLB, ancres (*_Anchor) et objets par nom.
// Les futurs modules (interactions, interfaces, extérieur, jour/nuit) s'y branchent.
export const WorldContext = createContext(null)
export const useWorld = () => useContext(WorldContext)
