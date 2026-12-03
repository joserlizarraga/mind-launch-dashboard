(() => {
  'use strict';
  const data = window.MIND_DATA;
  if (!data) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateLabel = value => new Date(`${value}T12:00:00Z`).toLocaleDateString('en-US', {month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
  const statusClass = value => ({Confirmed:'confirmed',Underway:'underway','Pending approval':'pending',Proposed:'proposed',Conditional:'conditional'})[value] || '';
  const badge = value => `<span class="status ${statusClass(value)}">${escape(value)}</span>`;
  const sourceMap = new Map(data.sources.map(s => [s.id, s]));
  const taskMap = new Map(data.tasks.map(t => [t.id, t]));
  const dialog = $('#detail-dialog');
  const state = {period:'all', limit:12};
  const tabs = $$('.tabs [data-tab]');
  const validTabs = tabs.map(t => t.dataset.tab);

  function changeTab(id, updateHash = true) {
    if (!validTabs.includes(id)) id = 'overview';
    tabs.forEach(tab => {
      const active = tab.dataset.tab === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.dataset.tab).hidden = !active;
    });
    if (updateHash) history.replaceState(null, '', `#${id}`);
  }
  tabs.forEach((tab,index) => {
    tab.addEventListener('click', () => changeTab(tab.dataset.tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index+1)%tabs.length;
      if (event.key === 'ArrowLeft') next = (index+tabs.length-1)%tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length-1;
      if (next !== undefined) { event.preventDefault(); changeTab(tabs[next].dataset.tab); tabs[next].focus(); }
    });
  });
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (validTabs.includes(id)) changeTab(id, false);
  });
  changeTab(location.hash.slice(1), false);

  function references(ids) {
    return `<h3>Source notes</h3><ul class="source-list">${[...new Set(ids)].map(id => {
      const s = sourceMap.get(id);
      return s ? `<li><strong>${escape(s.title)}</strong><br>${escape(s.date)}</li>` : '';
    }).join('')}</ul><button type="button" class="text-button" data-switch="sources">Read all source notes</button>`;
  }
  function openDetail(kind, title, body) {
    $('#detail-kind').textContent = kind;
    $('#detail-content').innerHTML = `<div class="dialog-content"><h2 id="detail-title">${escape(title)}</h2>${body}</div>`;
    if (!dialog.open) dialog.showModal();
    $('#close-dialog').focus();
  }
  function showTask(id) {
    const task = taskMap.get(id);
    if (!task) return;
    openDetail(task.origin, task.title, `${badge(task.status)}<dl><dt>Workstream</dt><dd>${escape(task.area)}</dd><dt>Timing reference</dt><dd>${escape(task.timing)}</dd><dt>Owner / contact</dt><dd>${escape(task.owner === 'To confirm' ? `${task.partner} — task owner to confirm` : task.owner)}</dd></dl><h3>MInD status</h3><p>${escape(task.update)}</p>${task.origin === 'Campus checklist' ? `<h3>Campus checklist guidance</h3><p>${escape(task.detail)}</p>` : ''}${task.dependency ? `<h3>Dependency</h3><p>${escape(task.dependency)}</p>` : ''}<h3>Next step</h3><p>${escape(task.next)}</p>${references(task.sourceIds)}`);
  }
  function showDecision(id) {
    const decision = data.decisions.find(d => d.id === id);
    if (!decision) return;
    openDetail('Open decision',decision.title,`${badge('To confirm')}<p style="margin-top:1.2rem">${escape(decision.detail)}</p><dl><dt>Planning partners</dt><dd>${escape(decision.owner)}</dd><dt>Timing</dt><dd>${escape(decision.timing)}</dd></dl>${references(decision.sourceIds)}`);
  }
  $('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  document.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control) return;
    if (control.dataset.switch) {
      if (dialog.open) dialog.close();
      changeTab(control.dataset.switch);
      $('.dashboard-nav').scrollIntoView({block:'start'});
      $(`#tab-${control.dataset.switch}`).focus();
    }
    if (control.dataset.task) showTask(control.dataset.task);
    if (control.dataset.decision) showDecision(control.dataset.decision);
    if (control.dataset.stream !== undefined) {
      const stream = data.workstreams[Number(control.dataset.stream)];
      openDetail('Workstream',stream.title,`${badge(stream.status)}<p style="margin-top:1.2rem">${escape(stream.detail)}</p><h3>Next step</h3><p>${escape(stream.next)}</p>${references(stream.sourceIds)}`);
    }
    if (control.dataset.milestone) {
      const m = data.milestones.find(m => m.id === control.dataset.milestone);
      openDetail(m.state === 'Completed' ? 'Recorded milestone' : 'Working plan', m.title, `<p><strong>${escape(m.when)}</strong></p><p>${escape(m.detail)}</p>${references(m.sourceIds)}`);
    }
  });

  $('#review-date').textContent = dateLabel(data.reviewedAt);
  $('#review-date').dateTime = data.reviewedAt;
  $('#version-label').textContent = data.version;
  $('#current-phase').textContent = data.currentPhase;
  $('#overview-summary').textContent = data.summary;
  $('#intake-term').textContent = data.intake.label;
  $('#intake-note').textContent = data.intake.note;
  $('#intake-status').textContent = data.intake.status;
  $('#intake-status').className = `status ${statusClass(data.intake.status) || 'pending'}`;
  $('#approval-list').innerHTML = data.approvals.map(stage => `<li><span class="stage-symbol ${stage.status === 'Confirmed' ? '' : 'waiting'}" aria-hidden="true">${stage.status === 'Confirmed' ? '✓' : '◷'}</span><h4 class="stage-title">${escape(stage.title)}</h4>${badge(stage.status)}<p class="stage-note">${escape(stage.note)}</p></li>`).join('');
  $('#focus-grid').innerHTML = data.focusIds.map(id => taskMap.get(id)).map(task => `<article class="focus-card">${badge(task.status)}<h3>${escape(task.title)}</h3><p>${escape(task.detail)}</p><div class="timing">${escape(task.timing)}</div><button type="button" class="text-button" data-task="${escape(task.id)}">See context and next step</button></article>`).join('');
  $('#workstreams').innerHTML = data.workstreams.map((s,i) => `<article class="workstream"><div class="workstream-head"><h3>${escape(s.title)}</h3>${badge(s.status)}</div><p>${escape(s.detail)}</p><div class="next-step"><strong>Next:</strong> ${escape(s.next)}</div>${s.summaryTab ? `<button type="button" class="text-button" data-switch="${escape(s.summaryTab)}">Budget &amp; funding overview</button>` : ''}<button type="button" class="text-button" data-stream="${i}">Source context</button></article>`).join('');
  $('#funding-overview').innerHTML = data.financialOverview.map(item => `<article class="workstream"><div class="workstream-head"><h3>${escape(item.title)}</h3>${badge(item.status)}</div><p>${escape(item.detail)}</p><div class="next-step"><strong>Next:</strong> ${escape(item.next)}</div><button type="button" class="text-button" data-task="${escape(item.taskId)}">Planning context</button></article>`).join('');
  $('#decision-list').innerHTML = data.decisions.map(d => `<article class="decision-row"><h3>${escape(d.title)}</h3><span>${escape(d.owner)}</span><span>${escape(d.timing)}</span><button type="button" class="text-button" data-decision="${escape(d.id)}" aria-label="Read decision: ${escape(d.title)}">Details</button></article>`).join('');

  function renderTimeline() {
    const area = $('#timeline-area').value;
    const milestones = data.milestones.filter(m => (state.period === 'all' || m.state === state.period) && (!area || m.area === area));
    $('#timeline-count').textContent = `${milestones.length} milestone${milestones.length === 1 ? '' : 's'}`;
    $('#timeline-list').innerHTML = milestones.map(m => `<li class="${m.state === 'Planned' ? 'planned' : 'completed'}"><div class="timeline-when">${escape(m.when)}</div><article class="timeline-entry"><h3>${escape(m.title)}</h3><p>${escape(m.detail)}</p><div class="timeline-meta"><span>${escape(m.area)}</span><span>${m.state === 'Completed' ? 'Recorded step' : 'Working plan'}</span><button type="button" class="text-button" data-milestone="${escape(m.id)}">Source context</button></div></article></li>`).join('') || '<li><p class="empty-state">No milestones match these filters.</p></li>';
  }
  $$('[data-period]').forEach(button => button.addEventListener('click', () => {
    state.period = button.dataset.period;
    $$('[data-period]').forEach(b => {b.classList.toggle('active', b === button);b.setAttribute('aria-pressed', String(b === button));});
    renderTimeline();
  }));
  $('#timeline-area').addEventListener('change',renderTimeline);
  renderTimeline();

  const taskOrder = [...data.tasks].sort((a,b) => (a.origin === 'Program priorities' ? 0 : 1) - (b.origin === 'Program priorities' ? 0 : 1));
  $('#checklist-stats').innerHTML = [
    [data.tasks.length,'Tracked entries'],
    [data.tasks.filter(t => t.origin === 'Campus checklist').length,'Campus checklist entries'],
    [data.tasks.filter(t => t.origin === 'Program priorities').length,'Program priorities'],
    [data.tasks.filter(t => t.status === 'Confirmed').length,'Confirmed preparation steps']
  ].map(([number,label]) => `<div class="stat"><strong>${number}</strong><span>${escape(label)}</span></div>`).join('');
  const phases = [...new Set(taskOrder.map(t => t.phase))];
  phases.forEach(phase => {const option = document.createElement('option');option.value=phase;option.textContent=phase;$('#task-phase').append(option);});
  function filteredTasks() {
    const query = $('#task-search').value.trim().toLocaleLowerCase();
    const origin = $('#task-origin').value;
    const status = $('#task-status').value;
    const phase = $('#task-phase').value;
    return taskOrder.filter(t => (!origin || t.origin === origin) && (!status || t.status === status) && (!phase || t.phase === phase) && (!query || [t.title,t.area,t.detail,t.update,t.partner,t.owner,t.timing].join(' ').toLocaleLowerCase().includes(query)));
  }
  function renderTasks() {
    const tasks = filteredTasks();
    const visible = tasks.slice(0,state.limit);
    $('#task-count').textContent = `${tasks.length} matching entr${tasks.length === 1 ? 'y' : 'ies'}${visible.length < tasks.length ? ` · showing ${visible.length}` : ''}`;
    $('#task-table').innerHTML = visible.length ? `<table class="task-table"><caption class="sr-only">Launch tasks and planning status</caption><thead><tr><th scope="col">Task</th><th scope="col">Workstream</th><th scope="col">Timing reference</th><th scope="col">Status</th></tr></thead><tbody>${visible.map(t => `<tr><td><button type="button" class="task-title" data-task="${escape(t.id)}">${escape(t.title)}</button><p class="task-meta">${escape(t.origin)} · ${escape(t.phase)}</p></td><td>${escape(t.area)}</td><td class="task-timing">${escape(t.timing)}</td><td>${badge(t.status)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty-state"><h3>No tasks match these filters.</h3><p>Try a broader search or use Reset to view all entries.</p></div>';
    $('#show-more').hidden = state.limit >= tasks.length;
    $('#show-more').textContent = `Show ${Math.min(12, tasks.length-visible.length)} more tasks`;
  }
  const filters = $('#task-filters');
  filters.addEventListener('submit',event => event.preventDefault());
  filters.addEventListener('input',() => {state.limit=12;renderTasks();});
  filters.addEventListener('change',() => {state.limit=12;renderTasks();});
  filters.addEventListener('reset',() => setTimeout(() => {state.limit=12;renderTasks();},0));
  $('#show-more').addEventListener('click',() => {state.limit+=12;renderTasks();});
  renderTasks();

  const groups = [...new Set(data.people.map(p => p.group))];
  $('#people-groups').innerHTML = groups.map(group => `<section class="people-group"><h3>${escape(group)}</h3><div class="people-grid">${data.people.filter(p => p.group===group).map(p => `<article class="person-card"><h3>${escape(p.name)}</h3><div class="person-role">${escape(p.role)}</div><p>${escape(p.focus)}</p><span class="person-assignment">${escape(p.assignment)}</span></article>`).join('')}</div></section>`).join('');
  $('#source-grid').innerHTML = data.sources.map(s => `<article class="source-card" id="source-${escape(s.id)}"><div class="source-kind">${escape(s.kind)}</div><h3>${escape(s.title)}</h3><p class="source-date">${escape(s.date)}</p><p>${escape(s.note)}</p></article>`).join('');
  $('#change-log').innerHTML = data.updates.map(u => `<article class="change-entry"><time datetime="${escape(u.date)}">${escape(dateLabel(u.date))}</time><strong>${escape(u.title)}</strong><p>${escape(u.detail)}</p></article>`).join('');

  function download(text, filename, type) {
    const url = URL.createObjectURL(new Blob([text],{type}));
    const link = document.createElement('a');link.href=url;link.download=filename;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function csvCell(value) {
    let s=String(value??'');
    if (/^[=+@-]/.test(s)) s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  }
  $('#export-csv').addEventListener('click',() => {
    const columns=['id','origin','title','area','phase','timing','status','owner','update','next','dependency'];
    const rows=[columns,...filteredTasks().map(t=>columns.map(k=>t[k]))];
    download('\ufeff'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n'),`MInD-checklist-${data.reviewedAt}.csv`,'text/csv;charset=utf-8');
  });
  $('#export-snapshot').addEventListener('click',() => download(JSON.stringify(data,null,2)+'\n',`MInD-public-snapshot-${data.reviewedAt}.json`,'application/json'));
  $('#print-button').addEventListener('click',()=>window.print());
})();
