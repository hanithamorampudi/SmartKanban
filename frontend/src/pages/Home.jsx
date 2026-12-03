import React from 'react'
import { Link } from 'react-router-dom'

const previewColumns = [
  { title: 'Planned', tasks: ['Design database schema', 'Define API contracts'] },
  { title: 'Active', tasks: ['Build analytics module', 'Integrate prediction service'] },
  { title: 'Completed', tasks: ['Repository setup', 'User authentication'] }
]

const riskSamples = [
  { name: 'Integrate prediction service', pct: '81%', level: 'high', label: 'HIGH' },
  { name: 'Build analytics module', pct: '52%', level: 'medium', label: 'MEDIUM' },
  { name: 'Design database schema', pct: '18%', level: 'low', label: 'LOW' }
]

const features = [
  {
    id: '',
    icon: '✓',
    title: 'Organize your work',
    text: 'Plan tasks across workflow stages with assignments, due dates, checklists and comments.'
  },
  {
    id: 'analytics',
    icon: '◫',
    title: 'Understand your project',
    text: 'See progress, overdue tasks and team workload together on one analytics page.'
  },
  {
    id: '',
    icon: '✦',
    title: 'Predict delay risk',
    text: 'A machine learning model estimates the chance that each task will be delayed.'
  }
]

const highlights = [
  'Project progress analytics',
  'Team workload distribution',
  'Task-level delay-risk prediction',
  'Prediction inputs shown with each result'
]

export class Home extends React.Component {
  render() {
    return (
      <div className="smartkanban-home">

        {/* ================= HEADER ================= */}
        <header className="sk-header">
          <div className="sk-container sk-header-inner">

            <div className="sk-logo">
              <div className="sk-logo-mark">S</div>
              <span>SmartKanban</span>
            </div>

            <nav className="sk-nav">
              <a href="#features">Features</a>
              <a href="#analytics">Analytics</a>
              <a href="#intelligence">Intelligence</a>
            </nav>

            <div className="sk-header-actions">
              <Link to="/login" className="sk-login">Log in</Link>
              <Link to="/signup" className="sk-btn sk-btn-primary sk-btn-small">Get started</Link>
            </div>

          </div>
        </header>

        <main>

          {/* ================= HERO ================= */}
          <section className="sk-hero">
            <div className="sk-container sk-hero-inner">

              <div className="sk-hero-copy">
                <span className="sk-eyebrow">Intelligent project management</span>

                <h1>
                  Plan smarter.
                  <br />
                  <span>Deliver better.</span>
                </h1>

                <p>
                  SmartKanban combines Kanban task management with
                  machine-learning delay-risk analytics, giving early
                  warnings for tasks that may slip.
                </p>

                <div className="sk-hero-actions">
                  <Link to="/signup" className="sk-btn sk-btn-primary">
                    Get started
                  </Link>
                  <a href="#features" className="sk-btn sk-btn-secondary">
                    Explore features
                  </a>
                </div>
              </div>

              <div className="sk-preview">

                <div className="sk-preview-bar">
                  <span className="sk-preview-title">Project board</span>
                  <span className="sk-tag">Sample data</span>
                </div>

                <div className="sk-preview-columns">
                  {previewColumns.map(col => (
                    <div className="sk-preview-col" key={col.title}>
                      <div className="sk-preview-col-title">
                        {col.title}
                        <b>{col.tasks.length}</b>
                      </div>
                      {col.tasks.map(task => (
                        <div className="sk-preview-task" key={task}>
                          {task}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

              </div>

            </div>
          </section>


          {/* ================= FEATURES ================= */}
          <section id="features" className="sk-section">
            <div className="sk-container">

              <div className="sk-section-head">
                <span className="sk-label">FEATURES</span>
                <h2>Everything in one workspace</h2>
                <p>
                  Manage tasks on a board, then open analytics to see how
                  the project is progressing.
                </p>
              </div>

              <div className="sk-features">
                {features.map(f => (
                  <div className="sk-card" id={f.id || undefined} key={f.title}>
                    <div className="sk-card-icon">{f.icon}</div>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </div>
                ))}
              </div>

            </div>
          </section>


          {/* ================= INTELLIGENCE ================= */}
          <section id="intelligence" className="sk-section sk-section-alt">
            <div className="sk-container sk-split">

              <div className="sk-split-copy">
                <span className="sk-label">INTELLIGENCE</span>
                <h2>Spot risky tasks early</h2>
                <p>
                  Task data such as due dates, workload and activity is
                  passed to a Random Forest model, which estimates the
                  probability that a task will be delayed.
                </p>

                <ul className="sk-list">
                  {highlights.map(item => (
                    <li key={item}>
                      <span>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="sk-sample">

                <div className="sk-preview-bar">
                  <span className="sk-preview-title">Delay risk prediction</span>
                  <span className="sk-tag">Sample data</span>
                </div>

                <div className="sk-sample-rows">
                  {riskSamples.map(row => (
                    <div className="sk-sample-row" key={row.name}>
                      <div className="sk-sample-name">{row.name}</div>
                      <div className="sk-sample-pct">{row.pct}</div>
                      <span className={`sk-pill ${row.level}`}>{row.label}</span>
                    </div>
                  ))}
                </div>

                <p className="sk-sample-note">
                  Illustration only. Real predictions appear on the
                  Analytics page of your own board.
                </p>

              </div>

            </div>
          </section>


          {/* ================= CTA ================= */}
          <section className="sk-cta">
            <div className="sk-container">
              <h2>Ready to get started?</h2>
              <p>Create a board, add your tasks and open the analytics page.</p>
              <Link to="/signup" className="sk-btn sk-btn-primary">
                Get started
              </Link>
            </div>
          </section>

        </main>


        {/* ================= FOOTER ================= */}
        <footer className="sk-footer">
          <div className="sk-container sk-footer-inner">

            <div className="sk-logo">
              <div className="sk-logo-mark">S</div>
              <span>SmartKanban</span>
            </div>

            <div className="sk-footer-copy">
              © 2026 SmartKanban. Intelligent task management and risk analytics.
            </div>

          </div>
        </footer>

      </div>
    )
  }
}