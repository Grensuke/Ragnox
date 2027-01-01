import type { Run } from '../domain/history'
import { priorities } from '../domain/schema'
import { Icon } from './Artwork'

type Props = {
  run: Run
  readOnly: boolean
}

function revealConflict(node: HTMLParagraphElement | null) {
  node?.scrollIntoView({ block: 'nearest' })
}

export function Comparison({ run, toggle, readOnly, issue }: Props & {
  toggle: (key: string) => void
  issue: { key: string, message: string } | undefined
}) {
  const { ranked, excluded, brief, criteria, reason, change } = run.result
  const { keys } = run.choice
  const leaders = ranked.filter(a => a.rank === 1).map(a => a.title)
  const tied = leaders.length > 1
  const summary = tied ? leaders.length + ' joint leaders, ' + leaders.join(', ')
    : leaders[0] ?? 'no eligible actions'
  return <section aria-label="Comparison">
    <div className="row sectionTitle">
      <h2 id="ranked-actions" tabIndex={-1}>Ranked actions
        <span className="sr">, Run {run.id}, {summary}</span>
      </h2>
      <span className="meta">Run {run.id} · {brief.hours}h · {priorities[brief.priority]}</span>
    </div>
    {ranked.length === 0 && <div className="panel card"><h3>{reason}</h3><p>{change}</p></div>}
    {ranked.map(action => {
      const lead = action.rank === 1
      const picked = keys.includes(action.key)
      const label = picked ? 'Remove' : 'Add'
      const conflict = issue?.key === action.key
      return <article className={'card panel' + (lead ? ' lead' : '')} key={action.key}>
        <div className="row">
          <div className="tags">
            <span className="rank">#{action.rank}</span>
            {lead && <span className="badge">{tied ? 'Joint lead' : 'Top pick'}</span>}
            <span className="estimate"><Icon name="time" size={15}/>{action.hours}h</span>
            <span className="cost">Free</span>
          </div>
          {readOnly && picked && <span className="saved"><Icon name="check"/>Added</span>}
          {!readOnly && <button className={picked ? 'pick selected' : 'pick'}
            aria-label={label + ' ' + action.title}
            aria-describedby={conflict ? 'selection-conflict' : undefined}
            onClick={() => toggle(action.key)}>
            <Icon name={picked ? 'minus' : 'plus'}/>{label}
          </button>}
        </div>
        {conflict && <p id="selection-conflict" className="warning" role="alert"
          ref={revealConflict}>{issue.message}</p>}
        <h3>{action.title}</h3>
        <p>{action.benefit}</p>
        <div className="ratings">
          <span>Demo <b>{action.demo}</b></span><span>Understanding <b>{action.understanding}</b></span>
        </div>
        {lead && <div className="argument">
          <p><strong>Why it leads</strong> {reason}</p>
          <p><strong>Strongest objection</strong> {action.objection}</p>
          <p><strong>What changes it</strong> {change}</p>
        </div>}
        <details>
          <summary><Icon name="layers" size={16}/>{action.sources.length === 1 ? '1 source' :
            action.sources.length + ' sources'} · Caveats and evidence <Icon name="down" size={15}/></summary>
          {action.sources.map(s => <p key={s.source}><strong>{s.source}</strong> {s.caveat}</p>)}
          {!lead && <p><strong>Strongest objection</strong> {action.objection}</p>}
          <p><strong>What to check</strong> {action.nextCheck}</p>
          <p>Effort and benefits are estimates. No outcome has been measured.</p>
        </details>
      </article>
    })}
    <h2 className="sectionTitle">Excluded actions ({excluded.length})</h2>
    {excluded.map(a => <article className="panel card" key={a.key}>
      <h3><Icon name="blocked"/> {a.title} · {a.hours}h</h3>
      <p>{a.reasons.join(' ')}</p>
      {a.sources.map(s => <p key={s.source}><strong>{s.source}</strong> {s.caveat}</p>)}
    </article>)}
    <details className="panel rules">
      <summary><Icon name="info"/>How ranking works <Icon name="down"/></summary>
      <p>The brief is treated as a user statement. Time and budget are hard limits.</p>
      <p>{criteria.join(' → ')}. Compare High, Medium and Low in that order.
        Move to the next criterion only for a tie. Equal results share a rank.</p>
      <p>Benefits and estimates are hand-written judgments. Source count and claims have no voting weight.</p>
    </details>
  </section>
}

export function Decision({ run, choose, readOnly, total }: Props & {
  total: number, choose: (command: 'reject' | 'undo') => void
}) {
  const { ranked, brief } = run.result
  const selected = ranked.filter(a => run.choice.keys.includes(a.key))
  const rejected = run.choice.kind === 'rejected'
  return <section className="panel side" id="decision" tabIndex={-1}>
    <div className="row"><h2><Icon name="choice" size={21}/>Your decision</h2>
      <span className="meta">{selected.length} picked</span>
    </div>
    <div aria-live="polite">
      <div className="row usage"><span>Time used</span><b>{total}h / {brief.hours}h</b></div>
      <div className="track"><div style={{ width: (total / (brief.hours || 1)) * 100 + '%' }}/></div>
      {selected.map(a => <div key={a.key} className="row chosen">
        <span>{a.title}</span><b>{a.hours}h</b>
      </div>)}
      {!selected.length && <p>{rejected ? 'You rejected all actions.' : readOnly ? 'No picks saved.'
        : ranked.length ? 'Add any actions that fit your time limit.' : 'No eligible actions in this run.'}</p>}
      {selected.length > 0 && <p>Saved for run {run.id} until reload.</p>}
    </div>
    {!readOnly && <button className="reject" onClick={() => choose(rejected ? 'undo' : 'reject')}>
      <Icon name={rejected ? 'rerun' : 'blocked'} size={16}/>{rejected ? 'Undo rejection' : 'Reject all'}
    </button>}
  </section>
}
