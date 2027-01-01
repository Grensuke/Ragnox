import { useState } from 'react'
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
  const [issue, setIssue] = useState<{ key: string, message: string }>()
  const run = history[active - 1]!
  const { brief, originals } = run.result
  const readOnly = active !== history.length
  const used = run.result.ranked.reduce((sum, a) =>
    sum + (run.choice.keys.includes(a.key) ? a.hours : 0), 0)

  function open(id: number) {
    setActive(id)
    setModal(null)
    setIssue(undefined)
    requestAnimationFrame(() => {
      const heading = document.getElementById('ranked-actions')
      heading?.focus()
      heading?.scrollIntoView({ block: 'nearest' })
    })
  }

  function choose(input: DecisionInput) {
    setIssue(undefined)
    setHistory(decide(history, active, input))
  }
  function toggle(key: string) {
    const { keys } = run.choice
    const next = keys.includes(key) ? keys.filter(k => k !== key) : [...keys, key]
    const message = selectionError(run.result, next)
    if (message) setIssue({ key, message })
    else choose(next)
  }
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
      <div className="layout">
        <Comparison key={active} run={run} readOnly={readOnly} toggle={toggle} issue={issue}/>
        <aside>
          <Decision run={run} readOnly={readOnly} choose={choose} total={used}/>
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
    {modal !== null && <Dialog close={() => setModal(null)}
      title={modal === 'history' ? 'Run history' : originals[modal]!.source}>
      {modal === 'history' ? <HistoryList history={history} active={run} open={open}/>
        : <Original result={run.result} index={modal}/>}
    </Dialog>}
  </>
}
