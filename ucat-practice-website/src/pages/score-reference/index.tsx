import { Link } from "react-router-dom";

export default function ScoreReference() {
  return (
    <div className="ref-page-shell sk-scoreref">
      <div className="sk-frame">
        <span className="sk-screw sk-screw--tl" />
        <span className="sk-screw sk-screw--tr" />
        <span className="sk-screw sk-screw--bl" />
        <span className="sk-screw sk-screw--br" />

        <article className="ref-content">
          <div className="ref-breadcrumb">
            <Link to="/progress" className="ref-breadcrumb-link">Progress</Link>
            <span className="ref-breadcrumb-sep">/</span>
            <span>Score reference</span>
          </div>

          <div className="ref-title-row">
            <h1 className="ref-page-title">UCAT Score Reference</h1>
          </div>
          <p className="ref-page-subtitle">
            How this app estimates UCAT practice scores. Treat these as feedback
            on practice accuracy, not as a prediction of your real test result.
          </p>

          <ul className="ref-tldr">
            <li className="ref-tldr-head">Key points</li>
            <li>VR, DM, and QR are reported on the UCAT 300-900 scale.</li>
            <li>SJT is reported as bands 1-4, with band 1 the strongest.</li>
            <li>UCAT does not publish raw-to-scaled conversion tables, so app scores are approximate.</li>
            <li>The 2025 official means were VR 602, DM 628, QR 661, with a total cognitive mean of 1891.</li>
          </ul>

          <section id="format" className="ref-section">
            <h2>2026 UCAT Format</h2>
            <p>
              The UCAT has four separately timed multiple-choice subtests:
              Verbal Reasoning, Decision Making, Quantitative Reasoning, and
              Situational Judgement. Abstract Reasoning has been withdrawn from
              the test.
            </p>
            <table className="ref-table">
              <thead>
                <tr>
                  <th>Subtest</th>
                  <th>Questions</th>
                  <th>Time</th>
                  <th>Reported score</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Verbal Reasoning</td><td>44</td><td>22 minutes</td><td>300-900</td></tr>
                <tr><td>Decision Making</td><td>35</td><td>37 minutes</td><td>300-900</td></tr>
                <tr><td>Quantitative Reasoning</td><td>36</td><td>26 minutes</td><td>300-900</td></tr>
                <tr><td>Situational Judgement</td><td>69</td><td>26 minutes</td><td>Bands 1-4</td></tr>
              </tbody>
            </table>
          </section>

          <section id="model" className="ref-section">
            <h2>App Estimate Model</h2>
            <p>
              For VR, DM, and QR, the app maps practice accuracy linearly onto
              300-900 and rounds to the nearest 10. For example, 50% maps near
              600 and 75% maps near 750. This is deliberately simple because
              the official raw-to-scaled mapping changes by sitting and is not
              published.
            </p>
            <p>
              SJT is handled separately as a rough band estimate from practice
              accuracy. This is weaker than the cognitive estimate because real
              SJT marking includes partial credit for responses close to the
              model answer.
            </p>
          </section>

          <section id="sources" className="ref-section">
            <h2>Sources</h2>
            <ul className="ref-source-list">
              <li>
                <a className="ref-link" href="https://www.ucat.ac.uk/about-ucat/test-format-and-scoring/" target="_blank" rel="noopener noreferrer">
                  Official UCAT test format and scoring
                </a>
              </li>
              <li>
                <a className="ref-link" href="https://www.ucat.ac.uk/results/test-statistics/" target="_blank" rel="noopener noreferrer">
                  Official UCAT 2025 test statistics
                </a>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </div>
  );
}
