// ============================================================
// JEANNY FUNNEL STUDIO — Front-End JavaScript
// Handles: tab switching, form submissions, API calls,
//          result rendering, copy-to-clipboard
// ============================================================

// ============================================================
// TAB SWITCHING
// Controls which tool panel is visible
// ============================================================
function switchTab(tabName) {
  // Hide all panels
  document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

  // Show the selected panel
  document.getElementById(`panel-${tabName}`).classList.add('active');
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
}

// ============================================================
// COPY TO CLIPBOARD HELPER
// ============================================================
function copyToClipboard(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = 'Copied!';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = 'Copy';
      btn.classList.remove('copied');
    }, 2000);
  });
}

// ============================================================
// TOGGLE FUNNEL STAGE DETAIL
// Clicking a stage in the funnel visual reveals its tactics
// ============================================================
function toggleStageDetail(stageIndex) {
  const detail = document.getElementById(`stage-detail-${stageIndex}`);
  if (!detail) return;
  detail.classList.toggle('active');
}

// ============================================================
// FORMAT TEXT HELPER
// Safely escape HTML to prevent XSS
// ============================================================
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ============================================================
// RENDER FUNNEL RESULTS
// Takes the AI response and builds the full results UI
// ============================================================
function renderFunnelResults(data, businessName) {
  const f = data.funnel;
  const results = document.getElementById('funnel-results');

  // ---- FUNNEL VISUAL (Interactive funnel stages) ----
  let funnelHTML = `
    <div class="funnel-visual">
      <p class="text-muted text-center mb-md" style="font-size:0.8rem; margin-bottom:12px;">
        Click any stage to see tactics
      </p>`;

  if (f.funnelStages && Array.isArray(f.funnelStages)) {
    f.funnelStages.forEach((stage, i) => {
      const tacticsHTML = (stage.tactics || []).map(t =>
        `<li>${esc(t)}</li>`).join('');

      funnelHTML += `
        <div class="funnel-stage funnel-stage--${i + 1}" onclick="toggleStageDetail(${i})">
          <div class="funnel-stage__label">${esc(stage.stage)}</div>
          <div class="funnel-stage__goal">${esc(stage.goal)}</div>
        </div>
        <div class="stage-detail" id="stage-detail-${i}">
          <p class="pitch-block-label">Key message</p>
          <p style="margin-bottom:12px; font-size:0.9rem;">${esc(stage.keyMessage)}</p>
          <p class="pitch-block-label">Tactics</p>
          <ul class="tactics-list">${tacticsHTML}</ul>
        </div>`;
    });
  }
  funnelHTML += `</div>`;

  // ---- IDEAL CUSTOMER ----
  const ic = f.idealCustomer || {};
  const idealHTML = `
    <h3 class="section-title">Ideal customer</h3>
    <div class="result-grid">
      <div class="result-card">
        <div class="result-card__label">Who they are</div>
        <div class="result-card__value">${esc(ic.who)}</div>
      </div>
      <div class="result-card">
        <div class="result-card__label">Their pain point</div>
        <div class="result-card__value">${esc(ic.painPoint)}</div>
      </div>
      <div class="result-card" style="grid-column:1/-1">
        <div class="result-card__label">Where to find them</div>
        <div class="result-card__value">${esc(ic.whereLive)}</div>
      </div>
    </div>`;

  // ---- LEAD MAGNET ----
  const lm = f.leadMagnet || {};
  const leadHTML = `
    <h3 class="section-title">Your lead magnet</h3>
    <div class="result-card mb-lg">
      <div class="result-card__label">${esc(lm.format)}</div>
      <div class="result-card__value" style="font-size:1.05rem; font-weight:600; color:var(--gold); margin-bottom:8px;">"${esc(lm.title)}"</div>
      <div class="result-card__value">${esc(lm.description)}</div>
    </div>`;

  // ---- EMAIL SEQUENCE ----
  let emailHTML = `<h3 class="section-title">3-email welcome sequence</h3>`;
  if (f.emailSequence && Array.isArray(f.emailSequence)) {
    f.emailSequence.forEach(email => {
      const bodyText = esc(email.body);
      emailHTML += `
        <div class="email-card">
          <div class="email-card__header">
            <span class="email-badge">Email ${email.email}</span>
            <span class="email-card__subject">${esc(email.subject)}</span>
            <button class="copy-btn" onclick="copyToClipboard(${JSON.stringify(email.body)}, this)">Copy</button>
          </div>
          <div class="email-card__timing">${esc(email.timing)} · ${esc(email.purpose)}</div>
          <div class="email-card__body">${bodyText}</div>
        </div>`;
    });
  }

  // ---- SOCIAL CONTENT ----
  let socialHTML = `<h3 class="section-title">Social media content</h3>`;
  if (f.socialContent && Array.isArray(f.socialContent)) {
    f.socialContent.forEach(post => {
      const platform = (post.platform || '').toLowerCase();
      const badgeClass = platform.includes('instagram') ? 'platform-badge--instagram' : 'platform-badge--facebook';
      const hashtagsHTML = (post.hashtags || []).map(h =>
        `<span class="hashtag">${esc(h)}</span>`).join('');
      const fullCaption = `${post.hook}\n\n${post.caption}\n\n${(post.hashtags || []).join(' ')}`;

      socialHTML += `
        <div class="social-card">
          <div class="social-card__platform">
            <span class="platform-badge ${badgeClass}">${esc(post.platform)}</span>
            <span style="font-size:0.75rem; color:var(--text-muted);">${esc(post.postType)}</span>
            <button class="copy-btn" onclick="copyToClipboard(${JSON.stringify(fullCaption)}, this)">Copy</button>
          </div>
          <div class="social-card__hook">${esc(post.hook)}</div>
          <div class="social-card__caption">${esc(post.caption)}</div>
          <div class="social-card__hashtags">${hashtagsHTML}</div>
        </div>`;
    });
  }

  // ---- LANDING PAGE COPY ----
  const sp = f.onePitchSalesPage || {};
  const benefitsHTML = (sp.bulletBenefits || []).map(b =>
    `<li>${esc(b)}</li>`).join('');
  const landingHTML = `
    <h3 class="section-title">Landing page copy</h3>
    <div class="result-card mb-lg">
      <div class="result-card__label">Headline</div>
      <div class="result-card__value" style="font-size:1.1rem; font-weight:600; color:var(--white); margin-bottom:12px;">${esc(sp.headline)}</div>
      <div class="result-card__label">Subheadline</div>
      <div class="result-card__value" style="margin-bottom:12px;">${esc(sp.subheadline)}</div>
      <div class="result-card__label">Benefits</div>
      <ul class="tactics-list" style="margin-bottom:12px;">${benefitsHTML}</ul>
      <div class="result-card__label">Social proof</div>
      <div class="result-card__value" style="font-style:italic; border-left:2px solid var(--gold); padding-left:12px;">"${esc(sp.socialProof)}"</div>
      <div style="margin-top:12px; background:var(--gold); color:var(--navy); padding:12px 24px; border-radius:999px; display:inline-block; font-weight:700;">
        ${esc(sp.cta)}
      </div>
      <div style="font-size:0.75rem; color:var(--text-muted); margin-top:6px;">${esc(sp.ctaSubtext)}</div>
    </div>`;

  // ---- QUICK WINS ----
  let winsHTML = `<h3 class="section-title">Quick wins — do this week</h3><div class="quick-wins">`;
  if (f.quickWins && Array.isArray(f.quickWins)) {
    f.quickWins.forEach((win, i) => {
      winsHTML += `
        <div class="quick-win-item">
          <div class="quick-win-number">${i + 1}</div>
          <div class="quick-win-text">${esc(win)}</div>
        </div>`;
    });
  }
  winsHTML += `</div>`;

  // ---- REVENUE PROJECTION ----
  const rp = f.revenueProjection || {};
  const revenueHTML = `
    <h3 class="section-title mt-xl">Revenue projection</h3>
    <div class="revenue-strip">
      <div class="revenue-item">
        <div class="revenue-item__label">Current estimate</div>
        <div class="revenue-item__value">${esc(rp.currentEstimate)}</div>
      </div>
      <div class="revenue-item">
        <div class="revenue-item__label">Funnel impact</div>
        <div class="revenue-item__value">${esc(rp.funnelImpact)}</div>
      </div>
      <div class="revenue-item">
        <div class="revenue-item__label">Timeframe</div>
        <div class="revenue-item__value">${esc(rp.timeframe)}</div>
      </div>
    </div>`;

  // ---- ASSEMBLE EVERYTHING ----
  results.innerHTML = `
    <div class="results-header">
      <h2>Funnel strategy: <span class="text-gold">${esc(businessName)}</span></h2>
      <button class="btn btn--outline" onclick="window.print()">Print / Save PDF</button>
    </div>
    <div class="card card--glow">
      <p style="font-size:0.95rem; color:var(--text-body); margin-bottom:var(--space-xl); border-left:3px solid var(--gold); padding-left:16px;">${esc(f.summary)}</p>
      ${funnelHTML}
      <hr class="divider">
      ${idealHTML}
      <hr class="divider">
      ${leadHTML}
      <hr class="divider">
      ${emailHTML}
      <hr class="divider">
      ${socialHTML}
      <hr class="divider">
      ${landingHTML}
      <hr class="divider">
      ${winsHTML}
      ${revenueHTML}
    </div>
  `;

  results.classList.add('active');
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================================
// RENDER SALES PITCH RESULTS
// ============================================================
function renderPitchResults(data) {
  const p = data.pitch;
  const results = document.getElementById('pitch-results');

  const includesHTML = (p.packageIncludes || []).map(item =>
    `<li>${esc(item)}</li>`).join('');

  const inv = p.investment || {};

  results.innerHTML = `
    <div class="results-header">
      <h2>Your <span class="text-gold">sales pitch</span> is ready</h2>
      <button class="btn btn--outline" onclick="window.print()">Print / Save PDF</button>
    </div>

    <div class="pitch-container">
      <div class="pitch-header">
        <div class="pitch-logo-block">
          <div class="logo">Jeanny <span>Studio</span></div>
          <div class="tagline">jeannystudio.co.nz · Queenstown, NZ</div>
        </div>
        <div class="nav-badge">Business Funnel Package</div>
      </div>

      <h2 class="pitch-title">${esc(p.pitchTitle)}</h2>

      <div class="pitch-block">
        <div class="pitch-block-label">Opening</div>
        <p>${esc(p.openingHook)}</p>
      </div>

      <div class="pitch-block">
        <div class="pitch-block-label">The problem</div>
        <p>${esc(p.problemStatement)}</p>
      </div>

      <div class="pitch-block">
        <div class="pitch-block-label">The solution</div>
        <p>${esc(p.solutionOverview)}</p>
      </div>

      <div class="pitch-block">
        <div class="pitch-block-label">What's included</div>
        <ul class="pitch-includes">${includesHTML}</ul>
      </div>

      <div class="pitch-block">
        <div class="pitch-block-label">Investment</div>
        <div class="pitch-investment">
          <div class="pitch-investment-item">
            <div class="pitch-investment-item__amount">${esc(inv.setupFee)}</div>
            <div class="pitch-investment-item__label">One-time setup</div>
          </div>
          <div class="pitch-investment-item">
            <div class="pitch-investment-item__amount">${esc(inv.monthlyRetainer)}</div>
            <div class="pitch-investment-item__label">Monthly management</div>
          </div>
        </div>
        <p style="margin-top:12px; font-size:0.875rem; color:var(--text-muted);">${esc(inv.roi)}</p>
      </div>

      <div class="pitch-block">
        <div class="pitch-block-label">Why Jeanny Studio?</div>
        <p>${esc(p.whyJeannyStudio)}</p>
      </div>

      <div class="pitch-cta-block">
        <p>${esc(p.closingCTA)}</p>
        <p class="next-step">${esc(p.nextStep)}</p>
      </div>
    </div>
  `;

  results.classList.add('active');
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================================
// FUNNEL FORM SUBMIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {

  // Funnel generator form
  const funnelForm = document.getElementById('funnel-form');
  if (funnelForm) {
    funnelForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = document.getElementById('funnel-submit-btn');
      const loading = document.getElementById('funnel-loading');
      const results = document.getElementById('funnel-results');

      // Show loading, hide results
      submitBtn.disabled = true;
      submitBtn.textContent = 'Generating…';
      loading.classList.add('active');
      results.classList.remove('active');

      // Collect form data
      const payload = {
        businessName:   document.getElementById('businessName').value.trim(),
        businessType:   document.getElementById('businessType').value,
        mainService:    document.getElementById('mainService').value.trim(),
        targetCustomer: document.getElementById('targetCustomer').value.trim(),
        location:       document.getElementById('location').value.trim(),
        currentProblem: document.getElementById('currentProblem').value.trim(),
        pricePoint:     document.getElementById('pricePoint').value.trim(),
        provider:       document.getElementById('aiProvider')?.value || 'anthropic',
      };

      try {
        const response = await fetch('/api/funnel/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Unknown error');
        }

        renderFunnelResults(data, payload.businessName);

      } catch (err) {
        results.innerHTML = `
          <div class="card" style="border-color:rgba(226,75,74,0.4);">
            <p style="color:#E24B4A; font-weight:600;">Error: ${esc(err.message)}</p>
            <p style="font-size:0.875rem; color:var(--text-muted); margin-top:8px;">Check your .env file has a valid key for the selected provider and try again.</p>
          </div>`;
        results.classList.add('active');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Generate my funnel strategy →';
        loading.classList.remove('active');
      }
    });
  }

  // Sales pitch form
  const pitchForm = document.getElementById('pitch-form');
  if (pitchForm) {
    pitchForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = document.getElementById('pitch-submit-btn');
      const loading = document.getElementById('pitch-loading');
      const results = document.getElementById('pitch-results');

      submitBtn.disabled = true;
      submitBtn.textContent = 'Generating…';
      loading.classList.add('active');
      results.classList.remove('active');

      const payload = {
        businessName: document.getElementById('pitchBusinessName').value.trim(),
        businessType: document.getElementById('pitchBusinessType').value.trim(),
        location:     document.getElementById('pitchLocation').value.trim(),
        painPoint:    document.getElementById('pitchPainPoint').value.trim(),
        provider:     document.getElementById('aiProvider')?.value || 'anthropic',
      };

      try {
        const response = await fetch('/api/funnel/sales-pitch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || 'Unknown error');

        renderPitchResults(data);

      } catch (err) {
        results.innerHTML = `<div class="card"><p style="color:#E24B4A;">${esc(err.message)}</p></div>`;
        results.classList.add('active');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Generate sales pitch →';
        loading.classList.remove('active');
      }
    });
  }

  // Pre-fill Jeanny Studio demo on load
  const demoBtn = document.getElementById('load-demo');
  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      document.getElementById('businessName').value = 'Jeanny Studio';
      document.getElementById('businessType').value = 'web-ai';
      document.getElementById('mainService').value = 'Web design, AI tools, and business funnel packages for local Queenstown businesses';
      document.getElementById('targetCustomer').value = 'Small tourism and hospitality businesses in Queenstown-Lakes who want more online bookings and leads';
      document.getElementById('location').value = 'Queenstown, New Zealand';
      document.getElementById('currentProblem').value = 'Most local businesses post on Instagram but have no system to capture leads or follow up — they rely entirely on word of mouth';
      document.getElementById('pricePoint').value = '$1,800 setup + $350/month';
    });
  }
});
