import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { priorities } from '../domain/schema'
import type { History, Run } from '../domain/history'
import type { Result } from '../domain/compare'
import { Icon } from './Artwork'

export function Dialog({ title, close, children }: { title: string, close: () => void, children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={close}
    onClick={e => { if (e.target === e.currentTarget) close() }}>
    <div className="modalBody">
      <div className="row"><h2 id="dialog-title">{title}</h2>
        <button className="square" onClick={close} aria-label="Close"><Icon name="close"/></button>
      </div>
      {children}
    </div>
  </dialog>
}

export function HistoryList({ history, active, open }: {
  history: History, active: Run, open: (id: number) => void
}) {
  return <>
    <p>Results and choices stay in this tab until reload.</p>
    {[...history].reverse().map(run => {
      const { brief, ranked } = run.result
      const selected = ranked.filter(a => run.choice.keys.includes(a.key))
      return <button className="historyRow" key={run.id} onClick={() => open(run.id)}
        aria-current={run === active ? 'true' : undefined}>
        <span><b>Run {run.id} · {priorities[brief.priority]} · {brief.hours}h</b>
          <small>{run.choice.kind === 'rejected' ? 'Rejected all'
            : selected.map(a => a.title).join(', ') || 'No picks yet'}</small>
        </span><Icon name="next"/>
      </button>
    })}
  </>
}

export function Original({ result, index }: { result: Result, index: number }) {
  const source = result.originals[index]!
  const actions = [...result.ranked, ...result.excluded]
  return <>
    <p>Hand-written example · {source.summary}</p>
    <h3>Proposed actions</h3>
    {source.proposals.map(p => {
      const action = actions.find(a => a.key === p.key)!
      return <div className="entry" key={p.key}>
        <b>{action.title} · {action.hours}h · ${action.cost}</b>
        <p>{action.benefit}</p><p>Caveat · {p.caveat}</p>
      </div>
    })}
    <h3>Claims and evidence</h3>
    {source.checks.map((check, i) => <div key={i} className="entry">
      <small className={['Unsupported', 'Contradicted'].includes(check.status) ? 'warning' : ''}>
        {check.kind} · {check.status}
      </small>
      <b>{check.text}</b><p>{check.detail}</p>
    </div>)}
    <p>Only the fictional sample can be checked. No code, external sources or student records were inspected.</p>
  </>
}
