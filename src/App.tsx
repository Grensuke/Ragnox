import { useRef, useState } from 'react'
import { Brand, Horizon, Icon } from './components/Artwork'
import { BriefForm } from './components/BriefForm'
import { Comparison, Decision } from './components/Comparison'
import { Dialog, HistoryList, Original } from './components/Details'
import { decide, rerun, type DecisionInput } from './domain/history'
import { selectionError } from './domain/selection'
import { example, initialBrief } from './fixtures/internshipFinder'
import './styles.css'

export default function App() {
  const [history, setHistory] = useState(() => rerun([], initialBrief, example))
  const [active, setActive] = useState(1)
  const [modal, setModal] = useState<'history' | number | null>(null)
  const [issue, setIssue] = useState('')
  const results = useRef<HTMLDivElement>(null)
  const run = history[active - 1]!
  const { brief, originals } = run.result
  const readOnly = active !== history.length
  const used = run.result.ranked.reduce((sum, a) =>
    sum + (run.choice.keys.includes(a.key) ? a.hours : 0), 0)

  function open(id: number) {
    if (modal === 'history') window.scrollTo(0, 0)
    setActive(id)
    setModal(null)
    setIssue('')
    requestAnimationFrame(() => results.current?.focus({ preventScroll: true }))
  }

  function choose(keys: DecisionInput) {
    const error = typeof keys !== 'string' && selectionError(run.result, keys)
    setIssue(error || '')
    if (!error) setHistory(decide(history, active, keys))
  }
  const props = { run, choose, readOnly }
  return <>
    <header><div className="wrap row">
      <div className="identity"><Brand/><span>Decision arena</span></div>
      <button onClick={() => setModal('history')}><Icon name="history"/>History <span className="count">{history.length}</span></button>
    </div></header>
    <main className="wrap">
      <div className="hero">
        <Horizon/>
        <div className="intro">
          <div className="kicker"><span/> Fictional project · Hand-written example</div>
          <h1>{brief.project}</h1>
          <p>{brief.question}</p>
        </div>
      </div>
      {readOnly && <div className="row past">
        <strong>Viewing run {active} · Read only</strong>
        <button onClick={() => open(history.length)}>Return to latest</button>
      </div>}
      <BriefForm key={active} brief={brief} submit={next => {
        setHistory(rerun(history, next, example))
        open(history.length + 1)
      }}/>
      <button className="jump" onClick={() => {
        const decision = document.getElementById('decision')
        decision?.focus()
        decision?.scrollIntoView()
      }}>Your decision · {used}h / {brief.hours}h <Icon name="down"/></button>
      <div className="layout" ref={results} tabIndex={-1} role="group"
        aria-label={'Run ' + active + ' results, ' + (run.result.ranked[0]?.title ?? 'no eligible actions')}>
        <Comparison key={active} {...props}/>
        <aside>
          <Decision {...props} total={used}/>
          <section className="panel side sources">
            <h2><Icon name="layers" size={21}/>Original submissions</h2>
            <p>Three hand-written examples. No live AI.</p>
            {originals.map((s, i) => <button key={s.source} onClick={() => setModal(i)}>
              <span className={'avatar tone' + i}><Icon name={(['product', 'engineering', 'skeptic'] as const)[i]!}/></span>
              {s.source}<Icon name="next" size={15}/>
            </button>)}
          </section>
          <section className="panel side evidence">
            <h2><Icon name="flag" size={19}/>Evidence limits</h2>
            <p>Only one fictional result was checked. Benefits and effort are estimates.</p>
            {originals.map((source, i) => source.checks
              .filter(check => check.status === 'Unsupported' || check.status === 'Contradicted')
              .map((check, j) => <button key={j} onClick={() => setModal(i)}>
                {check.status} {check.kind.toLowerCase()} <Icon name="next" size={15}/>
              </button>))}
          </section>
        </aside>
      </div>
      <footer>Fictional example · Choices and history stay in this tab until reload.</footer>
    </main>
    {issue && <div className="toast" role="alert">{issue}
      <button className="square" aria-label="Dismiss" onClick={() => setIssue('')}><Icon name="close"/></button>
    </div>}
    {modal !== null && <Dialog close={() => setModal(null)}
      title={modal === 'history' ? 'Run history' : originals[modal]!.source}>
      {modal === 'history' ? <HistoryList history={history} active={run} open={open}/>
        : <Original result={run.result} index={modal}/>}
    </Dialog>}
  </>
}
