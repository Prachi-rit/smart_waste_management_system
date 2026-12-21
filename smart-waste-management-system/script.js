const STORAGE_KEY = 'cleancity_reports_v1';
const form = document.getElementById('reportForm');
const rows = document.getElementById('reportRows');

function getReports() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveReports(reports) { localStorage.setItem(STORAGE_KEY, JSON.stringify(reports)); }
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch]));
}
function render() {
  const reports = getReports();
  document.getElementById('totalCount').textContent = reports.length;
  document.getElementById('pendingCount').textContent = reports.filter(r => r.status === 'Pending').length;
  document.getElementById('resolvedCount').textContent = reports.filter(r => r.status === 'Resolved').length;
  if (!reports.length) {
    rows.innerHTML = '<tr class="empty-row"><td colspan="6">No reports yet. Submit the first report above.</td></tr>';
    return;
  }
  rows.innerHTML = reports.slice().reverse().map(report => `
    <tr>
      <td><strong>${escapeHtml(report.id)}</strong><br><small>By ${escapeHtml(report.reporter)}</small></td>
      <td>${escapeHtml(report.location)}</td>
      <td>${escapeHtml(report.category)}</td>
      <td>${escapeHtml(report.date)}</td>
      <td><span class="status ${report.status.toLowerCase()}">${report.status}</span></td>
      <td>${report.status === 'Pending' ? `<button class="action-button" data-resolve="${report.id}">Mark resolved</button>` : '—'}</td>
    </tr>`).join('');
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const reports = getReports();
  reports.push({
    id: 'WC-' + String(Date.now()).slice(-6),
    reporter: data.get('reporter').trim(),
    category: data.get('category'),
    location: data.get('location').trim(),
    description: data.get('description').trim(),
    date: new Date().toLocaleDateString(),
    status: 'Pending'
  });
  saveReports(reports);
  form.reset();
  document.getElementById('formMessage').textContent = 'Your report has been added successfully.';
  render();
});
rows.addEventListener('click', event => {
  const id = event.target.dataset.resolve;
  if (!id) return;
  const reports = getReports().map(r => r.id === id ? {...r, status: 'Resolved'} : r);
  saveReports(reports);
  render();
});
document.getElementById('clearDemo').addEventListener('click', () => {
  if (confirm('Delete all reports saved in this browser?')) {
    saveReports([]);
    document.getElementById('formMessage').textContent = '';
    render();
  }
});
render();
