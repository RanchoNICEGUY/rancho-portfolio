import { existsSync } from 'node:fs'
import { chromium } from 'playwright'

export async function openBrowser(options = {}) {
  const binary = process.env.BROWSER_PATH
  const launch = binary ? { executablePath: binary } :
    existsSync(chromium.executablePath()) ? {} :
    existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? { channel: 'chrome' } : {}
  return chromium.launch({ ...launch, ...options })
}
