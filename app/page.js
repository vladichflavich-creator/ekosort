'use client';
import { useEffect, useRef, useState } from 'react';
import s from './page.module.css';

function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return [ref, seen];
}

function Rv({ d = 0, children }) {
  const ref = useRef(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      el.getBoundingClientRect().top < window.innerHeight * 0.9 ||
      !('IntersectionObserver' in window)
    ) {
      return;
    }
    setHidden(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setHidden(false);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${s.rv} ${hidden ? s.hide : ''}`}
      style={{ transitionDelay: `${d}s` }}
    >
      {children}
    </div>
  );
}

function Counter({ to, suffix = '', go }) {
  const [v, setV] = useState(0);

  useEffect(() => {
    if (!go) return;
    let raf;
    let t0;
    const step = (t) => {
      if (!t0) t0 = t;
      const p = Math.min((t - t0) / 1300, 1);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [go, to]);

  return (
    <span className={s.num}>
      {v}
      {suffix}
    </span>
  );
}

const PROBLEMS = [
  ['🗑️', 'Всё в один бак', 'Люди не знают правил, и перерабатываемое сырьё уходит на свалку.'],
  ['🤷', 'Нет подсказки', 'Рядом с контейнером нет человека, который скажет, куда что.'],
  ['📉', 'Низкая вовлечённость', 'Сортировка кажется сложной, поэтому её бросают в первую неделю.'],
];

const STEPS = [
  ['Выберите предмет', 'Введите название или выберите значок.'],
  ['Получите ответ', 'Сайт показывает нужный контейнер и цвет.'],
  ['Копите баллы', 'За правильные ответы растёт ваш уровень.'],
];

const BINS = [
  ['plastic', 'Пластик', '#2f7fd1'],
  ['paper', 'Бумага', '#d19a1f'],
  ['metal', 'Металл', '#7a7f87'],
  ['bio', 'Органика', '#3b9a4a'],
  ['haz', 'Опасное', '#d6453d'],
];

const ITEMS = [
  ['🧴', 'ПЭТ-бутылка', 'plastic'],
  ['📰', 'Газета', 'paper'],
  ['🥫', 'Консервная банка', 'metal'],
  ['🍌', 'Банановая кожура', 'bio'],
  ['🔋', 'Батарейка', 'haz'],
];

const METRICS = [
  [70, '%', 'доля отходов, которые можно переработать'],
  [5, ' мин', 'на то, чтобы освоить основы сортировки'],
  [3, ' шага', 'от предмета до ответа'],
];

const PLAN = [
  ['Сейчас', 'Сайт-прототип с мини-игрой'],
  ['Дальше', 'База из сотен предметов и поиск'],
  ['Потом', 'Карта ближайших пунктов приёма'],
];

function Hero() {
  return (
    <section className={`${s.sec} ${s.heroS}`}>
      <div>
        <div className={s.hero}>♻️</div>
      </div>
      <Rv>
        <div className={s.tag}>Финальная презентация</div>
        <h1>ЭкоСорт</h1>
        <p>Помощник, который за секунду подсказывает, в какой контейнер выбросить любой предмет.</p>
        <p>Автор: Abdusattorov Yusufbek · Группа: GW27 - SENIOR</p>
      </Rv>
    </section>
  );
}

function Problem() {
  return (
    <section className={s.sec}>
      <Rv>
        <div className={s.tag}>Проблема</div>
        <h2>Сортировать хотят, но не умеют</h2>
      </Rv>
      <div className={s.grid}>
        {PROBLEMS.map((x, i) => (
          <Rv key={x[1]} d={i * 0.12}>
            <div className={s.card}>
              <div className={s.big}>{x[0]}</div>
              <b>{x[1]}</b>
              <p>{x[2]}</p>
            </div>
          </Rv>
        ))}
      </div>
    </section>
  );
}

function Solution() {
  return (
    <section className={s.sec}>
      <Rv>
        <div className={s.tag}>Решение</div>
        <h2>Три шага до правильного контейнера</h2>
      </Rv>
      {STEPS.map((x, i) => (
        <Rv key={x[0]} d={i * 0.12}>
          <div className={s.step}>
            <span>{i + 1}</span>
            <div>
              <b>{x[0]}</b>
              <p>{x[1]}</p>
            </div>
          </div>
        </Rv>
      ))}
    </section>
  );
}

function Demo() {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState(null);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const done = i >= ITEMS.length;

  const pick = (b) => {
    if (fb || done) return;
    const ok = b === ITEMS[i][2];
    setFb(ok ? 'ok' : 'bad');
    if (ok) setScore((n) => n + 1);
    timer.current = setTimeout(() => {
      setFb(null);
      setI((n) => n + 1);
    }, 700);
  };

  const reset = () => {
    setI(0);
    setScore(0);
    setFb(null);
  };

  return (
    <section className={`${s.sec} ${s.alt}`}>
      <div className={s.inW}>
        <Rv>
          <div className={s.tag}>Демо</div>
          <h2>Попробуйте сами</h2>
        </Rv>
        <Rv>
          {done ? (
            <div className={`${s.card} ${s.item}`}>
              <span className={s.e}>🏆</span>
              <b>
                Результат: {score} из {ITEMS.length}
              </b>
              <p>
                <button
                  className={s.bin}
                  style={{ background: 'var(--ac)', marginTop: 10 }}
                  onClick={reset}
                >
                  Ещё раз
                </button>
              </p>
            </div>
          ) : (
            <>
              <div
                key={i}
                className={`${s.card} ${s.item} ${fb === 'ok' ? s.itemOk : ''} ${
                  fb === 'bad' ? s.itemBad : ''
                }`}
              >
                <span className={s.e}>{ITEMS[i][0]}</span>
                <b>{ITEMS[i][1]}</b>
                <div
                  className={s.fb}
                  style={{ color: fb === 'ok' ? 'var(--ac)' : 'var(--bad)' }}
                >
                  {fb === 'ok' ? 'Верно!' : fb === 'bad' ? 'Не туда, попробуйте следующий' : ''}
                </div>
              </div>
              <div className={s.bins}>
                {BINS.map((b) => (
                  <button
                    key={b[0]}
                    className={s.bin}
                    disabled={!!fb}
                    style={{ background: b[2] }}
                    onClick={() => pick(b[0])}
                  >
                    {b[1]}
                  </button>
                ))}
              </div>
            </>
          )}
        </Rv>
      </div>
    </section>
  );
}

function Lane({ ok }) {
  return (
    <div className={s.lane}>
      <h3 className={ok ? s.ttlG : s.ttlR}>{ok ? 'Бросил в бак' : 'Бросил на улице'}</h3>
      <div className={s.road}>
        <span className={s.ppl}>🚶</span>
        <span className={s.bn}>🗑️</span>
        <span className={`${s.fly} ${ok ? '' : s.flyR}`}>
          <span className={s.fx}>
            <span className={s.fy}>
              <span className={`${s.fo} ${ok ? s.foOk : s.foBad}`}>🧴</span>
            </span>
          </span>
        </span>
        <span className={`${s.mark} ${ok ? s.markOk : s.markBad}`}>{ok ? '✓' : '✕'}</span>
      </div>
      <p className={s.cap}>
        {ok ? 'Правильно: мусор в баке, двор чистый.' : 'Ошибка: мусор на земле, двор грязный.'}
      </p>
    </div>
  );
}

function Impact() {
  const [ref, seen] = useInView(0.3);
  const [ref2, seen2] = useInView(0.35);

  return (
    <section className={s.sec}>
      <Rv>
        <div className={s.tag}>Эффект</div>
        <h2>Что это даёт</h2>
      </Rv>
      <div className={s.grid} ref={ref}>
        {METRICS.map((x, i) => (
          <Rv key={x[2]} d={i * 0.12}>
            <div className={s.card}>
              <Counter to={x[0]} suffix={x[1]} go={seen} />
              <p>{x[2]}</p>
            </div>
          </Rv>
        ))}
      </div>
      <Rv d={0.5}>
        <div ref={ref2} className={seen2 ? s.play : ''}>
          <p style={{ marginTop: 30 }}>Разница в одном движении:</p>
          <div className={s.scene}>
            <Lane ok={true} />
            <Lane ok={false} />
          </div>
        </div>
      </Rv>
    </section>
  );
}

function Plan() {
  return (
    <section className={`${s.sec} ${s.alt}`}>
      <div className={s.inW}>
        <Rv>
          <div className={s.tag}>План</div>
          <h2>Куда развиваемся</h2>
        </Rv>
        <div className={s.grid}>
          {PLAN.map((x, i) => (
            <Rv key={x[1]} d={i * 0.12}>
              <div className={s.card}>
                <span className={s.tag}>{x[0]}</span>
                <b>{x[1]}</b>
              </div>
            </Rv>
          ))}
        </div>
      </div>
    </section>
  );
}

function Thanks() {
  return (
    <section className={s.sec} style={{ textAlign: 'center', padding: '96px 24px' }}>
      <div className={s.hero}>🌱</div>
      <Rv>
        <h1>Спасибо!</h1>
        <p>Вопросы?</p>
      </Rv>
    </section>
  );
}

export default function Page() {
  return (
    <main>
      <Hero/>
      <Problem />
      <Solution />
      <Demo />
      <Impact />
      <Plan />
      <Thanks />
    </main>
  );
}