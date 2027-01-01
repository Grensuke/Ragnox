import { useState } from 'react'
import { priorities, type Brief } from '../domain/schema'
import { Icon } from './Artwork'

export function BriefForm({ brief, submit }: { brief: Brief, submit: (value: Brief) => void }) {
  const [time, setTime] = useState(String(brief.hours))
  const [priority, setPriority] = useState(brief.priority)
  const hours = Number(time)
  const valid = /^\d+$/.test(time) && Number.isSafeInteger(hours)
  const changed = priority !== brief.priority || hours !== brief.hours
  return <form onSubmit={e => {
    e.preventDefault()
    if (valid) submit({ ...brief, hours, priority })
  }}>
    <div className="controls panel">
      <div>
        <label htmlFor="time">Available time</label>
        <div className="stepper">
          <button type="button" aria-label="Decrease hours" disabled={!valid || !hours}
            onClick={() => setTime(String(hours - 1))}><Icon name="minus"/></button>
          <input id="time" value={time} inputMode="numeric" onChange={e => setTime(e.target.value)}
            aria-invalid={!valid} aria-describedby="time-info"/>
          <span id="time-info">h</span>
          <button type="button" aria-label="Increase hours" disabled={!valid || hours === Number.MAX_SAFE_INTEGER}
            onClick={() => setTime(String(hours + 1))}><Icon name="plus"/></button>
        </div>
      </div>
      <div className="budget">
        <span>Infra budget</span><strong>$0 <Icon name="lock" size={15}/><span className="sr">fixed</span></strong>
      </div>
      <fieldset>
        <legend>Priority</legend>
        <div className="switch">
          {(['demo', 'understanding'] as const).map(p => <label key={p}>
            <input className="sr" type="radio" name="priority" checked={priority === p}
              onChange={() => setPriority(p)}/>
            <Icon name={p === 'demo' ? 'demo' : 'book'} />{priorities[p]}
          </label>)}
        </div>
      </fieldset>
      <button className="primary" disabled={!valid}><Icon name="rerun"/>Compare again</button>
    </div>
    <div role="status">
      {!valid ? <p className="warning">Enter whole hours, starting at zero.</p>
        : changed && <p className="pending">Brief edited. Compare again to apply your changes to a new run.</p>}
    </div>
  </form>
}
