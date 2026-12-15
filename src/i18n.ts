// Ngôn ngữ giao diện. Mặc định tiếng Việt; người chơi đổi bằng nút trên thanh menu.
// Lựa chọn được nhớ trong trình duyệt. Đổi ngôn ngữ thì tải lại trang (tiến độ chơi vẫn giữ nguyên).
export type Lang = 'vi' | 'en'
const KEY = 'insightlab-lang'

function detect(): Lang {
  try {
    const q = new URLSearchParams(location.search).get('lang')
    if (q === 'en' || q === 'vi') return q
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'
  } catch {
    return 'vi'
  }
}

export const LANG: Lang = typeof window === 'undefined' ? 'vi' : detect()
export const EN = LANG === 'en'

/** Chọn chuỗi theo ngôn ngữ hiện tại. */
export function t<T>(vi: T, en: T): T {
  return EN ? en : vi
}

export function setLang(l: Lang) {
  try {
    localStorage.setItem(KEY, l)
    const u = new URL(location.href)
    u.searchParams.delete('lang')
    location.replace(u.toString())
  } catch {
    /* bỏ qua */
  }
}
