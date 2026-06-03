import { useEffect, useState } from 'react'
import { useProjectStore } from '@/store/projectStore'

export const useStoreHydration = (): boolean => {
  const [hydrated, setHydrated] = useState(() =>
    useProjectStore.persist.hasHydrated(),
  )

  useEffect(() => {
    if (useProjectStore.persist.hasHydrated()) {
      useProjectStore.getState().ensureLocalProject()
      setHydrated(true)
      return
    }
    return useProjectStore.persist.onFinishHydration(() => {
      useProjectStore.getState().ensureLocalProject()
      setHydrated(true)
    })
  }, [])

  return hydrated
}
