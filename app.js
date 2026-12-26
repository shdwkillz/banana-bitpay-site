/**
 * BananaBit - Dashboard interactions
 * Handles: mobile nav, payment request builder, checklist, mining simulator, GitHub integration
 */
(() => {
  'use strict';

  // -------------------------
  // Utilities
  // -------------------------
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const nowTime = () => {
    const d = new Date();
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setNote(el, msg, type) {
    if (!el) return;
    el.textContent = msg;
    el.className = 'form-note' + (type ? ' ' + type : '');
  }

  async function copyText(text) {
    if (!text || text === '—') return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
  }

  // -------------------------
  // Mobile nav
  // -------------------------
  function initNav() {
    const toggle = $('navToggle');
    const nav = $('siteNav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    // Close menu when a nav link is clicked (mobile)
    nav.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  // -------------------------
  // Payment request builder
  // -------------------------
  function isLikelyBtcAddress(addr) {
    // Basic sanity check (not full validation). Supports common bech32/bech32m/base58 forms.
    const a = addr.trim();
    if (a.length < 26 || a.length > 90) return false;
    // bech32 (bc1...) or bech32m (bc1p...) or testnet (tb1...) or base58 (1/3...)
    const bech32 = /^(bc1|tb1)[ac-hj-np-z02-9]{11,}$/i.test(a);
    const base58 = /^[13][a-km-zA-HJ-NP-Z1-9]{25,39}$/.test(a);
    return bech32 || base58;
  }

  function buildBitcoinUri(address, amountBtc, label) {
    const params = new URLSearchParams();
    if (amountBtc && Number(amountBtc) > 0) params.set('amount', String(Number(amountBtc)));
    if (label && label.trim()) params.set('label', label.trim());
    const qs = params.toString();
    return `bitcoin:${address}${qs ? '?' + qs : ''}`;
  }

  function buildBitPayLink(address, amountBtc) {
    // BitPay's public invoice/checkout URL format can vary by integration.
    // This generates a convenient shareable link that pre-fills destination & amount.
    // For production merchant flows, use the official BitPay API to create an invoice.
    const params = new URLSearchParams();
    params.set('address', address);
    if (amountBtc && Number(amountBtc) > 0) params.set('amount', String(Number(amountBtc)));
    params.set('currency', 'BTC');
    return `https://bitpay.com/checkout?${params.toString()}`;
  }

  function initPaymentBuilder() {
    const addrInput = $('walletAddress');
    const amountInput = $('paymentAmount');
    const labelInput = $('paymentLabel');
    const btn = $('generatePaymentBtn');
    const note = $('walletNote');
    const uriOut = $('bitcoinUri');
    const linkOut = $('bitpayLink');

    if (!btn) return;

    function generate() {
      const address = (addrInput.value || '').trim();
      const amount = parseFloat(amountInput.value);
      const label = (labelInput.value || '').trim();

      if (!address) {
        setNote(note, 'Enter your Bitcoin wallet address to generate a payment request.', 'error');
        uriOut.textContent = '—';
        linkOut.textContent = '—';
        addrInput.focus();
        return;
      }
      if (!isLikelyBtcAddress(address)) {
        setNote(note, 'That doesn’t look like a valid Bitcoin address. Double-check and try again.', 'error');
        uriOut.textContent = '—';
        linkOut.textContent = '—';
        addrInput.focus();
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        setNote(note, 'Enter a valid BTC amount greater than 0.', 'error');
        amountInput.focus();
        return;
      }

      const uri = buildBitcoinUri(address, amount, label);
      const bitpay = buildBitPayLink(address, amount);
      uriOut.textContent = uri;
      linkOut.textContent = bitpay;
      setNote(note, 'Payment request generated. Copy the link or URI and share it.', 'success');

      // Save address locally for convenience (public address only)
      try { localStorage.setItem('bananabit.address', address); } catch (e) { /* ignore */ }
    }

    btn.addEventListener('click', generate);

    // Allow Enter to generate
    [addrInput, amountInput, labelInput].forEach((el) => {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          generate();
        }
      });
    });

    // Restore saved address
    try {
      const saved = localStorage.getItem('bananabit.address');
      if (saved && !addrInput.value) addrInput.value = saved;
    } catch (e) { /* ignore */ }

    // Copy buttons
    document.querySelectorAll('.copy-btn[data-copy]').forEach((btnEl) => {
      btnEl.addEventListener('click', async () => {
        const targetId = btnEl.getAttribute('data-copy');
        const target = $(targetId);
        if (!target) return;
        const ok = await copyText(target.textContent.trim());
        const original = btnEl.textContent;
        btnEl.textContent = ok ? 'Copied!' : 'Copy failed';
        btnEl.classList.toggle('copied', ok);
        setTimeout(() => {
          btnEl.textContent = original;
          btnEl.classList.remove('copied');
        }, 1600);
      });
    });
  }

  // -------------------------
  // Checklist
  // -------------------------
  function initChecklist() {
    const checks = Array.from(document.querySelectorAll('.check[data-check]'));
    const progressText = $('progressText');
    const progressFill = $('progressFill');
    const progressBar = $('progressBar');
    if (checks.length === 0) return;

    const storageKey = 'bananabit.checklist';

    function loadState() {
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return {};
        return JSON.parse(raw) || {};
      } catch (e) {
        return {};
      }
    }

    function saveState(state) {
      try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (e) { /* ignore */ }
    }

    function render() {
      const state = loadState();
      let done = 0;
      checks.forEach((btn) => {
        const key = btn.getAttribute('data-check');
        const on = !!state[key];
        btn.setAttribute('aria-pressed', String(on));
        if (on) done++;
      });
      if (progressText) progressText.textContent = `${done} / ${checks.length}`;
      if (progressFill) progressFill.style.width = `${(done / checks.length) * 100}%`;
      if (progressBar) progressBar.setAttribute('aria-valuenow', String(done));
    }

    checks.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-check');
        const state = loadState();
        state[key] = !state[key];
        saveState(state);
        render();
      });
    });

    render();
  }

  // -------------------------
  // Mining simulator
  // -------------------------
  const sim = {
    running: false,
    timer: null,
    hashrateGH: 50,
    earningsBtc: 0,
    blocks: 0,
    priceUsd: 100000,
    tickMs: 1000
  };

  function formatBtc(n) {
    return Number(n).toFixed(8);
  }
  function formatUsd(n) {
    return Number(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
  }

  function simLog(messageHtml) {
    const log = $('simLog');
    if (!log) return;
    // Remove empty placeholder
    const empty = log.querySelector('.log-empty');
    if (empty) empty.remove();

    const row = document.createElement('div');
    row.className = 'log-entry';
    row.innerHTML = `<span class="log-time">${nowTime()}</span><span class="log-msg">${messageHtml}</span>`;
    log.prepend(row);

    // Cap entries
    const entries = log.querySelectorAll('.log-entry');
    if (entries.length > 60) {
      for (let i = 60; i < entries.length; i++) entries[i].remove();
    }
  }

  function syncSimUI() {
    const hashrateEl = $('simHashrate');
    const earningsEl = $('simEarnings');
    const usdEl = $('simUsd');
    const blocksEl = $('simBlocks');
    const heroBtc = $('heroBtc');
    const heroUsd = $('heroUsd');
    const heroHashrate = $('heroHashrate');
    const heroStatus = $('heroStatus');
    const badge = $('simStatusBadge');
    const badgeText = $('simStatusText');
    const visual = $('hashVisual');
    const planName = $('simPlanName');
    const planSelect = $('planSelect');

    if (hashrateEl) hashrateEl.textContent = `${sim.hashrateGH} GH/s`;
    if (earningsEl) earningsEl.textContent = formatBtc(sim.earningsBtc);
    if (usdEl) usdEl.textContent = formatUsd(sim.earningsBtc * sim.priceUsd);
    if (blocksEl) blocksEl.textContent = String(sim.blocks);

    if (heroBtc) heroBtc.textContent = formatBtc(sim.earningsBtc);
    if (heroUsd) heroUsd.textContent = formatUsd(sim.earningsBtc * sim.priceUsd);
    if (heroHashrate) heroHashrate.textContent = sim.running ? `${sim.hashrateGH} GH/s` : '0 H/s';
    if (heroStatus) {
      heroStatus.textContent = sim.running ? 'Running (demo)' : 'Idle';
      heroStatus.className = 'mini-stat-value ' + (sim.running ? 'status-running' : 'status-idle');
    }

    if (badge && badgeText) {
      badge.className = 'sim-status ' + (sim.running ? 'sim-status--on' : 'sim-status--off');
      badgeText.textContent = sim.running ? 'Running' : 'Stopped';
    }
    if (visual) {
      visual.classList.toggle('active', sim.running);
    }
    if (planName && planSelect) {
      const opt = planSelect.options[planSelect.selectedIndex];
      planName.textContent = opt ? opt.textContent.replace(/\s*\(demo\)\s*/i, '') : 'Plan';
    }
  }

  function readSimInputs() {
    const planSelect = $('planSelect');
    const priceInput = $('btcPrice');
    const gh = planSelect ? parseFloat(planSelect.value) : 50;
    const price = priceInput ? parseFloat(priceInput.value) : 100000;
    sim.hashrateGH = Number.isFinite(gh) && gh > 0 ? gh : 50;
    sim.priceUsd = Number.isFinite(price) && price > 0 ? price : 100000;
  }

  function simTick() {
    // Purely illustrative math: produce a tiny BTC amount per tick based on hashrate.
    // This is NOT a real mining calculation.
    const btcPerGhPerSec = 0.00000000025; // demo constant
    const delta = sim.hashrateGH * btcPerGhPerSec * (sim.tickMs / 1000);
    sim.earningsBtc += delta;

    // Random "share" / "block found" events for visual interest
    const roll = Math.random();
    if (roll < 0.18) {
      simLog(`Share accepted · hashrate <span class="hl">${sim.hashrateGH} GH/s</span> · +${delta.toFixed(10)} BTC`);
    } else if (roll > 0.985) {
      sim.blocks += 1;
      const bonus = delta * 40;
      sim.earningsBtc += bonus;
      simLog(`<span class="ok">Demo block found!</span> Reward <span class="hl">+${bonus.toFixed(8)} BTC</span> (simulated)`);
    }

    syncSimUI();
  }

  function startSim() {
    if (sim.running) return;
    readSimInputs();
    sim.running = true;
    simLog(`Simulation started · plan <span class="hl">${sim.hashrateGH} GH/s</span> @ $${sim.priceUsd.toLocaleString('en-US')}/BTC (demo)`);
    syncSimUI();
    sim.timer = setInterval(simTick, sim.tickMs);
  }

  function stopSim() {
    if (!sim.running) return;
    sim.running = false;
    if (sim.timer) { clearInterval(sim.timer); sim.timer = null; }
    simLog('Simulation paused.');
    syncSimUI();
  }

  function resetSim() {
    const wasRunning = sim.running;
    if (sim.timer) { clearInterval(sim.timer); sim.timer = null; }
    sim.running = false;
    sim.earningsBtc = 0;
    sim.blocks = 0;
    readSimInputs();
    const log = $('simLog');
    if (log) log.innerHTML = '<p class="log-empty">Press “Start simulation” to see demo mining activity.</p>';
    syncSimUI();
    if (wasRunning) simLog('Simulation reset.');
  }

  function initSimulator() {
    const startBtn = $('startSimBtn');
    const resetBtn = $('resetSimBtn');
    const planSelect = $('planSelect');
    const priceInput = $('btcPrice');

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        if (sim.running) {
          stopSim();
          startBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7V5z"/></svg> Resume simulation';
        } else {
          startSim();
          startBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg> Pause simulation';
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resetSim();
        if (startBtn) startBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7V5z"/></svg> Start simulation';
      });
    }

    if (planSelect) {
      planSelect.addEventListener('change', () => {
        readSimInputs();
        syncSimUI();
        if (sim.running) simLog(`Plan changed to <span class="hl">${sim.hashrateGH} GH/s</span> (demo).`);
      });
    }

    if (priceInput) {
      priceInput.addEventListener('change', () => {
        readSimInputs();
        syncSimUI();
      });
    }

    readSimInputs();
    syncSimUI();
  }

  // -------------------------
  // GitHub integration
  // -------------------------
  function parseRepo(input) {
    if (!input) return null;
    let s = input.trim();
    if (!s) return null;

    // Accept full URLs like https://github.com/owner/repo
    try {
      if (s.includes('github.com')) {
        const u = new URL(s.startsWith('http') ? s : 'https://' + s);
        const parts = u.pathname.split('/').filter(Boolean);
        if (parts.length >= 2) return { owner: parts[0], repo: parts[1].replace(/\.git$/i, '') };
      }
    } catch (e) { /* fall through */ }

    // Accept owner/repo
    const m = s.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
    if (m) return { owner: m[1], repo: m[2].replace(/\.git$/i, '') };
    return null;
  }

  async function fetchJson(url) {
    const res = await fetch(url, {
      headers: { 'Accept': 'application/vnd.github+json' }
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      const err = new Error(`GitHub API error ${res.status}`);
      err.status = res.status;
      err.body = text;
      throw err;
    }
    return res.json();
  }

  function setRepoLoading(loading) {
    const btn = $('loadRepoBtn');
    if (!btn) return;
    btn.disabled = loading;
    btn.textContent = loading ? 'Loading…' : 'Load repository';
  }

  function renderRepo(repo, commit) {
    $('repoStars').textContent = String(repo.stargazers_count ?? '—');
    $('repoForks').textContent = String(repo.forks_count ?? '—');
    $('repoIssues').textContent = String(repo.open_issues_count ?? '—');
    $('repoLanguage').textContent = repo.language || '—';

    $('repoName').textContent = repo.full_name || '—';
    const desc = repo.description ? repo.description : 'No description provided.';
    $('repoDesc').textContent = desc;

    const link = $('repoLink');
    link.href = repo.html_url;
    link.textContent = repo.html_url;

    $('repoUpdated').textContent = repo.pushed_at
      ? new Date(repo.pushed_at).toLocaleString()
      : '—';

    if (commit && commit.commit) {
      const msg = (commit.commit.message || '').split('\n')[0];
      const sha = (commit.sha || '').slice(0, 7);
      $('repoCommit').textContent = `${sha} — ${msg}`;
    } else {
      $('repoCommit').textContent = '—';
    }

    // Update nav repo link too
    const navRepo = $('navRepoLink');
    if (navRepo && repo.html_url) navRepo.href = repo.html_url;

    // Save last repo
    try { localStorage.setItem('bananabit.repo', repo.full_name); } catch (e) { /* ignore */ }
  }

  function renderRepoError(message) {
    $('repoName').textContent = 'Could not load repository';
    $('repoDesc').textContent = message;
    $('repoLink').href = '#';
    $('repoLink').textContent = '—';
    $('repoCommit').textContent = '—';
    $('repoUpdated').textContent = '—';
    $('repoStars').textContent = '—';
    $('repoForks').textContent = '—';
    $('repoIssues').textContent = '—';
    $('repoLanguage').textContent = '—';
  }

  async function loadRepo(owner, repo) {
    const note = $('repoNote');
    setRepoLoading(true);
    setNote(note, `Loading ${owner}/${repo} from GitHub...`, '');

    try {
      const repoData = await fetchJson(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);

      // Fetch latest commit (separate call; don't fail the whole card if it fails)
      let commit = null;
      try {
        const commits = await fetchJson(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?per_page=1`);
        if (Array.isArray(commits) && commits.length > 0) commit = commits[0];
      } catch (e) {
        commit = null;
      }

      renderRepo(repoData, commit);
      setNote(note, 'Repository loaded successfully.', 'success');
    } catch (err) {
      console.error(err);
      if (err && err.status === 404) {
        renderRepoError('Repository not found. Check the owner/name and make sure the repo is public.');
        setNote(note, 'Repository not found (404).', 'error');
      } else if (err && err.status === 403) {
        renderRepoError('GitHub API rate limit reached. Try again in a little while, or open the repo directly on GitHub.');
        setNote(note, 'GitHub API rate limit reached (403). Try again later.', 'error');
      } else {
        renderRepoError('Could not reach the GitHub API. Check your connection and try again.');
        setNote(note, 'Failed to load repository. See details above.', 'error');
      }
    } finally {
      setRepoLoading(false);
    }
  }

  function initGitHub() {
    const input = $('repoInput');
    const btn = $('loadRepoBtn');
    if (!input || !btn) return;

    function handleLoad() {
      const parsed = parseRepo(input.value);
      if (!parsed) {
        setNote($('repoNote'), 'Enter a repository as "owner/repo" or a full GitHub URL.', 'error');
        input.focus();
        return;
      }
      loadRepo(parsed.owner, parsed.repo);
    }

    btn.addEventListener('click', handleLoad);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleLoad();
      }
    });

    // Default: load last used repo, otherwise the configured default
    let initial = 'bitcoin/bitcoin';
    try {
      const saved = localStorage.getItem('bananabit.repo');
      if (saved) initial = saved;
    } catch (e) { /* ignore */ }

    // If the input is empty, set it to the default and load it
    if (!input.value.trim()) input.value = initial;
    const parsed = parseRepo(input.value);
    if (parsed) {
      // Load quietly on startup
      loadRepo(parsed.owner, parsed.repo);
    }
  }

  // -------------------------
  // Smooth in-page anchor offset (for sticky header)
  // -------------------------
  function initAnchorOffset() {
    // Native CSS scroll-behavior handles most cases; this ensures focus for accessibility.
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        // Let browser scroll, then move focus
        setTimeout(() => {
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }, 250);
      });
    });
  }

  // -------------------------
  // BitPay invoice (full-stack)
  // -------------------------
  async function fetchServerConfig() {
    try {
      const res = await fetch('/api/config', { headers: { 'Accept': 'application/json' } });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  function setInvoiceOutput({ url, status, id }) {
    const urlEl = $('invoiceUrl');
    const statusEl = $('invoiceStatus');
    const idEl = $('invoiceId');
    const openLink = $('invoiceOpenLink');
    if (urlEl) urlEl.textContent = url || '?';
    if (statusEl) statusEl.textContent = status || '?';
    if (idEl) idEl.textContent = id || '?';
    if (openLink) {
      if (url) {
        openLink.href = url;
        openLink.setAttribute('aria-disabled', 'false');
        openLink.classList.add('ready');
      } else {
        openLink.href = '#';
        openLink.setAttribute('aria-disabled', 'true');
        openLink.classList.remove('ready');
      }
    }
  }

  async function initBitPayInvoice() {
    const btn = $('createInvoiceBtn');
    const note = $('invoiceNote');
    const amountEl = $('invoiceAmount');
    const currencyEl = $('invoiceCurrency');
    const descEl = $('invoiceDesc');
    const modeTag = $('bitpayModeTag');
    if (!btn) return;

    // Detect server mode
    const config = await fetchServerConfig();
    const hasServer = !!(config && config.ok);
    const configured = !!(config && config.bitpayConfigured);

    if (modeTag) {
      if (hasServer && configured) {
        modeTag.textContent = 'Live server';
        modeTag.className = 'card-tag card-tag--green';
      } else if (hasServer && !configured) {
        modeTag.textContent = 'Server (setup needed)';
        modeTag.className = 'card-tag';
      } else {
        modeTag.textContent = 'Static mode';
        modeTag.className = 'card-tag';
      }
    }

    if (!hasServer) {
      setNote(note, 'Static hosting detected. Run the included server (npm install && npm start in /server) to create real BitPay invoices.', '');
    } else if (!configured) {
      setNote(note, 'Server detected, but BITPAY_API_TOKEN is not set. Add it to server/.env to enable real invoice creation.', '');
    } else {
      setNote(note, 'Server connected. Ready to create BitPay invoices.', 'success');
    }

    btn.addEventListener('click', async () => {
      const amount = parseFloat(amountEl ? amountEl.value : '');
      const currency = currencyEl ? currencyEl.value : 'USD';
      const itemDesc = descEl ? descEl.value.trim() : '';

      if (!Number.isFinite(amount) || amount <= 0) {
        setNote(note, 'Enter a valid invoice amount greater than 0.', 'error');
        if (amountEl) amountEl.focus();
        return;
      }

      if (!hasServer) {
        setNote(note, 'Invoice creation requires the BananaBit server. Run locally: cd server && npm install && npm start.', 'error');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Creating invoice...';
      setNote(note, 'Creating BitPay invoice...', '');

      try {
        const res = await fetch('/api/bitpay/invoice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ amount, currency, itemDesc: itemDesc || 'BananaBit payment' })
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.ok) {
          const msg = data && data.error ? data.error : `Invoice creation failed (${res.status})`;
          setNote(note, msg, 'error');
          setInvoiceOutput({ url: '', status: 'error', id: '' });
          return;
        }

        const inv = data.invoice || {};
        setInvoiceOutput({ url: inv.url || '', status: inv.status || 'new', id: inv.id || '' });
        setNote(note, 'Invoice created successfully. Open or share the invoice URL.', 'success');
      } catch (err) {
        console.error(err);
        setNote(note, 'Could not reach the server. Make sure the BananaBit server is running.', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Create BitPay invoice';
      }
    });
  }

  // -------------------------
  // Init
  // -------------------------
  function init() {
    initNav();
    initPaymentBuilder();
    initChecklist();
    initSimulator();
    initGitHub();
    initBitPayInvoice();
    initAnchorOffset();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();