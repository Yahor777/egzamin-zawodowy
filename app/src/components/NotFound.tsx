import { useLang } from '../lib/store'
import { go } from '../router'

/** Friendly "not found" page with a way back (old links, typos in shared URLs). */
export function NotFound({ back = '/', what }: { back?: string; what?: string }) {
  const ru = useLang() === 'ru'
  return (
    <div className="page">
      <h1>{ru ? 'Страница не найдена' : 'Nie znaleziono strony'}</h1>
      <p className="hint">{what ?? (ru ? 'Возможно, ссылка устарела. Начни с главной или вернись в список.' : 'Link mógł się zdezaktualizować.')}</p>
      <div className="row-btns">
        <button className="btn primary" onClick={() => go(back)}>
          {ru ? 'Вернуться к списку' : 'Wróć do listy'}
        </button>
        <button className="btn" onClick={() => go('/')}>
          {ru ? 'На главную' : 'Strona główna'}
        </button>
      </div>
    </div>
  )
}
