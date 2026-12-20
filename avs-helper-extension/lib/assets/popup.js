// The toolbar popup. Plain script, shipped as it is; everything it knows comes from the worker (lib/background/index.ts).
const $ = (id) => document.getElementById(id)
const ask = async (message) => {
  const reply = await chrome.runtime.sendMessage(message)
  if (!reply?.ok) throw new Error(reply?.error?.message ?? "Không có trả lời")
  return reply.res
}
const open = (target) => ask({ type: "open", ...target }).finally(() => window.close())

const SOURCE = {
  ok: "Nguồn hoạt động tốt",
  verify: "Nguồn cần bạn xác minh",
  down: "Không kết nối được nguồn"
}

/** Rows as text nodes: the titles come from the source */
function fill(id, items, note) {
  $(id).hidden = items.length === 0
  $(id).querySelector("ul").replaceChildren(
    ...items.map((item) => {
      const row = document.createElement("li")
      const button = document.createElement("button")
      const title = document.createElement("b")
      const right = document.createElement("i")
      title.textContent = item.title || item.slug
      right.textContent = note(item)
      button.type = "button"
      button.title = item.title
      button.append(title, right)
      button.addEventListener("click", () => open({ slug: item.slug, ep: item.ep }))
      row.append(button)
      return row
    })
  )
}

$("home").addEventListener("click", () => open({}))
$("search").addEventListener("submit", (event) => {
  event.preventDefault()
  const query = $("query").value.trim()
  if (query) open({ query })
})
$("notify").addEventListener("change", (event) =>
  ask({ type: "notify", on: event.target.checked })
)

ask({ type: "popup" }).then(({ version, notify, fresh, watching, update }) => {
  fill("fresh", fresh, (item) => `Tập ${item.episode}`)
  fill("watching", watching, (item) => item.episode)
  $("empty").hidden = fresh.length + watching.length > 0
  $("notify").checked = notify
  $("version").textContent = version
  $("update").hidden = !update
  if (update) {
    const link = document.createElement("a")
    link.href = "https://github.com/Capy-Super/Capynime/releases?q=Capynime+Extension&expanded=true"
    link.target = "_blank"
    link.rel = "noreferrer"
    link.textContent = "Tải về"
    $("update").append(`Có bản ${update}. `, link, ", giải nén đè lên thư mục cũ rồi bấm tải lại ở trang tiện ích.")
  }
  if (fresh.length) ask({ type: "seen" })
})

ask({ type: "source" }).then(
  ({ host, state }) => {
    $("source").textContent = `${SOURCE[state]} · ${host}`
    $("source").className = state
    $("verify").hidden = state !== "verify"
    $("verify").href = `https://${host}/`
  },
  () => {
    $("source").textContent = SOURCE.down
    $("source").className = "down"
  }
)
