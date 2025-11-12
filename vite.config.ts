import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  //
  // IMPORTANT: Update this to match your GitHub repository name
  // https://github.com/user/Synk_Studio_Timer set base: /my-timers/
  base: "/Synk_Studio_Timer/", 
  plugins: [react()],
})