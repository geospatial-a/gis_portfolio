all('[data-assessment]').forEach(
  (b) =>
    (b.onclick = () =>
      showImages([
        {
          title: 'NZQA · International Qualifications Recognition Statement',
          alt: 'Redacted statement issued 29 October 2026. Bachelor of Natural Science (Geography) assessed at Level 7. The qualification meets the credit and knowledge requirements for Other Spatial Scientist.',
          document: true,
          src: '../assets/media/assessment-redacted.png',
          note: 'Redacted copy · Original PDF available on request for NZQA verification.',
        },
      ]))
);

const degree = $('#degree');
function followDegreeLink() {
  if (location.hash !== '#degree') return;
  degree.open = true;
  degree.scrollIntoView();
}
followDegreeLink();
addEventListener('hashchange', followDegreeLink);

const share = $('#share');
const label = share.querySelector('[role="status"]');
const address = $('#page-url');
const directLink = $('link[rel="canonical"]').href;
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

// Include the complete academic record when printing, then restore the reader's choice.
let wasOpen;
addEventListener('beforeprint', () => {
  wasOpen = degree.open;
  degree.open = true;
});
addEventListener('afterprint', () => {
  degree.open = wasOpen;
});
