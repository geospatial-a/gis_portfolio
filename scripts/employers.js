// Resolve from this shared script so both page depths use the same public preview.
const statementURL = new URL('../assets/media/assessment-redacted.png', document.currentScript.src).href;
all('[data-assessment]').forEach(
  (b) =>
    (b.onclick = () =>
      showImages([
        {
          title: 'NZQA · International Qualifications Recognition Statement',
          alt: 'Redacted statement issued 29 October 2026. Bachelor of Natural Science (Geography) assessed at Level 7. The qualification meets the credit and knowledge requirements for Other Spatial Scientist.',
          document: true,
          src: statementURL,
          note: 'Redacted copy · Original PDF available on request for NZQA verification.',
        },
      ]))
);

const disclosures = all('.briefing details');
function followBriefLink() {
  const target = disclosures.find((item) => '#' + item.id === location.hash);
  if (!target) return;
  for (let item = target; item; item = item.parentElement.closest('details')) {
    item.open = true;
  }
  target.scrollIntoView();
}
followBriefLink();
addEventListener('hashchange', followBriefLink);

const share = $('#share');
const label = share.querySelector('[role="status"]');
const address = $('#page-url');
const canonical = $('link[rel="canonical"]').href;
const directLink = $('#for-employers') ? new URL('for-employers/', canonical).href : canonical;
let resetShare;
share.hidden = false;
share.onclick = async () => {
  clearTimeout(resetShare);
  try {
    await navigator.clipboard.writeText(directLink);
    address.hidden = true;
    label.textContent = 'Link copied';
    share.firstElementChild.innerHTML = icon('check');
    resetShare = setTimeout(() => {
      label.textContent = 'Copy link';
      share.firstElementChild.innerHTML = icon('copy');
    }, 2800);
  } catch {
    address.value = directLink;
    address.hidden = false;
    label.textContent = 'Copy this URL';
    address.focus();
    address.select();
  }
};

// Print the full brief without changing which answers the reader had open.
let closedBeforePrint;
addEventListener('beforeprint', () => {
  closedBeforePrint ??= disclosures.filter((item) => !item.open);
  for (const item of closedBeforePrint) item.open = true;
});
addEventListener('afterprint', () => {
  for (const item of closedBeforePrint || []) item.open = false;
  closedBeforePrint = null;
});
