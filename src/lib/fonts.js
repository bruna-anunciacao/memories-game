const timeout = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const fontsReady = document.fonts
  ? Promise.race([
      Promise.all([
        document.fonts.load('8px "Press Start 2P"'),
        document.fonts.load('12px "Pixelify Sans"'),
      ]),
      timeout(3000),
    ]).catch(() => {})
  : Promise.resolve()
