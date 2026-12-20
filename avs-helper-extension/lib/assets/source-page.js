// "Mở trong Capynime" on a title's page at the source. Plain script, shipped as it is.
;(() => {
  // the manifest can only say "animevietsub.*"; this says the rest
  if (!/^(www\.)?animevietsub\.[a-z]{2,}$/i.test(location.hostname)) return
  const slug = location.pathname.match(/^\/phim\/([\w-]+)\//)?.[1]
  if (!slug) return

  // in a shadow root: the page's styles stay out of the button and the button's out of the page
  const host = document.createElement("div")
  const root = host.attachShadow({ mode: "closed" })
  const style = document.createElement("style")
  style.textContent = `
    button { position: fixed; right: 16px; bottom: 16px; z-index: 2147483000; display: flex; align-items: center; gap: 8px;
      border: 0; border-radius: 999px; padding: 8px 16px 8px 8px; background: #141414; color: #fff; cursor: pointer;
      font: 600 14px system-ui, "Segoe UI", sans-serif; box-shadow: 0 4px 18px rgba(0, 0, 0, .5) }
    button:hover { background: #2c2c33 }
    img { width: 28px; height: 28px; border-radius: 8px }`
  const button = document.createElement("button")
  const icon = document.createElement("img")
  icon.src = chrome.runtime.getURL("assets/icon-48.png")
  icon.alt = ""
  button.type = "button"
  button.append(icon, "Mở trong Capynime")
  button.addEventListener("click", () => {
    // gone when the extension was updated under an open page: the button then does nothing more
    chrome.runtime?.sendMessage({ type: "open", slug })
  })
  root.append(style, button)
  document.documentElement.append(host)
})()
