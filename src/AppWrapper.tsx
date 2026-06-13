import { useState } from 'react'
import SplashScreen from './components/SplashScreen'
import Onboarding from './components/Onboarding'
import App from './App'

const DONE_KEY = 'cookbookvault-pro_onboarded_v1'
type Phase = 'splash' | 'onboard' | 'app'

export default function AppWrapper() {
  const [phase, setPhase] = useState<Phase>('splash')
  const features = ["Personal recipe cards", "Ingredient scaling", "Cooking mode no sleep", "Meal plan calendar"]
  return (
    <>
      {phase === 'splash' && <SplashScreen onDone={()=>setPhase(localStorage.getItem(DONE_KEY)?'app':'onboard')} color1="#ef4444" color2="#dc2626" emoji="🍳" name="CookbookVault Pro" tagline="Personal recipe and meal notes vault"/>}
      {phase === 'onboard' && <Onboarding onDone={()=>{localStorage.setItem(DONE_KEY,'1');setPhase('app')}} color1="#ef4444" emoji="🍳" name="CookbookVault Pro" features={features}/>}
      {phase === 'app' && <App/>}
    </>
  )
}